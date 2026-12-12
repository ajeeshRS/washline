import { ImageResponse } from "next/og"

import { readBrief } from "@/lib/analyze"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"
import { washIndex } from "@/lib/score"
import { VERDICT_HEX } from "@/lib/verdict"

export const alt = "Most washed Solana pools today"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  const [brief, fonts] = await Promise.all([readBrief(), ogFonts()])
  const top = brief?.entries.slice(0, 4) ?? []
  const date = brief
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
        new Date(brief.generatedAt),
      )
    : ""

  return new ImageResponse(
    (
      <OgFrame right="Daily brief" footer={date ? `${date} · ${brief?.stats.analysed} pools checked` : "Solana"}>
        <div style={{ display: "flex", gap: 56, marginTop: 44, flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 440 }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1 }}>Most washed</div>
            <div
              style={{
                display: "flex",
                fontFamily: "Instrument Serif",
                fontStyle: "italic",
                fontSize: 80,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
              }}
            >
              pools today.
            </div>
            {brief ? (
              <div style={{ display: "flex", marginTop: 28, fontSize: 24, fontWeight: 500, color: "rgba(255,255,255,0.6)", letterSpacing: "-0.02em" }}>
                {brief.stats.likelyWash} of {brief.stats.analysed} trending pools look wash-traded.
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 12 }}>
            {top.map(({ rank, report }) => (
              <div
                key={report.pool.address}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "16px 22px",
                  borderRadius: 24,
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span style={{ fontFamily: "Fragment Mono", fontSize: 18, color: "rgba(255,255,255,0.4)" }}>
                  {String(rank).padStart(2, "0")}
                </span>
                <span style={{ display: "flex", flex: 1, fontSize: 28, fontWeight: 700, letterSpacing: "-0.04em" }}>
                  {report.pool.name.length > 18 ? `${report.pool.name.slice(0, 17)}…` : report.pool.name}
                </span>
                <span style={{ display: "flex", alignItems: "baseline", fontSize: 36, fontWeight: 700, letterSpacing: "-0.05em" }}>
                  {washIndex(report.score)}%
                  <span
                    style={{
                      fontFamily: "Instrument Serif",
                      fontStyle: "italic",
                      fontWeight: 400,
                      fontSize: 30,
                      marginLeft: 8,
                      color: VERDICT_HEX[report.verdict],
                    }}
                  >
                    wash
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  )
}
