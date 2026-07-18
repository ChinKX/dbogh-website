'use client';

/**
 * Animated glyph-field background for the home page. A viewport-fixed WebGL layer
 * that renders a grid of monospace glyph point-sprites (sampling a glyph-atlas
 * texture) whose size / opacity / colour / character are driven by an always-on
 * wave, a travelling band, and a self-drifting glow hotspot. The real cursor takes
 * over the glow for 2s when moved. Reskinned to the warm DBOGH palette.
 *
 * Sits behind <main> (z-index -1); content sections with their own surfaces float
 * on top. The warm gradient mesh + readability halo live in GlyphField.module.css.
 */

import { useEffect, useRef } from 'react';
import styles from './GlyphField.module.css';

const GLYPHS = ['{', '}', ';', '/', '<', '>', '•', '~', 'D', 'B', 'O', 'G', 'H'];
const MAX_DPR = 2;

// glyph spacing in css px — a touch wider on small screens to keep glyphs legible
function spacingFor(width: number) {
  return width < 640 ? 32 : 30;
}

const VERT = `
attribute vec2 a_pos;
attribute float a_glyph;
attribute float a_seed;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_dpr;
uniform float u_base;
uniform float u_gcount;
varying float v_int;
varying float v_glyph;
varying float v_hue;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  float w = 0.5 + 0.5 * sin(a_pos.x * 2.5 + a_pos.y * 1.5 - u_time * 1.4 + a_seed * 3.0);
  float band = 0.5 + 0.5 * sin((a_pos.x * 1.2 + a_pos.y) * 2.0 + u_time * 1.7);
  float amb = 0.08 + 0.72 * w * w + 0.20 * smoothstep(0.55, 1.0, band);
  float glow = smoothstep(0.5, 0.0, distance(a_pos, u_mouse));
  float inten = clamp(amb + glow, 0.0, 1.0);
  v_int = inten;
  v_hue = fract(a_seed + a_pos.x * 0.2);
  float active = step(0.45, inten);
  v_glyph = mod(a_glyph + active * floor(u_time * 3.5 + a_seed * 11.0), u_gcount);
  gl_PointSize = (u_base * (0.6 + inten * 1.1)) * u_dpr;
}
`;

