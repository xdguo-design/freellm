import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from './AppIcon';
import { CopyButton } from './PortalUI';
import type { SjTemplate } from '../data/sjGalleryData';
import type { SjTemplateDetail } from '../data/templateDetails/types';

type PosterRatio = '3:4' | '9:16';
type PosterTheme = 'paper' | 'dark' | 'clean';

const POSTER_THEMES: Record<
  PosterTheme,
  { label: string; bg: string; surface: string; ink: string; muted: string; rule: string }
> = {
  paper: {
    label: '暖纸刊物',
    bg: '#F6F1E8',
    surface: '#FFFFFF',
    ink: '#1C1917',
    muted: '#57534E',
    rule: 'rgba(28, 25, 23, 0.16)',
  },
  dark: {
    label: '暗夜影展',
    bg: '#121210',
    surface: '#1D1B18',
    ink: '#F5F5F4',
    muted: '#A8A29E',
    rule: 'rgba(245, 245, 244, 0.18)',
  },
  clean: {
    label: '清爽白底',
    bg: '#FFFFFF',
    surface: '#F4F4F5',
    ink: '#18181B',
    muted: '#52525B',
    rule: 'rgba(24, 24, 27, 0.12)',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = Array.from(text.replace(/\s+/g, ' ').trim());
  const lines: string[] = [];
  let current = '';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = current + ch;
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) {
        lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`;
        return lines;
      }
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const ir = img.width / Math.max(1, img.height);
  const dr = dw / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > dr) {
    sw = img.height * dr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dr;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function NewMediaShareSheet({
  open,
  onClose,
  template,
  detail,
  accent,
}: {
  open: boolean;
  onClose: () => void;
  template: SjTemplate;
  detail: SjTemplateDetail;
  accent: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ratio, setRatio] = useState<PosterRatio>('3:4');
  const [themeKey, setThemeKey] = useState<PosterTheme>('paper');
  const [scriptTab, setScriptTab] = useState<'xhs' | 'moments' | 'video'>('xhs');
  const [downloading, setDownloading] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 900;
    const h = ratio === '3:4' ? 1200 : 1600;
    canvas.width = w;
    canvas.height = h;

    const theme = POSTER_THEMES[themeKey];
    let cancelled = false;

    const render = (coverImg?: HTMLImageElement) => {
      if (cancelled) return;
      // Background
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, w, h);

      // Top masthead
      const pad = 64;
      ctx.fillStyle = accent;
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(detail.issueNo || 'VOL. 01', pad, 76);
      ctx.fillStyle = theme.muted;
      ctx.font = '400 20px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${detail.categoryLabel}  ·  网页互动版`, w - pad, 76);
      ctx.textAlign = 'left';

      // Hairline divider
      ctx.fillStyle = theme.rule;
      ctx.fillRect(pad, 98, w - pad * 2, 2);

      // Image frame
      const imgY = 132;
      const imgW = w - pad * 2;
      const imgH = ratio === '3:4' ? 436 : 560;
      ctx.save();
      roundRectPath(ctx, pad, imgY, imgW, imgH, 24);
      ctx.clip();
      if (coverImg) {
        drawCoverImage(ctx, coverImg, pad, imgY, imgW, imgH);
      } else {
        const grad = ctx.createLinearGradient(pad, imgY, pad + imgW, imgY + imgH);
        grad.addColorStop(0, accent);
        grad.addColorStop(1, themeKey === 'dark' ? '#1C1917' : '#292524');
        ctx.fillStyle = grad;
        ctx.fillRect(pad, imgY, imgW, imgH);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = '600 44px Georgia, serif';
        ctx.fillText(template.shortTitle, pad + 40, imgY + imgH / 2 + 12);
      }
      ctx.restore();

      // Headline
      let curY = imgY + imgH + (ratio === '3:4' ? 76 : 92);
      ctx.fillStyle = theme.ink;
      ctx.font = '700 46px "Noto Serif SC", Georgia, serif';
      const headLines = wrapCanvasText(ctx, detail.headline, w - pad * 2, 2);
      for (const line of headLines) {
        ctx.fillText(line, pad, curY);
        curY += 62;
      }

      // Accent rule
      ctx.fillStyle = accent;
      ctx.fillRect(pad, curY - 12, 84, 4);
      curY += 38;

      // Pull quote
      ctx.fillStyle = theme.muted;
      ctx.font = '400 28px system-ui, -apple-system, sans-serif';
      const quoteLines = wrapCanvasText(
        ctx,
        `“${detail.pullQuote || detail.tagline}”`,
        w - pad * 2,
        ratio === '3:4' ? 3 : 4
      );
      for (const line of quoteLines) {
        ctx.fillText(line, pad, curY);
        curY += 44;
      }

      // 3 Highlights (extra room in 9:16)
      const listTop = Math.max(curY + 24, ratio === '3:4' ? 910 : 1120);
      ctx.fillStyle = theme.rule;
      ctx.fillRect(pad, listTop, w - pad * 2, 1.5);
      const pts = (detail.beyondPaper || []).slice(0, ratio === '3:4' ? 2 : 3);
      let rowY = listTop + 44;
      for (const p of pts) {
        ctx.fillStyle = accent;
        ctx.font = '700 21px system-ui, -apple-system, sans-serif';
        ctx.fillText(p.dimension, pad, rowY);
        ctx.fillStyle = theme.ink;
        ctx.font = '400 22px system-ui, -apple-system, sans-serif';
        const webLine = wrapCanvasText(ctx, p.web, w - pad * 2 - 120, 1)[0] || '';
        ctx.fillText(webLine, pad + 118, rowY);
        rowY += ratio === '3:4' ? 46 : 56;
      }

      // Footer bar
      const footY = h - 76;
      ctx.fillStyle = theme.rule;
      ctx.fillRect(pad, footY - 40, w - pad * 2, 1.5);
      ctx.fillStyle = theme.ink;
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText('比纸媒更会说话的互动网页', pad, footY);
      ctx.fillStyle = theme.muted;
      ctx.font = '500 21px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('freellm.top', w - pad, footY);
      ctx.textAlign = 'left';
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => render(img);
    img.onerror = () => render(undefined);
    img.src = template.img;

    return () => {
      cancelled = true;
    };
  }, [open, ratio, themeKey, template, detail, accent]);

  if (!open) return null;

  const shareKit = detail.shareKit;
  const videoScriptText = (shareKit?.videoScript || [])
    .map((s) => `[${s.time}] ${s.beat}：${s.line}`)
    .join('\n');

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setDownloading(true);
    setNotice('');
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.shortTitle}-${ratio === '3:4' ? '小红书封面' : '朋友圈海报'}.png`;
      a.click();
      setNotice('海报 PNG 已生成并开始下载。');
    } catch {
      setNotice('当前图片受浏览器跨域限制，请长按截图保存或更换本地图片后重试。');
    } finally {
      window.setTimeout(() => setDownloading(false), 400);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="生成新媒体传播海报与文案"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-stone-950/60 backdrop-blur-[3px]"
    >
      <div className="w-full max-w-[920px] max-h-[90vh] rounded-2xl bg-[#FAF8F4] border border-stone-200 shadow-2xl overflow-hidden flex flex-col">
        <header className="px-5 py-3.5 bg-white border-b border-stone-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-headline text-base sm:text-lg font-semibold text-stone-900">
              新媒体传播包 · {template.shortTitle}
            </h3>
            <p className="text-[11px] text-stone-500">
              一键导出 3:4 小红书封面 / 9:16 朋友圈海报，配套 3 平台口播与图文脚本
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭传播包"
            className="w-8 h-8 rounded-lg hover:bg-stone-100 inline-flex items-center justify-center text-stone-500 hover:text-stone-900 shrink-0"
          >
            <AppIcon name="close" className="text-[20px]" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left: Live Poster Canvas Preview */}
          <div className="md:col-span-5 flex flex-col gap-3 items-center">
            <div className="w-full flex items-center justify-between gap-2 text-xs">
              <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5">
                {(
                  [
                    { id: '3:4', label: '3:4 小红书' },
                    { id: '9:16', label: '9:16 朋友圈' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRatio(r.id)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      ratio === r.id ? 'bg-stone-900 text-white font-semibold' : 'text-stone-600'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="inline-flex gap-1">
                {(Object.keys(POSTER_THEMES) as PosterTheme[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setThemeKey(key)}
                    title={POSTER_THEMES[key].label}
                    className={`px-2 py-1 rounded-md text-[11px] border transition-colors ${
                      themeKey === key
                        ? 'border-stone-900 bg-stone-900 text-white font-semibold'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-400'
                    }`}
                  >
                    {POSTER_THEMES[key].label.slice(0, 2)}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full max-w-[300px] rounded-xl overflow-hidden border border-stone-300/80 shadow-md bg-white">
              <canvas ref={canvasRef} className="w-full h-auto block" />
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="w-full max-w-[300px] py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <AppIcon name="download" className="text-[17px]" />
              <span>{downloading ? '正在导出...' : '下载高清海报 PNG'}</span>
            </button>
            {notice && <p className="text-[11px] text-emerald-700 text-center">{notice}</p>}
          </div>

          {/* Right: 3-Platform Ready-to-Post Copywriting */}
          <div className="md:col-span-7 flex flex-col gap-3 min-w-0">
            <div className="flex items-center gap-4 border-b border-stone-200">
              {(
                [
                  { id: 'xhs', label: '小红书图文' },
                  { id: 'moments', label: '微信朋友圈' },
                  { id: 'video', label: '15 秒口播分镜' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setScriptTab(t.id)}
                  className="py-2 text-xs whitespace-nowrap border-b-2 -mb-px transition-colors"
                  style={
                    scriptTab === t.id
                      ? { borderColor: accent, color: '#1C1917', fontWeight: 600 }
                      : { borderColor: 'transparent', color: '#78716C' }
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>

            {scriptTab === 'xhs' && shareKit && (
              <div className="rounded-xl border border-stone-200 bg-white p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-800">直接复制发笔记</span>
                  <CopyButton
                    text={shareKit.xiaohongshu}
                    label="复制全文"
                    copiedLabel="已复制"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-900 text-white text-[11px] font-semibold"
                  />
                </div>
                <pre className="text-[13px] leading-[1.8] text-stone-700 whitespace-pre-wrap font-sans">
                  {shareKit.xiaohongshu}
                </pre>
              </div>
            )}

            {scriptTab === 'moments' && shareKit && (
              <div className="rounded-xl border border-stone-200 bg-white p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-800">克制有温度的朋友圈短文案</span>
                  <CopyButton
                    text={shareKit.moments}
                    label="复制文案"
                    copiedLabel="已复制"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-900 text-white text-[11px] font-semibold"
                  />
                </div>
                <p className="text-[13.5px] leading-[1.85] text-stone-800">{shareKit.moments}</p>
              </div>
            )}

            {scriptTab === 'video' && shareKit && (
              <div className="rounded-xl border border-stone-200 bg-white p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-800">抖音 / 视频号 15 秒节奏</span>
                  <CopyButton
                    text={videoScriptText}
                    label="复制脚本"
                    copiedLabel="已复制"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-900 text-white text-[11px] font-semibold"
                  />
                </div>
                <div className="divide-y divide-stone-100">
                  {shareKit.videoScript.map((shot) => (
                    <div key={shot.time} className="py-2.5 flex items-start gap-3">
                      <div className="w-16 shrink-0">
                        <span
                          className="block text-xs font-bold tabular-nums"
                          style={{ color: accent }}
                        >
                          {shot.time}
                        </span>
                        <span className="text-[10px] text-stone-400">{shot.beat}</span>
                      </div>
                      <p className="text-[13px] leading-relaxed text-stone-800">{shot.line}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-stone-200/80 bg-white/75 p-3.5 text-xs leading-relaxed text-stone-600">
              <span className="font-semibold text-stone-800">传播小建议：</span>
              建议发帖时放「左侧海报图」当封面，第 2 张配你的手机实拍/录屏画面，评论区置顶一句「改了哪处最顺手」，比干发链接更容易带来真实互动与收藏。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
