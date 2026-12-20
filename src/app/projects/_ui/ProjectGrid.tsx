import { ArrowUpRight } from 'lucide-react';
import { projects } from '@/data/projects';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function ProjectGrid() {
  return (
    <div className={ui.cards}>
      {projects.map((project) => (
        <Reveal key={project.name}>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className={ui.card}
            aria-label={`Visit ${project.name}`}
          >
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
            <ul className={ui.bullets}>
              {project.highlights.map((h, idx) => <li key={`${project.name}-${idx}`}>{h}</li>)}
            </ul>
            <ul className={ui.chips}>
              {project.stack.map((tech) => <li key={tech}>{tech}</li>)}
            </ul>
          </a>
        </Reveal>
      ))}
    </div>
  );
}
