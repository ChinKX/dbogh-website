'use client';

import { openDuck } from './events';

interface DuckButtonProps {
  className?: string;
  children: React.ReactNode;
}

export function DuckButton({ className, children }: DuckButtonProps) {
  return (
    <button type="button" className={className} onClick={openDuck}>
      {children}
    </button>
  );
}
