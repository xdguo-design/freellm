import React, { useEffect, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { BriefItem, IMAGES, PageId } from '../data/portalData';
import { HeroNetworkCanvas } from '../components/InteractiveCanvases';
import { CopyButton, ResilientImage } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import type { WeChatLinkEntry } from '../lib/firebase';

const TYPING_COMMANDS = [
  'claude plugin install mksglu/context-mode',
  'npx skills add cloudflare/security-audit-skill',
  'curl https://chat.intern-ai.org.cn/api/v1/chat/completions',
  'git clone https://github.com/xdguo-design/freellm.git',
];

export function HomeView({
  searchQuery,
  activeSubMenu,
  onNavigate,
  onOpenBrief,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager: () => void;
}) {
  const [heroMode, setHeroMode] = useState<'sphere' | 'wave'>('sphere');
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [typedCmd, setTypedCmd] = useState(TYPING_COMMANDS[0]);
  const [accountFilter, setAccountFilter] = useState<string>('all');

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let cmdIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timerId: number;

    const tick = () => {
      const current = TYPING_COMMANDS[cmdIdx];
      if (!deleting) {
        charIdx++;
        setTypedCmd(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          deleting = true;
          timerId = window.setTimeout(tick, 1800);
          return;
        }
      } else {
        charIdx--;
        setTypedCmd(current.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          cmdIdx = (cmdIdx + 1) % TYPING_COMMANDS.length;
        }
      }
      timerId = window.setTimeout(tick, deleting ? 32 : 58);
    };

    timerId = window.setTimeout(tick, 1100);
    return () => window.clearTimeout(timerId);
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const matches = (txt: string) => !q || txt.toLowerCase().includes(q);

  const accounts = Array.from(new Set(freellmData.wechatNews.map((n) => n.account))).slice(0, 6);

  const filteredWeChatNews = freellmData.wechatNews.filter((n) => {
    const accOk = accountFilter === 'all' || n.account === accountFilter;
    const searchOk = matches(`${n.title} ${n.summary} ${n.account} ${n.tags.join(' ')}`);
    return accOk && searchOk;
  });

  const topOffers = freellmData.offers.slice(0, 5);
  const filteredRadar = freellmData.radar.filter((r) =>
    matches(`${r.name} ${r.title} ${r.summary} ${r.tags.join(' ')}`)
  );

  // Merge user-published Firestore links + highlight current channel/home items
  const homePoolLinks: WeChatLinkEntry[] =
    wechatLinks.length > 0
      ? wechatLinks
      : freellmData.wechatNews.slice(0, 6).map((n, idx) => ({
          id: `synced-${idx}`,
          title: n.title,
          summary: n.summary,
          url: n.url,
          coverImage:
            idx % 3 === 0 ? IMAGES.heroOntology : idx % 3 === 1 ? IMAGES.agentHub : IMAGES.mcpGit,
          mediaType: 'article' as const,
          channel: 'home' as const,
          subMenu: 'wechat-pool',
          sourceAccount: n.account,
          tags: n.tags,
          status: 'published' as const,
          featured: idx === 0,
          authorId: 'freellm-sync',
          createdAtIso: n.publishedAt,
          updatedAtIso: n.publishedAt,
        }));

  return (
    <>
      {/* Hero + FreeLLM Real-Time Free Model Board */}
      <section aria-label="头条精选与实时免费模型榜" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Interactive Dark-Tech Canvas Hero (7 cols) */}
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 shadow-lg overflow-hidden min-h-[360px] lg:min-h-[460px]">
          <HeroNetworkCanvas mode={heroMode} pulseTrigger={pulseTrigger} />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-4 lg:gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  role="status"
                  className="inline-flex items-center shrink-0 px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container whitespace-nowrap"
                >
                  <span className="font-label text-label-md whitespace-nowrap">
                    每日同步 · {freellmData.dailyHeadline.date}
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {freellmData.stats.totalOffers} 免费模型 · {freellmData.stats.totalSkills} Skills
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setHeroMode('sphere')}
                  className={`px-2.5 py-1 rounded font-label text-label-md transition-colors duration-state-change ${
                    heroMode === 'sphere'
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface border border-dark-outline-variant'
                  }`}
                >
                  3D 图谱
                </button>
                <button
                  type="button"
                  onClick={() => setHeroMode('wave')}
                  className={`px-2.5 py-1 rounded font-label text-label-md transition-colors duration-state-change ${
                    heroMode === 'wave'
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface border border-dark-outline-variant'
                  }`}
                >
                  矩阵波纹
                </button>
                <button
                  type="button"
                  onClick={() => setPulseTrigger((p) => p + 1)}
                  className="px-2.5 py-1 rounded bg-dark-surface-container text-dark-secondary hover:bg-dark-surface-container-high border border-dark-secondary/40 font-label text-label-md transition-colors duration-state-change"
                >
                  触发脉冲
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 max-w-xl my-auto">
              <div className="flex items-center gap-2 font-mono text-mono-sm text-dark-secondary">
                <span className="inline-block w-2 h-2 rounded-full bg-dark-secondary animate-pulse" />
                <span>FREELM.TOP × WECHAT CONTENT POOL</span>
              </div>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                {freellmData.dailyHeadline.titleZh}
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                {freellmData.dailyHeadline.summaryZh}
              </p>

              {/* Live Terminal Typing Command Box */}
              <div className="mt-1 px-3.5 py-2.5 rounded bg-dark-surface-container/90 border border-dark-outline-variant flex items-center justify-between gap-2 pointer-events-auto">
                <div className="flex items-center gap-2 min-w-0 font-mono text-mono-sm">
                  <span className="text-dark-secondary shrink-0">$</span>
                  <span className="text-dark-primary truncate">{typedCmd}</span>
                  <span
                    className="inline-block w-2 h-4 bg-dark-secondary animate-pulse shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <span className="hidden sm:inline font-mono text-label-sm text-dark-on-surface-variant shrink-0">
                  REAL DATA
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenPoolManager}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-dark-primary text-dark-on-primary hover:opacity-90 font-label text-label-lg transition-opacity"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    add_link
                  </span>
                  <span>采集公众号新链接</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('models', 'all-offers', 'section-offers-table')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary font-label text-label-md"
                >
                  <span>查看 {freellmData.stats.totalOffers} 条免费模型</span>
                </button>
              </div>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                公众号池 · 实时更新
              </span>
            </div>
          </div>
        </article>

        {/* Right Real FreeLLM Ranked Offers Board (5 cols) */}
        <aside
          id="section-free-board"
          aria-label="FreeLLM 免费模型 API 实时排行"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full bg-light-secondary"
                role="status"
                aria-label="已核验"
              />
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                FreeLLM 免费资源榜 Top 5
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('models', 'all-offers', 'section-offers-table')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              全部 {freellmData.stats.totalOffers} 条 →
            </button>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {topOffers.map((offer) => (
              <div
                key={offer.id}
                className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-title text-title-sm text-light-on-surface truncate">
                      {offer.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
                      {offer.productType.toUpperCase()}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {offer.freeSummary || offer.why}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {offer.registerUrl && (
                    <a
                      href={offer.registerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm text-light-primary"
                    >
                      直达 ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              数据源自 xdguo-design/freellm/data/offers-ranked.json
            </span>
            <button
              type="button"
              onClick={() => onNavigate('models', 'china-api', 'section-curated-models')}
              className="inline-flex items-center justify-center px-3.5 py-1.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md shrink-0"
            >
              国内直连 API
            </button>
          </div>
        </aside>
      </section>

      {/* Section 1: WeChat Official Account Content Pool (Articles / Images / Videos) */}
      <WeChatLinkGrid
        id="section-wechat-pool"
        title="微信公众号内容池（文章 · 图片 · 视频链接）"
        subtitle={
          wechatLinks.length > 0
            ? `已接入云端实时链接池（${wechatLinks.length} 条自定义条目），所有素材先存于微信公众号，此处直达原文、原图与视频。`
            : '已预载 freellm.top 公众号精选链接；点击右侧「新增公众号链接」登录后即可每日实时追加您公众号里的文章、图片与视频。'
        }
        links={homePoolLinks}
        searchQuery={searchQuery}
        onOpenPoolManager={onOpenPoolManager}
      />

      {/* Section 2: Daily WeChat AI Digest from xdguo-design/freellm/data/news/ */}
      <section
        id="section-wechat-daily"
        aria-label="公众号每日 AI 资讯精选"
        className={`flex flex-col gap-5 ${
          activeSubMenu === 'wechat-daily' ? 'ring-1 ring-light-primary/30 rounded-md p-4 bg-light-surface-container-lowest' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-2.5">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              公众号每日 AI 资讯实录 ({freellmData.wechatNews.length} 篇)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              同步自 freellm.top 每日公众号聚合源，每条均直连真实 mp.weixin.qq.com 原文
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setAccountFilter('all')}
              className={`px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap ${
                accountFilter === 'all'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant'
              }`}
            >
              全部公众号
            </button>
            {accounts.map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => setAccountFilter(acc)}
                className={`px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap ${
                  accountFilter === acc
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant'
                }`}
              >
                {acc}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWeChatNews.map((item, idx) => (
            <article
              key={item.id}
              className="p-4 lg:p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-3 hover:border-light-primary/50 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {item.account}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {item.publishedAt.slice(0, 10)}
                  </span>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-title text-title-md text-light-on-surface hover:text-light-primary text-balance"
                >
                  {item.title}
                </a>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  {item.summary}
                </p>
              </div>
              <footer className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-light-surface-container-low font-mono text-label-sm text-light-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCustomBrief({
                        id: item.id,
                        code: String(idx + 1).padStart(2, '0'),
                        cat: item.account,
                        meta: item.publishedAt.slice(0, 10),
                        title: item.title,
                        summary: item.summary,
                        url: item.url,
                        points: [
                          `来源公众号：${item.account}（通过微信公众号文章池直连原文）。`,
                          `标签主题：${item.tags.join(' / ') || 'AI 行业资讯'}。`,
                          '点击下方「打开原文链接」可直接跳转微信公众平台阅读完整图文与视频内容。',
                        ],
                      })
                    }
                    className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
                  >
                    摘要
                  </button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                  >
                    <span>公众号原文</span>
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: GitHub Daily Radar + Quick Channel Shortcuts */}
      <section
        id="section-github-radar"
        aria-label="GitHub 每日开源雷达与全站频道导航"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              GitHub 每日高潜开源雷达
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('skills', 'mcp-radar', 'section-mcp-radar')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              进入 Skill · MCP 展馆 →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {filteredRadar.map((repo) => (
              <article
                key={repo.id}
                className="h-full flex flex-col justify-between gap-3.5 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      {repo.channel.toUpperCase()} · {repo.license || 'OSS'}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {repo.date}
                    </span>
                  </div>
                  <a
                    href={repo.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-title text-title-md text-light-on-surface hover:text-light-primary"
                  >
                    {repo.name}
                  </a>
                  <p className="font-title text-title-sm text-light-primary">{repo.title}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {repo.summary}
                  </p>
                  {repo.installCmd && (
                    <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
                      {repo.installCmd}
                    </div>
                  )}
                </div>
                <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant gap-2">
                  <a
                    href={repo.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    GitHub 仓库 ↗
                  </a>
                  {repo.installCmd && (
                    <CopyButton
                      text={repo.installCmd}
                      label="复制安装"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md"
                    />
                  )}
                </footer>
              </article>
            ))}
          </div>
        </div>

        {/* Sticky Sidebar: Real Channel Stats & Ontology Quick Jump */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-28">
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                FreeLLM 全站实录概览
              </h3>
              <span className="font-mono text-mono-sm text-light-secondary">LIVE</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('models', 'all-offers')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-primary tabular-nums">
                  {freellmData.stats.totalOffers}
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  核验免费模型优惠
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('skills', 'verified-skills')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-secondary tabular-nums">
                  {freellmData.stats.totalSkills}
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  已验证 GitHub Skills
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('agents', 'featured-agents')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-on-surface tabular-nums">
                  {freellmData.stats.totalFeaturedAgents}
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  精选免费 Agent
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('vps', 'endpoint-latency')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-secondary tabular-nums">
                  {freellmData.stats.totalLatencyEndpoints}
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  API 延迟实测端点
                </span>
              </button>
            </div>

            <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-sm text-light-on-surface">
                  语义本体与知识库专题
                </span>
                <button
                  type="button"
                  onClick={() => onOpenBrief('onto-owl')}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  速览
                </button>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                含交互式 RDF / RDFS / OWL 2 推理实验室与 12 套中文实战 Prompt 模板。
              </p>
              <button
                type="button"
                onClick={() => onNavigate('ontology', 'dynamic-graph')}
                className="mt-1 inline-flex items-center justify-center w-full px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md"
              >
                进入 AI 知识库 →
              </button>
            </div>
          </div>

          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-5 flex flex-col gap-3">
            <ResilientImage
              src={IMAGES.vpsNetwork}
              alt="VPS 与 API 网关实测"
              fallbackLabel="API Latency & VPS"
              className="w-full h-32 object-cover rounded border border-light-outline-variant"
            />
            <h3 className="font-title text-title-md text-light-on-surface">
              大陆直连 API 网关延迟实测
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              实测 {freellmData.latency.checkedAt} · 20 家服务商官方 API 网关往返 RTT 与可用性状态。
            </p>
            <button
              type="button"
              onClick={() => onNavigate('vps', 'endpoint-latency', 'section-endpoint-latency')}
              className="font-label text-label-md text-light-primary hover:underline text-left"
            >
              查看完整延迟测速表 →
            </button>
          </div>
        </aside>
      </section>
    </>
  );
}
