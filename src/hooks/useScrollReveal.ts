import { useEffect, useState, type RefObject } from 'react';

/**
 * One-shot IntersectionObserver scroll-reveal hook.
 * Triggers once when the element enters the viewport and then disconnects
 * so scrolling back and forth stays calm and zero-overhead.
 * Automatically reveals immediately when prefers-reduced-motion is enabled.
 */
export function useScrollReveal(
  ref: RefObject<Element | null>,
  options?: { eager?: boolean; rootMargin?: string; threshold?: number }
): boolean {
  const eager = Boolean(options?.eager);
  const rootMargin = options?.rootMargin ?? '0px 0px -24px 0px';
  const threshold = options?.threshold ?? 0.05;

  const [revealed, setRevealed] = useState<boolean>(() => {
    if (eager) return true;
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, revealed, rootMargin, threshold]);

  return revealed;
}
