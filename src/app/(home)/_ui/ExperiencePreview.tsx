'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { experiencePreview } from '@/data/experience';
import { SectionHeader } from './SectionHeader';
import styles from './ExperiencePreview.module.css';
import linkStyles from './ProjectsPreview.module.css';

const MotionLink = motion.create(Link);

export function ExperiencePreview() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <SectionHeader index="04" label="WHERE I'VE WORKED" />
      </motion.div>

      <motion.ul className={styles.list} variants={staggerContainer}>
        {experiencePreview.map((role) => (
          <motion.li
            key={role.company}
            className={styles.row}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <span className={styles.period}>{role.period}</span>
            <div className={styles.company}>
              {role.logo && (
                <span className={styles.logoWrap}>
                  <img src={role.logo} alt="" className={styles.logo} />
                </span>
              )}
              <h3 className={styles.name}>{role.company}</h3>
            </div>
            <div className={styles.meta}>
              <span className={styles.title}>{role.title}</span>
              {role.tagline && <span className={styles.tagline}>{role.tagline}</span>}
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <MotionLink
        href="/experience"
        className={linkStyles.link}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        View full journey <ArrowRight size={16} aria-hidden />
      </MotionLink>
    </motion.section>
  );
}
