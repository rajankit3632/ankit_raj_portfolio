import { Award, Code2, Compass, Cpu, FileCheck2, Trophy, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CertificateCategory } from '../../types/portfolio';
import {
  getIssuerInitials,
  resolveCredentialImageUrl,
  type CredentialRecord,
} from './credentialUtils';

interface IssuerAvatarProps {
  issuer: string;
  issuerLogo?: string;
  size?: 'sm' | 'md';
}

export function IssuerAvatar({ issuer, issuerLogo, size = 'md' }: IssuerAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [issuerLogo]);

  const dim = size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-xs';

  if (issuerLogo && !imgFailed) {
    return (
      <div
        className={`${dim} flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-[#E2E8F0] bg-surface p-1`}
      >
        <img
          src={issuerLogo}
          alt={`${issuer} logo`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dim} flex shrink-0 items-center justify-center rounded-[9px] border border-primary/20 bg-primary/[0.06] font-display font-bold tracking-tight text-primary`}
    >
      {getIssuerInitials(issuer)}
    </div>
  );
}

export function CategoryIcon({
  category,
  className = 'h-3.5 w-3.5',
}: {
  category: CertificateCategory;
  className?: string;
}) {
  switch (category) {
    case 'Technical':
      return <Code2 className={`${className} text-primary`} />;
    case 'Hackathons':
      return <Cpu className={`${className} text-secondary`} />;
    case 'Competitions':
      return <Trophy className={`${className} text-primary`} />;
    case 'Leadership':
      return <Users className={`${className} text-accent`} />;
    case 'Courses & Programs':
      return <FileCheck2 className={`${className} text-secondary`} />;
    case 'Workshops':
      return <Compass className={`${className} text-accent`} />;
    default:
      return <Award className={`${className} text-primary`} />;
  }
}

interface CredentialPreviewGraphicProps {
  record: CredentialRecord;
  variant?: 'card' | 'compact' | 'modal';
  priority?: boolean;
  isCenter?: boolean;
  className?: string;
}

export function CredentialPreviewGraphic({
  record,
  variant = 'card',
  priority = false,
  isCenter = false,
  className = '',
}: CredentialPreviewGraphicProps) {
  const resolvedImageUrl = resolveCredentialImageUrl(record);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgError(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [resolvedImageUrl]);

  if (resolvedImageUrl && !imgError) {
    const eager = priority || isCenter || variant === 'modal';

    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-background ${
          variant === 'modal' ? 'p-2 sm:p-3' : 'p-2.5 sm:p-3'
        } ${className}`}
      >
        {!imgLoaded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 animate-pulse rounded-[8px] bg-[#E2E8F0]/55"
          />
        )}
        <img
          ref={imgRef}
          src={resolvedImageUrl}
          alt={`${record.title} certificate from ${record.issuer}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={isCenter || variant === 'modal' ? 'high' : 'auto'}
          draggable={false}
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            console.warn(
              `[CredentialPreviewGraphic] Failed to load certificate image for "${record.title}":`,
              resolvedImageUrl,
            );
            setImgError(true);
          }}
          className={
            variant === 'modal'
              ? 'relative z-10 h-auto max-h-full w-full object-contain select-none'
              : 'relative z-10 h-full w-full object-contain select-none transition-transform duration-300 group-hover:scale-[1.015]'
          }
        />
      </div>
    );
  }

  // Truthful minimal fallback when no certificate image file has been uploaded or image failed to load
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-background px-6 py-8 text-center ${className}`}
    >
      <p className="font-display text-sm font-semibold text-ink/75">{record.title}</p>
      <p className="mt-1 text-xs text-[#64748B]">
        {imgError
          ? 'Certificate image could not be loaded'
          : 'Certificate image not uploaded yet'}
      </p>
    </div>
  );
}
