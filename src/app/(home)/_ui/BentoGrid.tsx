import { tiles } from '../_data/content';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function BentoGrid() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Built different, by design.</h2>
        <span>What I bring</span>
      </div>
      <div className={ui.rows}>
        {tiles.map((tile, i) => (
          <Reveal key={tile.label} className={ui.row} delay={(i % 4) * 0.06}>
            <div>
              <h3>{tile.heading.replace('\n', ' ')}</h3>
              <p>{tile.description}</p>
            </div>
            <span className={ui.when}>{tile.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
