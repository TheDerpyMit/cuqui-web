import { useEffect, useRef } from 'react';

interface HeroCursorShaderProps {
  colors: [string, string, string, string];
  isDark: boolean;
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Subtle, silk-smooth cursor-reactive GLSL shader tinted strictly to the active Cuqui theme
const FRAG_SRC = `
precision mediump float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform float u_dark;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);

  vec2 p = uv;
  p.x *= aspect;

  vec2 m = u_mouse;
  m.x *= aspect;

  float dist = length(p - m);
  float influence = exp(-dist * dist * 5.2) * u_hover;

  // Gentle cursor displacement of silk coordinates
  vec2 dir = (p - m) / (dist + 0.25);
  vec2 warped = uv + dir * influence * 0.045;

  float t = u_time * 0.22;
  float n1 = noise(warped * 2.6 + vec2(t, -t * 0.7));
  float n2 = noise(warped * 4.4 - vec2(t * 0.6, t * 0.85) + n1 * 0.65);

  float wave = smoothstep(0.18, 0.85, 0.55 * n1 + 0.45 * n2);

  // Subtle base blend that stays calm behind the Newsreader headline
  vec3 col = mix(u_c0, u_c1, wave * (u_dark > 0.5 ? 0.55 : 0.48));
  col = mix(col, u_c2, smoothstep(0.45, 0.95, n2) * (u_dark > 0.5 ? 0.26 : 0.22));

  // Soft warm accent bloom following the cursor
  float cursorGlow = exp(-dist * dist * 3.8) * u_hover;
  float ring = exp(-pow((dist - 0.14) * 9.5, 2.0)) * u_hover * 0.16;
  col = mix(col, u_c3, clamp(cursorGlow * (u_dark > 0.5 ? 0.24 : 0.18) + ring, 0.0, 0.32));

  // Keep bottom edge seamlessly blended into solid page background
  float bottomFade = smoothstep(0.0, 0.26, uv.y);
  col = mix(u_c0, col, bottomFade);

  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function HeroCursorShader({ colors, isDark }: HeroCursorShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef(colors);
  const darkRef = useRef(isDark);
  colorsRef.current = colors;
  darkRef.current = isDark;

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
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uHover = gl.getUniformLocation(prog, 'u_hover');
    const uC0 = gl.getUniformLocation(prog, 'u_c0');
    const uC1 = gl.getUniformLocation(prog, 'u_c1');
    const uC2 = gl.getUniformLocation(prog, 'u_c2');
    const uC3 = gl.getUniformLocation(prog, 'u_c3');
    const uDark = gl.getUniformLocation(prog, 'u_dark');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const mouse = { tx: 0.5, ty: 0.55, x: 0.5, y: 0.55, targetHover: 0.35, hover: 0.35 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1 - (e.clientY - rect.top) / rect.height;
      if (nx >= -0.1 && nx <= 1.1 && ny >= -0.1 && ny <= 1.1) {
        mouse.tx = Math.max(0, Math.min(1, nx));
        mouse.ty = Math.max(0, Math.min(1, ny));
        mouse.targetHover = 1.0;
      } else {
        mouse.targetHover = 0.25;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr * 0.65));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr * 0.65));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Smoothly interpolated RGB uniforms so theme transitions crossfade in WebGL too
    let curRgb = colorsRef.current.map(hexToRgb);
    let raf = 0;

    const render = (now: number) => {
      if (inView) {
        mouse.x += (mouse.tx - mouse.x) * 0.07;
        mouse.y += (mouse.ty - mouse.y) * 0.07;
        mouse.hover += (mouse.targetHover - mouse.hover) * 0.06;

        const targetRgb = colorsRef.current.map(hexToRgb);
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 3; j++) {
            curRgb[i][j] += (targetRgb[i][j] - curRgb[i][j]) * 0.1;
          }
        }

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, reducedMotion ? 1.5 : now * 0.001);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uHover, reducedMotion ? 0.3 : mouse.hover);
        gl.uniform3fv(uC0, curRgb[0]);
        gl.uniform3fv(uC1, curRgb[1]);
        gl.uniform3fv(uC2, curRgb[2]);
        gl.uniform3fv(uC3, curRgb[3]);
        gl.uniform1f(uDark, darkRef.current ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (!reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    render(0);
    if (!reducedMotion) {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      io.disconnect();
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-gl-canvas" aria-hidden="true" />;
}
