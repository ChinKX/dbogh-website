import { DuckButton } from '@/shared/duck/DuckButton';
import styles from '@/shared/Footer.module.css';

const socialLinks = [
  { href: 'mailto:kxiang168@gmail.com', label: 'Email' },
  { href: 'https://x.com/chin_kx', label: 'X' },
  { href: 'https://www.linkedin.com/in/chin-kai-xiang', label: 'LinkedIn' },
  { href: 'https://www.reddit.com/user/Chin-KX', label: 'Reddit' },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <nav className={styles.links} aria-label="Elsewhere">
        {socialLinks.map(({ href, label }) => {
          const isExternal = href.startsWith('http');
          return (
            <a
              key={label}
              href={href}
              {...(isExternal && { target: '_blank', rel: 'me noopener noreferrer' })}
            >
              {label}
              {isExternal && ' ↗'}
            </a>
          );
        })}
        <DuckButton className={styles.duck}>Rubber duck mode</DuckButton>
      </nav>
      <span>&copy; 2026 Chin Kai Xiang · DBOGH. Dream big or go home.</span>
    </footer>
  );
}
