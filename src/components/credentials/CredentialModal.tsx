import {
  BadgeCheck,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Hash,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CategoryIcon, CredentialPreviewGraphic, IssuerAvatar } from './CredentialPreviewGraphic';
import { resolveCredentialImageUrl, type CredentialRecord } from './credentialUtils';

interface CredentialModalProps {
  record: CredentialRecord | null;
  onClose: () => void;
}

const MIN_ZOOM = 100;
const MAX_ZOOM = 225;
const ZOOM_STEP = 25;

export function CredentialModal({ record, onClose }: CredentialModalProps) {
  const [zoom, setZoom] = useState(100);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setZoom(100);
    setCopiedId(false);
  }, [record?.id]);

  useEffect(() => {
    if (!record) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === '+' || event.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP));
      } else if (event.key === '-') {
        setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP));
      } else if (event.key === '0') {
        setZoom(100);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [record, onClose]);

  const handleCopyId = async () => {
    if (!record?.credentialId) return;
    try {
      await navigator.clipboard.writeText(record.credentialId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted iframe
    }
  };

  return (
    <AnimatePresence>
      {record && (
        <motion.div
          key="credential-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credential-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 sm:p-6"
        >
          <motion.div
            key={record.id}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-surface shadow-2xl"
          >
            {/* Modal Header + Zoom Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-surface px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <IssuerAvatar issuer={record.issuer} issuerLogo={record.issuerLogo} size="md" />
                <div className="min-w-0">
                  <h3
                    id="credential-modal-title"
                    className="truncate font-display text-base font-bold text-ink sm:text-lg"
                  >
                    {record.title}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#526077]">
                    <span className="font-medium text-ink/80">{record.issuer}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <CategoryIcon category={record.category} className="h-3 w-3" />
                      <span>{record.category}</span>
                    </span>
                    {record.verified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-primary">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          <span>Verified</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  className="inline-flex items-center rounded-[10px] border border-[#E2E8F0] bg-background p-0.5"
                  aria-label="Preview zoom controls"
                >
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Zoom out"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] text-ink/75 transition-colors hover:bg-surface hover:text-primary disabled:opacity-40 cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3.25rem] text-center font-mono text-xs font-medium text-ink tabular-nums">
                    {zoom}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="Zoom in"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] text-ink/75 transition-colors hover:bg-surface hover:text-primary disabled:opacity-40 cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    disabled={zoom === 100}
                    aria-label="Reset zoom"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] text-ink/75 transition-colors hover:bg-surface hover:text-primary disabled:opacity-40 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close certificate preview"
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-surface text-ink/70 transition-colors hover:border-primary/35 hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Large Zoomable Preview Stage */}
            <div className="relative flex-1 overflow-auto bg-background p-4 sm:p-6">
              <div className="flex min-h-[260px] items-center justify-center sm:min-h-[340px]">
                <div
                  style={{
                    width: `${zoom}%`,
                    maxWidth: zoom === 100 ? '760px' : 'none',
                  }}
                  className="transition-[width] duration-200 ease-out"
                >
                  <div
                    className={`w-full overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-surface shadow-xs ${
                      resolveCredentialImageUrl(record) ? '' : 'aspect-[16/10]'
                    }`}
                  >
                    <CredentialPreviewGraphic
                      record={record}
                      variant="modal"
                      priority
                      isCenter
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Credential Metadata & Actions Footer */}
            <div className="border-t border-[#E2E8F0] bg-surface px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="space-y-2.5 max-w-2xl">
                  {record.description && (
                    <p className="text-sm leading-relaxed text-[#526077]">{record.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#526077]">
                    {record.issueDate && (
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-secondary" />
                        <span>Issued {record.issueDate}</span>
                      </span>
                    )}

                    {record.credentialId && (
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                        <Hash className="h-3.5 w-3.5 text-accent" />
                        <span>ID: {record.credentialId}</span>
                        <button
                          type="button"
                          onClick={() => void handleCopyId()}
                          aria-label="Copy credential ID"
                          className="ml-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-sans font-medium text-primary hover:bg-primary/[0.08] transition-colors cursor-pointer"
                        >
                          {copiedId ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {record.credentialUrl && (
                    <a
                      href={record.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-xs font-medium text-white shadow-xs shadow-primary/20 transition-colors hover:bg-primary-hover whitespace-nowrap shrink-0"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-surface px-4 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:bg-background cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
