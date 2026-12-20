import { experiences } from '@/data/experience';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function ExperienceTimeline() {
  return (
    <ol className={ui.tl}>
      {experiences.map((role) => {
        const now = /present/i.test(role.period);
        return (
          <Reveal as="li" key={`${role.company}-${role.period}`} className={`${ui.job} ${now ? ui.jobNow : ''}`}>
            <div className={ui.jh}>
              <h3>
                {role.logo && <img src={role.logo} alt="" className={ui.logo} />}
                {role.company}
              </h3>
              <span className={`${ui.when} ${now ? ui.whenNow : ''}`}>{role.period}</span>
            </div>
            <p className={ui.role}>{role.title}</p>
            <p className={ui.what}>{role.location}</p>
            <ul className={ui.bullets}>
              {role.bullets.map((b, idx) => <li key={`${role.company}-${role.period}-${idx}`}>{b}</li>)}
            </ul>
            <ul className={ui.chips}>
              {role.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </Reveal>
        );
      })}
    </ol>
  );
}
