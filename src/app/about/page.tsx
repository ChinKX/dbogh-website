import type { Metadata } from 'next';
import { Education } from './_ui/Education';
import { Achievements } from './_ui/Achievements';
import { SkillsDetail } from './_ui/SkillsDetail';
import { Personal } from './_ui/Personal';
import { PageHeader } from '@/shared/PageHeader';

export const metadata: Metadata = {
  title: 'About — DBOGH',
  description: 'Education, achievements, skills, and background of Chin Kai Xiang.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <main>
      <PageHeader label="About" title="A bit more about me.">
        Hi, I&apos;m Kai — short for Chin Kai Xiang. Here&apos;s the longer version of how I got here, what I&apos;ve learned, and what I&apos;m into outside of code.
      </PageHeader>
      <Education />
      <Achievements />
      <SkillsDetail />
      <Personal />
    </main>
  );
}
