# Wow Pass — Feel Pass (Bundle 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a hero signature moment (pointer parallax + drifting ambient gradient) and a custom magnetic cursor with color inversion over dark interactive surfaces, on the personal portfolio at `feat/wow-pass`.

**Architecture:** All new motion logic lives in `src/platform/`. A single `useReducedMotion` hook is the master switch for reduced-motion behavior. Cursor and magnetic-target wiring are decoupled via a `data-magnetic` attribute placed by `useMagnetic`. Color inversion is driven by a body-level `data-cursor-mode` attribute that dark interactive elements toggle on `mouseenter`/`mouseleave`. No new design tokens, no new dependencies.

**Tech Stack:** Next.js 16 (App Router, static export), React 19, Framer Motion 12, TypeScript 5, CSS Modules with design tokens.

**Verification posture:** No test runner exists; verification per task is `npm run typecheck` + `npm run build` + a focused manual smoke check. The full smoke matrix (Section 3 of the spec) runs once at the end before merging.

**Spec inversion-target extension:** The spec lists Pill `variant="dark"` and Button-with-dark-surface (i.e. `variant="primary"`) as inversion triggers. The plan adds **BentoTile `variant="dark"`** to that list — without it, the cursor would render charcoal-on-charcoal over dark tiles and disappear visually. This is a small, obviously-correct extension.

---

## File Map (new + touched)

| Path | Status |
|------|--------|
| `src/platform/lib/useReducedMotion.ts` | new |
| `src/platform/lib/useMagnetic.ts` | new |
| `src/platform/components/Cursor/Cursor.tsx` | new |
| `src/platform/components/Cursor/Cursor.module.css` | new |
| `src/platform/components/Cursor/index.ts` | new |
| `src/app/(home)/_ui/HeroBackdrop.tsx` | new |
| `src/app/(home)/_ui/HeroBackdrop.module.css` | new |
| `src/app/globals.css` | modify (cursor hide rules) |
| `src/app/layout.tsx` | modify (mount `<Cursor />`) |
| `src/app/(home)/_ui/Hero.tsx` | modify (parallax + backdrop) |
| `src/app/(home)/_ui/Hero.module.css` | modify (gradient handed to backdrop) |
| `src/platform/components/Button.tsx` | modify (magnetic + inversion on `primary`) |
| `src/platform/components/Pill.tsx` | modify (inversion on `dark`) |
| `src/app/(home)/_ui/BentoTile.tsx` | modify (magnetic + inversion on `dark`) |

---

## Task 1: `useReducedMotion` hook

**Files:**
- Create: `src/platform/lib/useReducedMotion.ts`

- [ ] **Step 1: Create the hook**

```ts
// src/platform/lib/useReducedMotion.ts
'use client';

import { useReducedMotion as useFramerReducedMotion } from 'framer-motion';

export function useReducedMotion(): boolean {
  return useFramerReducedMotion() ?? false;
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: passes with no errors.

- [ ] **Step 3: Commit**

```bash
git add src/platform/lib/useReducedMotion.ts
git commit -m "feat(platform): add useReducedMotion master switch"
```

---

## Task 2: Cursor scaffold + global cursor hide + mount in layout

Visual scaffold only — no magnetism, no hover scaling, no color inversion yet. This task verifies the cursor follows the pointer with a subtle trail and the OS cursor is hidden.

**Files:**
- Create: `src/platform/components/Cursor/Cursor.tsx`
- Create: `src/platform/components/Cursor/Cursor.module.css`
- Create: `src/platform/components/Cursor/index.ts`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Create the cursor module CSS**

```css
/* src/platform/components/Cursor/Cursor.module.css */
.root {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9999;
}

@media (pointer: fine) {
  .root {
    display: block;
  }
}

.disc {
  position: fixed;
  top: 0;
  left: 0;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  margin-left: -4px;
  border-radius: 50%;
  background-color: var(--color-dark);
  will-change: transform;
}

.ring {
  position: fixed;
  top: 0;
  left: 0;
  width: 28px;
  height: 28px;
  margin-top: -14px;
  margin-left: -14px;
  border-radius: 50%;
  border: 1px solid var(--color-dark);
  opacity: 0.3;
  will-change: transform;
}
```

- [ ] **Step 2: Create the Cursor component**

```tsx
// src/platform/components/Cursor/Cursor.tsx
'use client';

import { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useReducedMotion } from '@/platform/lib/useReducedMotion';
import styles from './Cursor.module.css';

