import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react';
import { Settings, SlidersHorizontal, X } from 'lucide-react';
import {
  getThemeMeta,
  type CuquiThemeId,
  type ShaderMood,
  type SpaceNum,
} from '../data/cuquiData';
import { ShaderBackdropCanvas } from './ShaderBackdropCanvas';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  CuquiBangBreakout,
  CuquiCalendarWidget,
  CuquiChromeBar,
  CuquiCustomizeInspector,
  CuquiQuickSearchCard,
  CuquiSettingsAppearance,
  CuquiStartCenter,
  CuquiWeatherWidget,
} from './RealCuquiParts';

interface Scroll3DAssemblyProps {
  activeThemeId: CuquiThemeId;
  onSelectTheme: (id: CuquiThemeId) => void;
  onPreviewTheme: (id: CuquiThemeId | null) => void;
  shaderMood?: ShaderMood;
}

const SCROLL_THEME_CYCLE: CuquiThemeId[] = [
  'morning-cuqui',
  'midnight-atlas',
  'hearth-espresso',
  'meadow-collar',
  'violet-night',
  'deep-tide',
  'peach-bloom',
  'blue-mist',
];

const PHASES = [
  {
    id: 'assemble',
    label: 'Start Page',
    scrollFrac: 0.11,
    heading: (
      <>
        Every layer of Cuqui, <em>assembled</em>.
      </>
    ),
    sub: 'Native Gecko chrome, silky live shaders, Spaces, and translucent widgets joining into one quiet window.',
  },
  {
    id: 'bangs',
    label: 'Bangs & Quick Search',
    scrollFrac: 0.22,
    heading: (
      <>
        10,731 Helium bangs &amp; <em>instant</em> search.
      </>
    ),
    sub: 'Type !pin, !yt, !gh, or !w straight in the address bar, or hit Ctrl+K to jump across tabs, windows, and actions.',
  },
  {
    id: 'widgets',
    label: 'Free Placement Widgets',
    scrollFrac: 0.35,
    heading: (
      <>
        Arrange every widget <em>freely</em>.
      </>
    ),
    sub: 'Switch on Free placement to drag, resize, and snap widgets anywhere, or pin separate layouts to each Space.',
  },
  {
    id: 'themes',
    label: 'Spaces & Themes',
    scrollFrac: 0.48,
    heading: (
      <>
        Switch Spaces, <em>recolor</em> everything.
      </>
    ),
    sub: 'Scroll to glide through every Cuqui palette live, then settle back into your chosen theme.',
  },
] as const;

