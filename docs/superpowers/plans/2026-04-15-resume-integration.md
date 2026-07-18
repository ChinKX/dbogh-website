# Resume Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate all resume content (experience, projects, education, achievements, skills) into the DBOGH personal website using a hybrid approach — curated previews on the homepage with dedicated detail pages.

**Architecture:** Homepage gets 3 new preview sections (Experience, Projects, About) inserted between BentoGrid and Philosophy. Each preview links to a detail page (/experience, /projects, /about). Navigation switches from anchor links to page routes. Navigation and Footer move from the homepage into the root layout so all pages share them.

**Tech Stack:** Next.js 16 (App Router), React 19, Framer Motion, CSS Modules, existing design tokens

---

## File Structure

### New files
```
src/
├── data/
│   ├── experience.ts          # All experience data (shared by preview + detail page)
│   ├── projects.ts            # All projects data (shared by preview + detail page)
│   └── about.ts               # Education, achievements, skills, personal data
├── app/
│   ├── (home)/_ui/
│   │   ├── ExperiencePreview.tsx + .module.css
│   │   ├── ProjectsPreview.tsx + .module.css
│   │   └── AboutPreview.tsx + .module.css
│   ├── experience/
│   │   ├── _ui/ExperienceTimeline.tsx + .module.css
│   │   └── page.tsx
│   ├── projects/
│   │   ├── _ui/ProjectGrid.tsx + .module.css
│   │   └── page.tsx
│   └── about/
│       ├── _ui/
│       │   ├── Education.tsx + .module.css
│       │   ├── Achievements.tsx + .module.css
│       │   ├── SkillsDetail.tsx + .module.css
│       │   └── Personal.tsx + .module.css
│       └── page.tsx
```

### Modified files
```
src/app/layout.tsx              # Add Navigation + Footer (shared across all pages)
src/app/(home)/page.tsx         # Remove Nav/Footer, add 3 preview sections
src/app/(home)/_ui/index.ts     # Export new preview components
src/app/(home)/_ui/CTA.tsx      # Wire "View resume" href to /about
src/shared/Navigation.tsx       # Update navLinks to page routes
```

---

## Task 1: Move Navigation + Footer to Root Layout

Currently Navigation and Footer are rendered inside `src/app/(home)/page.tsx`. Detail pages at `/experience`, `/projects`, `/about` need them too. Move them into the root layout so all routes share them.

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/(home)/page.tsx`

- [ ] **Step 1: Update root layout to include Navigation + Footer**

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { Navigation } from "@/shared/Navigation";
import { Footer } from "@/shared/Footer";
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
  title: "DBOGH — Dream Big or Go Home",
  description:
    "Software developer who crafts with intent. Pixel-perfect interfaces, scalable backends, creative problem solving.",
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
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Remove Navigation + Footer from homepage**

```tsx
// src/app/(home)/page.tsx
import { Hero, BentoGrid, Philosophy, CTA } from "./_ui";
import { Divider } from "@/platform/components/Divider";

export default function Home() {
  return (
    <main>
      <Hero />
      <Divider />
      <BentoGrid />
      <Philosophy />
      <CTA />
    </main>
  );
}
```

- [ ] **Step 3: Verify the homepage renders identically**

Run: `npm run dev`
Open: `http://localhost:3000`
Expected: Homepage looks exactly the same — Navigation at top, Footer at bottom, all sections intact.

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/\(home\)/page.tsx
git commit -m "refactor: move Navigation and Footer to root layout for shared usage"
```

---

## Task 2: Create Shared Data Files

Single source of truth for all resume data. Homepage previews and detail pages both import from these.

**Files:**
- Create: `src/data/experience.ts`
- Create: `src/data/projects.ts`
- Create: `src/data/about.ts`

- [ ] **Step 1: Create experience data**

```ts
// src/data/experience.ts

export interface ExperienceRole {
  company: string;
  title: string;
  period: string;
  location: string;
  bullets: string[];
  tags: string[];
  variant: 'dark' | 'light';
}

