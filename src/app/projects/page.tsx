import type { Metadata } from 'next';
import { ProjectGrid } from './_ui/ProjectGrid';
import { PageHeader } from '@/shared/PageHeader';
import ui from '@/shared/ui.module.css';

export const metadata: Metadata = {
  title: 'Projects — DBOGH',
  description: 'Side projects and personal builds by Chin Kai Xiang.',
  alternates: { canonical: '/projects' },
};

export default function ProjectsPage() {
  return (
    <main>
      <PageHeader label="Projects" title="What I've built." />
      <section className={ui.section} style={{ marginTop: 40 }}>
        <ProjectGrid />
      </section>
    </main>
  );
}
