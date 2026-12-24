import Link from 'next/link';
import { aboutStats } from '@/data/about';
import { Reveal } from '@/shared/Reveal';
import { yearsSince } from '@/shared/yearsSince';
import ui from '@/shared/ui.module.css';
import { YearsSince } from './YearsSince';

export function AboutPreview() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>About me</h2>
      </div>
      <div className={ui.rows}>
        {aboutStats.map((stat) => (
          <Reveal key={stat.label} className={ui.row}>
            <h3>{stat.label}</h3>
            <span className={ui.statValue}>
              {'since' in stat ? (
                <YearsSince {...stat.since} initial={yearsSince(stat.since.year, stat.since.month)} />
              ) : (
                stat.value
              )}
            </span>
          </Reveal>
        ))}
      </div>
      <Link href="/about" className={ui.link}>More about me →</Link>
    </section>
  );
}