export const experiences: ExperienceRole[] = [
  {
    company: 'Ryt Bank',
    title: 'Frontend Engineer',
    period: '2024 — Present',
    location: 'Kuala Lumpur, Malaysia',
    bullets: [
      'Engineered scalable digital banking experiences across mobile and web platforms using React, React Native, and UmiJS.',
      'Spearheaded development for customer onboarding and CIAM (Customer Identity & Access Management) modules.',
      'Delivered a high-performance onboarding flow enabling users to open bank accounts in under 3 minutes while supporting high concurrent traffic.',
      'Applied Clean Architecture principles, including modular design and separation of concerns, to maintain a high-quality codebase.',
      'Optimized rendering efficiency to ensure smooth user interactions across a wide range of devices.',
      'Utilized AI-assisted, spec-driven development workflows to enhance engineering productivity and delivery speed.',
    ],
    tags: ['React', 'React Native', 'UmiJS', 'Clean Architecture'],
    variant: 'dark',
  },
  {
    company: 'Didian Sdn Bhd',
    title: 'Software Engineer (Full-stack)',
    period: '2020 — 2024',
    location: 'Kuala Lumpur, Malaysia',
    bullets: [
      'Architected and maintained Proptech systems including API servers, web applications, and mobile apps using React Native, ReactJS, Node.js, Postgres, MongoDB, and Docker.',
      'Developed digital sales packages, VR room tours, and digital booking forms to boost agent sales.',
      'Integrated CTOS and banking systems to digitalize sales management and finance department workflows.',
      'Contributed to the Agent-Cooperation Network (ACN) to facilitate nationwide sales collaboration.',
      'Involved in the Didian Now project, enabling home purchases without down payments.',
    ],
    tags: ['React Native', 'ReactJS', 'Node.js', 'Postgres', 'MongoDB', 'Docker'],
    variant: 'light',
  },
  {
    company: 'Didian Sdn Bhd',
    title: 'Software Engineer Intern',
    period: 'Oct — Dec 2019',
    location: 'Kuala Lumpur, Malaysia',
    bullets: [
      'Optimized SQL queries to improve the performance of internal sales and finance dashboards.',
      'Built a showroom appointment feature for agents to manage customer schedules via mobile app.',
    ],
    tags: ['SQL', 'Mobile Development'],
    variant: 'light',
  },
];

// Homepage preview — first two roles only
export const experiencePreview = experiences.slice(0, 2);

// Homepage preview tagline per company
export const experienceTaglines: Record<string, string> = {
  'Ryt Bank': 'Digital banking · Onboarding · CIAM',
  'Didian Sdn Bhd': 'Proptech · VR Tours · Sales Platform',
};
```

- [ ] **Step 2: Create projects data**

```ts
// src/data/projects.ts

export interface Project {
  name: string;
  url: string;
  description: string;
  stack: string[];
  highlights: string[];
  featured: boolean;
}

export const projects: Project[] = [
  {
    name: 'MyRumahBaru',
    url: 'https://www.myrumahbaru.com/',
    description: 'AI-powered Proptech platform matching buyers to homes based on property data.',
    stack: ['React', 'Node.js', 'Postgres', 'OpenAI', 'Posthog', 'Datadog', 'GitHub Actions'],
    highlights: [
      'Built a buyer chatbot using OpenAI that matches users to homes.',
      'Full-stack platform with analytics and CI/CD pipeline.',
    ],
    featured: true,
  },
  {
    name: 'Grace',
    url: 'https://apps.apple.com/my/app/grace-spiritual-companion/id6478172934',
    description: 'AI spiritual companion with tailored prayers, reflections, and spiritual tools.',
    stack: ['Flutter', 'Node.js', 'Postgres', 'OpenAI', 'Posthog', 'GitHub Actions'],
    highlights: [
      'Mobile app utilizing AI for personalized spiritual experiences.',
      'Published on the App Store.',
    ],
    featured: true,
  },
  {
    name: 'RentSmartProp',
    url: 'https://rentsmartprop.com.my/',
    description: 'Tenant management system for landlords to track properties and for tenants to process payments and maintenance.',
    stack: ['ReactJS', 'React Native', 'Node.js', 'Firebase Realtime Database', 'Firestore'],
    highlights: [
      'Cross-platform web and mobile application.',
      'Real-time data sync with Firebase.',
    ],
    featured: false,
  },
  {
    name: 'Nutrilite Health Run',
    url: 'https://apps.apple.com/us/app/nutrilite-health-run/id1634171580',
    description: 'Fitness application for setting challenge goals and tracking workouts.',
    stack: ['Flutter', 'Laravel', 'MySQL'],
    highlights: [
      'Challenge-based fitness tracking.',
      'Published on the App Store.',
    ],
    featured: false,
  },
];

// Homepage preview — featured projects only
export const projectsPreview = projects.filter((p) => p.featured);
```

- [ ] **Step 3: Create about data**

```ts
// src/data/about.ts

export const education = {
  university: 'Universiti Tunku Abdul Rahman',
  location: 'Sungai Long, Kajang, Selangor',
  period: 'May 2017 — May 2020',
  degree: 'Bachelor of Science (Hons) Software Engineering',
  cgpa: '3.8008',
  honours: 'First-Class Honours',
  coursework: [
    'Data Structures & Algorithms',
    'Mobile & Web Development',
    'Cloud Computing',
    'Advanced Database',
    'Artificial Intelligence',
    'Data Mining',
    'Software Construction',
    'Server Configuration',
  ],
};

export const achievements = [
  { title: "President's List", detail: '4 trimesters (Jan 2018, May 2018, Jan 2019, May 2019)' },
  { title: "Dean's List", detail: '2 trimesters (May 2017, Oct 2018)' },
  { title: 'UTAR FYP Poster Competition', detail: 'First runner-up (Tenant Management Mobile App)' },
  { title: 'IOI Hackathon 2020', detail: 'Top 10 Finalists (Hi Tech Tenancy)' },
];

