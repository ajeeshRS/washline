import {
  Activity,
  ArrowLeft,
  CalendarClock,
  ChartScatter,
  Droplets,
  ExternalLink,
  Fingerprint,
  Share2,
  Users,
  Wallet,
  Waves,
} from "lucide-react"
import Link from "next/link"

import { FocusIn, Stagger, StaggerItem } from "@/components/motion/focus-in"
import { ScoreGauge } from "@/components/report/score-gauge"
import { SharePanel } from "@/components/report/share-panel"
import { SignalList } from "@/components/report/signal-list"
import { StatTile } from "@/components/report/stat-tile"
import { TapeLegend, TradeTape } from "@/components/report/trade-tape"
import { VolumeSplit } from "@/components/report/volume-split"
import { WalletTable } from "@/components/report/wallet-table"
import { TokenAvatar } from "@/components/token-avatar"
import { VerdictBadge } from "@/components/verdict-badge"
import { age, compact, count, percent, shortAddress, timeUtc, usd } from "@/lib/format"
import type { Report } from "@/lib/score"
import { cn } from "@/lib/utils"
import { VERDICT_META } from "@/lib/verdict"

function Section({
  title,
  eyebrow,
  Icon,
  aside,
  children,
  className,
}: {
  title: string
  eyebrow: string
  Icon: typeof Activity
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <FocusIn inView className={cn("border-t border-edge pt-7 pb-10", className)}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <span className="type-micro inline-flex items-center gap-1.5 text-ink-3">
            <Icon className="size-3" aria-hidden />
            {eyebrow}
          </span>
          <h2 className="type-title">{title}</h2>
        </div>
        {aside}
      </div>
      {children}
    </FocusIn>
  )
}

