import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function LiveDot({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex size-1.5", className)}>
      <span className="absolute inset-0 animate-live rounded-full bg-sky" />
      <span className="relative size-1.5 rounded-full bg-sky" />
    </span>
  )
}

export function Eyebrow({ children, live = false, className }: { children: ReactNode; live?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "glass type-micro inline-flex h-7 w-fit items-center gap-2 rounded-pill px-3 text-ink-2 [&_svg]:size-3 [&_svg]:text-ink-3",
        className,
      )}
    >
      {live ? <LiveDot /> : null}
      {children}
    </span>
  )
}
