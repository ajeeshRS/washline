import Image from "next/image"

import { cn } from "@/lib/utils"

/**
 * CoinGecko's official lockup (public/brand, from brand.coingecko.com). The
 * white-text file shows on the dark theme and the dark-text file on light;
 * both are unmodified, as the brand guide requires.
 */
export function CoinGeckoLogo({ height = 20, className }: { height?: number; className?: string }) {
  const width = Math.round((height * 1000) / 219)
  return (
    <span className={cn("inline-flex shrink-0", className)} style={{ width, height }}>
      <Image src="/brand/coingecko-on-dark.svg" alt="CoinGecko" width={width} height={height} className="light:hidden" />
      <Image src="/brand/coingecko-on-light.svg" alt="CoinGecko" width={width} height={height} className="hidden light:block" />
    </span>
  )
}
