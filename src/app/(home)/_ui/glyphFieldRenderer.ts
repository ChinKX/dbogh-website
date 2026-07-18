/**
 * Framework-agnostic controller for the animated glyph-field background.
 *
 * Owns the WebGL context, the glyph atlas, grid geometry, the animation loop,
 * and every DOM listener (pointer, resize, visibility, WebGL context-loss).
 * React only mounts and disposes it — see GlyphField.tsx. Keeping the renderer
 * out of the component makes it independently testable and keeps the effect a
 * one-liner.
 *
 * If WebGL is unavailable, or a shader fails to compile/link, `createGlyphField`
 * tears itself down and the CSS gradient mesh in GlyphField.module.css remains
 * as the static fallback.
 */

const GLYPHS = ['{', '}', ';', '/', '<', '>', '•', '~', 'D', 'B', 'O', 'G', 'H'];

const MAX_DPR = 2;
const POINT_BASE_PX = 15; // base point size in css px, before dpr scaling
const CURSOR_GLOW_MS = 2000; // glow follows the cursor this long after it moves
// self-drift of the glow hotspot when the cursor is idle
const DRIFT = { ampX: 0.55, ampY: 0.42, freqX: 0.35, freqY: 0.27, phaseY: 1.3 };

// glyph spacing in css px — a touch wider on small screens to keep glyphs legible
function spacingFor(width: number) {
  return width < 640 ? 32 : 30;
}

