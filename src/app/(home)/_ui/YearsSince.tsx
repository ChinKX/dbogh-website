'use client';

import { useEffect, useState } from 'react';
import { yearsSince } from '@/shared/yearsSince';

interface YearsSinceProps {
  year: number;
  month: number;
  /** Value at build time. The site is a static export, so this can be out of date. */
  initial: number;
}

/** Renders e.g. "6+", recalculated in the browser so it stays right between deploys. */
export function YearsSince({ year, month, initial }: YearsSinceProps) {
  const [years, setYears] = useState(initial);

  useEffect(() => setYears(yearsSince(year, month)), [year, month]);

  return <>{`${years}+`}</>;
}
