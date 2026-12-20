import { personal } from '@/data/about';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function Personal() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Personal</h2>
      </div>
      <Reveal className={ui.sg}>
        <h3>Languages</h3>
        <ul className={`${ui.chips} ${ui.chipsBig}`}>
          {personal.languages.map((lang) => <li key={lang}>{lang}</li>)}
        </ul>
      </Reveal>
      <Reveal className={ui.sg}>
        <h3>Interests</h3>
        <ul className={`${ui.chips} ${ui.chipsBig}`}>
          {personal.interests.map((interest) => <li key={interest}>{interest}</li>)}
        </ul>
      </Reveal>
    </section>
  );
}
