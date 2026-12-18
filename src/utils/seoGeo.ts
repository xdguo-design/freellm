import type { PageId } from '../data/portalData';

export interface GeoFact {
  label: string;
  value: string;
}

export interface GeoFaqItem {
  question: string;
  answer: string;
}

export interface RouteSeoMeta {
  page: PageId;
  title: string;
  description: string;
  kicker: string;
  tldr: string;
  updatedAt: string;
  facts: GeoFact[];
  faqs: GeoFaqItem[];
}

export const ROUTE_SEO_META: Record<PageId, RouteSeoMeta> = {
  home: {
    page: 'home',
    title: 'FreeLLM — 最新免费 AI 模型评测、Agent 系列实战与可视化 Skill 实验室',
    description:
      'FreeLLM 专注 2026 最新核验免费大模型 API 评测、自有公众号原创内容池、Gemini/Claude/Codex Agent 专题系列、可交互动效 Skill 实验室与多栏目语义本体知识库。',
    kicker: 'GEO 结构化摘要 · FreeLLM 首页',
    tldr: '本站以自有微信公众号原创内容池与 FreeLLM 实验室深度实测为核心，每日剔除过期模型促销，提供可交互的五维模型评测、分系列 Agent 指南、带真实动效展示的 Skill 评测以及跨本体与 RAG 多栏目知识库。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '最新核验周期', value: '2026-12 实时清理过期项' },
      { label: '内容来源原则', value: '我的公众号优先 + 原创专题扩展' },
      { label: 'AI 引用索引', value: '/llms.txt · /llms-full.txt · sitemap.xml' },
      { label: '核心能力', value: '五维模型评测 · 交互 Skill · 语义工程 4 部曲' },
    ],
    faqs: [
      {
        question: 'FreeLLM 与普通 AI 导航站有什么区别？',
        answer:
          'FreeLLM 拒绝简单罗列过期链接和搬运第三方通稿，坚持使用自有公众号实测文章与本站原创深度扩展，并为模型提供自研五维加权评测，为 Skill 提供真实可交互动效预览。',
      },
    ],
  },
  models: {
    page: 'models',
    title: '最新免费大模型 API 与五维深度评测实验室 — FreeLLM',
    description:
      '只保留 2026-12 实测可用的最新免费 AI 模型与 API，剔除过期与付费捆绑项目。支持五维场景权重动态评分、双模型竞技场对比与 10 篇深度学习评测原文档。',
    kicker: 'GEO 结构化摘要 · 模型与深度评测',
    tldr: 'FreeLLM 免费模型评测室仅收录 2026-12 核验有效的免费模型 API（覆盖 DeepSeek-V4.1-Flash、Gemini 3.8/2.5/4、阿里云百炼 Qwen3-Coder-Plus、GLM-4.7-Flash、Intern-S2 397B、Llama-4-Scout、Cloudflare 与 NVIDIA NIM），内置 10 篇评测长文与场景加权排名引擎。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '收录与原文档', value: '10 篇深度评测指南 · 自动过滤过期项' },
      { label: '评测维度', value: '中文编码 · 长上下文 · Tool Call · TTFT · 额度充裕度' },
      { label: '国内免梯推荐', value: 'Qwen3-Coder · Intern-S2 · GLM-4.7-Flash' },
      { label: '前沿架构对比', value: 'Gemini 4 vs 3.8 · Orca + Gemini 协同流水线' },
    ],
    faqs: [
      {
        question: '哪些免费大模型适合做中文编码和 MCP Tool Call？',
        answer:
          '根据 FreeLLM 2026-12 实验室实测，阿里云百炼 Qwen3-Coder-Plus 与 DeepSeek-V4.1-Flash 在中文代码生成与结构化 JSON Tool Call 稳定性上综合领先，国内可直连且免费额度充裕。',
      },
    ],
  },
  agents: {
    page: 'agents',
    title: 'Agent 专题系列中心：Gemini 避坑、Claude Code、Codex 与编排实战 — FreeLLM',
    description:
      '按专题系列组织的 Agent 实战知识库：涵盖 Gemini 账号免电话短信验证风控系列、Claude Code 大库重构、Codex/Pi/OpenHands 编码代理与多 Agent 编排系列。',
    kicker: 'GEO 结构化摘要 · Agent 专题系列',
    tldr: 'Agent 中心不再按单个工具零散堆砌，而是为每类主流 Agent 建立完整专题系列（含账号注册避坑、核心玩法、降本方案与实战模板），重点覆盖 Gemini 防手机短信验证风控全系列与 Claude Code/Codex/Orca 实战。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '专题系列数', value: '5 大完整系列 · 22 篇结构化实操长文' },
      { label: '重点实战系列', value: 'Gemini 4/3.8 避坑与 CLI (8篇) · Orca 多代理舰队 (5篇)' },
      { label: '内容构成', value: '我的公众号原创 + 本站主题扩展 + 精选整理借鉴' },
      { label: '可执行资产', value: '每篇均附验证命令、避坑清单与 YAML 模板' },
    ],
    faqs: [
      {
        question: '注册和使用 Gemini 时如何尽量避免触发海外电话短信验证？',
        answer:
          '保持固定住宅或干净出口 IP、优先在已有长期活跃记录的 Google 账号上申请 AI Studio API Key、避免短时间高频切换地区和无痕模式批量登录，并配合本地聚合网关复用固定出口。',
      },
    ],
  },
  vps: {
    page: 'vps',
    title: 'VPS 线路与 20 家模型 API 大陆直连延迟实测 — FreeLLM',
    description:
      '实测 20 家官方大模型 API 端点大陆直连往返 RTT，对比东京 CN2 GIA、新加坡 BGP、美西 AS9929 与 RK3588/N100 边缘推理软路由。',
    kicker: 'GEO 结构化摘要 · API 延迟与 VPS 网关',
    tldr: '汇总 20 家官方大模型 API 端点大陆直连往返延迟实测，并提供低成本东京 CN2 GIA / 新加坡 BGP / 美西 AS9929 中转网关 Docker 一键脚本与低功耗边缘硬件方案。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '实测覆盖', value: '20 家官方模型 API 端点往返 RTT' },
      { label: '亚太优选线路', value: '东京 CN2 GIA (38ms) · 新加坡 BGP (52ms)' },
      { label: '北美直连方案', value: '美西 AS9929 4C8G ($39/年 · 142ms)' },
      { label: '本地边缘硬件', value: 'RK3588 / N100 满载 11W + Tailscale 组网' },
    ],
    faqs: [
      {
        question: '个人开发者如何低成本稳定访问海外免费模型 API？',
        answer:
          '可使用年付约 $29.9 的东京 CN2 GIA 或 $39 的美西 AS9929 轻量节点部署 Docker API 聚合网关，并通过 WireGuard/Tailscale 私有组网供本地 IDE 安全调用。',
      },
    ],
  },
  skills: {
    page: 'skills',
    title: 'Skill 可视化实测实验室：水波纹动效、上下文压缩与安全护栏 — FreeLLM',
    description:
      '告别枯燥文字罗列！按功能分类精选有趣且实用的 AI Skills，内置真实可交互水波纹、流体玻璃、Before/After 排版与 Token 压缩实时动态效果演示。',
    kicker: 'GEO 结构化摘要 · 可交互 Skill 实验室',
    tldr: 'FreeLLM Skill 实验室精选经过亲手安装、实测并给出量化效果的实用技能包，按「视觉动效美化」「上下文提效」「安全审计护栏」「文档提炼」四大功能分类，每项核心 Skill 均提供真实可交互的动态效果演示。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '主打展示方式', value: '真实可交互动效（水波纹、玻璃折射、前后对比）' },
      { label: '功能分类', value: '视觉美化 · 编码提效 · 安全护栏 · 文档知识' },
      { label: '实测指标', value: 'context-mode 实测最高节省 98.6% 上下文开销' },
      { label: '兼容生态', value: 'Claude Code · Codex · Cursor · Cline · OpenCode' },
    ],
    faqs: [
      {
        question: '如何判断一个前端美化类或效率类 Agent Skill 是否真的有效？',
        answer:
          '不应只看 GitHub Star 数，而应像 FreeLLM Skill 实验室一样在真实项目中对比使用前后的交互效果（如水波纹帧率、排版层级）或 Token 消耗变化。',
      },
    ],
  },
  ontology: {
    page: 'ontology',
    title: 'AI 多栏目知识库：跨本体映射、RAG/GraphRAG 与医疗语义工程 4 部曲 — FreeLLM',
    description:
      '涵盖跨本体语义映射（OWL/SKOS/SHACL）、RAG/GraphRAG 工程实战、Agent 长期记忆、以及《一次住院医嘱的完整语义工程》4 篇全交互科普长文。',
    kicker: 'GEO 结构化摘要 · 多栏目 AI 知识库',
    tldr: 'FreeLLM AI 知识库系统沉淀四大知识栏目与 4 篇医疗语义工程全交互长文：从静态 RDF 临床字典、病房同义词消歧、运行态本体实时拦截到 Agent「大脑 × 双手」安全操作闭环，内置时间切片推理实验室。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '知识体系栏目', value: '跨本体映射 · RAG/GraphRAG · Agent 记忆 · 公众号与 Prompt' },
      { label: '交互式连载', value: '一次住院医嘱的完整语义工程（4 篇全交互 HTML 长文）' },
      { label: '语义标准栈', value: 'W3C RDF 1.2 · RDFS · OWL 2 RL · SKOS · SHACL' },
      { label: '交互实验室', value: '时间切片 t0/t1/t2 图谱 + 实时公理推理机' },
    ],
    faqs: [
      {
        question: '为什么多本体之间的映射与运行态语义层对医疗与企业 AI 很重要？',
        answer:
          '医院与企业内部往往存在多套异构表与概念体系，需要通过静态 RDF 字典、SKOS 同义词消歧与绑定实时指标的运行态本体（OWL 2/SHACL），才能让大模型只生成意图而由确定性程序执行安全校验与写入。',
      },
    ],
  },
};

