import React, { useEffect, useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem, PageId } from '../data/portalData';
import {
  AGENT_SERIES,
  filterUserOwnWeChatLinks,
  ORIGINAL_HOME_POSTS,
  originalPostToBrief,
} from '../data/originalContent';
import { BENCHMARK_MODELS, filterActiveLatestOffers } from '../utils/modelBenchmarks';
import { assignUniqueCovers, BESPOKE_IMAGES } from '../utils/mediaRegistry';
import { HeroNetworkCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import type { WeChatLinkEntry } from '../lib/firebase';

const TYPING_COMMANDS = [
  'curl -fsSL https://freellm.top/skills/ui-water-ripple/SKILL.md',
  'npx https://github.com/google-gemini/gemini-cli',
  'claude plugin install mksglu/context-mode',
  'docker compose up -d vps-ai-gateway',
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
  onOpenPoolManager?: () => void;
}) {
  const [heroMode, setHeroMode] = useState<'sphere' | 'wave'>('sphere');
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [typedCmd, setTypedCmd] = useState(TYPING_COMMANDS[0]);
  const [channelTab, setChannelTab] = useState<'all' | PageId>('all');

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

  const ownWeChatLinks = useMemo(() => filterUserOwnWeChatLinks(wechatLinks), [wechatLinks]);
  const { active: activeOffers } = useMemo(() => filterActiveLatestOffers(freellmData.offers), []);

  const filteredOriginalPosts = useMemo(() => {
    return ORIGINAL_HOME_POSTS.filter((post) => {
      const chOk = channelTab === 'all' || post.channel === channelTab;
      const qOk = matches(`${post.title} ${post.summary} ${post.originLabel} ${post.tags.join(' ')}`);
      return chOk && qOk;
    });
  }, [channelTab, q]);

  // Every single original post card gets a GUARANTEED unique topic-matched bespoke 16:9 illustration (0 repeats!)
  const originalPostCovers = useMemo(() => {
    return assignUniqueCovers(
      filteredOriginalPosts.map((p) => ({
        id: p.id,
        title: p.title,
        categoryLabel: p.tags[0] || 'FreeLLM 原创',
      })),
      {
        'orig-gemini-nosms': BESPOKE_IMAGES.geminiSeries,
        'orig-model-eval-2026': BESPOKE_IMAGES.modelBench,
        'orig-skill-ripple-lab': BESPOKE_IMAGES.skillRipple,
        'orig-inter-ontology': BESPOKE_IMAGES.ontologyBridge,
        'orig-hybrid-rag': BESPOKE_IMAGES.ragHybrid,
        'orig-vps-cn2-gateway': BESPOKE_IMAGES.vpsGateway,
      }
    );
  }, [filteredOriginalPosts]);

  // Sidebar unique non-repeating cover (explicitly distinct from any photo already used in post grid)
  const sidebarVpsCover = useMemo(
    () =>
      assignUniqueCovers([
        {
          id: 'home-sidebar-latency-schematic',
          title: '大陆直连 API 网关延迟实测拓扑',
          categoryLabel: 'API RTT BENCHMARK',
        },
      ]),
    []
  );

  const topModels = BENCHMARK_MODELS.slice(0, 5);
  const filteredRadar = freellmData.radar.filter((r) =>
    matches(`${r.name} ${r.title} ${r.summary} ${r.tags.join(' ')}`)
  );

  return (
    <>
      {/* Hero + Latest 2026-12 Verified Free Model Benchmark Top 5 */}
      <section aria-label="头条精选与最新免费模型评测榜" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Interactive Dark-Tech Canvas Hero (7 cols) */}
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[360px] lg:min-h-[450px]">
          <HeroNetworkCanvas mode={heroMode} pulseTrigger={pulseTrigger} />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-4 lg:gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-dark-secondary tabular-nums">
                <span>2026-12 最新核验</span>
                <span aria-hidden="true">·</span>
                <span className="text-dark-on-surface-variant">
                  {activeOffers.length} 有效免费渠道 · {AGENT_SERIES.length} 大 Agent 系列
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setHeroMode('sphere')}
                  className={`px-2.5 py-1 rounded font-label text-label-md transition-colors ${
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
                  className={`px-2.5 py-1 rounded font-label text-label-md transition-colors ${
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
                  className="px-2.5 py-1 rounded bg-dark-surface-container text-dark-secondary hover:bg-dark-surface-container-high border border-dark-secondary/40 font-label text-label-md transition-colors"
                >
                  触发脉冲
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 max-w-xl my-auto">
              <div className="font-mono text-mono-sm text-dark-secondary">
                FREELLM.TOP · 免费 AI API 额度索引 × 自研实测对比
              </div>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                免费 AI API 与大模型额度索引：国内可用、无需绑卡清单
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                持续核验各家免费大模型 API 与 AI 编程工具的额度、限流、地区可用性与注册门槛，并清楚区分官方按量付费与第三方免费托管，配套五维评测、Agent 专题与 Skill 动效实验室。
              </p>

              {/* Live Terminal Typing Command Box */}
              <div className="mt-1 px-3.5 py-2.5 rounded bg-dark-surface-container/90 border border-dark-outline-variant flex items-center justify-between gap-2 pointer-events-auto">
                <div className="flex items-center gap-2 min-w-0 font-mono text-mono-sm">
                  <span className="text-dark-secondary shrink-0">$</span>
                  <span className="text-dark-primary truncate">{typedCmd}</span>
                </div>
                <span className="hidden sm:inline font-mono text-label-sm text-dark-on-surface-variant shrink-0">
                  LAB VERIFIED
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('models', 'china-api', 'section-benchmark-lab')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-dark-primary text-dark-on-primary hover:opacity-90 font-label text-label-lg transition-opacity"
                >
                  <span>国内免梯直连 API</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('models', 'free-api', 'section-benchmark-lab')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary font-label text-label-md"
                >
                  <span>无需绑卡免费清单</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('skills', 'verified-skills', 'section-verified-skills')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary font-label text-label-md"
                >
                  <span>编程与 Skill 实验室</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('skills', 'vibe-playground', 'section-vibe-playground')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-dark-secondary/60 text-dark-secondary hover:bg-dark-secondary/10 font-label text-label-md"
                >
                  <span>能玩的 AI 编程闯关</span>
                </button>
              </div>
              {onOpenPoolManager && (
                <button
                  type="button"
                  onClick={onOpenPoolManager}
                  className="font-mono text-mono-sm text-dark-secondary hover:underline"
                >
                  + 绑定我的公众号文章
                </button>
              )}
            </div>
          </div>
        </article>

        {/* Right Latest Verified 2026-12 Free Model Lab Board (5 cols) */}
        <aside
          id="section-free-board"
          aria-label="2026-12 免费模型实测榜 Top 5"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                2026-12 免费模型实测 Top 5
              </h2>
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                已剔除过期促销 · 实测 TTFT 与编码评分
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('models', 'all-offers', 'section-benchmark-lab')}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
            >
              自研评测室 →
            </button>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {topModels.map((model, idx) => (
              <div
                key={model.id}
                className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-label-sm text-light-primary tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-title text-title-sm text-light-on-surface truncate">
                      {model.name}
                    </span>
                    <span className="font-mono text-label-sm text-light-secondary shrink-0">
                      {model.accessRegion === 'china' ? '国内直连' : model.contextLabel}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {model.freeQuota} · TTFT {model.ttftMs}ms · {model.tokensPerSec} t/s
                  </span>
                </div>
                <a
                  href={model.registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm text-light-primary shrink-0"
                >
                  直达 ↗
                </a>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              支持自定义五维权重与双模型盲测对比
            </span>
            <button
              type="button"
              onClick={() => onNavigate('models', 'china-api', 'section-benchmark-lab')}
              className="inline-flex items-center justify-center px-3.5 py-1.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md shrink-0"
            >
              国内免梯榜
            </button>
          </div>
        </aside>
      </section>

      {/* Section 1: Own WeChat Official Account Articles (When user has added their own links) */}
      {ownWeChatLinks.length > 0 && (
        <WeChatLinkGrid
          id="section-wechat-pool"
          title="我的微信公众号 · 最新实测与图文视频池"
          subtitle={`已同步您自有公众号的 ${ownWeChatLinks.length} 条精选内容，所有图片均优先展示原文真实封面，且保证不重样。`}
          links={ownWeChatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      {/* Section 2: FreeLLM Original Expanded Editorial Articles (Zero 3rd-party recycling, 100% Unique Visuals!) */}
      <section
        id={ownWeChatLinks.length === 0 ? 'section-wechat-pool' : 'section-wechat-daily'}
        aria-label="FreeLLM 原创深度扩展与待绑定公众号专题"
        className={`flex flex-col gap-5 scroll-mt-24 ${
          activeSubMenu === 'wechat-daily' ? 'rounded-md' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              我的公众号专题 & FreeLLM 原创扩展精选 ({filteredOriginalPosts.length} 篇)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              优先展示自有公众号文章；未发布主题由本站原创深度扩展补全，绝不照搬第三方媒体通稿，每张专题配图均唯一不重样。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="按主题频道筛选原创专题">
            {(
              [
                { id: 'all', label: '全部专题' },
                { id: 'models', label: '模型评测' },
                { id: 'agents', label: 'Agent 系列' },
                { id: 'skills', label: 'Skill 动效' },
                { id: 'ontology', label: '本体与 RAG' },
                { id: 'vps', label: 'VPS 网关' },
              ] as const
            ).map((tab) => {
              const active = channelTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setChannelTab(tab.id)}
                  className={`px-3 py-1 rounded font-label text-label-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredOriginalPosts.map((post, idx) => {
            const cover = originalPostCovers.get(post.id)!;
            const matchedWeChatUrl = findPublishedWeChatUrlForTitle(post.title, ownWeChatLinks);
            const openBriefWithWeChat = () => {
              const brief = originalPostToBrief(post, idx);
              onOpenCustomBrief(matchedWeChatUrl ? { ...brief, url: matchedWeChatUrl } : brief);
            };
            return (
              <article
                key={post.id}
                className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
              >
                <div>
                  <button
                    type="button"
                    onClick={openBriefWithWeChat}
                    className="block w-full text-left overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <EditorialCover
                      cover={cover}
                      alt={post.title}
                      className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>

                  <div className="p-5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-light-on-surface-variant">
                      <span className="text-light-secondary font-semibold truncate">
                        {matchedWeChatUrl ? '公众号已发布 · 吃饭不刷郭同学' : post.originLabel}
                      </span>
                      <span className="tabular-nums shrink-0">{post.date}</span>
                    </div>

                    <button
                      type="button"
                      onClick={openBriefWithWeChat}
                      className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary text-balance line-clamp-2 leading-snug"
                    >
                      {post.title}
                    </button>

                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3 leading-relaxed">
                      {post.summary}
                    </p>

                    <div className="font-mono text-[11px] text-light-on-surface-variant truncate pt-1">
                      {post.tags.join(' · ')}
                    </div>
                  </div>
                </div>

                <footer className="flex items-center justify-between px-5 py-3 bg-light-surface-container-low/45 border-t border-light-outline-variant/75 gap-2">
                  <button
                    type="button"
                    onClick={openBriefWithWeChat}
                    className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                  >
                    阅读原创全文 →
                  </button>
                  {matchedWeChatUrl ? (
                    <a
                      href={matchedWeChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                    >
                      公众号原文 ↗
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate(post.channel, post.subMenu)}
                      className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary whitespace-nowrap"
                    >
                      进入对应频道
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>

        {/* Own WeChat binding banner (admin-only) */}
        {onOpenPoolManager && (
          <div
            id="section-wechat-bind-banner"
            className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-sm text-light-on-surface">
                已有自己公众号写的对应文章或封面原图？
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                在「公众号链接池」粘贴您的 mp.weixin.qq.com 与 mmbiz.qpic.cn 原图链接，前台将优先展示您的公众号原文。
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPoolManager}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md shrink-0 whitespace-nowrap"
            >
              管理我的公众号内容池
            </button>
          </div>
        )}
      </section>

      {/* Google AdSense Placement */}
      <AdSenseSlot placement="feed" />

      {/* Section 3: Open-Source Radar + Portal Overview Sidebar */}
      <section
        id="section-github-radar"
        aria-label="开源雷达与全站频道导航"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start scroll-mt-24"
      >
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              高潜开源 Skill 与工具雷达
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('skills', 'verified-skills', 'section-verified-skills')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              进入动态 Skill 展厅 →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {filteredRadar.map((repo) => (
              <article
                key={repo.id}
                className="h-full flex flex-col justify-between gap-3.5 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant">
                    <span className="text-light-secondary font-semibold">
                      {repo.channel.toUpperCase()} · {repo.license || 'OSS'}
                    </span>
                    <span className="tabular-nums">{repo.date}</span>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
                    />
                  )}
                </footer>
              </article>
            ))}
          </div>
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-24">
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                FreeLLM 核心频道直达
              </h3>
              <span className="font-mono text-label-sm text-light-secondary">2026-12</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('models', 'all-offers')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-primary tabular-nums">
                  {activeOffers.length}
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  最新有效免费渠道
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('agents', 'cli-agents')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-secondary tabular-nums">
                  {AGENT_SERIES.length} 系列
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  Agent 专题教程库
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('skills', 'verified-skills')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-on-surface tabular-nums">
                  13 动效
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  亲测可交互 Skill
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ontology', 'dynamic-graph')}
                className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left"
              >
                <span className="font-mono text-headline-sm text-light-secondary tabular-nums">
                  4 栏目
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  本体 × RAG 知识库
                </span>
              </button>
            </div>

            <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-sm text-light-on-surface">
                  医疗本体 × Agent 安全科普 4 部曲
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
                含静态 RDF、病房黑话消歧、运行态本体拦截与 Agent 闭环 4 篇交互长文，及跨本体映射实验室。
              </p>
              <button
                type="button"
                onClick={() => onNavigate('ontology', 'dynamic-graph', 'section-medical-semantics')}
                className="mt-1 inline-flex items-center justify-center w-full px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md"
              >
                阅读 4 篇语义工程交互科普 →
              </button>
            </div>
          </div>

          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3">
            <EditorialCover
              cover={sidebarVpsCover.get('home-sidebar-latency-schematic')!}
              alt="20 家官方 API 端点大陆直连延迟实测示意图"
              className="w-full h-32 object-cover rounded border border-light-outline-variant"
            />
            <h3 className="font-title text-title-md text-light-on-surface">
              20 家 API 网关直连延迟实测
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              实测 {freellmData.latency.checkedAt} · 大陆直连往返 RTT 与 CN2 GIA / AS9929 网关部署方案。
            </p>
            <button
              type="button"
              onClick={() => onNavigate('vps', 'endpoint-latency', 'section-endpoint-latency')}
              className="font-label text-label-md text-light-primary hover:underline text-left"
            >
              查看完整延迟测速表 →
            </button>
          </div>

          <AdSenseSlot placement="sidebar" />
        </aside>
      </section>

      {/* GEO Citation Summary */}
      <GeoSummaryBand page="home" />
    </>
  );
}
