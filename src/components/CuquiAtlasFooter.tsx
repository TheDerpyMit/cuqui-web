import { useState, type PointerEvent } from 'react';
import { Download } from 'lucide-react';
import { CUQUI_ICON_URL } from '../data/cuquiData';
import type { LiveRelease } from '../hooks/useLatestRelease';

export function CuquiAtlasFooter({
  release,
  onDownload,
}: {
  release: LiveRelease;
  onDownload?: (kind: 'installer' | 'portable') => void;
}) {
  const [tilt, setTilt] = useState(0);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    setTilt(nx * 14);
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <div className="footer-brand">
              <img src={CUQUI_ICON_URL} alt="" />
              <span>Cuqui Browser</span>
            </div>
            <p className="footer-tagline">
              A quieter place for your tabs. Open-source desktop browser built on Firefox&apos;s Gecko engine.
            </p>
            <a
              href={release.installerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn footer-cta"
              onClick={() => onDownload?.('installer')}
            >
              <Download size={15} />
              Download {release.version}
            </a>
          </div>

          <div className="footer-col">
            <h4>Browser</h4>
            <ul>
              <li>
                <a href="#showcase">Explore Interface</a>
              </li>
              <li>
                <a href="#bangs">Helium Bangs</a>
              </li>
              <li>
                <a href="#themes">Themes &amp; Shaders</a>
              </li>
              <li>
                <a href="#privacy">Privacy &amp; Open Source</a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Releases</h4>
            <ul>
              <li>
                <a href={release.releasesUrl} target="_blank" rel="noreferrer">
                  Latest Release ({release.version})
                </a>
              </li>
              <li>
                <a href={release.workflowsUrl} target="_blank" rel="noreferrer">
                  Desktop CI Builds
                </a>
              </li>
              <li>
                <a href={release.sha256Url} target="_blank" rel="noreferrer">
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
                <a href={release.repoUrl} target="_blank" rel="noreferrer">
                  GitHub Repository
                </a>
              </li>
              <li>
                <a href={release.issuesUrl} target="_blank" rel="noreferrer">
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

        {/* Original Cuqui Atlas Horizon Crest */}
        <div
          className="atlas-horizon"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setTilt(0)}
        >
          <svg
            viewBox="0 0 1100 220"
            className="atlas-horizon-svg"
            aria-hidden="true"
            fill="none"
          >
            <g style={{ transform: `translateX(${tilt.toFixed(1)}px)`, transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
              {/* Concentric globe horizon arcs */}
              <path
                d="M 40 220 A 560 560 0 0 1 1060 220"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              <path
                d="M 135 220 A 470 470 0 0 1 965 220"
                stroke="currentColor"
                strokeOpacity="0.11"
                strokeWidth="1"
              />
              <path
                d="M 245 220 A 380 380 0 0 1 855 220"
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="1"
                strokeDasharray="4 7"
              />
              {/* Subtle atlas meridian ribs */}
              <path
                d="M 550 38 V 220"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeWidth="1"
              />
              <path
                d="M 550 38 Q 410 120 355 220"
                stroke="currentColor"
                strokeOpacity="0.10"
                strokeWidth="1"
              />
              <path
                d="M 550 38 Q 690 120 745 220"
                stroke="currentColor"
                strokeOpacity="0.10"
                strokeWidth="1"
              />
              <path
                d="M 550 38 Q 280 110 195 220"
                stroke="currentColor"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
              <path
                d="M 550 38 Q 820 110 905 220"
                stroke="currentColor"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
            </g>
          </svg>

          <div className="atlas-crest-center">
            <img src={CUQUI_ICON_URL} alt="Cuqui curled asleep on the globe" className="atlas-crest-icon" />
            <div className="atlas-crest-wordmark">
              <em>Cuqui</em>
            </div>
            <p className="atlas-crest-sub">A quieter place for your tabs.</p>
          </div>
        </div>

        <div className="footer-meta">
          <span>
            Built in the open by{' '}
            <a href={release.repoUrl} target="_blank" rel="noreferrer">
              TheDerpyMit
            </a>{' '}
            · Gecko {release.geckoVersion} · MPL-2.0
          </span>
          <span>Helium bangs MIT (Kagi Search / imput) · New Tab widgets adapted from Torii (MIT)</span>
        </div>
      </div>
    </footer>
  );
}
