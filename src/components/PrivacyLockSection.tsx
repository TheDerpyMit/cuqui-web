import { useEffect, useRef } from 'react';
import { motion, motionValue, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { LiveRelease } from '../hooks/useLatestRelease';
import { useMediaQuery } from '../hooks/useMediaQuery';

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Real WebGL GLSL cryptographic dot-matrix field that converges on lock closure
const FRAG_SRC = `
precision mediump float;

uniform vec2 u_res;
uniform float u_time;
uniform float u_lock;
uniform vec3 u_bg;
uniform vec3 u_ink;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);
  float dist = length(centered);

  // Fine cryptographic cell grid
  float gridSize = 26.0;
  vec2 cell = floor(gl_FragCoord.xy / gridSize);
  vec2 local = fract(gl_FragCoord.xy / gridSize) - 0.5;
  float dotMask = smoothstep(0.16, 0.05, length(local));

  // Pre-lock subtle hash shimmer that calms as u_lock -> 1.0
  float stepTime = floor(u_time * 7.0);
  float flicker = hash(cell + stepTime * 0.13);
  float activeNoise = mix(flicker, 0.35, smoothstep(0.2, 0.9, u_lock));

  // Crisp monochrome radial lock wave sweeping outward right as shackle closes
  float waveRadius = u_lock * 1.15;
  float wave = exp(-pow((dist - waveRadius) * 14.0, 2.0)) * smoothstep(0.05, 0.25, u_lock) * (1.0 - smoothstep(0.65, 1.0, u_lock));

  // Vignette keeps the center ultra-clean behind the typography
  float edgeFade = smoothstep(0.08, 0.55, dist) * (1.0 - smoothstep(0.65, 1.15, dist));
  float alpha = dotMask * (edgeFade * activeNoise * 0.13 + wave * 0.28);

  vec3 col = mix(u_bg, u_ink, clamp(alpha, 0.0, 0.32));
  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function PrivacyMatrixShader({
  bgHex,
  inkHex,
  lockProgress,
}: {
  bgHex: string;
  inkHex: string;
  lockProgress: MotionValue<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgRef = useRef(bgHex);
  const inkRef = useRef(inkHex);
  bgRef.current = bgHex;
  inkRef.current = inkHex;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uLock = gl.getUniformLocation(prog, 'u_lock');
    const uBg = gl.getUniformLocation(prog, 'u_bg');
    const uInk = gl.getUniformLocation(prog, 'u_ink');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let inView = false;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    const render = (now: number) => {
      if (inView) {
        const bg = hexToRgb(bgRef.current);
        const ink = hexToRgb(inkRef.current);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, reducedMotion ? 0 : now * 0.001);
        gl.uniform1f(uLock, lockProgress.get());
        gl.uniform3fv(uBg, bg);
        gl.uniform3fv(uInk, ink);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    render(0);
    if (!reducedMotion) raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [lockProgress]);

  return <canvas ref={canvasRef} className="privacy-shader-canvas" aria-hidden="true" />;
}

export function PrivacyLockSection({
  release,
  bgHex,
  inkHex,
}: {
  release: LiveRelease;
  bgHex: string;
  inkHex: string;
}) {
  const isCompact = useMediaQuery('(max-width: 720px)');
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 150, damping: 24, mass: 0.42 });
  const staticLock = useRef(motionValue(1)).current;

  // 1. Full-screen entrance (0.00 -> 0.34): Padlock is dead center, large, shackle open -> snaps shut
  const shackleY = useTransform(smooth, [0.06, 0.30], [-26, 0]);
  const lockBodyY = useTransform(smooth, [0.27, 0.32, 0.37], [0, 7, 0]);
  const shaderLock = useTransform(smooth, [0.26, 0.56], [0, 1]);

  // 2. After locking (0.36 -> 0.50): Padlock glides up & scales down cleanly BEFORE text appears
  const lockGroupScale = useTransform(smooth, [0, 0.36, 0.50], [1.95, 1.85, 0.88]);
  const lockGroupY = useTransform(smooth, [0, 0.36, 0.50], [135, 130, 0]);

  // 3. Smooth Apple-style optical blur-to-sharp reveal right after lock settles (0.48 -> 0.64)
  const copyOpacity = useTransform(smooth, [0.48, 0.62], [0, 1]);
  const copyY = useTransform(smooth, [0.48, 0.62], [22, 0]);
  const copyFilter = useTransform(smooth, [0.48, 0.62], ['blur(12px)', 'blur(0px)']);

  const pillarsOpacity = useTransform(smooth, [0.58, 0.72], [0, 1]);
  const pillarsY = useTransform(smooth, [0.58, 0.72], [18, 0]);
  const pillarsFilter = useTransform(smooth, [0.58, 0.72], ['blur(8px)', 'blur(0px)']);

  return (
    <section id="privacy" ref={trackRef} className="privacy-track" aria-labelledby="privacy-heading">
      <div className="privacy-sticky">
        <PrivacyMatrixShader bgHex={bgHex} inkHex={inkHex} lockProgress={isCompact ? staticLock : shaderLock} />

        <div className="container privacy-inner">
          {/* Pure Monochrome Apple-Style Scroll-Driven Padlock */}
          <motion.div
            className="privacy-lock-stage"
            style={isCompact ? { scale: 0.88, y: 0 } : { scale: lockGroupScale, y: lockGroupY }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 120 144" className="privacy-lock-svg" fill="none">
              <motion.g style={isCompact ? { y: 0 } : { y: shackleY }}>
                <path
                  d="M36 66 V42 C36 27.6 46.7 16 60 16 C73.3 16 84 27.6 84 42 V66"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
              </motion.g>

              <motion.g style={isCompact ? { y: 0 } : { y: lockBodyY }}>
                <rect
                  x="18"
                  y="60"
                  width="84"
                  height="68"
                  rx="18"
                  fill="var(--surface-elevated)"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <circle cx="60" cy="89" r="7.5" fill="currentColor" />
                <path d="M56.8 93 L55 108 H65 L63.2 93 Z" fill="currentColor" />
              </motion.g>
            </svg>
          </motion.div>

          {/* Optical Blur-to-Sharp Copy Reveal (zero cheesy badge or random ASCII) */}
          <motion.div
            className="privacy-copy"
            style={isCompact ? { opacity: 1, y: 0 } : { opacity: copyOpacity, y: copyY, filter: copyFilter }}
          >
            <h2 id="privacy-heading" className="privacy-title">
              Zero tracking. Completely <em>open source</em>.
            </h2>
            <p className="privacy-callout">
              Don&apos;t trust our release? Build Cuqui yourself.
            </p>
            <p className="privacy-sub">
              Every line of Cuqui&apos;s Gecko overlay and WebUI is public on GitHub. No accounts, no telemetry
              pipelines, and no hidden cloud sync.
            </p>
          </motion.div>

          <motion.div
            className="privacy-pillars"
            style={isCompact ? { opacity: 1, y: 0 } : { opacity: pillarsOpacity, y: pillarsY, filter: pillarsFilter }}
          >
            <div className="privacy-pillar">
              <h3>100% Open Source</h3>
              <p>Inspect every commit, patch, and build script under MPL-2.0 on GitHub.</p>
            </div>
            <div className="privacy-pillar">
              <h3>Zero Tracking</h3>
              <p>Local IndexedDB profiles, offline bangs, offline quotes, and no telemetry.</p>
            </div>
            <div className="privacy-pillar">
              <h3>SHA-256 Verified</h3>
              <p>Built-in updates verify every installer against its published release digest.</p>
            </div>
          </motion.div>

          <motion.div
            className="privacy-actions"
            style={isCompact ? { opacity: 1, y: 0 } : { opacity: pillarsOpacity, y: pillarsY }}
          >
            <a href="#download" className="btn btn-primary btn-lg">
              Build Cuqui yourself
              <ArrowRight size={16} />
            </a>
            <a
              href={release.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-lg"
            >
              Inspect source code
              <ArrowUpRight size={16} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
