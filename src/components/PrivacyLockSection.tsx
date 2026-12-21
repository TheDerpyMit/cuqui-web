import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { LiveRelease } from '../hooks/useLatestRelease';

const CIPHER_CHARS = '0123456789ABCDEFabcdef#$%&*+/<>[]{}~^';

function useCipherText(target: string, active: boolean, durationMs = 900, delayMs = 0) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!active) {
      setDisplay(target);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return;
    }

    let raf = 0;
    let timer = 0;

    timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const revealedCount = Math.floor(progress * target.length);
        let out = '';
        for (let i = 0; i < target.length; i++) {
          const ch = target[i];
          if (ch === ' ' || ch === '\n') {
            out += ch;
          } else if (i < revealedCount) {
            out += ch;
          } else {
            // Deterministic-feeling fast matrix/hex scramble
            const idx = Math.floor((now * 0.08 + i * 7.3) % CIPHER_CHARS.length);
            out += CIPHER_CHARS[idx];
          }
        }
        setDisplay(out);
        if (progress < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          setDisplay(target);
        }
      };
      raf = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, active, durationMs, delayMs]);

  return display;
}

export function PrivacyLockSection({ release }: { release: LiveRelease }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 150, damping: 24, mass: 0.42 });

  const [textActive, setTextActive] = useState(false);

  useMotionValueEvent(smooth, 'change', (v) => {
    if (v >= 0.48 && !textActive) {
      setTextActive(true);
    } else if (v < 0.36 && textActive) {
      setTextActive(false);
    }
  });

  // 1. Full-screen entrance (0.00 -> 0.34): Padlock is dead center, large, shackle open -> snaps shut
  const shackleY = useTransform(smooth, [0.06, 0.30], [-26, 0]);
  const lockBodyY = useTransform(smooth, [0.27, 0.32, 0.37], [0, 7, 0]);

  // 2. After locking (0.36 -> 0.50): Padlock glides up & scales down BEFORE text fades in
  const lockGroupScale = useTransform(smooth, [0, 0.36, 0.50], [1.95, 1.85, 0.88]);
  const lockGroupY = useTransform(smooth, [0, 0.36, 0.50], [135, 130, 0]);

  // 3. Text & pillars reveal ONLY AFTER the lock has snapped shut and cleared space (0.48 -> 0.62)
  const copyOpacity = useTransform(smooth, [0.48, 0.60], [0, 1]);
  const copyY = useTransform(smooth, [0.48, 0.60], [22, 0]);

  const pillarsOpacity = useTransform(smooth, [0.56, 0.68], [0, 1]);
  const pillarsY = useTransform(smooth, [0.56, 0.68], [18, 0]);

  // Decryption / code scramble animations triggered once lock closes
  const badgeText = useCipherText('MPL-2.0 · ZERO TELEMETRY · LOCAL PROFILE', textActive, 700, 0);
  const titleHead = useCipherText('Zero tracking. Completely ', textActive, 820, 60);
  const titleTail = useCipherText('open source.', textActive, 640, 320);
  const calloutText = useCipherText("Don't trust our release? Build Cuqui yourself.", textActive, 950, 180);
  const pillar1 = useCipherText('100% Open Source', textActive, 650, 260);
  const pillar2 = useCipherText('Zero Tracking', textActive, 650, 360);
  const pillar3 = useCipherText('SHA-256 Verified', textActive, 650, 460);

  return (
    <section id="privacy" ref={trackRef} className="privacy-track" aria-labelledby="privacy-heading">
      <div className="privacy-sticky">
        <div className="container privacy-inner">
          {/* Pure Monochrome Apple-Style Scroll-Driven Padlock (No orange glow) */}
          <motion.div
            className="privacy-lock-stage"
            style={{ scale: lockGroupScale, y: lockGroupY }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 120 144" className="privacy-lock-svg" fill="none">
              <motion.g style={{ y: shackleY }}>
                <path
                  d="M36 66 V42 C36 27.6 46.7 16 60 16 C73.3 16 84 27.6 84 42 V66"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
              </motion.g>

              <motion.g style={{ y: lockBodyY }}>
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

          {/* Encrypted -> Decrypted Copy Reveal */}
          <motion.div className="privacy-copy" style={{ opacity: copyOpacity, y: copyY }}>
            <div className="privacy-cipher-badge">{badgeText}</div>
            <h2 id="privacy-heading" className="privacy-title">
              {titleHead}
              <em>{titleTail}</em>
            </h2>
            <p className="privacy-callout">{calloutText}</p>
            <p className="privacy-sub">
              Every line of Cuqui&apos;s Gecko overlay, Rust core, and WebUI is public on GitHub. No accounts, no
              telemetry pipelines, and no hidden cloud sync.
            </p>
          </motion.div>

          {/* 3-Pillar Open Source & Security Strip */}
          <motion.div className="privacy-pillars" style={{ opacity: pillarsOpacity, y: pillarsY }}>
            <div className="privacy-pillar">
              <h3>{pillar1}</h3>
              <p>Inspect every commit, patch, and build script under MPL-2.0 on GitHub.</p>
            </div>
            <div className="privacy-pillar">
              <h3>{pillar2}</h3>
              <p>Local IndexedDB profiles, offline bangs, offline quotes, and no telemetry.</p>
            </div>
            <div className="privacy-pillar">
              <h3>{pillar3}</h3>
              <p>Built-in updates verify every installer against its published release digest.</p>
            </div>
          </motion.div>

          <motion.div className="privacy-actions" style={{ opacity: pillarsOpacity, y: pillarsY }}>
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
