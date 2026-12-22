import React from 'react';

/**
 * 二级目录：页内锚点导航（Cindy 2026-12-22 信息架构原则：
 * 该是哪个板块就放到哪个板块；非近期/非重点内容往下沉，页面加二级目录）。
 * 粘性条，移动端横向滚动，点击平滑跳到对应区块。
 */
export interface SectionNavItem {
  id: string;
  label: string;
  /** 近期/重点标记，目录里加小圆点 */
  hot?: boolean;
}

export function SectionNav({ items, ariaLabel = '本页目录' }: { items: SectionNavItem[]; ariaLabel?: string }) {
  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 132;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  };
  return (
    <nav
      aria-label={ariaLabel}
      className="sticky top-[60px] md:top-[64px] z-30 -my-4 rounded-full border border-sj-outline-variant bg-light-surface-container-lowest/92 backdrop-blur-md shadow-sm px-2 py-1.5"
    >
      <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="shrink-0 px-2 font-mono text-[11px] font-semibold text-light-secondary">目录</span>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => jump(item.id)}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-light-on-surface-variant hover:bg-light-primary/10 hover:text-light-primary transition-colors"
          >
            {item.hot && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />}
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
