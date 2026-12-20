import { Reveal } from '@/shared/Reveal';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  label: string;
  title: string;
  children?: React.ReactNode;
}

export function PageHeader({ label, title, children }: PageHeaderProps) {
  return (
    <Reveal className={styles.header}>
      <p className={styles.label}>{label}</p>
      <h1 className={styles.title}>{title}</h1>
      {children && <p className={styles.intro}>{children}</p>}
    </Reveal>
  );
}
