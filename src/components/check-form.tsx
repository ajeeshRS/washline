"use client"

import { CircleAlert, Loader2, Search } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useRouter } from "next/navigation"
import { useId, useRef, useState, useTransition } from "react"

import { ArrowIcon } from "@/components/arrow-icon"
import { Button, Shine } from "@/components/ui/button"
import { extractAddress } from "@/lib/format"
import { cn } from "@/lib/utils"

export function CheckForm({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter()
  const inputId = useId()
  const errorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState("")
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
      className={cn("flex w-full flex-col gap-3", className)}
      onSubmit={(e) => {
        e.preventDefault()
        if (!busy) void check(value)
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Pool address, token mint or DEX link
      </label>
      <div
        className={cn(
          "glass-field flex items-center gap-2 rounded-xl p-[7px] pl-5 transition-[border-color] duration-200",
          error && "border-critical/60",
        )}
      >
        <Search className="size-[18px] shrink-0 text-ink-2" aria-hidden />
        <input
          ref={inputRef}
          id={inputId}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError(null)
          }}
          onPaste={(e) => {
            // Pasting is the whole demo: if the clipboard holds an address, check it straight away.
            const pasted = e.clipboardData.getData("text")
            if (extractAddress(pasted) && !busy) {
              e.preventDefault()
              setValue(pasted.trim())
              void check(pasted)
            }
          }}
          placeholder="Paste a pool address, token mint or DEX link"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-11 min-w-0 flex-1 bg-transparent font-mono text-[13px] tracking-normal text-ink outline-none placeholder:font-sans placeholder:text-[15px] placeholder:font-medium placeholder:tracking-[-0.02em] placeholder:text-ink-2 sm:text-sm"
        />
        <Button type="submit" size="lg" disabled={busy} className="group shrink-0 px-5 sm:px-6">
          <Shine />
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          <span>{busy ? "Checking" : "Check"}</span>
          {busy ? null : <ArrowIcon />}
        </Button>
      </div>
      <div className="min-h-6 px-5" aria-live="polite">
        <AnimatePresence initial={false}>
          {error ? (
            <motion.p
              id={errorId}
              key={error}
              initial={{ opacity: 0, filter: "blur(4px)", y: -4 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="flex items-start gap-2 text-[13px] font-semibold text-critical"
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
