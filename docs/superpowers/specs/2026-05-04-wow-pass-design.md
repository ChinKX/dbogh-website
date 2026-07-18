# Wow Pass — Design Spec

**Date:** 2026-05-04
**Branch:** `feat/wow-pass`
**Status:** Approved (pending user spec review)

## Goal

Elevate the personal site from "well-built" to "memorable" without breaking the restrained Lovable cream aesthetic. Two coherent shipments:

- **Bundle 1 — Feel pass.** A signature hero moment + custom magnetic cursor. Felt together on first load.
- **Bundle 2 — Navigation pass.** Polished route transitions site-wide, with shared-layout interpolation between the home `ProjectsPreview` and `/projects`.

Out of scope: per-project case-study pages, a "live signal" widget, WebGL/3D, AI chat, terminal mode, test-runner setup.

## Non-Goals

- No new design tokens, no theme changes.
- No new dependencies beyond what `framer-motion` already provides.
- No content additions (e.g., case studies). Existing data in `src/data/projects.ts` is sufficient.
- No automated test suite — verification is type-check, build, and a manual smoke matrix.

## Constraints

- Static export (`next.config.ts` has `output: "export"`) deployed to GitHub Pages. No server runtime.
- Existing layered architecture must be preserved: `app/ → shared/ → platform/`. No upward imports.
- All styles continue to consume design tokens; no hardcoded values in component CSS.
- `prefers-reduced-motion` is non-negotiable and is the master switch for every new behavior.

---

## Architecture

### New files in `platform/`

- `platform/components/Cursor/Cursor.tsx` + `Cursor.module.css` — the custom magnetic cursor. Self-contained, listens to global pointer events and a body-level `data-cursor-mode` attribute.
- `platform/components/PageTransition/PageTransition.tsx` — wraps `{children}` in `AnimatePresence mode="popLayout"` keyed on `usePathname()`.
- `platform/lib/motion.ts` (extend existing) — add variants/configs: `heroParallaxSpring`, `gradientDrift`, `pageTransition`.
- `platform/lib/useMagnetic.ts` — hook returning a ref + motion values for opt-in magnetic targets. Consumed by primary buttons and bento tiles.
- `platform/lib/useReducedMotion.ts` — thin wrapper around Framer Motion's `useReducedMotion`, exposing one project-wide source of truth.

### New files in `app/`

- `app/(home)/_ui/HeroBackdrop.tsx` + `HeroBackdrop.module.css` — the drifting ambient gradient layer. Sibling to `Hero.tsx`.
- Modifications to `app/(home)/_ui/Hero.tsx` — wrap heading/subtitle in pointer-parallax containers using motion values.
- Modifications to `app/layout.tsx` — wrap children in `<LayoutGroup>` (outermost, spans route boundary) → `<PageTransition>` (handles enter/exit) → page content. `<Cursor />` mounts as a sibling of the layout tree (fixed-position overlay), not a parent of content.

### Shared-layout integration

- `data/projects.ts` already keys projects by `name`. Slug-cased name becomes the shared `layoutId` (`project-{slug}`) on cards in both `app/(home)/_ui/ProjectsPreview.tsx` and `app/projects/_ui/ProjectGrid.tsx`. No data schema changes.
- `<LayoutGroup>` is mounted in `app/layout.tsx` above `<PageTransition>`.

### File map (new + touched)

| Path | Status |
|------|--------|
| `platform/components/Cursor/Cursor.tsx` | new |
| `platform/components/Cursor/Cursor.module.css` | new |
| `platform/components/PageTransition/PageTransition.tsx` | new |
| `platform/lib/useMagnetic.ts` | new |
| `platform/lib/useReducedMotion.ts` | new |
| `platform/lib/motion.ts` | extend |
| `app/(home)/_ui/HeroBackdrop.tsx` | new |
| `app/(home)/_ui/HeroBackdrop.module.css` | new |
| `app/(home)/_ui/Hero.tsx` | modify |
| `app/(home)/_ui/Hero.module.css` | modify |
| `app/(home)/_ui/ProjectsPreview.tsx` | modify (add `layoutId`) |
| `app/projects/_ui/ProjectGrid.tsx` | modify (add `layoutId`) |
| `app/layout.tsx` | modify |
| `platform/components/Button.tsx` | modify (opt into `useMagnetic`) |
| `app/(home)/_ui/BentoTile.tsx` | modify (opt into `useMagnetic`) |

