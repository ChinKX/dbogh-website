import { technicalSkills } from '@/data/about';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';
import styles from './SkillsDetail.module.css';

const skillGroups = [technicalSkills.core, technicalSkills.devops, technicalSkills.additional];

export function SkillsDetail() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Technical Skills</h2>
      </div>
      {skillGroups.map((group) => (
        <div key={group.label} className={styles.group}>
          <p className={styles.groupLabel}>{group.label}</p>
          {group.categories.map((category) => (
            <Reveal key={category.name} className={ui.sg}>
              <h3>{category.name}</h3>
              <ul className={`${ui.chips} ${ui.chipsBig}`}>
                {category.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      ))}
    </section>
  );
}
