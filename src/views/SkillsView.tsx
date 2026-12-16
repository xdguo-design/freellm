import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { SKILLS_MCP_ITEMS } from '../data/portalData';
import { McpBusCanvas } from '../components/InteractiveCanvases';
import { CopyButton, ResilientImage } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "git-graph": {
      "command": "npx",
      "args": ["-y", "@freellm/mcp-git-graph-analyzer", "--repo", "."]
    },
    "worldmonitor": {
      "url": "https://worldmonitor.app/mcp"
    }
  }
}`;

function formatStars(n: number): string {
  if (!n || n <= 0) return 'NEW';
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

const CATEGORY_ZH: Record<string, string> = {
  all: '全部',
  documents: '文档处理',
  development: '研发编程',
  coding: '研发编程',
  data: '数据与分析',
  research: '调研检索',
  security: '安全审计',
  automation: '自动化',
  design: '设计与创意',
  productivity: '效率协作',
};

export function SkillsView({
  searchQuery,
  activeSubMenu,
  onOpenBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager: () => void;
}) {
  const [skillCategory, setSkillCategory] = useState<string>('all');
  const [activeCat, setActiveCat] = useState<'all' | 'mcp' | 'skill' | 'git'>('all');

  const q = searchQuery.trim().toLowerCase();

  const skillCategories = useMemo(() => {
    const cats = new Set<string>();
    freellmData.skills.forEach((s) => {
      if (s.category) cats.add(s.category);
    });
    return ['all', ...Array.from(cats)];
  }, []);

  const filteredVerifiedSkills = freellmData.skills.filter((s) => {
    const catOk = skillCategory === 'all' || s.category === skillCategory;
    const searchOk =
      !q ||
      `${s.name} ${s.category} ${s.description} ${(s.compatibility || []).join(' ')} ${s.githubUrl}`
        .toLowerCase()
        .includes(q);
    return catOk && searchOk;
  });

  const filteredRadar = freellmData.radar.filter(
    (r) =>
      !q ||
      `${r.name} ${r.title} ${r.summary} ${r.channel} ${(r.tags || []).join(' ')}`
        .toLowerCase()
        .includes(q)
  );

  const filteredCuratedItems = SKILLS_MCP_ITEMS.filter((item) => {
    const catOk = activeCat === 'all' || item.cat === activeCat;
    const searchOk =
      !q ||
      `${item.title} ${item.desc} ${item.badge} ${item.cmd} ${item.scoreText}`
        .toLowerCase()
        .includes(q);
    return catOk && searchOk;
  });

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'skills');

  const scrollToVerified = () => {
    const el = document.getElementById('section-verified-skills');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Interactive Dark-Tech MCP Protocol & Config Generator Hero */}
      <section
        id="section-mcp-config"
        aria-label="MCP 协议握手与配置生成器"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left Animated Protocol Bus Canvas (7 cols) */}
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 shadow-lg overflow-hidden min-h-[380px] lg:min-h-[440px]">
          <McpBusCanvas />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  role="status"
                  className="inline-flex items-center shrink-0 px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container whitespace-nowrap"
                >
                  <span className="font-label text-label-md whitespace-nowrap">
                    FreeLLM Skills & MCP
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {freellmData.stats?.totalSkills ?? 98} 款核验 Skills · GitHub 雷达
                </span>
              </div>
              <span className="font-mono text-mono-sm text-dark-secondary tabular-nums">
                JSON-RPC 2.0
              </span>
            </div>

            <div className="flex flex-col gap-3 my-auto max-w-lg">
              <span className="font-mono text-mono-sm text-dark-secondary">
                VERIFIED SKILLS × MCP SERVERS × GITHUB DAILY RADAR
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                Skill · MCP · GitHub 核验仓库与一键接入
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                同步自 xdguo-design/freellm 的高星核验 Skills 与 GitHub 每日雷达，直接附带 GitHub 仓库链接、Stars 与一键安装命令。
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                兼容 Claude Code / OpenCode / Codex / Cursor / Cline
              </span>
              <button
                type="button"
                onClick={scrollToVerified}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-md hover:opacity-90"
              >
                <span>浏览核验 Skills 库</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  arrow_downward
                </span>
              </button>
            </div>
          </div>
        </article>

        {/* Right Quick MCP Config Snippet (5 cols) */}
        <aside
          aria-label="MCP 客户端快速配置"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              客户端通用配置模板
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">JSON</span>
          </div>

          <pre className="p-4 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {MCP_CONFIG_JSON}
          </pre>

          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant gap-3">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              当前二级栏目：{activeSubMenu || 'verified-skills'}
            </span>
            <CopyButton
              text={MCP_CONFIG_JSON}
              label="复制配置"
              copiedLabel="已复制配置"
              icon="content_copy"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors duration-state-change shrink-0"
            />
          </div>
        </aside>
      </section>

      {/* Section 1: Real Synced Verified Skills from xdguo-design/freellm */}
      <section
        id="section-verified-skills"
        aria-label="已核验 Skills 库"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              已核验 GitHub Skills Top {filteredVerifiedSkills.length} (全库 {freellmData.stats?.totalSkills ?? 98})
            </h2>
            <span className="hidden md:inline font-mono text-mono-sm text-light-secondary">
              按 GitHub Stars 排序 · 一键复制克隆命令
            </span>
          </div>
          <div role="tablist" aria-label="Skill 分类筛选" className="flex flex-wrap items-center gap-1.5">
            {skillCategories.map((cat) => {
              const active = skillCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSkillCategory(cat)}
                  className={`px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {CATEGORY_ZH[cat] || cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredVerifiedSkills.length === 0 ? (
          <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            未找到匹配「{searchQuery || skillCategory}」的已核验 Skill。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredVerifiedSkills.map((skill) => {
              const safeGitUrl = isSafeExternalUrl(skill.githubUrl) ? skill.githubUrl : '#';
              return (
                <article
                  key={skill.id}
                  className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/60 transition-colors"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {CATEGORY_ZH[skill.category] || skill.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary tabular-nums">
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          star
                        </span>
                        {formatStars(skill.stars)}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {skill.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                      {skill.description}
                    </p>
                    {skill.compatibility && skill.compatibility.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {skill.compatibility.map((tool) => (
                          <span
                            key={tool}
                            className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface truncate">
                      {skill.cloneCommand}
                    </div>
                  </div>

                  <footer className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant gap-2">
                    <a
                      href={safeGitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                    >
                      <span>GitHub 仓库</span>
                      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                    <CopyButton
                      text={skill.cloneCommand}
                      label="复制命令"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
                    />
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Channel-specific WeChat Official Account Link Pool */}
      <WeChatLinkGrid
        title="公众号 · Skill / MCP 实测文章与视频"
        subtitle="来自微信公众号内容池的 MCP 搭建教程、实测截图与演示视频链接"
        links={channelWechatLinks}
        searchQuery={searchQuery}
        onOpenPoolManager={onOpenPoolManager}
        emptyHint="当前「Skill · MCP · Git」频道暂无新增的公众号自定义链接"
      />

      {/* Section 2: GitHub Daily Radar + Curated MCP Reviews */}
      <section
        id="section-mcp-radar"
        aria-label="GitHub 每日雷达与 MCP 精选评测"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              GitHub 每日雷达 ({filteredRadar.length}) & 精选 MCP 评测
            </h2>
          </div>
          <div role="tablist" aria-label="精选类型筛选" className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: '全部精选' },
                { id: 'mcp', label: 'MCP Server' },
                { id: 'skill', label: 'Agent Skill' },
                { id: 'git', label: 'GitHub 精选' },
              ] as const
            ).map((tab) => {
              const active = activeCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCat(tab.id)}
                  className={`px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Real GitHub Daily Radar Cards */}
        {filteredRadar.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredRadar.map((repo) => {
              const safeRepoUrl = isSafeExternalUrl(repo.repo) ? repo.repo : '#';
              return (
                <article
                  key={repo.id}
                  className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-mono text-label-sm">
                        {repo.channel.toUpperCase()} · {repo.license}
                      </span>
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {repo.date}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {repo.title}
                    </h3>
                    <span className="font-mono text-label-sm text-light-primary">{repo.name}</span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {repo.summary}
                    </p>
                    <div className="px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface truncate">
                      {repo.installCmd}
                    </div>
                  </div>
                  <footer className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant">
                    <a
                      href={safeRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                    >
                      <span>查看仓库</span>
                      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                    <CopyButton
                      text={repo.installCmd}
                      label="复制安装"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
                    />
                  </footer>
                </article>
              );
            })}
          </div>
        )}

        {/* Curated Editorial MCP Reviews */}
        {filteredCuratedItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filteredCuratedItems.map((item) => (
              <article
                key={item.id}
                className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
              >
                <div className="flex flex-col gap-3">
                  <ResilientImage
                    src={item.image}
                    alt={item.alt}
                    fallbackLabel={item.title}
                    className="w-full h-36 object-cover rounded border border-light-outline-variant"
                  />
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                    <span className={`font-mono text-mono-sm tabular-nums ${item.scoreColor}`}>
                      {item.scoreText}
                    </span>
                  </div>
                  <h3 className="font-title text-title-lg text-light-on-surface">{item.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                    {item.desc}
                  </p>
                  <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
                    {item.cmd}
                  </div>
                </div>
                <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => onOpenBrief(item.id)}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    展开评测摘要
                  </button>
                  <CopyButton
                    text={item.cmd}
                    label="复制命令"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md"
                  />
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
