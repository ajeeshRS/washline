# Nightglass — design language

A site-agnostic system measured from a production marketing site's CSS
(palette, type presets, radii, glass recipe, appear animations) and renamed into
neutral roles, so it can carry any product. Tokens live in
[`tokens.json`](./tokens.json) (DTCG format) and are implemented in
[`src/app/globals.css`](../src/app/globals.css) as Tailwind v4 theme variables
plus a handful of utilities (`glass`, `type-*`, `focus-ring`).

## What was measured

| Source observation | Becomes |
| --- | --- |
| Page and section fills are `#000`, with `#0d0d0d` and `#121212` panels and light `#f7f7f7` bands | `canvas`, `surface.raised`, `surface.overlay`, `surface.paper` |
| White text at 100 / 60 / 40 / 20% opacity, cool gray `rgb(123,130,142)` labels | `text.primary/secondary/tertiary/faint`, `text.fog` |
| Fills of `#ffffff1a`, `#ffffff26`, `#fff3` with `backdrop-filter: blur(10px)` and 1px `#ffffff1a` / `#fff9` borders | `glass.fill-1..3`, `glass.edge`, `glass.edge-strong`, `blur.glass` |
| `inset 0 2px 4px #fff3, inset 0 4px 8px #ffffff40, inset 0 -20px 20px #ffffff40, inset 0 -1px #fff6` | `shadow.glass-bevel` |
| `linear-gradient(#190096, #0080ff 21%, #78d2ff 53%, transparent)` behind the hero | `gradient.sky-glow` |
| Accent tokens `#006fff`, `#0080ff`, `#5f61ed`, `#9191ff` | `accent.*` |
| Every heading preset: Inter Display 700, `-0.05em`, line-height `1em`, 80/60/50/30/20px | `type.display-*`, `title`, `subtitle` |
| Body: Inter Display 500, 14px, `1.6em`, `-0.02em`; lead 16–20px at `1.4em` | `type.body`, `type.lead` |
| Closing headline pairs a bold sans line with an Instrument Serif italic line | the serif accent rule |
| Fragment Mono loaded for code-like content | `font.family.mono` |
| Radii: 30px on 18 elements, then 20 / 12 / 10 / 100px | `radius.xl` is the signature; the rest step down |
| Gaps 5, 6, 10, 20, 30, 40, 60; section padding `100px 40px`, `140px 40px 200px`; max width 1200px | `space.*` |
| 42 appear animations: opacity 0.001 + `blur(10px)` + y 20–53px, spring with `bounce: 0, duration: 1` | `motion.spring.focus-in` |
| `transform 0.3s ease-out` on hover, a 45° white sheen sweeping a CTA in 1s, circular text rotating | `duration.hover`, `gradient.shine`, `duration.orbit` |

## Principles

1. **Black, then glass.** The canvas is pure black. Panels are translucent white
   over it, lifted by a blur and a 1px light edge, never by a drop shadow.
2. **One light source.** A blurred sky gradient (`deep` to `azure` to `sky`)
   glows behind the top of a page. Nothing else gets a gradient fill.
3. **A loud sans and a quiet serif.** Headings are a display sans at 700,
   tracked to -0.05em with a line-height of 1. The second line of a key headline
   switches to an italic serif at the same size: *bold claim, soft reply*.
4. **Opacity is the grayscale.** Secondary text is white at 60%, metadata at
   40%. Only labels that sit on both canvases use the fixed `fog` gray.
5. **30px is the shape.** Panels and pill buttons share the 30px radius. Nested
   shapes subtract their padding (a 7px-padded track inside 30px holds 23px
   children).
6. **Colour blocking.** Long pages can drop into a light `paper` band
   (`.surface-paper` flips the semantic tokens locally) and back to black.
7. **Icons, never text arrows.** Every arrow, chevron and status mark is a
   Lucide icon. No `→`, `↗` or `>` characters in UI copy.

## Signature patterns

| Pattern | Rule |
| --- | --- |
| Glass panel | `glass.fill-1` + `blur.glass` + 1px `glass.edge` + `shadow.glass-edge`, radius 30px. |
| Hero frame | `glass.fill-3` + 1px `glass.edge-strong` + `shadow.glass-bevel`. One per page. |
| Pill button | Radius `pill`. Primary is white on black text. Secondary is `glass.fill-1`. Press scales to 0.97 in 120ms. |
| Shine CTA | On hover a 45° `gradient.shine` sweeps across the primary CTA once (1s, `easing.out`). |
| Icon swap link | On hover the arrow icon leaves to the right and a copy enters from the left (300ms, `easing.out`). |
| Eyebrow chip | Glass pill, mono `micro` text, optional live dot. Opens a section. |
| Serif reply | Second headline line in the italic serif, same size, tracking `-0.02em`. |
| Orbit badge | Circular mono text on a path, one turn every 24s. Decorative; stops under reduced motion. |

## Motion

- **Entrances use focus-in.** Opacity from 0, blur from 10px, y from +20px,
  spring with `bounce: 0`. 800ms for sections, 60ms stagger between siblings.
  Below-the-fold content triggers once when it scrolls into view.
- **Data reveals once.** Arcs draw and bars grow from their baseline (`scaleX`,
  700ms, `easing.out`). Figures roll their digits. Nothing loops on data.
- **Hover is transform plus opacity only**, 300ms `easing.out`, and only on
  devices with a fine pointer (`@media (hover: hover) and (pointer: fine)`).
- **Press feedback** is `scale(0.97)` in 120ms.
- **Reduced motion** keeps the fades and drops blur, translation, the sheen and
  the orbit.

## Data visualisation

- Chart surface is `surface.raised`. Gridlines are `glass.edge`; axes and labels
  use text tokens, never series colours.
- Two-series categorical pair `data.series-1` / `data.series-2` was validated on
  `#0d0d0d` (lightness band, chroma floor, CVD separation, contrast). Series 2
  also changes shape (filled vs ring) so identity never relies on colour.
- Status colours (`good`, `warning`, `critical`) only mark state, always with an
  icon and a label.
