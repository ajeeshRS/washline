import { Database, Newspaper, Radar } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

import { ArrowIcon } from "@/components/arrow-icon"
import { BriefList, BriefListSkeleton } from "@/components/brief/brief-list"
import { CheckForm } from "@/components/check-form"
import { CoinGeckoLogo } from "@/components/coingecko-logo"
import { Eyebrow } from "@/components/eyebrow"
import { MethodSection } from "@/components/home/method-section"
import { FocusIn, Stagger, StaggerItem } from "@/components/motion/focus-in"
import { OrbitBadge } from "@/components/orbit-badge"
import { SkyGlow } from "@/components/sky-glow"
import { buttonVariants, Shine } from "@/components/ui/button"
import { readBrief, readSamplePools } from "@/lib/analyze"
import { usd } from "@/lib/format"
import { cn } from "@/lib/utils"

export default function Home() {
  return (
    <>
      <section className="relative isolate">
        <SkyGlow />
        <Stagger
          delay={0.15}
          className="mx-auto flex w-full max-w-content flex-col items-center px-5 pt-36 pb-20 text-center sm:px-10 sm:pt-44"
        >
          <StaggerItem>
            <Eyebrow live>
              <Radar />
              Live on Solana · data by
              <CoinGeckoLogo height={14} className="-ml-0.5" />
            </Eyebrow>
          </StaggerItem>
          <StaggerItem className="mt-7">
            <h1 className="type-display-xl">
              Is that volume
              <br />
              <span className="serif-reply">real?</span>
            </h1>
          </StaggerItem>
          <StaggerItem className="mt-6 max-w-[560px]">
            <p className="type-lead text-ink-2">
              Paste any Solana pool or token. Get a Reality Score, the wallets behind the volume and a straight verdict: Real,
              Suspicious or Likely Wash.
            </p>
          </StaggerItem>
          <StaggerItem className="mt-10 w-full max-w-[680px]">
            <div id="check" className="scroll-mt-32">
              <CheckForm />
            </div>
          </StaggerItem>
          <StaggerItem className="mt-2 w-full max-w-[680px]">
            <Suspense fallback={<SampleChipsSkeleton />}>
              <SampleChips />
            </Suspense>
          </StaggerItem>
        </Stagger>
      </section>

      <section className="mx-auto w-full max-w-content px-4 pb-24 sm:px-10">
        <FocusIn inView className="glass rounded-xl p-5 sm:p-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-5 sm:mb-6">
            <div className="flex flex-col gap-4">
              <Eyebrow live>
                <Newspaper />
                Daily brief
              </Eyebrow>
              <h2 className="type-display-m">
                Today&apos;s most <span className="serif-reply">washed pools.</span>
              </h2>
            </div>
            <Link href="/brief" className={cn(buttonVariants({ variant: "secondary" }), "group")}>
              Full brief
              <ArrowIcon />
            </Link>
          </div>
          <Suspense fallback={<BriefListSkeleton />}>
            <BriefPreview />
          </Suspense>
        </FocusIn>
      </section>

      <MethodSection />

      <section className="relative isolate overflow-hidden">
        <div className="mx-auto flex w-full max-w-content flex-col items-center gap-8 px-5 pt-28 pb-8 text-center sm:px-10">
          <FocusIn inView>
            <OrbitBadge text="Wash or real · Solana · on-chain · " />
          </FocusIn>
          <FocusIn inView delay={0.08}>
            <h2 className="type-display-l">
              Fake volume fades.
              <br />
              <span className="serif-reply">Real demand stays.</span>
            </h2>
          </FocusIn>
          <FocusIn inView delay={0.16} className="flex flex-wrap justify-center gap-2">
            <Link href="#check" className={cn(buttonVariants({ size: "lg" }), "group")}>
              <Shine />
              Check a pool
              <ArrowIcon />
            </Link>
            <Link href="/api/score/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8" className={buttonVariants({ size: "lg", variant: "secondary" })}>
              <Database />
              JSON API
            </Link>
          </FocusIn>
        </div>
      </section>
    </>
  )
}

async function SampleChips() {
  const pools = await readSamplePools()
  if (pools.length === 0) return <div className="h-9" />
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="type-micro mr-1 text-ink-3">Try a live pool</span>
      {pools.map((p) => (
        <Link
          key={p.address}
          href={`/pool/${p.address}`}
          className="glass group inline-flex h-9 items-center gap-2 rounded-pill pr-3 pl-3.5 text-[13px] font-semibold text-ink-2 transition-[color,background-color] duration-200 hover:bg-glass-2 hover:text-ink"
        >
          {p.base.symbol}
          <span className="font-mono text-[11px] font-normal text-ink-3">{usd(p.volume24h)}</span>
          <ArrowIcon className="size-3.5" />
        </Link>
      ))}
    </div>
  )
}

function SampleChipsSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" aria-hidden>
      <span className="type-micro mr-1 text-ink-3">Try a live pool</span>
      {[88, 104, 96, 92].map((w) => (
        <span key={w} className="h-9 animate-pulse rounded-pill bg-glass-1" style={{ width: w }} />
      ))}
    </div>
  )
}

async function BriefPreview() {
  const brief = await readBrief()
  if (!brief || brief.entries.length === 0) {
    return <p className="type-body py-10 text-center text-ink-3">The brief is warming up. Check back in a minute.</p>
  }
  return <BriefList entries={brief.entries.slice(0, 5)} inView />
}
