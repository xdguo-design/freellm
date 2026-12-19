import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Lightbulb,
  X,
} from 'lucide-react';
import type { ModelEvalDocument } from '../data/modelDocs';
import { isSafeExternalUrl } from '../lib/firebase';
import { ModelProviderIcon } from './ModelProviderIcon';

function renderInlineText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-light-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-sj-surface-low border border-sj-outline-variant/70 font-mono text-[12px] text-light-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function CodeSnippet({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-lg overflow-hidden border border-slate-800 bg-[#0B111A]">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 text-[11px] font-mono text-slate-300">
        <span>示例配置 / 命令</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 text-teal-300 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? '已复制' : '复制代码'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[12px] leading-relaxed font-mono text-slate-100 whitespace-pre-wrap">
        {code}
      </pre>
    </div>
  );
}

export function ModelDocReaderModal({
  doc,
  matchedWeChatUrl,
  relatedDocs,
  onClose,
  onSelectDoc,
}: {
  doc: ModelEvalDocument | null;
  matchedWeChatUrl?: string | null;
  relatedDocs: ModelEvalDocument[];
  onClose: () => void;
  onSelectDoc: (next: ModelEvalDocument) => void;
}) {
  useEffect(() => {
    if (!doc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [doc, onClose]);

  if (!doc) return null;

  const hasValidWeChat = Boolean(matchedWeChatUrl && isSafeExternalUrl(matchedWeChatUrl));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="model-doc-reader-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-3 sm:p-6"
    >
      <div className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-white border border-sj-outline-variant shadow-2xl flex flex-col overflow-hidden">
        {/* Sticky modal header */}
        <header className="px-5 sm:px-7 py-4 border-b border-sj-outline-variant bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ModelProviderIcon name={`${doc.title} ${doc.tags.join(' ')}`} size="sm" />
            <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant min-w-0">
              <span className="font-label text-light-primary">{doc.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {doc.date}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                约 {doc.readMinutes} 分钟阅读
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭文章阅读"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-light-on-surface-variant hover:bg-sj-surface-low hover:text-light-on-surface transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable full article body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2
              id="model-doc-reader-title"
              className="font-headline text-2xl sm:text-[1.75rem] leading-snug text-light-on-surface text-balance"
            >
              {doc.title}
            </h2>
            <p className="font-body text-sm sm:text-[15px] leading-relaxed text-light-on-surface-variant">
              {doc.summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-light-secondary font-mono pt-1">
              {doc.tags.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true" className="text-light-outline-variant">/</span>}
                  <span>#{tag}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Key takeaways */}
          {doc.points.length > 0 && (
            <section className="rounded-xl bg-sj-surface-low/80 border border-sj-outline-variant/80 p-4 sm:p-5 flex flex-col gap-2.5">
              <div className="inline-flex items-center gap-1.5 font-title text-sm text-light-primary">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>核心结论速览</span>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-light-on-surface leading-relaxed">
                {doc.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-light-primary font-semibold tabular-nums mt-0.5 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{renderInlineText(pt)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Full rich sections */}
          <div className="flex flex-col gap-7">
            {doc.sections.map((section, idx) => (
              <section key={idx} className="flex flex-col gap-3">
                <h3 className="font-headline text-xl text-light-on-surface leading-snug pt-2 border-t border-sj-outline-variant/60">
                  {section.heading}
                </h3>

                {section.paragraphs?.map((p, pi) => (
                  <p
                    key={pi}
                    className="font-body text-[15px] leading-[1.8] text-light-on-surface-variant"
                  >
                    {renderInlineText(p)}
                  </p>
                ))}

                {section.table && (
                  <div className="overflow-x-auto rounded-lg border border-sj-outline-variant">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-sj-surface-low border-b border-sj-outline-variant">
                          {section.table.headers.map((h) => (
                            <th key={h} className="py-2.5 px-3.5 font-title text-xs text-light-on-surface whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sj-outline-variant/60">
                        {section.table.rows.map((row, ri) => (
                          <tr key={ri} className="bg-white">
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`py-2.5 px-3.5 text-xs sm:text-[13px] leading-relaxed ${
                                  ci === 0
                                    ? 'font-title text-light-on-surface whitespace-nowrap'
                                    : 'font-body text-light-on-surface-variant'
                                }`}
                              >
                                {renderInlineText(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="flex flex-col gap-2 pl-4 list-disc marker:text-light-primary text-sm text-light-on-surface-variant leading-relaxed">
                    {section.bullets.map((b, bi) => (
                      <li key={bi}>{renderInlineText(b)}</li>
                    ))}
                  </ul>
                )}

                {section.code && <CodeSnippet code={section.code} />}

                {section.callout && (
                  <div className="rounded-lg bg-[#EFF7F6] border border-[#BFE4DE] p-4 flex items-start gap-2.5 text-sm text-[#00514B] leading-relaxed">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-light-secondary" aria-hidden="true" />
                    <span>{renderInlineText(section.callout)}</span>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Connected related articles */}
          {relatedDocs.length > 0 && (
            <section className="pt-5 border-t border-sj-outline-variant flex flex-col gap-3">
              <h4 className="font-title text-sm text-light-on-surface">
                关联延伸阅读
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedDocs.slice(0, 4).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectDoc(rel)}
                    className="text-left p-3 rounded-lg bg-sj-surface-low/60 border border-sj-outline-variant hover:border-light-primary hover:bg-white transition-colors flex items-start gap-3 group"
                  >
                    <ModelProviderIcon name={`${rel.title} ${rel.tags.join(' ')}`} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="font-title text-xs text-light-on-surface line-clamp-2 group-hover:text-light-primary transition-colors">
                        {rel.title}
                      </div>
                      <div className="text-[11px] text-light-on-surface-variant mt-1 flex items-center gap-1.5 tabular-nums">
                        <span>{rel.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rel.readMinutes} 分钟</span>
                        <ArrowRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 text-light-primary transition-opacity" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <footer className="px-5 sm:px-7 py-3.5 border-t border-sj-outline-variant bg-light-surface-container-low/60 flex items-center justify-between gap-3 shrink-0">
          <div>
            {hasValidWeChat && matchedWeChatUrl ? (
              <a
                href={matchedWeChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-label text-xs text-light-secondary hover:underline"
              >
                <span>打开公众号同步原文</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-xs text-light-on-surface-variant">
                点击任意卡片即可直接阅读完整内容
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-light-primary text-white hover:bg-light-primary-container font-label text-xs transition-colors"
          >
            关闭
          </button>
        </footer>
      </div>
    </div>
  );
}
