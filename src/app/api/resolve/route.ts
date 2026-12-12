import type { NextRequest } from "next/server"

import { extractAddress } from "@/lib/format"
import { GeckoError } from "@/lib/gecko"
import { resolvePoolAddress } from "@/lib/onchain"

/** GET /api/resolve?q=<pool | mint | url>  ->  { address } of the pool to analyse */
export async function GET(request: NextRequest) {
  const address = extractAddress(request.nextUrl.searchParams.get("q") ?? "")
  if (!address) {
    return Response.json({ error: "That doesn't look like a Solana address." }, { status: 400 })
  }

  try {
    const pool = await resolvePoolAddress(address)
    if (!pool) {
      return Response.json({ error: "No Solana pool or token found at that address." }, { status: 404 })
    }
    return Response.json({ address: pool })
  } catch (err) {
    const status = err instanceof GeckoError && err.status === 429 ? 429 : 502
    const message = err instanceof GeckoError ? err.message : "The data provider didn't respond. Try again."
    return Response.json({ error: message }, { status })
  }
}
