import { Hourglass, ShieldAlert, ShieldCheck, ShieldX, type LucideIcon } from "lucide-react"

import type { Verdict } from "@/lib/score"
import { cn } from "@/lib/utils"
import { VERDICT_META } from "@/lib/verdict"

export const VERDICT_ICON: Record<Verdict, LucideIcon> = {
  real: ShieldCheck,
  suspicious: ShieldAlert,
  wash: ShieldX,
  insufficient: Hourglass,
}

export function VerdictBadge({
  verdict,
  size = "md",
  short = false,
  className,
}: {
  verdict: Verdict
  size?: "sm" | "md" | "lg"
  short?: boolean
  className?: string
}) {
  const meta = VERDICT_META[verdict]
  const Icon = VERDICT_ICON[verdict]
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-pill border font-semibold whitespace-nowrap",
        meta.text,
        meta.soft,
        meta.ring,
        size === "sm" && "h-6 px-2.5 text-xs [&_svg]:size-3.5",
        size === "md" && "h-8 px-3 text-[13px] [&_svg]:size-4",
        size === "lg" && "h-10 px-4 text-[15px] [&_svg]:size-[18px]",
        className,
      )}
    >
      <Icon strokeWidth={2.25} />
      {short ? meta.short : meta.label}
    </span>
  )
}
