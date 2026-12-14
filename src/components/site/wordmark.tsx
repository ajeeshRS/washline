import Link from "next/link"

import { LogoMark } from "@/components/logo-mark"
import { cn } from "@/lib/utils"

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Wash or Real? home"
      className={cn("group/mark inline-flex items-center gap-2 rounded-pill outline-none", className)}
    >
      <LogoMark className="size-6 [&_path]:fill-current" />
      <span className="text-[16px] font-semibold leading-none tracking-[-0.05em] whitespace-nowrap">
        Wash or Real?
      </span>
    </Link>
  )
}
