# Resume Integration into DBOGH Website

## Context

The DBOGH personal website currently has a Hero, Bento Grid (skills overview), Philosophy, and CTA section — but no work experience, projects, education, or detailed background content. The navigation links (#about, #work, #contact) aren't wired up. The goal is to integrate all resume content into the website using a hybrid approach: curated previews on the homepage with dedicated detail pages for full content.

## Architecture: Hybrid Single Page + Detail Pages

### Homepage (Story Flow)

The homepage follows a narrative arc. New preview sections are inserted between the Bento Grid and Philosophy:

```
Hero
Bento Grid (existing)
Experience Preview (NEW)
Projects Preview (NEW)
About Preview (NEW)
Philosophy (existing)
CTA (existing)
Footer (existing)
```

### Navigation

Update nav links from anchor-based to page routes:
- "About" → `/about`
- "Work" → `/experience`  
- Add "Projects" → `/projects`
- "Contact" remains as `#contact` anchor to CTA section on homepage

### New Pages

- `/experience` — Full work history timeline
- `/projects` — All projects showcase
- `/about` — Education, achievements, skills detail, personal info

---

## Homepage Preview Sections

All preview sections use the Timeline Cards visual style — cards on light backgrounds with mono labels, consistent with the existing warm editorial aesthetic.

### Experience Preview

- **Section label**: `WHERE I'VE WORKED` (mono, uppercase, wide letter-spacing)
- **Layout**: 2 side-by-side cards (stacked on mobile)
  - **Ryt Bank** (dark card, `#1c1c1c` bg):
    - "2024 — Present"
    - "Frontend Engineer"
    - Tags: "Digital banking · Onboarding · CIAM"
  - **Didian** (light card, white bg, bordered):
    - "2020 — 2024"
    - "Full-stack Engineer"  
    - Tags: "Proptech · VR Tours · Sales Platform"
- **Link**: "View full journey →" → `/experience`

### Projects Preview

- **Section label**: `WHAT I'VE BUILT` (mono, uppercase, wide letter-spacing)
- **Layout**: 2 side-by-side cards (stacked on mobile)
  - **MyRumahBaru** card:
    - Name + one-line description: "AI-powered Proptech platform matching buyers to homes"
    - Tech pills: React, Node.js, OpenAI, Postgres
  - **Grace** card:
    - Name + one-line description: "AI spiritual companion with tailored prayers and reflections"
    - Tech pills: Flutter, Node.js, OpenAI, Postgres
- **Link**: "See all projects →" → `/projects`

### About Preview

- **Section label**: `ABOUT ME` (mono, uppercase, wide letter-spacing)
- **Layout**: 3 stat blocks in a row (stacked on mobile)
  - **5+** — Years Experience
  - **3.80** — CGPA (First Class)
  - **4** — Languages Spoken
- **Link**: "More about me →" → `/about`

---

## Detail Pages

### /experience — Full Work History

Vertical timeline with scroll-triggered fadeUp animations.

**Ryt Bank** — Frontend Engineer (Oct 2024 - Present, Kuala Lumpur)
- Engineered scalable digital banking experiences across mobile and web platforms using React, React Native, and UmiJS
- Spearheaded development for customer onboarding and CIAM modules
- Delivered high-performance onboarding flow enabling account opening in under 3 minutes
- Applied Clean Architecture principles with modular design and separation of concerns
- Optimized rendering efficiency across a wide range of devices
- Utilized AI-assisted, spec-driven development workflows
- Tags: React, React Native, UmiJS, Clean Architecture

**Didian Sdn Bhd** — Software Engineer, Full-stack (Sep 2020 - Sep 2024, Kuala Lumpur)
- Architected and maintained Proptech systems including API servers, web apps, and mobile apps
- Developed digital sales packages, VR room tours, and digital booking forms
- Integrated CTOS and banking systems for sales management and finance workflows
- Contributed to Agent-Cooperation Network (ACN) for nationwide sales collaboration
- Involved in Didian Now project enabling home purchases without down payments
- Tags: React Native, ReactJS, Node.js, Postgres, MongoDB, Docker

**Didian Sdn Bhd** — Software Engineer Intern (Oct 2019 - Dec 2019, Kuala Lumpur)
- Optimized SQL queries for internal sales and finance dashboards
- Built showroom appointment feature for agent mobile app
- Tags: SQL, Mobile Development

Visual treatment: Alternating dark/light cards with vertical timeline connector on desktop. Stacked cards on mobile.

### /projects — Project Showcase

2-column grid (1 column on mobile). Each card shows: name, live link, description, tech stack pills, key highlights.

**MyRumahBaru** (https://www.myrumahbaru.com/)
- AI Proptech platform with buyer chatbot matching users to homes based on property data
- Stack: React, Node.js, Postgres, OpenAI, Posthog, Datadog, GitHub Actions

**Grace** (https://apps.apple.com/my/app/grace-spiritual-companion/id6478172934)
- Mobile app using AI for tailored prayers, reflections, and spiritual tools
- Stack: Flutter, Node.js, Postgres, OpenAI, Posthog, GitHub Actions

**RentSmartProp** (https://rentsmartprop.com.my/)
- Tenant management system for landlords to track properties, tenants to process payments and maintenance
- Stack: ReactJS, React Native, Node.js, Firebase Realtime Database, Firestore

**Nutrilite Health Run** (App Store)
- Fitness app for setting challenge goals and tracking workouts
- Stack: Flutter, Laravel, MySQL

### /about — Background & Details

Organized into subsections:

**Education**
- Universiti Tunku Abdul Rahman (May 2017 - May 2020)
- BSc (Hons) Software Engineering
- CGPA: 3.8008 (First-Class Honours)
- Key coursework as pills: Data Structures, Cloud Computing, AI, Data Mining, etc.

**Achievements**
- President's List (4 trimesters)
- Dean's List (2 trimesters)
- UTAR FYP Poster Competition: First runner-up
- IOI Hackathon 2020: Top 10 Finalists

**Technical Skills** (organized by category, pills/tags for each)
- Core: TypeScript, JavaScript, Dart, React, React Native, Flutter, Next.js, UmiJS, Node.js, GraphQL, PostgreSQL, MySQL, MongoDB
- DevOps: GitHub Actions, CircleCI, AWS, Alibaba Cloud, Firebase, Supabase, Docker, Nginx, Jest, Datadog, Sentry, Posthog
- Additional: OpenAI API, Pandas, NumPy, TensorFlow, GitHub Copilot, Claude Code, Cursor

**Personal**
- Languages: Chinese, English, Malay, Hokkien
- Interests: Tech enthusiast, Badminton

---

## Technical Implementation

### File Structure

```
src/
├── app/
│   ├── (home)/
│   │   ├── _data/content.ts          # Expand with experience/project preview data
│   │   ├── _ui/
│   │   │   ├── ExperiencePreview.tsx  # NEW
│   │   │   ├── ExperiencePreview.module.css
│   │   │   ├── ProjectsPreview.tsx    # NEW
│   │   │   ├── ProjectsPreview.module.css
│   │   │   ├── AboutPreview.tsx       # NEW
│   │   │   ├── AboutPreview.module.css
│   │   │   └── (existing files unchanged)
│   │   └── page.tsx                   # Add new preview sections
│   ├── experience/
│   │   ├── _data/experience.ts        # Full experience data
│   │   ├── _ui/
│   │   │   ├── ExperienceTimeline.tsx
│   │   │   └── ExperienceTimeline.module.css
│   │   └── page.tsx
│   ├── projects/
│   │   ├── _data/projects.ts          # Full projects data
│   │   ├── _ui/
│   │   │   ├── ProjectGrid.tsx
│   │   │   └── ProjectGrid.module.css
│   │   └── page.tsx
│   └── about/
│       ├── _data/about.ts             # Education, achievements, skills data
│       ├── _ui/
│       │   ├── Education.tsx
│       │   ├── Education.module.css
│       │   ├── Achievements.tsx
│       │   ├── Achievements.module.css
│       │   ├── SkillsDetail.tsx
│       │   ├── SkillsDetail.module.css
│       │   ├── Personal.tsx
│       │   └── Personal.module.css
│       └── page.tsx
└── shared/
    └── Navigation.tsx                 # Update nav links
```

### Reuse Existing

- **Components**: `Button`, `Text`, `Pill`, `Container`, `Divider`, `Icon`
- **Motion presets**: `fadeUp`, `fadeIn`, `scaleUp`, `staggerContainer` from `src/platform/lib/motion.ts`
- **Design tokens**: All from `src/platform/tokens/` (colors, typography, spacing, radii, shadows)
- **Patterns**: CSS Modules, responsive breakpoints (768px, 1024px), `whileInView` scroll animations

### Styling Approach

- Each new component gets a `.module.css` file
- Use existing CSS variables (`--color-*`, `--font-*`, `--space-*`, `--radius-*`)
- Dark cards: `--color-surface-dark` bg, `--color-text-inverse` text
- Light cards: white bg, `--color-border` border
- Stat blocks: `--color-surface-warm` bg
- Tech pills: Reuse existing `Pill` component
- Links: styled as text links with arrow, matching existing CTA patterns

### Responsive Behavior

All new components must be mobile-first and responsive at the existing breakpoints (768px, 1024px).

**Homepage Preview Sections:**
- Experience cards: side-by-side on desktop (768px+), stacked vertically on mobile
- Project cards: side-by-side on desktop (768px+), stacked vertically on mobile
- Stat blocks: 3 across on desktop (768px+), 3 in a single column on mobile
- Section padding scales with `--section-padding-*` tokens

**Detail Pages:**
- /experience timeline: vertical timeline with connector line on desktop; stacked cards without connector on mobile
- /projects grid: 2 columns on desktop (768px+), 1 column on mobile
- /about sections: full-width stacked on mobile, with skills pills wrapping naturally
- All cards: reduce padding on mobile, font sizes scale down

**Navigation:**
- New page links must work in both desktop nav and mobile drawer
- Active page indicator on current route

**General:**
- All text must be readable without horizontal scroll on 375px viewport
- Cards must not overflow on small screens
- Touch targets (links, buttons) minimum 44px on mobile
- Tech pills wrap naturally (flex-wrap) on narrow screens

### CTA Update

- Wire "View resume" button in CTA section to `/about` page

---

## Verification

1. Run `npm run dev` and check homepage — all 3 new preview sections render correctly between Bento Grid and Philosophy
2. Navigation links work: clicking "About", "Work", "Projects" navigates to correct pages
3. Detail pages (/experience, /projects, /about) render full content
4. "View full journey →", "See all projects →", "More about me →" links work from homepage
5. Responsive: test at mobile (375px), tablet (768px), desktop (1024px+)
6. Scroll animations fire correctly on all new sections
7. External links on projects page open in new tab
8. Back navigation from detail pages works correctly
