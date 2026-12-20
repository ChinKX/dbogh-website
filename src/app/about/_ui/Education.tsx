import { education } from '@/data/about';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

export function Education() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Education</h2>
      </div>
      <Reveal>
        <div className={ui.jh}>
          <h3>{education.university}</h3>
          <span className={ui.when}>{education.period}</span>
        </div>
        <p className={ui.what}>{education.location}</p>
        <p className={ui.role} style={{ marginTop: 10 }}>{education.degree}</p>
        <div className={ui.rows} style={{ marginTop: 16 }}>
          <div className={ui.row}>
            <h3>CGPA</h3>
            <span className={ui.statValue}>{education.cgpa}</span>
          </div>
          <div className={ui.row}>
            <h3>Honours</h3>
            <span className={ui.statValue}>{education.honours}</span>
          </div>
        </div>
        <p className={ui.lead} style={{ marginTop: 18 }}>Key Coursework</p>
        <ul className={ui.chips}>
          {education.coursework.map((course) => <li key={course}>{course}</li>)}
        </ul>
      </Reveal>
    </section>
  );
}
