"use client"

import { motion } from "motion/react"
import { useLayoutEffect, useMemo, useRef, useState } from "react"

import { percent, shortAddress, usd } from "@/lib/format"
import { filterSample, type TapePoint, type WalletFlag } from "@/lib/score"

const HEIGHT = 280
const PAD = { top: 16, right: 12, bottom: 28, left: 44 }

const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })

const patterns: { flag: WalletFlag; title: string; detail: string }[] = [
  { flag: "roundtrip", title: "Round trips", detail: "Buy and sell totals differ by at most 35% of their combined USD value." },
  { flag: "fixed-size", title: "Repeated sizes", detail: "At least half of four or more trades repeat a quote amount rounded to three significant digits." },
  { flag: "anomalous", title: "Anomalies", detail: "CoinGecko marked at least one trade as anomalous." },
]

export function TradeTape({ points }: { points: TapePoint[] }) {
  const [excluded, setExcluded] = useState<WalletFlag[]>([])
  const [expanded, setExpanded] = useState(false)
  const full = useMemo(() => filterSample(points, []), [points])
  const sample = useMemo(() => filterSample(points, excluded), [points, excluded])
  const available = patterns.filter(({ flag }) => points.some((p) => p.flags.includes(flag)))
  const allSelected = excluded.length === available.length
  if (!points.length) return <p>No trades in this sample.</p>

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <Scatter points={points} remaining={sample.points} />
        <p className="type-caption mt-2 text-ink-2">
          Each dot represents one swap. Horizontal bands indicate similar trade sizes. Axes stay fixed when filtering.
        </p>
      </div>
      <div className="flex flex-col gap-5 border-l border-edge pl-5">
        <div aria-live="polite" aria-atomic="true">
          <div className="type-caption text-ink-2">Volume remaining</div>
          <div className="type-title tabular my-2">
            {usd(sample.volumeUsd, { compact: false })} <span className="text-ink-2">/ {usd(full.volumeUsd, { compact: false })}</span>
          </div>
          <p className="type-body">{percent(sample.volumeUsd / full.volumeUsd, 1)} · {sample.points.length} trades · {sample.wallets} wallets</p>
        </div>
        {available.length ? (
          <fieldset className="space-y-2">
            <legend className="type-caption mb-2 text-ink-2">Exclude wallets by pattern</legend>
            {available.map(({ flag, title }) => (
              <label key={flag} className="flex cursor-pointer items-center gap-2 py-1">
                <input
                  type="checkbox"
                  className="size-4 accent-ink"
                  checked={excluded.includes(flag)}
                  onChange={(e) => setExcluded(e.target.checked ? [...excluded, flag] : excluded.filter((f) => f !== flag))}
                />
                {title}
              </label>
            ))}
            <button type="button" className="mt-3 w-full rounded-sm bg-ink px-4 py-3 text-sm text-canvas"
              onClick={() => setExcluded(allSelected ? [] : available.map((p) => p.flag))}>
              {allSelected ? "Restore all trades" : "Exclude all flagged wallets"}
            </button>
          </fieldset>
        ) : <p>No wallet flags in this sample.</p>}
        <p className="type-caption text-ink-2">
          Filters remove every trade by matching wallets once. The original score and wallet ledger stay fixed.
        </p>
      </div>
      <details onToggle={(event) => setExpanded(event.currentTarget.open)} className="border-t border-edge pt-4 lg:col-span-2">
        <summary className="cursor-pointer text-sm">Inspect flagged swaps on Solscan</summary>
        <div className="my-5 grid gap-4 sm:grid-cols-3">
          {patterns.map(({ flag, title, detail }) => (
            <p key={flag} className="type-caption text-ink-2"><strong className="mb-1 block font-medium text-ink">{title}</strong>{detail}</p>
          ))}
        </div>
        <p className="type-caption mb-2 text-ink-2">Full sample · Swaps by flagged wallets, newest first. Open a row to verify the transaction.</p>
        <div className="max-h-72 overflow-y-auto">
          {expanded && points.filter((p) => p.flagged && p.tx).reverse().map((p, i) => (
            <a key={i} href={`https://solscan.io/tx/${encodeURIComponent(p.tx)}`} target="_blank" rel="noreferrer"
              className="grid grid-cols-2 gap-2 border-t border-edge py-3 text-xs hover:bg-glass-1 sm:grid-cols-[1fr_1fr_1fr_2fr_1fr]">
              <span>{timeFmt.format(p.t)} UTC</span>
              <span className="font-mono">{shortAddress(p.wallet)}</span>
              <span>{p.side} · {usd(p.usd)}</span>
              <span>{patterns.filter(({ flag }) => p.flags.includes(flag)).map(({ title }) => title).join(", ")}</span>
              <span className="underline">Transaction ↗</span>
            </a>
          ))}
          {!points.some((p) => p.flagged && p.tx) && <p>No flagged transactions to show.</p>}
        </div>
      </details>
    </div>
  )
}

