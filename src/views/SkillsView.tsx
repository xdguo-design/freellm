import React, { useEffect, useMemo, useRef, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem } from '../data/portalData';
import { SKILL_EVAL_DOCS, skillEvalDocToBrief } from '../data/skillDocs';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import {
  AuroraMeshDemo,
  BorderBeamSpotlightDemo,
  ConstellationDemo,
  ContextCompressionDemo,
  DocxCraftDemo,
  EditorialBeforeAfterDemo,
  GlassKineticDemo,
  HologramFoilDemo,
  KineticNumberTickerDemo,
  MagneticDockDemo,
  RippleEffectDemo,
  SecurityScannerDemo,
  TextScrambleDemo,
} from '../components/SkillLiveDemos';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { AiCodingPlayground } from '../components/AiCodingPlayground';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export type SkillFuncCat = 'all' | 'shader' | 'material' | 'motion' | 'ops';

const INITIAL_BATCH_SIZE = 6;

interface TestedSkillShowcase {
  id: string;
  category: Exclude<SkillFuncCat, 'all'>;
  categoryLabel: string;
  engineLabel: string;
  name: string;
  tagline: string;
  testedScenario: string;
  measuredOutcome: string;
  pitfallTip: string;
  installCmd: string;
  skillMdUrl?: string;
  compatibility: string[];
  demoKind:
    | 'glass'
    | 'hologram'
    | 'ticker'
    | 'aurora'
    | 'beam'
    | 'constellation'
    | 'dock'
    | 'scramble'
    | 'editorial'
    | 'context'
    | 'security'
    | 'docx';
  briefPoints: string[];
}

const WATER_RIPPLE_SHOWCASE: Omit<TestedSkillShowcase, 'demoKind'> = {
  id: 'skill-water-ripple',
  category: 'shader',
  categoryLabel: '物理与粒子画布',
  engineLabel: 'Canvas 2D · 60 FPS',
  name: 'UI Water Ripple & Caustic Motion Skill',
  tagline: '为着陆页、Hero 焦点与交互卡片注入 60fps 物理水波纹扩散与焦散光效',
  testedScenario: '在 React + Tailwind 门户首页与专题展馆卡片中实测交互点击水波纹与性能开销。',
  measuredOutcome: '纯 Canvas 2D 合成渲染，零外部 WebGL 依赖，点击即刻触发多层谐波扩散，移动端保持 60fps。',
  pitfallTip: '务必开启 prefers-reduced-motion 降级并限制同屏并发波纹数 <= 18，避免低端设备掉帧。',
  installCmd:
    'mkdir -p .claude/skills/ui-water-ripple && curl -fsSL https://freellm.top/skills/ui-water-ripple/SKILL.md -o .claude/skills/ui-water-ripple/SKILL.md',
  skillMdUrl: '/skills/ui-water-ripple/SKILL.md',
  compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
  briefPoints: [
    '核心原理：利用阻尼半径递增 + 三层谐波透明度衰减模拟真实水面张力扩散。',
    '为什么值得装：相比静态渐变背景，点击反馈让技术演示页与产品首屏一眼产生记忆点。',
    '实测提示词：要求 Agent 把波纹画布与业务文本解耦在 pointer-events-none 图层上，不阻塞按钮点击。',
  ],
};

