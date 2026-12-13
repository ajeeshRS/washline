"use client"

import NumberFlow from "@number-flow/react"
import { motion, useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"

import type { Verdict } from "@/lib/score"
import { VERDICT_META } from "@/lib/verdict"

const SIZE = 240
const STROKE = 14
const R = (SIZE - STROKE) / 2 - 6
const C = SIZE / 2
const SWEEP = 270 // degrees of arc
const START = 135 // degrees, measured clockwise from 3 o'clock

function polar(angleDeg: number, r = R) {
  const a = (angleDeg * Math.PI) / 180
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
}

function arcPath(from: number, to: number) {
  const s = polar(from)
  const e = polar(to)
  const large = to - from > 180 ? 1 : 0
  return `M ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y}`
}

const TRACK = arcPath(START, START + SWEEP)
const EASE = [0.23, 1, 0.32, 1] as const

/**
 * Reality Score dial. The arc draws once from zero to the score while the
 * figure rolls up to match: a one-time reveal, not a loop.
 */
export function ScoreGauge({ score, verdict }: { score: number; verdict: Verdict }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  const color = VERDICT_META[verdict].color

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score))
    return () => cancelAnimationFrame(id)
  }, [score])


  return (
    <div className="relative mx-auto aspect-square w-full max-w-[240px]" role="img" aria-label={`Reality Score ${score} out of 100`}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full overflow-visible">
        <defs>
          <filter id="gauge-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <path d={TRACK} fill="none" className="stroke-ink/8" strokeWidth={STROKE} strokeLinecap="round" />
        {score > 0 ? (
          <>
            <motion.path
              d={TRACK}
              fill="none"
              style={{ stroke: color }}
              strokeWidth={STROKE}
              strokeLinecap="round"
              opacity={0.45}
              filter="url(#gauge-glow)"
              initial={{ pathLength: reduce ? score / 100 : 0 }}
              animate={{ pathLength: score / 100 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}
            />
            <motion.path
              d={TRACK}
              fill="none"
              style={{ stroke: color }}
              strokeWidth={STROKE}
              strokeLinecap="round"
              initial={{ pathLength: reduce ? score / 100 : 0 }}
              animate={{ pathLength: score / 100 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}
            />
          </>
        ) : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
        <span className="type-micro text-ink-3">Reality Score</span>
        <span className="mt-2 flex items-baseline font-bold tracking-[-0.06em] [font-variation-settings:'opsz'_32]">
          <NumberFlow
            value={shown}
            className="tabular text-[76px] leading-none"
            transformTiming={{ duration: 1100, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }}
            spinTiming={{ duration: 1100, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }}
            opacityTiming={{ duration: 350, easing: "ease-out" }}
          />
        </span>
        <span className="mt-1 font-mono text-xs text-ink-3">out of 100</span>
      </div>
    </div>
  )
}
