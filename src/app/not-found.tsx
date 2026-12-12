import { Compass } from "lucide-react"
import Link from "next/link"

import { ArrowIcon } from "@/components/arrow-icon"
import { FocusIn } from "@/components/motion/focus-in"
import { SkyGlow } from "@/components/sky-glow"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="relative isolate">
      <SkyGlow intensity="soft" />
      <FocusIn className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5 pt-44 pb-10 text-center">
        <span className="glass grid size-14 place-items-center rounded-full text-ink-2">
          <Compass className="size-6" />
        </span>
        <h1 className="type-display-l">
          Nothing here.
          <br />
          <span className="serif-reply">Not even wash.</span>
        </h1>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "group")}>
          Check a pool
          <ArrowIcon />
        </Link>
      </FocusIn>
    </div>
  )
}
