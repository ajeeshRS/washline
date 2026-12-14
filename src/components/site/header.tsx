import Link from "next/link"

import { Wordmark } from "@/components/site/wordmark"
import { ThemeToggle } from "@/components/theme"

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-canvas/85 backdrop-blur-md">
      <nav className="wrap flex h-16 items-center gap-4 text-[13px] tracking-[-0.01em] sm:gap-8">
        <Wordmark />
        <Link href="/brief">Daily brief</Link>
        <Link href="/#method" className="hidden sm:block">Method</Link>
        <div className="ml-auto flex items-center gap-6">
          <Link href="/api/score/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8" className="hidden md:block">JSON API</Link>
          <Link href="/#check" className="hidden sm:block">Check a pool</Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
