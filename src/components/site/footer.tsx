import { Database } from "lucide-react"
import Link from "next/link"

import { ArrowIcon } from "@/components/arrow-icon"
import { Wordmark } from "@/components/site/wordmark"

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-content px-5 pt-24 pb-10 sm:px-10">
      <div className="flex flex-col gap-10 border-t border-edge pt-10 md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-sm flex-col gap-4">
          <Wordmark />
          <p className="type-body text-ink-3">
            Reality Scores are heuristics computed from public on-chain trading data. They flag patterns, not intent. Not
            financial advice.
          </p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <Link
            href="https://www.coingecko.com/en/api"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 text-[13px] font-semibold text-ink-2 transition-colors duration-200 hover:text-ink"
          >
            <Database className="size-3.5" />
            Powered by CoinGecko on-chain data
            <ArrowIcon direction="up-right" className="size-3.5" />
          </Link>
          <p className="type-micro text-ink-4">Solana · DEX pools · Updated every minute</p>
        </div>
      </div>
    </footer>
  )
}
