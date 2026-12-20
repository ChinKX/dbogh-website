'use client';

import { motion } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'section';
  delay?: number;
}

/** Fade-up on scroll. Reduced motion is honoured globally via <MotionConfig>. */
export function Reveal({ children, className, as = 'div', delay = 0 }: RevealProps) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1], delay }}
    >
      {children}
    </Tag>
  );
}
