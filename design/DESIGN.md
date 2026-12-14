# Wash or Real?

The current theme lives in [globals.css](../src/app/globals.css). The layout takes inspiration from [Lightspark](https://www.lightspark.com/).

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#f8f8f7` | `#191919` |
| Primary text | `#1a1a1a` | `#f8f8f7` |
| Secondary text | `#70706d` | `#b2b2ae` |
| Controls | `#efefed` | `#2d2d2b` |

- Align navigation, page headings and data tables to the same 1100px column. Use 20px side margins on phones.
- Set headings in regular Inter with 1.1 line height and −0.04em tracking. Keep addresses and compact numeric columns in Fragment Mono.
- Use 4px button corners and thin rules between rows. Reserve textured backgrounds for trending pools.
- Use text and icons alongside verdict colors. Keep decorative color independent of the score.

## Archived Nightglass reference

The following notes and [tokens.json](./tokens.json) document the earlier theme.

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
6. **Colour blocking.** Long pages can drop into a band of the opposite theme
   (`.surface-paper` flips the semantic tokens locally): a light band on the
   dark site, a black band on the light site.
7. **Icons, never text arrows.** Every arrow, chevron and status mark is a
   Lucide icon. No `→`, `↗` or `>` characters in UI copy.

## Signature patterns

| Pattern | Rule |
| --- | --- |
| Glass panel | `glass.fill-1` + `blur.glass` + 1px `glass.edge` + `shadow.glass-edge`, radius 30px. |
| Hero frame | `glass.fill-3` + 1px `glass.edge-strong` + `shadow.glass-bevel`. One per page. |
| Pill button | Radius `pill`. Primary is ink on canvas (white on black in dark, black on white in light). Secondary is `glass.fill-1`. Press scales to 0.97 in 120ms. |
| Shine CTA | On hover a 45° `gradient.shine` sweeps across the primary CTA once (1s, `easing.out`). |
| Icon swap link | On hover the arrow icon leaves to the right and a copy enters from the left (300ms, `easing.out`). |
| Eyebrow chip | Glass pill, mono `micro` text, optional live dot. Opens a section. |
| Serif reply | Second headline line in the italic serif, same size, tracking `-0.02em`. |
| Orbit badge | Circular mono text on a path, one turn every 24s. Decorative; stops under reduced motion. |

## Themes

Dark is the default and the reference. Light mode keeps every token name and
swaps values in `globals.css` (`:root.light`):

| Role | Dark | Light |
| --- | --- | --- |
| Canvas / raised | `#000` / `#0d0d0d` | `#f7f7f7` / `#fff` |
| Ink | white at 100/60/40/20% | black at 100/62/47/20% |
| Glass fill | white 10–20% | white 72–90%, plus a soft drop shadow |
| Edge | white 10% | black 8% |
| Status good / warning / critical | `#3fd69a` `#f5b13d` `#ff4f6e` | `#08875c` `#b45309` `#d61f45` (text contrast ≥ 4.5:1 on white) |
| Series organic / flagged | `#2f9bff` / `#ff4f6e` | `#0a6fd6` / `#d61f45` (validated on `#fff`) |
| Sky glow | deep indigo to sky | sky to pale blue, so dark text stays legible over it |

The theme follows the OS until the visitor picks one with the nav toggle; the
choice is stored in `localStorage` and applied by an inline script before first
paint. Switching crossfades through the View Transitions API. Share cards stay
dark in both themes.

## Brand mark

A circle cut by a waterline: solid above (the real volume, in ink), two
`#0080ff` wave bands below (the wash). Geometry lives in `src/lib/logo.ts` and
is shared by the `LogoMark` component, the favicon and the share cards. It is
built from plain filled paths clipped to a circle, so it renders anywhere
(including next/og). Minimum size 16px.

Data attribution uses CoinGecko's official, unmodified lockup
(`public/brand/`, from brand.coingecko.com): white text on dark, dark text on
light, with the words "On-chain data powered by" beside it.

## Motion

- **Entrances use focus-in.** Opacity from 0, blur from 10px, y from +20px,
  spring with `bounce: 0`. 800ms for sections, 60ms stagger between siblings.
  Below-the-fold content triggers once when it scrolls into view.
- **Data reveals once.** Arcs draw and bars grow from their baseline (`scaleX`,
  700ms, `easing.out`). Figures roll their digits. Nothing loops on data.
- **Hover is transform plus opacity only**, 300ms `easing.out`, and only on
  devices with a fine pointer (`@media (hover: hover) and (pointer: fine)`).
- **Press feedback** is `scale(0.97)` in 120ms.
- **Never blur a wrapper of glass.** A `filter` on an ancestor stops
  `backdrop-filter` from blurring the page beneath, so the fixed nav enters
  with `drop-in` (opacity + y, no blur).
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