export function ReportView({ report }: { report: Report }) {
  const { pool, verdict, score } = report
  const meta = VERDICT_META[verdict]
  const insufficient = verdict === "insufficient"
  const txCount = pool.tx24h.buys + pool.tx24h.sells
  const path = `/pool/${pool.address}`
  const remaining = percent(1 - report.washShare, 1)
  const shareText = insufficient
    ? `${pool.name} on Solana is too early to call. Checked with Wash or Real?`
    : `${pool.name} · Reality Score ${score}/100. Excluding flagged wallets leaves ${remaining} of volume in a ${report.sample.trades}-swap sample. Inspect the trades on Wash or Real?`

  return (
    <div className="flex flex-col gap-5">
      {/* Identity row */}
      <FocusIn className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/"
            aria-label="Check another pool"
            className="glass grid size-10 shrink-0 place-items-center rounded-full text-ink-2 transition-[color,background-color] duration-200 hover:bg-glass-2 hover:text-ink"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <TokenAvatar symbol={pool.base.symbol} image={pool.base.image} className="size-12" />
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="type-title truncate">{pool.name}</h1>
            <p className="flex flex-wrap items-center gap-x-2 text-xs font-normal text-ink-3">
              <span>{pool.dex}</span>
              <span aria-hidden className="size-1 rounded-full bg-ink-4" />
              <span>{pool.base.name}</span>
              <span aria-hidden className="size-1 rounded-full bg-ink-4" />
              <span className="font-mono font-normal">{shortAddress(pool.address, 6, 6)}</span>
            </p>
          </div>
        </div>
        <Link
          href={`https://www.geckoterminal.com/solana/pools/${pool.address}`}
          target="_blank"
          rel="noreferrer"
          className="glass group inline-flex h-9 items-center gap-2 rounded-pill px-4 text-[13px] font-normal text-ink-2 transition-[color,background-color] duration-200 hover:bg-glass-2 hover:text-ink"
        >
          GeckoTerminal
          <ExternalLink className="size-3.5" />
        </Link>
      </FocusIn>

      <div className="type-caption flex flex-wrap justify-between gap-2 text-ink-2">
        <a className="hover:underline" href="https://www.coingecko.com/en/api">Powered by CoinGecko API</a>
        <span>Checked {timeUtc(report.computedAt)} · Sample depth: {report.confidence}</span>
      </div>
      {/* Verdict hero */}
      <div className="grid gap-5 lg:gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <FocusIn delay={0.05} className="border-t border-edge py-8">
          <div className="relative grid items-center gap-8 sm:grid-cols-[minmax(160px,38%)_1fr]">
            {insufficient ? <p className="type-title">More data needed</p> : <ScoreGauge score={score} verdict={verdict} />}
            <div className="flex flex-col gap-5">
              <VerdictBadge verdict={verdict} size="lg" />
              <p className="type-caption text-ink-2">
                Higher scores mean fewer warning signs. A flag can also reflect arbitrage or market making.
              </p>
              <ul className="flex flex-col gap-2.5">
                {report.findings.map((f) => (
                  <li key={f} className="type-body flex gap-2.5 text-ink-2">
                    <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full" style={{ background: meta.color }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FocusIn>

        <FocusIn delay={0.12} className="flex flex-col gap-6 border-t border-edge py-8">
          <Stagger className="grid grid-cols-2 gap-y-7 sm:grid-cols-3" delay={0.2}>
            <StaggerItem>
              <StatTile Icon={Activity} label="24h volume" value={usd(pool.volume24h)} hint={`${usd(pool.volume1h)} last hour`} />
            </StaggerItem>
            <StaggerItem>
              <StatTile Icon={Droplets} label="Liquidity" value={usd(pool.liquidityUsd)} hint={pool.fdvUsd ? `FDV ${usd(pool.fdvUsd)}` : undefined} />
            </StaggerItem>
            <StaggerItem>
              <StatTile Icon={Waves} label="24h trades" value={count(txCount)} hint={`${compact(pool.tx24h.buys)} buys · ${compact(pool.tx24h.sells)} sells`} />
            </StaggerItem>
            <StaggerItem>
              <StatTile
                Icon={Users}
                label="Traders"
                value={count(pool.tx24h.uniqueTraders)}
                hint={`${compact(pool.tx24h.buyers)} buy · ${compact(pool.tx24h.sellers)} sell`}
              />
            </StaggerItem>
            <StaggerItem>
              <StatTile
                Icon={Wallet}
                label="Holders"
                value={count(report.holders.count)}
                hint={report.holders.top10Pct !== null ? `Top 10 own ${report.holders.top10Pct.toFixed(1)}%` : undefined}
              />
            </StaggerItem>
            <StaggerItem>
              <StatTile Icon={CalendarClock} label="Pool age" value={age(pool.createdAt, report.computedAt)} hint={pool.priceChange24h !== null ? `${pool.priceChange24h > 0 ? "+" : ""}${pool.priceChange24h.toFixed(1)}% in 24h` : undefined} />
            </StaggerItem>
          </Stagger>
          <div className="mt-auto flex flex-col gap-3 border-t border-edge pt-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-medium tracking-[-0.03em]">Sampled volume</h2>
              <span className="type-micro text-ink-3">{report.sample.trades} trades · {report.sample.wallets} wallets</span>
            </div>
            <VolumeSplit washShare={report.washShare} volumeUsd={report.sample.volumeUsd} />
            {report.sample.volumeUsd > 0 && (
              <a href="#inspect" className="text-sm underline underline-offset-4">Filter the trade sample ↓</a>
            )}
          </div>
        </FocusIn>
      </div>

      <div id="inspect" className="scroll-mt-20">
        <Section eyebrow="Trade tape" title="What remains if you exclude flagged wallets?" Icon={ChartScatter} aside={<TapeLegend />}>
          <TradeTape points={report.tape} />
        </Section>
      </div>

      {/* Evidence */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
        <Section eyebrow="Six signals" title="What the score is made of" Icon={Fingerprint}>
          <SignalList signals={report.signals} />
        </Section>

        <div className="flex flex-col gap-5">
          <Section eyebrow="Share" title="Share the report" Icon={Share2}>
            <SharePanel
              path={path}
              imagePath={`${path}/opengraph-image`}
              shareText={shareText}
              fileName={`wash-or-real-${pool.base.symbol.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`}
            />
          </Section>
        </div>
      </div>

      <Section
        eyebrow="Wallet ledger"
        title="Largest wallets in the full sample"
        Icon={Wallet}
        aside={<span className="type-micro text-ink-3">Top {report.wallets.length} of {report.sample.wallets} wallets</span>}
      >
        <WalletTable wallets={report.wallets} />
      </Section>

      <FocusIn inView>
        <p className="type-caption px-2 text-center text-ink-3">
          Computed {timeUtc(report.computedAt)} from 24h pool stats and the last {report.sample.trades} trades via the CoinGecko
          on-chain API. Sample depth: {report.confidence}. Trading patterns cannot establish intent.
        </p>
      </FocusIn>
    </div>
  )
}
