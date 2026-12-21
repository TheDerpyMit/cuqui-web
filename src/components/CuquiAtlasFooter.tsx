import { Download } from 'lucide-react';
import { CUQUI_ICON_URL } from '../data/cuquiData';
import type { LiveRelease } from '../hooks/useLatestRelease';
import { FooterFlappyGame } from './FooterFlappyGame';

export function CuquiAtlasFooter({
  release,
  onDownload,
}: {
  release: LiveRelease;
  onDownload?: (kind: 'installer' | 'portable') => void;
}) {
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

        {/* Minimal playable Flappy Cuqui mini-game */}
        <FooterFlappyGame />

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
