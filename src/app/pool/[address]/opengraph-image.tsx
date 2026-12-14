import { ImageResponse } from "next/og"

import { analyzePool } from "@/lib/analyze"
import { count, percent, usd } from "@/lib/format"
import { OG_SIZE, OgFrame, OgStat, ogFonts } from "@/lib/og"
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
          <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: 72, fontWeight: 500, letterSpacing: "-0.05em" }}>
            Pool not found
          </div>
        </OgFrame>
      ),
      { ...size, fonts },
    )
  }

  const { pool, verdict, score } = report
  const color = VERDICT_HEX[verdict]
  const insufficient = verdict === "insufficient"
  const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(report.computedAt),
  )

  return new ImageResponse(
    (
      <OgFrame right={`Solana · ${pool.dex}`} footer={`${pool.address.slice(0, 6)}…${pool.address.slice(-6)} · ${date}`}>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 36 }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 500, letterSpacing: "-0.04em", color: "rgba(255,255,255,0.6)" }}>
            {pool.name} · Reality Score
          </div>
          {insufficient ? (
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 106, fontWeight: 500, letterSpacing: "-0.06em", lineHeight: 1 }}>
              too early
              <span style={{ fontWeight: 500, color, marginLeft: 24, letterSpacing: "-0.02em" }}>
                to call
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 176, fontWeight: 500, letterSpacing: "-0.06em", lineHeight: 1 }}>
              {score}
              <span
                style={{
                  fontWeight: 500,
                  color,
                  marginLeft: 28,
                  letterSpacing: "-0.02em",
                }}
              >
                /100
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
              borderRadius: 5,
              border: `1px solid ${color}55`,
              background: `${color}22`,
              color,
              fontSize: 24,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 9999, background: color, display: "flex" }} />
            {VERDICT_META[verdict].label}
          </div>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 500, color: "rgba(255,255,255,0.6)", letterSpacing: "-0.02em" }}>
            {report.sample.trades} sampled trades · {report.sample.wallets} wallets
          </div>
        </div>

        <div style={{ display: "flex", gap: 64, marginTop: "auto", marginBottom: 34, paddingTop: 26, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <OgStat label="24h volume" value={usd(pool.volume24h)} />
          <OgStat label="Flagged in sample" value={report.sample.volumeUsd ? percent(report.washShare, 1) : "—"} />
          <OgStat label="Liquidity" value={usd(pool.liquidityUsd)} />
          <OgStat label="Holders" value={count(report.holders.count)} />
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  )
}