export function Cursor() {
  const reduced = useReducedMotion();

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  const discSpringConfig = reduced
    ? { stiffness: 1000, damping: 100, mass: 0.1 }
    : { stiffness: 500, damping: 40, mass: 0.4 };
  const ringSpringConfig = reduced
    ? { stiffness: 1000, damping: 100, mass: 0.1 }
    : { stiffness: 200, damping: 30, mass: 0.6 };

  const xs = useSpring(x, discSpringConfig);
  const ys = useSpring(y, discSpringConfig);
  const xr = useSpring(x, ringSpringConfig);
  const yr = useSpring(y, ringSpringConfig);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    document.addEventListener('mousemove', onMove);
    return () => document.removeEventListener('mousemove', onMove);
  }, [x, y]);

  return (
    <div className={styles.root} aria-hidden>
      <motion.div className={styles.disc} style={{ x: xs, y: ys }} />
      <motion.div className={styles.ring} style={{ x: xr, y: yr }} />
    </div>
  );
}
```

- [ ] **Step 3: Create the barrel index**

```ts
// src/platform/components/Cursor/index.ts
export { Cursor } from './Cursor';
```

- [ ] **Step 4: Hide the OS cursor globally with safe exceptions**

Modify `src/app/globals.css`:

```css
@import '../platform/tokens/index.css';

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  height: 100%;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  min-height: 100%;
  background-color: var(--color-bg);
  color: var(--color-text-primary);
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}

@media (pointer: fine) {
  body {
    cursor: none;
  }

  input,
  textarea,
  [contenteditable='true'],
  [contenteditable=''] {
    cursor: auto;
  }
}

a {
  color: inherit;
  text-decoration: none;
}

img,
svg {
  display: block;
  max-width: 100%;
}

:focus {
  outline: none;
}

:focus-visible {
  outline: 2px solid var(--color-text-primary);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}
```

- [ ] **Step 5: Mount the Cursor in the root layout**

Modify `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { Navigation } from "@/shared/Navigation";
import { Footer } from "@/shared/Footer";
import { Cursor } from "@/platform/components/Cursor";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dbogh.com"),
  title: "Chin Kai Xiang — DBOGH",
  description:
    "Personal site of Chin Kai Xiang (Kai). Software developer who crafts with intent — pixel-perfect interfaces, scalable backends, creative problem solving.",
  openGraph: {
    type: "website",
    url: "/",
    title: "Chin Kai Xiang — DBOGH",
    description:
      "Personal site of Chin Kai Xiang (Kai). Software developer who crafts with intent — pixel-perfect interfaces, scalable backends, creative problem solving.",
  },
  alternates: { canonical: "/" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${geistMono.variable}`}
    >
      <body>
        <Navigation />
        {children}
        <Footer />
        <Cursor />
      </body>
    </html>
  );
}
```

- [ ] **Step 6: Typecheck and build**

Run: `npm run typecheck && npm run build`
Expected: both pass.

- [ ] **Step 7: Manual smoke**

Run: `npm run dev`
Open `http://localhost:3000` in Chrome.
Expected: OS cursor hidden; small charcoal disc with a soft ring trails the pointer; the ring lags slightly behind the disc; over `<input>` / `<textarea>` (none currently in site, but inspect element in devtools and try) the OS cursor returns; on a touch device or via devtools touch emulation, the custom cursor is invisible and the OS cursor is normal.

- [ ] **Step 8: Commit**

```bash
git add src/platform/components/Cursor src/app/globals.css src/app/layout.tsx
git commit -m "feat(cursor): scaffold custom cursor with pointer-trailing disc and ring"
```

---

## Task 3: `useMagnetic` hook

Hook that exposes a ref. On mount it tags the target element with `data-magnetic` (and a strength value). Cursor will read these in Task 4.

**Files:**
- Create: `src/platform/lib/useMagnetic.ts`

- [ ] **Step 1: Create the hook**

```ts
// src/platform/lib/useMagnetic.ts
'use client';

import { useEffect, useRef } from 'react';

interface UseMagneticOptions {
  /** Pull strength, 0–1. Default 0.2. */
  strength?: number;
}

/**
 * Tags the target element with `data-magnetic` so the global cursor
 * can detect it and lerp toward its center within MAGNETIC_RADIUS.
 */
export function useMagnetic<T extends HTMLElement>(
  options: UseMagneticOptions = {},
) {
  const ref = useRef<T>(null);
  const { strength = 0.2 } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute('data-magnetic', String(strength));
    return () => {
      el.removeAttribute('data-magnetic');
    };
  }, [strength]);

  return ref;
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: passes.

- [ ] **Step 3: Commit**

```bash
git add src/platform/lib/useMagnetic.ts
git commit -m "feat(platform): add useMagnetic hook for cursor pull opt-in"
```

---

## Task 4: Cursor magnetism + hover scaling + opt-in on Button and BentoTile

Cursor reads all `[data-magnetic]` elements on each frame, finds the closest within an 80px radius, and lerps the disc/ring toward that target's center. Hovered magnetic targets scale the disc/ring up. Button (`variant="primary"`) and BentoTile (any variant) opt in.

**Files:**
- Modify: `src/platform/components/Cursor/Cursor.tsx`
- Modify: `src/platform/components/Cursor/Cursor.module.css`
- Modify: `src/platform/components/Button.tsx`
- Modify: `src/app/(home)/_ui/BentoTile.tsx`

- [ ] **Step 1: Extend the cursor CSS for hovered state**

Replace `src/platform/components/Cursor/Cursor.module.css`:

```css
.root {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9999;
}

@media (pointer: fine) {
  .root {
    display: block;
  }
}

.disc {
  position: fixed;
  top: 0;
  left: 0;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  margin-left: -4px;
  border-radius: 50%;
  background-color: var(--color-dark);
  will-change: transform;
}

.ring {
  position: fixed;
  top: 0;
  left: 0;
  width: 28px;
  height: 28px;
  margin-top: -14px;
  margin-left: -14px;
  border-radius: 50%;
  border: 1px solid var(--color-dark);
  opacity: 0.3;
  will-change: transform;
}
```

(Same as Task 2 — kept for clarity. Scaling is driven by motion values in JS, not CSS classes.)

- [ ] **Step 2: Replace `Cursor.tsx` with magnetic-aware version**

```tsx
// src/platform/components/Cursor/Cursor.tsx
'use client';

import { useEffect } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useReducedMotion } from '@/platform/lib/useReducedMotion';
import styles from './Cursor.module.css';

