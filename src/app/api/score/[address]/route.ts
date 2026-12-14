import { analyzePool } from "@/lib/analyze"
import { apiSource, GeckoError } from "@/lib/gecko"

/** GET /api/score/<pool address>  ->  the full Reality Score report as JSON */
export async function GET(_request: Request, { params }: RouteContext<"/api/score/[address]">) {
  const { address } = await params

  try {
    const report = await analyzePool(address)
    if (!report) return Response.json({ error: "Pool not found on Solana." }, { status: 404 })

    const { tape, washShare, ...rest } = report
    const available = report.verdict !== "insufficient"
    return Response.json(
      {
        ...rest,
        score: available ? report.score : null,
        flaggedSampleShare: report.sample.volumeUsd ? washShare : null,
        tape_size: tape.length,
        source: apiSource(),
        attribution: "On-chain data powered by CoinGecko API · https://www.coingecko.com/en/api",
        methodology: "Wallet flags cover the sample only. The score is a heuristic, not a probability.",
      },
      { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" } },
    )
  } catch (err) {
    const status = err instanceof GeckoError && err.status === 429 ? 429 : 502
    return Response.json({ error: err instanceof Error ? err.message : "Upstream error" }, { status })
  }
}
