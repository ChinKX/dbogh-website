import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { projectsPreview } from '@/data/projects';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function ProjectsPreview() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>What I&apos;ve built</h2>
      </div>
      <div className={ui.cards}>
        {projectsPreview.map((project) => (
          <Reveal key={project.name}>
            <a href={project.url} target="_blank" rel="noopener noreferrer" className={ui.card}>
              <div className={ui.cardTop}>
                {project.logo && (
                  <span className={ui.cardLogo}>
                    <img src={project.logo} alt="" />
                  </span>
                )}
                <ArrowUpRight className={ui.cardArrow} size={20} aria-hidden />
              </div>
              <h3 className={ui.cardName}>{project.name}</h3>
              <p className={ui.cardDesc}>{project.description}</p>
              <ul className={ui.chips}>
                {project.stack.slice(0, 4).map((tech) => <li key={tech}>{tech}</li>)}
              </ul>
            </a>
          </Reveal>
        ))}
      </div>
      <Link href="/projects" className={ui.link}>See all projects →</Link>
    </section>
  );
}
