import Link from "next/link"

import { ArrowIcon } from "@/components/arrow-icon"
import { Stagger, StaggerItem } from "@/components/motion/focus-in"
import { TokenAvatar } from "@/components/token-avatar"
import { VerdictBadge } from "@/components/verdict-badge"
import type { BriefEntry } from "@/lib/analyze"
import { age, usd } from "@/lib/format"
import { washIndex } from "@/lib/score"
import { cn } from "@/lib/utils"
import { VERDICT_META } from "@/lib/verdict"

export function BriefList({ entries, inView = false }: { entries: BriefEntry[]; inView?: boolean }) {
  return (
    <Stagger inView={inView} className="flex flex-col">
      {entries.map(({ rank, report }) => {
        const { pool, verdict, score } = report
        const meta = VERDICT_META[verdict]
        const tradesPerWallet = pool.tx24h.uniqueTraders ? (pool.tx24h.buys + pool.tx24h.sells) / pool.tx24h.uniqueTraders : null
        return (
          <StaggerItem key={pool.address} y={12}>
            <Link
              href={`/pool/${pool.address}`}
              className="group grid grid-cols-[28px_40px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-edge py-4 transition-colors duration-200 last:border-b-0 hover:bg-glass-1 sm:grid-cols-[36px_40px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_120px_24px] sm:gap-x-5 sm:rounded-lg sm:px-3"
            >
              <span className="tabular font-mono text-[13px] text-ink-3">{String(rank).padStart(2, "0")}</span>
              <TokenAvatar symbol={pool.base.symbol} image={pool.base.image} />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[15px] font-bold tracking-[-0.03em]">{pool.name}</span>
                <span className="truncate text-xs font-semibold text-ink-3">
                  {pool.dex} · {age(pool.createdAt, report.computedAt)} old
                </span>
              </span>
              <span className="hidden flex-col gap-0.5 sm:flex">
                <span className="type-micro whitespace-nowrap text-ink-4">24h volume</span>
                <span className="tabular font-mono text-[13px]">{usd(pool.volume24h)}</span>
              </span>
              <span className="hidden flex-col gap-0.5 sm:flex">
                <span className="type-micro whitespace-nowrap text-ink-4">Trades / wallet</span>
                <span className="tabular font-mono text-[13px]">{tradesPerWallet ? tradesPerWallet.toFixed(1) : "—"}</span>
              </span>
              <span className="flex flex-col items-end gap-1.5 sm:items-start">
                <span className="flex items-baseline gap-1">
                  <span className="tabular text-[22px] leading-none font-bold tracking-[-0.05em]">{washIndex(score)}%</span>
                  <span className={cn("serif-reply text-[17px]", meta.text)}>wash</span>
                </span>
                <VerdictBadge verdict={verdict} size="sm" short />
              </span>
              <span className="hidden justify-end text-ink-3 transition-colors duration-200 group-hover:text-ink sm:flex">
                <ArrowIcon />
              </span>
            </Link>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}

export function BriefListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col" aria-busy="true" aria-label="Loading brief">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-edge py-4 last:border-b-0 sm:px-3">
          <span className="h-3 w-6 animate-pulse rounded-pill bg-glass-1" />
          <span className="size-10 animate-pulse rounded-full bg-glass-1" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-32 animate-pulse rounded-pill bg-glass-1" />
            <span className="h-3 w-24 animate-pulse rounded-pill bg-glass-1" />
          </span>
          <span className="h-6 w-20 animate-pulse rounded-pill bg-glass-1" />
        </div>
      ))}
    </div>
  )
}