const FRAG = `
precision mediump float;
uniform sampler2D u_atlas;
uniform float u_cols;
uniform float u_rows;
varying float v_int;
varying float v_glyph;
varying float v_hue;
void main() {
  float col = mod(v_glyph, u_cols);
  float row = floor(v_glyph / u_cols);
  vec2 cell = vec2(1.0 / u_cols, 1.0 / u_rows);
  vec2 uv = (vec2(col, row) + gl_PointCoord) * cell;
  float a = texture2D(u_atlas, uv).a;
  vec3 charcoal = vec3(0.13);
  vec3 coral = vec3(0.90, 0.42, 0.34);
  vec3 violet = vec3(0.55, 0.44, 0.86);
  vec3 accent = mix(coral, violet, v_hue);
  vec3 color = mix(charcoal, accent, smoothstep(0.2, 0.7, v_int));
  float alpha = a * (0.12 + v_int * 0.85);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('GlyphField shader error', gl.getShaderInfoLog(s));
  }
  return s;
}

function buildAtlas() {
  const cell = 48;
  const cols = 5;
  const rows = Math.ceil(GLYPHS.length / cols);
  const cv = document.createElement('canvas');
  cv.width = cols * cell;
  cv.height = rows * cell;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#fff';
  c.font = `600 ${Math.round(cell * 0.6)}px "Geist Mono", ui-monospace, monospace`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  GLYPHS.forEach((g, i) => {
    c.fillText(g, (i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2);
  });
  return { canvas: cv, cols, rows };
}

export function GlyphField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const cv: HTMLCanvasElement = canvas;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    let gl: WebGLRenderingContext;
    let prog: WebGLProgram;
    let tex: WebGLTexture | null = null;
    let buf: WebGLBuffer | null = null;
    let atlasCols = 5;
    let atlasRows = 3;
    let count = 0;
    let raf = 0;
    let running = false;
    let mouse: [number, number] = [0, 0];
    let lastMove = -99999;
    let loc: Record<string, WebGLUniformLocation | null> = {};
    let attr: Record<string, number> = {};

    function initGL(): boolean {
      const ctx = cv.getContext('webgl', { alpha: true, premultipliedAlpha: false });
      if (!ctx) {
        console.warn('GlyphField: WebGL unavailable');
        return false;
      }
      gl = ctx;

      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const atlas = buildAtlas();
      atlasCols = atlas.cols;
      atlasRows = atlas.rows;
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      attr = {
        pos: gl.getAttribLocation(prog, 'a_pos'),
        glyph: gl.getAttribLocation(prog, 'a_glyph'),
        seed: gl.getAttribLocation(prog, 'a_seed'),
      };
      loc = {
        time: gl.getUniformLocation(prog, 'u_time'),
        mouse: gl.getUniformLocation(prog, 'u_mouse'),
        dpr: gl.getUniformLocation(prog, 'u_dpr'),
        base: gl.getUniformLocation(prog, 'u_base'),
        gcount: gl.getUniformLocation(prog, 'u_gcount'),
        atlas: gl.getUniformLocation(prog, 'u_atlas'),
        cols: gl.getUniformLocation(prog, 'u_cols'),
        rows: gl.getUniformLocation(prog, 'u_rows'),
      };
      buf = gl.createBuffer();
      return true;
    }

    function buildGrid() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      gl.viewport(0, 0, cv.width, cv.height);

      const spacing = spacingFor(w);
      const cols = Math.ceil(w / spacing);
      const rows = Math.ceil(h / spacing);
      const data: number[] = [];
      for (let iy = 0; iy < rows; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          const px = ix * spacing + spacing / 2;
          const py = iy * spacing + spacing / 2;
          data.push(
            (px / w) * 2 - 1,
            1 - (py / h) * 2,
            Math.floor(Math.random() * GLYPHS.length),
            Math.random()
          );
        }
      }
      count = data.length / 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      const stride = 4 * 4;
      gl.enableVertexAttribArray(attr.pos);
      gl.vertexAttribPointer(attr.pos, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(attr.glyph);
      gl.vertexAttribPointer(attr.glyph, 1, gl.FLOAT, false, stride, 8);
      gl.enableVertexAttribArray(attr.seed);
      gl.vertexAttribPointer(attr.seed, 1, gl.FLOAT, false, stride, 12);
    }

    function draw(t: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      const now = reduce ? 0 : t * 0.001;
      // glow follows the cursor for 2s after it moves, else drifts on its own
      let gx: number;
      let gy: number;
      if (!reduce && t - lastMove < 2000) {
        gx = mouse[0];
        gy = mouse[1];
      } else {
        gx = 0.55 * Math.sin(now * 0.35);
        gy = 0.42 * Math.sin(now * 0.27 + 1.3);
      }
      gl.uniform1f(loc.time as WebGLUniformLocation, now);
      gl.uniform2f(loc.mouse as WebGLUniformLocation, gx, gy);
      gl.uniform1f(loc.dpr as WebGLUniformLocation, dpr);
      gl.uniform1f(loc.base as WebGLUniformLocation, 15);
      gl.uniform1f(loc.gcount as WebGLUniformLocation, GLYPHS.length);
      gl.uniform1i(loc.atlas as WebGLUniformLocation, 0);
      gl.uniform1f(loc.cols as WebGLUniformLocation, atlasCols);
      gl.uniform1f(loc.rows as WebGLUniformLocation, atlasRows);
      gl.drawArrays(gl.POINTS, 0, count);
    }

    function loop(t: number) {
      draw(t);
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running) return;
      running = true;
      if (reduce) draw(performance.now());
      else raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    const onMove = (e: MouseEvent) => {
      mouse = [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2];
      lastMove = performance.now();
    };
    const onLeave = () => {
      lastMove = -99999;
    };
    const onResize = () => buildGrid();
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
    };
    const onRestored = () => {
      if (initGL()) {
        buildGrid();
        start();
      }
    };

    if (!initGL()) return;
    buildGrid();
    start();

    if (!reduce) {
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseout', onLeave);
    }
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    cv.addEventListener('webglcontextlost', onLost);
    cv.addEventListener('webglcontextrestored', onRestored);

    return () => {
      stop();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseout', onLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      cv.removeEventListener('webglcontextlost', onLost);
      cv.removeEventListener('webglcontextrestored', onRestored);
      if (gl!) {
        gl.deleteBuffer(buf);
        gl.deleteTexture(tex);
        gl.deleteProgram(prog);
      }
    };
  }, []);

  return (
    <div className={styles.field} aria-hidden>
      <canvas ref={ref} className={styles.canvas} />
      <div className={styles.halo} />
    </div>
  );
}