export const technicalSkills = {
  core: {
    label: 'Core Tech Stack',
    categories: [
      { name: 'Languages', skills: ['TypeScript', 'JavaScript (ES6+)', 'Dart'] },
      { name: 'Frontend', skills: ['React', 'React Native', 'Flutter', 'Next.js', 'UmiJS'] },
      { name: 'Backend & API', skills: ['Node.js', 'GraphQL'] },
      { name: 'Databases', skills: ['PostgreSQL', 'MySQL', 'MongoDB'] },
    ],
  },
  devops: {
    label: 'Engineering & DevOps',
    categories: [
      { name: 'CI/CD & Versioning', skills: ['GitHub Actions', 'CircleCI', 'Git', 'AppVeyor'] },
      { name: 'Cloud & Infra', skills: ['AWS', 'Alibaba Cloud', 'Firebase', 'Supabase', 'Docker', 'Nginx', 'PM2'] },
      { name: 'Testing & Quality', skills: ['Jest', 'Mockito', 'Unit/Integration Testing', 'TDD'] },
      { name: 'Monitoring', skills: ['Datadog', 'Sentry', 'Posthog', 'Segment', 'Mixpanel', 'Fullstory', 'Amplitude'] },
    ],
  },
  additional: {
    label: 'Additional',
    categories: [
      { name: 'AI & ML', skills: ['OpenAI API', 'Pandas', 'NumPy', 'Scikit-Learn', 'TensorFlow', 'Keras'] },
      { name: 'Dev Tools', skills: ['GitHub Copilot', 'Claude Code', 'Cursor', 'VS Code', 'Vim', 'Linux'] },
    ],
  },
};

export const personal = {
  languages: ['Chinese', 'English', 'Malay', 'Hokkien'],
  interests: ['Tech enthusiast', 'Badminton'],
};

// Homepage preview stats
export const aboutStats = [
  { value: '5+', label: 'Years Experience' },
  { value: '3.80', label: 'CGPA (First Class)' },
  { value: '4', label: 'Languages Spoken' },
];
```

- [ ] **Step 4: Commit**

```bash
git add src/data/
git commit -m "feat: add shared resume data files (experience, projects, about)"
```

---

## Task 3: Build Homepage Preview Components

Three new components for the homepage: ExperiencePreview, ProjectsPreview, AboutPreview. All follow the same pattern — mono label, cards, "View more" link. All use Framer Motion scroll animations matching existing section patterns.

**Files:**
- Create: `src/app/(home)/_ui/ExperiencePreview.tsx`
- Create: `src/app/(home)/_ui/ExperiencePreview.module.css`
- Create: `src/app/(home)/_ui/ProjectsPreview.tsx`
- Create: `src/app/(home)/_ui/ProjectsPreview.module.css`
- Create: `src/app/(home)/_ui/AboutPreview.tsx`
- Create: `src/app/(home)/_ui/AboutPreview.module.css`
- Modify: `src/app/(home)/_ui/index.ts`

- [ ] **Step 1: Create ExperiencePreview component**

```tsx
// src/app/(home)/_ui/ExperiencePreview.tsx
'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Text } from '@/platform/components/Text';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { experiencePreview, experienceTaglines } from '@/data/experience';
import styles from './ExperiencePreview.module.css';

export function ExperiencePreview() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">
          WHERE I&apos;VE WORKED
        </Text>
      </motion.div>

      <motion.div
        className={styles.cards}
        variants={staggerContainer}
      >
        {experiencePreview.map((role) => (
          <motion.div
            key={role.company}
            className={`${styles.card} ${styles[role.variant]}`}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <span className={styles.period}>{role.period}</span>
            <h3 className={styles.company}>{role.company}</h3>
            <span className={styles.title}>{role.title}</span>
            <span className={styles.tagline}>
              {experienceTaglines[role.company]}
            </span>
          </motion.div>
        ))}
      </motion.div>

      <motion.a
        href="/experience"
        className={styles.link}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        View full journey <ArrowRight size={16} />
      </motion.a>
    </motion.section>
  );
}
```

- [ ] **Step 2: Create ExperiencePreview styles**

```css
/* src/app/(home)/_ui/ExperiencePreview.module.css */
.section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
  padding: var(--section-padding-y) var(--section-padding-x);
  text-align: center;
}

.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--tile-gap);
  width: 100%;
  max-width: var(--content-max-width);
}

@media (min-width: 768px) {
  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
  text-align: left;
}

.dark {
  background-color: var(--color-dark);
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-inset-dark);
}

.light {
  background-color: #fff;
  border: 1px solid var(--color-border);
}

