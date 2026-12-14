/**
 * Reality Score: a heuristic index of Solana pool trading patterns.
 *
 * Pure functions only: everything here takes already-fetched data, so it can be
 * unit tested and reused by the API route, the page and the share card.
 */

import type { Holders, Pool, Trade } from "@/lib/onchain"

export type Verdict = "real" | "suspicious" | "wash" | "insufficient"

export type SignalId = "diversity" | "roundtrip" | "concentration" | "holders" | "size" | "turnover"

export interface Signal {
  id: SignalId
  label: string
  /** 0-100, higher means more organic. null when the data is missing. */
  score: number | null
  weight: number
  /** Short headline figure, e.g. "36 trades / wallet" */
  value: string
  /** One sentence of evidence */
  detail: string
}

export type WalletFlag = "roundtrip" | "fixed-size" | "anomalous"

export interface WalletRow {
  address: string
  trades: number
  buyUsd: number
  sellUsd: number
  share: number
  flags: WalletFlag[]
}

export interface TapePoint {
  t: number
  usd: number
  side: "buy" | "sell"
  tx: string
  flags: WalletFlag[]
  flagged: boolean
  wallet: string
}

export interface Report {
  pool: Pool
  holders: Holders
  score: number
  verdict: Verdict
  confidence: "low" | "medium" | "high"
  /** Share (0-1) of sampled volume that came from flagged wallets */
  washShare: number
  signals: Signal[]
  findings: string[]
  wallets: WalletRow[]
  tape: TapePoint[]
  sample: { trades: number; wallets: number; volumeUsd: number; fromTs: number | null; toTs: number | null }
  computedAt: string
}

// ---------- helpers ----------

const clamp = (x: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, x))

/** 100 at `best`, 0 at `worst`, linear in between. Works in either direction. */
export function linScale(x: number, best: number, worst: number): number {
  return clamp(100 * (1 - (x - best) / (worst - best)))
}

/** Like linScale but interpolates on a log axis, for ratios that span orders of magnitude. */
export function logScale(x: number, best: number, worst: number): number {
  const lx = Math.log(Math.max(x, 1e-9))
  return clamp(100 * (1 - (lx - Math.log(best)) / (Math.log(worst) - Math.log(best))))
}

/** Round to 3 significant figures so 0.10012 SOL and 0.1 SOL collide. */
const sig3 = (n: number) => (n === 0 ? "0" : Number(n.toPrecision(3)).toString())

const pct = (x: number) => `${Math.round(x * 100)}%`

const compactUsd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: n >= 1000 ? 1 : 2,
  }).format(n)

const int = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n))

const WEIGHTS: Record<SignalId, number> = {
  diversity: 0.2,
  roundtrip: 0.22,
  concentration: 0.14,
  holders: 0.16,
  size: 0.12,
  turnover: 0.16,
}

export const VERDICT_THRESHOLDS = { real: 65, suspicious: 40 } as const

/** Remove whole wallets once, even when several pattern flags overlap. */
export function filterSample(points: TapePoint[], excluded: WalletFlag[]) {
  const remaining = excluded.length ? points.filter((p) => !p.flags.some((flag) => excluded.includes(flag))) : points
  return {
    points: remaining,
    wallets: new Set(remaining.map((p) => p.wallet)).size,
    volumeUsd: remaining.reduce((sum, p) => sum + p.usd, 0),
  }
}

