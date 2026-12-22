import React, { useEffect, useMemo, useState } from 'react';
import { AppIcon } from '../components/AppIcon';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem, PageId } from '../data/portalData';
import {
  AGENT_SERIES,
  seriesArticleToBrief,
} from '../data/originalContent';
import {
  AGENT_PLAYBOOKS,
  type AgentPlaybook,
  type PlaybookCategory,
} from '../data/agentPlaybooks';
import {
  SJ_RELAY_PROMPT,
  SJ_TUTORIAL_ARTICLES,
} from '../data/sjGalleryData';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import { AgentDagCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { SectionNav } from '../components/SectionNav';
import { AdSenseSlot } from '../components/AdSenseSlot';
import {
  assignUniqueCovers,
  BESPOKE_IMAGES,
  COVER_LEGACY_IMAGES,
  SKILL_SHOWCASE_IMAGES,
} from '../utils/mediaRegistry';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

const AGENT_TEMPLATES = {
  review: {
    label: 'PR 审查流水线',
    badge: '双模型互审',
    cost: '约 $0.00 / 次',
    guard: '只读 Git Diff · 自动跳过秘钥文件',
    cmd: 'git diff origin/main...HEAD | npx -y @google/gemini-cli -p "按 review.yml 审查变更影响面与类型风险"',
    yaml: `name: pr-dual-review
on: pull_request
steps:
  - id: scout
    model: gemini-3.8-flash # 免费 1M 上下文
    task: 提取变更影响面与潜在边界风险
  - id: verify
    model: deepseek-v4.1-flash # 国内直连免费层
    task: 复核 TypeScript 类型与回归测试覆盖`,
  },
  intel: {
    label: '每日情报简报',
    badge: '定时任务',
    cost: '约 $0.00 / 天',
    guard: '仅抓取官方 RSS · JSON Schema 校验',
    cmd: 'npx -y @google/gemini-cli -p "拉取官方 RSS 源并按 JSON Schema 输出 reports/daily-digest.md"',
    yaml: `name: daily-free-model-intel
schedule: "0 9 * * *"
steps:
  - id: fetch
    tool: mcp-rss-fetcher
    sources: [openrouter, siliconflow, gemini]
  - id: digest
    model: qwen3-coder-plus
    output: reports/daily-digest.md`,
  },
  refactor: {
    label: '多仓安全重构',
    badge: 'Worktree 隔离',
    cost: '约 $0.00 / 批',
    guard: '独立分支沙箱 · 单测全绿才允许 PR',
    cmd: 'git worktree add ../wt-refactor -b feat/safe-refactor && cd ../wt-refactor && npx -y @google/gemini-cli',
    yaml: `name: worktree-safe-refactor
isolation: git-worktree
steps:
  - id: plan
    model: gemini-3.8-flash
    task: 输出分步重构清单并等待人工确认
  - id: patch
    model: claude-compatible-free
    verify: "npm run lint && npm run build"`,
  },
};

const SERIES_COVER_MAP: Record<string, string> = {
  'gemini-no-sms': BESPOKE_IMAGES.geminiSeries,
  'gemini-cli-1m': SKILL_SHOWCASE_IMAGES.biolumLiquid,
  'gemini-quota-pool': COVER_LEGACY_IMAGES.modelMicrometer,
  'gemini-mcp-research': BESPOKE_IMAGES.ontologyBridge,
  'gemini-4-neon-hydrogen-guide': SKILL_SHOWCASE_IMAGES.crystalRefraction,
  'gemini-api-cli-workflow': COVER_LEGACY_IMAGES.geminiPrism,
  'gemini-live-multimodal': SKILL_SHOWCASE_IMAGES.cyberStage,
  'gemini-deep-research-antigravity': BESPOKE_IMAGES.ragHybrid,
  'orca-ade-fleet-guide': SKILL_SHOWCASE_IMAGES.alpineTwilightDock,
  'orca-feishu-telegram-bridge': SKILL_SHOWCASE_IMAGES.neonRackMatrix,
  'orca-git-worktree-isolation': COVER_LEGACY_IMAGES.skillRippleDesk,
  'orca-free-api-cost-blueprint': COVER_LEGACY_IMAGES.modelMicrometer,
  'orca-heterogeneous-routing': BESPOKE_IMAGES.vpsGateway,
  'claude-compact-rules': SKILL_SHOWCASE_IMAGES.editorialSealDesk,
  'claude-subagents': SKILL_SHOWCASE_IMAGES.obsidianTitanium,
  'claude-free-bridge': COVER_LEGACY_IMAGES.vpsArm64,
  'codex-sandbox-modes': SKILL_SHOWCASE_IMAGES.wireframeBefore,
  'pi-local-ollama': BESPOKE_IMAGES.vpsGateway,
  'openhands-checkpoints': SKILL_SHOWCASE_IMAGES.luminousAfter,
  'orca-dify-langgraph-matrix': BESPOKE_IMAGES.ontologyBridge,
  'dify-mcp-kb': BESPOKE_IMAGES.ragHybrid,
  'free-agents-matrix': COVER_LEGACY_IMAGES.modelMicrometer,
};

function matchPlaybookIdForAgent(agentId: string, agentName: string): string {
  const hay = `${agentId} ${agentName}`.toLowerCase();
  if (hay.includes('muse')) return 'muse';
  if (hay.includes('manus')) return 'manus';
  if (hay.includes('antigravity')) return 'antigravity';
  if (hay.includes('copilot')) return 'copilot';
  if (hay.includes('windsurf')) return 'windsurf';
  if (hay.includes('kimi')) return 'kimi';
  if (hay.includes('cline') || hay.includes('roo')) return 'cline';
  if (hay.includes('opencode') || hay.includes('hermes')) return 'opencode';
  if (hay.includes('aider') || hay.includes('pi')) return 'aider';
  if (hay.includes('qwen')) return 'qwen-code';
  if (hay.includes('codebuddy') || hay.includes('workbuddy')) return 'codebuddy';
  if (hay.includes('dify') || hay.includes('coze')) return 'dify';
  if (hay.includes('v0') || hay.includes('lovable') || hay.includes('bolt')) return 'v0';
  if (hay.includes('gemini') || hay.includes('astudio')) return 'gemini';
  if (hay.includes('claude')) return 'claude';
  if (hay.includes('orca')) return 'orca';
  if (hay.includes('codex')) return 'codex';
  if (hay.includes('chatgpt') || hay.includes('grok')) return 'chatgpt';
  if (hay.includes('deepseek')) return 'deepseek';
  if (hay.includes('t3')) return 't3';
  if (hay.includes('cursor') || hay.includes('openhands')) return 'cursor';
  return 'trae';
}

function InstallVisualCard({ playbook }: { playbook: AgentPlaybook }) {
  const { visualType, visualCaption, command } = playbook.step1Install;

  if (visualType === 'terminal') {
    return (
      <div className="rounded-xl bg-[#0B111A] text-slate-100 border border-slate-700/80 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="font-mono text-[11px] text-slate-400">终端安装示意</span>
        </div>
        <div className="p-4 flex flex-col gap-3">
          <div className="font-mono text-xs text-terminal-accent">$ node -v &nbsp;# 确认 ≥ 18（推荐 20 LTS）</div>
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-700">
            <code className="font-mono text-xs text-white break-all">
              $ {command || `npx ${playbook.id}`}
            </code>
            {command && (
              <CopyButton
                text={command}
                label="复制"
                copiedLabel="已复制"
                icon="content_copy"
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-terminal-accent text-[#0B111A] font-label text-[11px]"
              />
            )}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">{visualCaption}</p>
        </div>
      </div>
    );
  }

  if (visualType === 'browser') {
    return (
      <div className="rounded-xl bg-white border border-sj-outline-variant overflow-hidden flex flex-col shadow-sm">
        <div className="flex items-center gap-2 px-3.5 py-2 bg-sj-surface-low border-b border-sj-outline-variant">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
          </div>
          <div className="flex-1 px-2.5 py-0.5 rounded bg-white border border-sj-outline-variant font-mono text-[11px] text-light-on-surface-variant truncate">
            {playbook.officialUrl}
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-lg bg-sj-surface border border-sj-outline-variant/80">
            <div className="font-mono text-[10px] text-light-primary font-semibold">01 打开官网</div>
            <div className="text-[11px] text-light-on-surface mt-1">零安装秒开</div>
          </div>
          <div className="p-2.5 rounded-lg bg-sj-surface border border-sj-outline-variant/80">
            <div className="font-mono text-[10px] text-light-primary font-semibold">02 登录账号</div>
            <div className="text-[11px] text-light-on-surface mt-1">领免费额度</div>
          </div>
          <div className="p-2.5 rounded-lg bg-sj-secondary-container/40 border border-light-secondary/30">
            <div className="font-mono text-[10px] text-light-secondary font-semibold">03 粘贴开跑</div>
            <div className="text-[11px] text-light-on-surface mt-1">保存 index.html</div>
          </div>
        </div>
        <div className="px-4 pb-3 text-[11px] text-light-on-surface-variant">{visualCaption}</div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white border border-sj-outline-variant overflow-hidden flex flex-col shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-2 bg-sj-surface-low border-b border-sj-outline-variant">
        <span className="font-mono text-[11px] text-light-on-surface font-semibold">桌面客户端安装路径图</span>
        <span className="font-mono text-[10px] text-light-secondary">macOS / Windows</span>
      </div>
      <div className="p-4 grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-lg bg-sj-surface border border-sj-outline-variant/80">
          <AppIcon name="download" className="text-[20px] text-light-primary" />
          <div className="text-[11px] text-light-on-surface mt-1 font-medium">1. 官网下载</div>
        </div>
        <div className="p-2.5 rounded-lg bg-sj-surface border border-sj-outline-variant/80">
          <AppIcon name="folder_open" className="text-[20px] text-light-primary" />
          <div className="text-[11px] text-light-on-surface mt-1 font-medium">2. 打开文件夹</div>
        </div>
        <div className="p-2.5 rounded-lg bg-sj-secondary-container/40 border border-light-secondary/30">
          <AppIcon name="play_circle" className="text-[20px] text-light-secondary" />
          <div className="text-[11px] text-light-on-surface mt-1 font-medium">3. 呼出对话</div>
        </div>
      </div>
      <div className="px-4 pb-3 text-[11px] text-light-on-surface-variant">{visualCaption}</div>
    </div>
  );
}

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
  const [catFilter, setCatFilter] = useState<'all' | PlaybookCategory>('all');
  const [activePlaybookId, setActivePlaybookId] = useState<string>(AGENT_PLAYBOOKS[0].id);
  const [activeTutArticle, setActiveTutArticle] = useState<(typeof SJ_TUTORIAL_ARTICLES)[number] | null>(null);
  const [activeTplKey, setActiveTplKey] = useState<'review' | 'intel' | 'refactor'>('review');
  const [agentTagFilter, setAgentTagFilter] = useState<string>('全部');

  const q = searchQuery.trim().toLowerCase();

  const filteredPlaybooks = useMemo(() => {
    return AGENT_PLAYBOOKS.filter((pb) => {
      const catOk = catFilter === 'all' || pb.category === catFilter;
      const qOk =
        !q ||
        `${pb.name} ${pb.shortName} ${pb.badge} ${pb.oneLiner}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [catFilter, q]);

  const activePlaybook =
    AGENT_PLAYBOOKS.find((pb) => pb.id === activePlaybookId) || AGENT_PLAYBOOKS[0];

  useEffect(() => {
    if (filteredPlaybooks.length > 0 && !filteredPlaybooks.some((pb) => pb.id === activePlaybookId)) {
      setActivePlaybookId(filteredPlaybooks[0].id);
    }
  }, [filteredPlaybooks, activePlaybookId]);

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'agents');

  // Pull all bound series articles for the active Agent column
  const boundArticles = useMemo(() => {
    const items: Array<{ seriesName: string; article: (typeof AGENT_SERIES)[number]['articles'][number] }> = [];
    for (const sid of activePlaybook.boundSeriesIds) {
      const series = AGENT_SERIES.find((s) => s.id === sid);
      if (!series) continue;
      for (const art of series.articles) {
        if (
          !q ||
          `${art.title} ${art.summary} ${art.tags.join(' ')}`.toLowerCase().includes(q)
        ) {
          items.push({ seriesName: series.name, article: art });
        }
      }
    }
    return items;
  }, [activePlaybook, q]);

  const boundWechatLinks = useMemo(() => {
    return channelWechatLinks.filter((l) => {
      const hay = `${l.title} ${l.summary || ''} ${(l.tags || []).join(' ')}`.toLowerCase();
      return activePlaybook.wechatKeywords.some((kw) => hay.includes(kw.toLowerCase()));
    });
  }, [channelWechatLinks, activePlaybook]);

  const articleCoverMap = useMemo(() => {
    return assignUniqueCovers(
      boundArticles.map((x) => ({
        id: x.article.id,
        title: x.article.title,
        categoryLabel: x.article.tags[0] || x.seriesName,
        preferredPhoto: SERIES_COVER_MAP[x.article.id],
      }))
    );
  }, [boundArticles]);

  const allAgentTags = useMemo(() => {
    const set = new Set<string>(['全部']);
    for (const a of freellmData.agents) {
      for (const t of a.tagsZh || []) set.add(t);
    }
    return Array.from(set).slice(0, 7);
  }, []);

  const filteredAgents = useMemo(() => {
    return freellmData.agents.filter((a) => {
      const tagOk = agentTagFilter === '全部' || (a.tagsZh || []).includes(agentTagFilter);
      const searchOk =
        !q || `${a.nameZh} ${a.provider} ${a.descriptionZh} ${a.kindZh}`.toLowerCase().includes(q);
      return tagOk && searchOk;
    });
  }, [agentTagFilter, q]);

  const tpl = AGENT_TEMPLATES[activeTplKey];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectPlaybookAndScroll = (pbId: string) => {
    setCatFilter('all');
    setActivePlaybookId(pbId);
    window.setTimeout(() => scrollTo('active-playbook-column'), 40);
  };

  return (
    <>
      {/* Page Intro + Category Filter */}
      <section id="section-cli-agents" className="flex flex-col gap-4 pt-1 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-light-secondary">
              教程与技巧 · 一个工具就是一个开荒专栏
            </span>
            <h1 className="font-headline text-[26px] md:text-[34px] leading-tight text-light-on-surface tracking-tight text-balance">
              从 0 上手 AI 编程工具：装好、配插件、接免费模型
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant max-w-2xl">
              已收录 {AGENT_PLAYBOOKS.length} 个工具开荒专栏（Muse、Codex、Antigravity、Copilot、国产 CodeBuddy
              等）与 {AGENT_SERIES.length} 个系列共{' '}
              {AGENT_SERIES.reduce((n, s) => n + s.articles.length, 0)}{' '}
              篇实战文章。点选任意工具，先看选型速览，再按「01 安装 → 02 配置插件 → 03 选模型 → 04
              接免费模型 → 05 周边文章」一路配完就能开干。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: `全部 (${AGENT_PLAYBOOKS.length})` },
                { id: 'agent', label: '通用 Agent' },
                { id: 'ide', label: 'IDE 桌面端' },
                { id: 'cli', label: '终端 CLI' },
                { id: 'web', label: '网页免安装' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCatFilter(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-label border whitespace-nowrap transition-colors ${
                  catFilter === tab.id
                    ? 'bg-light-primary text-white border-light-primary'
                    : 'bg-white text-light-on-surface-variant border-sj-outline-variant hover:border-light-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Agent Column Picker — Each Card Is One Column */}
        <div
          role="tablist"
          aria-label="选择 Agent 开荒专栏"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2.5"
        >
          {filteredPlaybooks.map((pb) => {
            const active = pb.id === activePlaybook.id;
            return (
              <button
                key={pb.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePlaybookId(pb.id)}
                className={`group rounded-xl overflow-hidden text-left border transition-all flex flex-col bg-white ${
                  active
                    ? 'border-light-primary ring-2 ring-light-primary/25 shadow-sm'
                    : 'border-sj-outline-variant hover:border-light-primary/60'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-sj-surface-low border-b border-sj-outline-variant/60">
                  <img
                    src={pb.heroImg}
                    alt={pb.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </div>
                <div className="px-2.5 py-2 flex flex-col gap-0.5 min-w-0">
                  <span
                    className={`font-title text-xs truncate ${
                      active ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {pb.shortName}
                  </span>
                  <span className="font-mono text-[10px] text-light-on-surface-variant truncate">
                    {pb.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Agent Dedicated 5-Step Illustrated Onboarding Column */}
      <div className="sticky top-[60px] md:top-[64px] z-40"><SectionNav ariaLabel="Agent 板块目录" items={[{id:'active-playbook-column',label:'工具开荒专栏',hot:true},{id:'section-relay-bar',label:'接力首句',hot:true},{id:'section-featured-agents',label:'更多免费平台',hot:true},{id:'section-workflow-lab',label:'工作流实验室'}]} /></div>
      <article
        id="active-playbook-column"
        className="scroll-mt-24 rounded-2xl bg-light-surface-container-lowest/95 border border-sj-outline-variant shadow-sm overflow-hidden flex flex-col"
      >
        {/* Column Banner Header */}
        <header className="grid grid-cols-1 lg:grid-cols-12 border-b border-sj-outline-variant bg-white">
          <div className="lg:col-span-7 p-6 lg:p-7 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-sj-primary-container text-sj-on-primary-container font-label text-[11px]">
                  {activePlaybook.badge}
                </span>
                <span className="font-mono text-[11px] text-light-secondary">
                  开荒专栏 · 共 5 步
                </span>
              </div>
              <h2 className="font-headline text-2xl lg:text-[28px] leading-snug text-light-on-surface">
                {activePlaybook.name}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                {activePlaybook.oneLiner}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <a
                href={activePlaybook.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-white font-label text-xs hover:opacity-90"
              >
                <span>打开官网</span>
                <span aria-hidden="true">↗</span>
              </a>
              {[
                { id: 'pb-step-1', label: '01 安装' },
                { id: 'pb-step-2', label: '02 配插件' },
                { id: 'pb-step-3', label: '03 选模型' },
                { id: 'pb-step-4', label: '04 接免费模型' },
                { id: 'pb-step-5', label: `05 周边文章 (${boundArticles.length})` },
              ].map((step) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => scrollTo(step.id)}
                  className="px-3 py-1.5 rounded-lg border border-sj-outline-variant bg-sj-surface hover:border-light-primary font-label text-xs text-light-on-surface whitespace-nowrap"
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] bg-sj-surface-low border-t lg:border-t-0 lg:border-l border-sj-outline-variant">
            <img
              src={activePlaybook.heroImg}
              alt={`${activePlaybook.name} 官方产品界面`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </header>

        {/* 5-Step Onboarding Body */}
        <div className="p-5 lg:p-7 flex flex-col gap-8">
          {/* Selection Brief: audience / strengths / limits / free tier / China access */}
          {(activePlaybook.audience || activePlaybook.strengths) && (
            <section aria-label="选型速览" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-headline text-xl text-light-on-surface">选型速览</h3>
                <span className="font-mono text-[11px] text-light-on-surface-variant">
                  {activePlaybook.lastVerifiedAt
                    ? `核验于 ${activePlaybook.lastVerifiedAt} · 额度以官网为准`
                    : '额度以官网为准'}
                  {' · '}
                  <a
                    href={`/agents/tools/${activePlaybook.id}/`}
                    className="text-light-primary hover:underline"
                  >
                    独立页 ↗
                  </a>
                </span>
              </div>
              {activePlaybook.audience && (
                <p className="font-body text-sm text-light-on-surface leading-relaxed">
                  <span className="font-semibold">适合谁：</span>
                  {activePlaybook.audience}
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {!!activePlaybook.strengths?.length && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col gap-1.5">
                    <span className="font-title text-sm text-emerald-900">强项</span>
                    <ul className="flex flex-col gap-1">
                      {activePlaybook.strengths.map((s) => (
                        <li key={s} className="flex gap-2 text-xs text-emerald-950/90 leading-relaxed">
                          <span className="font-bold shrink-0">✓</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {!!activePlaybook.limits?.length && (
                  <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 flex flex-col gap-1.5">
                    <span className="font-title text-sm text-amber-900">短板与避坑</span>
                    <ul className="flex flex-col gap-1">
                      {activePlaybook.limits.map((s) => (
                        <li key={s} className="flex gap-2 text-xs text-amber-950/90 leading-relaxed">
                          <span className="font-bold shrink-0">!</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                {activePlaybook.pricingNote && (
                  <p className="p-3.5 rounded-xl bg-sj-surface border border-sj-outline-variant text-light-on-surface-variant">
                    <span className="font-semibold text-light-on-surface">免费机制：</span>
                    {activePlaybook.pricingNote}
                  </p>
                )}
                {activePlaybook.chinaAccess && (
                  <p className="p-3.5 rounded-xl bg-sj-surface border border-sj-outline-variant text-light-on-surface-variant">
                    <span className="font-semibold text-light-on-surface">国内可用性：</span>
                    {activePlaybook.chinaAccess}
                  </p>
                )}
              </div>
              <hr className="border-sj-outline-variant/80" />
            </section>
          )}

          {/* Step 1: Install */}
          <section id="pb-step-1" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-light-primary text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <h3 className="font-headline text-xl text-light-on-surface">
                  怎么安装
                </h3>
              </div>
              <p className="font-body text-sm text-light-on-surface leading-relaxed">
                {activePlaybook.step1Install.summary}
              </p>
              <p className="font-mono text-xs text-light-secondary">
                {activePlaybook.step1Install.platformNote}
              </p>
              <ul className="flex flex-col gap-1.5 pt-1">
                {activePlaybook.step1Install.tips.map((tip, i) => (
                  <li key={i} className="flex gap-2 text-xs text-light-on-surface-variant leading-relaxed">
                    <span className="text-light-primary font-bold shrink-0">✓</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-6">
              <InstallVisualCard playbook={activePlaybook} />
            </div>
          </section>

          <hr className="border-sj-outline-variant/80" />

          {/* Step 2: Plugins */}
          <section id="pb-step-2" className="scroll-mt-24 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-light-primary text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="font-headline text-xl text-light-on-surface">
                怎么配置插件与规则
              </h3>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant">
              {activePlaybook.step2Plugins.summary}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {activePlaybook.step2Plugins.items.map((item) => (
                <div
                  key={item.name}
                  className="p-4 rounded-xl bg-white border border-sj-outline-variant flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-sm text-light-on-surface">{item.name}</span>
                    {item.required && (
                      <span className="px-1.5 py-0.5 rounded bg-sj-secondary-container text-sj-on-secondary-container font-label text-[10px] shrink-0">
                        必装
                      </span>
                    )}
                  </div>
                  <p className="font-body text-xs text-light-on-surface-variant leading-relaxed">
                    {item.purpose}
                  </p>
                </div>
              ))}
            </div>
            {activePlaybook.step2Plugins.configSnippet && (
              <div className="rounded-xl bg-[#0B111A] text-on-terminal p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-terminal-accent">
                    {activePlaybook.step2Plugins.configLabel || '参考配置片段'}
                  </span>
                  <CopyButton
                    text={activePlaybook.step2Plugins.configSnippet}
                    label="复制配置"
                    copiedLabel="已复制"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-label text-[11px]"
                  />
                </div>
                <pre className="font-mono text-xs overflow-x-auto leading-relaxed">
                  {activePlaybook.step2Plugins.configSnippet}
                </pre>
              </div>
            )}
          </section>

          <hr className="border-sj-outline-variant/80" />

          {/* Step 3: Choose Model */}
          <section id="pb-step-3" className="scroll-mt-24 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-light-primary text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <h3 className="font-headline text-xl text-light-on-surface">
                  怎么选模型
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('models')}
                className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
              >
                去「模型介绍」看完整五维对比 →
              </button>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant">
              {activePlaybook.step3Models.summary}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activePlaybook.step3Models.recommendations.map((rec) => (
                <div
                  key={rec.scenario}
                  className="p-4 rounded-xl bg-white border border-sj-outline-variant flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      {rec.scenario}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-sj-primary-container text-sj-on-primary-container font-label text-[10px] whitespace-nowrap">
                      {rec.badge}
                    </span>
                  </div>
                  <div className="font-title text-sm text-light-on-surface">
                    {rec.model}
                  </div>
                  <p className="font-body text-xs text-light-on-surface-variant leading-relaxed">
                    {rec.reason}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <hr className="border-sj-outline-variant/80" />

          {/* Step 4: Configure Free Model */}
          <section id="pb-step-4" className="scroll-mt-24 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-light-secondary text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <h3 className="font-headline text-xl text-light-on-surface">
                如何配置上免费模型
              </h3>
            </div>
            <div className="rounded-xl border border-light-secondary/35 bg-sj-secondary-container/20 p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-body text-sm text-light-on-surface font-medium">
                  {activePlaybook.step4FreeModel.summary}
                </p>
                <span className="px-2.5 py-1 rounded-md bg-white border border-light-secondary/30 font-mono text-[11px] text-light-secondary">
                  {activePlaybook.step4FreeModel.route}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <ol className="lg:col-span-6 flex flex-col gap-2.5">
                  {activePlaybook.step4FreeModel.steps.map((st, idx) => (
                    <li key={idx} className="flex gap-2.5 text-xs text-light-on-surface leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-white border border-light-secondary/40 text-light-secondary font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>

                {activePlaybook.step4FreeModel.configSnippet && (
                  <div className="lg:col-span-6 rounded-xl bg-[#0B111A] text-on-terminal p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-terminal-accent">
                        直接照抄的配置模板
                      </span>
                      <CopyButton
                        text={activePlaybook.step4FreeModel.configSnippet}
                        label="复制"
                        copiedLabel="已复制"
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-terminal-accent text-[#0B111A] font-label text-[11px]"
                      />
                    </div>
                    <pre className="font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap">
                      {activePlaybook.step4FreeModel.configSnippet}
                    </pre>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                {activePlaybook.step4FreeModel.pitfall}
              </div>
            </div>
          </section>

          <hr className="border-sj-outline-variant/80" />

          {/* Step 5: Related Articles for This Specific Agent */}
          <section id="pb-step-5" className="scroll-mt-24 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-light-primary text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  5
                </span>
                <h3 className="font-headline text-xl text-light-on-surface">
                  {activePlaybook.shortName} 相关周边文章与避坑指南 ({boundArticles.length + boundWechatLinks.length})
                </h3>
              </div>
              {onOpenPoolManager && (
                <button
                  type="button"
                  onClick={onOpenPoolManager}
                  className="px-3 py-1.5 rounded-lg border border-sj-outline-variant bg-white hover:border-light-primary font-label text-xs text-light-on-surface"
                >
                  补充公众号文章
                </button>
              )}
            </div>

            {boundArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                {boundArticles.map(({ article }) => {
                  const cover = articleCoverMap.get(article.id)!;
                  const matchedUrl =
                    article.externalUrl || findPublishedWeChatUrlForTitle(article.title, wechatLinks);
                  const openSeriesBrief = () => {
                    const brief = seriesArticleToBrief(article);
                    onOpenCustomBrief(matchedUrl ? { ...brief, url: matchedUrl } : brief);
                  };
                  return (
                    <article
                      key={article.id}
                      className="h-full flex flex-col justify-between rounded-xl overflow-hidden bg-white border border-sj-outline-variant hover:border-light-primary transition-colors"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={openSeriesBrief}
                          className="block w-full text-left overflow-hidden border-b border-sj-outline-variant/75 bg-[#0B111A] group"
                        >
                          <EditorialCover
                            cover={cover}
                            alt={article.title}
                            className="w-full h-40 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </button>
                        <div className="p-4 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-light-secondary">
                            <span>{article.chapter.split('·')[0].trim()}</span>
                            <span>{article.readMinutes} 分钟阅读</span>
                          </div>
                          <button
                            type="button"
                            onClick={openSeriesBrief}
                            className="text-left font-title text-sm text-light-on-surface hover:text-light-primary line-clamp-2 leading-snug"
                          >
                            {article.title}
                          </button>
                          <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">
                            {article.summary}
                          </p>
                        </div>
                      </div>
                      <footer className="px-4 py-2.5 border-t border-sj-outline-variant/70 bg-sj-surface-low/40 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={openSeriesBrief}
                          className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
                        >
                          阅读全文 →
                        </button>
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
                      </footer>
                    </article>
                  );
                })}
              </div>
            )}

            {boundWechatLinks.length > 0 && (
              <WeChatLinkGrid
                title={`我的公众号 · ${activePlaybook.shortName} 相关文章`}
                links={boundWechatLinks}
                searchQuery={searchQuery}
                onOpenPoolManager={onOpenPoolManager}
              />
            )}

            {/* Common Relay Tips */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              {SJ_TUTORIAL_ARTICLES.map((art) => (
                <article
                  key={art.id}
                  onClick={() => setActiveTutArticle(art)}
                  className="cursor-pointer p-4 rounded-xl bg-sj-surface border border-sj-outline-variant hover:border-light-primary transition-colors flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="font-mono text-[10px] text-light-secondary">{art.badge}</span>
                    <h4 className="font-title text-sm text-light-on-surface mt-1 leading-snug">
                      {art.title}
                    </h4>
                  </div>
                  <span className="font-label text-xs text-light-primary">阅读要点 →</span>
                </article>
              ))}
            </div>
          </section>
        </div>
      </article>

      {/* Shared First Relay Prompt */}
      <section
        id="section-relay-bar"
        aria-label="通用接力首句指令"
        className="rounded-xl bg-terminal-bg text-on-terminal p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm scroll-mt-24"
      >
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[11px] text-terminal-accent mb-1">
            装好任意工具后，第一句发什么？复制这句就能开工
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
      </section>

      <AdSenseSlot placement="article" />

      {/* More Free Agent Platforms (Linked Back to Columns Above) */}
      <section
        id="section-featured-agents"
        aria-label="更多免费 Agent 平台参考"
        className="flex flex-col gap-4 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              更多免费 Agent 平台 ({filteredAgents.length}/{freellmData.agents.length})
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              点击对应卡片的「看开荒专栏 ↑」可直接跳回上方同类工具的 5 步教程。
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
            const targetPlaybookId = matchPlaybookIdForAgent(agent.id, agent.nameZh);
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
                  <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">{agent.descriptionZh}</p>
                </div>
                <footer className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => selectPlaybookAndScroll(targetPlaybookId)}
                    className="font-label text-xs text-light-secondary hover:underline whitespace-nowrap"
                  >
                    看开荒专栏 ↑
                  </button>
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
                  >
                    官网 ↗
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Workflow DAG Lab */}
      <section
        id="section-workflow-lab"
        aria-label="Agent 工作流编排与 YAML 模板"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-xl bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[320px]">
          <AgentDagCanvas />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-4 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-dark-secondary">
                进阶工作流 · 多模型 DAG 模板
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
                把系列方法论沉淀为可执行 YAML 工作流
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                切换审查、定时情报与多仓库重构模板，直接挂载免费模型节点。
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
              护栏：{tpl.guard} · {activeSubMenu || 'cli-agents'}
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

      {/* Tutorial Article Modal */}
      {activeTutArticle && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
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
                <AppIcon name="close" className="text-[20px]" />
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
