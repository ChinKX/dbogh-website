import type { Metadata } from 'next';
import { ExperienceTimeline } from './_ui/ExperienceTimeline';
import { PageHeader } from '@/shared/PageHeader';
import ui from '@/shared/ui.module.css';

export const metadata: Metadata = {
  title: 'Experience — DBOGH',
  description: 'Professional experience and work history of Chin Kai Xiang.',
  alternates: { canonical: '/experience' },
};

export default function ExperiencePage() {
  return (
    <main>
      <PageHeader label="Experience" title="Where I've worked." />
      <section className={ui.section} style={{ marginTop: 40 }}>
        <ExperienceTimeline />
      </section>
    </main>
  );
}
