import React, { useEffect } from 'react';
import { MEDICAL_SEMANTIC_ARTICLES, type MedicalSemanticArticle } from '../data/medicalSeries';

export function HtmlArticleModal({
  article,
  onClose,
  onSelectArticle,
}: {
  article: MedicalSemanticArticle | null;
  onClose: () => void;
  onSelectArticle: (next: MedicalSemanticArticle) => void;
}) {
  useEffect(() => {
    if (!article) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const currentIdx = MEDICAL_SEMANTIC_ARTICLES.findIndex((item) => item.id === article.id);
  const prevArticle = currentIdx > 0 ? MEDICAL_SEMANTIC_ARTICLES[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < MEDICAL_SEMANTIC_ARTICLES.length - 1
      ? MEDICAL_SEMANTIC_ARTICLES[currentIdx + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="html-article-modal-title"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 lg:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl h-[92vh] rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar with Chapter Switcher & Standalone Link */}
        <header className="px-4 sm:px-5 py-3 bg-dark-surface-container-lowest text-dark-on-surface border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-0.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-dark-secondary">
              <span>{article.part}</span>
              <span aria-hidden="true">·</span>
              <span>一次住院医嘱的完整语义工程</span>
              <span aria-hidden="true">·</span>
              <span className="text-dark-on-surface-variant">{article.duration}</span>
            </div>
            <h2
              id="html-article-modal-title"
              className="font-title text-title-sm sm:text-title-md text-dark-on-surface truncate"
            >
              {article.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-1 mr-1">
              {MEDICAL_SEMANTIC_ARTICLES.map((item, idx) => {
                const active = item.id === article.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className={`px-2 py-1 rounded font-mono text-label-sm transition-colors ${
                      active
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                );
              })}
            </div>

            {prevArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(prevArticle)}
                className="px-2.5 py-1.5 rounded border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary font-label text-label-sm"
              >
                ← 上一篇
              </button>
            )}
            {nextArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(nextArticle)}
                className="px-2.5 py-1.5 rounded border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary font-label text-label-sm"
              >
                下一篇 →
              </button>
            )}

            <a
              href={article.htmlPath}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded bg-dark-secondary text-dark-on-secondary hover:opacity-90 font-label text-label-sm whitespace-nowrap"
            >
              独立全屏阅读 ↗
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭交互阅读器"
              className="px-3 py-1.5 rounded border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container font-label text-label-sm"
            >
              关闭 ✕
            </button>
          </div>
        </header>

        {/* Interactive HTML Content Frame */}
        <div className="flex-1 bg-white overflow-hidden">
          <iframe
            key={article.id}
            src={article.htmlPath}
            title={article.title}
            className="w-full h-full border-0 block"
          />
        </div>
      </div>
    </div>
  );
}
