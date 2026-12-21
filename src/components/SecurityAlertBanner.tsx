import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ExternalLink, ShieldAlert, X } from 'lucide-react';
import {
  SECURITY_ALERTS,
  getAlertFreshness,
  type SecurityAlert,
} from '../data/securityAlerts';

const STORAGE_PREFIX = 'freellm_dismissed_security_alert_';

function readDismissed(id: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`${STORAGE_PREFIX}${id}`) === '1';
  } catch {
    return false;
  }
}

function writeDismissed(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${id}`, '1');
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

interface SecurityAlertCardProps {
  alert: SecurityAlert;
  onDismiss: (id: string) => void;
}

function SecurityAlertCard({ alert, onDismiss }: SecurityAlertCardProps) {
  const freshness = getAlertFreshness(alert);
  const [expanded, setExpanded] = useState(false);

  if (freshness.state === 'expired') {
    return (
      <div
        role="note"
        className="mb-4 rounded-lg border border-slate-200 bg-slate-50/90 px-4 py-2.5 text-slate-600"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex min-w-0 items-center gap-2 text-left text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
              已过复核期
            </span>
            <span className="truncate">{alert.title}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            )}
          </button>
          <span className="font-mono text-[11px] text-slate-400">
            复核截止 {alert.expiresAt}
          </span>
        </div>

        {expanded && (
          <div className="mt-2.5 space-y-2 border-t border-slate-200 pt-2.5 text-xs leading-relaxed text-slate-600">
            <p>{alert.expiryNote}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-500">已修复版本：</span>
              {alert.patchedVersions.map((ver) => (
                <code
                  key={ver}
                  className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-700"
                >
                  {ver}
                </code>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {alert.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <section
      role="alert"
      aria-label={alert.title}
      className="mb-4 rounded-xl border border-amber-300 bg-amber-50/95 px-4 py-3.5 text-amber-950 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
            <span className="rounded bg-red-600 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
              CVSS {alert.cvssScore.toFixed(1)}
            </span>
            <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] text-amber-900">
              {alert.highestCveOrGhsa}
            </span>
            <h2 className="text-sm font-semibold text-amber-950">{alert.title}</h2>
          </div>

          <p className="text-xs leading-relaxed text-amber-900/90">{alert.summary}</p>

          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-950">
            {alert.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-medium text-amber-900">已修复版本：</span>
            {alert.patchedVersions.map((ver) => (
              <code
                key={ver}
                className="rounded border border-amber-300/80 bg-white/90 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-950"
              >
                {ver}
              </code>
            ))}
          </div>

          <div className="rounded-lg border border-amber-200/90 bg-white/70 px-3 py-2 text-xs leading-relaxed text-amber-950">
            <span className="font-semibold">行动建议：</span>
            {alert.actionItems.join(' ')}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-amber-900/80">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>披露：{alert.disclosedAt}</span>
              <span>发布：{alert.publishedAt}</span>
              <span>复核截止：{alert.expiresAt}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {alert.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-amber-900 underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-amber-800/80">{alert.expiryNote}</p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(alert.id)}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-300/80 bg-white/80 px-2 py-1 text-[11px] font-medium text-amber-900 transition hover:bg-white"
          aria-label={`暂不提示：${alert.title}`}
        >
          <X className="h-3 w-3" />
          <span>暂不提示</span>
        </button>
      </div>
    </section>
  );
}

interface SecurityAlertBannerProps {
  page: 'models' | 'agents';
}

export function SecurityAlertBanner({ page }: SecurityAlertBannerProps) {
  const [dismissedIds, setDismissedIds] = useState<string[]>(() =>
    SECURITY_ALERTS.filter((alert) => readDismissed(alert.id)).map((alert) => alert.id)
  );

  const visibleAlerts = SECURITY_ALERTS.filter(
    (alert) => alert.appliesToPages.includes(page) && !dismissedIds.includes(alert.id)
  );

  if (visibleAlerts.length === 0) return null;

  const handleDismiss = (id: string) => {
    writeDismissed(id);
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <>
      {visibleAlerts.map((alert) => (
        <SecurityAlertCard key={alert.id} alert={alert} onDismiss={handleDismiss} />
      ))}
    </>
  );
}
