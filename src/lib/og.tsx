import "server-only"

import { readFileSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { ReactNode } from "react"

import { logoSvg } from "@/lib/logo"

export const OG_SIZE = { width: 1200, height: 630 }

const fontDir = join(process.cwd(), "assets/fonts")

const svgDataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`

/** The mark in white for the dark card. */
const LOGO_SRC = svgDataUri(logoSvg({ ink: "#ffffff", size: 40 }))

/** CoinGecko's official lockup for dark backgrounds (public/brand). */
const COINGECKO_SRC = svgDataUri(
  readFileSync(join(process.cwd(), "public/brand/coingecko-on-dark.svg"), "utf8"),
)

let fontsPromise: Promise<
  Array<{ name: string; data: Buffer; weight: 400 | 500 | 700; style: "normal" | "italic" }>
> | null = null

/** Inter (display cut), Instrument Serif italic and Fragment Mono, read once per server. */
export function ogFonts() {
  fontsPromise ??= Promise.all([
    readFile(join(fontDir, "Inter-Bold.ttf")),
    readFile(join(fontDir, "Inter-Medium.ttf")),
    readFile(join(fontDir, "InstrumentSerif-Italic.ttf")),
    readFile(join(fontDir, "FragmentMono-Regular.ttf")),
  ]).then(([bold, medium, serif, mono]) => [
    { name: "Inter", data: bold, weight: 700, style: "normal" },
    { name: "Inter", data: medium, weight: 500, style: "normal" },
    { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
    { name: "Fragment Mono", data: mono, weight: 400, style: "normal" },
  ])
  return fontsPromise
}

/** Shared frame: black canvas, sky glow, wordmark, footer line. */
export function OgFrame({ children, right, footer }: { children: ReactNode; right: string; footer: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#000",
        color: "#fff",
        fontFamily: "Inter",
        position: "relative",
        padding: "56px 64px",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -260,
          right: -160,
          width: 900,
          height: 620,
          display: "flex",
          borderRadius: 9999,
          background:
            "radial-gradient(closest-side, rgba(0,128,255,0.55) 0%, rgba(25,0,150,0.35) 45%, rgba(0,0,0,0) 100%)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
          <img src={LOGO_SRC} width={40} height={40} alt="" />
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 28, fontWeight: 700, letterSpacing: "-0.05em" }}>
            Wash or&nbsp;
            <span style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontWeight: 400, fontSize: 32, letterSpacing: "-0.02em" }}>
              Real?
            </span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Fragment Mono",
            fontSize: 16,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.6)",
            padding: "10px 18px",
            borderRadius: 9999,
            border: "1px solid rgba(255,255,255,0.15)",
            background: "rgba(255,255,255,0.08)",
          }}
        >
          {right}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>{children}</div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "Fragment Mono",
          fontSize: 15,
          color: "rgba(255,255,255,0.4)",
          letterSpacing: "0.04em",
        }}
      >
        <span>{footer}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          On-chain data powered by
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
          <img src={COINGECKO_SRC} width={119} height={26} alt="CoinGecko" />
        </span>
      </div>
    </div>
  )
}

export function OgStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span
        style={{
          fontFamily: "Fragment Mono",
          fontSize: 14,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.4)",
        }}
      >
        {label}
      </span>
      <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.04em" }}>{value}</span>
    </div>
  )
}
