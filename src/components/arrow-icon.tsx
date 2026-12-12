import { ArrowRight, ArrowUpRight, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Icon swap: on hover of the nearest `group` parent, the arrow leaves in its
 * direction and a copy enters from the opposite side (300ms, strong ease-out).
 * Tailwind's group-hover is already gated to hover-capable devices.
 */
export function ArrowIcon({
  direction = "right",
  className,
}: {
  direction?: "right" | "up-right"
  className?: string
}) {
  const Icon: LucideIcon = direction === "right" ? ArrowRight : ArrowUpRight
  const out = direction === "right" ? "group-hover:translate-x-[110%]" : "group-hover:translate-x-[110%] group-hover:-translate-y-[110%]"
  const enter =
    direction === "right"
      ? "-translate-x-[110%] group-hover:translate-x-0"
      : "-translate-x-[110%] translate-y-[110%] group-hover:translate-x-0 group-hover:translate-y-0"

  return (
    <span aria-hidden className={cn("relative inline-flex size-4 shrink-0 overflow-hidden", className)}>
      <Icon className={cn("size-full transition-transform duration-300 ease-out-strong", out)} />
      <Icon className={cn("absolute inset-0 size-full transition-transform duration-300 ease-out-strong", enter)} />
    </span>
  )
}
