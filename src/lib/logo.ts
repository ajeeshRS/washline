/**
 * The Wash or Real? mark, on a 32×32 grid, clipped to a circle of radius 15.
 * Solid above the waterline is the real volume; the two blue bands below are
 * the wash. Plain filled paths (no masks), so the same geometry renders in
 * React, the favicon and the next/og share cards.
 */
export const LOGO = {
  viewBox: "0 0 32 32",
  circle: { cx: 16, cy: 16, r: 15 },
  /** Above the waterline: drawn in the ink colour. */
  solid: "M-1 16.9C4 12.4 10 12.4 16 16.9C22 21.4 27 21.4 33 16.9V-1H-1Z",
  /** Below it: drawn in the wash blue. */
  wash: [
    "M-1 19.1C4 14.6 10 14.6 16 19.1C22 23.6 27 23.6 33 19.1L33 23.4C27 27.9 22 27.9 16 23.4C10 18.9 4 18.9 -1 23.4Z",
    "M-1 25.6C4 21.1 10 21.1 16 25.6C22 30.1 27 30.1 33 25.6V33H-1Z",
  ],
  washColor: "#0080ff",
} as const

/** Standalone SVG markup, for contexts that need a string (share cards). */
export function logoSvg({ ink, wash = LOGO.washColor, size = 32 }: { ink: string; wash?: string; size?: number }) {
  const { cx, cy, r } = LOGO.circle
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${LOGO.viewBox}"><defs><clipPath id="c"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g clip-path="url(#c)"><path d="${LOGO.solid}" fill="${ink}"/>${LOGO.wash.map((d) => `<path d="${d}" fill="${wash}"/>`).join("")}</g></svg>`
}
