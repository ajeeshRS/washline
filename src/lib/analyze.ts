import "server-only"

import { cacheLife, cacheTag } from "next/cache"
import { connection } from "next/server"

import { apiSource } from "@/lib/gecko"
import { getHolders, getPool, getTrades, listPools, type Pool } from "@/lib/onchain"
import { computeReport, quickScore, type Report } from "@/lib/score"

/** Full Reality Score report for one pool, or null if the pool does not exist. */
export async function analyzePool(address: string): Promise<Report | null> {
  "use cache"
  cacheLife("minutes")
  cacheTag(`report:${address}`)

  const pool = await getPool(address)
  if (!pool) return null

  const [trades, holders] = await Promise.all([getTrades(pool.address), getHolders(pool.base.address)])
  return computeReport(pool, trades, holders)
}

export interface BriefEntry {
  rank: number
  report: Report
}

export interface Brief {
  date: string
  generatedAt: string
  candidates: number
  entries: BriefEntry[]
  stats: {
    analysed: number
    likelyWash: number
    medianScore: number
    washVolumeUsd: number
  }
}

const DAY_MS = 24 * 3600 * 1000

/**
 * Daily "Most Washed Pools" brief: pulls Solana's trending and new pools, ranks
 * them by a cheap pool-only pre-score, then runs the full report on the most
 * suspicious ones. Refreshed hourly; the date in the header is the UTC day.
 */
export async function getBrief(): Promise<Brief> {
  "use cache"
  cacheLife("hours")
  cacheTag("brief")

  const feeds = await Promise.allSettled([listPools("trending-1h"), listPools("trending-24h"), listPools("new")])
  const seen = new Map<string, Pool>()
  for (const f of feeds) if (f.status === "fulfilled") for (const p of f.value) seen.set(p.address, p)

  const now = Date.now()
  const active = [...seen.values()].filter((p) => p.volume24h >= 10_000 && p.tx24h.buys + p.tx24h.sells >= 100)
  // Prefer launches from the last week; fall back to anything active.
  const fresh = active.filter((p) => p.createdAt && now - Date.parse(p.createdAt) <= 7 * DAY_MS)
  const pool = fresh.length >= 6 ? fresh : active

  const deep = apiSource() === "coingecko-pro" ? 14 : 6
  const shortlist = [...pool].sort((a, b) => quickScore(a) - quickScore(b)).slice(0, deep)

  const settled = await Promise.allSettled(shortlist.map((p) => analyzePool(p.address)))
  const fulfilled = settled.flatMap((r) => (r.status === "fulfilled" && r.value ? [r.value] : []))
  // Every check failed (usually a rate limit): throw so an empty brief is never cached.
  if (shortlist.length > 0 && fulfilled.length === 0) {
    const reason = settled.find((r) => r.status === "rejected")
    throw reason?.status === "rejected" ? reason.reason : new Error("No pools could be analysed")
  }
  const reports = fulfilled
    .filter((r) => r.verdict !== "insufficient")
    .sort((a, b) => a.score - b.score || b.washShare - a.washShare)

  const scores = reports.map((r) => r.score).sort((a, b) => a - b)
  const median = scores.length ? scores[Math.floor((scores.length - 1) / 2)] : 0

  return {
    date: new Date(now).toISOString().slice(0, 10),
    generatedAt: new Date(now).toISOString(),
    candidates: seen.size,
    entries: reports.map((report, i) => ({ rank: i + 1, report })),
    stats: {
      analysed: reports.length,
      likelyWash: reports.filter((r) => r.verdict === "wash").length,
      medianScore: median,
      washVolumeUsd: reports.reduce((s, r) => s + r.washShare * r.pool.volume24h, 0),
    },
  }
}

/**
 * Request-time reads of the cached brief and samples. Rendering waits for a
 * request, so a rate-limited build can never freeze an empty brief into a
 * static page; the data itself still comes from the cache.
 */
export async function readBrief(): Promise<Brief | null> {
  await connection()
  return getBrief().catch(() => null)
}

export async function readSamplePools(): Promise<Pool[]> {
  await connection()
  return getSamplePools().catch(() => [])
}

/** A few live pools for the "try one" chips on the home page. */
export async function getSamplePools(): Promise<Pool[]> {
  "use cache"
  cacheLife("minutes")

  const pools = await listPools("trending-1h")
  return pools.filter((p) => p.volume24h >= 20_000).slice(0, 4)
}
