"use client"

import { Moon, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"

export type Theme = "dark" | "light"

export const THEME_STORAGE_KEY = "wor-theme"

/**
 * Runs in <head> before first paint: a saved choice wins, otherwise the OS
 * preference. Dark is the default, so only `light` needs a class.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var l=t?t==="light":matchMedia("(prefers-color-scheme: light)").matches;document.documentElement.classList.toggle("light",l)}catch(e){}})()`

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  // Follow the OS while the visitor hasn't picked a theme themselves.
  const media = matchMedia("(prefers-color-scheme: light)")
  const onSystem = () => {
    if (!localStorage.getItem(THEME_STORAGE_KEY)) document.documentElement.classList.toggle("light", media.matches)
  }
  media.addEventListener("change", onSystem)
  return () => {
    observer.disconnect()
    media.removeEventListener("change", onSystem)
  }
}

/** The active theme, read from the class the init script set. */
export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.classList.contains("light") ? "light" : "dark"),
    () => "dark",
  )
}

function applyTheme(next: Theme) {
  const flip = () => {
    document.documentElement.classList.toggle("light", next === "light")
    localStorage.setItem(THEME_STORAGE_KEY, next)
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  // A short crossfade between themes where the browser supports it.
  if (!reduce && "startViewTransition" in document) document.startViewTransition(flip)
  else flip()
}

const ICON =
  "absolute size-4 transition-[opacity,rotate,scale,filter] duration-300 ease-out-strong motion-reduce:transition-none"

export function ThemeToggle() {
  const theme = useTheme()
  const next: Theme = theme === "dark" ? "light" : "dark"

  // Both icons are always rendered and swapped by the `light` class, so the
  // right one shows on first paint with no hydration flicker.
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => applyTheme(next)}
      className="relative"
    >
      <Moon className={`${ICON} light:rotate-90 light:scale-50 light:opacity-0 light:blur-[3px]`} />
      <Sun className={`${ICON} -rotate-90 scale-50 opacity-0 blur-[3px] light:rotate-0 light:scale-100 light:opacity-100 light:blur-none`} />
    </Button>
  )
}