.period {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.dark .period {
  color: var(--color-text-inverse-muted);
}

.company {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.title {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.dark .title {
  color: var(--color-text-inverse-muted);
}

.tagline {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin-top: var(--space-2);
}

.dark .tagline {
  color: var(--color-text-inverse-muted);
}

.link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: color 0.2s;
}

.link:hover {
  color: var(--color-text-primary);
}
```

- [ ] **Step 3: Create ProjectsPreview component**

```tsx
// src/app/(home)/_ui/ProjectsPreview.tsx
'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Text } from '@/platform/components/Text';
import { Pill } from '@/platform/components/Pill';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { projectsPreview } from '@/data/projects';
import styles from './ProjectsPreview.module.css';

export function ProjectsPreview() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">
          WHAT I&apos;VE BUILT
        </Text>
      </motion.div>

      <motion.div
        className={styles.cards}
        variants={staggerContainer}
      >
        {projectsPreview.map((project) => (
          <motion.div
            key={project.name}
            className={styles.card}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <h3 className={styles.name}>{project.name}</h3>
            <p className={styles.description}>{project.description}</p>
            <div className={styles.pills}>
              {project.stack.slice(0, 4).map((tech) => (
                <Pill key={tech}>{tech}</Pill>
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.a
        href="/projects"
        className={styles.link}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        See all projects <ArrowRight size={16} />
      </motion.a>
    </motion.section>
  );
}
```

- [ ] **Step 4: Create ProjectsPreview styles**

```css
/* src/app/(home)/_ui/ProjectsPreview.module.css */
.section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
  padding: var(--section-padding-y) var(--section-padding-x);
  text-align: center;
}

.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--tile-gap);
  width: 100%;
  max-width: var(--content-max-width);
}

@media (min-width: 768px) {
  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
  background-color: #fff;
  border: 1px solid var(--color-border);
  text-align: left;
}

.name {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.description {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  margin: 0;
}

.pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: color 0.2s;
}

.link:hover {
  color: var(--color-text-primary);
}
```

- [ ] **Step 5: Create AboutPreview component**

```tsx
// src/app/(home)/_ui/AboutPreview.tsx
'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Text } from '@/platform/components/Text';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { aboutStats } from '@/data/about';
import styles from './AboutPreview.module.css';

export function AboutPreview() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">
          ABOUT ME
        </Text>
      </motion.div>

      <motion.div
        className={styles.stats}
        variants={staggerContainer}
      >
        {aboutStats.map((stat) => (
          <motion.div
            key={stat.label}
            className={styles.statBlock}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <span className={styles.statValue}>{stat.value}</span>
            <span className={styles.statLabel}>{stat.label}</span>
          </motion.div>
        ))}
      </motion.div>

      <motion.a
        href="/about"
        className={styles.link}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        More about me <ArrowRight size={16} />
      </motion.a>
    </motion.section>
  );
}
```

- [ ] **Step 6: Create AboutPreview styles**

```css
/* src/app/(home)/_ui/AboutPreview.module.css */
.section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
  padding: var(--section-padding-y) var(--section-padding-x);
  text-align: center;
}

.stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--tile-gap);
  width: 100%;
  max-width: 640px;
}

@media (min-width: 768px) {
  .stats {
    grid-template-columns: repeat(3, 1fr);
  }
}

.statBlock {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
  background-color: rgba(28, 28, 28, 0.04);
}

.statValue {
  font-family: var(--font-heading);
  font-size: var(--text-3xl);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-tight);
  color: var(--color-text-primary);
}

.statLabel {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: color 0.2s;
}

.link:hover {
  color: var(--color-text-primary);
}
```

- [ ] **Step 7: Update barrel export**

```ts
// src/app/(home)/_ui/index.ts
export { Hero } from './Hero';
export { BentoGrid } from './BentoGrid';
export { Philosophy } from './Philosophy';
export { CTA } from './CTA';
export { ExperiencePreview } from './ExperiencePreview';
export { ProjectsPreview } from './ProjectsPreview';
export { AboutPreview } from './AboutPreview';
```

- [ ] **Step 8: Commit**

```bash
git add src/app/\(home\)/_ui/ExperiencePreview* src/app/\(home\)/_ui/ProjectsPreview* src/app/\(home\)/_ui/AboutPreview* src/app/\(home\)/_ui/index.ts
git commit -m "feat: add homepage preview components (Experience, Projects, About)"
```

---

## Task 4: Wire Homepage Previews + Update Navigation

Add the 3 preview sections to the homepage between BentoGrid and Philosophy. Update navigation links to page routes. Wire the CTA "View resume" button.

**Files:**
- Modify: `src/app/(home)/page.tsx`
- Modify: `src/shared/Navigation.tsx`
- Modify: `src/app/(home)/_ui/CTA.tsx`

- [ ] **Step 1: Add preview sections to homepage**

```tsx
// src/app/(home)/page.tsx
import {
  Hero,
  BentoGrid,
  Philosophy,
  CTA,
  ExperiencePreview,
  ProjectsPreview,
  AboutPreview,
} from "./_ui";
import { Divider } from "@/platform/components/Divider";