---

## Bundle 1 — Feel pass

### Hero signature moment

**Intensity level: "Conversation"** (locked during brainstorm).

- **Pointer parallax.** Heading wrapper tracks pointer position normalized to viewport. Framer Motion spring transform: max ±14px X, ±10px Y, stiffness ~80, damping ~20. Subtitle and pill move at half-strength (~7px) for depth feel. Implemented with `useMotionValue` + `useSpring` + `useTransform` — never React state.
- **Ambient gradient drift.** `HeroBackdrop` renders the four existing radial gradients as separate absolutely-positioned `motion.div`s. Each drifts on a slow ~20s loop using `transform: translate3d(...)` driven by Framer Motion `animate` to keep the work on the compositor.
- **Entrance.** Existing `staggerContainer` + `fadeUp` entrance preserved. Pointer parallax is gated until the entrance completes (lerp-in over ~200ms after entrance) to avoid jank.
- **Reduced motion.** Pointer parallax → 0. Gradient drift → static (current behavior). Existing fade-up entrance preserved.
- **Mobile / touch (`pointer: coarse`).** Pointer parallax disabled; gradient drift still runs.
- **Scroll-out exit.** Out of scope for v1 (cut during brainstorm). Hero leaves viewport via natural scroll only.

### Custom cursor

- **Mount gating.** Component only renders when the `(pointer: fine)` media query matches. Hidden on touch entirely.
- **Visual.** Two stacked `motion.div`s following the pointer with springs of differing stiffness for a subtle trail:
  - 8px solid disc, charcoal (`var(--color-dark)`).
  - 28px ring, charcoal at 30% opacity.
- **Native cursor handling.** OS cursor hidden globally via CSS, restored on text inputs, textareas, and selectable text via explicit overrides.
- **Magnetic pull.** Opt-in via `useMagnetic` hook on a ref (preferred) or a `data-magnetic` attribute. Within ~80px of a magnetic target's center, the disc lerps toward the target center at strength 0.2. **Conflict resolution: closest target within radius wins, not first match.** Bento tiles and primary buttons opt in. Inputs/links inside text do not.
- **Hover state.** Over magnetic targets, disc scales to 14px and ring expands to 40px at 50% opacity. Over text/inputs, both fade to 0 and the native cursor takes over.
- **Color inversion.** Dark interactive elements (Pill `variant="dark"`, Button `variant` with a dark surface) toggle a body-level `data-cursor-mode="inverse"` attribute on `mouseenter` and clear it on `mouseleave`. Cursor reads the body attribute, not the element under the pointer. No `elementFromPoint` polling. Section-sized dark surfaces don't currently exist; if they're added later, an `IntersectionObserver`-driven variant of the same body attribute is the documented extension path.
- **Reduced motion.** Instant size changes only. No spring trail, no magnetic lerp (`strength` becomes 0).

---

## Bundle 2 — Navigation pass

### Route transitions

- **Baseline.** Every route change uses `AnimatePresence mode="popLayout"` keyed on `usePathname()`. Outgoing fades to 0 with a 6px Y drop over ~140ms; incoming fades in with a 6px Y rise over ~280ms, eased.
- **`popLayout` (not `mode="wait"`).** Required for shared `layoutId` interpolation. Outgoing route briefly receives `position: absolute` to prevent layout stacking during the overlap; this is enforced via `PageTransition` styles, not page-by-page.
- **Shared layout for the projects pair.** `<LayoutGroup>` at `app/layout.tsx` spans the route boundary. Featured project cards on `ProjectsPreview` and their counterparts on `/projects` carry `layoutId="project-{slug}"`. Framer Motion interpolates position/size between routes.
- **Spike checkpoint.** First implementation step for Bundle 2 is a ~30-minute spike verifying `popLayout` + `LayoutGroup` + Next 16 + static export interplay end-to-end. If it fails or feels janky, downgrade to plain cross-fade only (drop shared layout) without re-spec'ing.
- **Reduced motion.** Shared layout becomes `layout={false}`. Route fade becomes instant cross-fade (~80ms), no Y drift.

