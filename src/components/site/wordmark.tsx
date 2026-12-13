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
      <LogoMark className="size-7 transition-transform duration-300 ease-out-strong group-hover/mark:rotate-[-10deg]" />
      <span className="text-[17px] font-bold leading-none tracking-[-0.05em] whitespace-nowrap">
        Wash or <span className="serif-reply text-[19px]">Real?</span>
      </span>
    </Link>
  )
}
