import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowRight, ArrowUpRight, Download, Menu, X } from 'lucide-react';
import {
  CUQUI_ICON_URL,
  getThemeMeta,
  type CuquiThemeId,
} from './data/cuquiData';
import { useLatestRelease } from './hooks/useLatestRelease';
import { Scroll3DAssembly } from './components/Scroll3DAssembly';
import { CuquiBangBreakout, CuquiSettingsAppearance } from './components/RealCuquiParts';
import { PrivacyLockSection } from './components/PrivacyLockSection';
import { OdometerCounter } from './components/OdometerCounter';
import { DownloadSection } from './components/DownloadSection';
import { CuquiAtlasFooter } from './components/CuquiAtlasFooter';
import { SmartScreenModal, type DownloadKind } from './components/SmartScreenModal';

const CAPABILITIES = [
  {
    title: 'Gecko Engine & Extensions',
    body: 'Built directly on Firefox’s Gecko engine, preserving full compatibility with Firefox extensions and themes on about:addons.',
  },
  {
    title: 'Spaces',
    body: 'Keep school, studio work, and personal browsing in up to six isolated Spaces. Each Space restores its active tab, Tab Groups, Split View pairs, and pinned New Tab layout.',
  },
  {
    title: '10,731 Helium Bangs',
    body: 'Type !pin doggy pics, !yt jazz, !gh cuqui, or !w astronomy from the address bar or Start Page. Matched locally from Helium’s HTTPS bang catalog with instant Tab completion.',
  },
  {
    title: 'Free Placement & Grid Widgets',
    body: 'Place Calendar, Open-Meteo Weather, Analog and Digital clocks, Pomodoro, Habits, Notes, To-do lists, Bookmarks, and Offline Quotes on a 24-column grid or Free Placement canvas.',
  },
  {
    title: 'Custom Themes & Living Shaders',
    body: 'Switch between 12 curated palettes, build your own with live WCAG contrast validation, enable Windows Live Glass, or author custom GLSL fragment shaders.',
  },
  {
    title: 'Quick Search (Ctrl+K)',
    body: 'Press Ctrl+K or ⌘+Shift+Space to search open tabs across windows, history, Helium bangs, and browser actions in one clean floating overlay.',
  },
  {
    title: 'Split View & Tab Groups',
    body: 'Open two pages side by side or stacked vertically inside any Space without juggling overlapping desktop windows.',
  },
  {
    title: 'Keyboard Sounds & Lightweight Mode',
    body: 'Optional mechanical switch sound packs (muted in private windows and password fields), plus automatic media-safe idle tab sleeping and Lightweight Mode for modest hardware.',
  },
];

const QUICK_BANG_SAMPLES = [
  '!pin doggy pics',
  '!yt jazz study',
  '!gh cuqui',
  '!w astronomy',
  '!mdn backdrop-filter',
  '!crates serde',
];

