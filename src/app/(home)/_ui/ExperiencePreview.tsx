import Link from 'next/link';
import { experiencePreview } from '@/data/experience';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function ExperiencePreview() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Where I&apos;ve worked</h2>
      </div>
      <ol className={ui.tl}>
        {experiencePreview.map((role) => {
          const now = /present/i.test(role.period);
          return (
            <Reveal as="li" key={role.company} className={`${ui.job} ${now ? ui.jobNow : ''}`}>
              <div className={ui.jh}>
                <h3>
                  {role.logo && <img src={role.logo} alt="" className={ui.logo} />}
                  {role.company}
                </h3>
                <span className={`${ui.when} ${now ? ui.whenNow : ''}`}>{role.period}</span>
              </div>
              <p className={ui.role}>{role.title}</p>
              {role.tagline && <p className={ui.what}>{role.tagline}</p>}
            </Reveal>
          );
        })}
      </ol>
      <Link href="/experience" className={ui.link}>View full journey →</Link>
    </section>
  );
}
