"use client"

import { motion } from "motion/react"
import { useLayoutEffect, useMemo, useRef, useState } from "react"

import { shortAddress, usd } from "@/lib/format"
import type { TapePoint } from "@/lib/score"

const HEIGHT = 280
const PAD = { top: 16, right: 12, bottom: 28, left: 44 }
const SURFACE = "#0d0d0d"
const ORGANIC = "#2f9bff"
const FLAGGED = "#ff4f6e"

const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })

/**
 * Trade tape: every sampled trade placed by time (x) and USD size on a log
 * scale (y). Fixed-size bots show up as flat horizontal bands. Flagged wallets
 * are filled; organic trades are rings, so identity never rests on colour.
 */
export function TradeTape({ points }: { points: TapePoint[] }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [hover, setHover] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const geo = useMemo(() => {
    const valid = points.filter((p) => p.usd > 0)
    const t0 = Math.min(...valid.map((p) => p.t))
    const t1 = Math.max(...valid.map((p) => p.t))
    const minLog = Math.floor(Math.log10(Math.max(0.1, Math.min(...valid.map((p) => p.usd)))))
    const maxLog = Math.ceil(Math.log10(Math.max(...valid.map((p) => p.usd), 10)))
    const innerW = width - PAD.left - PAD.right
    const innerH = HEIGHT - PAD.top - PAD.bottom
    const x = (t: number) => PAD.left + (t1 === t0 ? innerW / 2 : ((t - t0) / (t1 - t0)) * innerW)
    const y = (v: number) =>
      Math.round((PAD.top + innerH - ((Math.log10(Math.max(v, 0.1)) - minLog) / Math.max(1, maxLog - minLog)) * innerH) * 10) / 10
    const decades = Array.from({ length: maxLog - minLog + 1 }, (_, i) => minLog + i)
    // Round so server and browser Math.log10 drift can't cause a hydration mismatch.
    const r1 = (n: number) => Math.round(n * 10) / 10
    const plotted = valid.map((p) => ({ ...p, cx: r1(x(p.t)), cy: r1(y(p.usd)) }))
    return { t0, t1, decades, y, plotted }
  }, [points, width])

  if (geo.plotted.length === 0) {
    return <p className="type-body py-16 text-center text-ink-3">No trades in the sample yet.</p>
  }

  const active = hover === null ? null : geo.plotted[hover]

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    let best = -1
    let bestD = 24 * 24 // hit radius well beyond the 3.5px mark
    geo.plotted.forEach((p, i) => {
      const d = (p.cx - mx) ** 2 + (p.cy - my) ** 2
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    setHover(best === -1 ? null : best)
  }

  const decadeLabel = (d: number) => usd(10 ** d).replace(".00", "")

  return (
    <div ref={wrapRef} className="relative w-full">
      <motion.svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className="block h-auto w-full touch-pan-y"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
        role="img"
        aria-label={`Scatter of ${geo.plotted.length} recent trades by time and size`}
      >
        {geo.decades.map((d) => (
          <g key={d}>
            <line x1={PAD.left} x2={width - PAD.right} y1={geo.y(10 ** d)} y2={geo.y(10 ** d)} stroke="rgb(255 255 255 / 0.08)" />
            <text
              x={PAD.left - 8}
              y={geo.y(10 ** d)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-[rgb(255_255_255/0.4)] font-mono text-[10px]"
            >
              {decadeLabel(d)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={HEIGHT - 8} className="fill-[rgb(255_255_255/0.4)] font-mono text-[10px]">
          {timeFmt.format(geo.t0)} UTC
        </text>
        <text x={width - PAD.right} y={HEIGHT - 8} textAnchor="end" className="fill-[rgb(255_255_255/0.4)] font-mono text-[10px]">
          {timeFmt.format(geo.t1)} UTC
        </text>

        {geo.plotted.map((p, i) =>
          p.flagged ? (
            <circle key={i} cx={p.cx} cy={p.cy} r={3.5} fill={FLAGGED} stroke={SURFACE} strokeWidth={1.5} />
          ) : (
            <circle key={i} cx={p.cx} cy={p.cy} r={3} fill={SURFACE} stroke={ORGANIC} strokeWidth={1.5} />
          ),
        )}

        {active ? (
          <circle
            cx={active.cx}
            cy={active.cy}
            r={7}
            fill="none"
            stroke="#ffffff"
            strokeWidth={1.5}
            pointerEvents="none"
          />
        ) : null}
      </motion.svg>

      {active ? (
        <div
          className="pointer-events-none absolute z-10 w-max rounded-md border border-edge bg-overlay/95 px-3 py-2 text-xs shadow-none backdrop-blur-[10px]"
          style={{
            left: Math.min(Math.max(active.cx, 90), width - 90),
            top: active.cy - 12,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="flex items-center gap-2 font-semibold">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={active.flagged ? { background: FLAGGED } : { boxShadow: `inset 0 0 0 1.5px ${ORGANIC}` }}
            />
            {active.flagged ? "Flagged wallet" : "Organic"} · {active.side === "buy" ? "Buy" : "Sell"}
          </div>
          <div className="mt-1 flex gap-3 font-mono text-[11px] text-ink-2">
            <span className="text-ink">{usd(active.usd)}</span>
            <span>{shortAddress(active.wallet)}</span>
            <span>{timeFmt.format(active.t)}</span>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function TapeLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-2">
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className="size-2.5 rounded-full" style={{ boxShadow: `inset 0 0 0 1.5px ${ORGANIC}` }} />
        Organic trade
      </span>
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className="size-2.5 rounded-full" style={{ background: FLAGGED }} />
        Flagged wallet
      </span>
    </div>
  )
}
