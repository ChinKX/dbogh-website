/** Full years elapsed since the start of the given month (1–12). */
export function yearsSince(year: number, month: number, now = new Date()): number {
  const beforeAnniversary = now.getMonth() + 1 < month;
  return now.getFullYear() - year - (beforeAnniversary ? 1 : 0);
}
