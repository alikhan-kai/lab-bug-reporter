import { useEffect, useRef, useState } from 'react';

export interface PlaceholderTiming {
  /** A load that ends sooner shows no placeholder at all. */
  delayMs: number;
  /** Once shown, the placeholder stays at least this long, so it never blinks. */
  minVisibleMs: number;
}

export interface PlaceholderStep {
  isVisible: boolean;
  afterMs: number;
}

const DEFAULT_TIMING: PlaceholderTiming = { delayMs: 250, minVisibleMs: 400 };

/** What the placeholder does next: show itself, hide itself, each after a wait, or nothing (null). */
export function planPlaceholder(isLoading: boolean, isVisible: boolean, visibleForMs: number, timing: PlaceholderTiming): PlaceholderStep | null {
  if (isLoading && !isVisible) return { isVisible: true, afterMs: timing.delayMs };
  if (!isLoading && isVisible) return { isVisible: false, afterMs: Math.max(0, timing.minVisibleMs - visibleForMs) };
  return null;
}

/**
 * Whether the skeleton should show for a load. A fast answer never flashes it for a split second: it appears only
 * when the load takes longer than the delay, and then stays long enough to read as a state, not a blink.
 */
export function useLoadingPlaceholder(isLoading: boolean, timing: PlaceholderTiming = DEFAULT_TIMING): boolean {
  const [isVisible, setIsVisible] = useState(false);
  const visibleSince = useRef(0);
  const { delayMs, minVisibleMs } = timing;

  useEffect(() => {
    const step = planPlaceholder(isLoading, isVisible, performance.now() - visibleSince.current, { delayMs, minVisibleMs });
    if (!step) return;
    const timer = window.setTimeout(() => {
      if (step.isVisible) visibleSince.current = performance.now();
      setIsVisible(step.isVisible);
    }, step.afterMs);
    return () => window.clearTimeout(timer);
  }, [isLoading, isVisible, delayMs, minVisibleMs]);

  return isVisible;
}
