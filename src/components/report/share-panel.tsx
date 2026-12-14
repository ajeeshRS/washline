"use client"

import { Check, Download, Link2, Share2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useCallback, useState, useSyncExternalStore } from "react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SharePanelProps {
  path: string
  imagePath: string
  shareText: string
  fileName: string
}

const noopSubscribe = () => () => {}

export function SharePanel({ path, imagePath, shareText, fileName }: SharePanelProps) {
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => "")
  const [copied, setCopied] = useState(false)
  const [loaded, setLoaded] = useState(false)
  // A cached image can finish before hydration, so onLoad never fires.
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true)
  }, [])

  const url = `${origin}${path}`
  const intent = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success("Link copied")
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error("Couldn't copy. Select the address bar instead.")
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="relative aspect-[1200/630] overflow-hidden rounded-lg">
        <div className="relative size-full overflow-hidden bg-raised">
          {/* The card is the same PNG X and Telegram unfurl. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={imagePath}
            alt="Share card preview"
            onLoad={() => setLoaded(true)}
            className={cn(
              "size-full object-cover transition-[opacity,filter] duration-500 ease-out-strong",
              loaded ? "opacity-100 blur-0" : "opacity-0 blur-[10px]",
            )}
          />
          {!loaded ? <div className="absolute inset-0 animate-pulse bg-glass-1" /> : null}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 max-sm:[&>*]:px-2 max-sm:[&>*]:text-xs max-sm:[&_svg]:hidden">
        <a href={intent} target="_blank" rel="noreferrer" className={cn(buttonVariants(), "group")}>
          <Share2 />
          Post on X
        </a>
        <Button variant="secondary" onClick={copy} aria-live="polite">
          <span className="relative hidden size-4 sm:inline-flex">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={copied ? "done" : "copy"}
                initial={{ opacity: 0, scale: 0.6, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.6, filter: "blur(4px)" }}
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                className="absolute inset-0 grid place-items-center"
              >
                {copied ? <Check className="size-4 text-good" /> : <Link2 className="size-4" />}
              </motion.span>
            </AnimatePresence>
          </span>
          {copied ? "Copied" : "Copy link"}
        </Button>
        <a href={imagePath} download={fileName} className={buttonVariants({ variant: "secondary" })}>
          <Download />
          Download card
        </a>
      </div>
    </div>
  )
}
