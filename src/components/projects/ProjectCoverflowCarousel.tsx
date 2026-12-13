import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Github } from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type TouchEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { ProjectVisual } from '../ProjectVisual';
import type { ProjectItem } from '../../types/portfolio';
import {
  COVERFLOW_TRANSITION_MS,
  getCircularOffset,
  useInfiniteCarousel,
} from '../credentials/useInfiniteCarousel';

interface ProjectCoverflowCarouselProps {
  projects: ProjectItem[];
}

const SWIPE_THRESHOLD_PX = 42;

export function ProjectCoverflowCarousel({ projects }: ProjectCoverflowCarouselProps) {
  const count = projects.length;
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
    itemCount: count,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(1024);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isHorizontalSwipeRef = useRef<boolean>(false);
  const swipeDeltaRef = useRef<number>(0);
  const suppressNextClickRef = useRef<boolean>(false);

  // Measure carousel stage width dynamically for responsive 3D Coverflow geometry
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

  // Keyboard Left / Right arrow support when section is in view
  useEffect(() => {
    if (count <= 1) return;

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
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [count, goNext, goPrev]);

  if (count === 0) return null;

  // Single project cleanly centered
  if (count === 1) {
    return (
      <div className="mt-10 mx-auto max-w-[500px]">
        <ProjectCoverflowCard
          project={projects[0]}
          isCenter
          priority
          onSideSelect={() => {}}
          onGuardClick={() => {}}
        />
      </div>
    );
  }

  // Responsive 3D Coverflow geometry matching Certifications Coverflow
  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;

  const cardWidth = isMobile
    ? Math.min(310, Math.round(stageWidth * 0.78))
    : isTablet
      ? Math.min(410, Math.round(stageWidth * 0.54))
      : Math.min(480, Math.round(stageWidth * 0.46));

  const sideTranslateX = isMobile
    ? Math.round(cardWidth * 0.56)
    : isTablet
      ? Math.round(cardWidth * 0.62)
      : Math.round(cardWidth * 0.68);

  const farTranslateX = Math.round(sideTranslateX * 1.38);
  const sideScale = isMobile ? 0.76 : isTablet ? 0.75 : 0.76;
  const sideDepthZ = isMobile ? -90 : isTablet ? -130 : -160;
  const sideRotateY = isMobile ? 8 : isTablet ? 10 : 12;

  // Native mobile swipe handlers (never blocks vertical scrolling or accidentally triggers links)
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    isHorizontalSwipeRef.current = false;
    swipeDeltaRef.current = 0;
    setIsTouchInteracting(true);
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
    setIsTouchInteracting(false);

    if (applySwipe && wasHorizontal && Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 250);
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleGuardClick = (e: MouseEvent) => {
    if (suppressNextClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleSideSelect = (index: number) => {
    if (suppressNextClickRef.current) return;
    goToIndex(index);
  };

  const transitionCss = prefersReducedMotion
    ? 'none'
    : `transform ${COVERFLOW_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${COVERFLOW_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="3D Featured Projects Coverflow Carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => finishTouch(true)}
      onTouchCancel={() => finishTouch(false)}
      className="relative mt-10 overflow-hidden py-4 outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:rounded-[16px]"
    >
      {/* 3D Perspective Coverflow Stage */}
      <div
        className="relative mx-auto flex min-h-[540px] w-full items-center justify-center sm:min-h-[590px] lg:min-h-[630px]"
        style={{
          perspective: '1200px',
          transformStyle: 'preserve-3d',
        }}
      >
        {projects.map((project, index) => {
          const offset = getCircularOffset(index, activeIndex, count);
          const isCenter = offset === 0;
          const isLeft = offset === -1;
          const isRight = offset === 1;
          const isVisible = isCenter || isLeft || isRight;

          // Keep the wrapping card cleanly behind center & departing card on 3-project loops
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
              key={project.id}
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
              <ProjectCoverflowCard
                project={project}
                isCenter={isCenter}
                priority={isVisible}
                onSideSelect={() => handleSideSelect(index)}
                onGuardClick={handleGuardClick}
              />
            </div>
          );
        })}

        {/* Subtle Flanking Left / Right Navigation Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous project"
          className="absolute top-1/2 left-1 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E8F0] bg-surface/95 text-ink shadow-[0_6px_18px_rgba(23,32,51,0.08)] transition-all duration-150 hover:border-primary/45 hover:text-primary sm:left-3 sm:h-11 sm:w-11 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next project"
          className="absolute top-1/2 right-1 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E8F0] bg-surface/95 text-ink shadow-[0_6px_18px_rgba(23,32,51,0.08)] transition-all duration-150 hover:border-primary/45 hover:text-primary sm:right-3 sm:h-11 sm:w-11 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
    </div>
  );
}

interface ProjectCoverflowCardProps {
  project: ProjectItem;
  isCenter: boolean;
  priority: boolean;
  onSideSelect: () => void;
  onGuardClick: (e: MouseEvent) => void;
}

function ProjectCoverflowCard({
  project,
  isCenter,
  priority,
  onSideSelect,
  onGuardClick,
}: ProjectCoverflowCardProps) {
  if (!isCenter) {
    return (
      <button
        type="button"
        onClick={onSideSelect}
        tabIndex={-1}
        aria-label={`Bring ${project.title} to center`}
        className="group block w-full overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-surface text-left shadow-[0_10px_28px_rgba(23,32,51,0.07)] transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(108,99,255,0.12)] cursor-pointer"
      >
        <div className="overflow-hidden border-b border-[#E2E8F0] bg-[#F1F5F9]">
          <ProjectVisual project={project} aspect="card" priority={priority} />
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 text-xs text-[#526077]">
            <span className="truncate font-medium text-accent">{project.category}</span>
            {project.liveUrl && (
              <span className="font-mono text-[11px] font-medium text-primary shrink-0">Live</span>
            )}
          </div>
          <h3 className="mt-2 line-clamp-1 font-display text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-primary">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#526077]">
            {project.shortDescription}
          </p>
          {project.technologies.length > 0 && (
            <p className="mt-3 line-clamp-1 text-[11px] text-[#526077]">
              {project.technologies.join(' · ')}
            </p>
          )}
        </div>
      </button>
    );
  }

  return (
    <article className="group overflow-hidden rounded-[16px] border border-primary/25 bg-surface shadow-[0_20px_48px_rgba(23,32,51,0.1)]">
      {/* Clickable Project Screenshot / Preview -> Details View */}
      <Link
        to={`/projects/${project.slug}`}
        onClick={onGuardClick}
        aria-label={`Open ${project.title} project details`}
        className="block overflow-hidden border-b border-[#E2E8F0] bg-[#F1F5F9] focus-visible:outline-none"
      >
        <ProjectVisual project={project} aspect="card" priority={priority} />
      </Link>

      {/* Center Project Information */}
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs text-[#526077]">
          <span className="font-medium text-accent">{project.category}</span>
          {project.liveUrl && (
            <span className="font-mono text-[11px] font-medium text-primary">Live</span>
          )}
        </div>

        <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-ink">
          <Link
            to={`/projects/${project.slug}`}
            onClick={onGuardClick}
            className="transition-colors hover:text-primary"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-[1.6] text-[#526077]">
          {project.shortDescription}
        </p>

        {project.technologies.length > 0 && (
          <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-[#526077]">
            {project.technologies.join(' · ')}
          </p>
        )}

        {/* Independent Project Links */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#F1F5F9] pt-4">
          <Link
            to={`/projects/${project.slug}`}
            onClick={onGuardClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-primary px-3.5 text-xs font-medium text-white transition-all duration-150 hover:-translate-y-[1px] hover:bg-primary-hover whitespace-nowrap shrink-0"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onGuardClick}
              className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-secondary px-3 text-xs font-semibold text-ink transition-all duration-150 hover:-translate-y-[1px] hover:bg-secondary-hover whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5 text-ink" />
              <span>Live Demo</span>
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onGuardClick}
              className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#CBD5E1] bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary whitespace-nowrap shrink-0"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
