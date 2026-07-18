'use client';

/**
 * Animated glyph-field background for the home page. A viewport-fixed WebGL layer
 * that renders a grid of monospace glyph point-sprites (sampling a glyph-atlas
 * texture) whose size / opacity / colour / character are driven by an always-on
 * wave, a travelling band, and a self-drifting glow hotspot. The real cursor takes
 * over the glow for 2s when moved. Reskinned to the warm DBOGH palette.
 *
 * Sits behind <main> (z-index -1); content sections with their own surfaces float
 * on top. The warm gradient mesh + readability halo live in GlyphField.module.css
 * (and double as the static fallback when WebGL is unavailable). All the WebGL
 * work lives in the framework-agnostic controller in glyphFieldRenderer.ts — this
 * component only wires it to the canvas element's lifecycle.
 */

import { useEffect, useRef } from 'react';
import styles from './GlyphField.module.css';
import { createGlyphField } from './glyphFieldRenderer';

export function GlyphField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const field = createGlyphField(canvas, { reduce });
    return () => field.dispose();
  }, []);

  return (
    <div className={styles.field} aria-hidden>
      <canvas ref={ref} className={styles.canvas} />
      <div className={styles.halo} />
    </div>
  );
}
