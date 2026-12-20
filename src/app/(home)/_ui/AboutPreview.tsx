'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { aboutStats } from '@/data/about';
import { SectionHeader } from './SectionHeader';
import styles from './AboutPreview.module.css';
import linkStyles from './ProjectsPreview.module.css';

const MotionLink = motion.create(Link);

export function AboutPreview() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <SectionHeader index="05" label="ABOUT ME" />
      </motion.div>

      <motion.dl className={styles.stats} variants={staggerContainer}>
        {aboutStats.map((stat) => (
          <motion.div
            key={stat.label}
            className={styles.statBlock}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <dt className={styles.statLabel}>{stat.label}</dt>
            <dd className={styles.statValue}>{stat.value}</dd>
          </motion.div>
        ))}
      </motion.dl>

      <MotionLink
        href="/about"
        className={linkStyles.link}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        More about me <ArrowRight size={16} aria-hidden />
      </MotionLink>
    </motion.section>
  );
}
