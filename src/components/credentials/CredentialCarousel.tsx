import { BadgeCheck, ChevronLeft, ChevronRight, ExternalLink, Eye } from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import { CredentialPreviewGraphic, IssuerAvatar } from './CredentialPreviewGraphic';
import type { CredentialRecord } from './credentialUtils';
import {
  COVERFLOW_TRANSITION_MS,
  getCircularOffset,
} from './useInfiniteCarousel';

interface CredentialCarouselProps {
  records: CredentialRecord[];
  activeIndex: number;
  prevActiveIndex: number | null;
  prefersReducedMotion: boolean;
  onGoNext: () => void;
  onGoPrev: () => void;
  onSelectIndex: (index: number) => void;
  onInspect: (record: CredentialRecord) => void;
  onHoverChange: (hovered: boolean) => void;
  onTouchInteractingChange: (touching: boolean) => void;
  modalOpen: boolean;
}

const SWIPE_THRESHOLD_PX = 42;

export function CredentialCarousel({
  records,
  activeIndex,
  prevActiveIndex,
  prefersReducedMotion,
  onGoNext,
  onGoPrev,
  onSelectIndex,
  onInspect,
  onHoverChange,
  onTouchInteractingChange,
  modalOpen,
}: CredentialCarouselProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(1024);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isHorizontalSwipeRef = useRef<boolean>(false);
  const swipeDeltaRef = useRef<number>(0);
  const suppressNextClickRef = useRef<boolean>(false);

  const count = records.length;

  // Measure carousel stage width dynamically for responsive 3D geometry
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      if (el.clientWidth > 0) {
        setStageWidth(el.clientWidth);
      }
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Keyboard Left / Right navigation when visible and modal is closed
  useEffect(() => {
    if (count <= 1 || modalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const inViewport =
        rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
      if (!inViewport) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onGoPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onGoNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [count, modalOpen, onGoNext, onGoPrev]);

  if (count === 0) return null;

  // Single certificate cleanly centered
  if (count === 1) {
    const single = records[0];
    return (
      <div className="mt-10 mx-auto max-w-[500px]">
        <CoverflowCard
          record={single}
          isCenter
          priority
          onCenterInspect={() => onInspect(single)}
          onSideSelect={() => {}}
        />
      </div>
    );
  }

  // Responsive 3D Coverflow geometry (Desktop / Tablet / Mobile)
  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;

  const cardWidth = isMobile
    ? Math.min(310, Math.round(stageWidth * 0.78))
    : isTablet
      ? Math.min(410, Math.round(stageWidth * 0.54))
      : Math.min(480, Math.round(stageWidth * 0.46));

  // Horizontal distance of side cards from center (keeps 3 cards cleanly framed with zero overflow)
  const sideTranslateX = isMobile
    ? Math.round(cardWidth * 0.56)
    : isTablet
      ? Math.round(cardWidth * 0.62)
      : Math.round(cardWidth * 0.68);

  const farTranslateX = Math.round(sideTranslateX * 1.38);
  const sideScale = isMobile ? 0.76 : isTablet ? 0.75 : 0.76;
  const sideDepthZ = isMobile ? -90 : isTablet ? -130 : -160;
  const sideRotateY = isMobile ? 8 : isTablet ? 10 : 12;

  // Mobile swipe handlers (never blocks vertical scrolling or accidentally opens preview)
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    isHorizontalSwipeRef.current = false;
    swipeDeltaRef.current = 0;
    onTouchInteractingChange(true);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch || touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;

    if (!isHorizontalSwipeRef.current && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      isHorizontalSwipeRef.current = true;
    }

    if (isHorizontalSwipeRef.current) {
      swipeDeltaRef.current = dx;
    }
  };

  const finishTouch = (applySwipe: boolean) => {
    const dx = swipeDeltaRef.current;
    const wasHorizontal = isHorizontalSwipeRef.current;

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isHorizontalSwipeRef.current = false;
    swipeDeltaRef.current = 0;
    onTouchInteractingChange(false);

    if (applySwipe && wasHorizontal && Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 250);
      if (dx < 0) {
        onGoNext();
      } else {
        onGoPrev();
      }
    }
  };

  const handleCenterInspect = (record: CredentialRecord) => {
    if (suppressNextClickRef.current) return;
    onInspect(record);
  };

  const handleSideSelect = (index: number) => {
    if (suppressNextClickRef.current) return;
    onSelectIndex(index);
  };

  const transitionCss = prefersReducedMotion
    ? 'none'
    : `transform ${COVERFLOW_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${COVERFLOW_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="3D Certifications Coverflow Carousel"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => finishTouch(true)}
      onTouchCancel={() => finishTouch(false)}
      className="relative mt-10 overflow-hidden py-4 outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:rounded-[16px]"
    >
      {/* 3D Perspective Coverflow Stage */}
      <div
        className="relative mx-auto flex min-h-[520px] w-full items-center justify-center sm:min-h-[580px] lg:min-h-[620px]"
        style={{
          perspective: '1200px',
          transformStyle: 'preserve-3d',
        }}
      >
        {records.map((record, index) => {
          const offset = getCircularOffset(index, activeIndex, count);
          const isCenter = offset === 0;
          const isLeft = offset === -1;
          const isRight = offset === 1;
          const isVisible = isCenter || isLeft || isRight;

          // Keep the wrapping card cleanly behind center & departing card on 3-card loops
          const isWrappingBehind =
            count === 3 &&
            prevActiveIndex !== null &&
            index !== activeIndex &&
            index !== prevActiveIndex;

          let translateX = 0;
          let translateZ = 0;
          let rotateY = 0;
          let scale = 1;
          let opacity = 1;
          let zIndex = 30;

          if (isCenter) {
            translateX = 0;
            translateZ = 0;
            rotateY = 0;
            scale = 1;
            opacity = 1;
            zIndex = 30;
          } else if (isLeft) {
            translateX = -sideTranslateX;
            translateZ = sideDepthZ;
            rotateY = sideRotateY;
            scale = sideScale;
            opacity = isMobile ? 0.65 : 0.8;
            zIndex = isWrappingBehind ? 10 : 20;
          } else if (isRight) {
            translateX = sideTranslateX;
            translateZ = sideDepthZ;
            rotateY = -sideRotateY;
            scale = sideScale;
            opacity = isMobile ? 0.65 : 0.8;
            zIndex = isWrappingBehind ? 10 : 20;
          } else {
            const sign = offset < 0 ? -1 : 1;
            translateX = sign * farTranslateX;
            translateZ = sideDepthZ - 120;
            rotateY = -sign * (sideRotateY + 4);
            scale = 0.62;
            opacity = 0;
            zIndex = 5;
          }

          return (
            <div
              key={record.id}
              aria-hidden={!isCenter}
              className="absolute top-1/2 left-1/2 will-change-transform"
              style={{
                width: `${cardWidth}px`,
                zIndex,
                opacity,
                pointerEvents: isVisible ? 'auto' : 'none',
                transform: `translate(-50%, -50%) translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                transition: transitionCss,
              }}
            >
              <CoverflowCard
                record={record}
                isCenter={isCenter}
                priority={isVisible}
                onCenterInspect={() => handleCenterInspect(record)}
                onSideSelect={() => handleSideSelect(index)}
              />
            </div>
          );
        })}

        {/* Subtle Flanking Left / Right Navigation Arrows */}
        <button
          type="button"
          onClick={onGoPrev}
          aria-label="Previous certificate"
          className="absolute top-1/2 left-1 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E8F0] bg-surface/95 text-ink shadow-[0_6px_18px_rgba(23,32,51,0.08)] transition-all duration-150 hover:border-primary/45 hover:text-primary sm:left-3 sm:h-11 sm:w-11 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          onClick={onGoNext}
          aria-label="Next certificate"
          className="absolute top-1/2 right-1 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E8F0] bg-surface/95 text-ink shadow-[0_6px_18px_rgba(23,32,51,0.08)] transition-all duration-150 hover:border-primary/45 hover:text-primary sm:right-3 sm:h-11 sm:w-11 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
    </div>
  );
}

