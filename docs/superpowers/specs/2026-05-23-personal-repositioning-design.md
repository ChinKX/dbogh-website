# Personal Site Repositioning — Phase 1 Design

**Date:** 23 May 2026
**Status:** Spec — awaiting review
**Scope:** Phase 1 only. Phases 2 (writing) and 3 (notes, project deep-dives) are out of scope.

## Background

The current site (dbogh.com) reads as a freelance/collab pitch:

- Hero CTA = "Get in touch" (mailto).
- BentoGrid presents four capability tiles addressed to a buyer.
- Final section reads "Got an idea? Let's make it real."

The user wants to reposition the site as a personal/peer-first site that shares profile, expertise, experience, and knowledge — while keeping a tasteful hiring/collab signal.

## Decisions

| Decision | Choice |
|---|---|
| Primary audience | Peers & community first; hiring second |
| Knowledge surfaces (eventual) | Writing (essays), notes/TILs, project deep-dives, curated lists |
| Hiring signal prominence | Balanced — one tasteful section, no hero CTA |
| Existing content inventory | None — starting from zero |
| Phasing approach | Approach C — reframe + ship one filled surface |

**Phasing rationale:** Empty content surfaces look dead. Phase 1 ships everything that can be filled in an evening (copy reframing + `/now` + `/stack`). Writing and notes surfaces are deferred to phase 2/3 — they require content to exist before they earn a route.

## Phase 1 Scope (this spec)

1. Information Architecture changes (nav, routes, footer)
2. Homepage section reorder + copy reframe
3. `/now` page (new)
4. `/stack` page (new)

Phase 1 ships no new content beyond these surfaces. Existing `/about`, `/projects`, `/experience` pages remain functionally unchanged in phase 1 (copy may receive light edits where it duplicates the freelance framing).

## 1. Information Architecture

### Nav (top, desktop + mobile drawer)

```
/                home
/now             what I'm building / reading / learning now
/projects        existing
/about           existing
```

### Footer links

The current `Footer.tsx` renders only copyright + social icons (Email, X, LinkedIn, Reddit). Phase 1 adds a **links column** above the existing row:

- `/stack` — curated tools, reading, dev setup
- `/experience` — full work history (demoted from top nav)
- Existing social icon row remains unchanged: Email, X, LinkedIn, Reddit.

### Removed from top nav

- `/experience` → footer. Reason: on a peer-first site, experience reads as resume; `/about` + `/projects` already cover hiring-evaluation needs.

### Reserved but not yet linked

- `/writing` — route exists in the codebase plan but is NOT added to nav until phase 2 ships with ≥3 essays.

## 2. Homepage section order

### Before

```
Hero → BentoGrid → ExperiencePreview → ProjectsPreview → AboutPreview → Philosophy → CTA
```

### After

```
Hero (reframed copy + new CTA target)
Philosophy (promoted)
BentoGrid (reframed labels + copy)
ProjectsPreview (unchanged)
NowSnapshot (NEW)
ExperiencePreview (lightened — one-line-per-role timeline)
AboutPreview (unchanged)
Currently (NEW — replaces CTA)
```

### Section-by-section changes

**Hero**

- Heading: `Hi, I'm Kai. I build software thoughtfully — and write about how.`
- Subtitle: `Engineer based in KL. Currently building digital banking at Ryt Bank. I share what I learn here, mostly about software craft, product thinking, and the small decisions that compound.`
- CTA: `Read what I'm working on →` linking to `/now` (replaces mailto CTA).

**Philosophy (promoted to position 2)**

- Component unchanged structurally. Sets identity early instead of being a footer thought.

**BentoGrid (reframed)**

- Visual structure unchanged: 4 tiles, same dark/light/light/dark pattern.
- Tile labels change from service categories to belief themes:
  - `FRONTEND & UI/UX` → `ON CRAFT`
  - `BACKEND & INFRA` → `ON SYSTEMS`
  - `CREATIVE PROBLEM SOLVER` → `ON PROBLEM-SOLVING`
  - `PRODUCT MINDED` → `ON SHIPPING`
- Tile headings + descriptions rewritten from second-person buyer-pitch to first-person stance. Exact copy in `src/app/(home)/_data/content.ts`.

**ProjectsPreview** — unchanged.

**NowSnapshot (NEW)**

- New homepage component.
- Renders a 3-line subset of `/now` data: "Working on" + "Reading" (top item only).
- "Read more →" link to `/now`.

**ExperiencePreview (lightened)**

- Currently renders 2 full role cards with logos, taglines, periods.
- After: one-line-per-role timeline (Company · Title · Period). Logo retained.
- "View full journey →" link to `/experience`.

**AboutPreview** — unchanged.

**Currently (NEW — replaces existing CTA section)**

- Replaces `CTA.tsx` entirely.
- Label: `CURRENTLY`
- Heading: `In KL, building at Ryt Bank.` (one line, calmer than current `Got an idea?`)
- Body: `Always up for a good conversation about software, product, or where the two meet.`
- "Open to:" line: `interesting full-time roles · advisory · the occasional side project.`
- Contact: email (primary) as an inline link. Secondary inline links for the existing socials (X, LinkedIn). No "Say hello" button, no "View resume" button.

## 3. `/now` page

### Purpose

Demonstrate the site is alive. Highest-leverage peer-trust signal.

### Page contents

Sections, each 1–3 lines:

1. **Working on** — current professional focus, one paragraph.
2. **Reading** — 1–3 books / long-form pieces.
3. **Learning** — one skill/topic being sharpened.
4. **Listening / watching** — optional, one podcast and one talk; omit if filler.
5. **Off the keyboard** — 1–2 hobbies / non-work pursuits, two lines.

