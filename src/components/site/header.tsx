import { Newspaper } from "lucide-react"
import Link from "next/link"

import { ArrowIcon } from "@/components/arrow-icon"
import { FocusIn } from "@/components/motion/focus-in"
import { Wordmark } from "@/components/site/wordmark"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:pt-5">
      <FocusIn y={-30} className="pointer-events-auto w-full max-w-[760px]">
        <nav className="glass flex h-14 items-center justify-between gap-3 rounded-xl bg-black/40 pr-2 pl-4">
          <Wordmark />
          <div className="flex items-center gap-1">
            <Link
              href="/#method"
              className="hidden h-9 items-center rounded-pill px-3.5 text-[13px] font-semibold text-ink-2 transition-colors duration-200 hover:bg-glass-1 hover:text-ink sm:inline-flex"
            >
              Method
            </Link>
            <Link
              href="/brief"
              className="inline-flex h-9 items-center gap-1.5 rounded-pill px-3.5 text-[13px] font-semibold text-ink-2 transition-colors duration-200 hover:bg-glass-1 hover:text-ink"
            >
              <Newspaper className="size-3.5" />
              <span>
                <span className="hidden sm:inline">Daily </span>brief
              </span>
            </Link>
            <Link href="/#check" className={cn(buttonVariants({ size: "sm" }), "group")}>
              Check a pool
              <ArrowIcon className="size-3.5" />
            </Link>
          </div>
        </nav>
      </FocusIn>
    </header>
  )
}
