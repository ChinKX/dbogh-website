'use client';

import { motion } from 'framer-motion';
import { Icon } from '@/platform/components/Icon';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { tiles } from '../_data/content';
import { SectionHeader } from './SectionHeader';
import styles from './BentoGrid.module.css';

export function BentoGrid() {
  return (
    <section className={styles.section}>
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.5 }}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader index="02" label="WHAT I BRING" />
      </motion.div>

      <div className={styles.layout}>
        <motion.h2
          className={styles.title}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          variants={fadeUp}
          transition={{ duration: 0.6 }}
        >
          Built different, <em>by design.</em>
        </motion.h2>

        <motion.ol
          className={styles.list}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={staggerContainer}
        >
          {tiles.map((tile, i) => (
            <motion.li
              key={tile.label}
              className={styles.row}
              variants={fadeUp}
              transition={{ duration: 0.5 }}
            >
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <div className={styles.body}>
                <span className={styles.label}>
                  <Icon icon={tile.icon} size={16} />
                  {tile.label}
                </span>
                <h3 className={styles.heading}>{tile.heading.replace('\n', ' ')}</h3>
                <p className={styles.description}>{tile.description}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