export default function Home() {
  return (
    <main>
      <Hero />
      <Divider />
      <BentoGrid />
      <ExperiencePreview />
      <ProjectsPreview />
      <AboutPreview />
      <Philosophy />
      <CTA />
    </main>
  );
}
```

- [ ] **Step 2: Update navigation links**

In `src/shared/Navigation.tsx`, change the `navLinks` array:

```ts
const navLinks = [
  { label: 'About', href: '/about' },
  { label: 'Experience', href: '/experience' },
  { label: 'Projects', href: '/projects' },
];
```

- [ ] **Step 3: Wire CTA "View resume" button**

In `src/app/(home)/_ui/CTA.tsx`, add `href="/about"` to the "View resume" Button:

```tsx
<Button
  variant="ghost"
  className={styles.secondaryButton}
  icon={<FileText size={18} />}
  href="/about"
>
  View resume
</Button>
```

- [ ] **Step 4: Verify homepage with new sections**

Run: `npm run dev`
Open: `http://localhost:3000`

Expected:
- Nav shows "About", "Experience", "Projects" links (click each — will 404 for now, that's fine)
- After BentoGrid: Experience Preview with 2 cards (Ryt Bank dark, Didian light)
- After Experience: Projects Preview with 2 cards (MyRumahBaru, Grace)
- After Projects: About Preview with 3 stat blocks
- Philosophy and CTA still render after the new sections
- "View resume" button in CTA links to /about
- All sections have scroll-triggered animations
- Mobile: cards stack vertically, stat blocks stack

- [ ] **Step 5: Commit**

```bash
git add src/app/\(home\)/page.tsx src/shared/Navigation.tsx src/app/\(home\)/_ui/CTA.tsx
git commit -m "feat: wire homepage preview sections and update navigation links"
```

---

## Task 5: Build /experience Detail Page

Full work history timeline with alternating dark/light cards and scroll animations.

**Files:**
- Create: `src/app/experience/_ui/ExperienceTimeline.tsx`
- Create: `src/app/experience/_ui/ExperienceTimeline.module.css`
- Create: `src/app/experience/page.tsx`

- [ ] **Step 1: Create ExperienceTimeline component**

Note: The existing `Pill` component's variants don't render well on dark backgrounds (default has dark text, dark has dark bg — both invisible on `#1c1c1c`). The timeline uses local `.tag` styles instead, which adapt to the card's dark/light variant via CSS.

```tsx
// src/app/experience/_ui/ExperienceTimeline.tsx
'use client';

import { motion } from 'framer-motion';
import { Text } from '@/platform/components/Text';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { experiences } from '@/data/experience';
import styles from './ExperienceTimeline.module.css';

export function ExperienceTimeline() {
  return (
    <div className={styles.timeline}>
      {experiences.map((role) => (
        <motion.article
          key={`${role.company}-${role.period}`}
          className={`${styles.card} ${styles[role.variant]}`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer}
        >
          <motion.div className={styles.header} variants={fadeUp} transition={{ duration: 0.5 }}>
            <span className={styles.period}>{role.period}</span>
            <span className={styles.location}>{role.location}</span>
          </motion.div>

          <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
            <h3 className={styles.company}>{role.company}</h3>
            <span className={styles.title}>{role.title}</span>
          </motion.div>

          <motion.ul className={styles.bullets} variants={staggerContainer}>
            {role.bullets.map((bullet) => (
              <motion.li
                key={bullet.slice(0, 40)}
                className={styles.bullet}
                variants={fadeUp}
                transition={{ duration: 0.4 }}
              >
                {bullet}
              </motion.li>
            ))}
          </motion.ul>

          <motion.div
            className={styles.tags}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            {role.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </motion.div>
        </motion.article>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create ExperienceTimeline styles**

```css
/* src/app/experience/_ui/ExperienceTimeline.module.css */
.timeline {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max-width);
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
}

.dark {
  background-color: var(--color-dark);
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-inset-dark);
}

.light {
  background-color: #fff;
  border: 1px solid var(--color-border);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.period {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  color: var(--color-text-muted);
}

.dark .period {
  color: var(--color-text-inverse-muted);
}

.location {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-style: italic;
}

.dark .location {
  color: var(--color-text-inverse-muted);
}

.company {
  font-family: var(--font-body);
  font-size: var(--text-xl);
  font-weight: var(--weight-semibold);
  margin: 0;
}

@media (min-width: 768px) {
  .company {
    font-size: var(--text-2xl);
  }
}

.title {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.dark .title {
  color: var(--color-text-inverse-muted);
}

.bullets {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.bullet {
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
  color: var(--color-text-secondary);
  padding-left: var(--space-4);
  position: relative;
}

.bullet::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 6px;
  height: 6px;
  border-radius: var(--radius-full);
  background-color: var(--color-text-muted);
}

.dark .bullet {
  color: rgba(252, 251, 248, 0.7);
}

.dark .bullet::before {
  background-color: var(--color-text-inverse-muted);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: var(--space-2) var(--space-5);
  border-radius: var(--radius-full);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: var(--weight-normal);
  line-height: 1;
  background-color: rgba(28, 28, 28, 0.04);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border);
}

.dark .tag {
  background-color: rgba(252, 251, 248, 0.1);
  color: var(--color-text-inverse);
  border-color: rgba(252, 251, 248, 0.15);
}
```

- [ ] **Step 3: Create experience page**

```tsx
// src/app/experience/page.tsx
import type { Metadata } from 'next';
import { Text } from '@/platform/components/Text';
import { ExperienceTimeline } from './_ui/ExperienceTimeline';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Experience — DBOGH',
  description: 'Professional experience and work history of Chin Kai Xiang.',
};

