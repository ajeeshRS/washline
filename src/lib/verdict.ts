import type { Verdict } from "@/lib/score"

export const VERDICT_META: Record<
  Verdict,
  { label: string; short: string; color: string; text: string; soft: string; ring: string }
> = {
  real: {
    label: "Real",
    short: "Real",
    color: "var(--color-good)",
    text: "text-good",
    soft: "bg-good/12",
    ring: "border-good/30",
  },
  suspicious: {
    label: "Suspicious",
    short: "Suspicious",
    color: "var(--color-warning)",
    text: "text-warning",
    soft: "bg-warning/12",
    ring: "border-warning/30",
  },
  wash: {
    label: "Likely Wash",
    short: "Wash",
    color: "var(--color-critical)",
    text: "text-critical",
    soft: "bg-critical/12",
    ring: "border-critical/30",
  },
  insufficient: {
    label: "Too early to call",
    short: "Too early",
    color: "var(--color-fog)",
    text: "text-fog",
    soft: "bg-glass-1",
    ring: "border-edge",
  },
}

/** Fixed dark-theme hex values, for the share cards (next/og has no CSS variables). */
export const VERDICT_HEX: Record<Verdict, string> = {
  real: "#3fd69a",
  suspicious: "#f5b13d",
  wash: "#ff4f6e",
  insufficient: "#7b828e",
}
