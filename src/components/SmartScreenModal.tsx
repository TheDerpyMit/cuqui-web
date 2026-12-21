import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Download, ExternalLink, X } from 'lucide-react';
import type { LiveRelease } from '../hooks/useLatestRelease';

export type DownloadKind = 'installer' | 'portable';

interface SmartScreenModalProps {
  open: boolean;
  kind: DownloadKind;
  release: LiveRelease;
  onClose: () => void;
}

export function SmartScreenModal({ open, kind, release, onClose }: SmartScreenModalProps) {
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    if (!open) return;
    setStep(1);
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
              Cuqui is not code-signed yet because it is built to be free by a very small group of people. Windows
              code-signing certificates cost <strong>$300+ per year</strong>, so we cannot prevent the Windows
              SmartScreen prompt right now. You can always verify the file with{' '}
              <a href={release.sha256Url} target="_blank" rel="noreferrer" className="ss-link">
                SHA-256 checksums
              </a>{' '}
              or build Cuqui directly from source.
            </p>

            {/* Step switcher */}
            <div className="ss-steps" role="tablist" aria-label="Windows SmartScreen guide steps">
              <button
                type="button"
                role="tab"
                aria-selected={step === 1}
                data-active={step === 1}
                className="ss-step-btn"
                onClick={() => setStep(1)}
              >
                <span className="ss-step-num">{step > 1 ? <Check size={12} /> : '1'}</span>
                Click &ldquo;More info&rdquo;
              </button>
              <ArrowRight size={13} className="ss-step-arrow" aria-hidden="true" />
              <button
                type="button"
                role="tab"
                aria-selected={step === 2}
                data-active={step === 2}
                className="ss-step-btn"
                onClick={() => setStep(2)}
              >
                <span className="ss-step-num">2</span>
                Click &ldquo;Run anyway&rdquo;
              </button>
            </div>

            {/* Authentic Windows Defender SmartScreen Dialog Replica */}
            <div className="ws-window" aria-label="Example Windows Defender SmartScreen popup">
              <div className="ws-body">
                <h3 className="ws-heading">Windows protected your PC</h3>
                <p className="ws-text">
                  Microsoft Defender SmartScreen prevented an unrecognized app from starting. Running this app might
                  put your PC at risk.
                </p>

                {step === 1 ? (
                  <button
                    type="button"
                    className="ws-more-info ws-highlight"
                    onClick={() => setStep(2)}
                  >
                    More info
                    <span className="ws-callout-tag">Click here</span>
                  </button>
                ) : (
                  <div className="ws-details">
                    <div>
                      <span>App:</span> <strong>{fileName}</strong>
                    </div>
                    <div>
                      <span>Publisher:</span> <strong>Unknown publisher</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="ws-footer">
                {step === 2 && (
                  <button
                    type="button"
                    className="ws-btn ws-highlight-btn"
                    onClick={() => setStep(1)}
                  >
                    Run anyway
                    <span className="ws-callout-tag ws-callout-top">Then click here</span>
                  </button>
                )}
                <button type="button" className="ws-btn" onClick={() => setStep(step === 1 ? 2 : 1)}>
                  Don&apos;t run
                </button>
              </div>
            </div>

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
                rel="noreferrer"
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