const MAGNETIC_RADIUS = 80; // px

export function Cursor() {
  const reduced = useReducedMotion();

  // Raw pointer position
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);

  // Magnetic-adjusted position the springs follow
  const targetX = useMotionValue(-100);
  const targetY = useMotionValue(-100);

  // Hover state (1 = idle, scale factor when over a magnetic target)
  const scale = useMotionValue(1);

  const discSize = useTransform(scale, (s) => 8 * s);
  const ringSize = useTransform(scale, (s) => 28 * s);
  const ringOpacity = useTransform(scale, (s) => (s > 1 ? 0.5 : 0.3));

  const discSpringConfig = reduced
    ? { stiffness: 1000, damping: 100, mass: 0.1 }
    : { stiffness: 500, damping: 40, mass: 0.4 };
  const ringSpringConfig = reduced
    ? { stiffness: 1000, damping: 100, mass: 0.1 }
    : { stiffness: 200, damping: 30, mass: 0.6 };

  const xs = useSpring(targetX, discSpringConfig);
  const ys = useSpring(targetY, discSpringConfig);
  const xr = useSpring(targetX, ringSpringConfig);
  const yr = useSpring(targetY, ringSpringConfig);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
    };
    document.addEventListener('mousemove', onMove);
    return () => document.removeEventListener('mousemove', onMove);
  }, [pointerX, pointerY]);

  useAnimationFrame(() => {
    const px = pointerX.get();
    const py = pointerY.get();

    if (reduced) {
      targetX.set(px);
      targetY.set(py);
      scale.set(1);
      return;
    }

    const candidates = document.querySelectorAll<HTMLElement>(
      '[data-magnetic]',
    );

    let closest: { cx: number; cy: number; dist: number; strength: number } | null =
      null;

    for (let i = 0; i < candidates.length; i += 1) {
      const el = candidates[i];
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist <= MAGNETIC_RADIUS && (!closest || dist < closest.dist)) {
        const parsed = parseFloat(el.getAttribute('data-magnetic') ?? '0.2');
        const strength = Number.isFinite(parsed) ? parsed : 0.2;
        closest = { cx, cy, dist, strength };
      }
    }

    if (closest) {
      const proximity = 1 - closest.dist / MAGNETIC_RADIUS; // 0..1
      const factor = proximity * closest.strength;
      targetX.set(px + (closest.cx - px) * factor);
      targetY.set(py + (closest.cy - py) * factor);
      // Scale up to ~1.75 when at the center, easing with proximity
      scale.set(1 + 0.75 * proximity);
    } else {
      targetX.set(px);
      targetY.set(py);
      scale.set(1);
    }
  });

  return (
    <div className={styles.root} aria-hidden>
      <motion.div
        className={styles.disc}
        style={{
          x: xs,
          y: ys,
          width: discSize,
          height: discSize,
          marginTop: useTransform(discSize, (s) => -s / 2),
          marginLeft: useTransform(discSize, (s) => -s / 2),
        }}
      />
      <motion.div
        className={styles.ring}
        style={{
          x: xr,
          y: yr,
          width: ringSize,
          height: ringSize,
          opacity: ringOpacity,
          marginTop: useTransform(ringSize, (s) => -s / 2),
          marginLeft: useTransform(ringSize, (s) => -s / 2),
        }}
      />
    </div>
  );
}
```

- [ ] **Step 3: Opt Button into magnetism (only `primary`)**

Replace `src/platform/components/Button.tsx`:

```tsx
import Link from "next/link";
import { useMagnetic } from "@/platform/lib/useMagnetic";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "ghost" | "surface" | "pill";
type ButtonSize = "sm" | "md";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  icon?: React.ReactNode;
}

function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:|#)/.test(href);
}