const TESTED_SKILL_SHOWCASES: TestedSkillShowcase[] = [
  {
    id: 'skill-hologram-foil',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'GPU Transform',
    name: '3D Holographic Foil & Glint Card Skill',
    tagline: '指针追踪全息彩虹高光折射卡：支持极光全息与拉丝钛金双膜切换',
    testedScenario: '用于会员认证卡、限量评测推荐卡与主视觉展柜徽章的微交互折射体验测试。',
    measuredOutcome: '仅使用 GPU transform 倾角 + 径向光泽偏移，无模糊滤镜开销，60fps 流畅。',
    pitfallTip: '箔面透明度务必限制在 0.22–0.36，且单屏不超过 2 张全息卡片。',
    installCmd:
      'mkdir -p .claude/skills/hologram-foil-card && curl -fsSL https://freellm.top/skills/hologram-foil-card/SKILL.md -o .claude/skills/hologram-foil-card/SKILL.md',
    skillMdUrl: '/skills/hologram-foil-card/SKILL.md',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'hologram',
    briefPoints: [
      '区别于流体毛玻璃：不触发高成本 backdrop-filter 像素卷积，更适合轻薄本。',
      '规范内含极光全息与拉丝金属两套配色渐变公式，直接复用即可。',
    ],
  },
  {
    id: 'skill-magnetic-dock',
    category: 'motion',
    categoryLabel: '微交互与排版动效',
    engineLabel: 'Zero Reflow CSS',
    name: 'Magnetic Cosine Dock & Spring Bar Skill',
    tagline: '仿桌面 Dock 流体高斯磁吸缩放：滑过工具栏平滑放大并轻盈抬升基线',
    testedScenario: '用于开发者工具导航栏、快捷 Skill 切换器与多媒体控制坞微交互测试。',
    measuredOutcome: '纯 transform translateY + scale 合成，0ms 布局重排，触控焦点同步响应。',
    pitfallTip: '固定外框高度并设定 transform-origin: bottom center，禁止改邻近元素宽高。',
    installCmd:
      'mkdir -p .claude/skills/magnetic-cosine-dock && curl -fsSL https://freellm.top/skills/magnetic-cosine-dock/SKILL.md -o .claude/skills/magnetic-cosine-dock/SKILL.md',
    skillMdUrl: '/skills/magnetic-cosine-dock/SKILL.md',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'dock',
    briefPoints: [
      '灵感来源：参考 Motion Primitives / macOS Dock 流体交互，去掉笨重第三方 Physics 包。',
      '实测建议：放 5–7 个核心工具入口体验最佳，过多图标会让横向视野分散。',
    ],
  },
  {
    id: 'skill-constellation',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'O(N²) Canvas 2D',
    name: 'Magnetic Constellation Particle Graph Skill',
    tagline: '26 节点距离平方剪枝星图：鼠标靠近温和磁吸并动态计算连线权重',
    testedScenario: '在笔记本集显与桌面浏览器测试低开销节点网络与指针磁吸手感。',
    measuredOutcome: '26 节点实时连线单帧计算耗时 < 0.3ms，离屏自动休眠零后台功耗。',
    pitfallTip: '先用 dx*dx + dy*dy < R² 剪枝再按需开方，节点数严格锁死 <= 36。',
    installCmd:
      'mkdir -p .claude/skills/magnetic-constellation && curl -fsSL https://freellm.top/skills/magnetic-constellation/SKILL.md -o .claude/skills/magnetic-constellation/SKILL.md',
    skillMdUrl: '/skills/magnetic-constellation/SKILL.md',
    compatibility: ['Claude Code', 'Gemini CLI', 'OpenCode'],
    demoKind: 'constellation',
    briefPoints: [
      '核心原理：只有当两节点间距低于阈值才计算 sqrt 透明度，计算量立减 70%。',
      '实用建议：仅用于概念拓扑演示与 Hero 背景，不要放在数据表格背后。',
    ],
  },
  {
    id: 'skill-text-scramble',
    category: 'motion',
    categoryLabel: '微交互与排版动效',
    engineLabel: 'Monospace Lock',
    name: 'Decrypted Matrix Text Scramble Skill',
    tagline: 'React Bits 风格字符矩阵解码：等宽锁定零抖动，由左向右逐帧解密显现',
    testedScenario: '用于 Hero 副标题首屏亮相、技术参数切换与 AI 终端结果揭示过渡。',
    measuredOutcome: '等宽字符替换严防折行跳动，支持 prefers-reduced-motion 静止呈现。',
    pitfallTip: '仅用于短句标题或 KPI 标签（<= 45 字符），严禁给正文加乱码动画。',
    installCmd:
      'mkdir -p .claude/skills/decrypted-text-scramble && curl -fsSL https://freellm.top/skills/decrypted-text-scramble/SKILL.md -o .claude/skills/decrypted-text-scramble/SKILL.md',
    skillMdUrl: '/skills/decrypted-text-scramble/SKILL.md',
    compatibility: ['Claude Code', 'Gemini CLI', 'Cursor'],
    demoKind: 'scramble',
    briefPoints: [
      '为什么比淡入高级：等宽字距配合随机字符收束，高度契合代码与终端调性。',
      '性能红线：定时器卸载清理必须严谨，切勿在重渲染时泄漏 interval。',
    ],
  },
  {
    id: 'skill-kinetic-ticker',
    category: 'motion',
    categoryLabel: '微交互与排版动效',
    engineLabel: 'Tabular Numerals',
    name: 'Kinetic Tabular Number Ticker Skill',
    tagline: '等宽防抖动三次方缓动数字滚动：520ms 内丝滑跳变压缩率与网关 RTT',
    testedScenario: '在数据 KPI 横幅、Token 对比卡片与压测指标切换面板中验证滚动跟手性。',
    measuredOutcome: '搭配 font-mono tabular-nums，数字跳动时整行文字 0px 左右抖动。',
    pitfallTip: '缓动时长控制在 450–650ms，切勿做 3 秒慢线性滚动让读者干等。',
    installCmd:
      'mkdir -p .claude/skills/kinetic-number-ticker && curl -fsSL https://freellm.top/skills/kinetic-number-ticker/SKILL.md -o .claude/skills/kinetic-number-ticker/SKILL.md',
    skillMdUrl: '/skills/kinetic-number-ticker/SKILL.md',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'ticker',
    briefPoints: [
      '核心细节：必须使用 easeOutCubic 曲线（先快后稳），数字对比质感立升一档。',
      '无障碍红线：检测到 prefers-reduced-motion 立即跳过动画直出终值。',
    ],
  },
  {
    id: 'skill-glass-kinetic',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'Specular Parallax',
    name: 'Kinetic Specular Glass Surface Skill',
    tagline: '跟随鼠标轨迹实时折射高光与微幅 3D 视差的流体玻璃交互组件',
    testedScenario: '实测用于会员卡、核心模型主推卡与作品集展柜的微交互质感升级。',
    measuredOutcome: '仅驱动 GPU 合成属性 transform 与径向高光，交互延迟 < 16ms。',
    pitfallTip: '每屏仅用于 1 个主焦点容器，并保证文字对比度 >= 4.5:1。',
    installCmd:
      'mkdir -p .claude/skills/glass-kinetic-surface && curl -fsSL https://freellm.top/skills/glass-kinetic-surface/SKILL.md -o .claude/skills/glass-kinetic-surface/SKILL.md',
    skillMdUrl: '/skills/glass-kinetic-surface/SKILL.md',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'glass',
    briefPoints: [
      '核心效果：动态计算局部百分比坐标，同步驱动微幅 X/Y 倾角与径向高光。',
      '适用边界：暗色画布或摄影背景之上质感最佳；白底密集表格不建议使用。',
    ],
  },
  {
    id: 'skill-aurora-mesh',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: '3-Anchor Mesh',
    name: 'Aurora Mesh Stage Gradient Skill',
    tagline: '3 锚点低频漂移极光舞台：严守 WCAG AA ≥ 4.5:1 对比度的柔光底色方案',
    testedScenario: '用于模型发布会卡片与暗色交互 Hero 底层舞台氛围渲染。',
    measuredOutcome: '零全屏高斯模糊卡顿，离屏自动休眠，兼容无障碍静态降级。',
    pitfallTip: '严禁超过 4 个高频漂移色块，确保浅色前景文字始终清晰锐利。',
    installCmd:
      'mkdir -p .claude/skills/aurora-mesh-stage && curl -fsSL https://freellm.top/skills/aurora-mesh-stage/SKILL.md -o .claude/skills/aurora-mesh-stage/SKILL.md',
    skillMdUrl: '/skills/aurora-mesh-stage/SKILL.md',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'aurora',
    briefPoints: [
      '核心收益：比硬写大面积 box-shadow 更轻量，且无障碍对比度稳定达标。',
      '适用边界：配合深海青瓷或靛蓝暗底舞台，白字卡片可读性最佳。',
    ],
  },
  {
    id: 'skill-border-beam',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'Cursor Spotlight',
    name: 'Magic UI Border Beam & Cursor Spotlight Grid',
    tagline: '指针移动局部点亮精密坐标网格 + 单焦点边框高光巡航特效',
    testedScenario: '用于产品特性焦点框与对比卡交互跟手反馈测试。',
    measuredOutcome: '移出容器自动休眠归位，鼠标跟手坐标仅触发背景层径向重绘。',
    pitfallTip: '同屏仅允许 1–2 个主卡开启边框流光，全屏套用会产生视觉噪声。',
    installCmd:
      'mkdir -p .claude/skills/border-beam-spotlight && curl -fsSL https://freellm.top/skills/border-beam-spotlight/SKILL.md -o .claude/skills/border-beam-spotlight/SKILL.md',
    skillMdUrl: '/skills/border-beam-spotlight/SKILL.md',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'beam',
    briefPoints: [
      '解决痛点：把“网页平铺格子”变成有精密仪器感的指针聚光舞台。',
      '性能要点：绝不动画化 border-width / margin 等引发 Reflow 的布局属性。',
    ],
  },
  {
    id: 'skill-editorial-craft',
    category: 'motion',
    categoryLabel: '微交互与排版动效',
    engineLabel: 'Typography Rules',
    name: 'Editorial Anti-Slop Typography Skill',
    tagline: '一键去除「紫色渐变 + 胶囊三明治」AI 味，自动重构为杂志级排版层级',
    testedScenario: '把一段典型的 AI 生成 SaaS 卡片交给加载该 Skill 的编码代理做视觉大改。',
    measuredOutcome: '清除冗余装饰胶囊与伪代码前缀，信息扫视密度均衡，可读性显升。',
    pitfallTip: '把字体层级、留白比例与反模式清单分三段写入 SKILL.md 命中率最高。',
    installCmd:
      'mkdir -p .claude/skills/editorial-anti-slop && curl -fsSL https://freellm.top/skills/editorial-anti-slop/SKILL.md -o .claude/skills/editorial-anti-slop/SKILL.md',
    skillMdUrl: '/skills/editorial-anti-slop/SKILL.md',
    compatibility: ['Claude Code', 'Gemini CLI', 'Cline'],
    demoKind: 'editorial',
    briefPoints: [
      '解决痛点：大模型默认爱画圆角彩条和无意义圆点，本规则从源头封杀。',
      '实测建议：搭配「美化前 / 美化后」对照验真，确保字体与留白落地。',
    ],
  },
  {
    id: 'skill-context-mode',
    category: 'ops',
    categoryLabel: 'Agent 提效与安全',
    engineLabel: 'Token Distill',
    name: 'mksglu/context-mode 上下文压缩插件',
    tagline: '将动辄 10 万 Token 的测试日志与网页 DOM 蒸馏为 1.8K 高密度摘要',
    testedScenario: '在大型 TypeScript 仓库跑完整单测与 Playwright 调试日志时接入实测。',
    measuredOutcome: 'Token 体积从 128,400 降至 1,780（节省 98.6%），免费额度翻倍耐用。',
    pitfallTip: '保留关键行号与报错栈顶 5 行，切勿把错误文件名一起折叠掉。',
    installCmd: 'claude plugin install mksglu/context-mode',
    compatibility: ['Claude Code', 'OpenCode', 'Codex'],
    demoKind: 'context',
    briefPoints: [
      '真实收益：防止冗余日志冲散模型注意力，显著减少「越修越乱」。',
      '配合免费模型：挂载 Gemini / DeepSeek 免费层时可大幅降低触发 TPM 限流概率。',
    ],
  },
  {
    id: 'skill-security-audit',
    category: 'ops',
    categoryLabel: 'Agent 提效与安全',
    engineLabel: 'SAST Guardrail',
    name: 'Cloudflare Security Audit Guardrail Skill',
    tagline: '在提交 PR 前自动扫描密钥泄露、SQL 拼接与不安全链接并给出修复 Diff',
    testedScenario: '对含表单提交、外部链接渲染与数据库查询的全栈项目做发布前体检。',
    measuredOutcome: '10 秒内定位硬编码凭证与 XSS 风险点，并自动产出参数化修复方案。',
    pitfallTip: '将该 Skill 绑定到发布前必检清单，搭配本地 lint 形成双保险。',
    installCmd: 'npx skills add cloudflare/security-audit-skill',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'security',
    briefPoints: [
      '重点覆盖：API Key 泄露、未校验外部 URL 协议、越权读写与危险 HTML 注入。',
      '实测体会：比纯人工肉眼 Review 更稳定，尤其适合个人独立开发者自查。',
    ],
  },
  {
    id: 'skill-docx-craft',
    category: 'ops',
    categoryLabel: 'Agent 提效与安全',
    engineLabel: 'Doc Pipeline',
    name: 'Anthropic DOCX / Executive Report Craft Skill',
    tagline: '把零散会议纪要与评测数据一键排版成高质感 Word / 汇报文档',
    testedScenario: '输入 Q4 免费模型评测草稿与零散数字，测试生成管理层汇报文档。',
    measuredOutcome: '自动构建 KPI 摘要卡、对比表格与目录层级，省去 45 分钟手工排版。',
    pitfallTip: '提前固定字体族、纸张边距与数字对齐规则，避免中英混排错位。',
    installCmd: 'npx skills add anthropics/skills --skill docx',
    compatibility: ['Claude Code', 'Codex', 'OpenCode'],
    demoKind: 'docx',
    briefPoints: [
      '适用人群：技术负责人写架构评审、周报与模型选型汇报时的效率倍增器。',
      '进阶玩法：与本页免费模型基准 CSV 导出联动，自动生成月度评测报告。',
    ],
  },
];

