import Link from "next/link"

import { ArrowIcon } from "@/components/arrow-icon"
import { CoinGeckoLogo } from "@/components/coingecko-logo"
import { Wordmark } from "@/components/site/wordmark"

export function SiteFooter() {
  return (
    <footer className="wrap pt-24 pb-10">
      <div className="flex flex-col gap-10 border-t border-edge pt-10 md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-sm flex-col gap-4">
          <Wordmark />
          <p className="type-body text-ink-3">
            Reality Scores are heuristics computed from public on-chain trading data. They flag patterns, not intent. Not
            financial advice.
          </p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <div className="flex flex-wrap gap-5 text-[13px]">
            <Link href="/#check">Check a pool</Link>
            <Link href="/brief">Daily brief</Link>
            <Link href="/#method">Method</Link>
            <Link href="/api/score/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8">JSON API</Link>
          </div>
          <Link
            href="https://www.coingecko.com/en/api"
            target="_blank"
            rel="noreferrer"
            aria-label="On-chain data powered by CoinGecko"
            className="group inline-flex items-center gap-2.5 text-[13px] font-normal text-ink-2 transition-colors duration-200 hover:text-ink"
          >
            On-chain data powered by
            <CoinGeckoLogo height={22} />
            <ArrowIcon direction="up-right" className="size-3.5" />
          </Link>
          <p className="type-micro text-ink-4">Solana · DEX pools · Refreshed on demand</p>
        </div>
      </div>
    </footer>
  )
}
