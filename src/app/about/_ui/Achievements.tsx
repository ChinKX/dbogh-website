import { achievements } from '@/data/about';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function Achievements() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Achievements</h2>
      </div>
      <div className={ui.rows}>
        {achievements.map((item, i) => (
          <Reveal key={item.title} className={ui.row} delay={(i % 4) * 0.06}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