export function Button({
  variant = "primary",
  size = "md",
  href,
  icon,
  children,
  className,
  type,
  ...props
}: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(" ");

  // Magnetic only on the primary CTA. Ghost/surface/pill stay regular.
  const magneticRef = useMagnetic<HTMLElement>({ strength: 0.2 });
  const ref = variant === "primary" ? magneticRef : undefined;

  if (href) {
    const content = (
      <>
        {children}
        {icon && <span className={styles.icon}>{icon}</span>}
      </>
    );

    if (isExternalHref(href)) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement> | undefined}
          href={href}
          className={classes}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        ref={ref as React.Ref<HTMLAnchorElement> | undefined}
        href={href}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement> | undefined}
      className={classes}
      type={type ?? "button"}
      {...props}
    >
      {children}
      {icon && <span className={styles.icon}>{icon}</span>}
    </button>
  );
}
```

- [ ] **Step 4: Opt BentoTile into magnetism**

Replace `src/app/(home)/_ui/BentoTile.tsx`:

```tsx
'use client';

import type { LucideIcon } from 'lucide-react';
import { Icon } from '@/platform/components/Icon';
import { Text } from '@/platform/components/Text';
import { useMagnetic } from '@/platform/lib/useMagnetic';
import styles from './BentoTile.module.css';

interface BentoTileProps {
  variant: 'dark' | 'light';
  icon: LucideIcon;
  label: string;
  heading: string;
  description: string;
}

