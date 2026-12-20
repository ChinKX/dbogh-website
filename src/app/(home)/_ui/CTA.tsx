'use client';

import { motion } from 'framer-motion';
import { Mail, FileText } from 'lucide-react';
import { Button } from '@/platform/components/Button';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { SectionHeader } from './SectionHeader';
import styles from './CTA.module.css';

export function CTA() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <SectionHeader index="06" label="LET'S BUILD SOMETHING" inverse />
      </motion.div>

      <motion.h2 className={styles.heading} variants={fadeUp} transition={{ duration: 0.7 }}>
        <span>Got an idea?</span>
        <span>
          Let&apos;s make it <em className={styles.accent}>real.</em>
        </span>
      </motion.h2>

      <motion.div className={styles.footer} variants={fadeUp} transition={{ duration: 0.5 }}>
        <p className={styles.subtitle}>
          I&apos;m always open to interesting projects, collaborations, and conversations
          about technology that pushes boundaries.
        </p>
        <div className={styles.buttons}>
          <Button
            variant="surface"
            className={styles.primaryButton}
            icon={<Mail size={18} aria-hidden />}
            href="mailto:kxiang168@gmail.com"
          >
            Say hello
          </Button>
          <Button
            variant="ghost"
            className={styles.secondaryButton}
            icon={<FileText size={18} aria-hidden />}
            href="/about"
          >
            View resume
          </Button>
        </div>
      </motion.div>
    </motion.section>
  );
}
