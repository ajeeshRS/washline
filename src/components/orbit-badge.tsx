import { ScanSearch } from "lucide-react"

import { cn } from "@/lib/utils"

/** Circular mono text turning once every 24s around an icon. Decorative; stops under reduced motion. */
export function OrbitBadge({ text, className }: { text: string; className?: string }) {
  return (
    <div aria-hidden className={cn("relative grid size-[132px] place-items-center", className)}>
      <svg viewBox="0 0 132 132" className="absolute inset-0 size-full animate-orbit">
        <defs>
          <path id="orbit-path" d="M66,66 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" />
        </defs>
        <text className="fill-[rgb(255_255_255/0.6)] font-mono text-[10.5px] uppercase">
          <textPath href="#orbit-path" textLength={322} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="glass-bevel grid size-14 place-items-center rounded-full">
        <ScanSearch className="size-6" strokeWidth={2} />
      </span>
    </div>
  )
}
