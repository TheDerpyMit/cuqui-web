import { useEffect, useRef } from 'react';
import type { ShaderMood } from '../data/cuquiData';

interface ShaderBackdropCanvasProps {
  colors: [string, string, string, string];
  mood: ShaderMood;
  paused?: boolean;
}

// Smooth organic silk shader inspired by Cuqui's actual Start Page fluid warp backdrop (image_2.png)
export function ShaderBackdropCanvas({ colors, mood, paused = false }: ShaderBackdropCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let inView = true;

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr * 0.5));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr * 0.5));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const [c0, c1, c2, c3] = colors;

    const draw = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = paused || reducedMotion ? 1.4 : timeMs * 0.00028;

      // Soft silk base gradient
      const base = ctx.createLinearGradient(0, 0, w, h);
      base.addColorStop(0, c1);
      base.addColorStop(0.5, c0);
      base.addColorStop(1, c2);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // Soft overlapping silk pools
      const pools = [
        { x: 0.18 + Math.sin(t * 0.8) * 0.1, y: 0.25 + Math.cos(t * 0.6) * 0.1, r: 0.72, color: c2, a: 0.72 },
        { x: 0.82 + Math.cos(t * 0.7) * 0.12, y: 0.72 + Math.sin(t * 0.65) * 0.1, r: 0.76, color: c3, a: 0.58 },
        { x: 0.52 + Math.sin(t * 0.5 + 1.2) * 0.16, y: 0.48 + Math.cos(t * 0.55) * 0.14, r: 0.65, color: c0, a: 0.68 },
      ];

      for (const p of pools) {
        const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * Math.max(w, h));
        g.addColorStop(0, p.color);
        g.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = p.a;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Silky fluid fold ribbons matching Cuqui's real Start Page warp look
      if (mood === 'fluid-warp' || mood === 'calm-mesh') {
        ctx.save();
        ctx.filter = 'blur(16px)';
        for (let k = 0; k < 2; k++) {
          ctx.globalAlpha = k === 0 ? 0.28 : 0.20;
          ctx.strokeStyle = k === 0 ? c2 : c3;
          ctx.lineWidth = Math.max(22, h * 0.18);
          ctx.beginPath();
          for (let x = 0; x <= w; x += Math.max(10, Math.floor(w / 24))) {
            const u = x / w;
            const y =
              h *
              (0.32 +
                k * 0.36 +
                0.15 * Math.sin(u * 3.8 + t * (1.2 + k * 0.4) + k) +
                0.08 * Math.cos(u * 2.2 - t));
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      if (inView) draw(now);
      if (!paused && !reducedMotion) raf = requestAnimationFrame(tick);
    };

    draw(0);
    if (!paused && !reducedMotion) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      ro.disconnect();
    };
  }, [colors, mood, paused]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
