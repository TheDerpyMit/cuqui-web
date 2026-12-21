import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { LiveRelease } from '../hooks/useLatestRelease';

export function PrivacyLockSection({ release }: { release: LiveRelease }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 145, damping: 24, mass: 0.45 });

  // Apple-style padlock choreography:
  // 0.16 -> 0.42: Shackle slides down and clicks shut into the lock body
  const shackleY = useTransform(smooth, [0.16, 0.40], [-22, 0]);
  // Brief micro-recoil on the lock body right when the shackle clicks shut
  const lockBodyY = useTransform(smooth, [0.36, 0.41, 0.46], [0, 5, 0]);
  // Overall padlock shifts smoothly from monumental center hero to poised above the copy
  const lockGroupScale = useTransform(smooth, [0.16, 0.40, 0.56], [1.22, 1.08, 0.88]);
  const lockGroupY = useTransform(smooth, [0.16, 0.40, 0.56], [42, 22, 0]);

  // Confirmation pulse ring expands outward at the exact click-locked moment
  const ringScale = useTransform(smooth, [0.38, 0.54], [0.7, 1.85]);
  const ringOpacity = useTransform(smooth, [0.37, 0.42, 0.54], [0, 0.55, 0]);

  // Accent illumination on keyhole & lock border once locked
  const lockedGlowOpacity = useTransform(smooth, [0.36, 0.43], [0, 1]);

  // Copy reveals smoothly right as the lock snaps shut
  const copyOpacity = useTransform(smooth, [0.38, 0.52], [0, 1]);
  const copyY = useTransform(smooth, [0.38, 0.52], [28, 0]);

  // Proof pillars stagger gently in right after the headline
  const pillarsOpacity = useTransform(smooth, [0.46, 0.60], [0, 1]);
  const pillarsY = useTransform(smooth, [0.46, 0.60], [22, 0]);

  return (
    <section id="privacy" ref={trackRef} className="privacy-track" aria-labelledby="privacy-heading">
      <div className="privacy-sticky">
        <div className="container privacy-inner">
          {/* Apple-style Scroll-Driven Padlock */}
          <motion.div
            className="privacy-lock-stage"
            style={{ scale: lockGroupScale, y: lockGroupY }}
            aria-hidden="true"
          >
            <motion.div
              className="privacy-pulse-ring"
              style={{ scale: ringScale, opacity: ringOpacity }}
            />

            <svg viewBox="0 0 120 144" className="privacy-lock-svg" fill="none">
              {/* Animated Shackle */}
              <motion.g style={{ y: shackleY }}>
                <path
                  d="M36 66 V42 C36 27.6 46.7 16 60 16 C73.3 16 84 27.6 84 42 V66"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M36 66 V42 C36 27.6 46.7 16 60 16 C73.3 16 84 27.6 84 42 V66"
                  stroke="var(--accent)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  style={{ opacity: lockedGlowOpacity }}
                />
              </motion.g>

              {/* Lock Body */}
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
                <motion.rect
                  x="18"
                  y="60"
                  width="84"
                  height="68"
                  rx="18"
                  fill="var(--accent-soft)"
                  stroke="var(--accent)"
                  strokeWidth="3.5"
                  style={{ opacity: lockedGlowOpacity }}
                />
                {/* Keyhole */}
                <circle cx="60" cy="89" r="7.5" fill="currentColor" />
                <path
                  d="M56.8 93 L55 108 H65 L63.2 93 Z"
                  fill="currentColor"
                />
                <motion.g style={{ opacity: lockedGlowOpacity }}>
                  <circle cx="60" cy="89" r="7.5" fill="var(--accent)" />
                  <path
                    d="M56.8 93 L55 108 H65 L63.2 93 Z"
                    fill="var(--accent)"
                  />
                </motion.g>
              </motion.g>
            </svg>
          </motion.div>

          {/* Apple-style Bold Statement */}
          <motion.div className="privacy-copy" style={{ opacity: copyOpacity, y: copyY }}>
            <h2 id="privacy-heading" className="privacy-title">
              Zero tracking. Completely <em>open source</em>.
            </h2>
            <p className="privacy-callout">
              Don&apos;t trust our release? Build Cuqui yourself.
            </p>
            <p className="privacy-sub">
              Every line of Cuqui&apos;s Gecko overlay, Rust core, and WebUI is public on GitHub. No accounts, no
              telemetry pipelines, and no hidden cloud sync.
            </p>
          </motion.div>

          {/* Clean 3-Pillar Open Source & Security Strip */}
          <motion.div className="privacy-pillars" style={{ opacity: pillarsOpacity, y: pillarsY }}>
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
