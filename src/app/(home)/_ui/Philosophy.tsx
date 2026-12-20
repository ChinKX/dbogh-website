'use client';

import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { SectionHeader } from './SectionHeader';
import styles from './Philosophy.module.css';

export function Philosophy() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <SectionHeader index="01" label="HOW I THINK" />
      </motion.div>

      <motion.blockquote
        className={styles.quote}
        variants={fadeUp}
        transition={{ duration: 0.7 }}
      >
        <span className={styles.mark} aria-hidden>“</span>
        <span className={styles.first}>The best code is no code at all.</span>
        <span className={styles.second}>Every line you ship is a line you maintain.</span>
      </motion.blockquote>
    </motion.section>
  );
}
