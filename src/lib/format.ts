export function usd(n: number | null | undefined, { compact = true }: { compact?: boolean } = {}): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—"
  if (!compact) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 4 : 0 }).format(n)
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: n >= 1000 ? 1 : 2,
  }).format(n)
}

export function count(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—"
  return new Intl.NumberFormat("en-US", { notation: n >= 100_000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n)
}

/** 91,553 -> "91.6K"; small numbers stay exact. */
export function compact(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—"
  return new Intl.NumberFormat("en-US", { notation: n >= 10_000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n)
}

export function percent(x: number, digits = 0): string {
  return `${(x * 100).toFixed(digits)}%`
}

export function shortAddress(address: string, head = 4, tail = 4): string {
  return address.length <= head + tail + 1 ? address : `${address.slice(0, head)}…${address.slice(-tail)}`
}

/** Age of `iso` relative to `nowIso` (pass the data's own timestamp so renders stay deterministic). */
export function age(iso: string | null, nowIso: string): string {
  const now = Date.parse(nowIso)
  if (!iso) return "—"
  const mins = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000))
  if (mins < 60) return `${mins}m`
  const hours = Math.round(mins / 60)
  if (hours < 48) return `${hours}h`
  const days = Math.round(hours / 24)
  if (days < 60) return `${days}d`
  return `${Math.round(days / 30)}mo`
}

export function timeUtc(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) + " UTC"
}

export function longDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate.slice(0, 10)}T12:00:00Z`),
  )
}

/** Pulls a Solana address out of a pasted string: raw address or a GeckoTerminal / DexScreener / Birdeye / pump.fun URL. */
export function extractAddress(input: string): string | null {
  const trimmed = input.trim()
  const matches = trimmed.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)
  if (!matches) return null
  // URLs usually carry the pool or mint last.
  return matches.at(-1) ?? null
}
