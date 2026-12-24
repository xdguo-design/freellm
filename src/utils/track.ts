// Lightweight analytics hook: reuses the GA4 gtag already loaded in
// index.html. No new service, no PII — only event name + coarse params
// (template id / surface). Safe no-op when gtag is blocked or absent.
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackEvent(
  event: string,
  params: Record<string, string | number | boolean> = {},
): void {
  try {
    if (typeof window === 'undefined') return;
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event, ...params });
    }
  } catch {
    // Analytics must never break the copy action.
  }
}

export function trackPromptCopy(surface: string, itemId?: string): void {
  trackEvent('prompt_copy', {
    surface,
    ...(itemId ? { item_id: itemId } : {}),
  });
}
