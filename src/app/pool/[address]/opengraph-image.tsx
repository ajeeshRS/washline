import { ImageResponse } from "next/og"

import { analyzePool } from "@/lib/analyze"
import { count, usd } from "@/lib/format"
import { OG_SIZE, OgFrame, OgStat, ogFonts } from "@/lib/og"
import { washIndex } from "@/lib/score"
import { VERDICT_HEX, VERDICT_META } from "@/lib/verdict"

export const alt = "Wash or Real? share card"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params
  const [report, fonts] = await Promise.all([analyzePool(address).catch(() => null), ogFonts()])

  if (!report) {
    return new ImageResponse(
      (
        <OgFrame right="Solana" footer="washorreal">
          <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: 72, fontWeight: 700, letterSpacing: "-0.05em" }}>
            Pool not found
          </div>
        </OgFrame>
      ),
      { ...size, fonts },
    )
  }

  const { pool, verdict, score } = report
  const color = VERDICT_HEX[verdict]
  const tradesPerWallet =
    pool.tx24h.uniqueTraders > 0 ? ((pool.tx24h.buys + pool.tx24h.sells) / pool.tx24h.uniqueTraders).toFixed(1) : "—"
  const insufficient = verdict === "insufficient"
  const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(report.computedAt),
  )

  return new ImageResponse(
    (
      <OgFrame right={`Solana · ${pool.dex}`} footer={`${pool.address.slice(0, 6)}…${pool.address.slice(-6)} · ${date}`}>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 36 }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: "-0.04em", color: "rgba(255,255,255,0.6)" }}>
            {pool.name} is
          </div>
          {insufficient ? (
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 136, fontWeight: 700, letterSpacing: "-0.06em", lineHeight: 1 }}>
              too early
              <span style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontWeight: 400, color, marginLeft: 24, letterSpacing: "-0.02em" }}>
                to call
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 176, fontWeight: 700, letterSpacing: "-0.06em", lineHeight: 1 }}>
              {washIndex(score)}%
              <span
                style={{
                  fontFamily: "Instrument Serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                  color,
                  marginLeft: 28,
                  letterSpacing: "-0.02em",
                }}
              >
                wash
              </span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              height: 48,
              padding: "0 22px",
              borderRadius: 9999,
              border: `1px solid ${color}55`,
              background: `${color}22`,
              color,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 9999, background: color, display: "flex" }} />
            {VERDICT_META[verdict].label}
          </div>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 500, color: "rgba(255,255,255,0.6)", letterSpacing: "-0.02em" }}>
            Reality Score&nbsp;<span style={{ color: "#fff", fontWeight: 700 }}>{score}</span>/100
          </div>
        </div>

        <div style={{ display: "flex", gap: 64, marginTop: "auto", marginBottom: 34, paddingTop: 26, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <OgStat label="24h volume" value={usd(pool.volume24h)} />
          <OgStat label="Trades / wallet" value={tradesPerWallet} />
          <OgStat label="Liquidity" value={usd(pool.liquidityUsd)} />
          <OgStat label="Holders" value={count(report.holders.count)} />
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  )
}
