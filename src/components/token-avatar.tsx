"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

export function TokenAvatar({
  symbol,
  image,
  className,
}: {
  symbol: string
  image: string | null
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const showImage = image && !failed
  return (
    <span
      className={cn(
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-edge bg-glass-1 text-[13px] font-bold tracking-[-0.04em] text-ink-2",
        className,
      )}
    >
      {showImage ? (
        // Token logos come from many CDNs; a plain img avoids an allow-list.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="size-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        symbol.slice(0, 2).toUpperCase()
      )}
    </span>
  )
}
