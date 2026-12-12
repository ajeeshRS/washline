import "server-only"

import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { ReactNode } from "react"

export const OG_SIZE = { width: 1200, height: 630 }

const fontDir = join(process.cwd(), "assets/fonts")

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
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 9999,
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* lucide scan-search */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <circle cx="12" cy="12" r="3" />
              <path d="m16 16-1.9-1.9" />
            </svg>
          </div>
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
        <span>Powered by CoinGecko on-chain data</span>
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
