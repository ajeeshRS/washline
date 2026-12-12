import { ChartPie, Coins, Droplets, Repeat2, UserPlus, Users, type LucideIcon } from "lucide-react"

import { FocusIn, Stagger, StaggerItem } from "@/components/motion/focus-in"
import { VERDICT_ICON } from "@/components/verdict-badge"
import { VERDICT_THRESHOLDS } from "@/lib/score"

const SIGNALS: Array<{ Icon: LucideIcon; title: string; body: string; real: string; wash: string }> = [
  {
    Icon: Users,
    title: "Unique buyers vs sellers",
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
  { verdict: "wash" as const, label: "Likely Wash", range: `0–${VERDICT_THRESHOLDS.suspicious - 1}`, className: "bg-critical text-black" },
  {
    verdict: "suspicious" as const,
    label: "Suspicious",
    range: `${VERDICT_THRESHOLDS.suspicious}–${VERDICT_THRESHOLDS.real - 1}`,
    className: "bg-warning text-black",
  },
  { verdict: "real" as const, label: "Real", range: `${VERDICT_THRESHOLDS.real}–100`, className: "bg-good text-black" },
]

export function MethodSection() {
  return (
    <section id="method" className="surface-paper scroll-mt-20">
      <div className="mx-auto flex w-full max-w-content flex-col gap-14 px-5 py-24 sm:px-10 sm:py-[100px]">
        <FocusIn inView className="flex max-w-3xl flex-col gap-5">
          <span className="type-micro text-ink-3">Method</span>
          <h2 className="type-display-l">
            Six signals.
            <br />
            <span className="serif-reply">One score.</span>
          </h2>
          <p className="type-lead text-ink-2">
            Every check reads the pool&apos;s 24h stats, its last 300 trades and the token&apos;s holders from CoinGecko&apos;s on-chain
            API. Each signal scores 0–100. The Reality Score blends them and leans on the two weakest, because wash trading only
            needs one tell.
          </p>
        </FocusIn>

        <Stagger inView className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SIGNALS.map(({ Icon, title, body, real, wash }) => (
            <StaggerItem key={title} className="flex flex-col gap-5 rounded-xl border border-edge bg-paper-strong p-6">
              <span className="grid size-10 place-items-center rounded-full bg-black text-white">
                <Icon className="size-[18px]" />
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="type-subtitle">{title}</h3>
                <p className="type-body text-ink-2">{body}</p>
              </div>
              <dl className="mt-auto grid grid-cols-2 gap-2 text-xs">
                <div className="flex flex-col gap-1 rounded-md bg-paper p-3">
                  <dt className="type-micro text-ink-3">Real</dt>
                  <dd className="font-semibold">{real}</dd>
                </div>
                <div className="flex flex-col gap-1 rounded-md bg-paper p-3">
                  <dt className="type-micro text-ink-3">Wash</dt>
                  <dd className="font-semibold">{wash}</dd>
                </div>
              </dl>
            </StaggerItem>
          ))}
        </Stagger>

        <FocusIn inView className="flex flex-col gap-4">
          <span className="type-micro text-ink-3">Verdict bands</span>
          <div className="grid grid-cols-[39fr_25fr_36fr] gap-[2px] overflow-hidden rounded-xl">
            {BANDS.map(({ verdict, label, range, className }) => {
              const Icon = VERDICT_ICON[verdict]
              return (
                <div key={verdict} className={`flex min-w-0 flex-col gap-1 p-4 sm:p-5 ${className}`}>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-bold sm:text-[15px]">
                    <Icon className="size-4 shrink-0" strokeWidth={2.25} />
                    <span className="truncate">{label}</span>
                  </span>
                  <span className="font-mono text-xs opacity-70">{range}</span>
                </div>
              )
            })}
          </div>
        </FocusIn>
      </div>
    </section>
  )
}