export function App() {
  // User's persistent chosen theme (restored smoothly after scrolling past the 3D showcase)
  const [userThemeId, setUserThemeId] = useState<CuquiThemeId>('morning-cuqui');
  // Temporary scroll-driven theme preview while scrolling through Spaces & Themes in #showcase
  const [previewThemeId, setPreviewThemeId] = useState<CuquiThemeId | null>(null);
  const [bangPlayground, setBangPlayground] = useState('!pin doggy pics');
  const [downloadModal, setDownloadModal] = useState<{ open: boolean; kind: DownloadKind }>({
    open: false,
    kind: 'installer',
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const release = useLatestRelease();

  const openDownloadGuide = (kind: DownloadKind) => {
    setDownloadModal({ open: true, kind });
  };

  const displayedThemeId = previewThemeId ?? userThemeId;
  const themeMeta = getThemeMeta(displayedThemeId);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', displayedThemeId);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeMeta.swatches[0]);
  }, [displayedThemeId, themeMeta]);

  useEffect(() => {
    const loader = document.getElementById('cuqui-loader');
    if (!loader) return;

    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }

    let cancelled = false;
    let removeTimer: number | undefined;
    const minDelay = new Promise<void>((resolve) => window.setTimeout(resolve, 260));
    const pageLoad =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            window.addEventListener('load', () => resolve(), { once: true });
          });
    const fontsReady = document.fonts?.ready ? document.fonts.ready.then(() => undefined) : Promise.resolve();
    const safetyCap = new Promise<void>((resolve) => window.setTimeout(resolve, 1400));

    Promise.all([minDelay, Promise.race([Promise.all([pageLoad, fontsReady]), safetyCap])]).then(() => {
      if (cancelled) return;
      requestAnimationFrame(() => {
        if (cancelled) return;
        if (!window.location.hash) {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        }
        loader.classList.add('is-done');
        removeTimer = window.setTimeout(() => {
          loader.remove();
        }, 460);
      });
    });

    return () => {
      cancelled = true;
      if (removeTimer !== undefined) window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <header className="site-header">
        <div className="container site-header-inner">
          <a href="#top" className="brand-mark">
            <img src={CUQUI_ICON_URL} alt="Cuqui Browser" />
            <span>Cuqui</span>
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            <a href="#showcase">Interface</a>
            <a href="#bangs">Bangs</a>
            <a href="#themes">Themes</a>
            <a href="#privacy">Privacy</a>
            <a href="#download">Download</a>
          </nav>

          <div className="header-actions">
            <a
              href={release.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm header-github-btn"
            >
              GitHub <ArrowUpRight size={13} />
            </a>
            <a href="#download" className="btn btn-primary btn-sm">
              Download <ArrowRight size={13} />
            </a>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
            <div className="container mobile-nav-inner">
              <a href="#showcase" onClick={() => setMobileMenuOpen(false)}>Interface</a>
              <a href="#bangs" onClick={() => setMobileMenuOpen(false)}>Bangs</a>
              <a href="#themes" onClick={() => setMobileMenuOpen(false)}>Themes</a>
              <a href="#privacy" onClick={() => setMobileMenuOpen(false)}>Privacy</a>
              <a href="#download" onClick={() => setMobileMenuOpen(false)}>Download</a>
              <a
                href={release.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="mobile-nav-ext"
                onClick={() => setMobileMenuOpen(false)}
              >
                GitHub Repository <ArrowUpRight size={14} />
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* CLEAN EDITORIAL HERO (Zero shader clutter, zero theme pills, zero meta clutter) */}
        <section className="hero">
          <div className="container">
            <h1 className="hero-title">
              A <em>quieter</em> place
              <br />
              for your tabs.
            </h1>
            <p className="hero-lead">
              An open-source desktop browser built on Firefox&apos;s Gecko engine. Separate tabs into Spaces,
              search with 10,731 Helium bangs, place New Tab widgets freely, and theme every surface.
            </p>

            <div className="hero-actions">
              <a
                id="hero-download-cta"
                href={release.installerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg"
                onClick={() => openDownloadGuide('installer')}
              >
                <Download size={16} />
                Download for Windows
              </a>
              <a href="#showcase" className="btn btn-secondary btn-lg">
                Explore
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* DEAD-CENTER 3D SCROLL ASSEMBLY + SMOOTH ALL-THEME TRANSITION */}
        <Scroll3DAssembly
          activeThemeId={displayedThemeId}
          onSelectTheme={setUserThemeId}
          onPreviewTheme={setPreviewThemeId}
        />

        {/* LIVE HELIUM BANGS PLAYGROUND */}
        <section id="bangs" className="band" aria-labelledby="bangs-heading">
          <div className="container">
            <div className="band-header">
              <h2 id="bangs-heading">
                Bangs from <em>Helium</em>, built right in.
              </h2>
              <p>
                Type any shortcut from Helium&apos;s 10,731 HTTPS bang catalog right in Cuqui&apos;s address bar or
                start page. Press Tab to complete suggestions, resolved locally with zero proxy latency.
              </p>
            </div>

            <div className="playground-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CuquiBangBreakout value={bangPlayground} onChange={setBangPlayground} />

              <div className="bang-try-chips" role="group" aria-label="Sample Helium bangs">
                {QUICK_BANG_SAMPLES.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    className="bang-try-chip"
                    data-active={bangPlayground === sample}
                    onClick={() => setBangPlayground(sample)}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* LIVE FULL-SITE THEME STUDIO */}
        <section id="themes" className="band" aria-labelledby="themes-heading">
          <div className="container">
            <div className="band-header">
              <h2 id="themes-heading">
                One theme, <em>every</em> surface.
              </h2>
              <p>
                Click any theme inside Cuqui&apos;s actual Appearance settings below. Every palette updates both the
                browser and this entire website simultaneously.
              </p>
            </div>

            <div
              className="cuqui-window-shell"
              style={{ maxWidth: 1020, height: 500, marginInline: 'auto' }}
            >
              <CuquiSettingsAppearance themeId={userThemeId} onSelectTheme={setUserThemeId} />
            </div>
          </div>
        </section>

        {/* FULL-SCREEN APPLE-STYLE PRIVACY LOCK + WEBGL MATRIX SHADER */}
        <PrivacyLockSection
          release={release}
          bgHex={themeMeta.swatches[0]}
          inkHex={themeMeta.previewInk}
        />

        {/* PROOF METRICS */}
        <section className="band" aria-label="Cuqui browser specifications">
          <div className="container">
            <div className="stats-grid">
              <div className="stat-cell">
                <div className="stat-value">
                  <OdometerCounter target={10731} />
                </div>
                <div className="stat-label">Bundled Helium bangs</div>
                <div className="stat-detail">HTTPS site shortcuts matched locally on every keystroke.</div>
              </div>
              <div className="stat-cell">
                <div className="stat-value">
                  <OdometerCounter target={18} />
                </div>
                <div className="stat-label">Native New Tab widgets</div>
                <div className="stat-detail">Grid or Free Placement, up to 16 Space-pinned layouts.</div>
              </div>
              <div className="stat-cell">
                <div className="stat-value">
                  <OdometerCounter target={12} suffix="+" />
                </div>
                <div className="stat-label">Curated &amp; custom themes</div>
                <div className="stat-detail">Plus live WCAG Theme Designer and custom GLSL shaders.</div>
              </div>
              <div className="stat-cell">
                <div className="stat-value">
                  <OdometerCounter target={0} />
                </div>
                <div className="stat-label">Accounts or telemetry walls</div>
                <div className="stat-detail">Local IndexedDB profiles, offline quotes, open-source Gecko.</div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITY MATRIX */}
        <section id="features" className="band" aria-labelledby="features-heading">
          <div className="container">
            <div className="spec-layout">
              <div className="spec-aside">
                <h2 id="features-heading">
                  Everything built <em>natively</em>.
                </h2>
                <p>
                  No extension hacks or cloud accounts. Every feature ships directly inside Cuqui&apos;s Gecko overlay
                  and native browser interface.
                </p>
              </div>

              <div className="capability-grid">
                {CAPABILITIES.map((cap) => (
                  <article key={cap.title} className="capability-item">
                    <h3>{cap.title}</h3>
                    <p>{cap.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DOWNLOAD & BUILD FROM SOURCE */}
        <DownloadSection release={release} onDownload={openDownloadGuide} />
      </main>

      <CuquiAtlasFooter release={release} onDownload={openDownloadGuide} />

      <SmartScreenModal
        open={downloadModal.open}
        kind={downloadModal.kind}
        release={release}
        onClose={() => setDownloadModal((prev) => ({ ...prev, open: false }))}
      />
    </MotionConfig>
  );
}

export default App;
