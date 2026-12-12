import "server-only"

/**
 * Minimal client for CoinGecko's on-chain API.
 *
 * - COINGECKO_API_KEY + COINGECKO_API_PLAN=pro  -> pro-api.coingecko.com (Analyst and up)
 * - COINGECKO_API_KEY + plan "demo" (default)   -> api.coingecko.com (free Demo key)
 * - no key                                      -> api.geckoterminal.com (public, ~30 req/min)
 *
 * All three serve the same JSON:API shapes.
 */

type Source = "coingecko-pro" | "coingecko-demo" | "geckoterminal"

interface Endpoint {
  base: string
  headers: Record<string, string>
  source: Source
  concurrency: number
}

function endpoint(): Endpoint {
  const key = process.env.COINGECKO_API_KEY?.trim()
  const plan = (process.env.COINGECKO_API_PLAN ?? process.env.COINGECKO_API_TIER ?? "demo").trim().toLowerCase()
  if (key && plan === "pro") {
    return {
      base: "https://pro-api.coingecko.com/api/v3/onchain",
      headers: { accept: "application/json", "x-cg-pro-api-key": key },
      source: "coingecko-pro",
      concurrency: 8,
    }
  }
  if (key) {
    return {
      base: "https://api.coingecko.com/api/v3/onchain",
      headers: { accept: "application/json", "x-cg-demo-api-key": key },
      source: "coingecko-demo",
      concurrency: 3,
    }
  }
  return {
    base: "https://api.geckoterminal.com/api/v2",
    headers: { accept: "application/json;version=20230203" },
    source: "geckoterminal",
    concurrency: 2,
  }
}

export function apiSource(): Source {
  return endpoint().source
}

/** Holder history is only served on paid CoinGecko plans. */
export function hasHolderHistory(): boolean {
  return endpoint().source === "coingecko-pro"
}

export class GeckoError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = "GeckoError"
  }
}

// A tiny semaphore so a burst (the daily brief) never fans out past the plan's limit.
let active = 0
const waiting: Array<() => void> = []

async function withSlot<T>(limit: number, task: () => Promise<T>): Promise<T> {
  if (active >= limit) {
    await new Promise<void>((resolve) => waiting.push(resolve))
  }
  active++
  try {
    return await task()
  } finally {
    active--
    waiting.shift()?.()
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * GET a path from the on-chain API. Returns `null` on 404.
 * Retries 429 and 5xx with backoff (honouring Retry-After up to 8s).
 */
export async function gecko<T>(path: string, { retries = 3 }: { retries?: number } = {}): Promise<T | null> {
  const ep = endpoint()
  const url = `${ep.base}${path}`

  for (let attempt = 0; ; attempt++) {
    const res = await withSlot(ep.concurrency, () =>
      fetch(url, { headers: ep.headers, signal: AbortSignal.timeout(12_000) }),
    )

    if (res.ok) return (await res.json()) as T
    if (res.status === 404) return null

    const retryable = res.status === 429 || res.status >= 500
    if (!retryable || attempt >= retries) {
      throw new GeckoError(
        res.status === 429
          ? "CoinGecko rate limit reached. Try again in a minute, or add a COINGECKO_API_KEY."
          : `CoinGecko request failed (${res.status})`,
        res.status,
      )
    }

    const retryAfter = Number(res.headers.get("retry-after"))
    const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 8000) : 1200 * 2 ** attempt
    await sleep(wait + Math.random() * 250)
  }
}
