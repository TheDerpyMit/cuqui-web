import { useEffect, useRef, useState } from 'react';

type GamePhase = 'idle' | 'playing' | 'gameover';

interface Pipe {
  x: number;
  gapY: number; // center of gap
  gapH: number;
  width: number;
  passed: boolean;
  frameNum: number;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

const STORAGE_KEY = 'cuqui_footer_flappy_best';

const GRAVITY = 820;
const FLAP_VEL = -245;
const MAX_FALL = 340;
const BASE_SPEED = 148;
const MAX_SPEED = 196;
const PIPE_WIDTH = 52;
const PIPE_SPACING = 265;
const BIRD_RADIUS = 14;

/**
 * Draw the Cuqui mascot (fox curled asleep around the globe) in crisp greyish-white
 * vector line art, centered at (0, 0) in a ~48x48 coordinate box.
 */
function drawCuquiVectorBird(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  flapPulse: number,
  bgColor: string,
) {
  ctx.save();
  ctx.translate(x, y);

  // Subtle trailing speed lines (unrotated, behind the mascot like the reference)
  const lineAlpha = 0.24 + flapPulse * 0.34;
  ctx.strokeStyle = `rgba(222, 226, 236, ${lineAlpha.toFixed(2)})`;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-36 - flapPulse * 4, -4);
  ctx.lineTo(-26, -4);
  ctx.moveTo(-43 - flapPulse * 7, 1);
  ctx.lineTo(-27, 1);
  ctx.moveTo(-35 - flapPulse * 3, 6);
  ctx.lineTo(-25, 6);
  ctx.stroke();

  ctx.rotate(rotation);
  const s = 0.48; // scales 100x100 design space -> ~48x48px
  ctx.scale(s, s);
  ctx.translate(-50, -52);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft opaque mask behind the outline so clouds/grid lines don't cut through the mascot
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(50, 56, 36, 0, Math.PI * 2);
  ctx.fill();

  // Outer curled fox body & sweeping tail wrapping around the globe
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.9)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(47, 22);
  ctx.bezierCurveTo(22, 24, 10, 44, 13, 66);
  ctx.bezierCurveTo(16, 86, 36, 95, 56, 94);
  ctx.bezierCurveTo(73, 93, 86, 82, 89, 68);
  ctx.bezierCurveTo(82, 74, 72, 78, 59, 78);
  ctx.bezierCurveTo(39, 78, 25, 67, 25, 53);
  ctx.bezierCurveTo(25, 44, 32, 37, 42, 37);
  ctx.stroke();

  // Tail tip accent contour
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 87);
  ctx.quadraticCurveTo(72, 87, 86, 71);
  ctx.stroke();

  // Back highlight crease along curled spine
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.32)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(27, 33);
  ctx.quadraticCurveTo(15, 45, 19, 63);
  ctx.stroke();

  // Globe outline nestled inside the fox's curl
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.82)';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(55, 59, 24, 0.12 * Math.PI, 1.38 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(55, 59, 24, 1.65 * Math.PI, 0.14 * Math.PI);
  ctx.stroke();

  // Continents on the globe (subtle greyish outline)
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.45)';
  ctx.lineWidth = 1.8;
  // Left landmass
  ctx.beginPath();
  ctx.moveTo(35, 50);
  ctx.quadraticCurveTo(44, 44, 48, 50);
  ctx.quadraticCurveTo(44, 57, 41, 61);
  ctx.quadraticCurveTo(48, 63, 55, 68);
  ctx.quadraticCurveTo(54, 76, 46, 79);
  ctx.quadraticCurveTo(38, 72, 34, 62);
  ctx.closePath();
  ctx.stroke();
  // Right landmass
  ctx.beginPath();
  ctx.moveTo(67, 52);
  ctx.quadraticCurveTo(75, 51, 77, 58);
  ctx.quadraticCurveTo(78, 67, 70, 71);
  ctx.quadraticCurveTo(64, 66, 65, 58);
  ctx.closePath();
  ctx.stroke();

  // Fox head & sleeping snout
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.moveTo(46, 23);
  ctx.quadraticCurveTo(56, 17, 68, 22);
  ctx.quadraticCurveTo(80, 27, 79, 41);
  ctx.quadraticCurveTo(77, 49, 68, 49);
  ctx.quadraticCurveTo(59, 48, 53, 41);
  ctx.quadraticCurveTo(45, 34, 46, 23);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(226, 230, 240, 0.92)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Left ear (pointed upright)
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.moveTo(46, 23);
  ctx.quadraticCurveTo(48, 7, 56, 7);
  ctx.quadraticCurveTo(63, 10, 65, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner left ear detail
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.45)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(51, 21);
  ctx.quadraticCurveTo(53, 13, 57, 13);
  ctx.quadraticCurveTo(60, 15, 61, 20);
  ctx.stroke();

  // Right ear (angled outward)
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.92)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(69, 22);
  ctx.quadraticCurveTo(81, 13, 86, 18);
  ctx.quadraticCurveTo(87, 29, 77, 35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner right ear detail
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.45)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(73, 24);
  ctx.quadraticCurveTo(79, 20, 82, 22);
  ctx.quadraticCurveTo(81, 27, 77, 30);
  ctx.stroke();

  // Closed sleeping eyes
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.92)';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(58, 32);
  ctx.quadraticCurveTo(62, 36, 66, 35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(71, 37);
  ctx.quadraticCurveTo(74, 40, 76, 38);
  ctx.stroke();

  // Snout / nose tip
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.85)';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(62, 41);
  ctx.quadraticCurveTo(70, 40, 76, 44);
  ctx.quadraticCurveTo(74, 49, 68, 49);
  ctx.quadraticCurveTo(63, 47, 62, 41);
  ctx.stroke();

  // Front paws resting on the globe
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.88)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(41, 38);
  ctx.quadraticCurveTo(46, 34, 52, 39);
  ctx.quadraticCurveTo(54, 45, 48, 46);
  ctx.quadraticCurveTo(43, 45, 41, 38);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(77, 39);
  ctx.quadraticCurveTo(84, 40, 85, 47);
  ctx.quadraticCurveTo(82, 52, 76, 49);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a minimal outline cloud matching the reference sketch.
 */