export default function ExperiencePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Text variant="mono" color="muted">EXPERIENCE</Text>
        <Text variant="heading">Where I&apos;ve worked.</Text>
      </header>
      <ExperienceTimeline />
    </main>
  );
}
```

- [ ] **Step 4: Create experience page styles**

```css
/* src/app/experience/page.module.css */
.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--section-padding-y) var(--section-padding-x);
  min-height: 100dvh;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
  margin-bottom: var(--space-12);
}
```

- [ ] **Step 5: Verify /experience page**

Run: `npm run dev`
Open: `http://localhost:3000/experience`

Expected:
- Page header: "EXPERIENCE" mono label + "Where I've worked." heading
- 3 role cards stacked vertically: Ryt Bank (dark), Didian full-stack (light), Didian intern (light)
- Each card shows: period, location, company, title, bullet points, tech tags
- Scroll animations fire on each card
- Navigation and Footer present (from root layout)
- Mobile: cards use full width, readable at 375px

- [ ] **Step 6: Commit**

```bash
git add src/app/experience/
git commit -m "feat: add /experience detail page with full work history timeline"
```

---

## Task 6: Build /projects Detail Page

All 4 projects in a responsive grid with cards showing name, description, tech stack, and external links.

**Files:**
- Create: `src/app/projects/_ui/ProjectGrid.tsx`
- Create: `src/app/projects/_ui/ProjectGrid.module.css`
- Create: `src/app/projects/page.tsx`
- Create: `src/app/projects/page.module.css`

- [ ] **Step 1: Create ProjectGrid component**

```tsx
// src/app/projects/_ui/ProjectGrid.tsx
'use client';

import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { Pill } from '@/platform/components/Pill';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { projects } from '@/data/projects';
import styles from './ProjectGrid.module.css';

export function ProjectGrid() {
  return (
    <motion.div
      className={styles.grid}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerContainer}
    >
      {projects.map((project) => (
        <motion.article
          key={project.name}
          className={styles.card}
          variants={fadeUp}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.cardHeader}>
            <h3 className={styles.name}>{project.name}</h3>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.externalLink}
              aria-label={`Visit ${project.name}`}
            >
              <ExternalLink size={16} />
            </a>
          </div>

          <p className={styles.description}>{project.description}</p>

          <ul className={styles.highlights}>
            {project.highlights.map((highlight) => (
              <li key={highlight.slice(0, 30)} className={styles.highlight}>
                {highlight}
              </li>
            ))}
          </ul>

          <div className={styles.pills}>
            {project.stack.map((tech) => (
              <Pill key={tech}>{tech}</Pill>
            ))}
          </div>
        </motion.article>
      ))}
    </motion.div>
  );
}
```

- [ ] **Step 2: Create ProjectGrid styles**

```css
/* src/app/projects/_ui/ProjectGrid.module.css */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max-width);
}

@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
  background-color: #fff;
  border: 1px solid var(--color-border);
}

.cardHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.name {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.externalLink {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  text-decoration: none;
  transition: color 0.2s;
}

.externalLink:hover {
  color: var(--color-text-primary);
}

.description {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  margin: 0;
}

.highlights {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.highlight {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
  padding-left: var(--space-4);
  position: relative;
}

.highlight::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 6px;
  height: 6px;
  border-radius: var(--radius-full);
  background-color: var(--color-text-muted);
}

.pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: auto;
  padding-top: var(--space-2);
}
```

- [ ] **Step 3: Create projects page**

```tsx
// src/app/projects/page.tsx
import type { Metadata } from 'next';
import { Text } from '@/platform/components/Text';
import { ProjectGrid } from './_ui/ProjectGrid';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Projects — DBOGH',
  description: 'Side projects and personal builds by Chin Kai Xiang.',
};

export default function ProjectsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Text variant="mono" color="muted">PROJECTS</Text>
        <Text variant="heading">What I&apos;ve built.</Text>
      </header>
      <ProjectGrid />
    </main>
  );
}
```

- [ ] **Step 4: Create projects page styles**

```css
/* src/app/projects/page.module.css */
.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--section-padding-y) var(--section-padding-x);
  min-height: 100dvh;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
  margin-bottom: var(--space-12);
}
```

- [ ] **Step 5: Verify /projects page**

Run: `npm run dev`
Open: `http://localhost:3000/projects`

Expected:
- Page header: "PROJECTS" mono label + "What I've built." heading
- 4 project cards: 2-column grid on desktop, 1-column on mobile
- Each card: name with external link icon, description, highlights, tech pills
- External links open in new tabs
- Pills wrap naturally on small screens
- Nav and Footer present

