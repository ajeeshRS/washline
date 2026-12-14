import { Activity, Gauge, ShieldX, type LucideIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { BriefList, BriefListSkeleton } from "@/components/brief/brief-list"
import { FocusIn, Stagger, StaggerItem } from "@/components/motion/focus-in"
import { SharePanel } from "@/components/report/share-panel"
import { readBrief } from "@/lib/analyze"
import { longDate, timeUtc, usd } from "@/lib/format"

export const metadata: Metadata = {
  title: "Most washed pools today",
  description: "The daily brief of Solana pools whose volume looks most wash-traded, ranked by Reality Score.",
}

export default function BriefPage() {
  return (
    <div className="relative isolate">
      <section className="wrap flex flex-col gap-14 pt-32 sm:pt-40">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
          <Stagger delay={0.1} className="flex flex-col items-start gap-6">
            <StaggerItem>
              <h1 className="type-display-xl">
                Daily brief<br />
                <span className="text-ink-2">Solana pools ranked by wash trading risk</span>
              </h1>
            </StaggerItem>
            <StaggerItem className="max-w-[440px]">
              <p className="type-body text-ink-2">
                Every hour we screen new and trending pools on CoinGecko, then check the wallets behind unusual trades.
                The lowest Reality Scores appear first.
              </p>
            </StaggerItem>
          </Stagger>
          <Suspense fallback={<div className="glass hidden aspect-[1200/630] animate-pulse rounded-xl lg:block" />}>
            <BriefShare />
          </Suspense>
        </div>

        <Suspense fallback={<BriefBodySkeleton />}>
          <BriefBody />
        </Suspense>
      </section>
    </div>
  )
}

function Tile({ Icon, label, value }: { Icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-6 border-l border-edge px-3 sm:px-5">
      <span className="type-micro inline-flex items-center gap-1.5 text-ink-3">
        <Icon className="size-3" aria-hidden />
        {label}
      </span>
      <span className="tabular text-[26px] sm:text-[34px] leading-none tracking-[-0.05em]">{value}</span>
    </div>
  )
}

async function BriefShare() {
  const brief = await readBrief()
  if (!brief || brief.entries.length === 0) return null
  return (
    <FocusIn delay={0.3}>
      <SharePanel
        path="/brief"
        imagePath="/brief/opengraph-image"
        shareText={`Today's most washed Solana pools: ${brief.stats.likelyWash} of ${brief.stats.analysed} trending pools look like wash trading. Ranked by Wash or Real?`}
        fileName={`wash-or-real-brief-${brief.date}.png`}
      />
    </FocusIn>
  )
}

async function BriefBody() {
  const brief = await readBrief()

  if (!brief || brief.entries.length === 0) {
    return (
      <FocusIn className="glass rounded-xl p-10 text-center">
        <p className="type-lead text-ink-2">The brief is warming up or the data provider is busy. Reload in a minute.</p>
      </FocusIn>
    )
  }

  const { stats } = brief
  return (
    <>
      <Stagger className="grid grid-cols-2 gap-y-7 lg:grid-cols-4" delay={0.25}>
        <StaggerItem>
          <Tile Icon={Activity} label="Pools checked" value={`${stats.analysed}`} />
        </StaggerItem>
        <StaggerItem>
          <Tile Icon={ShieldX} label="Likely wash" value={`${stats.likelyWash}`} />
        </StaggerItem>
        <StaggerItem>
          <Tile Icon={Gauge} label="Median score" value={`${stats.medianScore}`} />
        </StaggerItem>
        <StaggerItem>
          <Tile Icon={Activity} label="Flagged volume" value={usd(stats.washVolumeUsd)} />
        </StaggerItem>
      </Stagger>

      <FocusIn delay={0.3} className="border-t border-edge pt-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:px-3">
          <h2 className="type-subtitle">{longDate(brief.date)}</h2>
          <span className="type-micro text-ink-3">Updated {timeUtc(brief.generatedAt)}</span>
        </div>
        <BriefList entries={brief.entries} />
      </FocusIn>
    </>
  )
}

function BriefBodySkeleton() {
  return (
    <>
      <div className="grid grid-cols-2 gap-y-7 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="glass h-[98px] animate-pulse rounded-xl" />
        ))}
      </div>
      <div className="border-t border-edge pt-6">
        <BriefListSkeleton rows={8} />
        <p className="type-micro pt-4 text-center text-ink-3">Checking trending pools trade by trade. First load takes a few seconds.</p>
      </div>
    </>
  )
}
