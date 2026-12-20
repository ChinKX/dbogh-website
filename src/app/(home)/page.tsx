import {
  Hero,
  Marquee,
  BentoGrid,
  Philosophy,
  CTA,
  ExperiencePreview,
  ProjectsPreview,
  AboutPreview,
} from "./_ui";
import { GlyphField } from "./_ui/GlyphField";

export default function Home() {
  return (
    <>
      <GlyphField />
      <main>
        <Hero />
        <Marquee />
        <Philosophy />
        <BentoGrid />
        <ProjectsPreview />
        <ExperiencePreview />
        <AboutPreview />
        <CTA />
      </main>
    </>
  );
}
