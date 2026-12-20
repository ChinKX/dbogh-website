/** Rubber duck debugging script — copied from the template. */
export interface DuckStep {
  k: string;
  q: string;
  h: string;
  p: string;
}

export const STEPS: DuckStep[] = [
  { k: 'goal', q: 'What are you trying to do?', h: "One or two sentences, the way you'd tell a teammate.", p: "Save the user's profile after they edit their name." },
  { k: 'expected', q: 'What did you expect to happen?', h: 'Be exact. What should the screen, the response or the data look like?', p: 'The new name shows on the profile page.' },
  { k: 'actual', q: 'What happens instead?', h: 'Paste the exact error message, status code or what you see.', p: "TypeError: Cannot read properties of undefined (reading 'id')" },
  { k: 'changed', q: 'When did it last work, and what changed since?', h: 'A deploy, a package update, a new branch, different data, another device?', p: 'It worked yesterday. Today I bumped the API client.' },
  { k: 'repro', q: "What's the smallest way to make it happen?", h: 'Steps, an input or a test case. If it only happens sometimes, say when.', p: '1. Log in  2. Edit name  3. Press Save' },
  { k: 'walk', q: 'Now walk me through the code, line by line.', h: 'Say what each line should do. Bugs often show up right here, while you explain.', p: 'handleSave reads the form, then calls updateUser(user.id, ...)' },
  { k: 'assume', q: "What are you assuming that you haven't checked yet?", h: 'Values, types, env vars, the order things run in. Pick one and log it.', p: "I'm assuming user is loaded before Save is pressed." },
];

export const LABEL: Record<string, string> = {
  goal: 'Goal',
  expected: 'Expected',
  actual: 'Actual',
  changed: 'Last worked / what changed',
  repro: 'Steps to reproduce',
  walk: 'Walkthrough notes',
  assume: 'Unchecked assumptions',
};

export const NODS = ['Mm-hm.', 'Go on.', 'Quack. Keep going.', 'Interesting...', "I'm listening.", 'Slowly now.', 'Ooh, say that part again.'];
export const AFTER = ['Got it.', 'Makes sense.', "Hmm, that's a clue.", 'Okay. Next one.', 'Good, that narrows it down.', 'Often the bug hides right there.', 'Nice. Almost done.'];

export const TIPS: [RegExp, string][] = [
  [/undefined|null|cannot read prop|nil\b/i, 'A value is missing. Log it right before the line that fails, then follow it back to where it should be set.'],
  [/cors|access-control/i, "CORS comes from the server's response headers. Check the allowed origin and the OPTIONS (preflight) response."],
  [/async|await|promise|\.then\(|race/i, "Look for a missing await or a promise that isn't returned. Things may run in a different order than you think."],
  [/works (on my|locally)|locally|in prod|production|staging|on ci\b/i, 'If it works in one place but not another, compare env vars, config, data and versions between the two.'],
  [/useeffect|usestate|re-?render|stale|hook/i, 'In React, check effect dependencies and stale closures. Log the value inside the handler, not outside.'],
  [/401|403|unauthori[sz]ed|forbidden|token|jwt|session/i, 'Check the token: is it sent, expired, or from another environment?'],
  [/404|not found|route|endpoint/i, 'Check the exact URL and method the request uses, including the base path and trailing slash.'],
  [/500|internal server|stack ?trace|exception/i, 'Find the server log for that exact request. The real error is usually there.'],
  [/timezone|time zone|\bdate\b|utc|moment|dayjs/i, 'Dates: check time zones, and whether the value is a string, a Date or a timestamp.'],
  [/cache|cached|old version|stale data/i, 'Rule out caching: hard refresh, clear the build cache, check CDN and HTTP cache headers.'],
  [/type ?error|is not a function|typeof|shape|schema/i, 'Check the real shape of the data at runtime. It may not match the type you expect.'],
  [/index|off by one|length|loop|\[0\]/i, 'Check loop bounds and the first and last items. Off by one errors hide at the edges.'],
  [/\benv\b|\.env|environment variable|config/i, 'Print the loaded config at startup to confirm which values are really used.'],
  [/migration|column|sql|query|postgres|mongo/i, 'Compare the database schema in this environment with what the code expects.'],
  [/update|upgrade|bump|version|package|dependency/i, "Read the changelog of what you upgraded, or pin the old version to confirm it's the cause."],
  [/sometimes|random|flaky|intermittent/i, 'Flaky bugs are often timing or shared state. Try running it many times, or slow one side down on purpose.'],
];

export function tipsFor(a: Record<string, string>): string[] {
  const all = Object.values(a).join('\n');
  const out: string[] = [];
  TIPS.forEach(([re, tip]) => {
    if (re.test(all) && out.length < 5) out.push(tip);
  });
  if (!a.repro) out.push('Write down the smallest steps that cause it. A reliable repro is half the fix.');
  out.push('Change one thing at a time, and note what you tried.');
  return out;
}

export function report(a: Record<string, string>): string {
  const L = ['## Bug report', ''];
  STEPS.forEach((S) => {
    const v = (a[S.k] || '').trim();
    if (v) L.push(`**${LABEL[S.k]}:**`, v, '');
  });
  L.push('_Talked through with Itty the rubber duck_');
  return L.join('\n');
}
