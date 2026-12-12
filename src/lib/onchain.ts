import "server-only"

import { cacheLife, cacheTag } from "next/cache"

import { gecko, hasHolderHistory } from "@/lib/gecko"

const NETWORK = "solana"

// ---------- Raw JSON:API shapes (only the fields we read) ----------

type Num = string | number | null | undefined

interface TxWindow {
  buys: number
  sells: number
  buyers: number
  sellers: number
  unique_traders?: number
}

interface RawPool {
  id: string
  attributes: {
    address: string
    name: string
    pool_created_at: string | null
    base_token_price_usd: Num
    fdv_usd: Num
    market_cap_usd: Num
    reserve_in_usd: Num
    locked_liquidity_percentage?: Num
    price_change_percentage: Partial<Record<"m5" | "h1" | "h6" | "h24", Num>>
    transactions: Partial<Record<"m5" | "m15" | "m30" | "h1" | "h6" | "h24", TxWindow>>
    volume_usd: Partial<Record<"m5" | "h1" | "h6" | "h24", Num>>
  }
  relationships?: {
    base_token?: { data?: { id: string } }
    quote_token?: { data?: { id: string } }
    dex?: { data?: { id: string } }
  }
}

interface RawToken {
  id: string
  type: "token"
  attributes: { address: string; name: string; symbol: string; image_url?: string | null }
}

interface RawDex {
  id: string
  type: "dex"
  attributes: { name: string }
}

type Included = Array<RawToken | RawDex>

interface RawTrade {
  attributes: {
    block_timestamp: string
    tx_hash: string
    tx_from_address: string
    kind: "buy" | "sell"
    from_token_address: string
    to_token_address: string
    from_token_amount: Num
    to_token_amount: Num
    volume_in_usd: Num
    is_anomalous?: boolean
  }
}

interface RawTokenInfo {
  attributes: {
    address: string
    name: string
    symbol: string
    image_url?: string | null
    holders?: {
      count?: number | null
      distribution_percentage?: { top_10?: Num } | null
    } | null
  }
}

// ---------- Normalised shapes ----------

export interface TxCounts {
  buys: number
  sells: number
  buyers: number
  sellers: number
  uniqueTraders: number
}

export interface Pool {
  address: string
  name: string
  dex: string
  createdAt: string | null
  priceUsd: number | null
  fdvUsd: number | null
  marketCapUsd: number | null
  liquidityUsd: number | null
  volume24h: number
  volume1h: number
  priceChange24h: number | null
  tx24h: TxCounts
  tx1h: TxCounts
  base: { address: string; name: string; symbol: string; image: string | null }
  quote: { address: string; symbol: string }
}

export interface Trade {
  t: number
  wallet: string
  side: "buy" | "sell"
  usd: number
  /** Amount of the quote token (usually SOL) moved, used to spot fixed-size bots */
  quoteAmount: number
  anomalous: boolean
  tx: string
}

export interface Holders {
  count: number | null
  top10Pct: number | null
  /** Change in holder count over the last 24h, when the plan serves holder history */
  growth24h: number | null
}

