import Link from "next/link"

import { ArrowIcon } from "@/components/arrow-icon"
import { FocusIn } from "@/components/motion/focus-in"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="relative isolate">
      <FocusIn className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5 pt-44 pb-10 text-center">
        <h1 className="type-display-xl">Page not found<br /><span className="text-ink-2">404</span></h1>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "group")}>
          Check a pool
          <ArrowIcon />
        </Link>
      </FocusIn>
    </div>
  )
}
