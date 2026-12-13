import { RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CredentialCarousel } from '../components/credentials/CredentialCarousel';
import { CredentialModal } from '../components/credentials/CredentialModal';
import {
  buildCredentialRecords,
  sortCredentialRecords,
  type CredentialRecord,
} from '../components/credentials/credentialUtils';
import { useInfiniteCarousel } from '../components/credentials/useInfiniteCarousel';
import type { AchievementItem, CertificationItem } from '../types/portfolio';

interface AchievementsSectionProps {
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function AchievementsSection({
  certifications,
  achievements,
  loading = false,
  error = null,
  onRetry,
}: AchievementsSectionProps) {
  const [inspectedRecord, setInspectedRecord] = useState<CredentialRecord | null>(null);

  const records = useMemo(() => {
    const unified = buildCredentialRecords(certifications, achievements);
    return sortCredentialRecords(unified, 'newest');
  }, [certifications, achievements]);

  const modalOpen = Boolean(inspectedRecord);

  const {
    activeIndex,
    prevActiveIndex,
    prefersReducedMotion,
    setIsHovered,
    setIsTouchInteracting,
    goNext,
    goPrev,
    goToIndex,
  } = useInfiniteCarousel({
    itemCount: records.length,
    paused: loading || Boolean(error) || modalOpen,
  });

  return (
    <section id="achievements" className="border-b border-[#E2E8F0]/70 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Clean Minimal Certifications Heading */}
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">Certifications</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
            Certifications &amp; achievements.
          </h2>
        </div>

        {/* 3D Auto-Sliding Coverflow Carousel */}
        {error ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[14px] border border-[#FECACA] bg-[#FEF2F2] p-10 text-center">
            <p className="text-sm font-medium text-[#991B1B]">{error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-primary px-4 text-xs font-medium text-white transition-colors hover:bg-primary-hover cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : loading ? (
          <div className="mt-10 flex items-center justify-center">
            <div className="h-[420px] w-full max-w-[480px] animate-pulse rounded-[16px] border border-[#E2E8F0] bg-surface" />
          </div>
        ) : records.length === 0 ? (
          <div className="mt-10 rounded-[14px] border border-[#E2E8F0] bg-surface px-6 py-14 text-center text-sm text-[#526077]">
            No certifications added yet.
          </div>
        ) : (
          <CredentialCarousel
            records={records}
            activeIndex={activeIndex}
            prevActiveIndex={prevActiveIndex}
            prefersReducedMotion={prefersReducedMotion}
            onGoNext={goNext}
            onGoPrev={goPrev}
            onSelectIndex={goToIndex}
            onInspect={setInspectedRecord}
            onHoverChange={setIsHovered}
            onTouchInteractingChange={setIsTouchInteracting}
            modalOpen={modalOpen}
          />
        )}
      </div>

      {/* Large Zoomable Certificate Preview Modal */}
      <CredentialModal record={inspectedRecord} onClose={() => setInspectedRecord(null)} />
    </section>
  );
}
