import { Mail } from 'lucide-react';
import { Reveal } from '@/shared/Reveal';
import ui from '@/shared/ui.module.css';

/** Personal sign-off (replaces the old "let's build something" collab pitch). */
export function CTA() {
  return (
    <section className={ui.section}>
      <div className={ui.sechead}>
        <h2>Thanks for stopping by.</h2>
        <span>Say hi</span>
      </div>
      <Reveal>
        <p className={ui.lead}>
          This is my corner of the internet: what I&apos;ve built, where I&apos;ve worked,
          and how I think. If something here sparks a thought, I&apos;d love to hear it.
        </p>
        <div className={ui.btns}>
          <a className={`${ui.btn} ${ui.btnPrimary}`} href="mailto:kxiang168@gmail.com">
            Say hello <Mail size={14} aria-hidden />
          </a>
        </div>
      </Reveal>
    </section>
  );
}