export function medianScore(scores: number[]) {
  if (!scores.length) return null
  const sorted = [...scores].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function verdictFor(score: number): Exclude<Verdict, "insufficient"> {
  if (score >= VERDICT_THRESHOLDS.real) return "real"
  if (score >= VERDICT_THRESHOLDS.suspicious) return "suspicious"
  return "wash"
}

// ---------- wallet analysis ----------

interface WalletAgg {
  address: string
  trades: Trade[]
  buyUsd: number
  sellUsd: number
}

function aggregateWallets(trades: Trade[]): WalletAgg[] {
  const map = new Map<string, WalletAgg>()
  for (const t of trades) {
    let w = map.get(t.wallet)
    if (!w) {
      w = { address: t.wallet, trades: [], buyUsd: 0, sellUsd: 0 }
      map.set(t.wallet, w)
    }
    w.trades.push(t)
    if (t.side === "buy") w.buyUsd += t.usd
    else w.sellUsd += t.usd
  }
  return [...map.values()]
}

/** Share of a wallet's trades whose quote amount exactly repeats another of its trades. */
function repeatedSizeShare(trades: Trade[]): number {
  if (trades.length < 2) return 0
  const counts = new Map<string, number>()
  for (const t of trades) if (t.quoteAmount > 0) counts.set(sig3(t.quoteAmount), (counts.get(sig3(t.quoteAmount)) ?? 0) + 1)
  let repeated = 0
  for (const c of counts.values()) if (c > 1) repeated += c
  return repeated / trades.length
}

function flagsFor(w: WalletAgg): WalletFlag[] {
  const flags: WalletFlag[] = []
  const gross = w.buyUsd + w.sellUsd
  // Bought and sold back nearly the same amount inside the sample window.
  if (w.buyUsd > 0 && w.sellUsd > 0 && gross > 0 && Math.abs(w.buyUsd - w.sellUsd) / gross <= 0.35) {
    flags.push("roundtrip")
  }
  // Recurring ticket sizes can also come from legitimate automated trading.
  if (w.trades.length >= 4 && repeatedSizeShare(w.trades) >= 0.5) flags.push("fixed-size")
  if (w.trades.some((t) => t.anomalous)) flags.push("anomalous")
  return flags
}

// ---------- main ----------

export function computeReport(pool: Pool, trades: Trade[], holders: Holders, now = Date.now()): Report {
  // Missing wallet identities must never collapse into one apparent high-volume trader.
  trades = trades.filter((t) => t.wallet && Number.isFinite(t.usd) && t.usd > 0 && Number.isFinite(t.t))
    .sort((a, b) => a.t - b.t)
  const wallets = aggregateWallets(trades)
  const sampleVolume = trades.reduce((s, t) => s + t.usd, 0)
  const flagged = new Map(wallets.map((w) => [w.address, flagsFor(w)]))
  const isFlagged = (addr: string) => (flagged.get(addr)?.length ?? 0) > 0

  const flaggedVolume = wallets.filter((w) => isFlagged(w.address)).reduce((s, w) => s + w.buyUsd + w.sellUsd, 0)
  const washShare = sampleVolume > 0 ? Math.min(1, flaggedVolume / sampleVolume) : 0

  const tx = pool.tx24h
  const txCount = tx.buys + tx.sells
  const signals: Signal[] = []

  // 1. Trades per wallet: how many trades each wallet makes.
  if (txCount >= 10 && tx.uniqueTraders !== null && tx.uniqueTraders > 0) {
    const perWallet = txCount / tx.uniqueTraders
    signals.push({
      id: "diversity",
      label: "Trades per wallet",
      score: logScale(perWallet, 2.5, 25),
      weight: WEIGHTS.diversity,
      value: `${perWallet.toFixed(1)} trades / wallet`,
      detail: `${int(tx.uniqueTraders)} wallets made ${int(txCount)} trades in 24h (${int(tx.buyers)} buyers, ${int(tx.sellers)} sellers).`,
    })
  } else {
    signals.push(missing("diversity", "Trades per wallet", "Too few trades or no unique trader count."))
  }

  // 2. Round-trip wallets: volume from wallets that buy and sell back the same amount.
  if (trades.length >= 15 && sampleVolume > 0) {
    const rt = wallets.filter((w) => flagged.get(w.address)?.includes("roundtrip"))
    const rtVol = rt.reduce((s, w) => s + w.buyUsd + w.sellUsd, 0)
    const share = rtVol / sampleVolume
    signals.push({
      id: "roundtrip",
      label: "Round-trip wallets",
      score: linScale(share, 0.1, 0.6),
      weight: WEIGHTS.roundtrip,
      value: `${pct(share)} of volume`,
      detail: `${int(rt.length)} of ${int(wallets.length)} wallets bought and sold back a near-equal amount within the last ${int(trades.length)} trades.`,
    })
  } else {
    signals.push(missing("roundtrip", "Round-trip wallets", "Not enough recent trades to trace wallets."))
  }

  // 3. Concentration: how much of the volume a handful of wallets produce.
  if (trades.length >= 15 && sampleVolume > 0) {
    const top5 = [...wallets]
      .sort((a, b) => b.buyUsd + b.sellUsd - (a.buyUsd + a.sellUsd))
      .slice(0, 5)
      .reduce((s, w) => s + w.buyUsd + w.sellUsd, 0)
    const share = top5 / sampleVolume
    const volScore = linScale(share, 0.25, 0.8)
    const holderScore = holders.top10Pct !== null ? linScale(holders.top10Pct / 100, 0.2, 0.7) : null
    signals.push({
      id: "concentration",
      label: "Volume concentration",
      score: holderScore === null ? volScore : volScore * 0.75 + holderScore * 0.25,
      weight: WEIGHTS.concentration,
      value: `Top 5 wallets: ${pct(share)}`,
      detail:
        `The five busiest wallets produced ${pct(share)} of recent volume` +
        (holders.top10Pct !== null ? `, and the top 10 holders own ${holders.top10Pct.toFixed(1)}% of supply.` : "."),
    })
  } else {
    signals.push(missing("concentration", "Volume concentration", "Not enough recent trades to measure."))
  }

  // 4. Holder growth vs volume: real demand leaves new holders behind. Growth only
  // means something for fresh launches; established tokens are judged on volume per holder.
  const ageMs = pool.createdAt ? now - Date.parse(pool.createdAt) : 0
  const isFresh = ageMs <= 3 * 24 * 3600 * 1000
  if (isFresh && holders.growth24h !== null && pool.volume24h > 0) {
    const per10k = Math.max(holders.growth24h, 0) / Math.max(pool.volume24h / 10_000, 0.1)
    signals.push({
      id: "holders",
      label: "Holder growth vs volume",
      score: logScale(per10k, 3, 0.1),
      weight: WEIGHTS.holders,
      value: `${holders.growth24h > 0 ? "+" : ""}${int(holders.growth24h)} holders / 24h`,
      detail:
        holders.growth24h > 0
          ? `${compactUsd(pool.volume24h)} traded in 24h added ${per10k.toFixed(2)} holders per $10k of volume.`
          : `Holders ${holders.growth24h === 0 ? "stayed flat" : `fell by ${int(-holders.growth24h)}`} while ${compactUsd(pool.volume24h)} traded in 24h.`,
    })
  } else if (holders.count && pool.volume24h > 0) {
    const perHolder = pool.volume24h / holders.count
    signals.push({
      id: "holders",
      label: "Holder growth vs volume",
      score: logScale(perHolder, 150, 5000),
      weight: WEIGHTS.holders,
      value: `${compactUsd(perHolder)} / holder`,
      detail: `${compactUsd(pool.volume24h)} of 24h volume across ${int(holders.count)} holders.`,
    })
  } else {
    signals.push(missing("holders", "Holder growth vs volume", "Holder data is not available for this token yet."))
  }

  // 5. Trade size: average ticket, fixed-size repeats and dust trades.
  if (trades.length >= 15 && txCount > 0) {
    const avg = pool.volume24h / txCount
    const sizes = new Map<string, number>()
    for (const t of trades) if (t.quoteAmount > 0) sizes.set(sig3(t.quoteAmount), (sizes.get(sig3(t.quoteAmount)) ?? 0) + 1)
    let repeated = 0
    for (const c of sizes.values()) if (c >= 3) repeated += c
    const repeatShare = repeated / trades.length
    const dustShare = trades.filter((t) => t.usd < 2).length / trades.length
    signals.push({
      id: "size",
      label: "Average trade size",
      score: linScale(repeatShare, 0.1, 0.5) * 0.6 + linScale(dustShare, 0.1, 0.6) * 0.4,
      weight: WEIGHTS.size,
      value: `${compactUsd(avg)} avg trade`,
      detail: `${pct(repeatShare)} of recent trades share a rounded size with at least two other trades and ${pct(dustShare)} are under $2.`,
    })
  } else {
    signals.push(missing("size", "Average trade size", "Not enough recent trades to measure."))
  }

  // 6. Liquidity turnover: volume that dwarfs the pool's liquidity is usually recycled.
  if (pool.liquidityUsd && pool.liquidityUsd > 0 && pool.volume24h > 0) {
    const turnover = pool.volume24h / pool.liquidityUsd
    signals.push({
      id: "turnover",
      label: "Liquidity turnover",
      score: logScale(turnover, 3, 50),
      weight: WEIGHTS.turnover,
      value: `${turnover >= 10 ? Math.round(turnover) : turnover.toFixed(1)}× liquidity`,
      detail: `${compactUsd(pool.volume24h)} traded through ${compactUsd(pool.liquidityUsd)} of liquidity in 24h.`,
    })
  } else {
    signals.push(missing("turnover", "Liquidity turnover", "Liquidity is not reported for this pool."))
  }

  const score = combine(signals)
  const scored = signals.filter((s) => s.score !== null)

  const insufficient = txCount < 25 || trades.length < 15 || pool.volume24h < 1000 || scored.length < 3
  const verdict: Verdict = insufficient ? "insufficient" : verdictFor(score)
  const confidence = insufficient ? "low" : trades.length >= 200 && txCount >= 500 ? "high" : trades.length >= 60 ? "medium" : "low"

  const walletRows: WalletRow[] = wallets
    .map((w) => ({
      address: w.address,
      trades: w.trades.length,
      buyUsd: w.buyUsd,
      sellUsd: w.sellUsd,
      share: sampleVolume > 0 ? (w.buyUsd + w.sellUsd) / sampleVolume : 0,
      flags: flagged.get(w.address) ?? [],
    }))
    .sort((a, b) => b.share - a.share)
    .slice(0, 10)

  return {
    pool,
    holders,
    score,
    verdict,
    confidence,
    washShare,
    signals,
    findings: findings(signals, washShare, verdict),
    wallets: walletRows,
    tape: trades.map(({ t, usd, side, wallet, tx }) => ({
      t, usd, side, wallet, tx,
      flagged: isFlagged(wallet),
      flags: flagged.get(wallet) ?? [],
    })),
    sample: {
      trades: trades.length,
      wallets: wallets.length,
      volumeUsd: sampleVolume,
      fromTs: trades[0]?.t ?? null,
      toTs: trades.at(-1)?.t ?? null,
    },
    computedAt: new Date(now).toISOString(),
  }
}

/**
 * Weighted mean of the available signals, blended with the mean of the two
 * weakest. Wash trading only needs one decisive tell (a wallet doing 30 trades
 * each, holders falling while volume explodes), so strong evidence should not
 * be averaged away by signals that merely look normal.
 */
export function combine(signals: Pick<Signal, "score" | "weight">[]): number {
  const scored = signals.filter((s): s is { score: number; weight: number } => s.score !== null)
  if (scored.length === 0) return 0
  const weightSum = scored.reduce((s, x) => s + x.weight, 0)
  const mean = scored.reduce((s, x) => s + x.score * x.weight, 0) / weightSum
  const weakest = scored.map((s) => s.score).sort((a, b) => a - b).slice(0, 2)
  const floor = weakest.reduce((a, b) => a + b, 0) / weakest.length
  return Math.round(mean * 0.65 + floor * 0.35)
}

function missing(id: SignalId, label: string, detail: string): Signal {
  return { id, label, score: null, weight: WEIGHTS[id], value: "No data", detail }
}

/** The two weakest signals, phrased as plain findings. */
function findings(signals: Signal[], washShare: number, verdict: Verdict): string[] {
  if (verdict === "insufficient") return ["Too little trading to call it either way. Check back once the pool has more activity."]
  const out: string[] = []
  if (washShare >= 0.2) out.push(`${pct(washShare)} of sampled volume came from wallets with at least one flag.`)
  const weakest = signals
    .filter((s) => s.score !== null && s.score < 50)
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, 2)
  for (const s of weakest) out.push(s.detail)
  if (out.length === 0) out.push("All available signals scored at least 50. Wallets can share an owner.")
  return out.slice(0, 3)
}

/** Pool-only pre-score used to rank brief candidates before fetching trades. */
export function quickScore(pool: Pool): number {
  const tx = pool.tx24h
  const txCount = tx.buys + tx.sells
  const parts: number[] = []
  if (txCount >= 10 && tx.uniqueTraders !== null && tx.uniqueTraders > 0) parts.push(logScale(txCount / tx.uniqueTraders, 2.5, 25))
  if (pool.liquidityUsd && pool.volume24h > 0) parts.push(logScale(pool.volume24h / pool.liquidityUsd, 3, 50))
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 100
}
