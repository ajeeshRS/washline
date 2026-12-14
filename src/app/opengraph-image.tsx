import { ImageResponse } from "next/og"

import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"

export const alt = "Wash or Real? Fake volume detector for Solana pools"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  const fonts = await ogFonts()
  return new ImageResponse(
    (
      <OgFrame right="Solana · on-chain" footer="Reality Score · wallet evidence · daily brief">
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 500, letterSpacing: "-0.05em", lineHeight: 1 }}>Is that volume</div>
          <div
            style={{
              display: "flex",
              fontSize: 140,
              letterSpacing: "-0.02em",
              lineHeight: 1,
              color: "#b2b2ae",
            }}
          >
            real?
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  )
}
