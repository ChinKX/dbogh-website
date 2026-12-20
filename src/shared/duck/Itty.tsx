'use client';

/**
 * Itty, the swimming pixel duck from the template. Tap for lines; every 3rd tap
 * dives, every 5th hatches a duckling (max 3), every 7th spins. Eyes follow the
 * pointer and Itty swims to a new spot every few seconds. All motion is skipped
 * under prefers-reduced-motion (taps still show the speech bubble).
 */
import { useEffect, useRef } from 'react';
import { DuckSprite } from './sprite';
import styles from './Itty.module.css';

const LINES = [
  "Quack! I'm Itty. Tap me.",
  "Kai explains the bug to me. Then it's fixed.",
  'Quack quack. Have a nice day!',
  'Stuck on a bug? Press D and talk it through with me.',
];

export function Itty() {
  const headRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLButtonElement>(null);
  const sayRef = useRef<HTMLSpanElement>(null);
  const kidTpl = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const head = headRef.current!;
    const mark = markRef.current!;
    const say = sayRef.current!;
    const eyes = mark.querySelector<SVGGElement>(`.${styles.eyes}`)!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let li = 0;
    let taps = 0;
    let x = 0;
    let left = false;
    let busy = 0;
    const kids: HTMLElement[] = [];
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
      timers.add(t);
      return t;
    };
    let hideT: ReturnType<typeof setTimeout> | undefined;
    let diveT: ReturnType<typeof setTimeout> | undefined;
    let swimT: ReturnType<typeof setTimeout> | undefined;

    const W = () => head.clientWidth;
    const duckOpen = () => document.documentElement.classList.contains('dk-open');

    // dur: glide time in seconds (swims scale it with distance for a steady pace)
    function place(dur = 0.6) {
      mark.style.transitionDuration = `${dur}s`;
      mark.style.transform = `translateX(${x}px)`;
      mark.classList.toggle(styles.left, left);
      kids.forEach((k, i) => {
        let kx = left ? x + 56 + 4 + i * 30 : x - 30 - i * 30;
        kx = Math.max(0, Math.min(W() - 28, kx));
        k.style.transitionDuration = `${dur}s`;
        k.style.transitionDelay = `${0.25 + i * 0.2}s`;
        k.style.transform = `translateX(${kx}px)`;
        k.classList.toggle(styles.left, left);
      });
    }

    function bubble(txt: string) {
      say.textContent = txt;
      const bw = say.offsetWidth;
      const side = x + 56 + 16 + bw <= W();
      say.classList.toggle(styles.sayRight, !side);
      say.style.left = `${side ? x + 72 : Math.max(0, x - bw - 16)}px`;
      say.classList.add(styles.show);
      if (hideT) clearTimeout(hideT);
      hideT = later(() => say.classList.remove(styles.show), 2800);
    }

    function restart(cls: string) {
      mark.classList.remove(cls);
      void mark.offsetWidth;
      mark.classList.add(cls);
    }

    function talk(txt: string) {
      restart(styles.talking);
      bubble(txt);
    }

    function pop(ch: string, cls: string, n: number) {
      for (let i = 0; i < n; i++) {
        later(() => {
          const s = document.createElement('span');
          s.className = `${styles.pop} ${cls}`;
          s.textContent = ch;
          s.style.left = `${x + 14 + Math.random() * 28}px`;
          s.style.top = `${4 + Math.random() * 10}px`;
          head.appendChild(s);
          later(() => s.remove(), 1000);
        }, i * 140);
      }
    }

    function anim(cls: string, ms: number) {
      restart(cls);
      busy = Date.now() + ms;
      later(() => mark.classList.remove(cls), ms);
    }

    const onTap = () => {
      taps++;
      if (diveT) clearTimeout(diveT);
      if (reduce) {
        bubble(LINES[li]);
        li = (li + 1) % LINES.length;
        return;
      }
      if (taps % 5 === 0 && kids.length < 3) {
        const k = kidTpl.current!.firstElementChild!.cloneNode(true) as HTMLElement;
        head.appendChild(k);
        kids.push(k);
        const need = kids.length * 30 + 4;
        if (!left && x < need) x = need;
        if (left && x > W() - 56 - need) x = Math.max(0, W() - 56 - need);
        place();
        later(() => k.classList.remove(styles.born), 600);
        anim(styles.jump, 500);
        pop('♥', '', 4);
        talk(kids.length === 1 ? 'A duckling joined us!' : kids.length === 2 ? 'Another duckling!' : 'The whole family is here.');
        return;
      }
      if (taps % 3 === 0) {
        anim(styles.dive, 1600);
        pop('o', styles.blub, 5);
        bubble('Blub blub...');
        diveT = later(() => { talk('Found a bug down there!'); pop('♪', '', 2); }, 1700);
        return;
      }
      if (taps % 7 === 0) {
        anim(styles.spin, 800);
        talk('Wheee!');
        return;
      }
      talk(LINES[li]);
      li = (li + 1) % LINES.length;
      anim(styles.jump, 500);
      pop('♪', '', 2);
    };
    mark.addEventListener('click', onTap);

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      const cx = e.clientX;
      const cy = e.clientY;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (duckOpen()) return;
        const b = mark.getBoundingClientRect();
        let dx = cx - (b.left + b.width / 2);
        const dy = cy - (b.top + b.height / 2);
        if (left) dx = -dx;
        const ex = Math.abs(dx) < 30 ? 0 : dx > 0 ? 1 : -1;
        const ey = Math.abs(dy) < 30 ? 0 : dy > 0 ? 1 : -1;
        eyes.setAttribute('transform', `translate(${ex} ${ey})`);
      });
    };

    function swim() {
      if (swimT) clearTimeout(swimT);
      swimT = later(() => {
        if (Date.now() < busy || say.classList.contains(styles.show) || document.hidden || duckOpen()) {
          swim();
          return;
        }
        const pad = kids.length * 30;
        const lo = pad;
        const hi = Math.max(lo, W() - 56 - pad);
        // head for the far side (last 30% of the range on the other side), so
        // each swim crosses the column instead of stopping somewhere mid-way
        const span = hi - lo;
        const goRight = x < lo + span / 2;
        const nx = Math.round(goRight ? hi - Math.random() * span * 0.3 : lo + Math.random() * span * 0.3);
        if (Math.abs(nx - x) < 40) { swim(); return; }
        // steady ~110px/s so short and long swims look the same speed
        const dur = Math.min(5, Math.max(1.2, Math.abs(nx - x) / 110));
        left = nx < x;
        x = nx;
        mark.classList.add(styles.swim);
        place(dur);
        busy = Date.now() + dur * 1000;
        later(() => mark.classList.remove(styles.swim), dur * 1000);
        swim();
      }, 5000 + Math.random() * 4000);
    }

    const onResize = () => {
      x = Math.min(x, Math.max(0, W() - 56));
      place();
    };

    if (!reduce) {
      later(() => { talk(LINES[0]); li = 1; }, 900);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('resize', onResize);
      swim();
    }

    return () => {
      mark.removeEventListener('click', onTap);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      if (raf) cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      kids.forEach((k) => k.remove());
    };
  }, []);

  return (
    <div ref={headRef} className={styles.head}>
      <button ref={markRef} type="button" className={styles.mark} aria-label="Say hi to Itty, my mascot">
        <span className={styles.flip}>
          <DuckSprite
            parts={{ eyes: styles.eyes, blink: styles.blink, beakOpen: styles.beakOpen, ripple: styles.ripple }}
          />
        </span>
      </button>
      <span ref={sayRef} className={styles.say} role="status" aria-live="polite" />
      <div ref={kidTpl} hidden>
        <span className={`${styles.kid} ${styles.born}`}>
          <span className={styles.flip}>
            <DuckSprite parts={{ ripple: styles.ripple }} />
          </span>
        </span>
      </div>
    </div>
  );
}
