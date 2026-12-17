import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { AGENT_TEMPLATES, type BriefItem, type PageId } from '../data/portalData';
import {
  AGENT_SERIES,
  seriesArticleToBrief,
  type ContentOriginType,
  type SeriesArticle,
} from '../data/originalContent';
import { AgentDagCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { assignUniqueCovers, BESPOKE_IMAGES } from '../utils/mediaRegistry';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export function AgentsView({
  searchQuery,
  activeSubMenu,
  onOpenBrief,
  onOpenCustomBrief,
  onNavigate,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief: (brief: BriefItem) => void;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
}) {
  const [activeSeriesId, setActiveSeriesId] = useState<string>(AGENT_SERIES[0].id);
  const [originFilter, setOriginFilter] = useState<'all' | ContentOriginType>('all');
  const [activeTplKey, setActiveTplKey] = useState<'review' | 'intel' | 'refactor'>('review');
  const [agentTagFilter, setAgentTagFilter] = useState<string>('全部');

  const tpl = AGENT_TEMPLATES[activeTplKey];
  const q = searchQuery.trim().toLowerCase();
  const matches = (txt: string) => !q || txt.toLowerCase().includes(q);

  const activeSeries =
    AGENT_SERIES.find((s) => s.id === activeSeriesId) || AGENT_SERIES[0];

  // Merge user's own WeChat links tagged for 'agents' into the active series if keywords match
  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'agents');

  const filteredSeriesArticles = useMemo(() => {
    const base = activeSeries.articles;
    // Also convert matching user WeChat articles into series items with 'wechat' origin!
    const seriesKeyword =
      activeSeries.id === 'gemini-series'
        ? /gemini|谷歌|短信|风控|antigravity|deep\s*research/i
        : activeSeries.id === 'orca-series'
        ? /orca|dag|舰队|worktree|飞书|telegram/i
        : activeSeries.id === 'claude-series'
        ? /claude|anthropic|subagent/i
        : activeSeries.id === 'codex-oss-series'
        ? /codex|openhands|pi|ollama/i
        : /dify|langgraph|manus|agent|工作流/i;

    const matchingWechat: SeriesArticle[] = channelWechatLinks
      .filter((l) => seriesKeyword.test(`${l.title} ${l.summary} ${l.tags.join(' ')}`))
      .map((l, idx): SeriesArticle => ({
        id: `wx-series-${l.id}`,
        seriesId: activeSeries.id,
        chapter: `我的公众号 · 实录 ${idx + 1}`,
        originType: 'wechat' as const,
        originLabel: `我的公众号 · ${l.sourceAccount}`,
        title: l.title,
        summary: l.summary || '来自自有微信公众号内容池的 Agent 实战文章。',
        date: l.createdAtIso.slice(0, 10),
        readMinutes: 6,
        tags: l.tags.length > 0 ? l.tags : ['我的公众号'],
        externalUrl: l.url,
        points: [
          `来源公众号：${l.sourceAccount}`,
          l.summary || '点击下方按钮直接跳转微信公众号阅读完整图文与视频。',
        ],
        checklist: ['已同步到 Agent 专题系列目录'],
      }));

    const merged = [...matchingWechat, ...base];
    return merged.filter((art) => {
      const originOk = originFilter === 'all' || art.originType === originFilter;
      const searchOk = matches(
        `${art.title} ${art.summary} ${art.chapter} ${art.tags.join(' ')} ${art.originLabel}`
      );
      return originOk && searchOk;
    });
  }, [activeSeries, channelWechatLinks, originFilter, q]);

  const seriesCoverMap = useMemo(() => {
    const preferred: Record<string, string> = {};
    if (activeSeries.id === 'gemini-series' && filteredSeriesArticles[0]) {
      preferred[filteredSeriesArticles[0].id] = BESPOKE_IMAGES.geminiSeries;
    }
    return assignUniqueCovers(
      filteredSeriesArticles.map((a) => ({
        id: a.id,
        title: a.title,
        categoryLabel: a.chapter,
      })),
      preferred
    );
  }, [activeSeries.id, filteredSeriesArticles]);

  const allAgentTags = useMemo(() => {
    const tagSet = new Set<string>();
    freellmData.agents.forEach((a) => {
      (a.tagsZh || []).forEach((t) => tagSet.add(t));
    });
    return ['全部', ...Array.from(tagSet).slice(0, 8)];
  }, []);

  const filteredAgents = freellmData.agents.filter((a) => {
    const tagOk = agentTagFilter === '全部' || (a.tagsZh || []).includes(agentTagFilter);
    const searchOk = matches(
      `${a.nameZh} ${a.provider} ${a.kindZh} ${a.descriptionZh} ${(a.tagsZh || []).join(' ')}`
    );
    return tagOk && searchOk;
  });

  const totalSeriesArticles = AGENT_SERIES.reduce((sum, s) => sum + s.articles.length, 0);

  return (
    <>
      {/* Section 1: Agent Topic Series Hub (Multi-Article Series Architecture) */}
      <section
        id="section-cli-agents"
        aria-label="Agent 专题系列库"
        className="flex flex-col gap-6 scroll-mt-24"
      >
        {/* Top Editorial Banner */}
        <div className="rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-dark-secondary">
              <span>Agent 专题系列体系</span>
              <span aria-hidden="true">·</span>
              <span>{AGENT_SERIES.length} 大核心系列</span>
              <span aria-hidden="true">·</span>
              <span>{totalSeriesArticles + channelWechatLinks.length} 篇结构化长文</span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              不止单篇评测：每个主流 Agent 都有完整的避坑与实战系列
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              围绕同类型 Agent 沉淀完整专题——例如针对 Gemini，从「如何避免海外电话短信验证风控」到百万上下文重构、限流兜底与 MCP 自动化，融合自有公众号文章、原创扩展与精选借鉴，一次讲透。
            </p>
          </div>
          {onOpenPoolManager && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenPoolManager}
                className="px-4 py-2 rounded bg-dark-primary text-dark-on-primary hover:opacity-90 font-label text-label-md whitespace-nowrap"
              >
                向系列追加我的公众号文章
              </button>
            </div>
          )}
        </div>

        {/* Series Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3" role="tablist" aria-label="选择 Agent 专题系列">
          {AGENT_SERIES.map((series, idx) => {
            const active = series.id === activeSeries.id;
            return (
              <button
                key={series.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveSeriesId(series.id);
                  setOriginFilter('all');
                }}
                className={`p-4 rounded-md border text-left transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-label-sm">
                  <span className={active ? 'text-light-on-primary/80' : 'text-light-secondary'}>
                    系列 0{idx + 1}
                  </span>
                  <span className="tabular-nums">{series.articles.length} 篇</span>
                </div>
                <div className="font-title text-title-md leading-snug">{series.shortName}</div>
                <p
                  className={`font-body text-label-md line-clamp-2 ${
                    active ? 'text-light-on-primary/85' : 'text-light-on-surface-variant'
                  }`}
                >
                  {series.tagline}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Series Header + Origin Filter */}
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <div className="font-mono text-label-sm text-light-secondary">
                当前专题系列 · {filteredSeriesArticles.length} 篇连载内容
              </div>
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                {activeSeries.name}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {activeSeries.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="按内容来源筛选">
              {(
                [
                  { id: 'all', label: '全部来源' },
                  { id: 'wechat', label: '我的公众号' },
                  { id: 'original', label: '本站原创扩展' },
                  { id: 'curated', label: '整理借鉴' },
                ] as const
              ).map((tab) => {
                const active = originFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setOriginFilter(tab.id)}
                    className={`px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors ${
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

          {filteredSeriesArticles.length === 0 ? (
            <div className="p-6 rounded bg-light-surface-container-low border border-dashed border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {onOpenPoolManager
                  ? '该来源筛选下暂无文章。您可以点击右侧把自己的公众号文章绑定到此系列，或切回「全部来源」。'
                  : '该来源筛选下暂无文章，可切回「全部来源」浏览本系列完整内容。'}
              </span>
              {onOpenPoolManager && (
                <button
                  type="button"
                  onClick={onOpenPoolManager}
                  className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md shrink-0"
                >
                  绑定我的公众号文章
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              {filteredSeriesArticles.map((article) => {
                const cover = seriesCoverMap.get(article.id)!;
                const matchedUrl =
                  article.externalUrl || findPublishedWeChatUrlForTitle(article.title, wechatLinks);
                const openSeriesBrief = () => {
                  const brief = seriesArticleToBrief(article);
                  onOpenCustomBrief(matchedUrl ? { ...brief, url: matchedUrl } : brief);
                };
                return (
                  <article
                    key={article.id}
                    className="h-full flex flex-col justify-between gap-4 p-4 rounded-md bg-light-surface-container-low/50 border border-light-outline-variant hover:border-light-primary/60 transition-colors"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="overflow-hidden rounded border border-light-outline-variant">
                        <EditorialCover
                          cover={cover}
                          alt={article.title}
                          className="w-full h-36 object-cover"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-light-on-surface-variant">
                        <span className="text-light-primary font-semibold">{article.chapter}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-light-secondary">{article.originLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.readMinutes} 分钟</span>
                      </div>

                      <h3 className="font-title text-title-md text-light-on-surface text-balance">
                        {article.title}
                      </h3>

                      <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                        {article.summary}
                      </p>

                      {article.cmd && (
                        <div className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-on-surface truncate">
                          {article.cmd}
                        </div>
                      )}

                      <div className="font-mono text-label-sm text-light-on-surface-variant">
                        {article.tags.join(' · ')}
                      </div>
                    </div>

                    <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant gap-2">
                      <button
                        type="button"
                        onClick={openSeriesBrief}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        阅读完整实战拆解 →
                      </button>
                      <div className="flex items-center gap-2">
                        {article.cmd && (
                          <CopyButton
                            text={article.cmd}
                            label="复制命令"
                            icon="content_copy"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
                          />
                        )}
                        {matchedUrl && isSafeExternalUrl(matchedUrl) && (
                          <a
                            href={matchedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-label-sm text-light-secondary hover:underline"
                          >
                            公众号原文 ↗
                          </a>
                        )}
                      </div>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Google AdSense Placement */}
      <AdSenseSlot placement="feed" />

      {/* Section 2: Interactive Workflow DAG & YAML Exporter */}
      <section
        id="section-workflow-lab"
        aria-label="Agent 工作流编排与 YAML 模板"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[340px]">
          <AgentDagCanvas />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-4 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-dark-secondary">
                WORKFLOW DAG · 异构模型编排模板
              </span>
              <div className="flex items-center gap-1.5 pointer-events-auto">
                {(Object.keys(AGENT_TEMPLATES) as Array<'review' | 'intel' | 'refactor'>).map(
                  (key) => {
                    const item = AGENT_TEMPLATES[key];
                    const active = activeTplKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveTplKey(key)}
                        className={`px-2.5 py-1 rounded font-label text-label-md transition-colors ${
                          active
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 my-auto max-w-lg">
              <h2 className="font-headline text-headline-md text-dark-on-surface text-balance">
                把系列文章的方法论沉淀为可执行 YAML 工作流
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                切换审查、定时情报与多仓库重构模板，直接复制沙箱配置挂载免费模型节点。
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-dark-outline-variant pointer-events-auto">
              <code className="font-mono text-mono-sm text-dark-primary truncate">{tpl.cmd}</code>
              <CopyButton
                text={tpl.cmd.replace(/^\$\s*/, '')}
                label="复制命令"
                icon="content_copy"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-md"
              />
            </div>
          </div>
        </article>

        <aside
          aria-label="YAML 模板清单"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              工作流配置 ({tpl.badge})
            </h3>
            <span className="font-mono text-mono-sm text-light-secondary">{tpl.cost}</span>
          </div>
          <pre className="p-3.5 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {tpl.yaml}
          </pre>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              护栏：{tpl.guard} · 当前子栏 {activeSubMenu || 'cli-agents'}
            </span>
            <CopyButton
              text={tpl.yaml}
              label="复制 YAML"
              copiedLabel="已复制 YAML"
              icon="download"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md shrink-0"
            />
          </div>
        </aside>
      </section>

      {/* Section 3: Compact 16 Free Agent Platforms Directory */}
      <section
        id="section-featured-agents"
        aria-label="免费 Agent 平台参考目录"
        className="flex flex-col gap-4 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              精选免费 Agent 平台目录 ({filteredAgents.length}/{freellmData.agents.length})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              作为系列文章的配套工具入口，支持按标签快速检索官网与免费额度。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Agent 平台标签筛选">
            {allAgentTags.map((tag) => {
              const active = agentTagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAgentTagFilter(tag)}
                  className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {filteredAgents.map((agent) => {
            const safeUrl = isSafeExternalUrl(agent.url) ? agent.url : '#';
            return (
              <article
                key={agent.id}
                className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/60 transition-colors"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-label-sm text-light-on-surface-variant">
                    <span className="font-semibold text-light-primary">{agent.mark}</span>
                    <span>{agent.kindZh}</span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface line-clamp-1">
                    {agent.nameZh}
                  </h3>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    {agent.provider}
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                    {agent.descriptionZh}
                  </p>
                </div>
                <footer className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant">
                  <CopyButton
                    text={agent.url}
                    label="复制链接"
                    icon="link"
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                  />
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    官网 ↗
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Channel-specific Own WeChat Link Pool */}
      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          id="section-sandbox-deals"
          title="我的公众号 · Agent 实操图文与演示视频"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      {/* Quick cross-links & GEO Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          需要配合稳定低延迟的 API 出口节点或自建 OpenHands 沙箱宿主机？
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenBrief('openhands')}
            className="font-label text-label-md text-light-on-surface hover:text-light-primary"
          >
            查看 OpenHands 沙箱要点
          </button>
          <button
            type="button"
            onClick={() => onNavigate('vps', 'endpoint-latency', 'section-endpoint-latency')}
            className="font-label text-label-md text-light-primary hover:underline"
          >
            查看 VPS 与 API 延迟实测 →
          </button>
        </div>
      </div>

      <GeoSummaryBand page="agents" />
    </>
  );
}
