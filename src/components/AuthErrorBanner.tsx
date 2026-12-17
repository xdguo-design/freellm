import React, { useState } from 'react';
import type { AuthErrorGuidance } from '../utils/wechatBatch';

export function AuthErrorBanner({
  guidance,
  onDismiss,
}: {
  guidance: AuthErrorGuidance | null;
  onDismiss: () => void;
}) {
  const [copiedHost, setCopiedHost] = useState(false);

  if (!guidance) return null;

  const handleCopyHost = () => {
    if (navigator.clipboard && guidance.hostname) {
      navigator.clipboard.writeText(guidance.hostname).catch(() => {});
    }
    setCopiedHost(true);
    setTimeout(() => setCopiedHost(false), 1800);
  };

  return (
    <div
      role="alert"
      className="px-4 py-3 rounded-md border border-light-error/40 bg-light-error-container text-light-on-error-container flex flex-col gap-2 text-body-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <span
            className="material-symbols-outlined text-title-md text-light-error shrink-0 mt-0.5"
            aria-hidden="true"
          >
            warning
          </span>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="font-title text-title-sm text-light-on-error-container">
              {guidance.isUnauthorizedDomain
                ? 'Google 登录弹窗闪退原因：当前域名未加入 Firebase 授权白名单'
                : 'Google 管理员登录失败'}
            </span>
            <p className="font-body text-body-sm leading-relaxed">{guidance.message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="关闭登录错误提示"
          className="inline-flex items-center justify-center w-7 h-7 rounded hover:bg-light-error/15 shrink-0"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      {guidance.isUnauthorizedDomain && (
        <div className="flex flex-wrap items-center gap-2 pl-7 pt-1">
          <code className="px-2 py-1 rounded bg-white/80 border border-light-error/30 font-mono text-mono-sm text-light-on-surface select-all break-all">
            {guidance.hostname}
          </code>
          <button
            type="button"
            onClick={handleCopyHost}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-error text-white font-label text-label-md hover:opacity-90"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              {copiedHost ? 'check' : 'content_copy'}
            </span>
            <span>{copiedHost ? '已复制域名' : '复制当前域名'}</span>
          </button>
          <a
            href={guidance.consoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-error/40 bg-white/80 text-light-on-surface hover:border-light-error font-label text-label-md"
          >
            <span>打开 Firebase 授权域名设置</span>
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