// Deterministic per-cell pseudo-random (integer hash → [0,1)). Using this
// instead of Math.random() keeps each cell's glyph/seed stable across resizes,
// so the pattern no longer reshuffles when the window is dragged.
function cellRand(ix: number, iy: number, salt: number) {
  let h =
    (Math.imul(ix, 374761393) +
      Math.imul(iy, 668265263) +
      Math.imul(salt, 2246822519)) >>>
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const VERT = `
attribute vec2 a_pos;
attribute float a_glyph;
attribute float a_seed;
uniform float u_time;
uniform vec2 u_mouse;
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
  // u_base already folds in devicePixelRatio (POINT_BASE_PX * dpr)
  gl_PointSize = u_base * (0.6 + inten * 1.1);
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
  // Warm DBOGH palette. charcoal mirrors --color-text-primary (#1c1c1c);
  // coral/violet are the brand accents (no CSS token equivalent — a GLSL
  // string can't read a CSS var, so they live here by necessity).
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

// Returns the compiled shader, or null if compilation failed (logged).
function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('GlyphField shader error', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

// Resolve the monospace family from the --font-geist-mono CSS variable that
// next/font registers on <html>. The literal "Geist Mono" is never a real
// family name, so a canvas font string must use the generated variable instead.
function atlasFontFamily() {
  if (typeof getComputedStyle === 'function') {
    const v = getComputedStyle(document.documentElement)
      .getPropertyValue('--font-geist-mono')
      .trim();
    if (v) return `${v}, ui-monospace, monospace`;
  }
  return 'ui-monospace, monospace';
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
  c.font = `600 ${Math.round(cell * 0.6)}px ${atlasFontFamily()}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  GLYPHS.forEach((g, i) => {
    c.fillText(g, (i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2);
  });
  return { canvas: cv, cols, rows };
}

export interface GlyphFieldController {
  dispose: () => void;
}

export function createGlyphField(
  canvas: HTMLCanvasElement,
  opts: { reduce: boolean },
): GlyphFieldController {
  const { reduce } = opts;

  let gl!: WebGLRenderingContext;
  let prog!: WebGLProgram;
  let tex: WebGLTexture | null = null;
  let buf: WebGLBuffer | null = null;
  let uniforms!: {
    time: WebGLUniformLocation | null;
    mouse: WebGLUniformLocation | null;
    base: WebGLUniformLocation | null;
    gcount: WebGLUniformLocation | null;
    atlas: WebGLUniformLocation | null;
    cols: WebGLUniformLocation | null;
    rows: WebGLUniformLocation | null;
  };
  let attribs!: { pos: number; glyph: number; seed: number };

  let dpr = 1;
  let atlasCols = 0;
  let atlasRows = 0;
  let count = 0;
  let raf = 0;
  let resizeRaf = 0;
  let running = false;
  let initialized = false;
  let disposed = false;
  let mouse: [number, number] = [0, 0];
  let lastMove = -Infinity;

  function initGL(): boolean {
    const ctx = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!ctx) {
      console.warn('GlyphField: WebGL unavailable');
      return false;
    }
    gl = ctx;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;

    prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    // Shaders are flagged for deletion now; the linked program keeps them alive
    // until it is itself deleted, so this frees them without leaking per restore.
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('GlyphField program link error', gl.getProgramInfoLog(prog));
      return false;
    }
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

    attribs = {
      pos: gl.getAttribLocation(prog, 'a_pos'),
      glyph: gl.getAttribLocation(prog, 'a_glyph'),
      seed: gl.getAttribLocation(prog, 'a_seed'),
    };
    uniforms = {
      time: gl.getUniformLocation(prog, 'u_time'),
      mouse: gl.getUniformLocation(prog, 'u_mouse'),
      base: gl.getUniformLocation(prog, 'u_base'),
      gcount: gl.getUniformLocation(prog, 'u_gcount'),
      atlas: gl.getUniformLocation(prog, 'u_atlas'),
      cols: gl.getUniformLocation(prog, 'u_cols'),
      rows: gl.getUniformLocation(prog, 'u_rows'),
    };
    buf = gl.createBuffer();

    // Constant uniforms: uploaded once here instead of every frame.
    gl.uniform1f(uniforms.gcount, GLYPHS.length);
    gl.uniform1i(uniforms.atlas, 0);
    gl.uniform1f(uniforms.cols, atlasCols);
    gl.uniform1f(uniforms.rows, atlasRows);

    initialized = true;
    return true;
  }

  // Re-bake the atlas texture once webfonts are ready (the first bake at init
  // may have used the fallback family). Glyph count is unchanged, so geometry
  // and the constant col/row uniforms stay valid.
  function refreshAtlasWhenFontsReady() {
    if (typeof document === 'undefined' || !document.fonts?.ready) return;
    document.fonts.ready.then(() => {
      if (disposed || !initialized || !tex) return;
      const atlas = buildAtlas();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
      if (reduce) draw(performance.now()); // no loop in reduced-motion to pick it up
    });
  }

  function buildGrid() {
    // Recompute dpr on every (re)build so moving the window between displays of
    // different pixel density re-scales the backing store correctly.
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);

    const spacing = spacingFor(w);
    const cols = Math.ceil(w / spacing);
    const rows = Math.ceil(h / spacing);
    const data = new Float32Array(cols * rows * 4);
    let o = 0;
    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        const px = ix * spacing + spacing / 2;
        const py = iy * spacing + spacing / 2;
        data[o++] = (px / w) * 2 - 1;
        data[o++] = 1 - (py / h) * 2;
        data[o++] = Math.floor(cellRand(ix, iy, 0) * GLYPHS.length);
        data[o++] = cellRand(ix, iy, 1);
      }
    }
    count = cols * rows;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = 4 * 4;
    gl.enableVertexAttribArray(attribs.pos);
    gl.vertexAttribPointer(attribs.pos, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(attribs.glyph);
    gl.vertexAttribPointer(attribs.glyph, 1, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(attribs.seed);
    gl.vertexAttribPointer(attribs.seed, 1, gl.FLOAT, false, stride, 12);

    // dpr-dependent, so it belongs here (once per resize) not per frame.
    gl.uniform1f(uniforms.base, POINT_BASE_PX * dpr);
  }

  function draw(t: number) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    const now = reduce ? 0 : t * 0.001;
    // glow follows the cursor for CURSOR_GLOW_MS after it moves, else drifts
    let gx: number;
    let gy: number;
    if (!reduce && t - lastMove < CURSOR_GLOW_MS) {
      gx = mouse[0];
      gy = mouse[1];
    } else {
      gx = DRIFT.ampX * Math.sin(now * DRIFT.freqX);
      gy = DRIFT.ampY * Math.sin(now * DRIFT.freqY + DRIFT.phaseY);
    }
    gl.uniform1f(uniforms.time, now);
    gl.uniform2f(uniforms.mouse, gx, gy);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function loop(t: number) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || disposed) return;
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
  // mouseout bubbles from every child, so guard on relatedTarget === null,
  // which is only true when the pointer actually leaves the window.
  const onLeave = (e: MouseEvent) => {
    if (e.relatedTarget === null) lastMove = -Infinity;
  };
  const onResize = () => {
    // Coalesce resize bursts (a drag fires dozens/sec) into one rebuild per frame.
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      buildGrid();
      if (reduce) draw(performance.now()); // no loop in reduced-motion to redraw
    });
  };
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

  function dispose() {
    disposed = true;
    stop();
    cancelAnimationFrame(resizeRaf);
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseout', onLeave);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    if (initialized) {
      gl.deleteBuffer(buf);
      gl.deleteTexture(tex);
      gl.deleteProgram(prog);
    }
  }

  // --- mount ---
  if (!initGL()) return { dispose };
  buildGrid();
  start();
  refreshAtlasWhenFontsReady();

  if (!reduce) {
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseout', onLeave);
  }
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return { dispose };
}
