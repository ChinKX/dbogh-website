'use client';

/**
 * Rubber duck mode: a slide-in panel where Itty asks seven debugging questions,
 * then writes up the bug and suggests what to check. Opens from any DuckButton,
 * the "D" key, or #duckmode. Answers persist in localStorage only.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { DuckSprite } from './sprite';
import { DUCK_OPEN_EVENT } from './events';
import { AFTER, NODS, STEPS, report, tipsFor } from './duckContent';
import ui from '@/shared/ui.module.css';
import styles from './DuckMode.module.css';

const KEY = 'itik-duck-v1';

interface State {
  i: number;
  a: Record<string, string>;
  t0: number;
}

const EMPTY: State = { i: 0, a: {}, t0: 0 };

export function DuckMode() {
  const dlg = useRef<HTMLDialogElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const avRef = useRef<HTMLDivElement>(null);
  const lastLen = useRef(0);
  const idleT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [st, setSt] = useState<State>(EMPTY);
  const [solved, setSolved] = useState(false);
  const [line, setLine] = useState('');
  const [elapsed, setElapsed] = useState('');
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  // restore saved progress
  useEffect(() => {
    try {
      const sv = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (sv && sv.a) setSt(sv);
    } catch {}
  }, []);

  const save = (next: State) => {
    setSt(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  const nod = () => {
    const av = avRef.current;
    if (!av || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    av.classList.remove(styles.nod);
    void av.offsetWidth;
    av.classList.add(styles.nod);
  };

  const openPanel = useCallback(() => {
    const d = dlg.current;
    if (!d || d.open) return;
    setSt((s) => (s.t0 ? s : { ...s, t0: Date.now() }));
    setSolved(false);
    setLine('');
    document.documentElement.classList.add('dk-open');
    d.showModal();
    setOpen(true);
  }, []);

  const close = () => dlg.current?.close();

  // open triggers: event bus, "D" key, #duckmode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if ((e.key === 'd' || e.key === 'D') && !e.metaKey && !e.ctrlKey && !e.altKey &&
          !dlg.current?.open && !/input|textarea|select/i.test(t.tagName || '') && !t.isContentEditable) {
        e.preventDefault();
        openPanel();
      }
    };
    window.addEventListener(DUCK_OPEN_EVENT, openPanel);
    window.addEventListener('keydown', onKey);
    if (location.hash === '#duckmode') setTimeout(openPanel, 300);
    const d = dlg.current!;
    const onClose = () => {
      document.documentElement.classList.remove('dk-open');
      setOpen(false);
      clearTimeout(idleT.current);
    };
    d.addEventListener('close', onClose);
    return () => {
      window.removeEventListener(DUCK_OPEN_EVENT, openPanel);
      window.removeEventListener('keydown', onKey);
      d.removeEventListener('close', onClose);
    };
  }, [openPanel]);

  // session clock
  useEffect(() => {
    if (!open || !st.t0) return;
    const tick = () => {
      const s = Math.floor((Date.now() - st.t0) / 1000);
      setElapsed(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [open, st.t0]);

  // focus the answer box on each question
  useEffect(() => {
    if (!open || solved || st.i >= STEPS.length) return;
    const ta = taRef.current;
    if (!ta) return;
    lastLen.current = ta.value.length;
    const t = setTimeout(() => ta.focus({ preventScroll: true }), 350);
    return () => clearTimeout(t);
  }, [open, solved, st.i]);

  const step = STEPS[st.i];
  const inSummary = !solved && st.i >= STEPS.length;
  const filled = STEPS.filter((S) => (st.a[S.k] || '').trim()).length;

  const onInput = (v: string) => {
    save({ ...st, a: { ...st.a, [step.k]: v } });
    if (v.length - lastLen.current > 45) {
      lastLen.current = v.length;
      nod();
      setLine(NODS[Math.floor(Math.random() * NODS.length)]);
    }
    clearTimeout(idleT.current);
    idleT.current = setTimeout(() => setLine("Try saying it out loud. I'm listening."), 25000);
  };

  const next = () => {
    const had = (st.a[step.k] || '').trim();
    const i = st.i + 1;
    save({ ...st, i });
    setLine(i < STEPS.length && had ? AFTER[(i - 1) % AFTER.length] : '');
    nod();
  };

  const copy = () => {
    const md = report(st.a);
    navigator.clipboard?.writeText(md).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const download = () => {
    const u = URL.createObjectURL(new Blob([report(st.a)], { type: 'text/markdown' }));
    const l = document.createElement('a');
    l.href = u;
    l.download = 'bug-report.md';
    document.body.appendChild(l);
    l.click();
    l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  const party = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const svg = avRef.current?.querySelector('svg')?.outerHTML ?? '';
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('span');
      d.className = styles.party;
      d.innerHTML = svg;
      d.style.left = `${10 + Math.random() * 80}vw`;
      d.style.top = `${55 + Math.random() * 35}vh`;
      d.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
      d.style.animationDelay = `${Math.random() * 0.4}s`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 2000);
    }
  };

  const markSolved = () => {
    party();
    setSolved(true);
    setSt((s) => ({ i: 0, a: s.a, t0: 0 }));
    try {
      localStorage.removeItem(KEY);
    } catch {}
  };

  const reset = () => {
    setSolved(false);
    setLine('');
    save({ i: 0, a: {}, t0: Date.now() });
  };

  const question = solved
    ? 'You found it! Nice work. I just listened, you did the thinking.'
    : inSummary
      ? filled
        ? "Thanks for explaining. Here's your bug, written up."
        : 'You skipped everything, quack. Want to try again?'
      : step.q;

  return (
    <dialog
      ref={dlg}
      className={styles.duck}
      aria-labelledby="dk-title"
      onClick={(e) => { if (e.target === dlg.current) close(); }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !inSummary && !solved) {
          e.preventDefault();
          next();
        }
      }}
    >
      {open && (
        <>
          <div className={styles.top}>
            <b id="dk-title">Rubber duck mode</b>
            <span className={styles.sp} />
            <span className={styles.time}>{elapsed}</span>
            <button className={styles.x} type="button" onClick={close} aria-label="Close rubber duck mode">✕</button>
          </div>

          <div className={styles.bar} aria-hidden>
            {STEPS.map((S, j) => (
              <i key={S.k} className={j < st.i ? styles.on : j === st.i && !solved ? styles.cur : ''} />
            ))}
            <i className={inSummary ? styles.cur : ''} />
          </div>

          <div className={styles.body}>
            <div className={styles.duckRow}>
              <div ref={avRef} className={styles.av}><DuckSprite ripple={false} /></div>
              <div className={styles.q} aria-live="polite">{question}</div>
            </div>

            {!inSummary && !solved && (
              <>
                <p className={styles.stepN}>Question {st.i + 1} of {STEPS.length}</p>
                <p className={styles.hint}>{step.h}</p>
                <label htmlFor="dk-ta" className={styles.sr}>{step.q}</label>
                <textarea
                  ref={taRef}
                  id="dk-ta"
                  key={step.k}
                  className={styles.ta}
                  spellCheck={false}
                  placeholder={step.p}
                  value={st.a[step.k] || ''}
                  onChange={(e) => onInput(e.target.value)}
                />
                <p className={styles.say} aria-live="polite">{line}</p>
              </>
            )}

            {inSummary && (
              <div className={styles.sum}>
                <h4>Things to check next</h4>
                <p className={styles.m}>Picked from what you told me.</p>
                <ul className={styles.tips}>
                  {tipsFor(st.a).map((t) => <li key={t}>{t}</li>)}
                </ul>
                {filled > 0 && (
                  <>
                    <h4 style={{ marginTop: 22 }}>Your bug write-up</h4>
                    <p className={styles.m}>Paste it into an issue, a PR or a message to a teammate.</p>
                    <pre>{report(st.a)}</pre>
                  </>
                )}
                <p className={styles.private}>Nothing you typed leaves your browser.</p>
              </div>
            )}

            {solved && (
              <div className={styles.sum}>
                <p className={styles.m} style={{ marginTop: 14 }}>
                  Tip: write one line about the cause in the commit message. Future you will thank you.
                </p>
                {Object.keys(st.a).length > 0 && <pre>{report(st.a)}</pre>}
              </div>
            )}
          </div>

          <div className={styles.foot}>
            {!inSummary && !solved && (
              <>
                {st.i > 0 && <button className={styles.link} type="button" onClick={() => save({ ...st, i: st.i - 1 })}>Back</button>}
                <button className={styles.link} type="button" onClick={() => save({ ...st, i: st.i + 1 })}>Skip</button>
                <span className={styles.sp} />
                <button className={styles.link} type="button" onClick={markSolved}>I figured it out!</button>
                <button className={`${ui.btn} ${ui.btnPrimary}`} type="button" onClick={next}>
                  {st.i === STEPS.length - 1 ? 'Finish' : 'Next'}
                </button>
                <p className={styles.keys}>Ctrl or ⌘ + Enter for next. Your notes stay in this browser only.</p>
              </>
            )}
            {inSummary && (
              <>
                <button className={styles.link} type="button" onClick={() => save({ ...st, i: st.i - 1 })}>Back</button>
                <button className={styles.link} type="button" onClick={reset}>Start over</button>
                <span className={styles.sp} />
                {filled > 0 && <button className={styles.link} type="button" onClick={download}>Download .md</button>}
                {filled > 0 && (
                  <button className={`${ui.btn} ${ui.btnPrimary}`} type="button" onClick={copy}>
                    {copied ? 'Copied' : 'Copy write-up'}
                  </button>
                )}
              </>
            )}
            {solved && (
              <>
                <button className={styles.link} type="button" onClick={reset}>New bug</button>
                <span className={styles.sp} />
                {Object.keys(st.a).length > 0 && (
                  <button className={ui.btn} type="button" onClick={copy}>{copied ? 'Copied' : 'Copy notes'}</button>
                )}
                <button className={`${ui.btn} ${ui.btnPrimary}`} type="button" onClick={close}>Close</button>
              </>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