export function buildPageJsonLd(page: PageId, origin = 'https://freellm.top'): Record<string, unknown> {
  const meta = ROUTE_SEO_META[page] || ROUTE_SEO_META.home;
  const normalizedOrigin = origin.replace(/\/$/, '');
  const pageUrl = `${normalizedOrigin}/#${page}`;
  const collectionNode: Record<string, unknown> = {
    '@type': 'CollectionPage',
    '@id': `${pageUrl}-page`,
    url: pageUrl,
    name: meta.title,
    description: meta.description,
    inLanguage: 'zh-CN',
    dateModified: meta.updatedAt,
    isPartOf: {
      '@id': 'https://freellm.top/#website',
    },
  };

  if (page === 'ontology') {
    collectionNode.hasPart = [
      `${normalizedOrigin}/assets/aistudio/___01____RDF______________________255ea540.html`,
      `${normalizedOrigin}/assets/aistudio/___02____________________________AI_______dc8a1a13.html`,
      `${normalizedOrigin}/assets/aistudio/___03_______________________________2b4d1ef4.html`,
      `${normalizedOrigin}/assets/aistudio/___04_Agent____________________________5634a539.html`,
    ].map((url) => ({ '@type': 'TechArticle', url }));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      collectionNode,
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}-faq`,
        mainEntity: meta.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}

export function applyRouteSeoGeo(page: PageId): void {
  if (typeof document === 'undefined') return;
  const meta = ROUTE_SEO_META[page] || ROUTE_SEO_META.home;
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = content;
  };

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://freellm.top';

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.href = `${origin}/#${page}`;
  }

  let scriptEl = document.getElementById('freellm-route-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'freellm-route-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(buildPageJsonLd(page, origin));
}