---

## Cross-cutting

### Performance posture (non-negotiable)

- Every per-frame transform uses Framer Motion `useMotionValue` / `useTransform` / `useSpring`. **No `setState` on mousemove, pointermove, or scroll.**
- Animations driven by `transform` and `opacity` only. No animating `top` / `left` / `width` / `height` / `box-shadow` / `background-position` on the hot path.
- Pointer listeners are attached at the document level once and shared across consumers; individual components subscribe via shared motion values.
- `IntersectionObserver` for visibility-based logic (e.g., cursor inversion sections), never scroll-event polling.

### Accessibility

- `prefers-reduced-motion` is the master switch, centralized in `useReducedMotion`. Every motion component reads it once and branches: parallax→0, magnetic pull→0, cursor trail→instant, gradient drift→static, route fade→80ms cross-fade with no Y drift, shared layout→`layout={false}`.
- Keyboard navigation unaffected: focus order, tab targets, and ARIA semantics are not modified. Cursor effects are purely decorative; native focus rings remain intact.
- Touch devices: cursor unmounted, hero pointer parallax disabled. Magnetic hook no-ops. Gradient drift still runs.
- Color contrast and focus styles untouched. Token system unchanged.

### Verification

No test runner exists in the repo today. Verification is:

- **Automated gates:** `npm run typecheck` and `npm run build` must pass.
- **Manual smoke matrix** before merging each bundle:
  - Desktop Chrome + Safari: hero parallax, cursor magnetism, route transitions.
  - Desktop with OS-level reduced-motion enabled: graceful degradation.
  - Mobile Safari: cursor absent, hero parallax absent, gradient drifts, routes still cross-fade.
  - Slow-3G throttle: hero entrance still feels right, no jank on first paint.
  - Lighthouse: performance score within 5 points of pre-change baseline.

A lightweight Playwright smoke layer is a possible follow-up but is explicitly out of scope here.

### Rollout

- **Bundle 1 — Feel pass:** branch `feat/wow-pass` (current). Implementation order: `useReducedMotion` → `Cursor` scaffold → `useMagnetic` → `HeroBackdrop` → `Hero` parallax wiring → opt in `BentoTile` + `Button` as magnetic targets. Each step independently verifiable. Merge to `main` once smoke matrix passes.
- **Bundle 2 — Navigation pass:** branch `feat/nav-pass` off updated `main`. First step is the `popLayout` spike. Merge once verified.

---

## Risks and mitigations

| Risk | Mitigation |
|------|------------|
| `popLayout` + static export + Next 16 has unknown interaction | 30-minute spike as first step of Bundle 2; documented downgrade path to plain cross-fade. |
| Pointer-driven motion causes jank on lower-end hardware | Performance posture is enforced (motion values only); reduced-motion branch is a hard fallback. |
| Custom cursor masks native affordances (links, inputs) | Explicit cursor-restore rules for inputs/textareas/selectable text; cursor only mounts on `pointer: fine`. |
| Magnetic pull on nested targets (button inside tile) feels confusing | Closest-target-wins resolution rule; only buttons and tiles opt in, not arbitrary children. |
| Reduced-motion path drifts out of sync over time | Single `useReducedMotion` source consumed everywhere; reviewed during code review. |
| Hero parallax fights existing entrance animation | Parallax gated until entrance completes, lerped in. |

---

## Open questions

None outstanding at spec time. The `popLayout` spike is the only known unknown and has a documented fallback.
