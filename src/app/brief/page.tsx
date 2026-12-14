import { Activity, Gauge, ShieldX, type LucideIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { BriefList, BriefListSkeleton } from "@/components/brief/brief-list"
import { FocusIn, Stagger, StaggerItem } from "@/components/motion/focus-in"
import { SharePanel } from "@/components/report/share-panel"
import { readBrief } from "@/lib/analyze"
import { longDate, percent, timeUtc, usd } from "@/lib/format"

export const metadata: Metadata = {
  title: "Solana volume risk brief",
  description: "Compare Solana pools by Reality Score and the share of sampled volume linked to flagged wallets.",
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
              <Suspense fallback={<p className="type-body text-ink-2">Checking recent swaps across Solana pools…</p>}>
                <BriefInsight />
              </Suspense>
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

async function BriefInsight() {
  const brief = await readBrief()
  const lead = brief?.entries[0]?.report
  if (!lead) return null
  const { pool, sample, washShare, score } = lead
  return (
    <div className="space-y-4">
      <p className="type-lead">
        {pool.name} scored {score}/100. <span className="text-ink-2">
          Excluding flagged wallets leaves {percent(1 - washShare, 1)} of the {usd(sample.volumeUsd)} traded
          across {sample.trades} sampled swaps.
        </span>
      </p>
      <Link href={`/pool/${pool.address}#inspect`} className="inline-block text-sm underline underline-offset-4">
        Inspect the trades →
      </Link>
      <p className="type-caption text-ink-2">
        <a className="hover:underline" href="https://www.coingecko.com/en/api">Powered by CoinGecko API</a>
        {" · "}Pool reports can refresh before this brief.
      </p>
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
        shareText={`Solana volume brief · ${brief.stats.likelyWash} of ${brief.stats.analysed} shortlisted pools scored below 40/100. Explore the wallet patterns behind each score.`}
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
          <Tile Icon={Activity} label="Pools ranked" value={`${stats.analysed}`} />
        </StaggerItem>
        <StaggerItem>
          <Tile Icon={ShieldX} label="Below 40/100" value={`${stats.likelyWash}`} />
        </StaggerItem>
        <StaggerItem>
          <Tile Icon={Gauge} label="Median score" value={`${stats.medianScore}`} />
        </StaggerItem>
        <StaggerItem>
          <Tile Icon={Activity} label="Sampled volume" value={usd(stats.sampleVolumeUsd)} />
        </StaggerItem>
      </Stagger>

      <FocusIn delay={0.3} className="border-t border-edge pt-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:px-3">
          <h2 className="type-subtitle">{longDate(brief.date)}</h2>
          <span className="type-micro text-ink-3">{brief.candidates} pools screened · Updated {timeUtc(brief.generatedAt)}</span>
        </div>
        <p className="type-body mb-5 text-ink-2 sm:px-3">
          We screen new and trending pools, then rank a shortlist by Reality Score, lowest first. Flagged share covers up to 300 recent trades per pool.
          {" "}<a className="underline underline-offset-2" href="https://www.coingecko.com/en/api">Powered by CoinGecko API</a>
        </p>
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
