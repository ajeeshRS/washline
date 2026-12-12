import { describe, expect, it } from "vitest"

import type { Holders, Pool, Trade } from "@/lib/onchain"
import { combine, computeReport, linScale, logScale, verdictFor } from "@/lib/score"

const NOW = Date.parse("2026-12-12T12:00:00Z")

function pool(overrides: Partial<Pool> = {}): Pool {
  return {
    address: "Pool1111111111111111111111111111111111111111",
    name: "TEST / SOL",
    dex: "PumpSwap",
    createdAt: new Date(NOW - 6 * 3600 * 1000).toISOString(),
    priceUsd: 0.001,
    fdvUsd: 1_000_000,
    marketCapUsd: null,
    liquidityUsd: 100_000,
    volume24h: 300_000,
    volume1h: 20_000,
    priceChange24h: 12,
    tx24h: { buys: 1500, sells: 1100, buyers: 1100, sellers: 800, uniqueTraders: 1500 },
    tx1h: { buys: 100, sells: 80, buyers: 90, sellers: 70, uniqueTraders: 140 },
    base: { address: "Base1111111111111111111111111111111111111111", name: "Test", symbol: "TEST", image: null },
    quote: { address: "So11111111111111111111111111111111111111112", symbol: "SOL" },
    ...overrides,
  }
}

const holders: Holders = { count: 2000, top10Pct: 18, growth24h: 600 }

/** 300 trades from 280 different wallets with varied sizes: organic demand. */
function organicTrades(): Trade[] {
  return Array.from({ length: 300 }, (_, i) => ({
    t: NOW - (300 - i) * 4000,
    wallet: `w${i % 280}`,
    side: i % 3 === 0 ? "sell" : "buy",
    usd: 20 + ((i * 37) % 400),
    quoteAmount: 0.1 + ((i * 13) % 97) / 31,
    anomalous: false,
    tx: `tx${i}`,
  }))
}

/** 300 trades from 6 wallets buying and selling the same fixed size: wash. */
function washTrades(): Trade[] {
  return Array.from({ length: 300 }, (_, i) => ({
    t: NOW - (300 - i) * 1000,
    wallet: `bot${i % 6}`,
    side: Math.floor(i / 6) % 2 === 0 ? "buy" : "sell",
    usd: 250,
    quoteAmount: 2,
    anomalous: false,
    tx: `tx${i}`,
  }))
}

describe("scales", () => {
  it("maps best to 100 and worst to 0 in either direction", () => {
    expect(linScale(0.1, 0.1, 0.6)).toBe(100)
    expect(linScale(0.6, 0.1, 0.6)).toBe(0)
    expect(logScale(3, 3, 0.1)).toBe(100)
    expect(logScale(0.1, 3, 0.1)).toBe(0)
    expect(logScale(1000, 2.5, 25)).toBe(0)
  })

  it("assigns verdict bands", () => {
    expect(verdictFor(80)).toBe("real")
    expect(verdictFor(50)).toBe("suspicious")
    expect(verdictFor(10)).toBe("wash")
  })

  it("does not let healthy signals average away a decisive tell", () => {
    const signals = [0, 80, 80, 80, 80, 80].map((score) => ({ score, weight: 1 / 6 }))
    expect(combine(signals)).toBeLessThan(65)
  })
})

describe("computeReport", () => {
  it("rates many independent wallets as real", () => {
    const report = computeReport(pool(), organicTrades(), holders, NOW)
    expect(report.verdict).toBe("real")
    expect(report.washShare).toBeLessThan(0.1)
  })

  it("rates a handful of round-tripping fixed-size bots as wash", () => {
    const report = computeReport(
      pool({
        volume24h: 5_000_000,
        liquidityUsd: 60_000,
        tx24h: { buys: 9000, sells: 9000, buyers: 120, sellers: 118, uniqueTraders: 150 },
      }),
      washTrades(),
      { count: 300, top10Pct: 55, growth24h: -10 },
      NOW,
    )
    expect(report.verdict).toBe("wash")
    expect(report.washShare).toBeGreaterThan(0.9)
    expect(report.wallets[0].flags).toContain("roundtrip")
    expect(report.wallets[0].flags).toContain("fixed-size")
  })

  it("refuses to call a pool with almost no trading", () => {
    const report = computeReport(
      pool({ volume24h: 400, tx24h: { buys: 5, sells: 3, buyers: 4, sellers: 3, uniqueTraders: 6 } }),
      organicTrades().slice(0, 8),
      holders,
      NOW,
    )
    expect(report.verdict).toBe("insufficient")
  })

  it("judges established tokens on volume per holder, not growth", () => {
    const old = pool({ createdAt: new Date(NOW - 90 * 24 * 3600 * 1000).toISOString() })
    const report = computeReport(old, organicTrades(), { count: 50_000, top10Pct: 20, growth24h: -40 }, NOW)
    const h = report.signals.find((s) => s.id === "holders")
    expect(h?.value).toContain("/ holder")
    expect(h?.score).toBe(100)
  })
})