interface CoverflowCardProps {
  record: CredentialRecord;
  isCenter: boolean;
  priority?: boolean;
  onCenterInspect: () => void;
  onSideSelect: () => void;
}

function CoverflowCard({
  record,
  isCenter,
  priority = false,
  onCenterInspect,
  onSideSelect,
}: CoverflowCardProps) {
  if (!isCenter) {
    return (
      <button
        type="button"
        onClick={onSideSelect}
        tabIndex={-1}
        aria-label={`Bring ${record.title} to center`}
        className="group block w-full overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-surface text-left shadow-[0_10px_28px_rgba(23,32,51,0.07)] transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(108,99,255,0.12)] cursor-pointer"
      >
        <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E2E8F0] bg-background">
          <CredentialPreviewGraphic
            record={record}
            variant="card"
            priority={priority}
            isCenter={false}
          />
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <IssuerAvatar issuer={record.issuer} issuerLogo={record.issuerLogo} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{record.issuer}</p>
              <p className="truncate text-[11px] font-medium text-accent">{record.category}</p>
            </div>
          </div>
          <h3 className="mt-3 line-clamp-2 font-display text-base font-bold leading-snug text-ink transition-colors group-hover:text-primary sm:text-lg">
            {record.title}
          </h3>
          {record.description && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#526077]">
              {record.description}
            </p>
          )}
        </div>
      </button>
    );
  }

  return (
    <article className="overflow-hidden rounded-[16px] border border-primary/25 bg-surface shadow-[0_20px_48px_rgba(23,32,51,0.1)]">
      {/* Clickable Certificate Image / Preview */}
      <button
        type="button"
        onClick={onCenterInspect}
        aria-label={`Open full preview of ${record.title}`}
        className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[#E2E8F0] bg-background text-left cursor-pointer"
      >
        <CredentialPreviewGraphic
          record={record}
          variant="card"
          priority={priority}
          isCenter
        />
      </button>

      {/* Center Certificate Details */}
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <IssuerAvatar issuer={record.issuer} issuerLogo={record.issuerLogo} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{record.issuer}</p>
              <p className="mt-0.5 truncate text-xs text-[#526077]">
                <span className="font-medium text-accent">{record.category}</span>
                {record.issueDate ? (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono text-[11px] tabular-nums">{record.issueDate}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {record.verified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
              <BadgeCheck className="h-4 w-4" />
              <span>Verified</span>
            </span>
          )}
        </div>

        <h3 className="mt-3.5 font-display text-lg font-bold leading-snug tracking-tight text-ink sm:text-xl">
          <button
            type="button"
            onClick={onCenterInspect}
            className="text-left transition-colors hover:text-primary cursor-pointer"
          >
            {record.title}
          </button>
        </h3>

        {record.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-[1.6] text-[#526077]">
            {record.description}
          </p>
        )}

        {/* Actions: View Certificate + optional Verify Credential */}
        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#F1F5F9] pt-4">
          <button
            type="button"
            onClick={onCenterInspect}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="h-4 w-4" />
            <span>View Certificate</span>
          </button>

          {record.credentialUrl && (
            <a
              href={record.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary whitespace-nowrap shrink-0"
            >
              <span>Verify Credential</span>
              <ExternalLink className="h-3.5 w-3.5 text-secondary" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
