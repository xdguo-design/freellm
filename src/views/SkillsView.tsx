import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem } from '../data/portalData';
import {
  ContextCompressionDemo,
  DocxCraftDemo,
  EditorialBeforeAfterDemo,
  GlassKineticDemo,
  RippleEffectDemo,
  SecurityScannerDemo,
} from '../components/SkillLiveDemos';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

type SkillFuncCat = 'all' | 'visual' | 'efficiency' | 'security' | 'docs';

interface TestedSkillShowcase {
  id: string;
  category: Exclude<SkillFuncCat, 'all'>;
  categoryLabel: string;
  name: string;
  tagline: string;
  testedScenario: string;
  measuredOutcome: string;
  pitfallTip: string;
  installCmd: string;
  compatibility: string[];
  demoKind: 'ripple' | 'glass' | 'editorial' | 'context' | 'security' | 'docx';
  briefPoints: string[];
}

const TESTED_SKILL_SHOWCASES: TestedSkillShowcase[] = [
  {
    id: 'skill-water-ripple',
    category: 'visual',
    categoryLabel: '视觉动效美化',
    name: 'UI Water Ripple & Caustic Motion Skill',
    tagline: '为着陆页、Hero 焦点与交互卡片注入 60fps 物理水波纹扩散与焦散光效',
    testedScenario: '在 React + Tailwind 门户首页与专题展馆卡片中实测交互点击水波纹与性能开销。',
    measuredOutcome: '纯 Canvas 2D 合成渲染，零外部 WebGL 依赖，点击即刻触发多层谐波扩散，移动端保持 60fps。',
    pitfallTip: '务必开启 prefers-reduced-motion 降级并限制同屏并发波纹数 <= 18，避免低端设备掉帧。',
    installCmd: 'npx skills add freellm/ui-ripple-shader-skill',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'ripple',
    briefPoints: [
      '核心原理：利用阻尼半径递增 + 三层谐波透明度衰减模拟真实水面张力扩散。',
      '为什么值得装：相比静态渐变背景，点击反馈让技术演示页与产品首屏一眼产生记忆点。',
      '实测提示词：要求 Agent 把波纹画布与业务文本解耦在 pointer-events-none 图层上，不阻塞按钮点击。',
    ],
  },
  {
    id: 'skill-glass-kinetic',
    category: 'visual',
    categoryLabel: '视觉动效美化',
    name: 'Kinetic Specular Glass Surface Skill',
    tagline: '跟随鼠标轨迹实时折射高光与微幅 3D 视差的流体玻璃交互组件',
    testedScenario: '实测用于会员卡、核心模型主推卡与作品集展柜的微交互质感升级。',
    measuredOutcome: '仅驱动 GPU 合成属性 transform 与径向高光，交互延迟 < 16ms，零布局重排。',
    pitfallTip: '严禁整屏滥用毛玻璃，建议每屏仅用于 1 个主焦点容器，并保证文字对比度 >= 4.5:1。',
    installCmd: 'npx skills add freellm/glass-kinetic-surface-skill',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'glass',
    briefPoints: [
      '核心效果：鼠标滑过卡片时动态计算局部百分比坐标，同步驱动微幅 X/Y 倾角与径向高光。',
      '适用边界：暗色技术画布或摄影背景之上质感最佳；白底信息流表格不建议使用。',
    ],
  },
  {
    id: 'skill-editorial-craft',
    category: 'visual',
    categoryLabel: '视觉动效美化',
    name: 'Editorial Anti-Slop Typography Skill',
    tagline: '一键去除「紫色渐变 + 胶囊三明治」AI 味，自动重构为杂志级排版层级',
    testedScenario: '把一段典型的 AI 生成 SaaS 卡片交给加载该 Skill 的编码代理做视觉大改。',
    measuredOutcome: '清除冗余装饰胶囊与伪代码标题前缀，信息扫视密度更均衡，可读性显著提升。',
    pitfallTip: '把设计规范拆成字体层级、留白比例与反模式清单三段写进 SKILL.md，命中率最高。',
    installCmd: 'npx skills add freellm/editorial-grid-rhythm-skill',
    compatibility: ['Claude Code', 'Gemini CLI', 'Cline'],
    demoKind: 'editorial',
    briefPoints: [
      '解决痛点：大模型默认爱画圆角彩条和无意义状态圆点，这个 Skill 从规则层直接封杀常见 AI 套话。',
      '实测建议：搭配「美化前 / 美化后」视觉截图回归检查，改完即刻验真。',
    ],
  },
  {
    id: 'skill-context-mode',
    category: 'efficiency',
    categoryLabel: '上下文压缩提效',
    name: 'mksglu/context-mode 上下文压缩插件',
    tagline: '将动辄 10 万 Token 的测试日志与网页 DOM 蒸馏为 1.8K 高密度结构化摘要',
    testedScenario: '在大型 TypeScript 仓库跑完整单测与 Playwright 调试日志时接入实测。',
    measuredOutcome: '上下文 Token 体积实测从 128,400 降至 1,780（节省 98.6%），免费 API 额度耐用度翻倍。',
    pitfallTip: '保留关键行号与报错栈顶 5 行，切勿把错误文件名一起折叠掉。',
    installCmd: 'claude plugin install mksglu/context-mode',
    compatibility: ['Claude Code', 'OpenCode', 'Codex'],
    demoKind: 'context',
    briefPoints: [
      '真实收益：不仅省钱，更重要的是防止冗余日志把模型注意力冲散，显著减少「越修越乱」。',
      '配合免费模型：挂载 Gemini / DeepSeek 免费层时可大幅降低触发每分钟 TPM 限流概率。',
    ],
  },
  {
    id: 'skill-security-audit',
    category: 'security',
    categoryLabel: '安全审计护栏',
    name: 'Cloudflare Security Audit Guardrail Skill',
    tagline: '在提交 PR 前自动扫描密钥泄露、SQL 拼接与不安全链接并给出修复 Diff',
    testedScenario: '对含表单提交、外部链接渲染与数据库查询的全栈项目做发布前自动体检。',
    measuredOutcome: '10 秒内定位硬编码凭证与 XSS 风险点，并自动产出参数化修复方案。',
    pitfallTip: '将该 Skill 绑定到发布前必检清单，搭配本地 lint 形成双保险。',
    installCmd: 'npx skills add cloudflare/security-audit-skill',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'security',
    briefPoints: [
      '重点覆盖：API Key 泄露、未校验外部 URL 协议、越权读写规则与危险 HTML 注入。',
      '实测体会：比纯人工肉眼 Review 更稳定，尤其适合个人独立开发者自查。',
    ],
  },
  {
    id: 'skill-docx-craft',
    category: 'docs',
    categoryLabel: '文档与知识提炼',
    name: 'Anthropic DOCX / Executive Report Craft Skill',
    tagline: '把零散会议纪要与评测数据一键排版成高质感 Word / 汇报文档',
    testedScenario: '输入 Q4 免费模型评测草稿与零散数字，测试生成可直接发送管理层的汇报文档。',
    measuredOutcome: '自动构建 KPI 摘要卡、对比表格与目录层级，省去 45 分钟手工调格式时间。',
    pitfallTip: '提前在指令里固定字体族、纸张边距与数字对齐规则，避免中英混排错位。',
    installCmd: 'npx skills add anthropics/skills --skill docx',
    compatibility: ['Claude Code', 'Codex', 'OpenCode'],
    demoKind: 'docx',
    briefPoints: [
      '适用人群：技术负责人写架构评审、周报与模型选型汇报时的效率倍增器。',
      '进阶玩法：与本页免费模型基准 CSV 导出联动，自动生成月度评测报告。',
    ],
  },
];

