import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Terminal } from 'lucide-react';
import type { LiveRelease } from '../hooks/useLatestRelease';

const CLI_SNIPPETS = {
  unix: {
    label: 'Linux & macOS',
    commands: [
      'git clone https://github.com/TheDerpyMit/cuqui.git && cd cuqui',
      'python3 gecko/scripts/check_env.py',
      'python3 gecko/scripts/build.py --mode artifact --package',
    ],
  },
  windows: {
    label: 'Windows (PowerShell)',
    commands: [
      'git clone https://github.com/TheDerpyMit/cuqui.git; cd cuqui',
      'python -m pip install Pillow',
      'python gecko/scripts/build.py --mode artifact --package',
    ],
  },
  verify: {
    label: 'Validate build',
    commands: [
      'cargo test --workspace',
      'npm --prefix webui ci && npm --prefix webui run build',
      'python3 gecko/scripts/smoke_test.py',
    ],
  },
} as const;

type CliKey = keyof typeof CLI_SNIPPETS;

export function DownloadSection({
  release,
  onDownload,
}: {
  release: LiveRelease;
  onDownload: (kind: 'installer' | 'portable') => void;
}) {
  const [tab, setTab] = useState<CliKey>('unix');
  const [copied, setCopied] = useState(false);

  const activeSnippet = CLI_SNIPPETS[tab];
  const rawText = activeSnippet.commands.join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="download" className="band" aria-labelledby="download-heading">
      <div className="container">
        <div className="spec-layout">
          <div className="spec-aside">
            <h2 id="download-heading">
              Try <em>Cuqui</em> today.
            </h2>
            <p>
              Public alpha ({release.version}, Gecko {release.geckoVersion}). Open-source, local-first, and no account
              or telemetry required.
            </p>
          </div>

          <div>
            <div className="download-list">
              <div className="download-row">
                <div>
                  <h3>Windows Setup Installer</h3>
                  <p>
                    Guided per-user installer with automatic SHA-256 verified updates built directly into{' '}
                    <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>Cuqui Settings → Updates</code>.
                  </p>
                  <div className="download-meta">
                    {release.installerName} · {release.installerSizeMb} MB · {release.publishedDate}
                  </div>
                </div>
                <a
                  id="download-win-installer"
                  href={release.installerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  onClick={() => onDownload('installer')}
                >
                  <Download size={15} />
                  Download .exe
                </a>
              </div>

              <div className="download-row">
                <div>
                  <h3>Windows Portable Archive</h3>
                  <p>
                    Extract and launch <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>cuqui.exe</code>{' '}
                    with zero admin privileges. Verify downloads against{' '}
                    <a
                      href={release.sha256Url}
                      rel="noreferrer"
                      style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}
                    >
                      SHA256SUMS.txt
                    </a>
                    .
                  </p>
                  <div className="download-meta">
                    {release.portableName} · {release.portableSizeMb} MB · x64
                  </div>
                </div>
                <a
                  id="download-win-portable"
                  href={release.portableUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  onClick={() => onDownload('portable')}
                >
                  <Download size={15} />
                  Portable .zip
                </a>
              </div>

              <div className="download-row">
                <div>
                  <h3>macOS, Linux &amp; Desktop CI Builds</h3>
                  <p>
                    Automated desktop builds for Windows, macOS, and Linux are published on GitHub Actions, or compile
                    locally in minutes using Gecko&apos;s artifact build mode.
                  </p>
                  <div className="download-meta">build-gecko.yml · Artifact &amp; Release modes</div>
                </div>
                <a
                  id="browse-ci-artifacts"
                  href={release.workflowsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  Browse builds
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>

            <div className="cli-box" aria-label="Build Cuqui from source">
              <div className="cli-tabs">
                <div className="cli-tab-group" role="tablist">
                  {(Object.keys(CLI_SNIPPETS) as CliKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={tab === key}
                      data-active={tab === key}
                      className="cli-tab"
                      onClick={() => {
                        setTab(key);
                        setCopied(false);
                      }}
                    >
                      {CLI_SNIPPETS[key].label}
                    </button>
                  ))}
                </div>
                <button type="button" className="cli-copy-btn" onClick={() => void handleCopy()}>
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="cli-code">
                {activeSnippet.commands.map((line, i) => (
                  <div key={i}>
                    <span className="cli-prompt">$ </span>
                    {line}
                  </div>
                ))}
              </pre>
            </div>

            <p
              style={{
                marginTop: 16,
                fontSize: 13,
                color: 'var(--ink-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <Terminal size={14} style={{ color: 'var(--accent)' }} />
              <span>
                Spotted an alpha bug? Share your OS and build version on the{' '}
                <a
                  href={release.issuesUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}
                >
                  GitHub issue tracker
                </a>
                .
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
