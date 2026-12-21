import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import {
  CUQUI_ICON_URL,
  CUQUI_THEMES,
  RELEASE_INFO,
  getThemeMeta,
  type CuquiThemeId,
} from './data/cuquiData';
import { Scroll3DAssembly } from './components/Scroll3DAssembly';
import { CuquiBangBreakout, CuquiSettingsAppearance } from './components/RealCuquiParts';
import { OdometerCounter } from './components/OdometerCounter';
import { DownloadSection } from './components/DownloadSection';
import { BlueprintWordmark } from './components/BlueprintWordmark';

const CAPABILITIES = [
  {
    title: 'Gecko 162 + Rust Core',
    body: 'Built directly on Firefox’s Gecko engine paired with Cuqui’s native Rust workspace, preserving full compatibility with Firefox extensions and themes on about:addons.',
  },
  {
    title: 'Spaces',
    body: 'Keep school, studio work, and personal browsing in up to six isolated Spaces—each restoring its active tab, Tab Groups, Split View pairs, and Space-pinned New Tab layout.',
  },
  {
    title: '10,731 Helium Bangs',
    body: 'Type !pin doggy pics, !yt jazz, !gh cuqui, or !w astronomy from the address bar or Start Page. Matched locally from Helium’s HTTPS bang catalog with instant Tab completion.',
  },
  {
    title: 'Free Placement & Grid Widgets',
    body: 'Place Calendar, Open-Meteo Weather, Analog & Digital clocks, Pomodoro, Habits, Notes, To-do lists, Bookmarks, and Offline Quotes on a 24-column grid or Free Placement canvas.',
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
  // Default to Morning Cuqui — matches user's real screenshots & Zen warm paper aesthetic.
  // Changing themeId transforms the ENTIRE WEBSITE + every Cuqui UI instance simultaneously!
  const [themeId, setThemeId] = useState<CuquiThemeId>('morning-cuqui');
  const [bangPlayground, setBangPlayground] = useState('!pin doggy pics');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getThemeMeta(themeId).swatches[0]);
  }, [themeId]);

  const headerSwatches = CUQUI_THEMES.slice(0, 6);

  return (
    <MotionConfig reducedMotion="user">
      {/* Clean Minimal Editorial Header (zero fake numbered indices) */}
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
            <a href="#features">Features</a>
            <a href="#download">Download</a>
          </nav>

          <div className="header-actions">
            {/* Live Full-Website Theme Swatch Picker */}
            <div className="header-swatches" role="group" aria-label="Switch website and browser theme">
              {headerSwatches.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="header-swatch"
                  title={`Switch theme to ${t.name}`}
                  aria-label={`Switch theme to ${t.name}`}
                  data-active={themeId === t.id}
                  style={{
                    background: `linear-gradient(135deg, ${t.swatches[0]} 50%, ${t.accent} 50%)`,
                  }}
                  onClick={() => setThemeId(t.id)}
                />
              ))}
            </div>

            <a
              href={RELEASE_INFO.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              GitHub <ArrowUpRight size={13} />
            </a>
            <a href="#download" className="btn btn-primary btn-sm">
              Download <ArrowRight size={13} />
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* HERO — Clean Zen × OpenCode Typography + Full-Site Live Theme Switcher */}
        <section className="hero">
          <div className="container">
            <h1 className="hero-title">
              A <em>quieter</em> place
              <br />
              for your tabs.
            </h1>
            <p className="hero-lead">
              An open-source desktop browser built on Firefox’s Gecko engine and Rust. Separate tabs into Spaces,
              search with 10,731 Helium bangs, place New Tab widgets freely, and theme every surface.
            </p>

            <div className="hero-actions">
              <a id="hero-download-cta" href={RELEASE_INFO.installerUrl} className="btn btn-primary btn-lg">
                <Download size={16} />
                Download for Windows
              </a>
              <a href="#showcase" className="btn btn-secondary btn-lg">
                Watch UI assemble
                <ArrowRight size={16} />
              </a>
            </div>

            <div className="hero-meta">
              <span>{RELEASE_INFO.version}</span>
              <span>·</span>
              <span>Gecko {RELEASE_INFO.geckoVersion}</span>
              <span>·</span>
              <span>Firefox extensions compatible</span>
            </div>

            {/* Clicking ANY theme here transforms the ENTIRE website & live browser together */}
            <div className="theme-bar-wrap" role="group" aria-label="Try Cuqui themes across this website">
              {CUQUI_THEMES.slice(0, 8).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="theme-pill"
                  data-active={themeId === t.id}
                  onClick={() => setThemeId(t.id)}
                >
                  <span
                    className="theme-pill-dot"
                    style={{
                      background: `linear-gradient(135deg, ${t.swatches[0]} 50%, ${t.accent} 50%)`,
                    }}
                  />
                  {t.shortName}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* DEAD-CENTER CONTINUOUS 3D SCROLL ASSEMBLY OF THE ACTUAL CUQUI BROWSER */}
        <Scroll3DAssembly themeId={themeId} onSelectTheme={setThemeId} />

        {/* LIVE HELIUM BANGS PLAYGROUND (Using exact Cuqui URL bar breakout from image_5.png) */}
        <section id="bangs" className="band" aria-labelledby="bangs-heading">
          <div className="container">
            <div className="band-header">
              <h2 id="bangs-heading">
                Bangs from <em>Helium</em>, built right in.
              </h2>
              <p>
                Type any shortcut from Helium’s 10,731 HTTPS bang catalog right in Cuqui’s address bar or start page.
                Press Tab to complete suggestions—resolved locally with zero proxy latency.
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

        {/* LIVE FULL-SITE THEME STUDIO (Exact Cuqui Settings -> Appearance screen from image_6.png) */}
        <section id="themes" className="band" aria-labelledby="themes-heading">
          <div className="container">
            <div className="band-header">
              <h2 id="themes-heading">
                One theme, <em>every</em> surface.
              </h2>
              <p>
                Click any theme inside Cuqui’s actual Appearance settings below. Every palette updates both the browser
                and this entire website simultaneously.
              </p>
            </div>

            <div
              className="cuqui-window-shell"
              style={{ maxWidth: 1020, height: 500, marginInline: 'auto' }}
            >
              <CuquiSettingsAppearance themeId={themeId} onSelectTheme={setThemeId} />
            </div>
          </div>
        </section>

        {/* PROOF METRICS (Real verifiable numbers from Cuqui's repo) */}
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

        {/* CAPABILITY MATRIX (OpenCode structural clarity, zero fake numbers) */}
        <section id="features" className="band" aria-labelledby="features-heading">
          <div className="container">
            <div className="spec-layout">
              <div className="spec-aside">
                <h2 id="features-heading">
                  Everything built <em>natively</em>.
                </h2>
                <p>
                  No extension hacks or cloud accounts. Every feature ships directly inside Cuqui’s Gecko overlay and
                  native Rust core.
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
        <DownloadSection />
      </main>

      {/* EDITORIAL FOOTER + INTERACTIVE BLUEPRINT WORDMARK */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <div className="footer-brand">
                <img src={CUQUI_ICON_URL} alt="" />
                <span>Cuqui Browser</span>
              </div>
              <p className="footer-tagline">
                A quieter place for your tabs. Open-source desktop browser built on Firefox’s Gecko engine and Rust.
              </p>
              <a href={RELEASE_INFO.installerUrl} className="btn footer-cta">
                <Download size={15} />
                Download {RELEASE_INFO.version}
              </a>
            </div>

            <div className="footer-col">
              <h4>Browser</h4>
              <ul>
                <li>
                  <a href="#showcase">3D Interface Tour</a>
                </li>
                <li>
                  <a href="#bangs">Helium Bangs</a>
                </li>
                <li>
                  <a href="#themes">Themes &amp; Shaders</a>
                </li>
                <li>
                  <a href="#features">Features</a>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Releases</h4>
              <ul>
                <li>
                  <a href={RELEASE_INFO.releasesUrl} target="_blank" rel="noreferrer">
                    Latest Release ({RELEASE_INFO.version})
                  </a>
                </li>
                <li>
                  <a href={RELEASE_INFO.workflowsUrl} target="_blank" rel="noreferrer">
                    Desktop CI Builds
                  </a>
                </li>
                <li>
                  <a href={RELEASE_INFO.sha256Url} target="_blank" rel="noreferrer">
                    SHA-256 Checksums
                  </a>
                </li>
                <li>
                  <a href="#download">Build from Source</a>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Open Source</h4>
              <ul>
                <li>
                  <a href={RELEASE_INFO.repoUrl} target="_blank" rel="noreferrer">
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a href={RELEASE_INFO.issuesUrl} target="_blank" rel="noreferrer">
                    Report a Bug
                  </a>
                </li>
                <li>
                  <a href="https://helium.computer/bangs" target="_blank" rel="noreferrer">
                    Helium Bang Catalog
                  </a>
                </li>
                <li>
                  <a href="https://github.com/dvmnum/torii" target="_blank" rel="noreferrer">
                    Torii Widget Attribution
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-meta">
            <span>
              Built in the open by{' '}
              <a href={RELEASE_INFO.repoUrl} target="_blank" rel="noreferrer">
                TheDerpyMit
              </a>{' '}
              · Gecko {RELEASE_INFO.geckoVersion} · MPL-2.0
            </span>
            <span>Helium bangs MIT (Kagi Search / imput) · New Tab widgets adapted from Torii (MIT)</span>
          </div>

          <BlueprintWordmark />
        </div>
      </footer>
    </MotionConfig>
  );
}

export default App;
