import { Icon } from '@/platform/components/Icon';
import { philosophyPills } from '../_data/content';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function Philosophy() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>How I think</h2>
      </div>
      <Reveal>
        <p className={ui.quote}>
          The best code is no code at all.
          <br />
          Every line you ship is a line you maintain.
        </p>
        <ul className={`${ui.chips} ${ui.chipsBig}`}>
          {philosophyPills.map((pill) => (
            <li key={pill.label}>
              <Icon icon={pill.icon} size={14} />
              {pill.label}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