export function BentoTile({ variant, icon, label, heading, description }: BentoTileProps) {
  const ref = useMagnetic<HTMLDivElement>({ strength: 0.15 });
  return (
    <div ref={ref} className={`${styles.tile} ${styles[variant]}`}>
      <div className={styles.labelRow}>
        <Icon icon={icon} size={18} />
        <Text variant="mono">{label}</Text>
      </div>
      <Text variant="subheading" className={styles.heading}>{heading}</Text>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
```

- [ ] **Step 5: Typecheck and build**

Run: `npm run typecheck && npm run build`
Expected: both pass.

- [ ] **Step 6: Manual smoke**

Run: `npm run dev`
Open `http://localhost:3000`.
Expected: as you bring the cursor within ~80px of the "Get in touch" CTA, the disc visibly pulls toward the button center and grows. Same on the bento tiles. The pull is subtle on tile edges and stronger near tile centers. Releasing pointer away returns disc to normal. With OS-level reduced motion enabled, no pull or scale change occurs (disc stays at pointer, fixed size).

- [ ] **Step 7: Commit**

```bash
git add src/platform/components/Cursor src/platform/components/Button.tsx src/app/\(home\)/_ui/BentoTile.tsx
git commit -m "feat(cursor): add magnetic pull and hover scaling on primary buttons and bento tiles"
```

---

## Task 5: Cursor color inversion over dark interactive surfaces

Dark interactive elements toggle a body-level `data-cursor-mode="inverse"` attribute on `mouseenter` / `mouseleave`. Cursor reads this attribute and swaps disc + ring colors to cream.

**Files:**
- Modify: `src/platform/components/Cursor/Cursor.module.css`
- Modify: `src/platform/components/Cursor/Cursor.tsx`
- Modify: `src/platform/components/Pill.tsx`
- Modify: `src/platform/components/Button.tsx`
- Modify: `src/app/(home)/_ui/BentoTile.tsx`

- [ ] **Step 1: Add inverse-color rules to the cursor module CSS**

Replace `src/platform/components/Cursor/Cursor.module.css`:

```css
.root {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9999;
}

@media (pointer: fine) {
  .root {
    display: block;
  }
}

.disc {
  position: fixed;
  top: 0;
  left: 0;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  margin-left: -4px;
  border-radius: 50%;
  background-color: var(--color-dark);
  will-change: transform;
  transition: background-color 120ms ease;
}

.ring {
  position: fixed;
  top: 0;
  left: 0;
  width: 28px;
  height: 28px;
  margin-top: -14px;
  margin-left: -14px;
  border-radius: 50%;
  border: 1px solid var(--color-dark);
  opacity: 0.3;
  will-change: transform;
  transition: border-color 120ms ease;
}

:global(body[data-cursor-mode='inverse']) .disc {
  background-color: var(--color-text-inverse);
}

:global(body[data-cursor-mode='inverse']) .ring {
  border-color: var(--color-text-inverse);
}
```

- [ ] **Step 2: Add a small shared helper for the body attribute**

Create `src/platform/lib/cursorMode.ts`:

```ts
'use client';

import { useEffect } from 'react';

const ATTR = 'data-cursor-mode';
const INVERSE = 'inverse';

let inverseRefCount = 0;

function applyInverse() {
  if (typeof document === 'undefined') return;
  document.body.setAttribute(ATTR, INVERSE);
}

function clearInverse() {
  if (typeof document === 'undefined') return;
  document.body.removeAttribute(ATTR);
}

/**
 * Hook for dark interactive elements to claim cursor inversion while
 * the pointer is over them. Reference-counted so overlapping/exit
 * sequences don't flicker.
 */
export function useCursorInverseOnHover<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  active: boolean,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;

    const onEnter = () => {
      inverseRefCount += 1;
      applyInverse();
    };
    const onLeave = () => {
      inverseRefCount = Math.max(0, inverseRefCount - 1);
      if (inverseRefCount === 0) clearInverse();
    };

    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
      // If we unmount mid-hover, decrement so we don't strand the body in inverse.
      onLeave();
    };
  }, [ref, active]);
}
```

- [ ] **Step 3: Wire Pill inversion on `variant="dark"`**

Replace `src/platform/components/Pill.tsx`:

```tsx
'use client';

import { useRef } from 'react';
import { useCursorInverseOnHover } from '@/platform/lib/cursorMode';
import styles from "./Pill.module.css";

interface PillProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  variant?: "default" | "dark";
  className?: string;
}

export function Pill({
  children,
  icon,
  variant = "default",
  className,
}: PillProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useCursorInverseOnHover(ref, variant === 'dark');

  const classes = [styles.pill, styles[variant], className]
    .filter(Boolean)
    .join(" ");

  return (
    <span ref={ref} className={classes}>
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </span>
  );
}
```

- [ ] **Step 4: Wire Button inversion on `variant="primary"`**

Replace `src/platform/components/Button.tsx`:

```tsx
'use client';

import Link from "next/link";
import { useRef } from "react";
import { useMagnetic } from "@/platform/lib/useMagnetic";
import { useCursorInverseOnHover } from "@/platform/lib/cursorMode";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "ghost" | "surface" | "pill";
type ButtonSize = "sm" | "md";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  icon?: React.ReactNode;
}

function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:|#)/.test(href);
}

export function Button({
  variant = "primary",
  size = "md",
  href,
  icon,
  children,
  className,
  type,
  ...props
}: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(" ");

  const magneticRef = useMagnetic<HTMLElement>({ strength: 0.2 });
  const inverseRef = useRef<HTMLElement>(null);
  useCursorInverseOnHover(inverseRef, variant === "primary");

  // For the magnetic + inversion case (variant="primary") we use the magnetic
  // ref and pass it to inversion via assignment in a callback ref.
  const setRef = (el: HTMLElement | null) => {
    if (variant === "primary") {
      (magneticRef as React.MutableRefObject<HTMLElement | null>).current = el;
    }
    (inverseRef as React.MutableRefObject<HTMLElement | null>).current = el;
  };

  if (href) {
    const content = (
      <>
        {children}
        {icon && <span className={styles.icon}>{icon}</span>}
      </>
    );

    if (isExternalHref(href)) {
      return (
        <a ref={setRef as React.Ref<HTMLAnchorElement>} href={href} className={classes}>
          {content}
        </a>
      );
    }

    return (
      <Link ref={setRef as React.Ref<HTMLAnchorElement>} href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={setRef as React.Ref<HTMLButtonElement>}
      className={classes}
      type={type ?? "button"}
      {...props}
    >
      {children}
      {icon && <span className={styles.icon}>{icon}</span>}
    </button>
  );
}
```

- [ ] **Step 5: Wire BentoTile inversion on `variant="dark"`**

Replace `src/app/(home)/_ui/BentoTile.tsx`:

```tsx
'use client';

import { useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '@/platform/components/Icon';
import { Text } from '@/platform/components/Text';
import { useMagnetic } from '@/platform/lib/useMagnetic';
import { useCursorInverseOnHover } from '@/platform/lib/cursorMode';
import styles from './BentoTile.module.css';

interface BentoTileProps {
  variant: 'dark' | 'light';
  icon: LucideIcon;
  label: string;
  heading: string;
  description: string;
}

export function BentoTile({ variant, icon, label, heading, description }: BentoTileProps) {
  const magneticRef = useMagnetic<HTMLDivElement>({ strength: 0.15 });
  const inverseRef = useRef<HTMLDivElement>(null);
  useCursorInverseOnHover(inverseRef, variant === 'dark');

  const setRef = (el: HTMLDivElement | null) => {
    (magneticRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    (inverseRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  };

  return (
    <div ref={setRef} className={`${styles.tile} ${styles[variant]}`}>
      <div className={styles.labelRow}>
        <Icon icon={icon} size={18} />
        <Text variant="mono">{label}</Text>
      </div>
      <Text variant="subheading" className={styles.heading}>{heading}</Text>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
```

- [ ] **Step 6: Typecheck and build**

Run: `npm run typecheck && npm run build`
Expected: both pass.

- [ ] **Step 7: Manual smoke**

Run: `npm run dev`
Open `http://localhost:3000`.
Expected: hovering the "DREAM BIG OR GO HOME" pill, the "Get in touch" CTA, or any dark bento tile flips the cursor disc + ring color to cream. Leaving them returns to charcoal. Rapid mouse-in/out across nested elements does not strand the body in inverse mode (refcount safety). With reduced motion enabled, the color change is still applied (it's not a motion concern).

- [ ] **Step 8: Commit**

```bash
git add src/platform/components/Cursor src/platform/lib/cursorMode.ts src/platform/components/Pill.tsx src/platform/components/Button.tsx src/app/\(home\)/_ui/BentoTile.tsx
git commit -m "feat(cursor): invert disc and ring color over dark interactive surfaces"
```

---

## Task 6: HeroBackdrop drifting gradient component

Extract the existing radial gradient from `Hero.module.css` into a dedicated `HeroBackdrop` component that runs a slow ~20s drift loop. Reduced motion freezes the gradient at its initial position.

**Files:**
- Create: `src/app/(home)/_ui/HeroBackdrop.tsx`
- Create: `src/app/(home)/_ui/HeroBackdrop.module.css`
- Modify: `src/app/(home)/_ui/Hero.tsx`
- Modify: `src/app/(home)/_ui/Hero.module.css`

- [ ] **Step 1: Create the backdrop module CSS**

```css
/* src/app/(home)/_ui/HeroBackdrop.module.css */
.backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.layer {
  position: absolute;
  inset: -10%;
  will-change: transform;
}

.pink {
  background: radial-gradient(
    ellipse at 50% 50%,
    var(--color-gradient-pink) 0%,
    transparent 55%
  );
}

.lavender {
  background: radial-gradient(
    ellipse at 50% 50%,
    var(--color-gradient-lavender) 0%,
    transparent 55%
  );
}

.blue {
  background: radial-gradient(
    ellipse at 50% 50%,
    var(--color-gradient-blue) 0%,
    transparent 55%
  );
}

.peach {
  background: radial-gradient(
    ellipse at 50% 50%,
    var(--color-gradient-peach) 0%,
    transparent 55%
  );
}
```

- [ ] **Step 2: Create the backdrop component**

```tsx
// src/app/(home)/_ui/HeroBackdrop.tsx
'use client';

import { motion } from 'framer-motion';
import { useReducedMotion } from '@/platform/lib/useReducedMotion';
import styles from './HeroBackdrop.module.css';

const DRIFT_DURATION = 20; // seconds per loop

export function HeroBackdrop() {
  const reduced = useReducedMotion();

  // Each layer drifts on its own subtle path. Translate-only so it stays on the compositor.
  const animations = reduced
    ? {
        pink: {},
        lavender: {},
        blue: {},
        peach: {},
      }
    : {
        pink: { x: ['-30%', '30%', '-30%'], y: ['0%', '0%', '0%'] },
        lavender: { x: ['30%', '-30%', '30%'], y: ['0%', '0%', '0%'] },
        blue: { x: ['0%', '0%', '0%'], y: ['30%', '-30%', '30%'] },
        peach: { x: ['10%', '-10%', '10%'], y: ['-30%', '30%', '-30%'] },
      };

  const transition = reduced
    ? undefined
    : {
        duration: DRIFT_DURATION,
        ease: 'easeInOut' as const,
        repeat: Infinity,
      };

  return (
    <div className={styles.backdrop} aria-hidden>
      <motion.div
        className={`${styles.layer} ${styles.pink}`}
        initial={{ x: '-30%', y: '0%' }}
        animate={animations.pink}
        transition={transition}
      />
      <motion.div
        className={`${styles.layer} ${styles.lavender}`}
        initial={{ x: '30%', y: '0%' }}
        animate={animations.lavender}
        transition={transition}
      />
      <motion.div
        className={`${styles.layer} ${styles.blue}`}
        initial={{ x: '0%', y: '30%' }}
        animate={animations.blue}
        transition={transition}
      />
      <motion.div
        className={`${styles.layer} ${styles.peach}`}
        initial={{ x: '10%', y: '-30%' }}
        animate={animations.peach}
        transition={transition}
      />
    </div>
  );
}
```

- [ ] **Step 3: Update `Hero.module.css` to remove the static radial gradients**

Replace `src/app/(home)/_ui/Hero.module.css`:

```css
.section {
  position: relative;
  width: 100%;
  padding: var(--space-20) var(--section-padding-x) var(--space-16);
  background-color: var(--color-bg);
  overflow: hidden;
}

@media (min-width: 768px) {
  .section {
    padding: var(--space-30) var(--section-padding-x) var(--space-24);
  }
}

@media (min-width: 1024px) {
  .section {
    padding: var(--space-36) var(--section-padding-x) var(--space-30);
  }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
  text-align: center;
}

.heading {
  white-space: pre-line;
}

.subtitle {
  max-width: 520px;
}
```

- [ ] **Step 4: Compose `HeroBackdrop` inside `Hero.tsx`**

Replace `src/app/(home)/_ui/Hero.tsx`:

```tsx
'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/platform/components/Button';
import { Text } from '@/platform/components/Text';
import { Pill } from '@/platform/components/Pill';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { HeroBackdrop } from './HeroBackdrop';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.section}>
      <HeroBackdrop />
      <motion.div
        className={styles.content}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
          <Pill variant="dark">
            <Text variant="mono" color="inverse">
              DREAM BIG OR GO HOME
            </Text>
          </Pill>
        </motion.div>

        <motion.div variants={fadeUp} transition={{ duration: 0.6 }}>
          <Text variant="display" className={styles.heading}>
            Hi, I&apos;m Kai.{'\n'}A software developer who crafts with intent.
          </Text>
        </motion.div>

        <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
          <Text variant="bodyLarge" color="secondary" className={styles.subtitle}>
            I build digital products that merge thoughtful design with robust engineering
            — from concept to production.
          </Text>
        </motion.div>

        <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
          <Button
            variant="primary"
            icon={<ArrowRight size={18} aria-hidden />}
            href="mailto:kxiang168@gmail.com"
          >
            Get in touch
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
```

- [ ] **Step 5: Typecheck and build**

Run: `npm run typecheck && npm run build`
Expected: both pass.

- [ ] **Step 6: Manual smoke**

Run: `npm run dev`
Open `http://localhost:3000`.
Expected: the warm gradient now visibly *drifts* across the hero on a slow ~20s loop, no flicker, no banding, smooth on a 60Hz monitor. With OS-level reduced motion enabled, gradient is static at its initial composition. Hero content (pill, heading, subtitle, CTA) renders above the gradient with full readability — no z-index regression.

- [ ] **Step 7: Commit**

```bash
git add src/app/\(home\)/_ui/HeroBackdrop.tsx src/app/\(home\)/_ui/HeroBackdrop.module.css src/app/\(home\)/_ui/Hero.tsx src/app/\(home\)/_ui/Hero.module.css
git commit -m "feat(hero): extract drifting gradient into HeroBackdrop component"
```

---

## Task 7: Hero pointer parallax

Pointer-driven parallax on the heading (max ±14px X, ±10px Y), pill and subtitle at half-strength (~7px). Parallax lerps in over ~200ms after the entrance fade-up so it doesn't fight the initial animation. Reduced motion and touch devices: parallax is 0.

**Files:**
- Modify: `src/platform/lib/motion.ts`
- Modify: `src/app/(home)/_ui/Hero.tsx`

- [ ] **Step 1: Add hero parallax constants to motion lib**

Replace `src/platform/lib/motion.ts`:

```ts
import type { Variants } from "framer-motion";

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

export const scaleUp: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

export const HERO_PARALLAX = {
  primary: { maxX: 14, maxY: 10 },
  secondary: { maxX: 7, maxY: 5 },
  spring: { stiffness: 80, damping: 20, mass: 0.8 },
  enableDelayMs: 600,
} as const;
```

- [ ] **Step 2: Replace `Hero.tsx` with pointer-parallax-aware version**

```tsx
'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/platform/components/Button';
import { Text } from '@/platform/components/Text';
import { Pill } from '@/platform/components/Pill';
import {
  HERO_PARALLAX,
  fadeUp,
  staggerContainer,
} from '@/platform/lib/motion';
import { useReducedMotion } from '@/platform/lib/useReducedMotion';
import { HeroBackdrop } from './HeroBackdrop';
import styles from './Hero.module.css';

export function Hero() {
  const reduced = useReducedMotion();

  // Pointer position normalized to [-1, 1] in viewport space.
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  // Multiplier that lerps from 0 → 1 after the entrance completes.
  const enable = useMotionValue(0);

  const pxs = useSpring(px, HERO_PARALLAX.spring);
  const pys = useSpring(py, HERO_PARALLAX.spring);
  const enables = useSpring(enable, { stiffness: 100, damping: 25 });

  const primaryX = useTransform(
    [pxs, enables],
    ([p, e]: number[]) => p * HERO_PARALLAX.primary.maxX * e,
  );
  const primaryY = useTransform(
    [pys, enables],
    ([p, e]: number[]) => p * HERO_PARALLAX.primary.maxY * e,
  );
  const secondaryX = useTransform(
    [pxs, enables],
    ([p, e]: number[]) => p * HERO_PARALLAX.secondary.maxX * e,
  );
  const secondaryY = useTransform(
    [pys, enables],
    ([p, e]: number[]) => p * HERO_PARALLAX.secondary.maxY * e,
  );

  const [hasFinePointer, setHasFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setHasFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) {
      enable.set(0);
      px.set(0);
      py.set(0);
      return;
    }
    if (!hasFinePointer) {
      enable.set(0);
      return;
    }

    const enableTimer = window.setTimeout(() => {
      enable.set(1);
    }, HERO_PARALLAX.enableDelayMs);

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      px.set(nx);
      py.set(ny);
    };
    window.addEventListener('mousemove', onMove);

    return () => {
      window.clearTimeout(enableTimer);
      window.removeEventListener('mousemove', onMove);
    };
  }, [enable, hasFinePointer, px, py, reduced]);

  return (
    <section className={styles.section}>
      <HeroBackdrop />
      <motion.div
        className={styles.content}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
          <motion.div style={{ x: secondaryX, y: secondaryY }}>
            <Pill variant="dark">
              <Text variant="mono" color="inverse">
                DREAM BIG OR GO HOME
              </Text>
            </Pill>
          </motion.div>
        </motion.div>

        <motion.div variants={fadeUp} transition={{ duration: 0.6 }}>
          <motion.div style={{ x: primaryX, y: primaryY }}>
            <Text variant="display" className={styles.heading}>
              Hi, I&apos;m Kai.{'\n'}A software developer who crafts with intent.
            </Text>
          </motion.div>
        </motion.div>

        <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
          <motion.div style={{ x: secondaryX, y: secondaryY }}>
            <Text variant="bodyLarge" color="secondary" className={styles.subtitle}>
              I build digital products that merge thoughtful design with robust engineering
              — from concept to production.
            </Text>
          </motion.div>
        </motion.div>

        <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
          <motion.div style={{ x: secondaryX, y: secondaryY }}>
            <Button
              variant="primary"
              icon={<ArrowRight size={18} aria-hidden />}
              href="mailto:kxiang168@gmail.com"
            >
              Get in touch
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
```

- [ ] **Step 3: Typecheck and build**

Run: `npm run typecheck && npm run build`
Expected: both pass.

- [ ] **Step 4: Manual smoke**

Run: `npm run dev`
Open `http://localhost:3000`.
Expected:
- The entrance stagger fade-up plays unchanged on first paint.
- ~600ms after entrance, moving the cursor across the viewport produces a subtle pull on the heading (max ~14px X / ~10px Y from neutral); pill, subtitle, and CTA shift at half-strength, creating a depth feel.
- Spring-eased return to neutral when the cursor stops moving.
- With OS-level reduced motion enabled, parallax is 0 — heading and friends are static.
- On a touch device or via devtools touch emulation (`pointer: coarse`), parallax is 0 (no fine pointer means no parallax), gradient drift still runs.

- [ ] **Step 5: Commit**

```bash
git add src/platform/lib/motion.ts src/app/\(home\)/_ui/Hero.tsx
git commit -m "feat(hero): pointer parallax with depth scaling and reduced-motion fallback"
```

---

## Final pass — full smoke matrix before merge

Once Tasks 1–7 are complete, run the full smoke matrix from spec Section 3:

- [ ] **Step 1: Desktop Chrome — feel pass end to end**

Run: `npm run dev`
Test the hero parallax, gradient drift, magnetic cursor pull on CTA + bento tiles, color inversion over Pill / CTA / dark tile.

- [ ] **Step 2: Desktop Safari — same checks**

Confirm consistent behavior. Note that Safari's spring physics can feel marginally different — should still be acceptable.

- [ ] **Step 3: Reduced motion enabled (System Settings → Accessibility → Display → Reduce motion on macOS)**

Reload. Confirm: no parallax, no gradient drift, no cursor magnetism, instant cursor sizing. Cursor color inversion still works (color isn't motion).

- [ ] **Step 4: Mobile Safari (real device or devtools touch emulation with `pointer: coarse`)**

Confirm: cursor invisible (display: none); hero parallax disabled; gradient drifts; magnetic hooks no-op (no `data-magnetic` consumers fire); touch interactions on Pill / CTA / tiles still work normally.

- [ ] **Step 5: Slow 3G throttle (devtools)**

Reload home page. Confirm: hero entrance still feels right, no jank on first paint, no layout shift caused by HeroBackdrop.

- [ ] **Step 6: Lighthouse run**

Run Lighthouse on a production build. Performance score should stay within 5 points of the pre-change baseline. Save the score in commit notes if anything regressed.

- [ ] **Step 7: Production build sanity**

Run: `npm run build && npx serve out`
Open the served URL. Confirm: behavior matches dev mode under static export.

- [ ] **Step 8: Final clean commit (if any nits caught)**

If the smoke matrix surfaced anything (CSS nudge, timing tweak), fix and commit:

```bash
git add -A
git commit -m "chore(hero,cursor): smoke-pass nits"
```

- [ ] **Step 9: Push branch and open PR**

```bash
git push -u origin feat/wow-pass
gh pr create --title "feat: hero signature moment + magnetic cursor (feel pass)" --body "$(cat <<'EOF'
## Summary
- Custom magnetic cursor with disc + ring trail, hover scaling on primary CTAs and bento tiles, color inversion over dark interactive surfaces.
- Hero gains a drifting ambient gradient (HeroBackdrop) and pointer-driven parallax on heading / pill / subtitle / CTA.
- Single useReducedMotion master switch wires the fallback for every new behavior.

## Test plan
- [ ] Desktop Chrome: parallax + gradient drift + magnetic pull + inversion all behave.
- [ ] Desktop Safari: same.
- [ ] OS reduced motion: parallax → 0, gradient → static, cursor scale → instant, inversion still works.
- [ ] Mobile Safari: cursor hidden, parallax 0, gradient drifts, taps work.
- [ ] Slow 3G: no first-paint jank, no layout shift.
- [ ] Lighthouse: performance within 5 points of baseline.
- [ ] Static export sanity: \`npm run build && npx serve out\`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```