- [ ] **Step 6: Commit**

```bash
git add src/app/projects/
git commit -m "feat: add /projects detail page with project showcase grid"
```

---

## Task 7: Build /about Detail Page

Education, achievements, technical skills breakdown, and personal info — all in one page with distinct subsections.

**Files:**
- Create: `src/app/about/_ui/Education.tsx`
- Create: `src/app/about/_ui/Education.module.css`
- Create: `src/app/about/_ui/Achievements.tsx`
- Create: `src/app/about/_ui/Achievements.module.css`
- Create: `src/app/about/_ui/SkillsDetail.tsx`
- Create: `src/app/about/_ui/SkillsDetail.module.css`
- Create: `src/app/about/_ui/Personal.tsx`
- Create: `src/app/about/_ui/Personal.module.css`
- Create: `src/app/about/page.tsx`
- Create: `src/app/about/page.module.css`

- [ ] **Step 1: Create Education component**

```tsx
// src/app/about/_ui/Education.tsx
'use client';

import { motion } from 'framer-motion';
import { Text } from '@/platform/components/Text';
import { Pill } from '@/platform/components/Pill';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { education } from '@/data/about';
import styles from './Education.module.css';

export function Education() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">EDUCATION</Text>
      </motion.div>

      <motion.div
        className={styles.card}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        <h3 className={styles.university}>{education.university}</h3>
        <span className={styles.location}>{education.location}</span>
        <span className={styles.period}>{education.period}</span>
        <p className={styles.degree}>{education.degree}</p>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{education.cgpa}</span>
            <span className={styles.statLabel}>CGPA</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{education.honours}</span>
            <span className={styles.statLabel}>Honours</span>
          </div>
        </div>
        <div className={styles.coursework}>
          <span className={styles.courseworkLabel}>Key Coursework</span>
          <div className={styles.pills}>
            {education.coursework.map((course) => (
              <Pill key={course}>{course}</Pill>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}
```

- [ ] **Step 2: Create Education styles**

```css
/* src/app/about/_ui/Education.module.css */
.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max-width);
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
  background-color: #fff;
  border: 1px solid var(--color-border);
}

.university {
  font-family: var(--font-body);
  font-size: var(--text-xl);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.location {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  font-style: italic;
}

.period {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  color: var(--color-text-muted);
}

.degree {
  font-size: var(--text-base);
  color: var(--color-text-primary);
  margin: var(--space-2) 0 0;
}

.stats {
  display: flex;
  gap: var(--space-6);
  margin-top: var(--space-4);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.statValue {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--weight-semibold);
}

.statLabel {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.coursework {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.courseworkLabel {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  color: var(--color-text-muted);
}

.pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
```

- [ ] **Step 3: Create Achievements component**

```tsx
// src/app/about/_ui/Achievements.tsx
'use client';

import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { Text } from '@/platform/components/Text';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { achievements } from '@/data/about';
import styles from './Achievements.module.css';

export function Achievements() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">ACHIEVEMENTS</Text>
      </motion.div>

      <motion.div className={styles.list} variants={staggerContainer}>
        {achievements.map((item) => (
          <motion.div
            key={item.title}
            className={styles.item}
            variants={fadeUp}
            transition={{ duration: 0.4 }}
          >
            <div className={styles.iconWrap}>
              <Trophy size={18} />
            </div>
            <div className={styles.content}>
              <h4 className={styles.title}>{item.title}</h4>
              <p className={styles.detail}>{item.detail}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
}
```

- [ ] **Step 4: Create Achievements styles**

```css
/* src/app/about/_ui/Achievements.module.css */
.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max-width);
}

.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.item {
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background-color: rgba(28, 28, 28, 0.04);
}

.iconWrap {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background-color: var(--color-dark);
  color: var(--color-text-inverse);
}

.content {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.title {
  font-family: var(--font-body);
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.detail {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  margin: 0;
}
```

- [ ] **Step 5: Create SkillsDetail component**

```tsx
// src/app/about/_ui/SkillsDetail.tsx
'use client';

import { motion } from 'framer-motion';
import { Text } from '@/platform/components/Text';
import { Pill } from '@/platform/components/Pill';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { technicalSkills } from '@/data/about';
import styles from './SkillsDetail.module.css';

const skillGroups = [
  technicalSkills.core,
  technicalSkills.devops,
  technicalSkills.additional,
];

export function SkillsDetail() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">TECHNICAL SKILLS</Text>
      </motion.div>

      <div className={styles.groups}>
        {skillGroups.map((group) => (
          <motion.div
            key={group.label}
            className={styles.group}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <h3 className={styles.groupLabel}>{group.label}</h3>
            <div className={styles.categories}>
              {group.categories.map((category) => (
                <div key={category.name} className={styles.category}>
                  <span className={styles.categoryName}>{category.name}</span>
                  <div className={styles.pills}>
                    {category.skills.map((skill) => (
                      <Pill key={skill}>{skill}</Pill>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
```

- [ ] **Step 6: Create SkillsDetail styles**

