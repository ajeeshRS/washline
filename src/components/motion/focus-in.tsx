"use client"

import { MotionConfig, motion, type Transition, type Variants } from "motion/react"
import { Children, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Focus-in: the Nightglass entrance. Opacity 0, blur 10px and a small offset
 * settle to rest with no overshoot.
 *
 * Two engines, one look:
 * - On page load (the default) it is a CSS keyframe (`.focus-in` in
 *   globals.css), so it plays on first paint without waiting for hydration
 *   and stays smooth while the page is still busy.
 * - With `inView`, Motion reveals it once when it scrolls into view.
 *
 * Reduced motion keeps the fade and drops blur and movement in both.
 */
export const focusInSpring: Transition = { type: "spring", bounce: 0, duration: 0.8 }

const item: Variants = {
  hidden: (y: number = 20) => ({ opacity: 0, filter: "blur(10px)", y }),
  show: { opacity: 1, filter: "blur(0px)", y: 0, transition: focusInSpring },
}

const viewport = { once: true, margin: "0px 0px -10% 0px" } as const

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

const cssVars = (delay: number, y: number) => ({ "--focus-delay": `${delay}s`, "--focus-y": `${y}px` }) as CSSProperties

interface FocusInProps {
  children: ReactNode
  className?: string
  delay?: number
  /** Starting offset in px. Negative values drop in from above. */
  y?: number
  /** Wait until scrolled into view (for below-the-fold content) */
  inView?: boolean
}

export function FocusIn({ children, className, delay = 0, y = 20, inView = false }: FocusInProps) {
  if (!inView) {
    return (
      <div className={cn("focus-in", className)} style={cssVars(delay, y)}>
        {children}
      </div>
    )
  }
  const target = { opacity: 1, filter: "blur(0px)", y: 0 }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, filter: "blur(10px)", y }}
      whileInView={target}
      viewport={viewport}
      transition={{ ...focusInSpring, delay }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerProps {
  children: ReactNode
  className?: string
  delay?: number
  stagger?: number
  inView?: boolean
}

/** Parent that reveals its <StaggerItem> children one after another (60ms apart). */
export function Stagger({ children, className, delay = 0, stagger = 0.06, inView = false }: StaggerProps) {
  if (!inView) {
    let index = 0
    return (
      <div className={className}>
        {Children.map(children, (child) =>
          isValidElement(child)
            ? cloneElement(child as ReactElement<StaggerItemProps>, { cssDelay: delay + index++ * stagger })
            : child,
        )}
      </div>
    )
  }
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerItemProps {
  children: ReactNode
  className?: string
  y?: number
  /** Set by a load-time <Stagger>; do not pass directly. */
  cssDelay?: number
}

export function StaggerItem({ children, className, y = 20, cssDelay }: StaggerItemProps) {
  if (cssDelay !== undefined) {
    return (
      <div className={cn("focus-in", className)} style={cssVars(cssDelay, y)}>
        {children}
      </div>
    )
  }
  return (
    <motion.div className={className} variants={item} custom={y}>
      {children}
    </motion.div>
  )
}
