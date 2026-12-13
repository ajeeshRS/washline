import { useId } from "react"

import { LOGO } from "@/lib/logo"
import { cn } from "@/lib/utils"

/** The brand mark. The solid half takes `currentColor`, so it follows the theme. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  const clip = `logo-${useId().replace(/:/g, "")}`
  const { cx, cy, r } = LOGO.circle
  return (
    <svg
      viewBox={LOGO.viewBox}
      className={cn("size-7 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clip}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <path d={LOGO.solid} fill="currentColor" />
        {LOGO.wash.map((d) => (
          <path key={d} d={d} fill={LOGO.washColor} />
        ))}
      </g>
    </svg>
  )
}
