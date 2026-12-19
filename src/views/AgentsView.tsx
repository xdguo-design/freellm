import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { AGENT_TEMPLATES, type BriefItem, type PageId } from '../data/portalData';
import {
  AGENT_SERIES,
  seriesArticleToBrief,
  type ContentOriginType,
  type SeriesArticle,
} from '../data/originalContent';
import {
  SJ_HERO_IMAGES,
  SJ_RELAY_PROMPT,
  SJ_TUTORIAL_ARTICLES,
  SJ_TUTORIAL_TOOLS,
  type SjTutorialTool,
} from '../data/sjGalleryData';
import { AgentDagCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import {
  assignUniqueCovers,
  BESPOKE_IMAGES,
  COVER_LEGACY_IMAGES,
  SKILL_SHOWCASE_IMAGES,
} from '../utils/mediaRegistry';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

const SERIES_PREFERRED_PHOTOS: Record<string, string> = {
  'gemini-no-sms': BESPOKE_IMAGES.geminiSeries,
  'gemini-cli-1m': COVER_LEGACY_IMAGES.geminiPrism,
  'gemini-quota-pool': SKILL_SHOWCASE_IMAGES.neonRackMatrix,
  'gemini-mcp-research': SKILL_SHOWCASE_IMAGES.editorialSealDesk,
  'gemini-4-neon-hydrogen-guide': SKILL_SHOWCASE_IMAGES.crystalRefraction,
  'gemini-api-cli-workflow': SKILL_SHOWCASE_IMAGES.cyberStage,
  'gemini-live-multimodal': SKILL_SHOWCASE_IMAGES.luminousAfter,
  'gemini-deep-research-antigravity': SKILL_SHOWCASE_IMAGES.obsidianTitanium,
  'orca-heterogeneous-routing': SKILL_SHOWCASE_IMAGES.neonRackMatrix,
  'orca-ade-fleet-guide': SKILL_SHOWCASE_IMAGES.cyberStage,
  'orca-feishu-telegram-bridge': SKILL_SHOWCASE_IMAGES.alpineTwilightDock,
  'orca-git-worktree-isolation': SKILL_SHOWCASE_IMAGES.obsidianTitanium,
  'orca-free-api-cost-blueprint': BESPOKE_IMAGES.modelBench,
  'claude-compact-rules': SKILL_SHOWCASE_IMAGES.editorialSealDesk,
  'claude-subagents': SKILL_SHOWCASE_IMAGES.crystalRefraction,
  'claude-free-bridge': BESPOKE_IMAGES.vpsGateway,
  'codex-sandbox-modes': SKILL_SHOWCASE_IMAGES.obsidianTitanium,
  'pi-local-ollama': COVER_LEGACY_IMAGES.vpsArm64,
  'openhands-checkpoints': SKILL_SHOWCASE_IMAGES.luminousAfter,
  'orca-dify-langgraph-matrix': BESPOKE_IMAGES.ontologyBridge,
  'dify-mcp-kb': BESPOKE_IMAGES.ragHybrid,
  'free-agents-matrix': COVER_LEGACY_IMAGES.modelMicrometer,
};

const RELAY_STEPS = [
  { num: '01', title: '在画廊导出起飞包', desc: '选好样式与感觉，复制 PRD.md + DESIGN.md + 分步提示词' },
  { num: '02', title: '挑一款趁手 AI 工具', desc: '国内零安装用 DeepSeek，想实时预览选 Trae / Canvas' },
  { num: '03', title: '粘贴固定接力首句', desc: '让 AI 严格遵守你的色板、字体与留白，一次跑通骨架' },
  { num: '04', title: '局部加特效 & 免费上线', desc: '回到特效页插 Skill 积木，再去部署页免费发到公网' },
];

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
  const [toolFilter, setToolFilter] = useState<'all' | SjTutorialTool['category']>('all');
  const [activeToolModal, setActiveToolModal] = useState<SjTutorialTool | null>(null);
  const [activeTutArticle, setActiveTutArticle] = useState<(typeof SJ_TUTORIAL_ARTICLES)[number] | null>(null);

  const [activeSeriesId, setActiveSeriesId] = useState<string>(AGENT_SERIES[0].id);
  const [originFilter, setOriginFilter] = useState<'all' | ContentOriginType>('all');
  const [activeTplKey, setActiveTplKey] = useState<'review' | 'intel' | 'refactor'>('review');
  const [agentTagFilter, setAgentTagFilter] = useState<string>('全部');

  const tpl = AGENT_TEMPLATES[activeTplKey];
  const q = searchQuery.trim().toLowerCase();
  const matches = (txt: string) => !q || txt.toLowerCase().includes(q);

  const filteredTools = SJ_TUTORIAL_TOOLS.filter((tool) => {
    const catOk = toolFilter === 'all' || tool.category === toolFilter;
    const searchOk = matches(`${tool.name} ${tool.badge} ${tool.desc}`);
    return catOk && searchOk;
  });

  const activeSeries = AGENT_SERIES.find((s) => s.id === activeSeriesId) || AGENT_SERIES[0];
  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'agents');

  const filteredSeriesArticles = useMemo(() => {
    const base = activeSeries.articles;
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

    return [...matchingWechat, ...base].filter((art) => {
      const originOk = originFilter === 'all' || art.originType === originFilter;
      const searchOk = matches(`${art.title} ${art.summary} ${art.chapter} ${art.tags.join(' ')} ${art.originLabel}`);
      return originOk && searchOk;
    });
  }, [activeSeries, channelWechatLinks, originFilter, q]);

  const seriesCoverMap = useMemo(() => {
    return assignUniqueCovers(
      filteredSeriesArticles.map((a) => ({ id: a.id, title: a.title, categoryLabel: a.chapter })),
      SERIES_PREFERRED_PHOTOS
    );
  }, [filteredSeriesArticles]);

  const allAgentTags = useMemo(() => {
    const tagSet = new Set<string>();
    freellmData.agents.forEach((a) => (a.tagsZh || []).forEach((t) => tagSet.add(t)));
    return ['全部', ...Array.from(tagSet).slice(0, 8)];
  }, []);

  const filteredAgents = freellmData.agents.filter((a) => {
    const tagOk = agentTagFilter === '全部' || (a.tagsZh || []).includes(agentTagFilter);
    const searchOk = matches(`${a.nameZh} ${a.provider} ${a.kindZh} ${a.descriptionZh} ${(a.tagsZh || []).join(' ')}`);
    return tagOk && searchOk;
  });

  const totalSeriesArticles = AGENT_SERIES.reduce((sum, s) => sum + s.articles.length, 0);

  const badgeToneClass = (tone: SjTutorialTool['badgeTone']) => {
    if (tone === 'primary') return 'bg-sj-primary-container text-sj-on-primary-container';
    if (tone === 'secondary') return 'bg-sj-secondary-container text-light-secondary';
    if (tone === 'dark') return 'bg-terminal-bg text-on-terminal';
    return 'bg-sj-surface-container text-light-on-surface-variant';
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* SJ.HTML Tutorials Dual-Column Hero */}
      <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-light-secondary">
              <span>教程与技巧 · AI 接力出页指南</span>
              <span aria-hidden="true">·</span>
              <span>{AGENT_SERIES.length} 大 Agent 专题 · {totalSeriesArticles + channelWechatLinks.length} 篇长文</span>
            </div>
            <h1 className="font-headline text-3xl lg:text-[2.45rem] leading-tight text-light-on-surface tracking-tight text-balance">
              把起飞包交给 AI，5 分钟接力出成品
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-xl">
              新手从 8 款主流工具的保姆级步骤开始；进阶开发者可继续深入下方的 Gemini / Orca / Claude Code 专题系列、多智能体 DAG 编排与 16 个免费 Agent 平台目录。
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('section-relay-bar')}
                className="px-4 py-2 rounded-lg bg-light-primary text-white font-label text-xs whitespace-nowrap"
              >
                复制固定接力指令 ↓
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-cli-agents')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                Agent 专题系列库 ↓
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-workflow-lab')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                工作流 DAG 实验室 ↓
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-sj-outline-variant/70">
            {(
              [
                { id: 'all', label: '全部工具 (8)' },
                { id: 'ide', label: '本地 IDE' },
                { id: 'cn', label: '国内零安装' },
                { id: 'global', label: '海外工具' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setToolFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-label border whitespace-nowrap transition-colors ${
                  toolFilter === tab.id
                    ? 'bg-light-on-surface text-white border-light-on-surface'
                    : 'bg-white text-light-on-surface-variant border-sj-outline-variant hover:border-light-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-sj-surface-low">
          <img
            src={SJ_HERO_IMAGES.tutorials}
            alt="AI 建站接力工作流与多工具教程"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 8 AI Tool Relay Cards */}
      <section aria-label="8 款 AI 工具接力指南" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {filteredTools.map((tool) => (
          <article
            key={tool.id}
            onClick={() => setActiveToolModal(tool)}
            className="cursor-pointer group h-full rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant hover:border-light-primary overflow-hidden flex flex-col justify-between transition-all shadow-sm"
          >
            <div>
              <div className="aspect-[16/10] bg-sj-surface-low overflow-hidden border-b border-sj-outline-variant/60">
                <img
                  src={tool.img}
                  alt={tool.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-[10px] px-2 py-0.5 rounded whitespace-nowrap ${badgeToneClass(tool.badgeTone)}`}>
                    {tool.badge}
                  </span>
                </div>
                <h2 className="font-title text-sm text-light-on-surface group-hover:text-light-primary transition-colors mt-0.5">
                  {tool.name}
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant leading-relaxed line-clamp-2">
                  {tool.desc}
                </p>
              </div>
            </div>
            <footer className="px-4 py-2.5 border-t border-sj-outline-variant/60 bg-sj-surface-low/50 flex items-center justify-between text-xs font-label text-light-primary">
              <span>查看 4 步实操</span>
              <span aria-hidden="true">→</span>
            </footer>
          </article>
        ))}
      </section>

      {/* 4-Step Relay Workflow Bar + Copyable First Prompt */}
      <section
        id="section-relay-bar"
        aria-label="固定接力首句指令"
        className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-5 shadow-sm scroll-mt-24"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {RELAY_STEPS.map((st) => (
            <div key={st.num} className="p-3.5 rounded-lg bg-sj-surface-low border border-sj-outline-variant/70">
              <div className="font-mono text-xs text-light-primary font-semibold">{st.num}</div>
              <div className="font-title text-sm text-light-on-surface mt-1">{st.title}</div>
              <p className="font-body text-xs text-light-on-surface-variant mt-1 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-terminal-bg text-on-terminal p-4 lg:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[11px] text-terminal-accent mb-1.5">
              通用接力首句指令 · 适用于所有 AI 编程工具
            </div>
            <p className="font-mono text-xs text-on-terminal/90 leading-relaxed">
              {SJ_RELAY_PROMPT}
            </p>
          </div>
          <CopyButton
            text={SJ_RELAY_PROMPT}
            label="复制首句指令"
            copiedLabel="已复制指令"
            icon="content_copy"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-terminal-accent text-terminal-bg font-label text-xs shrink-0 whitespace-nowrap"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SJ_TUTORIAL_ARTICLES.map((art) => (
            <article
              key={art.id}
              onClick={() => setActiveTutArticle(art)}
              className="cursor-pointer p-4 rounded-xl bg-white border border-sj-outline-variant hover:border-light-primary transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <span className="font-mono text-[10px] text-light-secondary">{art.badge}</span>
                <h3 className="font-title text-sm text-light-on-surface mt-1 leading-snug">{art.title}</h3>
                <p className="font-body text-xs text-light-on-surface-variant mt-1.5 leading-relaxed">{art.desc}</p>
              </div>
              <span className="font-label text-xs text-light-primary">阅读要点 →</span>
            </article>
          ))}
        </div>
      </section>

      {/* Preserved Section 1: Agent Topic Series Hub */}
      <section
        id="section-cli-agents"
        aria-label="Agent 专题系列库"
        className="flex flex-col gap-5 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] text-light-secondary">
              AGENT SERIES · {AGENT_SERIES.length} 大核心系列 · {totalSeriesArticles + channelWechatLinks.length} 篇结构化长文
            </div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface mt-0.5">
              主流 Agent 深度避坑与实战专题系列
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              覆盖 Gemini 风控避坑、Orca 舰队路由、Claude Code 子代理、开源 Codex/Ollama 与多智能体工作流。
            </p>
          </div>
          {onOpenPoolManager && (
            <button
              type="button"
              onClick={onOpenPoolManager}
              className="px-3.5 py-2 rounded-lg bg-light-primary text-white hover:opacity-90 font-label text-xs whitespace-nowrap"
            >
              向系列追加我的公众号文章
            </button>
          )}
        </div>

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
                className={`p-3.5 rounded-lg border text-left transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className={active ? 'text-light-on-primary/80' : 'text-light-secondary'}>
                    系列 0{idx + 1}
                  </span>
                  <span className="tabular-nums">{series.articles.length} 篇</span>
                </div>
                <div className="font-title text-sm leading-snug">{series.shortName}</div>
                <p className={`font-body text-xs line-clamp-2 ${active ? 'text-light-on-primary/85' : 'text-light-on-surface-variant'}`}>
                  {series.tagline}
                </p>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg bg-white border border-light-outline-variant p-5 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <div className="font-mono text-label-sm text-light-secondary">
                当前专题 · {filteredSeriesArticles.length} 篇连载内容
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">{activeSeries.name}</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">{activeSeries.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="按内容来源筛选">
              {(
                [
                  { id: 'all', label: '全部来源' },
                  { id: 'wechat', label: '我的公众号' },
                  { id: 'original', label: '本站原创扩展' },
                  { id: 'curated', label: '整理借鉴' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={originFilter === tab.id}
                  onClick={() => setOriginFilter(tab.id)}
                  className={`px-3 py-1.5 rounded font-label text-xs whitespace-nowrap transition-colors ${
                    originFilter === tab.id
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSeriesArticles.length === 0 ? (
            <div className="p-6 rounded bg-light-surface-container-low border border-dashed border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                该来源筛选下暂无文章，可切回「全部来源」或绑定您自己的公众号文章。
              </span>
              {onOpenPoolManager && (
                <button
                  type="button"
                  onClick={onOpenPoolManager}
                  className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs shrink-0"
                >
                  绑定我的公众号文章
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              {filteredSeriesArticles.map((article) => {
                const cover = seriesCoverMap.get(article.id)!;
                const matchedUrl = article.externalUrl || findPublishedWeChatUrlForTitle(article.title, wechatLinks);
                const openSeriesBrief = () => {
                  const brief = seriesArticleToBrief(article);
                  onOpenCustomBrief(matchedUrl ? { ...brief, url: matchedUrl } : brief);
                };
                return (
                  <article
                    key={article.id}
                    className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-white border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={openSeriesBrief}
                        className="block w-full text-left overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group"
                      >
                        <EditorialCover
                          cover={cover}
                          alt={article.title}
                          className="w-full h-52 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </button>
                      <div className="p-4 flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <button
                            type="button"
                            onClick={openSeriesBrief}
                            className="text-left font-title text-sm text-light-on-surface hover:text-light-primary line-clamp-1 min-w-0"
                          >
                            {article.title}
                          </button>
                          <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap tabular-nums">
                            {article.chapter.split('·')[0].trim()} · {article.readMinutes} 分钟
                          </span>
                        </div>
                        <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">
                          {article.summary}
                        </p>
                      </div>
                    </div>
                    <footer className="flex items-center justify-between px-4 py-2.5 bg-light-surface-container-low/45 border-t border-light-outline-variant/75 gap-2">
                      <button
                        type="button"
                        onClick={openSeriesBrief}
                        className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
                      >
                        查看详情与命令 →
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        {article.cmd && (
                          <CopyButton
                            text={article.cmd}
                            label="复制命令"
                            icon="content_copy"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-light-outline-variant hover:border-light-primary font-label text-[11px]"
                          />
                        )}
                        {matchedUrl && isSafeExternalUrl(matchedUrl) && (
                          <a
                            href={matchedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-[11px] text-light-secondary hover:underline whitespace-nowrap"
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

      <AdSenseSlot placement="feed" />

      {/* Preserved Section 2: Interactive Workflow DAG & YAML Exporter */}
      <section
        id="section-workflow-lab"
        aria-label="Agent 工作流编排与 YAML 模板"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-xl bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[340px]">
          <AgentDagCanvas />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-4 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-dark-secondary">
                WORKFLOW DAG · 异构模型编排模板
              </span>
              <div className="flex items-center gap-1.5 pointer-events-auto">
                {(Object.keys(AGENT_TEMPLATES) as Array<'review' | 'intel' | 'refactor'>).map((key) => {
                  const item = AGENT_TEMPLATES[key];
                  const active = activeTplKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTplKey(key)}
                      className={`px-2.5 py-1 rounded font-label text-xs transition-colors ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-xs"
              />
            </div>
          </div>
        </article>

        <aside
          aria-label="YAML 模板清单"
          className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 gap-4 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              工作流配置 ({tpl.badge})
            </h3>
            <span className="font-mono text-mono-sm text-light-secondary">{tpl.cost}</span>
          </div>
          <pre className="p-3.5 rounded-lg bg-terminal-bg text-on-terminal font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {tpl.yaml}
          </pre>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <span className="font-body text-xs text-light-on-surface-variant">
              护栏：{tpl.guard} · 当前子栏 {activeSubMenu || 'cli-agents'}
            </span>
            <CopyButton
              text={tpl.yaml}
              label="复制 YAML"
              copiedLabel="已复制 YAML"
              icon="download"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs shrink-0"
            />
          </div>
        </aside>
      </section>

      {/* Preserved Section 3: Compact 16 Free Agent Platforms Directory */}
      <section
        id="section-featured-agents"
        aria-label="免费 Agent 平台参考目录"
        className="flex flex-col gap-4 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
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
            {allAgentTags.map((tag) => (
              <button
                key={tag}
                type="button"
                role="tab"
                aria-selected={agentTagFilter === tag}
                onClick={() => setAgentTagFilter(tag)}
                className={`px-2.5 py-1 rounded font-label text-xs transition-colors ${
                  agentTagFilter === tag
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {filteredAgents.map((agent) => {
            const safeUrl = isSafeExternalUrl(agent.url) ? agent.url : '#';
            return (
              <article
                key={agent.id}
                className="h-full flex flex-col justify-between gap-3 p-4 rounded-lg bg-white border border-light-outline-variant hover:border-light-primary/60 transition-colors"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-light-on-surface-variant">
                    <span className="font-semibold text-light-primary">{agent.mark}</span>
                    <span>{agent.kindZh}</span>
                  </div>
                  <h3 className="font-title text-sm text-light-on-surface line-clamp-1">{agent.nameZh}</h3>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">{agent.provider}</span>
                  <p className="font-body text-xs text-light-on-surface-variant line-clamp-3">{agent.descriptionZh}</p>
                </div>
                <footer className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant">
                  <CopyButton
                    text={agent.url}
                    label="复制链接"
                    icon="link"
                    className="inline-flex items-center gap-1 font-label text-xs text-light-on-surface-variant hover:text-light-primary"
                  />
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-xs text-light-primary hover:underline"
                  >
                    官网 ↗
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          id="section-sandbox-deals"
          title="我的公众号 · Agent 实操图文与演示视频"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant shadow-sm">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          需要配合稳定低延迟的 API 出口节点或自建 OpenHands 沙箱宿主机？
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenBrief('openhands')}
            className="font-label text-xs text-light-on-surface hover:text-light-primary"
          >
            查看 OpenHands 沙箱要点
          </button>
          <button
            type="button"
            onClick={() => onNavigate('vps', 'endpoint-latency', 'section-endpoint-latency')}
            className="font-label text-xs text-light-primary hover:underline"
          >
            查看 VPS 与 API 延迟实测 →
          </button>
        </div>
      </div>

      <GeoSummaryBand page="agents" />

      {/* Tool Steps Detail Modal */}
      {activeToolModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeToolModal.name}
          onClick={() => setActiveToolModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-sj-outline-variant shadow-2xl overflow-hidden"
          >
            <div className="aspect-[16/9] bg-sj-surface-low overflow-hidden">
              <img
                src={activeToolModal.img}
                alt={activeToolModal.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`font-mono text-[10px] px-2 py-0.5 rounded ${badgeToneClass(activeToolModal.badgeTone)}`}>
                    {activeToolModal.badge}
                  </span>
                  <h3 className="font-headline text-xl text-light-on-surface mt-1.5">{activeToolModal.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveToolModal(null)}
                  className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                  aria-label="关闭弹窗"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              <ol className="flex flex-col gap-2">
                {activeToolModal.steps.map((step, i) => (
                  <li key={i} className="flex gap-2.5 text-xs text-light-on-surface leading-relaxed">
                    <span className="font-mono font-semibold text-light-primary shrink-0">0{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-sj-outline-variant">
                <CopyButton
                  text={SJ_RELAY_PROMPT}
                  label="复制通用首句指令"
                  copiedLabel="已复制"
                  icon="content_copy"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-white text-xs font-label"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tutorial Article Modal */}
      {activeTutArticle && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeTutArticle.title}
          onClick={() => setActiveTutArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-sj-outline-variant shadow-2xl p-6 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] text-light-secondary">{activeTutArticle.badge}</span>
                <h3 className="font-headline text-xl text-light-on-surface mt-1">{activeTutArticle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTutArticle(null)}
                className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                aria-label="关闭弹窗"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant">{activeTutArticle.desc}</p>
            <div className="flex flex-col gap-2 pt-1">
              {activeTutArticle.paragraphs.map((p, idx) => (
                <p key={idx} className="font-body text-sm text-light-on-surface leading-relaxed p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
