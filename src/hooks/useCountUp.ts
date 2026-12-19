import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates a numeric readout when the target value changes.
 * Immediately snaps when prefers-reduced-motion is enabled.
 */
export function useCountUp(target: number | null, durationMs = 360): number | null {
  const [display, setDisplay] = useState<number | null>(target);
  const previousRef = useRef<number | null>(target);

  useEffect(() => {
    if (target === null) {
      previousRef.current = null;
      setDisplay(null);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const from = previousRef.current ?? target;
    previousRef.current = target;

    if (prefersReduced || Math.abs(target - from) < 0.001) {
      setDisplay(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (target - from) * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return display;
}
