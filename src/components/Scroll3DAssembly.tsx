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
  themeId: CuquiThemeId;
  onSelectTheme: (id: CuquiThemeId) => void;
  shaderMood?: ShaderMood;
}

const PHASES = [
  {
    id: 'assemble',
    label: 'Start Page',
    scrollFrac: 0.21,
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
    scrollFrac: 0.42,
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
    scrollFrac: 0.67,
    heading: (
      <>
        Arrange every widget <em>freely</em>.
      </>
    ),
    sub: 'Switch on Free placement to drag, resize, and snap widgets anywhere—or pin separate layouts to each Space.',
  },
  {
    id: 'themes',
    label: 'Spaces & Themes',
    scrollFrac: 0.92,
    heading: (
      <>
        Switch Spaces, <em>recolor</em> everything.
      </>
    ),
    sub: 'Click any theme inside Cuqui Settings below to transform both the browser and this entire website live.',
  },
] as const;

export function Scroll3DAssembly({
  themeId,
  onSelectTheme,
  shaderMood = 'fluid-warp',
}: Scroll3DAssemblyProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 130, damping: 24, mass: 0.45 });

  const [phaseIdx, setPhaseIdx] = useState(0);
  const [spaceOverride, setSpaceOverride] = useState<SpaceNum | null>(null);
  const [bangText, setBangText] = useState('!pin doggy pics');

  // Track which semantic phase is currently active from scroll position
  useMotionValueEvent(smooth, 'change', (v) => {
    const next = v < 0.28 ? 0 : v < 0.54 ? 1 : v < 0.78 ? 2 : 3;
    setPhaseIdx((prev) => (prev === next ? prev : next));
  });

  // Reset manual Space override when crossing back out of Settings phase
  useEffect(() => {
    if (phaseIdx !== 3 && spaceOverride === 2) {
      setSpaceOverride(null);
    }
  }, [phaseIdx, spaceOverride]);

  const activeSpace: SpaceNum = spaceOverride ?? (phaseIdx === 3 ? 2 : 1);
  const isEditingWidgets = phaseIdx === 2;
  const isSettingsView = phaseIdx === 3;
  const themeMeta = getThemeMeta(themeId);

  // ---- CONTINUOUS 3D SCROLL TRANSFORMS ----

  // Whole browser frame 3D perspective pitch & yaw across scroll journey
  const shellRotateX = useTransform(smooth, [0, 0.21, 0.36, 0.50, 0.64, 0.78, 0.92], [15, 0, 7, 7, 4, 0, 0]);
  const shellRotateY = useTransform(smooth, [0, 0.21, 0.36, 0.54, 0.67, 0.80, 1], [-5, 0, 0, 0, -4, 0, 0]);
  const shellScale = useTransform(smooth, [0, 0.21, 0.38, 0.52, 0.67, 0.82, 1], [0.91, 1, 0.955, 0.955, 0.98, 1, 1]);

  // Part 1: Top Tab Strip + Nav Bar + Spaces drops in from above in 3D (0 -> 0.21)
  const chromeY = useTransform(smooth, [0, 0.21], [-76, 0]);
  const chromeZ = useTransform(smooth, [0, 0.21], [85, 0]);
  const chromeOpacity = useTransform(smooth, [0, 0.14], [0.25, 1]);

  // Part 2: Left Calendar & Weather Widgets fly in from left in 3D (0 -> 0.21), then pop out during Customize (0.55 -> 0.74)
  const leftWidgetsX = useTransform(smooth, [0, 0.21, 0.54, 0.66, 0.78], [-150, 0, 0, -10, 0]);
  const leftWidgetsY = useTransform(smooth, [0, 0.21], [28, 0]);
  const leftWidgetsZ = useTransform(smooth, [0, 0.21, 0.54, 0.66, 0.78], [120, 0, 0, 48, 0]);
  const leftWidgetsRotateY = useTransform(smooth, [0, 0.21, 0.54, 0.66, 0.78], [16, 0, 0, 7, 0]);

  // Part 3: Center Start Page Stack rises from depth (0 -> 0.21), gently elevates in Customize
  const centerY = useTransform(smooth, [0, 0.21], [46, 0]);
  const centerZ = useTransform(smooth, [0, 0.21, 0.54, 0.66, 0.78], [-36, 0, 0, 26, 0]);
  const centerScale = useTransform(smooth, [0, 0.21], [0.92, 1]);

  // Part 4: Bottom-right Customize pill glides in from bottom-right (0 -> 0.21)
  const toolsX = useTransform(smooth, [0, 0.21], [84, 0]);
  const toolsY = useTransform(smooth, [0, 0.21], [50, 0]);
  const toolsZ = useTransform(smooth, [0, 0.21], [80, 0]);

  // Phase B Floating 3D Overlays: Helium Bang Breakout (top) + Quick Search Card (center)
  const overlayOpacity = useTransform(smooth, [0.26, 0.34, 0.48, 0.55], [0, 1, 1, 0]);
  const bangFloatY = useTransform(smooth, [0.26, 0.36, 0.48, 0.55], [-34, 0, 0, -28]);
  const bangFloatZ = useTransform(smooth, [0.26, 0.36, 0.48, 0.55], [40, 110, 110, 150]);
  const qsFloatY = useTransform(smooth, [0.28, 0.38, 0.48, 0.55], [38, 0, 0, 34]);
  const qsFloatZ = useTransform(smooth, [0.28, 0.38, 0.48, 0.55], [30, 135, 135, 175]);
  const baseDimOpacity = useTransform(smooth, [0.26, 0.36, 0.48, 0.55], [0, 0.22, 0.22, 0]);

  // Phase C Floating 3D Customize Drawer glides in from the right
  const drawerOpacity = useTransform(smooth, [0.54, 0.62, 0.73, 0.79], [0, 1, 1, 0]);
  const drawerX = useTransform(smooth, [0.54, 0.63, 0.73, 0.79], [200, 0, 0, 180]);
  const drawerZ = useTransform(smooth, [0.54, 0.63, 0.73, 0.79], [20, 90, 90, 130]);
  const drawerRotateY = useTransform(smooth, [0.54, 0.63, 0.73, 0.79], [-14, 0, 0, -10]);

  // Phase D Crossfade into Actual Cuqui Settings -> Appearance
  const settingsOpacity = useTransform(smooth, [0.76, 0.84], [0, 1]);
  const startPageOpacity = useTransform(smooth, [0.75, 0.82], [1, 0]);

  const scrollToPhase = (frac: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const travel = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + travel * frac, behavior: 'smooth' });
  };

  const currentPhase = PHASES[phaseIdx];

  return (
    <section id="showcase" ref={trackRef} className="assembly-track" aria-label="Interactive 3D Cuqui browser showcase">
      <div className="assembly-sticky">
        {/* Clean Centered Editorial Caption (zero fake numbered indices) */}
        <div className="assembly-caption">
          <h2>{currentPhase.heading}</h2>
          <p>{currentPhase.sub}</p>
        </div>

        {/* DEAD-CENTER 3D PERSPECTIVE BROWSER STAGE */}
        <div className="assembly-stage">
          <motion.div
            className="cuqui-window-shell"
            style={{
              rotateX: shellRotateX,
              rotateY: shellRotateY,
              scale: shellScale,
            }}
          >
            {/* PART 1: REAL TOP TAB BAR + NAV BAR + SPACES CAPSULE */}
            <motion.div
              style={{
                y: chromeY,
                z: chromeZ,
                opacity: chromeOpacity,
                transformStyle: 'preserve-3d',
              }}
            >
              <CuquiChromeBar
                activeSpace={activeSpace}
                onSelectSpace={(s) => {
                  setSpaceOverride(s);
                  if (s === 2) scrollToPhase(0.92);
                  else if (phaseIdx === 3) scrollToPhase(0.21);
                }}
                activeTabTitle={isSettingsView ? 'Cuqui Settings' : 'Start Page'}
                urlDisplay={phaseIdx === 1 ? bangText : undefined}
                onClickTab={(t) => scrollToPhase(t === 'settings' ? 0.92 : 0.21)}
                onOpenQuickSearch={() => scrollToPhase(0.42)}
                highlightSpaces={isSettingsView}
              />
            </motion.div>

            {/* FLOATING ROUNDED VIEWPORT */}
            <div className="cq-viewport-wrap">
              <div className="cq-viewport">
                {/* Real Cuqui Silk Liquid Shader Backdrop */}
                <div className="cq-shader-bg">
                  <ShaderBackdropCanvas colors={themeMeta.meshColors} mood={shaderMood} />
                </div>

                {/* START PAGE LAYER (Parts 2, 3, 4 assembling in 3D!) */}
                <motion.div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: startPageOpacity,
                    pointerEvents: isSettingsView ? 'none' : 'auto',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <div className="cq-start-grid">
                    {/* PART 2: Left Calendar + Weather Widgets */}
                    <motion.div
                      className="cq-left-widgets"
                      style={{
                        x: leftWidgetsX,
                        y: leftWidgetsY,
                        z: leftWidgetsZ,
                        rotateY: leftWidgetsRotateY,
                      }}
                    >
                      <CuquiCalendarWidget editing={isEditingWidgets} />
                      <CuquiWeatherWidget editing={isEditingWidgets} />
                    </motion.div>

                    {/* PART 3: Dead-Center Cuqui Logo + Search + Shortcuts + Quote */}
                    <motion.div
                      style={{
                        y: centerY,
                        z: centerZ,
                        scale: centerScale,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <CuquiStartCenter editing={isEditingWidgets} interactiveSearch={phaseIdx === 0} />
                    </motion.div>

                    {/* Right balance column (keeps Start Center mathematically dead-center!) */}
                    <div aria-hidden="true" />
                  </div>

                  {/* PART 4: Bottom-Right Customize + Settings Pill */}
                  <motion.div
                    className="cq-start-tools"
                    style={{ x: toolsX, y: toolsY, z: toolsZ }}
                  >
                    <button
                      type="button"
                      onClick={() => scrollToPhase(isEditingWidgets ? 0.21 : 0.67)}
                    >
                      {isEditingWidgets ? <X size={13} /> : <SlidersHorizontal size={13} />}
                      {isEditingWidgets ? 'Done' : 'Customize'}
                    </button>
                    <button
                      type="button"
                      aria-label="Open Cuqui Settings"
                      onClick={() => scrollToPhase(0.92)}
                    >
                      <Settings size={14} />
                    </button>
                  </motion.div>
                </motion.div>

                {/* PHASE C: FLOATING 3D CUSTOMIZE INSPECTOR DRAWER */}
                <motion.div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 14,
                    opacity: drawerOpacity,
                    x: drawerX,
                    z: drawerZ,
                    rotateY: drawerRotateY,
                    pointerEvents: phaseIdx === 2 ? 'auto' : 'none',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <CuquiCustomizeInspector onClose={() => scrollToPhase(0.21)} />
                </motion.div>

                {/* PHASE D: ACTUAL CUQUI SETTINGS -> APPEARANCE (Clicks change whole website theme!) */}
                <motion.div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 12,
                    opacity: settingsOpacity,
                    pointerEvents: isSettingsView ? 'auto' : 'none',
                  }}
                >
                  <CuquiSettingsAppearance themeId={themeId} onSelectTheme={onSelectTheme} />
                </motion.div>

                {/* Subtle backdrop dim while Phase B 3D overlays float above */}
                <motion.div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 15,
                    background: '#000',
                    opacity: baseDimOpacity,
                    pointerEvents: 'none',
                  }}
                />
              </div>
            </div>
          </motion.div>

          {/* PHASE B: TWO REAL FLOATING 3D UI LAYERS LIFTING OUT ABOVE THE WINDOW */}
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 25,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              opacity: overlayOpacity,
              pointerEvents: phaseIdx === 1 ? 'auto' : 'none',
              transformStyle: 'preserve-3d',
              padding: '0 20px',
            }}
          >
            <motion.div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                y: bangFloatY,
                z: bangFloatZ,
              }}
            >
              <CuquiBangBreakout value={bangText} onChange={setBangText} />
            </motion.div>

            <motion.div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                y: qsFloatY,
                z: qsFloatZ,
              }}
            >
              <CuquiQuickSearchCard
                onSelectAction={(id) => {
                  if (id === 'act3') scrollToPhase(0.92);
                }}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Clean Centered Phase Pill Controls (allows clicking straight to any 3D stage) */}
        <div className="assembly-controls" role="tablist" aria-label="Browser showcase views">
          {PHASES.map((phase, idx) => (
            <button
              key={phase.id}
              type="button"
              role="tab"
              aria-selected={phaseIdx === idx}
              data-active={phaseIdx === idx}
              className="assembly-phase-btn"
              onClick={() => scrollToPhase(phase.scrollFrac)}
            >
              {phase.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
