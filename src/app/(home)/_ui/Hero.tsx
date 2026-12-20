import { ArrowRight } from 'lucide-react';
import { Itty } from '@/shared/duck/Itty';
import { DuckButton } from '@/shared/duck/DuckButton';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <>
      <Itty />
      <Reveal className={styles.intro}>
        <span className={ui.chip}>DREAM BIG OR GO HOME</span>
        <h1 className={styles.heading}>
          Hi, I&apos;m Kai.
          <br />
          A software developer who crafts with intent.
        </h1>
        <p className={styles.subtitle}>
          I build digital products that merge thoughtful design with robust engineering
          — from concept to production.
        </p>
        <div className={ui.btns}>
          <a className={`${ui.btn} ${ui.btnPrimary}`} href="mailto:kxiang168@gmail.com">
            Get in touch <ArrowRight size={14} aria-hidden />
          </a>
          <DuckButton className={ui.btn}>Stuck on a bug? Talk it through with Itty</DuckButton>
          <kbd className={ui.kbd} title="Keyboard shortcut">D</kbd>
        </div>
      </Reveal>
    </>
  );
}