```css
/* src/app/about/_ui/SkillsDetail.module.css */
.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max-width);
}

.groups {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.group {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.groupLabel {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  margin: 0;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.categories {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.category {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.categoryName {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-text-secondary);
}

.pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
```

- [ ] **Step 7: Create Personal component**

```tsx
// src/app/about/_ui/Personal.tsx
'use client';

import { motion } from 'framer-motion';
import { Globe, Gamepad2 } from 'lucide-react';
import { Text } from '@/platform/components/Text';
import { Pill } from '@/platform/components/Pill';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { personal } from '@/data/about';
import styles from './Personal.module.css';

export function Personal() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Text variant="mono" color="muted">PERSONAL</Text>
      </motion.div>

      <div className={styles.grid}>
        <motion.div
          className={styles.card}
          variants={fadeUp}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.cardHeader}>
            <Globe size={18} />
            <h4 className={styles.cardTitle}>Languages</h4>
          </div>
          <div className={styles.pills}>
            {personal.languages.map((lang) => (
              <Pill key={lang}>{lang}</Pill>
            ))}
          </div>
        </motion.div>

        <motion.div
          className={styles.card}
          variants={fadeUp}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.cardHeader}>
            <Gamepad2 size={18} />
            <h4 className={styles.cardTitle}>Interests</h4>
          </div>
          <div className={styles.pills}>
            {personal.interests.map((interest) => (
              <Pill key={interest}>{interest}</Pill>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
```

- [ ] **Step 8: Create Personal styles**

```css
/* src/app/about/_ui/Personal.module.css */
.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max-width);
}

.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--tile-gap);
}

@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--tile-padding);
  border-radius: var(--radius-xl);
  background-color: rgba(28, 28, 28, 0.04);
}

.cardHeader {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-primary);
}

.cardTitle {
  font-family: var(--font-body);
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
```

- [ ] **Step 9: Create about page**

```tsx
// src/app/about/page.tsx
import type { Metadata } from 'next';
import { Text } from '@/platform/components/Text';
import { Education } from './_ui/Education';
import { Achievements } from './_ui/Achievements';
import { SkillsDetail } from './_ui/SkillsDetail';
import { Personal } from './_ui/Personal';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'About — DBOGH',
  description: 'Education, achievements, skills, and background of Chin Kai Xiang.',
};

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Text variant="mono" color="muted">ABOUT</Text>
        <Text variant="heading">A bit more about me.</Text>
      </header>
      <Education />
      <Achievements />
      <SkillsDetail />
      <Personal />
    </main>
  );
}
```

- [ ] **Step 10: Create about page styles**

```css
/* src/app/about/page.module.css */
.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-16);
  padding: var(--section-padding-y) var(--section-padding-x);
  min-height: 100dvh;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
}
```

- [ ] **Step 11: Verify /about page**

Run: `npm run dev`
Open: `http://localhost:3000/about`

Expected:
- Page header: "ABOUT" mono label + "A bit more about me." heading
- Education section: UTAR card with degree, CGPA, honours, coursework pills
- Achievements section: 4 items with trophy icons, titles, details
- Technical Skills: 3 groups (Core, DevOps, Additional), each with categorized pills
- Personal section: Languages + Interests cards side-by-side (stacked on mobile)
- All sections have scroll animations
- Mobile: everything stacks vertically, pills wrap, readable at 375px

- [ ] **Step 12: Commit**

```bash
git add src/app/about/
git commit -m "feat: add /about detail page with education, achievements, skills, and personal"
```

---

## Task 8: Final Verification and Polish

End-to-end check of all pages and navigation flows.

- [ ] **Step 1: Full navigation flow test**

Run: `npm run dev`

Test each flow:
1. Homepage loads → scroll through all sections (Hero, Bento, Experience Preview, Projects Preview, About Preview, Philosophy, CTA, Footer)
2. Click "Experience" in nav → /experience page loads with 3 role cards
3. Click "Projects" in nav → /projects page loads with 4 project cards
4. Click "About" in nav → /about page loads with all subsections
5. Click "DBOGH" logo → returns to homepage
6. Click "View full journey →" on homepage → goes to /experience
7. Click "See all projects →" on homepage → goes to /projects
8. Click "More about me →" on homepage → goes to /about
9. Click "View resume" in CTA → goes to /about
10. External project links open in new tab

- [ ] **Step 2: Mobile responsive test**

Open DevTools, test at 375px width:
1. Homepage: all preview cards stack vertically, stat blocks stack
2. Mobile nav drawer: shows "About", "Experience", "Projects" links, all navigate correctly
3. /experience: cards full-width, bullets readable
4. /projects: single column grid, pills wrap
5. /about: all sections stack, coursework pills wrap, personal cards stack

- [ ] **Step 3: Build check**

Run: `npm run build`
Expected: Build completes with no errors.

- [ ] **Step 4: Commit any polish fixes**

If any issues found, fix and commit:
```bash
git add -A
git commit -m "fix: polish responsive layout and navigation issues"
```
