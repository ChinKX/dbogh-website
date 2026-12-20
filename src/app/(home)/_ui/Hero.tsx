'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/platform/components/Button';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.section}>
      <motion.div
        className={styles.content}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.p className={styles.eyebrow} variants={fadeUp} transition={{ duration: 0.5 }}>
          <span className={styles.dot} aria-hidden />
          DREAM BIG OR GO HOME
        </motion.p>

        <motion.h1 className={styles.heading} variants={fadeUp} transition={{ duration: 0.7 }}>
          <span className={styles.hello}>Hi, I&apos;m Kai.</span>
          <span className={styles.line}>
            A software developer who crafts with <em className={styles.accent}>intent.</em>
          </span>
        </motion.h1>

        <motion.div className={styles.footer} variants={fadeUp} transition={{ duration: 0.5 }}>
          <p className={styles.subtitle}>
            I build digital products that merge thoughtful design with robust engineering
            — from concept to production.
          </p>
          <Button
            variant="primary"
            className={styles.cta}
            icon={<ArrowRight size={18} aria-hidden />}
            href="mailto:kxiang168@gmail.com"
          >
            Get in touch
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
