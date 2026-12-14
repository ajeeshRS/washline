import type { LucideIcon } from "lucide-react"

export function StatTile({ label, value, hint, Icon }: { label: string; value: string; hint?: string; Icon: LucideIcon }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 border-l border-edge px-3">
      <span className="type-micro inline-flex items-center gap-1.5 text-ink-3">
        <Icon className="size-3" aria-hidden />
        {label}
      </span>
      <span className="tabular truncate text-[22px] leading-none font-medium tracking-[-0.04em]">{value}</span>
      {hint ? <span className="text-[11px] leading-snug font-normal text-ink-3">{hint}</span> : null}
    </div>
  )
}
