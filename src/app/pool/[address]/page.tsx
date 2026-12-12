import { CloudOff, SearchX } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { CheckForm } from "@/components/check-form"
import { FocusIn } from "@/components/motion/focus-in"
import { ReportSkeleton } from "@/components/report/report-skeleton"
import { ReportView } from "@/components/report/report-view"
import { SkyGlow } from "@/components/sky-glow"
import { buttonVariants } from "@/components/ui/button"
import { analyzePool } from "@/lib/analyze"
import { GeckoError } from "@/lib/gecko"
import { resolvePoolAddress } from "@/lib/onchain"
import { washIndex } from "@/lib/score"
import { VERDICT_META } from "@/lib/verdict"

export async function generateMetadata({ params }: PageProps<"/pool/[address]">): Promise<Metadata> {
  const { address } = await params
  const report = await analyzePool(address).catch(() => null)
  if (!report) return { title: "Pool check" }
  const verdict = VERDICT_META[report.verdict].label
  const title =
    report.verdict === "insufficient"
      ? `${report.pool.name}: too early to call`
      : `${report.pool.name} is ${washIndex(report.score)}% wash`
  return {
    title,
    description: `Reality Score ${report.score}/100 (${verdict}) for the ${report.pool.name} pool on ${report.pool.dex}, from on-chain trades, wallets and holders.`,
  }
}

export default function PoolPage({ params }: PageProps<"/pool/[address]">) {
  return (
    <div className="relative isolate">
      <SkyGlow intensity="soft" />
      <section className="mx-auto w-full max-w-content px-4 pt-28 sm:px-10 sm:pt-32">
        <Suspense fallback={<ReportSkeleton />}>
          <PoolReport params={params} />
        </Suspense>
      </section>
    </div>
  )
}

async function PoolReport({ params }: { params: PageProps<"/pool/[address]">["params"] }) {
  const { address } = await params

  let report
  try {
    report = await analyzePool(address)
  } catch (err) {
    return (
      <ReportProblem
        Icon={CloudOff}
        title="The data provider is busy."
        body={
          err instanceof GeckoError && err.status === 429
            ? "CoinGecko's rate limit was reached. Give it a minute and reload."
            : "CoinGecko didn't respond in time. Reload to try again."
        }
      />
    )
  }

  if (!report) {
    // Not a pool: maybe a token mint. Send it to the token's deepest pool.
    const resolved = await resolvePoolAddress(address).catch(() => null)
    if (resolved && resolved !== address) redirect(`/pool/${resolved}`)
    return (
      <ReportProblem
        Icon={SearchX}
        title="No Solana pool here."
        body="That address isn't a pool or token CoinGecko tracks on Solana. Paste another one."
      />
    )
  }

  return <ReportView report={report} />
}

function ReportProblem({ Icon, title, body }: { Icon: typeof SearchX; title: string; body: string }) {
  return (
    <FocusIn className="mx-auto flex max-w-2xl flex-col items-center gap-6 py-16 text-center">
      <span className="glass grid size-14 place-items-center rounded-full text-ink-2">
        <Icon className="size-6" />
      </span>
      <h1 className="type-display-m">{title}</h1>
      <p className="type-lead text-ink-2">{body}</p>
      <CheckForm className="mt-2 text-left" />
      <Link href="/brief" className={buttonVariants({ variant: "ghost" })}>
        See today&apos;s most washed pools
      </Link>
    </FocusIn>
  )
}
