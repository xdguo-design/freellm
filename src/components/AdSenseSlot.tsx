import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

const ADSENSE_CLIENT_ID = (import.meta.env.VITE_ADSENSE_CLIENT_ID || '').trim();
const DEFAULT_SLOTS: Record<'feed' | 'sidebar' | 'article', string> = {
  feed: (import.meta.env.VITE_ADSENSE_SLOT_FEED || '').trim(),
  sidebar: (import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR || '').trim(),
  article: (import.meta.env.VITE_ADSENSE_SLOT_ARTICLE || '').trim(),
};

let adsScriptLoaded = false;

function ensureAdSenseScript(clientId: string) {
  if (adsScriptLoaded || typeof document === 'undefined' || !clientId) return;
  if (!/^ca-pub-\d{10,}$/.test(clientId)) return;
  if (document.querySelector('script[data-freellm-adsense="true"]')) {
    adsScriptLoaded = true;
    return;
  }
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.freellmAdsense = 'true';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  document.head.appendChild(script);
  adsScriptLoaded = true;
}

export function isAdSenseConfigured(): boolean {
  return /^ca-pub-\d{10,}$/.test(ADSENSE_CLIENT_ID);
}

export function AdSenseSlot({
  placement,
  slotId,
  className = '',
}: {
  placement: 'feed' | 'sidebar' | 'article';
  slotId?: string;
  className?: string;
}) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const resolvedSlot = slotId || DEFAULT_SLOTS[placement];
  const liveReady = isAdSenseConfigured() && Boolean(resolvedSlot);

  useEffect(() => {
    if (!liveReady || pushedRef.current) return;
    ensureAdSenseScript(ADSENSE_CLIENT_ID);
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push errors in sandboxed/offline environments
    }
  }, [liveReady]);

  const placementLabel =
    placement === 'feed'
      ? '横幅信息流广告位 (Responsive Banner)'
      : placement === 'sidebar'
      ? '侧栏矩形广告位 (300×250)'
      : '文末推荐广告位 (In-Article)';

  if (!liveReady) return null;

  return (
    <aside
      aria-label={`Google AdSense ${placementLabel}`}
      data-adsense-placement={placement}
      className={`rounded-md border border-light-outline-variant bg-light-surface-container-low/70 px-4 py-3 flex flex-col gap-2 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-label-sm text-light-on-surface-variant font-mono">
        <span>赞助内容 · Google AdSense</span>
        <span>{liveReady ? `Slot ${resolvedSlot}` : placementLabel}</span>
      </div>

      {liveReady ? (
        <div className="min-h-[90px] w-full overflow-hidden">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={resolvedSlot}
            data-ad-format={placement === 'sidebar' ? 'rectangle' : 'auto'}
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div className="py-3 px-4 rounded bg-light-surface-container-lowest border border-dashed border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-sm text-light-on-surface">
              Google AdSense 自适应广告位已就绪
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              在环境变量中配置 <code className="font-mono text-mono-sm">VITE_ADSENSE_CLIENT_ID</code> 与对应 Slot ID 即可自动投放并兼容零布局偏移（CLS=0）。
            </span>
          </div>
          <span className="font-mono text-label-sm text-light-secondary shrink-0">
            ADSENSE READY
          </span>
        </div>
      )}
    </aside>
  );
}
