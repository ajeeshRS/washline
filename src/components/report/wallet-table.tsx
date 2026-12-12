import { CircleCheck, Copy, ExternalLink, Repeat2, TriangleAlert, type LucideIcon } from "lucide-react"
import Link from "next/link"

import { percent, shortAddress, usd } from "@/lib/format"
import type { WalletFlag, WalletRow } from "@/lib/score"

const FLAG: Record<WalletFlag, { label: string; Icon: LucideIcon }> = {
  roundtrip: { label: "Round-trip", Icon: Repeat2 },
  "fixed-size": { label: "Fixed size", Icon: Copy },
  anomalous: { label: "Anomalous", Icon: TriangleAlert },
}

export function WalletTable({ wallets }: { wallets: WalletRow[] }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead>
          <tr className="type-micro text-ink-3">
            <th className="pb-3 font-normal">Wallet</th>
            <th className="pb-3 text-right font-normal">Trades</th>
            <th className="pb-3 text-right font-normal">Bought</th>
            <th className="pb-3 text-right font-normal">Sold</th>
            <th className="pb-3 text-right font-normal">Share</th>
            <th className="pb-3 pl-6 font-normal">Pattern</th>
          </tr>
        </thead>
        <tbody>
          {wallets.map((w) => (
            <tr key={w.address} className="border-t border-edge">
              <td className="py-3">
                <Link
                  href={`https://solscan.io/account/${w.address}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-ink transition-colors duration-200 hover:text-sky"
                >
                  {shortAddress(w.address, 5, 5)}
                  <ExternalLink className="size-3 text-ink-3" aria-hidden />
                  <span className="sr-only">(opens Solscan)</span>
                </Link>
              </td>
              <td className="tabular py-3 text-right font-mono text-ink-2">{w.trades}</td>
              <td className="tabular py-3 text-right font-mono text-ink-2">{w.buyUsd > 0 ? usd(w.buyUsd) : "—"}</td>
              <td className="tabular py-3 text-right font-mono text-ink-2">{w.sellUsd > 0 ? usd(w.sellUsd) : "—"}</td>
              <td className="tabular py-3 text-right font-mono text-ink">{percent(w.share, 1)}</td>
              <td className="py-3 pl-6">
                {w.flags.length ? (
                  <span className="flex flex-wrap gap-1.5">
                    {w.flags.map((f) => {
                      const { label, Icon } = FLAG[f]
                      return (
                        <span
                          key={f}
                          className="inline-flex h-6 items-center gap-1 rounded-pill border border-critical/30 bg-critical/12 px-2 text-[11px] font-semibold text-critical"
                        >
                          <Icon className="size-3" aria-hidden />
                          {label}
                        </span>
                      )
                    })}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-3">
                    <CircleCheck className="size-3" aria-hidden />
                    No pattern
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
