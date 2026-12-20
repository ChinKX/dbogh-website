'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/platform/lib/motion';
import { projectsPreview } from '@/data/projects';
import { SectionHeader } from './SectionHeader';
import styles from './ProjectsPreview.module.css';

const MotionLink = motion.create(Link);

export function ProjectsPreview() {
  return (
    <motion.section
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <SectionHeader index="03" label="WHAT I'VE BUILT" />
      </motion.div>

      <motion.ul className={styles.list} variants={staggerContainer}>
        {projectsPreview.map((project) => (
          <motion.li key={project.name} variants={fadeUp} transition={{ duration: 0.5 }}>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.row}
            >
              <div className={styles.logoWrap}>
                {project.logo && <img src={project.logo} alt="" className={styles.logo} />}
              </div>
              <div className={styles.main}>
                <h3 className={styles.name}>{project.name}</h3>
                <p className={styles.description}>{project.description}</p>
              </div>
              <ul className={styles.stack}>
                {project.stack.slice(0, 4).map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <ArrowUpRight className={styles.arrow} size={28} aria-hidden />
            </a>
          </motion.li>
        ))}
      </motion.ul>

      <MotionLink
        href="/projects"
        className={styles.link}
        variants={fadeUp}
        transition={{ duration: 0.5 }}
      >
        See all projects <ArrowRight size={16} aria-hidden />
      </MotionLink>
    </motion.section>
  );
}