const FUNC_TABS: Array<{ id: SkillFuncCat; label: string; desc: string }> = [
  { id: 'all', label: `全部样式精选 (${TESTED_SKILL_SHOWCASES.length})`, desc: '首屏按需加载 6 款，减轻浏览器渲染负担' },
  { id: 'shader', label: '物理与粒子画布', desc: 'Canvas 2D / 物理扩散 / 拓扑星图' },
  { id: 'material', label: '光影材质与玻璃', desc: '3D 全息箔 / 流体折射 / 极光 / 聚光网格' },
  { id: 'motion', label: '微交互与排版动效', desc: '高斯磁吸 Dock / 矩阵解码 / 滚动数字 / 抗 AI 味' },
  { id: 'ops', label: 'Agent 提效与安全', desc: 'Token 压缩 / 安全审计 / 文档自动化' },
];

const CLIENT_FILTERS = ['全部客户端', 'Claude Code', 'Cursor', 'Gemini CLI'] as const;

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

function CopySkillMdButton({ skillMdUrl }: { skillMdUrl: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleCopySkill = async () => {
    try {
      const res = await fetch(skillMdUrl);
      if (!res.ok) throw new Error('fetch failed');
      const md = await res.text();
      await navigator.clipboard.writeText(md);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopySkill}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-secondary/35 text-light-secondary hover:bg-light-secondary/10 font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
    >
      {status === 'copied'
        ? '已复制源码'
        : status === 'error'
          ? '请点源码链接'
          : '复制 SKILL.md'}
    </button>
  );
}

/**
 * Viewport-aware lazy demo stage:
 * - Immediately renders first 2 cards so above-the-fold exhibits have zero pop-in.
 * - Defers heavy off-screen canvas/DOM hydration until card scrolls near viewport.
 */
function ViewportLazyStage({
  eager,
  label,
  children,
}: {
  eager: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [hydrated, setHydrated] = useState(eager);

  useEffect(() => {
    if (hydrated) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHydrated(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHydrated(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hydrated]);

  return (
    <div ref={hostRef} className="w-full h-52 bg-[#0B111A] border-b border-light-outline-variant/80 overflow-hidden">
      {hydrated ? (
        children
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-[#0B111A]">
          <span className="font-mono text-[11px] text-dark-secondary">LAZY STAGE · STANDBY</span>
          <span className="font-body text-label-md text-dark-on-surface-variant">{label}</span>
          <button
            type="button"
            onClick={() => setHydrated(true)}
            className="mt-1 px-3 py-1 rounded border border-white/20 text-white font-label text-label-sm hover:bg-white/10"
          >
            立即唤醒动效画布
          </button>
        </div>
      )}
    </div>
  );
}

function renderLiveDemo(kind: TestedSkillShowcase['demoKind']) {
  switch (kind) {
    case 'dock':
      return <MagneticDockDemo />;
    case 'scramble':
      return <TextScrambleDemo />;
    case 'hologram':
      return <HologramFoilDemo />;
    case 'ticker':
      return <KineticNumberTickerDemo />;
    case 'glass':
      return <GlassKineticDemo />;
    case 'aurora':
      return <AuroraMeshDemo />;
    case 'beam':
      return <BorderBeamSpotlightDemo />;
    case 'constellation':
      return <ConstellationDemo />;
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
  const [clientFilter, setClientFilter] = useState<(typeof CLIENT_FILTERS)[number]>('全部客户端');
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_BATCH_SIZE);
  const [showIndexAppendix, setShowIndexAppendix] = useState(false);

  const q = searchQuery.trim().toLowerCase();

  const categoryCounts = useMemo(() => {
    const counts: Record<SkillFuncCat, number> = {
      all: TESTED_SKILL_SHOWCASES.length,
      shader: 0,
      material: 0,
      motion: 0,
      ops: 0,
    };
    for (const s of TESTED_SKILL_SHOWCASES) {
      counts[s.category] += 1;
    }
    return counts;
  }, []);

  const filteredShowcases = useMemo(() => {
    return TESTED_SKILL_SHOWCASES.filter((item) => {
      const catOk = funcCat === 'all' || item.category === funcCat;
      const clientOk =
        clientFilter === '全部客户端' ||
        item.compatibility.some((c) => c.toLowerCase() === clientFilter.toLowerCase());
      const searchOk =
        !q ||
        `${item.name} ${item.tagline} ${item.categoryLabel} ${item.engineLabel} ${item.testedScenario} ${item.measuredOutcome}`
          .toLowerCase()
          .includes(q);
      return catOk && clientOk && searchOk;
    });
  }, [funcCat, clientFilter, q]);

  // Progressive batch cap ONLY in un-narrowed `'all'` view to keep initial CPU & DOM light as the catalog scales
  const shouldPaginate = funcCat === 'all' && !q && clientFilter === '全部客户端';
  const visibleShowcases = shouldPaginate
    ? filteredShowcases.slice(0, visibleLimit)
    : filteredShowcases;
  const remainingCount = shouldPaginate
    ? Math.max(0, filteredShowcases.length - visibleShowcases.length)
    : 0;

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

  const openSkillBrief = (skill: Omit<TestedSkillShowcase, 'demoKind'>, index: number) => {
    onOpenCustomBrief({
      id: skill.id,
      code: String(index + 1).padStart(2, '0'),
      cat: `亲测 Skill · ${skill.categoryLabel}`,
      meta: `${skill.engineLabel} · 兼容 ${skill.compatibility.join(' / ')}`,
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

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Architectural Studio Sub-Bar: Quick Jump Anchors & Live Scale Telemetry */}
      <nav
        aria-label="Skill 实验室模块快速索引"
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/80"
      >
        <div className="flex flex-wrap items-center gap-1.5 text-label-md">
          <button
            type="button"
            onClick={() => scrollToSection('section-verified-skills')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-on-surface font-label whitespace-nowrap"
          >
            01. 焦点实验台
          </button>
          <span aria-hidden="true" className="text-light-outline-variant">/</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-mcp-radar')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-primary font-label whitespace-nowrap"
          >
            02. 样式分类展厅 ({TESTED_SKILL_SHOWCASES.length})
          </button>
          <span aria-hidden="true" className="text-light-outline-variant">/</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-vibe-playground')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-on-surface font-label whitespace-nowrap"
          >
            03. 8 关 AI 编程沙盒
          </button>
          <span aria-hidden="true" className="text-light-outline-variant">/</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-mcp-config')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-on-surface font-label whitespace-nowrap"
          >
            04. MCP 与扩展索引
          </button>
        </div>
        <div className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
          13 款可交互特效 · 10 份自研 SKILL.md · 离屏自动休眠
        </div>
      </nav>

      {/* Featured Spotlight Hero: Lab Monograph Split */}
      <section
        id="section-verified-skills"
        aria-label="本期主打亲测 Skill 动态演示"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left: Core Spotlight Editorial Monograph (5 cols) */}
        <article className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant">
              <span className="text-light-secondary font-semibold">01 · 本期主打焦点实验</span>
              <span>物理与粒子画布</span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance leading-snug">
              别再看干巴巴的列表：点开水面，直接验收真实动效与源码规范
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              FreeLLM 视觉工坊按「物理画布 / 光影玻璃 / 交互排版 / 提效安全」分类组织，按需唤醒画布并自动休眠离屏帧循环，支持一键复制标准 SKILL.md 带走复用。
            </p>

            {/* Clean Architectural 3-Column Hairline Spec Strip (Zero Nested Boxes) */}
            <dl className="grid grid-cols-3 gap-3 pt-3.5 mt-1 border-t border-light-outline-variant/75">
              <div>
                <dt className="font-label text-[11px] text-light-on-surface-variant">实测帧率</dt>
                <dd className="font-mono text-title-sm text-light-primary tabular-nums mt-0.5">
                  60 FPS
                </dd>
              </div>
              <div className="border-l border-light-outline-variant/70 pl-3">
                <dt className="font-label text-[11px] text-light-on-surface-variant">外部依赖</dt>
                <dd className="font-mono text-title-sm text-light-on-surface tabular-nums mt-0.5">
                  0 KB
                </dd>
              </div>
              <div className="border-l border-light-outline-variant/70 pl-3">
                <dt className="font-label text-[11px] text-light-on-surface-variant">开源规范</dt>
                <dd className="font-mono text-title-sm text-light-secondary tabular-nums mt-0.5">
                  10 SKILL.md
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant/75">
            <div className="px-3 py-2 rounded bg-[#0E141D] text-dark-primary font-mono text-[11px] truncate">
              $ {WATER_RIPPLE_SHOWCASE.installCmd}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-label-md">
                <button
                  type="button"
                  onClick={() => openSkillBrief(WATER_RIPPLE_SHOWCASE, 0)}
                  className="font-label text-light-primary hover:underline whitespace-nowrap"
                >
                  实测拆解 →
                </button>
                <span aria-hidden="true" className="text-light-outline-variant">·</span>
                {WATER_RIPPLE_SHOWCASE.skillMdUrl && (
                  <a
                    href={WATER_RIPPLE_SHOWCASE.skillMdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                  >
                    SKILL.md ↗
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                {WATER_RIPPLE_SHOWCASE.skillMdUrl && (
                  <CopySkillMdButton skillMdUrl={WATER_RIPPLE_SHOWCASE.skillMdUrl} />
                )}
                <CopyButton
                  text={WATER_RIPPLE_SHOWCASE.installCmd}
                  label="复制安装命令"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-sm whitespace-nowrap shrink-0"
                />
              </div>
            </div>
          </div>
        </article>

        {/* Right: Full-Height LIVE Interactive Water Ripple Studio (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <RippleEffectDemo fillHeight />
        </div>
      </section>

      {/* Section 2: Categorized & Progressive-Loaded Visual Style Directory */}
      <section
        id="section-mcp-radar"
        aria-label="按学科分类的亲测 Skill 动态展厅"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <header className="flex flex-col gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-light-secondary">
                STYLE DIRECTORY · 按分类切片与视口懒加载
              </div>
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface mt-0.5">
                亲测动效与 Skill 样式分类展厅
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                按「物理画布 / 光影玻璃 / 交互排版 / 提效安全」分层浏览；默认每次仅挂载 6 张展卡并自动暂停离屏帧渲染，扩展至数十种样式依然轻快。
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-label-sm">
              {CLIENT_FILTERS.map((client) => {
                const active = clientFilter === client;
                return (
                  <button
                    key={client}
                    type="button"
                    onClick={() => setClientFilter(client)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-light-on-surface text-light-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {client}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Skill 视觉与工程分类"
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant/70"
          >
            {FUNC_TABS.map((tab) => {
              const active = funcCat === tab.id;
              const count = categoryCounts[tab.id];
              const labelText = tab.id === 'all' ? tab.label : `${tab.label} (${count})`;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFuncCat(tab.id);
                    if (tab.id === 'all') setVisibleLimit(INITIAL_BATCH_SIZE);
                  }}
                  title={tab.desc}
                  className={`px-3.5 py-1.5 rounded-md font-label text-label-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm border border-light-outline-variant/60'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {labelText}
                </button>
              );
            })}
          </div>
        </header>

        {visibleShowcases.length === 0 ? (
          <div className="p-8 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-2">
            <p className="font-body text-body-md text-light-on-surface-variant">
              当前分类或客户端筛选下暂无匹配「{searchQuery || clientFilter}」的 Skill。
            </p>
            <button
              type="button"
              onClick={() => {
                setFuncCat('all');
                setClientFilter('全部客户端');
              }}
              className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              重置查看全部样式
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {visibleShowcases.map((skill, idx) => (
                <article
                  key={skill.id}
                  className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
                >
                  <div>
                    {/* Flush Edge-to-Edge Studio Viewport */}
                    <ViewportLazyStage eager={idx < 4} label={skill.name}>
                      {renderLiveDemo(skill.demoKind)}
                    </ViewportLazyStage>

                    <div className="p-5 flex flex-col gap-3.5">
                      {/* Clean Unboxed Metadata Line */}
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-light-on-surface-variant">
                        <span className="text-light-secondary font-semibold">
                          {String(idx + 1).padStart(2, '0')} · {skill.categoryLabel}
                        </span>
                        <span>{skill.compatibility.join(' · ')}</span>
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-title text-title-lg text-light-on-surface leading-snug">
                            {skill.name}
                          </h3>
                          <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                            {skill.engineLabel}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                          {skill.tagline}
                        </p>
                      </div>

                      {/* Architectural Hairline 2-Column Spec Strip (Zero Nested Boxes) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3.5 border-t border-light-outline-variant/70">
                        <div>
                          <div className="font-label text-[11px] text-light-primary">实测结论</div>
                          <p className="font-body text-body-sm text-light-on-surface mt-1 leading-relaxed">
                            {skill.measuredOutcome}
                          </p>
                        </div>
                        <div className="sm:border-l sm:border-light-outline-variant/70 sm:pl-4">
                          <div className="font-label text-[11px] text-light-secondary">工程红线</div>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-1 leading-relaxed">
                            {skill.pitfallTip}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <footer className="px-5 py-3 bg-light-surface-container-low/50 border-t border-light-outline-variant/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openSkillBrief(skill, idx)}
                        className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                      >
                        详情与 Prompt →
                      </button>
                      {skill.skillMdUrl && (
                        <>
                          <span aria-hidden="true" className="text-light-outline-variant">·</span>
                          <a
                            href={skill.skillMdUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                          >
                            SKILL.md ↗
                          </a>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {skill.skillMdUrl && <CopySkillMdButton skillMdUrl={skill.skillMdUrl} />}
                      <CopyButton
                        text={skill.installCmd}
                        label="复制安装"
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary font-label text-label-sm whitespace-nowrap shrink-0"
                      />
                    </div>
                  </footer>
                </article>
              ))}
            </div>

            {/* Progressive Batch Load Control to Keep Page Light as Styles Scale */}
            {shouldPaginate && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-light-surface-container-low/70 border border-light-outline-variant/75">
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  当前已加载 {visibleShowcases.length} / {filteredShowcases.length} 款样式展卡（{activeSubMenu || 'verified-skills'}）
                </span>
                {remainingCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 6)}
                    className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-md whitespace-nowrap"
                  >
                    按需加载剩余 {remainingCount} 款样式 →
                  </button>
                ) : (
                  filteredShowcases.length > INITIAL_BATCH_SIZE && (
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(INITIAL_BATCH_SIZE)}
                      className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
                    >
                      收起至首屏精选 {INITIAL_BATCH_SIZE} 款
                    </button>
                  )
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* Playable 8-Level Zero-Login AI Coding Self-Study Playground */}
      <AiCodingPlayground />

      {/* Google AdSense Placement */}
      <AdSenseSlot placement="feed" />

      {/* Section 3: MCP Quick Config + Optional Collapsible Extended Skill Index */}
      <section
        id="section-mcp-config"
        aria-label="MCP 客户端配置与备选技能索引"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-light-outline-variant/75 pb-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              MCP 通用配置模板
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">JSON-RPC 2.0</span>
          </div>
          <pre className="p-3.5 rounded bg-[#0B111A] text-dark-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {MCP_CONFIG_JSON}
          </pre>
          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/75">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              适用于 Claude Code / Cursor / Cline
            </span>
            <CopyButton
              text={MCP_CONFIG_JSON}
              label="复制配置"
              copiedLabel="已复制"
              icon="content_copy"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
            />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/75 pb-2.5">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                备选开源 Skill 速查索引（按需展开）
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                收起长列表避免首屏渲染负担，仅当你需要按关键词查找冷门工具时再展开查阅。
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
                        className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                      >
                        GitHub ↗
                      </a>
                    )}
                    <CopyButton
                      text={s.cloneCommand}
                      label="复制"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm whitespace-nowrap"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              当前默认聚焦上方 {TESTED_SKILL_SHOWCASES.length + 1} 款互不重复、带实时交互动效的核心 Skill（所有自研动效均已生成标准{' '}
              <a
                href="/skills/README.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-primary hover:underline font-mono"
              >
                skills/*/SKILL.md
              </a>{' '}
              可直接复制带走）；如需检索更多 GitHub 社区仓库，点击右上角「展开速查」即可。
            </p>
          )}
        </div>
      </section>

      {/* Section 4: Skill Deep Evaluation & Animated GIF Articles */}
      <section aria-label="Skill 动效与提效实测长文" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-light-outline-variant pb-2">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              Skill 深度动效实测长文与 GIF 图解 ({SKILL_EVAL_DOCS.length} 篇)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              配套公众号动图 + 原生 SMIL 架构图推送稿件，拆解每款特效的性能红线与可复用 SKILL.md 写法。
            </p>
          </div>
          <span className="font-mono text-label-sm text-light-secondary">
            GIF + SMIL SVG · 2026-12 实测
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {SKILL_EVAL_DOCS.map((doc) => {
            const matchedWeChatUrl = findPublishedWeChatUrlForTitle(doc.title, wechatLinks);
            const openDocBrief = () => {
              const brief = skillEvalDocToBrief(doc);
              onOpenCustomBrief(matchedWeChatUrl ? { ...brief, url: matchedWeChatUrl } : brief);
            };
            return (
              <article
                key={doc.id}
                className="h-full flex flex-col justify-between gap-3.5 p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant">
                    <span className="text-light-primary font-semibold">{doc.code}</span>
                    <span className="tabular-nums">{doc.date}</span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                    {doc.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    {doc.summary}
                  </p>
                  <div className="font-mono text-label-sm text-light-secondary truncate">
                    {doc.tags.map((t) => `#${t}`).join(' ')}
                  </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant/75">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={openDocBrief}
                      className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                    >
                      阅读全文要点 →
                    </button>
                    {matchedWeChatUrl && (
                      <a
                        href={matchedWeChatUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                      >
                        公众号原文 ↗
                      </a>
                    )}
                  </div>
                  <CopyButton
                    text={doc.cmd}
                    label="复制命令"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm whitespace-nowrap"
                  />
                </footer>
              </article>
            );
          })}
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