Page header includes `Last updated: DD MMM YYYY` derived from the data file's `lastUpdated` field.

### Cadence

Monthly target. The page is a liability if >3 months stale — `Last updated` makes drift visible.

### Data source

New file: `src/data/now.ts`. Single typed object with `lastUpdated: string` and the five sections. NowSnapshot homepage component imports from the same file.

## 4. `/stack` page

### Purpose

Curated taste signal. Cheap to maintain, high peer-recognition value.

### Page contents

1. **Daily drivers** — editor, terminal, languages, frameworks, DB, infra. Two columns.
2. **Tools I keep coming back to** — 4–8 tools with a one-line "why" each.
3. **Reading shelf** — grouped under Software / Product · Craft / Off-topic. Bullet list of books.
4. **On trial** — 1–2 lines on what's being trialled but not committed to. (Named distinctly from the homepage `Currently` section to avoid label collision.)
5. **Hardware** (optional) — keyboard, monitor, etc. Skip section entirely if user has no opinions to share.

Page header includes `Last updated: Qx YYYY`.

### Cadence

Quarterly. Slower-moving content than `/now`.

### Data source

New file: `src/data/stack.ts`. Typed by section.

## Architecture & file structure

Follows existing conventions in `README.md` (`app/ → shared/ → platform/`).

### New files

```
src/app/now/
  page.tsx
  page.module.css
  _ui/
    NowSection.tsx
    NowSection.module.css

src/app/stack/
  page.tsx
  page.module.css
  _ui/
    StackSection.tsx
    StackSection.module.css

src/app/(home)/_ui/
  NowSnapshot.tsx
  NowSnapshot.module.css
  Currently.tsx
  Currently.module.css

src/data/
  now.ts
  stack.ts
```

### Modified files

```
src/app/(home)/page.tsx                              # reorder sections, swap CTA→Currently, add NowSnapshot
src/app/(home)/_ui/Hero.tsx                          # new heading, subtitle, CTA target
src/app/(home)/_data/content.ts                      # rewritten tile labels + copy
src/app/(home)/_ui/ExperiencePreview.tsx + .module.css   # lighter one-line timeline
src/app/(home)/_ui/index.ts                          # remove CTA export, add Currently + NowSnapshot
src/shared/Navigation.tsx                            # remove Experience from navLinks; add /now
src/shared/Footer.tsx + Footer.module.css            # add new links column above existing socials row
```

### Deleted files

```
src/app/(home)/_ui/CTA.tsx
src/app/(home)/_ui/CTA.module.css
```

## Out of scope (deferred to later phases)

| Item | Phase |
|---|---|
| `/writing` route + essay index + post pages | Phase 2 — only after ≥3 essays drafted |
| `/notes` stream (TILs) | Phase 3 |
| Per-project deep-dive pages | Phase 3 |
| RSS feed | Phase 2 (ships with `/writing`) |
| Newsletter/subscription | Out of scope indefinitely |
| Search | Out of scope indefinitely |

## Success criteria

Phase 1 is complete when:

1. Homepage no longer contains the phrases "Get in touch" (as hero CTA), "Got an idea? Let's make it real.", or "Say hello / View resume" (as primary CTA buttons).
2. `/now` and `/stack` routes return 200 and render real content (not "coming soon").
3. Top nav contains exactly: home, Now, Projects, About. Experience is in the footer.
4. The homepage `NowSnapshot` section reads from the same `src/data/now.ts` as the `/now` page (single source of truth).
5. The site builds and deploys via the existing GitHub Pages workflow with no changes to `next.config.ts`.
6. No new runtime dependencies are added — only existing libraries (Next.js, Framer Motion, lucide-react, CSS Modules).

## Content to draft during implementation

Final copy is not part of this spec. The implementation plan will treat the following as content tasks the user must provide or approve before merge:

- Hero heading + subtitle (direction set in §2; exact wording pending).
- BentoGrid tile headings + descriptions for all 4 tiles under new `ON CRAFT / ON SYSTEMS / ON PROBLEM-SOLVING / ON SHIPPING` labels.
- `Currently` section body + the "Open to:" line.
- Initial `/now` data: working on / reading / learning / off-the-keyboard entries.
- Initial `/stack` data: daily drivers / tools / reading shelf / on trial / hardware (optional).

## Initial content seeds (user-provided)

Captured during spec review on 23 May 2026 — to be slotted into `/now` and `/stack` during implementation:

**Reading**
- *Learn You a Haskell for Great Good!* — https://learnyouahaskell.github.io/introduction.html  *(fits `/stack` reading shelf → Software, or `/now` Learning)*
- *Refactoring · Code Smells* — https://refactoring.guru/refactoring/smells  *(fits `/stack` reading shelf → Software)*
- *Taste* — Sean Goedecke — https://www.seangoedecke.com/taste/  *(fits `/now` Reading or `/stack` reading shelf → Product · craft)*

**Listening**
- *Lenny's Podcast* — https://www.youtube.com/@LennysPodcast  *(fits `/now` Listening or `/stack` reading shelf → Product · craft)*

Final slot allocation (which item goes on `/now` vs `/stack`) is a content decision during implementation, not a spec decision.

## Open questions for review

None.

## Non-goals

- Visual redesign. The Lovable warm-cream design system, typography, and motion library are unchanged.
- Performance work. No bundle-size or rendering changes are part of this scope.
- Resume / `/about` page restructure. Light copy edits only if existing phrasing duplicates the freelance framing being removed elsewhere.
