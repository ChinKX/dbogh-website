# Home glyph-field background — design

**Status:** implemented (`GlyphField.tsx` + `.module.css`, wired into `page.tsx`, prototype removed). Verified in-browser on desktop + mobile.
**Date:** 18 Jul 2026

## Goal

A Kimi-inspired animated background for the home page: a full-bleed field of tiny
monospace glyphs that shimmer, morph, and light up as a wave and a drifting glow pass
over them — reskinned to DBOGH's warm/editorial identity (not Kimi's cool blue).

## Validated decisions (from prototype iteration)

- **Renderer: WebGL** — GPU-rendered `gl.POINTS` sampling a glyph-atlas texture. Chosen over
  Canvas 2D because the field is whole-page and always-animating; WebGL stays smooth and
  battery-friendly on mobile where Canvas `fillText` would jank.
- **Coverage:** whole home page. One viewport-`fixed` layer behind `<main>`; content sections
  with their own surfaces (cards, dark tiles) float on top and occlude it — readable by design.
  The field breathes in the open/negative space (hero, gaps, translucent sections).
- **Palette (warm):** charcoal rest glyphs → richer **coral / violet** accents on active glyphs
  (kept darker than the light background so they never wash out). Softened warm gradient mesh
  (peach / lavender / blue / pink, ~55% opacity) behind the glyphs.
- **Glyphs:** `{ } ; / < > • ~ D B O G H`.
- **Motion (always on, no interaction required):**
  1. shimmer wave, 2. travelling diagonal band, 3. a **self-drifting glow hotspot** that moves
  along a smooth path; the real cursor takes over for 2s when moved, then it resumes drifting.
  Active glyphs additionally **shape-morph** (cycle through the character set) — the main
  source of the "alive" feel.
- **Readability halo:** a cream radial gradient stacked above the canvas, below the text —
  strong (~92%) at centre, transparent at edges. Lowers local contrast where content sits,
  keeps the field lively at the edges. Viewport-fixed, so it tracks scroll.

## Non-functional

- `prefers-reduced-motion: reduce` → render one static frame, no loop.
- Pause the loop when the tab is hidden (`visibilitychange`) — battery.
- Cap `devicePixelRatio` at 2.
- Basic WebGL context-loss / restore handling.
- **Responsive:** canvas rebuilds on resize; density derives from viewport (fewer glyphs on
  small screens); touch devices have no cursor, so the self-drifting glow is what they see;
  halo tuned for portrait via media query.

## Implementation shape

- New `src/app/(home)/_ui/GlyphField.tsx` (+ `.module.css`) — self-contained client component.
  CSS module owns the gradient mesh + halo; the component owns the canvas + animation loop.
- `page.tsx` mounts `<GlyphField />` behind `<main>`.
- `Hero.module.css` — hero section background becomes transparent (the warm mesh now lives on
  the field layer) so glyphs show behind the hero.
- Delete the throwaway `_ui/_prototype/` folder.
