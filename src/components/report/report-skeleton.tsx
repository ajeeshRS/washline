import { Loader2 } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

/** Holds the exact layout of the report so nothing jumps when data streams in. */
export function ReportSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading report">
      <div className="flex items-center gap-4">
        <Skeleton className="size-10 rounded-full bg-glass-1" />
        <Skeleton className="size-12 rounded-full bg-glass-1" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-36 rounded-pill bg-glass-1" />
          <Skeleton className="h-3 w-full rounded-pill bg-glass-1" />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="flex min-h-[340px] items-center justify-center gap-8 border-t border-edge py-8">
          <div className="relative grid size-[200px] shrink-0 place-items-center rounded-full border-[7px] border-glass-1">
            <Loader2 className="size-6 animate-spin text-ink-3" />
          </div>
          <div className="hidden flex-1 flex-col gap-4 sm:flex">
            <Skeleton className="h-10 w-36 rounded-pill bg-glass-1" />
            <Skeleton className="h-12 w-52 rounded-pill bg-glass-1" />
            <Skeleton className="h-3 w-full rounded-pill bg-glass-1" />
            <Skeleton className="h-3 w-4/5 rounded-pill bg-glass-1" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 border-t border-edge py-8 sm:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[92px] rounded-lg bg-glass-1" />
          ))}
        </div>
      </div>
      <p className="type-micro py-2 text-center text-ink-3">Reading trades, wallets and holders from CoinGecko</p>
    </div>
  )
}
