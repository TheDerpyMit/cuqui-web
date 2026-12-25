import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, ExternalLink, FileCheck2, ShieldCheck, X } from 'lucide-react';
import type { LiveRelease } from '../hooks/useLatestRelease';

export type DownloadKind = 'installer' | 'portable';

interface SmartScreenModalProps {
  open: boolean;
  kind: DownloadKind;
  release: LiveRelease;
  onClose: () => void;
}

export function SmartScreenModal({ open, kind, release, onClose }: SmartScreenModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const fileName = kind === 'installer' ? release.installerName : release.portableName;
  const downloadUrl = kind === 'installer' ? release.installerUrl : release.portableUrl;
  const label = kind === 'installer' ? 'Windows Setup Installer (.exe)' : 'Windows Portable Archive (.zip)';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ss-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="smartscreen-modal-title"
        >
          <motion.div
            className="ss-modal"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ss-header">
              <div>
                <h2 id="smartscreen-modal-title" className="ss-title">
                  Your download has started
                </h2>
                <p className="ss-subtitle">{label}</p>
              </div>
              <button
                type="button"
                className="ss-close"
                aria-label="Close popup"
                onClick={onClose}
              >
                <X size={16} />
              </button>
            </div>

            <p className="ss-note">
              Cuqui is an independent, open-source public alpha built to stay free by a very small group of people.
              Because Windows code-signing certificates cost <strong>$300+ per year</strong>, releases are currently
              unsigned, so Windows may display an unknown publisher notice on first launch.
            </p>

            <div className="ss-verify-card">
              <div className="ss-verify-row">
                <span className="ss-verify-label">File</span>
                <code className="ss-verify-value">{fileName}</code>
              </div>
              <div className="ss-verify-row">
                <span className="ss-verify-label">Release</span>
                <span className="ss-verify-value">{release.version} · Gecko {release.geckoVersion} · MPL-2.0</span>
              </div>
              <div className="ss-verify-row">
                <span className="ss-verify-label">Integrity</span>
                <a href={release.sha256Url} target="_blank" rel="noopener noreferrer" className="ss-link">
                  <FileCheck2 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
                  Verify SHA256SUMS.txt
                </a>
              </div>
            </div>

            <ul className="ss-verify-list">
              <li>
                <ShieldCheck size={15} className="ss-verify-icon" aria-hidden="true" />
                <span>Compare your download against the published SHA-256 checksum before running it.</span>
              </li>
              <li>
                <ExternalLink size={14} className="ss-verify-icon" aria-hidden="true" />
                <span>Prefer not to run prebuilt binaries? Every commit and build script is public on GitHub.</span>
              </li>
            </ul>

            <div className="ss-actions">
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <Download size={14} />
                Download didn&apos;t start? Try again
              </a>
              <a
                href={release.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                View source code
                <ExternalLink size={13} />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
