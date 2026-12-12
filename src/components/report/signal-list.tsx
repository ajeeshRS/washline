"use client"

import {
  ChartPie,
  Check,
  CircleDashed,
  Coins,
  Droplets,
  Repeat2,
  TriangleAlert,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { motion } from "motion/react"

import type { Signal, SignalId } from "@/lib/score"
import { cn } from "@/lib/utils"

export const SIGNAL_ICON: Record<SignalId, LucideIcon> = {
  diversity: Users,
  roundtrip: Repeat2,
  concentration: ChartPie,
  holders: UserPlus,
  size: Coins,
  turnover: Droplets,
}

function band(score: number) {
  if (score >= 65) return { bar: "bg-good", text: "text-good", Icon: Check, label: "Looks organic" }
  if (score >= 40) return { bar: "bg-warning", text: "text-warning", Icon: TriangleAlert, label: "Borderline" }
  return { bar: "bg-critical", text: "text-critical", Icon: X, label: "Wash pattern" }
}

const EASE = [0.23, 1, 0.32, 1] as const

export function SignalList({ signals }: { signals: Signal[] }) {
  return (
    <motion.ul
      className="flex flex-col"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
    >
      {signals.map((s) => {
        const Icon = SIGNAL_ICON[s.id]
        const b = s.score === null ? null : band(s.score)
        return (
          <motion.li
            key={s.id}
            variants={{
              hidden: { opacity: 0, filter: "blur(6px)", y: 12 },
              show: { opacity: 1, filter: "blur(0px)", y: 0, transition: { type: "spring", bounce: 0, duration: 0.7 } },
            }}
            className="grid grid-cols-[36px_1fr] gap-x-4 gap-y-1 border-b border-edge py-5 first:pt-1 last:border-b-0 last:pb-1"
          >
            <span className="row-span-3 grid size-9 place-items-center rounded-full bg-glass-1 text-ink-2">
              <Icon className="size-4" />
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-[15px] font-bold tracking-[-0.03em]">{s.label}</h3>
              <span className="font-mono text-[13px] text-ink">{s.value}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-glass-1">
                {b && s.score !== null ? (
                  <motion.div
                    className={cn("absolute inset-y-0 left-0 w-full origin-left rounded-full", b.bar)}
                    variants={{
                      hidden: { scaleX: 0 },
                      show: { scaleX: Math.max(s.score, 2) / 100, transition: { duration: 0.7, ease: EASE, delay: 0.15 } },
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 rounded-full border border-dashed border-ink-4" />
                )}
              </div>
              {b && s.score !== null ? (
                <span className={cn("flex w-[92px] shrink-0 items-center justify-end gap-1 text-xs font-semibold", b.text)}>
                  <b.Icon className="size-3.5" strokeWidth={2.5} aria-hidden />
                  <span className="tabular">{Math.round(s.score)}</span>
                  <span className="sr-only">out of 100, {b.label}</span>
                </span>
              ) : (
                <span className="flex w-[92px] shrink-0 items-center justify-end gap-1 text-xs font-semibold text-fog">
                  <CircleDashed className="size-3.5" aria-hidden />
                  No data
                </span>
              )}
            </div>
            <p className="type-caption text-ink-3">{s.detail}</p>
          </motion.li>
        )
      })}
    </motion.ul>
  )
}
