import { Icon } from '@/platform/components/Icon';
import { philosophyPills } from '../_data/content';
import styles from './Marquee.module.css';

/** Slow, looping strip of the philosophy keywords. Second copy is decorative. */
export function Marquee() {
  const items = philosophyPills.map((pill) => (
    <li key={pill.label} className={styles.item}>
      <Icon icon={pill.icon} size={20} />
      <span>{pill.label}</span>
      <span className={styles.star} aria-hidden>✦</span>
    </li>
  ));

  return (
    <section className={styles.section} aria-label="Values">
      <div className={styles.track}>
        <ul className={styles.list}>{items}</ul>
        <ul className={styles.list} aria-hidden>{items}</ul>
        <ul className={styles.list} aria-hidden>{items}</ul>
      </div>
    </section>
  );
}
