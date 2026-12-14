import { ChartPie, Coins, Droplets, Repeat2, UserPlus, Users, type LucideIcon } from "lucide-react"

import { FocusIn, Stagger, StaggerItem } from "@/components/motion/focus-in"
import { VERDICT_ICON } from "@/components/verdict-badge"
import { VERDICT_THRESHOLDS } from "@/lib/score"

const SIGNALS: Array<{ Icon: LucideIcon; title: string; body: string; real: string; wash: string }> = [
  {
    Icon: Users,
    title: "Trades per wallet",
    body: "How many trades each wallet makes in 24h.",
    real: "2–3 trades per wallet",
    wash: "25+ trades per wallet",
  },
  {
    Icon: Repeat2,
    title: "Round-trip wallets",
    body: "Wallets that buy and then sell back a near-equal amount.",
    real: "Under 10% of volume",
    wash: "Over 60% of volume",
  },
  {
    Icon: ChartPie,
    title: "Volume concentration",
    body: "Share of recent volume from the five busiest wallets, plus top-10 holder supply.",
    real: "Top 5 under 25%",
    wash: "Top 5 over 80%",
  },
  {
    Icon: UserPlus,
    title: "Holder growth vs volume",
    body: "New launches should gain holders as volume pours in. Older tokens are judged on volume per holder.",
    real: "3+ new holders per $10k",
    wash: "Flat or falling holders",
  },
  {
    Icon: Coins,
    title: "Average trade size",
    body: "Average ticket, identical repeated sizes and sub-$2 dust trades.",
    real: "Varied sizes",
    wash: "Same size, over and over",
  },
  {
    Icon: Droplets,
    title: "Liquidity turnover",
    body: "24h volume divided by pool liquidity.",
    real: "Under 3× liquidity",
    wash: "Over 50× liquidity",
  },
]

const BANDS = [
  { verdict: "wash" as const, label: "High risk", range: `0–${VERDICT_THRESHOLDS.suspicious - 1}`, className: "text-critical border-critical" },
  {
    verdict: "suspicious" as const,
    label: "Elevated risk",
    range: `${VERDICT_THRESHOLDS.suspicious}–${VERDICT_THRESHOLDS.real - 1}`,
    className: "text-warning border-warning",
  },
  { verdict: "real" as const, label: "Lower risk", range: `${VERDICT_THRESHOLDS.real}–100`, className: "text-good border-good" },
]

export function MethodSection() {
  return (
    <section id="method" className="wrap scroll-mt-24 border-t border-edge">
      <div className="flex flex-col gap-16 pt-12">
        <FocusIn inView className="grid gap-6 md:grid-cols-2">
          <h2 className="type-display-m">How the Reality Score works</h2>
          <p className="type-lead text-ink-2">
            We compare 24 hours of pool activity with up to 300 recent trades and holder data from CoinGecko.
            Higher scores indicate fewer warning signs. The two weakest signals carry extra weight. A score cannot establish intent.
          </p>
        </FocusIn>

        <Stagger inView className="grid gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {SIGNALS.map(({ Icon, title, body, real, wash }) => (
            <StaggerItem key={title} className="flex flex-col gap-4 border-l border-edge px-5 sm:pr-8">
              <span className="text-ink">
                <Icon className="size-5" strokeWidth={1.25} />
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="type-subtitle">{title}</h3>
                <p className="type-body text-ink-2">{body}</p>
              </div>
              <dl className="mt-auto space-y-2 pt-3 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="type-micro text-ink-3">Lower risk</dt>
                  <dd className="text-right">{real}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="type-micro text-ink-3">Higher risk</dt>
                  <dd className="text-right">{wash}</dd>
                </div>
              </dl>
            </StaggerItem>
          ))}
        </Stagger>

        <FocusIn inView className="flex flex-col gap-4">
          <span className="type-micro text-ink-3">Verdict bands</span>
          <div className="grid gap-2 sm:grid-cols-[39fr_25fr_36fr]">
            {BANDS.map(({ verdict, label, range, className }) => {
              const Icon = VERDICT_ICON[verdict]
              return (
                <div key={verdict} className={`flex min-w-0 items-center justify-between gap-1 border-t-2 py-3 sm:pr-3 ${className}`}>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium sm:text-[15px]">
                    <Icon className="size-4 shrink-0" strokeWidth={2.25} />
                    <span className="truncate">{label}</span>
                  </span>
                  <span className="font-mono text-xs">{range}</span>
                </div>
              )
            })}
          </div>
        </FocusIn>
      </div>
    </section>
  )
}