function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(222, 226, 236, 0.22)';
  ctx.lineWidth = 1.15 / scale;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 8);
  ctx.lineTo(22, 8);
  ctx.bezierCurveTo(28, 8, 28, -2, 21, -2);
  ctx.bezierCurveTo(21, -10, 11, -13, 6, -8);
  ctx.bezierCurveTo(3, -18, -11, -17, -12, -6);
  ctx.bezierCurveTo(-22, -7, -27, 8, -22, 8);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a Figma-inspired design block pipe built out of dotted wireframe squares
 * and crisp corner selection handles.
 */
function drawFigmaPipeBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  capAtBottom: boolean,
  frameNum: number,
  bgColor: string,
) {
  if (h <= 2) return;

  const capH = Math.min(15, h);
  const capW = w + 10;
  const capX = x - 5;
  const capY = capAtBottom ? y + h - capH : y;

  const bodyY = capAtBottom ? y : y + capH;
  const bodyH = Math.max(0, h - capH);

  ctx.save();

  // 1. Pipe shaft: Figma auto-layout container filled with dotted wireframe squares
  if (bodyH > 2) {
    ctx.fillStyle = 'rgba(222, 226, 236, 0.028)';
    ctx.fillRect(x, bodyY, w, bodyH);

    // Outer dashed wireframe frame
    ctx.strokeStyle = 'rgba(222, 226, 236, 0.44)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(x + 0.5, bodyY + 0.5, w - 1, bodyH - 1);

    // Inner grid of dotted design-block squares
    const pad = 6;
    const tile = 10;
    const gap = 4;
    const cols = Math.max(1, Math.floor((w - pad * 2 + gap) / (tile + gap)));
    const gridW = cols * tile + (cols - 1) * gap;
    const startX = x + (w - gridW) / 2;

    ctx.strokeStyle = 'rgba(222, 226, 236, 0.26)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);

    const startY = capAtBottom ? bodyY + bodyH - pad - tile : bodyY + pad;
    const stepY = capAtBottom ? -(tile + gap) : tile + gap;

    for (let cy = startY; capAtBottom ? cy >= bodyY + 2 : cy + tile <= bodyY + bodyH - 2; cy += stepY) {
      for (let c = 0; c < cols; c++) {
        const cx = startX + c * (tile + gap);
        ctx.strokeRect(cx + 0.5, cy + 0.5, tile - 1, tile - 1);
      }
    }
    ctx.setLineDash([]);
  }

  // 2. Pipe cap: Crisp Figma selected frame with 4 corner bounding-box handles
  ctx.fillStyle = bgColor;
  ctx.fillRect(capX, capY, capW, capH);
  ctx.fillStyle = 'rgba(222, 226, 236, 0.055)';
  ctx.fillRect(capX, capY, capW, capH);

  ctx.strokeStyle = 'rgba(226, 230, 240, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(capX + 0.5, capY + 0.5, capW - 1, capH - 1);

  // Subtle internal dotted divider inside the cap
  ctx.strokeStyle = 'rgba(222, 226, 236, 0.24)';
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(capX + 5, capY + capH / 2);
  ctx.lineTo(capX + capW - 5, capY + capH / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4 Figma corner selection handles (hollow 4x4 squares)
  const hs = 4;
  const corners = [
    [capX - hs / 2, capY - hs / 2],
    [capX + capW - hs / 2, capY - hs / 2],
    [capX - hs / 2, capY + capH - hs / 2],
    [capX + capW - hs / 2, capY + capH - hs / 2],
  ];
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(226, 230, 240, 0.85)';
  ctx.lineWidth = 1;
  for (const [hx, hy] of corners) {
    ctx.fillRect(hx, hy, hs, hs);
    ctx.strokeRect(hx + 0.5, hy + 0.5, hs - 1, hs - 1);
  }

  // Subtle Figma frame dimension label beside the top pipe (zero overlap with dotted grid)
  if (capAtBottom && h >= 26) {
    ctx.fillStyle = 'rgba(222, 226, 236, 0.28)';
    ctx.font = '500 8.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`F${frameNum} · ${Math.round(w)}×${Math.round(h)}`, x + w + 8, y + 12);
  }

  ctx.restore();
}

export function FooterFlappyGame() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  });

  const stateRef = useRef({
    phase: 'idle' as GamePhase,
    width: 1000,
    height: 244,
    birdY: 118,
    birdVy: 0,
    flapPulse: 0,
    score: 0,
    best: best,
    pipes: [] as Pipe[],
    clouds: [] as Cloud[],
    waveOffset: 0,
    idleTime: 0,
    gameOverAt: 0,
    flash: 0,
    nextFrameNum: 1,
    hovered: false,
    focused: false,
  });

  useEffect(() => {
    stateRef.current.best = best;
  }, [best]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;

    const getFooterBg = () => {
      const computed = window.getComputedStyle(wrap).getPropertyValue('--footer-bg').trim();
      return computed || '#141923';
    };

    const getBirdX = (w: number) =>
      w < 520 ? Math.max(w * 0.24, 60) : Math.min(Math.max(w * 0.28, 110), 300);

    const getPipeSpacing = (w: number) => (w < 520 ? 205 : PIPE_SPACING);

    const seedScene = (w: number, h: number) => {
      s.birdY = h * 0.48;
      s.birdVy = 0;
      s.flapPulse = 0;
      s.score = 0;
      s.nextFrameNum = 1;
      const gapH = Math.max(84, Math.min(106, h * 0.44));
      const spacing = getPipeSpacing(w);
      const startX = Math.max(w * 0.52, getBirdX(w) + 165);
      const count = Math.max(3, Math.ceil((w + 180) / spacing));
      s.pipes = Array.from({ length: count }, (_, i) => {
        const minGapY = gapH * 0.5 + 24;
        const maxGapY = h - gapH * 0.5 - 26;
        const frac = i === 0 ? 0.5 : 0.25 + ((i * 0.37) % 0.52);
        return {
          x: startX + i * spacing,
          gapY: minGapY + (maxGapY - minGapY) * frac,
          gapH,
          width: PIPE_WIDTH,
          passed: false,
          frameNum: s.nextFrameNum++,
        };
      });
      s.clouds = [
        { x: w * 0.11, y: h * 0.34, scale: 0.95, speed: 12 },
        { x: w * 0.64, y: h * 0.36, scale: 0.85, speed: 9 },
        { x: w * 0.92, y: h * 0.46, scale: 0.78, speed: 11 },
      ];
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(180, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const needsInit = s.pipes.length === 0;
      s.width = w;
      s.height = h;
      if (needsInit || s.phase === 'idle') {
        seedScene(w, h);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const triggerFlap = () => {
      const now = performance.now();
      if (s.phase === 'gameover') {
        if (now - s.gameOverAt < 360) return;
        seedScene(s.width, s.height);
        s.phase = 'playing';
        s.birdVy = FLAP_VEL;
        s.flapPulse = 1;
        setScore(0);
        setPhase('playing');
        return;
      }

      if (s.phase === 'idle') {
        // Place first pipe comfortably ahead of bird so start always feels fair
        const birdX = getBirdX(s.width);
        const spacing = getPipeSpacing(s.width);
        const firstPipeX = Math.max(birdX + (s.width < 520 ? 190 : 260), s.width * 0.54);
        const gapH = Math.max(84, Math.min(106, s.height * 0.44));
        const minGapY = gapH * 0.5 + 24;
        const maxGapY = s.height - gapH * 0.5 - 26;
        const count = Math.max(3, Math.ceil((s.width + 180) / spacing));
        s.nextFrameNum = 1;
        s.pipes = Array.from({ length: count }, (_, i) => ({
          x: firstPipeX + i * spacing,
          gapY: minGapY + (maxGapY - minGapY) * (i === 0 ? 0.5 : 0.18 + Math.random() * 0.64),
          gapH,
          width: PIPE_WIDTH,
          passed: false,
          frameNum: s.nextFrameNum++,
        }));
        s.score = 0;
        s.phase = 'playing';
        setScore(0);
        setPhase('playing');
      }

      s.birdVy = FLAP_VEL;
      s.flapPulse = 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      triggerFlap();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp' && e.code !== 'KeyW') return;
      const active = s.phase === 'playing' || s.focused || s.hovered;
      if (!active) return;
      // Do not hijack Space if user is typing in an input elsewhere
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      if (!e.repeat) triggerFlap();
    };

    wrap.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (ts: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const w = s.width;
      const h = s.height;
      const birdX = getBirdX(w);
      const spacing = getPipeSpacing(w);
      const speed = Math.min(MAX_SPEED, BASE_SPEED + s.score * 2.4);

      s.flapPulse = Math.max(0, s.flapPulse - dt * 3.8);
      s.flash = Math.max(0, s.flash - dt * 2.8);

      // Update clouds
      const cloudMult = s.phase === 'playing' ? 1.4 : s.phase === 'idle' ? 0.45 : 0;
      for (const c of s.clouds) {
        c.x -= c.speed * cloudMult * dt;
        if (c.x < -50) {
          c.x = w + 50;
          c.y = h * (0.22 + Math.random() * 0.34);
        }
      }

      if (s.phase === 'idle') {
        s.idleTime += dt;
        s.waveOffset += 18 * dt;
        s.birdY = h * 0.48 + Math.sin(s.idleTime * 2.7) * 7;
      } else if (s.phase === 'playing') {
        s.waveOffset += speed * 0.28 * dt;
        s.birdVy = Math.min(MAX_FALL, s.birdVy + GRAVITY * dt);
        s.birdY += s.birdVy * dt;

        // Move and recycle pipes
        let rightmost = 0;
        for (const p of s.pipes) {
          p.x -= speed * dt;
          if (p.x > rightmost) rightmost = p.x;
        }

        const gapH = Math.max(84, Math.min(106, h * 0.44));
        const minGapY = gapH * 0.5 + 24;
        const maxGapY = h - gapH * 0.5 - 26;

        for (const p of s.pipes) {
          if (p.x + p.width + 12 < 0) {
            p.x = Math.max(w + 24, rightmost + spacing);
            rightmost = p.x;
            p.gapH = gapH;
            p.gapY = minGapY + Math.random() * (maxGapY - minGapY);
            p.passed = false;
            p.frameNum = s.nextFrameNum++;
          }

          // Score check
          if (!p.passed && p.x + p.width < birdX) {
            p.passed = true;
            s.score += 1;
            setScore(s.score);
            if (s.score > s.best) {
              s.best = s.score;
              setBest(s.best);
              try {
                window.localStorage.setItem(STORAGE_KEY, String(s.best));
              } catch {
                // ignore storage errors
              }
            }
          }
        }

        // Collision detection (forgiving circle vs pipe rects + floor/ceiling)
        let crashed = s.birdY - BIRD_RADIUS < 2 || s.birdY + BIRD_RADIUS > h - 2;
        if (!crashed) {
          for (const p of s.pipes) {
            const topH = p.gapY - p.gapH / 2;
            const botY = p.gapY + p.gapH / 2;
            // Pipe horizontal bounds (slightly forgiving)
            if (birdX + BIRD_RADIUS > p.x + 2 && birdX - BIRD_RADIUS < p.x + p.width - 2) {
              if (s.birdY - BIRD_RADIUS < topH || s.birdY + BIRD_RADIUS > botY) {
                crashed = true;
                break;
              }
            }
          }
        }

        if (crashed) {
          s.phase = 'gameover';
          s.gameOverAt = performance.now();
          s.flash = 1;
          s.birdY = Math.max(BIRD_RADIUS + 2, Math.min(h - BIRD_RADIUS - 2, s.birdY));
          setPhase('gameover');
        }
      }

      // ---- RENDER ----
      const bgColor = getFooterBg();
      ctx.clearRect(0, 0, w, h);

      // Subtle Figma canvas dot grid
      ctx.fillStyle = 'rgba(222, 226, 236, 0.045)';
      for (let gx = 16; gx < w; gx += 24) {
        for (let gy = 16; gy < h; gy += 24) {
          ctx.fillRect(gx, gy, 1, 1);
        }
      }

      // Wireframe clouds
      for (const c of s.clouds) {
        drawCloud(ctx, c.x, c.y, c.scale);
      }

      // Gentle rolling horizon line near bottom (like the reference)
      ctx.strokeStyle = 'rgba(222, 226, 236, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const baseWaveY = h - 32;
      for (let wx = 0; wx <= w; wx += 8) {
        const wy =
          baseWaveY +
          Math.sin((wx + s.waveOffset) * 0.022) * 9 +
          Math.cos((wx + s.waveOffset * 0.6) * 0.011) * 4;
        if (wx === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Figma design-block pipes
      for (const p of s.pipes) {
        const topH = Math.max(0, p.gapY - p.gapH / 2);
        const botY = p.gapY + p.gapH / 2;
        const botH = Math.max(0, h - botY);
        drawFigmaPipeBlock(ctx, p.x, 0, p.width, topH, true, p.frameNum, bgColor);
        drawFigmaPipeBlock(ctx, p.x, botY, p.width, botH, false, p.frameNum, bgColor);
      }

      // Cuqui vector outline bird
      const tilt =
        s.phase === 'idle'
          ? Math.sin(s.idleTime * 2.7) * 0.05
          : Math.max(-0.36, Math.min(0.48, s.birdVy / 560));

      drawCuquiVectorBird(ctx, birdX, s.birdY, tilt, s.flapPulse, bgColor);

      // Brief subtle crash flash
      if (s.flash > 0.01) {
        ctx.fillStyle = `rgba(226, 230, 240, ${(s.flash * 0.08).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      wrap.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="footer-game"
      role="application"
      tabIndex={0}
      aria-label="Cuqui Flappy mini-game. Click or press Space to fly through the wireframe blocks."
      onMouseEnter={() => {
        stateRef.current.hovered = true;
      }}
      onMouseLeave={() => {
        stateRef.current.hovered = false;
      }}
      onFocus={() => {
        stateRef.current.focused = true;
      }}
      onBlur={() => {
        stateRef.current.focused = false;
      }}
    >
      <canvas ref={canvasRef} className="footer-game-canvas" />

      <div className="footer-game-hud" aria-live="polite">
        {phase !== 'idle' && (
          <span className="footer-game-score">{String(score).padStart(2, '0')}</span>
        )}
        {best > 0 && (
          <span className="footer-game-best">BEST {String(best).padStart(2, '0')}</span>
        )}
      </div>

      {phase === 'idle' && (
        <div className="footer-game-hint">click or space</div>
      )}

      {phase === 'gameover' && (
        <div className="footer-game-over">
          <span>score {score}</span>
          <span className="footer-game-dot">·</span>
          <span>click or space to retry</span>
        </div>
      )}
    </div>
  );
}
