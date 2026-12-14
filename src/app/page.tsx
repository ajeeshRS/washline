import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

import { ArrowIcon } from "@/components/arrow-icon"
import { BriefList, BriefListSkeleton } from "@/components/brief/brief-list"
import { CheckForm } from "@/components/check-form"
import { CoinGeckoLogo } from "@/components/coingecko-logo"
import { MethodSection } from "@/components/home/method-section"
import { TokenAvatar } from "@/components/token-avatar"
import { readBrief, readSamplePools } from "@/lib/analyze"
import { count, usd } from "@/lib/format"

export default function Home() {
  return (
    <>
      <div className="wrap grid items-center gap-16 pt-32 pb-16 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:pt-40 lg:pb-28">
        <section id="check" className="scroll-mt-32">
          <h1 className="text-[clamp(3rem,5.4vw,5rem)] leading-[1.02] tracking-[-0.055em]">
            Is that volume<br />real?
          </h1>
          <p className="mt-6 max-w-sm text-[17px] leading-snug tracking-[-0.02em] text-ink-2">
            See which wallets drive Solana trading volume. Filter unusual trading patterns and inspect individual swaps.
          </p>
          <CheckForm className="mt-7 max-w-lg" />
        </section>

        <Suspense fallback={<div className="h-80 animate-pulse bg-glass-1" aria-label="Loading trending pools" aria-busy="true" />}>
          <SamplePools />
        </Suspense>
      </div>

      <section className="wrap border-t border-edge pt-10 pb-20 sm:pb-32">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <h2 className="type-display-m">Daily brief</h2>
          <Link href="/brief" className="group inline-flex items-center gap-2 text-[13px] hover:underline">
            Full brief <ArrowIcon />
          </Link>
        </div>
        <Suspense fallback={<BriefListSkeleton />}>
          <BriefPreview />
        </Suspense>
      </section>
      <MethodSection />
    </>
  )
}

async function SamplePools() {
  const pools = await readSamplePools()
  return (
    <section aria-labelledby="trending" className="min-w-0">
      <div className="mb-5 flex items-center justify-between">
        <h2 id="trending" className="type-subtitle">Trending on Solana</h2>
        <a href="https://www.coingecko.com/en/api" className="inline-flex items-center gap-1 text-xs text-ink-2">Powered by <CoinGeckoLogo height={16} /></a>
      </div>
      <div className="flex justify-between border-b border-edge pb-2 text-xs text-ink-2">
        <span>Pool</span>
        <span className="mr-8">24h volume</span>
      </div>
      {!pools.length && <p className="py-8 text-ink-2">Trending pools are temporarily unavailable.</p>}
      {pools.map((p, index) => {
        const { buys, sells } = p.tx24h
        return (
          <Link key={p.address} href={`/pool/${p.address}`} className="group flex items-center gap-3 border-b border-edge py-3 hover:bg-glass-1">
            <span className="grid h-14 w-16 shrink-0 place-items-center bg-size-[100%_100%] sm:w-20" style={{ backgroundImage: `url(/field-${index % 4}.webp)` }}>
              <TokenAvatar symbol={p.base.symbol} image={p.base.image} className="size-8 bg-raised ring-2 ring-white/80" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">{p.name}</p>
              <p className="mt-1 truncate text-xs text-ink-2">{count(buys)} buys · {count(sells)} sells</p>
            </div>
            <div className="w-18 text-right">
              <p className="tabular text-base tracking-tight">{usd(p.volume24h)}</p>
              <div className="mt-2 flex h-1 gap-0.5" aria-hidden>
                <span className="bg-ink" style={{ flex: buys }} />
                <span className="bg-ink/25" style={{ flex: sells }} />
              </div>
            </div>
            <ArrowUpRight className="size-4 shrink-0 text-ink-3 group-hover:text-ink" />
          </Link>
        )
      })}
    </section>
  )
}

async function BriefPreview() {
  const brief = await readBrief()
  if (!brief?.entries.length) {
    return <p className="type-body py-10 text-ink-3">The brief is unavailable. Try again in a minute.</p>
  }
  return <BriefList entries={brief.entries.slice(0, 5)} />
}