function Scatter({ points, remaining }: { points: TapePoint[]; remaining: TapePoint[] }) {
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
    const plotted = valid.map((p) => ({ point: p, ...p, cx: r1(x(p.t)), cy: r1(y(p.usd)) }))
    return { t0, t1, decades, y, plotted }
  }, [points, width])

  const visible = useMemo(() => {
    const keep = new Set(remaining)
    return geo.plotted.filter((p) => keep.has(p.point))
  }, [geo, remaining])
  const active = hover === null ? null : visible[hover]

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    let best = -1
    let bestD = 24 * 24 // hit radius well beyond the 3.5px mark
    visible.forEach((p, i) => {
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
        aria-label={`Scatter of ${visible.length} recent trades by time and size`}
      >
        {geo.decades.map((d) => (
          <g key={d}>
            <line x1={PAD.left} x2={width - PAD.right} y1={geo.y(10 ** d)} y2={geo.y(10 ** d)} className="stroke-edge" />
            <text
              x={PAD.left - 8}
              y={geo.y(10 ** d)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-ink-3 font-mono text-[10px]"
            >
              {decadeLabel(d)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={HEIGHT - 8} className="fill-ink-3 font-mono text-[10px]">
          {timeFmt.format(geo.t0)} UTC
        </text>
        <text x={width - PAD.right} y={HEIGHT - 8} textAnchor="end" className="fill-ink-3 font-mono text-[10px]">
          {timeFmt.format(geo.t1)} UTC
        </text>

        {visible.map((p, i) =>
          p.flagged ? (
            <circle key={i} cx={p.cx} cy={p.cy} r={3.5} strokeWidth={1.5} className="fill-series-2 stroke-raised" />
          ) : (
            <circle key={i} cx={p.cx} cy={p.cy} r={3} strokeWidth={1.5} className="fill-raised stroke-series-1" />
          ),
        )}

        {active ? (
          <circle
            cx={active.cx}
            cy={active.cy}
            r={7}
            fill="none"
            strokeWidth={1.5}
            className="stroke-ink"
            pointerEvents="none"
          />
        ) : null}
      </motion.svg>

      {!visible.length && <p className="absolute inset-x-0 top-1/2 text-center text-sm">No trades remain with these filters.</p>}
      {active ? (
        <div
          className="pointer-events-none absolute z-10 w-max rounded-md border border-edge bg-overlay/95 px-3 py-2 text-xs shadow-none backdrop-blur-[10px]"
          style={{
            left: Math.min(Math.max(active.cx, 90), width - 90),
            top: active.cy - 12,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="flex items-center gap-2 font-normal">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={active.flagged ? { background: "var(--series-2)" } : { boxShadow: "inset 0 0 0 1.5px var(--series-1)" }}
            />
            {active.flagged ? "Flagged wallet" : "Unflagged wallet"} · {active.side === "buy" ? "Buy" : "Sell"}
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
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-normal text-ink-2">
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className="size-2.5 rounded-full" style={{ boxShadow: "inset 0 0 0 1.5px var(--series-1)" }} />
        Unflagged wallet
      </span>
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className="size-2.5 rounded-full" style={{ background: "var(--series-2)" }} />
        Flagged wallet
      </span>
    </div>
  )
}
