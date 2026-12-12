import { analyzePool } from "@/lib/analyze"
import { GeckoError } from "@/lib/gecko"

/** GET /api/score/<pool address>  ->  the full Reality Score report as JSON */
export async function GET(_request: Request, { params }: RouteContext<"/api/score/[address]">) {
  const { address } = await params

  try {
    const report = await analyzePool(address)
    if (!report) return Response.json({ error: "Pool not found on Solana." }, { status: 404 })

    const { tape, ...rest } = report
    return Response.json(
      { ...rest, wash_percent: Math.round(report.washShare * 100), tape_size: tape.length },
      { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" } },
    )
  } catch (err) {
    const status = err instanceof GeckoError && err.status === 429 ? 429 : 502
    return Response.json({ error: err instanceof Error ? err.message : "Upstream error" }, { status })
  }
}
