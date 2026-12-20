import React, { useEffect, useRef, useState } from 'react';
import {
  buildShareRecipeUrl,
  COMMUNITY_CONTACT,
  type SiteRecipeState,
} from '../utils/siteRecipe';

export function CommunityInviteModal({
  open,
  recipe,
  onClose,
}: {
  open: boolean;
  recipe: SiteRecipeState;
  onClose: () => void;
}) {
  const [copiedKey, setCopiedKey] = useState<'email' | 'invite' | 'wechat' | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const copyText = async (text: string, key: 'email' | 'invite' | 'wechat') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const shareUrl = buildShareRecipeUrl(recipe);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/50 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-2xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-6 flex flex-col gap-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-light-outline-variant">
          <div>
            <div className="font-mono text-[11px] text-light-secondary">
              STEP 07 · TOGETHER WE BUILD
            </div>
            <h2
              id="community-modal-title"
              className="font-headline text-headline-sm text-light-on-surface mt-0.5"
            >
              分享与联系 · 一起交流
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              第一次用 AI 做出作品最开心的是有人一起交流、互抄好主题、一起解决部署小问题。
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="关闭分享与联系弹窗"
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-light-surface-container text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Share Recipe Link Highlight */}
        <div className="p-4 rounded-md bg-[#0B111A] text-white border border-dark-primary/35 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-title text-title-sm text-white">
              把你刚配好的「7 步建站方案」发给朋友二创
            </span>
            <span className="font-mono text-[11px] text-dark-secondary">打开自动还原</span>
          </div>
          <div className="px-3 py-2 rounded bg-black/35 border border-white/10 font-mono text-[11px] text-dark-on-surface-variant truncate">
            {shareUrl || 'https://freellm.top'}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyText(shareUrl, 'invite')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm hover:opacity-90 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                {copiedKey === 'invite' ? 'check' : 'share'}
              </span>
              <span>{copiedKey === 'invite' ? '已复制邀请链接' : '复制好友邀请链接'}</span>
            </button>
          </div>
        </div>

        {/* 3 Real Contact Channels: Official Account, Email, WeChat Group QR */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
          {/* 1. WeChat Official Account */}
          <div className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-low/45 flex flex-col justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-light-secondary">公众号</div>
              <div className="font-title text-title-sm text-light-on-surface mt-1 whitespace-nowrap">
                {COMMUNITY_CONTACT.wechatAccountName}
              </div>
              <p className="font-body text-label-md text-light-on-surface-variant mt-1.5">
                {COMMUNITY_CONTACT.wechatHint}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(COMMUNITY_CONTACT.wechatAccountName, 'wechat')}
              className="w-full py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-primary whitespace-nowrap"
            >
              {copiedKey === 'wechat' ? '已复制公众号名' : '复制公众号名称'}
            </button>
          </div>

          {/* 2. Contact Email */}
          <div className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-low/45 flex flex-col justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-light-secondary">联系 / 主题投稿邮箱</div>
              <div className="font-mono text-title-sm text-light-on-surface mt-1 break-all">
                {COMMUNITY_CONTACT.email}
              </div>
              <p className="font-body text-label-md text-light-on-surface-variant mt-1.5">
                欢迎投稿你的 AI 作品、好主题或合作建议，每封邮件都会认真看。
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(COMMUNITY_CONTACT.email, 'email')}
              className="w-full py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-primary whitespace-nowrap"
            >
              {copiedKey === 'email' ? '已复制邮箱' : '复制联系邮箱'}
            </button>
          </div>

          {/* 3. WeChat Group QR Display Card */}
          <div className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-low/45 flex flex-col justify-between gap-2.5">
            <div>
              <div className="font-mono text-[11px] text-light-secondary">微信交流群</div>
              <div className="font-title text-title-sm text-light-on-surface mt-1">
                {COMMUNITY_CONTACT.groupTitle}
              </div>
            </div>
            <div className="w-full rounded-lg border border-light-outline-variant/80 bg-light-surface-container-lowest flex flex-col items-center justify-center gap-1.5 text-center px-3 py-4">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-secondary-container/60 text-light-secondary" aria-hidden="true">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  forum
                </span>
              </span>
              <span className="font-title text-[12px] font-semibold text-light-on-surface whitespace-nowrap">
                {COMMUNITY_CONTACT.wechatAccountName}
              </span>
              <span className="font-body text-[11px] text-light-on-surface-variant leading-tight">
                关注公众号回复「进群」
              </span>
            </div>
            <p className="font-body text-[11px] text-light-on-surface-variant leading-snug">
              {COMMUNITY_CONTACT.groupNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
