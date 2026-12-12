"use client"

import { motion } from "motion/react"

import { percent, usd } from "@/lib/format"

const EASE = [0.23, 1, 0.32, 1] as const

/**
 * 100% bar: share of sampled volume from flagged vs organic wallets, with a
 * 2px surface gap between segments. The track reveals once, left to right.
 */
export function VolumeSplit({ washShare, volume24h }: { washShare: number; volume24h: number }) {
  const wash = Math.min(1, Math.max(0, washShare))
  const organic = 1 - wash
  return (
    <div className="flex flex-col gap-3">
      <motion.div
        aria-hidden
        className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full"
        initial={{ clipPath: "inset(0 100% 0 0 round 999px)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0 round 999px)" }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
      >
        {wash > 0 ? <div className="h-full bg-series-2" style={{ flexGrow: wash, flexBasis: 0 }} /> : null}
        {organic > 0 ? <div className="h-full bg-series-1" style={{ flexGrow: organic, flexBasis: 0 }} /> : null}
      </motion.div>
      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div className="flex flex-col gap-0.5">
          <dt className="inline-flex items-center gap-1.5 font-semibold text-ink-2">
            <span aria-hidden className="size-2 rounded-full bg-series-2" />
            Flagged
          </dt>
          <dd className="font-mono text-ink">
            {percent(wash)} <span className="text-ink-3">≈ {usd(wash * volume24h)}</span>
          </dd>
        </div>
        <div className="flex flex-col items-end gap-0.5 text-right">
          <dt className="inline-flex items-center gap-1.5 font-semibold text-ink-2">
            <span aria-hidden className="size-2 rounded-full bg-series-1" />
            Organic
          </dt>
          <dd className="font-mono text-ink">
            {percent(organic)} <span className="text-ink-3">≈ {usd(organic * volume24h)}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
