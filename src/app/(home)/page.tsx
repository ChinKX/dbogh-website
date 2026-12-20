import {
  Hero,
  BentoGrid,
  Philosophy,
  CTA,
  ExperiencePreview,
  ProjectsPreview,
  AboutPreview,
} from "./_ui";
import ui from "@/shared/ui.module.css";

export default function Home() {
  return (
    <main>
      <Hero />
      <ExperiencePreview />
      <ProjectsPreview />
      <hr className={ui.hr} />
      <Philosophy />
      <BentoGrid />
      <AboutPreview />
      <hr className={ui.hr} />
      <CTA />
    </main>
  );
}
