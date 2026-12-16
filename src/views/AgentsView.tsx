import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { AGENT_TEMPLATES, CLI_AGENTS, IMAGES, PageId } from '../data/portalData';
import { AgentDagCanvas } from '../components/InteractiveCanvases';
import { CopyButton, ResilientImage } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export function AgentsView({
  searchQuery,
  activeSubMenu,
  onOpenBrief,
  onNavigate,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager: () => void;
}) {
  const [activeTplKey, setActiveTplKey] = useState<'review' | 'intel' | 'refactor'>('review');
  const [cliFilter, setCliFilter] = useState<'all' | 'cli' | 'lean'>('all');
  const [agentTagFilter, setAgentTagFilter] = useState<string>('全部');

  const tpl = AGENT_TEMPLATES[activeTplKey];
  const q = searchQuery.trim().toLowerCase();
  const matches = (txt: string) => !q || txt.toLowerCase().includes(q);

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

  const filteredCli = CLI_AGENTS.filter((a) => {
    const catOk = cliFilter === 'all' || a.cat === cliFilter;
    const searchOk = matches(`${a.title} ${a.desc} ${a.cmd} ${a.badge}`);
    return catOk && searchOk;
  });

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'agents');

  return (
    <>
      {/* Interactive Dark-Tech Agent Workflow & Sandbox Builder Hero */}
      <section
        id="section-workflow-lab"
        aria-label="Agent 创建与工作流编排实验室"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left Animated DAG Canvas (7 cols) */}
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 shadow-lg overflow-hidden min-h-[380px] lg:min-h-[460px]">
          <AgentDagCanvas />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  role="status"
                  className="inline-flex items-center shrink-0 px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container whitespace-nowrap"
                >
                  <span className="font-label text-label-md whitespace-nowrap">
                    FreeLLM Agent 目录
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {freellmData.agents.length} 款精选免费 Agent · 沙箱隔离
                </span>
              </div>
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
                        className={`px-2.5 py-1 rounded font-label text-label-md transition-colors duration-state-change ${
                          active
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface border border-dark-outline-variant'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 my-auto max-w-lg">
              <span className="font-mono text-mono-sm text-dark-secondary">
                FEATURED FREE AGENTS · CLI · WORKFLOW DAG
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                Agent 中心：16 款精选免费 Agent、CLI 实战与沙箱部署
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                同步自 freellm.top 的真实免费 Agent 清单（含 Manus、Xiaomi MiMo、CNB 等），并配套主流终端 CLI 优化与工作流 YAML 导出。
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <code className="font-mono text-mono-sm text-dark-primary truncate">{tpl.cmd}</code>
              <CopyButton
                text={tpl.cmd.replace(/^\$\s*/, '')}
                label="复制创建命令"
                icon="content_copy"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-md hover:opacity-90"
              />
            </div>
          </div>
        </article>

        {/* Right Interactive Manifest & YAML Preview (5 cols) */}
        <aside
          aria-label="Agent 模板配置预览"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              工作流清单预览 (YAML)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {tpl.badge}
            </span>
          </div>

          <pre className="p-4 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {tpl.yaml}
          </pre>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-md text-light-on-surface-variant">
                预估单次开销
              </span>
              <div className="font-mono text-mono-md text-light-secondary tabular-nums mt-1">
                {tpl.cost}
              </div>
            </div>
            <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-md text-light-on-surface-variant">安全护栏</span>
              <div className="font-mono text-mono-md text-light-primary mt-1">{tpl.guard}</div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              当前焦点二级栏：{activeSubMenu || 'featured-agents'}
            </span>
            <CopyButton
              text={tpl.yaml}
              label="导出 YAML 配置"
              copiedLabel="已复制 YAML"
              icon="download"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors duration-state-change"
            />
          </div>
        </aside>
      </section>

      {/* Section 1: Real Synced FreeLLM Featured Agents (16 items) */}
      <section
        id="section-featured-agents"
        aria-label="精选免费 Agent 目录"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              精选免费 Agent 目录 ({filteredAgents.length}/{freellmData.agents.length})
            </h2>
            <span className="hidden md:inline font-mono text-mono-sm text-light-secondary">
              同步自 xdguo-design/freellm · 点击直达官网
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Agent 标签筛选">
            {allAgentTags.map((tag) => {
              const active = agentTagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAgentTagFilter(tag)}
                  className={`px-3 py-1 rounded-full font-label text-label-md transition-colors ${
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

        {filteredAgents.length === 0 ? (
          <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            未找到匹配「{searchQuery || agentTagFilter}」的免费 Agent。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {filteredAgents.map((agent) => {
              const safeUrl = isSafeExternalUrl(agent.url) ? agent.url : '#';
              return (
                <article
                  key={agent.id}
                  className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/60 transition-colors"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary font-mono text-label-md font-semibold flex items-center justify-center shrink-0">
                        {agent.mark}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {agent.kindZh}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface line-clamp-2">
                      {agent.nameZh}
                    </h3>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {agent.provider}
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                      {agent.descriptionZh}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(agent.tagsZh || []).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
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
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                    >
                      <span>访问官网</span>
                      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Channel-specific WeChat Official Account Link Pool */}
      <WeChatLinkGrid
        title="公众号 · Agent 教程与拆解链接"
        subtitle="来自公众号存储池的 Agent 实战图文、截图与演示视频链接"
        links={channelWechatLinks}
        searchQuery={searchQuery}
        onOpenPoolManager={onOpenPoolManager}
        emptyHint="当前「Agent 中心」频道暂无新增的公众号自定义链接"
      />

      {/* Section 2: Mainstream CLI & Coding Agents */}
      <section
        id="section-cli-agents"
        aria-label="Codex、Claude、Gemini、Pi 与 Orca 实战与优化"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-2">
          <div className="flex items-baseline gap-3">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              主流 CLI Agent：介绍、使用与优化
            </h2>
            <span className="hidden md:inline font-mono text-mono-sm text-light-on-surface-variant">
              Codex · Claude · Gemini · Pi · Orca
            </span>
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Agent 类型筛选">
            {(
              [
                { id: 'all', label: '全部 (5)' },
                { id: 'cli', label: '官方终端 CLI' },
                { id: 'lean', label: '极简与编排' },
              ] as const
            ).map((btn) => {
              const active = cliFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCliFilter(btn.id)}
                  className={`px-3 py-1 rounded-full font-label text-label-md transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredCli.map((agent) => (
            <article
              key={agent.id}
              className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${agent.badgeStyle}`}
                  >
                    {agent.badge}
                  </span>
                  <span className={`font-mono text-mono-sm tabular-nums ${agent.metaColor}`}>
                    {agent.meta}
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">{agent.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{agent.desc}</p>
                <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
                  {agent.cmd}
                </div>
                <div className="p-3 rounded bg-light-surface-container-low/80 border border-light-outline-variant flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-primary">核心优化建议</span>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {agent.tipPrefix}
                    {agent.tipCode1 && (
                      <code className="font-mono text-mono-sm">{agent.tipCode1}</code>
                    )}
                    {agent.tipMid}
                    {agent.tipCode2 && (
                      <code className="font-mono text-mono-sm">{agent.tipCode2}</code>
                    )}
                    {agent.tipSuffix}
                  </p>
                </div>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onOpenBrief(agent.id)}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  使用与优化详情
                </button>
                <CopyButton
                  text={agent.copyCmd}
                  label={agent.copyLabel}
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md"
                />
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Open-Source Agent Packages & Cloud Sandbox Pricing */}
      <section
        id="section-sandbox-deals"
        aria-label="开源 Agent 沙箱下载与算力对比"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            开源 Agent 沙箱下载与云端算力对比
          </h2>
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            均支持挂载免费模型 API
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {matches('OpenHands 本地 Agent 沙箱 Docker') && (
            <article className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <div className="flex flex-col gap-3">
                <ResilientImage
                  src={IMAGES.agentHub}
                  alt="OpenHands 本地沙箱编排"
                  fallbackLabel="OpenHands Sandbox"
                  className="w-full h-36 object-cover rounded border border-light-outline-variant"
                />
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    开源下载
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    v2.4.1
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  OpenHands 本地 Agent 沙箱
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  支持浏览器回放、多仓库协同向导与 Git 检查点回滚，Docker 一键拉起。
                </p>
                <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
                  docker pull ghcr.io/all-hands-ai/openhands
                </div>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onOpenBrief('openhands')}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  要点摘要
                </button>
                <CopyButton
                  text="docker pull ghcr.io/all-hands-ai/openhands:2.4.1"
                  label="复制拉取命令"
                  icon="download"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-md"
                />
              </footer>
            </article>
          )}

          {matches('Dify 工作流引擎 MCP 插件 可视化编排') && (
            <article className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <div className="flex flex-col gap-3">
                <ResilientImage
                  src={IMAGES.heroOntology}
                  alt="Dify 可视化编排与 MCP 市场"
                  fallbackLabel="Dify Workflow"
                  className="w-full h-36 object-cover rounded border border-light-outline-variant"
                />
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    可视化编排
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    v1.2.0
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Dify 工作流引擎 + MCP 插件
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  拖拽式创建知识库与多分支 Agent，原生 MCP Server 市场与免费模型路由插件。
                </p>
                <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
                  git clone https://github.com/langgenius/dify
                </div>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onOpenBrief('dify')}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  要点摘要
                </button>
                <CopyButton
                  text="git clone https://github.com/langgenius/dify"
                  label="复制克隆命令"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                />
              </footer>
            </article>
          )}

          {matches('Cline Roo Code 编码代理 IDE 插件') && (
            <article className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <div className="flex flex-col gap-3">
                <ResilientImage
                  src={IMAGES.mcpGit}
                  alt="Cline IDE 终端编码代理"
                  fallbackLabel="Cline IDE Agent"
                  className="w-full h-36 object-cover rounded border border-light-outline-variant"
                />
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-sm">
                    IDE 插件
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    v3.8
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Cline / Roo Code 编码代理
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  支持自定义 OpenAI 兼容免费端点、分步审批终端命令以及自动修复类型错误。
                </p>
                <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
                  code --install-extension saoudrizwan.claude-dev
                </div>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onOpenBrief('cline')}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  要点摘要
                </button>
                <CopyButton
                  text="code --install-extension saoudrizwan.claude-dev"
                  label="复制安装命令"
                  icon="download"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-md"
                />
              </footer>
            </article>
          )}
        </div>

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  平台 / 方案
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  核心功能亮点
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  免费额度 / 开源许可
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  参考成本
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              <tr className="hover:bg-light-surface-container-low/60">
                <td className="py-3.5 px-4">
                  <div className="font-title text-title-sm text-light-on-surface">
                    E2B Code Interpreter
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    毫秒级隔离微虚拟机
                  </div>
                </td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">
                  150ms 冷启动、Python/Node 原生执行
                </td>
                <td className="py-3.5 px-4 font-mono text-mono-sm text-light-secondary">
                  $100 开发者免费赠金
                </td>
                <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">
                  按秒计费 · $0.000014/s
                </td>
                <td className="py-3.5 px-4 text-right">
                  <a
                    href="https://e2b.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    访问 E2B →
                  </a>
                </td>
              </tr>
              <tr className="hover:bg-light-surface-container-low/60">
                <td className="py-3.5 px-4">
                  <div className="font-title text-title-sm text-light-on-surface">
                    自部署 OpenHands + 轻量 VPS
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    数据完全私有 · 挂载免费模型 API
                  </div>
                </td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">
                  支持书生 / 智谱 / Gemini 等免费 API 端点
                </td>
                <td className="py-3.5 px-4 font-mono text-mono-sm text-light-secondary">
                  MIT 永久开源
                </td>
                <td className="py-3.5 px-4 font-mono text-mono-sm text-light-primary tabular-nums">
                  $29.9/年 (VPS 成本)
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onNavigate('vps', 'endpoint-latency', 'section-endpoint-latency')}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    看延迟与 VPS →
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
