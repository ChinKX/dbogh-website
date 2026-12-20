# DBOGH — Dream Big or Go Home

Personal website for a software developer who crafts with intent.

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI | [React 19](https://react.dev/) |
| Animations | [Framer Motion 12](https://motion.dev/) |
| Styling | CSS Modules + CSS Custom Properties |
| Icons | [Lucide React](https://lucide.dev/) |
| Language | TypeScript 5 |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build

# Preview production build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout, font, page column, duck panel
│   ├── globals.css               # Token imports + base reset
│   └── (home)/                   # Home route group (URL: /)
│       ├── page.tsx              # Composes all sections
│       ├── _ui/                  # Page-specific components
│       ├── _data/                # Content & constants
│       └── _hooks/               # Page-specific hooks
│
├── shared/                       # Cross-page components
│   ├── Navigation.tsx
│   └── Footer.tsx
│
└── platform/                     # Reusable infrastructure
    ├── tokens/                   # Design system (CSS custom properties)
    │   ├── colors.css
    │   ├── typography.css
    │   ├── spacing.css
    │   ├── shadows.css
    │   └── radii.css
    ├── components/               # Primitive UI components
    │   ├── Button.tsx
    │   ├── Text.tsx
    │   ├── Pill.tsx
    │   ├── Divider.tsx
    │   └── Icon.tsx
    └── lib/
        └── motion.ts             # Shared Framer Motion variants
```

### Architecture

```
app/ → shared/ → platform/
```

| Layer | Responsibility | Imports |
|-------|---------------|---------|
| `platform/` | Design tokens, primitives, shared utils | Nothing external |
| `shared/` | Cross-page UI (nav, footer) | `platform/` only |
| `app/(home)/_ui/` | Page sections (Hero, BentoGrid, etc.) | `shared/` + `platform/` |
| `app/` | Routing, page composition | Everything above |

## Design System

"Light and minimal": a single centered 660px column, one monospace font, hairline dividers and a few retro pixel touches.

### Tokens (`src/platform/tokens/colors.css`)

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#fafaf8` | Page background |
| `--ink` | `#141414` | Primary text, borders, button shadows |
| `--mute` | `#77756f` | Secondary text |
| `--line` | `#e7e6e1` | Hairline dividers |
| `--card` / `--cardline` | `#f2f1ec` / `#e2e0d9` | Work cards, chip borders |
| `--accent` | `#ff7a59` | Soft coral: focus ring, "current" dots, primary button shadow |

### Typography

IBM Plex Mono (400/500/600) everywhere. 14.5px body (13.5px under 520px), line-height 1.55. Headings are body size or 17px at weight 600.

### Shared primitives

`src/shared/ui.module.css` holds the page column, section headings, list rows, timeline, chips, retro buttons, links and work cards used by every page. `src/shared/Reveal.tsx` is the fade-up-on-scroll wrapper (reduced motion respected via `MotionConfig`).

### Itty & rubber duck mode

`src/shared/duck/` contains Itty, the 16×16 pixel duck mascot on the home page, and the rubber duck debugging panel (opens with **D**, the home page button or the footer link; answers stay in `localStorage`).

## Deployment

The site is built as a static export (`output: "export"` in `next.config.ts`) and deployed to **GitHub Pages** via `.github/workflows/deploy.yml`. The custom domain `dbogh.com` is pinned via `public/CNAME`.

### How it works

- Pushes to `main` (touching `src/`, `public/`, config, or the workflow itself) trigger the deploy workflow.
- `actions/configure-pages` provides `base_path`, which is passed as `NEXT_PUBLIC_BASE_PATH` and consumed by `next.config.ts` for `basePath` / `assetPrefix`.
- `next build` produces a static site in `out/`, which is uploaded as a Pages artifact and deployed.

### Local production preview

Static export does not run via `next start`. To preview the built output:

```bash
npm run build
npx serve out  # or any static file server
```

### Manual deploy from local

Not needed — pushes to `main` redeploy automatically. The workflow can also be triggered via `workflow_dispatch` from the Actions tab.

## License

Private project.
