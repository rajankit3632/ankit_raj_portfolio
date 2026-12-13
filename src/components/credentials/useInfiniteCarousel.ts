import { useCallback, useEffect, useRef, useState } from 'react';

export const COVERFLOW_AUTOPLAY_MS = 3000;
export const COVERFLOW_TRANSITION_MS = 600;

export interface UseInfiniteCarouselOptions {
  itemCount: number;
  intervalMs?: number;
  paused?: boolean;
}

export interface UseInfiniteCarouselResult {
  activeIndex: number;
  prevActiveIndex: number | null;
  prefersReducedMotion: boolean;
  isHovered: boolean;
  isTabHidden: boolean;
  setIsHovered: (hovered: boolean) => void;
  setIsTouchInteracting: (touching: boolean) => void;
  goNext: () => void;
  goPrev: () => void;
  goToIndex: (index: number) => void;
  isAutoplayActive: boolean;
}

/**
 * Computes the shortest circular signed offset of `index` relative to `activeIndex`.
 * For n = 3 and activeIndex = 0:
 *   index 0 -> 0 (center), index 1 -> +1 (right), index 2 -> -1 (left)
 * For n = 2 and activeIndex = 0:
 *   index 0 -> 0 (center), index 1 -> +1 (right)
 */
export function getCircularOffset(index: number, activeIndex: number, count: number): number {
  if (count <= 1) return 0;
  let diff = index - activeIndex;
  const half = count / 2;
  if (diff > half) diff -= count;
  if (diff <= -half) diff += count;
  return diff;
}

/**
 * Manages circular 3D Coverflow carousel state with 3-second infinite autoplay,
 * hover/modal/touch/tab-visibility pause & resume, manual navigation timer reset,
 * prefers-reduced-motion compliance, and strict single-interval cleanup.
 */
export function useInfiniteCarousel({
  itemCount,
  intervalMs = COVERFLOW_AUTOPLAY_MS,
  paused = false,
}: UseInfiniteCarouselOptions): UseInfiniteCarouselResult {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [prevActiveIndex, setPrevActiveIndex] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isTouchInteracting, setIsTouchInteracting] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  // Incremented on every manual navigation so the autoplay interval cleanly resets
  const [resetTick, setResetTick] = useState<number>(0);

  const itemCountRef = useRef<number>(itemCount);
  itemCountRef.current = itemCount;

  // Keep activeIndex valid whenever certificates are fetched or added dynamically
  useEffect(() => {
    setActiveIndex((prev) => {
      if (itemCount <= 0) return 0;
      return prev >= itemCount ? 0 : prev;
    });
    setPrevActiveIndex(null);
  }, [itemCount]);

  // Pause autoplay when the browser tab becomes inactive
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Respect prefers-reduced-motion live
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const stepBy = useCallback((delta: 1 | -1) => {
    const count = itemCountRef.current;
    if (count <= 1) return;
    setActiveIndex((prev) => {
      setPrevActiveIndex(prev);
      return (((prev + delta) % count) + count) % count;
    });
  }, []);

  const goNext = useCallback(() => {
    if (itemCountRef.current <= 1) return;
    stepBy(1);
    setResetTick((tick) => tick + 1);
  }, [stepBy]);

  const goPrev = useCallback(() => {
    if (itemCountRef.current <= 1) return;
    stepBy(-1);
    setResetTick((tick) => tick + 1);
  }, [stepBy]);

  const goToIndex = useCallback((targetIndex: number) => {
    const count = itemCountRef.current;
    if (count <= 1) return;
    const normalized = (((targetIndex % count) + count) % count);
    setActiveIndex((prev) => {
      if (prev === normalized) return prev;
      setPrevActiveIndex(prev);
      return normalized;
    });
    setResetTick((tick) => tick + 1);
  }, []);

  const isAutoplayActive =
    itemCount > 1 &&
    !paused &&
    !isHovered &&
    !isTouchInteracting &&
    !isTabHidden &&
    !prefersReducedMotion;

  // Single managed 3-second autoplay interval with guaranteed cleanup
  useEffect(() => {
    if (!isAutoplayActive) return;

    const intervalId = setInterval(() => {
      stepBy(1);
    }, intervalMs);

    return () => {
      clearInterval(intervalId);
    };
  }, [isAutoplayActive, intervalMs, resetTick, stepBy]);

  return {
    activeIndex,
    prevActiveIndex,
    prefersReducedMotion,
    isHovered,
    isTabHidden,
    setIsHovered,
    setIsTouchInteracting,
    goNext,
    goPrev,
    goToIndex,
    isAutoplayActive,
  };
}