const FUNC_TABS: Array<{ id: SkillFuncCat; label: string }> = [
  { id: 'all', label: '全部实测精选 (6)' },
  { id: 'visual', label: '界面美化与动效' },
  { id: 'efficiency', label: '编码与上下文提效' },
  { id: 'security', label: '安全审计护栏' },
  { id: 'docs', label: '文档与知识提炼' },
];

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

function renderLiveDemo(kind: TestedSkillShowcase['demoKind']) {
  switch (kind) {
    case 'ripple':
      return <RippleEffectDemo compact />;
    case 'glass':
      return <GlassKineticDemo />;
    case 'editorial':
      return <EditorialBeforeAfterDemo />;
    case 'context':
      return <ContextCompressionDemo />;
    case 'security':
      return <SecurityScannerDemo />;
    case 'docx':
      return <DocxCraftDemo />;
  }
}

export function SkillsView({
  searchQuery,
  activeSubMenu,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
}) {
  const [funcCat, setFuncCat] = useState<SkillFuncCat>('all');
  const [showIndexAppendix, setShowIndexAppendix] = useState(false);

  const q = searchQuery.trim().toLowerCase();

  const filteredShowcases = TESTED_SKILL_SHOWCASES.filter((item) => {
    const catOk = funcCat === 'all' || item.category === funcCat;
    const searchOk =
      !q ||
      `${item.name} ${item.tagline} ${item.categoryLabel} ${item.testedScenario} ${item.measuredOutcome}`
        .toLowerCase()
        .includes(q);
    return catOk && searchOk;
  });

  const appendixSkills = useMemo(() => {
    return freellmData.skills
      .filter(
        (s) =>
          !q ||
          `${s.name} ${s.category} ${s.description} ${(s.compatibility || []).join(' ')}`
            .toLowerCase()
            .includes(q)
      )
      .slice(0, 18);
  }, [q]);

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'skills');

  const openSkillBrief = (skill: TestedSkillShowcase, index: number) => {
    onOpenCustomBrief({
      id: skill.id,
      code: String(index + 1).padStart(2, '0'),
      cat: `亲测 Skill · ${skill.categoryLabel}`,
      meta: `兼容：${skill.compatibility.join(' / ')}`,
      title: skill.name,
      summary: `${skill.tagline}。实测结论：${skill.measuredOutcome}`,
      cmd: skill.installCmd,
      points: [
        `实测场景：${skill.testedScenario}`,
        `量化效果：${skill.measuredOutcome}`,
        `避坑建议：${skill.pitfallTip}`,
        ...skill.briefPoints,
      ],
    });
  };

  return (
    <>
      {/* Featured Spotlight Hero: Highlight ONE Core Interactive Skill (Water Ripple Motion Skill) */}
      <section
        id="section-verified-skills"
        aria-label="本期主打亲测 Skill 动态演示"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left: Core Spotlight Editorial Pitch (5 cols) */}
        <article className="lg:col-span-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-light-secondary">
              <span>本期核心主打 · 亲测可玩</span>
              <span aria-hidden="true">·</span>
              <span>视觉动效美化</span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance">
              别再看干巴巴的 Skill 文字列表：点开水面，直接体验真实动效
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              我们不再无脑搬运几百个仓库名字。FreeLLM Skill 实验室只挑选真正有趣、有用的技能包，亲手安装实测并把效果直接搬进页面——右侧就是「水波纹交互美化 Skill」的实时物理渲染，现在就点击水面试试看。
            </p>

            <dl className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <dt className="font-label text-label-sm text-light-on-surface-variant">实测帧率</dt>
                <dd className="font-mono text-title-md text-light-primary tabular-nums mt-0.5">
                  60 FPS · 零依赖
                </dd>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <dt className="font-label text-label-sm text-light-on-surface-variant">适用场景</dt>
                <dd className="font-title text-title-sm text-light-on-surface mt-0.5">
                  Hero 首屏 / 作品展柜
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant">
            <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface truncate">
              npx skills add freellm/ui-ripple-shader-skill
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => openSkillBrief(TESTED_SKILL_SHOWCASES[0], 0)}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                阅读完整实测报告 →
              </button>
              <CopyButton
                text="npx skills add freellm/ui-ripple-shader-skill"
                label="复制安装命令"
                icon="content_copy"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              />
            </div>
          </div>
        </article>

        {/* Right: LIVE Interactive Water Ripple Canvas Showcase (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-2">
          <RippleEffectDemo />
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-label-sm text-light-on-surface-variant">
            <span>实景交互演示：点击任意水面位置或切换色系，即时验收水波纹 Skill 视觉质感</span>
            <span>当前聚焦：{activeSubMenu || 'verified-skills'}</span>
          </div>
        </div>
      </section>

      {/* Section 2: Functional Category Hands-On Skill Lab (Every Card Has Live Interactive Visual Demo!) */}
      <section
        id="section-mcp-radar"
        aria-label="按功能分类的亲测 Skill 动态展厅"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              亲测高能 Skill 动态展厅（按功能分类 · 图文动效合一）
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              每张卡片都内置可点击/可切换的真实运行效果、量化实测收益与踩坑提示，拒绝光秃秃的文字堆砌。
            </p>
          </div>
          <div role="tablist" aria-label="Skill 功能分类" className="flex flex-wrap items-center gap-1.5">
            {FUNC_TABS.map((tab) => {
              const active = funcCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFuncCat(tab.id)}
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

        {filteredShowcases.length === 0 ? (
          <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            未找到匹配「{searchQuery}」的亲测 Skill，请切换功能分类或清空搜索词。
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {filteredShowcases.map((skill, idx) => (
              <article
                key={skill.id}
                className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
              >
                <div className="flex flex-col gap-3.5">
                  {/* Live Interactive Visual Effect Stage */}
                  {renderLiveDemo(skill.demoKind)}

                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-label-sm text-light-on-surface-variant">
                    <span className="text-light-secondary font-semibold">{skill.categoryLabel}</span>
                    <span>{skill.compatibility.join(' · ')}</span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-lg text-light-on-surface">{skill.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {skill.tagline}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                      <span className="font-label text-label-sm text-light-primary">实测效果结论</span>
                      <p className="font-body text-body-sm text-light-on-surface mt-1">
                        {skill.measuredOutcome}
                      </p>
                    </div>
                    <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                      <span className="font-label text-label-sm text-light-secondary">亲测踩坑提示</span>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                        {skill.pitfallTip}
                      </p>
                    </div>
                  </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => openSkillBrief(skill, idx)}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    展开完整评测与 Prompt →
                  </button>
                  <CopyButton
                    text={skill.installCmd}
                    label="复制安装"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
                  />
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Google AdSense Placement */}
      <AdSenseSlot placement="feed" />

      {/* Section 3: MCP Quick Config + Optional Collapsible Extended Skill Index */}
      <section
        id="section-mcp-config"
        aria-label="MCP 客户端配置与备选技能索引"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              MCP 通用配置模板
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">JSON-RPC 2.0</span>
          </div>
          <pre className="p-3.5 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {MCP_CONFIG_JSON}
          </pre>
          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              适用于 Claude Code / Cursor / Cline
            </span>
            <CopyButton
              text={MCP_CONFIG_JSON}
              label="复制配置"
              copiedLabel="已复制"
              icon="content_copy"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                备选开源 Skill 速查索引（按需展开）
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                收起冗余长列表，仅当你需要按关键词查找冷门工具时再展开查阅。
              </p>
            </div>
            <button
              type="button"
              aria-expanded={showIndexAppendix}
              onClick={() => setShowIndexAppendix((v) => !v)}
              className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-md text-light-on-surface whitespace-nowrap"
            >
              {showIndexAppendix ? '收起索引表' : `展开速查 (${appendixSkills.length})`}
            </button>
          </div>

          {showIndexAppendix ? (
            <div className="divide-y divide-light-outline-variant max-h-80 overflow-y-auto">
              {appendixSkills.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-title text-title-sm text-light-on-surface truncate">
                      {s.name}
                    </div>
                    <div className="font-body text-label-md text-light-on-surface-variant truncate">
                      {s.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isSafeExternalUrl(s.githubUrl) && (
                      <a
                        href={s.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        GitHub ↗
                      </a>
                    )}
                    <CopyButton
                      text={s.cloneCommand}
                      label="复制"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              当前默认聚焦上方 6 款经过实测并带实时动态效果的核心 Skill；如需检索更多 GitHub 社区仓库，点击右上角「展开速查」即可。
            </p>
          )}
        </div>
      </section>

      {/* Channel-specific Own WeChat Link Pool */}
      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          title="我的公众号 · Skill 动效实测与拆解"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      <GeoSummaryBand page="skills" />
    </>
  );
}
