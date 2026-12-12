import { cn } from "@/lib/utils"

/**
 * The single light source: the deep-to-sky gradient behind the top of the
 * page, dissolved at its edges by an elliptical mask. Decorative only.
 */
export function SkyGlow({ intensity = "strong", className }: { intensity?: "strong" | "soft"; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "sky-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[680px]",
        intensity === "strong" ? "opacity-70" : "opacity-35",
        className,
      )}
      style={{
        maskImage: "radial-gradient(ellipse 62% 100% at 50% 0%, #000 0%, rgb(0 0 0 / 0.6) 45%, transparent 78%)",
        WebkitMaskImage: "radial-gradient(ellipse 62% 100% at 50% 0%, #000 0%, rgb(0 0 0 / 0.6) 45%, transparent 78%)",
      }}
    />
  )
}
