"use client"

import { motion } from "motion/react"

import { percent, usd } from "@/lib/format"

const EASE = [0.23, 1, 0.32, 1] as const

/**
 * 100% bar: share of sampled volume from flagged vs unflagged wallets, with a
 * 2px surface gap between segments. The track reveals once, left to right.
 */
export function VolumeSplit({ washShare, volumeUsd }: { washShare: number; volumeUsd: number }) {
  if (!volumeUsd) return <p className="text-ink-2">No usable trades in this sample.</p>
  const wash = Math.min(1, Math.max(0, washShare))
  const unflagged = 1 - wash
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
        {unflagged > 0 ? <div className="h-full bg-series-1" style={{ flexGrow: unflagged, flexBasis: 0 }} /> : null}
      </motion.div>
      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div className="flex flex-col gap-0.5">
          <dt className="inline-flex items-center gap-1.5 font-normal text-ink-2">
            <span aria-hidden className="size-2 rounded-full bg-series-2" />
            Flagged
          </dt>
          <dd className="font-mono text-ink">
            {percent(wash)} <span className="text-ink-3">≈ {usd(wash * volumeUsd)}</span>
          </dd>
        </div>
        <div className="flex flex-col items-end gap-0.5 text-right">
          <dt className="inline-flex items-center gap-1.5 font-normal text-ink-2">
            <span aria-hidden className="size-2 rounded-full bg-series-1" />
            Unflagged
          </dt>
          <dd className="font-mono text-ink">
            {percent(unflagged)} <span className="text-ink-3">≈ {usd(unflagged * volumeUsd)}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