export function Scroll3DAssembly({
  activeThemeId,
  onSelectTheme,
  onPreviewTheme,
  shaderMood = 'fluid-warp',
}: Scroll3DAssemblyProps) {
  const isCompact = useMediaQuery('(max-width: 720px)');
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 135, damping: 26, mass: 0.42 });

  const [scrollPhaseIdx, setScrollPhaseIdx] = useState(0);
  const [manualPhaseIdx, setManualPhaseIdx] = useState(0);
  const [spaceOverride, setSpaceOverride] = useState<SpaceNum | null>(null);
  const [bangText, setBangText] = useState('!pin doggy pics');
  const lastPreviewRef = useRef<CuquiThemeId | null>(null);

  useEffect(() => {
    if (isCompact && lastPreviewRef.current !== null) {
      lastPreviewRef.current = null;
      onPreviewTheme(null);
    }
  }, [isCompact, onPreviewTheme]);

  useMotionValueEvent(smooth, 'change', (v) => {
    if (isCompact) return;
    const nextPhase = v < 0.15 ? 0 : v < 0.285 ? 1 : v < 0.415 ? 2 : 3;
    setScrollPhaseIdx((prev) => (prev === nextPhase ? prev : nextPhase));

    // Smoothly step through all core Cuqui themes over a wide scroll runway (0.45 -> 0.95, ~47.5vh per theme),
    // then restore the user's normal theme cleanly once they finish or leave the section.
    let nextPreview: CuquiThemeId | null = null;
    if (v >= 0.45 && v < 0.95) {
      const t = (v - 0.45) / (0.95 - 0.45);
      const idx = Math.min(SCROLL_THEME_CYCLE.length - 1, Math.floor(t * SCROLL_THEME_CYCLE.length));
      nextPreview = SCROLL_THEME_CYCLE[idx];
    }
    if (nextPreview !== lastPreviewRef.current) {
      lastPreviewRef.current = nextPreview;
      onPreviewTheme(nextPreview);
    }
  });

  // Always restore normal theme on unmount
  useEffect(() => {
    return () => onPreviewTheme(null);
  }, [onPreviewTheme]);

  const phaseIdx = isCompact ? manualPhaseIdx : scrollPhaseIdx;

  useEffect(() => {
    if (phaseIdx !== 3 && spaceOverride === 2) {
      setSpaceOverride(null);
    }
  }, [phaseIdx, spaceOverride]);

  const activeSpace: SpaceNum = spaceOverride ?? (phaseIdx === 3 ? 2 : 1);
  const isEditingWidgets = phaseIdx === 2;
  const isSettingsView = phaseIdx === 3;
  const themeMeta = getThemeMeta(activeThemeId);

  // ---- CONTINUOUS 3D SCROLL TRANSFORMS ----

  const shellRotateX = useTransform(smooth, [0, 0.11, 0.185, 0.265, 0.335, 0.415, 0.46], [15, 0, 5, 5, 3.5, 0, 0]);
  const shellRotateY = useTransform(smooth, [0, 0.11, 0.185, 0.28, 0.35, 0.42, 1], [-5, 0, 0, 0, -3.5, 0, 0]);
  const shellScale = useTransform(smooth, [0, 0.11, 0.19, 0.27, 0.35, 0.43, 1], [0.91, 1, 0.955, 0.955, 0.985, 1, 1]);

  // Part 1: Top Tab Strip + Nav Bar + Spaces drops in from above in 3D
  const chromeY = useTransform(smooth, [0, 0.11], [-72, 0]);
  const chromeZ = useTransform(smooth, [0, 0.11], [80, 0]);
  const chromeOpacity = useTransform(smooth, [0, 0.075], [0.25, 1]);

  // Part 2: Left Calendar & Weather Widgets fly in from left in 3D, then pop out during Customize
  const leftWidgetsX = useTransform(smooth, [0, 0.11, 0.29, 0.35, 0.41], [-145, 0, 0, -10, 0]);
  const leftWidgetsY = useTransform(smooth, [0, 0.11], [26, 0]);
  const leftWidgetsZ = useTransform(smooth, [0, 0.11, 0.29, 0.35, 0.41], [115, 0, 0, 44, 0]);
  const leftWidgetsRotateY = useTransform(smooth, [0, 0.11, 0.29, 0.35, 0.41], [15, 0, 0, 6, 0]);

  // Part 3: Center Start Page Stack rises from depth
  const centerY = useTransform(smooth, [0, 0.11], [44, 0]);
  const centerZ = useTransform(smooth, [0, 0.11, 0.29, 0.35, 0.41], [-32, 0, 0, 24, 0]);
  const centerScale = useTransform(smooth, [0, 0.11], [0.92, 1]);

  // Part 4: Bottom-right Customize pill glides in from bottom-right
  const toolsX = useTransform(smooth, [0, 0.11], [80, 0]);
  const toolsY = useTransform(smooth, [0, 0.11], [46, 0]);
  const toolsZ = useTransform(smooth, [0, 0.11], [75, 0]);

  // Phase B Floating Overlays (Isolated top stacking layer — zero 3D clipping)
  const overlayOpacity = useTransform(smooth, [0.14, 0.18, 0.26, 0.295], [0, 1, 1, 0]);
  const bangFloatY = useTransform(smooth, [0.14, 0.185, 0.26, 0.295], [-24, 0, 0, -18]);
  const bangFloatScale = useTransform(smooth, [0.14, 0.185, 0.26, 0.295], [0.95, 1, 1, 0.96]);
  const qsFloatY = useTransform(smooth, [0.145, 0.19, 0.26, 0.295], [28, 0, 0, 20]);
  const qsFloatScale = useTransform(smooth, [0.145, 0.19, 0.26, 0.295], [0.94, 1, 1, 0.96]);
  const baseDimOpacity = useTransform(smooth, [0.14, 0.185, 0.26, 0.295], [0, 0.24, 0.24, 0]);

  // Phase C Floating 3D Customize Drawer glides in from the right
  const drawerOpacity = useTransform(smooth, [0.29, 0.33, 0.385, 0.415], [0, 1, 1, 0]);
  const drawerX = useTransform(smooth, [0.29, 0.335, 0.385, 0.415], [190, 0, 0, 170]);
  const drawerZ = useTransform(smooth, [0.29, 0.335, 0.385, 0.415], [20, 80, 80, 110]);
  const drawerRotateY = useTransform(smooth, [0.29, 0.335, 0.385, 0.415], [-12, 0, 0, -8]);

  // Phase D Crossfade into Actual Cuqui Settings -> Appearance
  const settingsOpacity = useTransform(smooth, [0.395, 0.435], [0, 1]);
  const startPageOpacity = useTransform(smooth, [0.39, 0.43], [1, 0]);

  const goToPhase = (idx: number) => {
    if (isCompact) {
      setManualPhaseIdx(idx);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const travel = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + travel * PHASES[idx].scrollFrac, behavior: 'smooth' });
  };

  const currentPhase = PHASES[phaseIdx];

  return (
    <section id="showcase" ref={trackRef} className="assembly-track" aria-label="Interactive 3D Cuqui browser showcase">
      <div className="assembly-sticky">
        <div className="assembly-caption">
          <h2>{currentPhase.heading}</h2>
          <p>{currentPhase.sub}</p>
        </div>

        <div className="assembly-stage">
          <div className="assembly-3d-shell-wrap">
            <motion.div
              className="cuqui-window-shell"
              style={
                isCompact
                  ? undefined
                  : {
                      rotateX: shellRotateX,
                      rotateY: shellRotateY,
                      scale: shellScale,
                    }
              }
            >
              <motion.div
                style={
                  isCompact
                    ? undefined
                    : {
                        y: chromeY,
                        z: chromeZ,
                        opacity: chromeOpacity,
                        transformStyle: 'preserve-3d',
                      }
                }
              >
                <CuquiChromeBar
                  activeSpace={activeSpace}
                  onSelectSpace={(s) => {
                    setSpaceOverride(s);
                    if (s === 2) goToPhase(3);
                    else if (phaseIdx === 3) goToPhase(0);
                  }}
                  activeTabTitle={isSettingsView ? 'Cuqui Settings' : 'Start Page'}
                  urlDisplay={phaseIdx === 1 ? bangText : undefined}
                  onClickTab={(t) => goToPhase(t === 'settings' ? 3 : 0)}
                  onOpenQuickSearch={() => goToPhase(1)}
                  highlightSpaces={isSettingsView}
                />
              </motion.div>

              <div className="cq-viewport-wrap">
                <div className="cq-viewport">
                  <div className="cq-shader-bg">
                    <ShaderBackdropCanvas colors={themeMeta.meshColors} mood={shaderMood} />
                  </div>

                  <motion.div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      opacity: isCompact ? (isSettingsView ? 0 : 1) : startPageOpacity,
                      pointerEvents: isSettingsView ? 'none' : 'auto',
                      transformStyle: isCompact ? undefined : 'preserve-3d',
                      transition: isCompact ? 'opacity 220ms ease' : undefined,
                    }}
                  >
                    <div className="cq-start-grid">
                      <motion.div
                        className="cq-left-widgets"
                        style={
                          isCompact
                            ? undefined
                            : {
                                x: leftWidgetsX,
                                y: leftWidgetsY,
                                z: leftWidgetsZ,
                                rotateY: leftWidgetsRotateY,
                              }
                        }
                      >
                        <CuquiCalendarWidget editing={isEditingWidgets} />
                        <CuquiWeatherWidget editing={isEditingWidgets} />
                      </motion.div>

                      <motion.div
                        style={
                          isCompact
                            ? undefined
                            : {
                                y: centerY,
                                z: centerZ,
                                scale: centerScale,
                                transformStyle: 'preserve-3d',
                              }
                        }
                      >
                        <CuquiStartCenter editing={isEditingWidgets} interactiveSearch={phaseIdx === 0} />
                      </motion.div>

                      <div aria-hidden="true" />
                    </div>

                    <motion.div
                      className="cq-start-tools"
                      style={isCompact ? undefined : { x: toolsX, y: toolsY, z: toolsZ }}
                    >
                      <button
                        type="button"
                        onClick={() => goToPhase(isEditingWidgets ? 0 : 2)}
                      >
                        {isEditingWidgets ? <X size={13} /> : <SlidersHorizontal size={13} />}
                        {isEditingWidgets ? 'Done' : 'Customize'}
                      </button>
                      <button
                        type="button"
                        aria-label="Open Cuqui Settings"
                        onClick={() => goToPhase(3)}
                      >
                        <Settings size={14} />
                      </button>
                    </motion.div>
                  </motion.div>

                  <motion.div
                    style={
                      isCompact
                        ? {
                            position: 'absolute',
                            inset: 0,
                            zIndex: 14,
                            opacity: phaseIdx === 2 ? 1 : 0,
                            pointerEvents: phaseIdx === 2 ? 'auto' : 'none',
                            transition: 'opacity 220ms ease',
                          }
                        : {
                            position: 'absolute',
                            inset: 0,
                            zIndex: 14,
                            opacity: drawerOpacity,
                            x: drawerX,
                            z: drawerZ,
                            rotateY: drawerRotateY,
                            pointerEvents: phaseIdx === 2 ? 'auto' : 'none',
                            transformStyle: 'preserve-3d',
                          }
                    }
                  >
                    <CuquiCustomizeInspector onClose={() => goToPhase(0)} />
                  </motion.div>

                  <motion.div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 12,
                      opacity: isCompact ? (isSettingsView ? 1 : 0) : settingsOpacity,
                      pointerEvents: isSettingsView ? 'auto' : 'none',
                      transition: isCompact ? 'opacity 220ms ease' : undefined,
                    }}
                  >
                    <CuquiSettingsAppearance
                      themeId={activeThemeId}
                      onSelectTheme={(id) => {
                        onSelectTheme(id);
                        onPreviewTheme(null);
                      }}
                    />
                  </motion.div>

                  <motion.div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 15,
                      background: '#000',
                      opacity: isCompact ? (phaseIdx === 1 ? 0.24 : 0) : baseDimOpacity,
                      pointerEvents: 'none',
                      transition: isCompact ? 'opacity 220ms ease' : undefined,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            className="assembly-overlay-layer"
            style={{
              opacity: isCompact ? (phaseIdx === 1 ? 1 : 0) : overlayOpacity,
              pointerEvents: phaseIdx === 1 ? 'auto' : 'none',
              transition: isCompact ? 'opacity 220ms ease' : undefined,
            }}
          >
            <motion.div
              style={
                isCompact
                  ? { width: '100%', display: 'flex', justifyContent: 'center' }
                  : {
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      y: bangFloatY,
                      scale: bangFloatScale,
                    }
              }
            >
              <CuquiBangBreakout value={bangText} onChange={setBangText} />
            </motion.div>

            <motion.div
              style={
                isCompact
                  ? { width: '100%', display: 'flex', justifyContent: 'center' }
                  : {
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      y: qsFloatY,
                      scale: qsFloatScale,
                    }
              }
            >
              <CuquiQuickSearchCard
                onSelectAction={(id) => {
                  if (id === 'act3') goToPhase(3);
                }}
              />
            </motion.div>
          </motion.div>
        </div>

        <div className="assembly-controls" role="tablist" aria-label="Browser showcase views">
          {PHASES.map((phase, idx) => (
            <button
              key={phase.id}
              type="button"
              role="tab"
              aria-selected={phaseIdx === idx}
              data-active={phaseIdx === idx}
              className="assembly-phase-btn"
              onClick={() => goToPhase(idx)}
            >
              {phase.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
