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
import { GlyphField } from "./_ui/GlyphField";

export default function Home() {
  return (
    <>
      <GlyphField />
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
    </>
  );
}