const num = (v: Num): number | null => {
  if (v === null || v === undefined || v === "") return null
  const n = typeof v === "number" ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

const stripNetwork = (id: string | undefined) => (id ? id.replace(/^[a-z0-9-]+_/, "") : "")

function txCounts(w?: TxWindow): TxCounts {
  const buys = w?.buys ?? 0
  const sells = w?.sells ?? 0
  const buyers = w?.buyers ?? 0
  const sellers = w?.sellers ?? 0
  return {
    buys,
    sells,
    buyers,
    sellers,
    uniqueTraders: w?.unique_traders ?? Math.max(buyers, sellers),
  }
}

const DEX_NAMES: Record<string, string> = {
  "pump-fun": "Pump.fun",
  pumpswap: "PumpSwap",
  raydium: "Raydium",
  "raydium-clmm": "Raydium CLMM",
  "raydium-launchlab": "LaunchLab",
  orca: "Orca",
  meteora: "Meteora",
  "meteora-dbc": "Meteora DBC",
  "meteora-damm-v2": "Meteora DAMM",
}

function normalisePool(raw: RawPool, included: Included = []): Pool {
  const a = raw.attributes
  const baseId = raw.relationships?.base_token?.data?.id
  const quoteId = raw.relationships?.quote_token?.data?.id
  const dexId = raw.relationships?.dex?.data?.id ?? ""
  const baseTok = included.find((i): i is RawToken => i.type === "token" && i.id === baseId)
  const quoteTok = included.find((i): i is RawToken => i.type === "token" && i.id === quoteId)
  const dex = included.find((i): i is RawDex => i.type === "dex" && i.id === dexId)
  const [nameBase, nameQuote] = a.name.split(" / ")

  return {
    address: a.address,
    name: a.name,
    dex: dex?.attributes.name ?? DEX_NAMES[dexId] ?? dexId,
    createdAt: a.pool_created_at,
    priceUsd: num(a.base_token_price_usd),
    fdvUsd: num(a.fdv_usd),
    marketCapUsd: num(a.market_cap_usd),
    liquidityUsd: num(a.reserve_in_usd),
    volume24h: num(a.volume_usd.h24) ?? 0,
    volume1h: num(a.volume_usd.h1) ?? 0,
    priceChange24h: num(a.price_change_percentage.h24),
    tx24h: txCounts(a.transactions.h24),
    tx1h: txCounts(a.transactions.h1),
    base: {
      address: baseTok?.attributes.address ?? stripNetwork(baseId),
      name: baseTok?.attributes.name ?? nameBase ?? "",
      symbol: baseTok?.attributes.symbol ?? nameBase ?? "",
      image: baseTok?.attributes.image_url && baseTok.attributes.image_url !== "missing.png" ? baseTok.attributes.image_url : null,
    },
    quote: {
      address: quoteTok?.attributes.address ?? stripNetwork(quoteId),
      symbol: quoteTok?.attributes.symbol ?? nameQuote ?? "",
    },
  }
}

// ---------- Cached readers ----------

export async function getPool(address: string): Promise<Pool | null> {
  "use cache"
  cacheLife("minutes")
  cacheTag(`pool:${address}`)

  const res = await gecko<{ data: RawPool; included?: Included }>(
    `/networks/${NETWORK}/pools/${address}?include=base_token,quote_token,dex`,
  )
  return res?.data ? normalisePool(res.data, res.included) : null
}

/** The most recent trades in the pool (the API serves up to 300 from the last 24h). */
export async function getTrades(poolAddress: string): Promise<Trade[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag(`trades:${poolAddress}`)

  const res = await gecko<{ data: RawTrade[] }>(`/networks/${NETWORK}/pools/${poolAddress}/trades`)
  if (!res?.data) return []

  return res.data
    .map(({ attributes: t }): Trade => {
      // A buy spends the quote token (SOL, USDC...), a sell receives it.
      const quoteIsFrom = t.kind === "buy"
      return {
        t: Date.parse(t.block_timestamp),
        wallet: t.tx_from_address,
        side: t.kind,
        usd: num(t.volume_in_usd) ?? 0,
        quoteAmount: num(quoteIsFrom ? t.from_token_amount : t.to_token_amount) ?? 0,
        anomalous: Boolean(t.is_anomalous),
        tx: t.tx_hash,
      }
    })
    .filter((t) => Number.isFinite(t.t))
    .sort((a, b) => a.t - b.t)
}

export async function getHolders(tokenAddress: string): Promise<Holders> {
  "use cache"
  cacheLife("minutes")
  cacheTag(`holders:${tokenAddress}`)

  const [info, history] = await Promise.all([
    gecko<{ data: RawTokenInfo }>(`/networks/${NETWORK}/tokens/${tokenAddress}/info`).catch(() => null),
    hasHolderHistory()
      ? gecko<{ data: { attributes: { token_holders_list: Array<[string, number]> } } }>(
          `/networks/${NETWORK}/tokens/${tokenAddress}/holders_chart?days=7`,
        ).catch(() => null)
      : Promise.resolve(null),
  ])

  const holders = info?.data?.attributes.holders
  let growth24h: number | null = null
  const list = history?.data?.attributes.token_holders_list
  if (list && list.length > 1) {
    const latest = list[list.length - 1]
    const cutoff = Date.parse(latest[0]) - 24 * 3600 * 1000
    const dayAgo = list.find(([ts]) => Date.parse(ts) >= cutoff) ?? list[0]
    growth24h = latest[1] - dayAgo[1]
  }

  return {
    count: holders?.count ?? list?.at(-1)?.[1] ?? null,
    top10Pct: num(holders?.distribution_percentage?.top_10),
    growth24h,
  }
}

/** Accepts a pool address or a token mint and returns the pool to analyse. */
export async function resolvePoolAddress(address: string): Promise<string | null> {
  "use cache"
  cacheLife("hours")

  const pool = await getPool(address)
  if (pool) return pool.address

  const res = await gecko<{ data: RawPool[] }>(`/networks/${NETWORK}/tokens/${address}/pools?page=1`)
  const pools = res?.data ?? []
  if (pools.length === 0) return null
  const best = [...pools].sort((a, b) => (num(b.attributes.reserve_in_usd) ?? 0) - (num(a.attributes.reserve_in_usd) ?? 0))[0]
  return best.attributes.address
}

export type PoolFeed = "trending-1h" | "trending-24h" | "new"

/** Lists Solana pools from the trending and new-pool feeds (pool attributes only). */
export async function listPools(feed: PoolFeed): Promise<Pool[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag(`feed:${feed}`)

  const path =
    feed === "new"
      ? `/networks/${NETWORK}/new_pools?page=1&include=base_token,quote_token,dex`
      : `/networks/${NETWORK}/trending_pools?page=1&duration=${feed === "trending-1h" ? "1h" : "24h"}&include=base_token,quote_token,dex`

  const res = await gecko<{ data: RawPool[]; included?: Included }>(path)
  return (res?.data ?? []).map((p) => normalisePool(p, res?.included))
}
