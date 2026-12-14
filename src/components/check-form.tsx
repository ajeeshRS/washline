"use client"

import { CircleAlert, Loader2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useRouter } from "next/navigation"
import { useId, useRef, useState, useSyncExternalStore, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { extractAddress } from "@/lib/format"
import { cn } from "@/lib/utils"

const subscribe = () => () => {}

export function CheckForm({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter()
  const inputId = useId()
  const errorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  // Let browsers preserve early input, but wait for the submit handler before enabling Check.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const [error, setError] = useState<string | null>(null)
  const [resolving, setResolving] = useState(false)
  const [navigating, startNavigation] = useTransition()
  const busy = resolving || navigating

  async function check(raw: string) {
    const address = extractAddress(raw)
    if (!address) {
      setError("That doesn't look like a Solana address. Paste a pool, a token mint or a DEX link.")
      inputRef.current?.focus()
      return
    }
    setError(null)
    setResolving(true)
    try {
      const res = await fetch(`/api/resolve?q=${encodeURIComponent(address)}`)
      const body = (await res.json().catch(() => ({}))) as { address?: string; error?: string }
      if (!res.ok || !body.address) {
        setError(body.error ?? "No Solana pool or token found at that address.")
        return
      }
      startNavigation(() => router.push(`/pool/${body.address}`))
    } catch {
      setError("Couldn't reach the data provider. Check your connection and try again.")
    } finally {
      setResolving(false)
    }
  }

  return (
    <form
      className={cn("flex w-full flex-col", className)}
      onSubmit={(e) => {
        e.preventDefault()
        if (!busy && inputRef.current) void check(inputRef.current.value)
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Pool address, token mint or DEX link
      </label>
      <div className="flex gap-1.5">
        <input
          ref={inputRef}
          id={inputId}
          autoFocus={autoFocus}
          onChange={() => {
            if (error) setError(null)
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text")
            if (extractAddress(pasted) && !busy) {
              e.preventDefault()
              e.currentTarget.value = pasted.trim()
              void check(pasted)
            }
          }}
          placeholder="Pool, token mint or DEX link"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-11 min-w-0 flex-1 rounded-sm border border-edge-field bg-raised px-3 text-base tracking-[-0.01em] placeholder:text-ink-3 aria-invalid:border-critical sm:text-sm"
        />
        <Button type="submit" aria-label={busy ? "Checking" : "Check pool"} disabled={!ready || busy} className="h-11 min-w-20 px-3 sm:px-5">
          {busy ? <Loader2 className="size-4 animate-spin" /> : "Check"}
        </Button>
      </div>
      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {error ? (
            <motion.p
              id={errorId}
              key={error}
              initial={{ opacity: 0, filter: "blur(4px)", y: -4 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="my-3 flex items-start gap-2 text-left text-[13px] text-critical"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  )
}
