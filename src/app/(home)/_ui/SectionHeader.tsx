import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  index: string;
  label: string;
  inverse?: boolean;
}

/** Editorial section marker: hairline rule, accent index number, mono label. */
export function SectionHeader({ index, label, inverse }: SectionHeaderProps) {
  return (
    <div className={`${styles.header} ${inverse ? styles.inverse : ''}`}>
      <span className={styles.index}>{index}</span>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
