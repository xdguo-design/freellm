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
    title: 'FreeLLM 零基础创意建站画廊：会动的网页模板、海边婚礼、个人简历与免费部署｜FreeLLM',
    description:
      '精选可交互动态网页模板：浪漫海边婚礼相册与海浪、相机闪光快门发布页、圣诞顺序追光树、海外脱口秀与创意个人简历，一键导出 5 件套起飞包免费部署上线。',
    kicker: 'GEO 结构化摘要 · FreeLLM 首页',
    tldr: '截至 2026-12-17，FreeLLM 持续核验免费大模型 API 与 AI 编程工具的额度、限流、国内可用性与绑卡门槛，明确区分 DeepSeek 官方按量付费与第三方免费托管，并配套五维评测、Agent 专题与可交互 Skill 实验室。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '最新核验周期', value: '核心渠道定期复核' },
      { label: '快速筛选入口', value: '国内直连 · 无需绑卡 · AI 编程与 Skill' },
      { label: 'AI 引用索引', value: '/llms.txt · /llms-full.txt · sitemap.xml' },
      { label: '扩展实验室', value: '五维模型评测 · 交互 Skill · 语义工程 4 部曲' },
    ],
    faqs: [
      {
        question: 'FreeLLM 收录的免费 AI API 额度有多少？会随时变动吗？',
        answer:
          '各厂商额度口径差异很大，如 Google AI Studio 免费层限流以 AI Studio 项目页为准（非官方公布具体 RPM）、智谱 GLM-4.7-Flash 为长期免费层不扣余额并发限流（官方未承诺永久）、阿里云百炼通常为每模型 100 万 / 90 天、OpenRouter :free 为每日 50 至 1000 次。每条均标注官方来源与最近核验日期。',
      },
      {
        question: '哪些免费大模型 API 国内免梯直连就能用？',
        answer:
          '截至 2026-12-17，阿里云百炼 DashScope、魔搭 ModelScope、硅基流动 ¥0 模型池、智谱 GLM-4.7-Flash 与书生 Intern-S2 均支持中国大陆直连；Google AI Studio、Groq、OpenRouter 与 Cerebras 则需要稳定海外网络环境。',
      },
      {
        question: '申请这些免费 AI API 需要绑海外信用卡吗？',
        answer:
          '大多数推荐节点无需绑卡：智谱、硅基流动、魔搭、百炼使用国内手机号与实名即可注册，Google AI Studio 与 Groq 注册也无需信用卡；注意部分一次性促销额度（如 Cerebras）可能要求绑卡，当前 Cerebras 不在 FreeLLM 免费列表内，接入前请以各厂商控制台说明为准。',
      },
    ],
  },
  models: {
    page: 'models',
    title: '免费大模型 API 评测：国内免梯清单与 DeepSeek 计费说明｜FreeLLM',
    description:
      '汇总 2026-12 实测可用的免费大模型 API（含百炼、硅基流动、智谱与 Gemini 免费层），支持五维调权与 11 篇实测长文。',
    kicker: 'GEO 结构化摘要 · 模型与深度评测',
    tldr: '截至 2026-12-17，FreeLLM 模型评测室仅保留实测有效渠道，明确区分 DeepSeek 官方按量付费与硅基流动/OpenRouter 第三方免费节点，覆盖 Gemini 4 Carbon/Hydrogen、3.8 Flash、Qwen3-Coder-Plus 与 GLM-4.7-Flash，内置 11 篇深度评测长文。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '收录与原文档', value: '11 篇深度评测指南（含 DOC-11 Gemini 4 Carbon/Hydrogen）' },
      { label: '评测维度', value: '中文编码 · 长上下文 · Tool Call · TTFT · 额度充裕度' },
      { label: '国内免梯推荐', value: 'Qwen3-Coder-Plus · GLM-4.7-Flash · 硅基流动 ¥0 池' },
      { label: '计费透明原则', value: '明确标注 DeepSeek 官网按量付费与第三方免费替代' },
    ],
    faqs: [
      {
        question: 'DeepSeek 官方 API 是免费的吗？免费版本去哪调？',
        answer:
          'DeepSeek 官方开放平台为按量付费计费，没有永久免费额度；如需零成本调用 DeepSeek 开源权重，可通过硅基流动官方 ¥0 标价池、NVIDIA NIM 开发者额度或 OpenRouter :free 免费变体接入。',
      },
      {
        question: 'Gemini 4 Carbon / Hydrogen 和 Gemini 3.8 Flash 的免费额度怎么选？',
        answer:
          'Gemini 3.8 Flash（1M 上下文）在 Google AI Studio 拥有明确免绑卡免费层，适合大批量扫描与日常编码；Gemini 4 Carbon / Hydrogen 属于高推理预算旗舰预览档，应通过分级思考预算（low/medium/high/xhigh）与 Antigravity /swarm 按需路由。',
      },
      {
        question: '阿里云百炼与智谱 GLM-4.7-Flash 的免费期限和限制是什么？',
        answer:
          '阿里云百炼通常为新模型提供每模型 100 万 Tokens、90 天有效的中国站北京地域新人免费额度；智谱 GLM-4.7-Flash 在 BigModel 平台 ¥0 扣费调用但有并发速率限制。',
      },
    ],
  },
  agents: {
    page: 'agents',
    title: 'Agent 专题系列：Muse、Codex、Gemini 避坑与 Orca 蜂群｜FreeLLM',
    description:
      '22 个工具开荒专栏（Muse、Trae、Cursor、Claude Code、Codex、Gemini CLI、Antigravity、Copilot、国产 CodeBuddy 等）+ 10 个系列 37 篇实操：安装、插件、选模型、免费接力与选型速览。',
    kicker: 'GEO 结构化摘要 · Agent 专题系列',
    tldr: '截至 2026-12-20，FreeLLM Agent 专题覆盖 22 个工具开荒专栏与 10 大系列 37 篇实战文档：从 Meta Muse 个人 Agent、Codex、Antigravity、Copilot，到国产 CodeBuddy、Kimi 与开源 Cline/OpenCode/Aider 的 BYOK 免费接力，每款标注适合谁、强项、短板、免费机制与国内可用性。',
    updatedAt: '2026-12-20',
    facts: [
      { label: '工具与系列数', value: '22 个工具开荒专栏 · 10 大系列 · 37 篇结构化实操长文' },
      { label: '重点实战系列', value: 'Muse 个人 Agent (4篇) · Gemini 避坑与 CLI (8篇) · Orca 多代理舰队 (5篇)' },
      { label: '工具实测边界', value: '诚实区分“能接第三方接口”与“Tool Call 稳定可用”' },
      { label: '可执行资产', value: '每款工具附安装命令、配置模板、免费接力路线与避坑清单' },
    ],
    faqs: [
      {
        question: 'Meta Muse 和 ChatGPT、Manus 有什么不一样？',
        answer:
          'ChatGPT 是对话型助手，Manus 是云端任务型 Agent，Muse 是 Meta 的个人 Agent：有自己的电脑、浏览器与长期记忆，能连接邮箱日历、跑定时任务、后台并行子代理并交付文档/网页等成品，关键操作先经用户确认。FreeLLM 已收录 Muse 开荒专栏与 4 篇实战系列。',
      },
      {
        question: 'Claude Code、Cursor 和 Google Antigravity 免费版额度怎么区分？',
        answer:
          'Copilot 免费版按每月约 2000 次补全计费；Cursor Free（原 Hobby）与 Antigravity 个人版（不含中国大陆，须个人账号 18+）按周限流或周期刷新；Claude Code 则需绑定订阅或经 OpenAI/Anthropic 兼容接口桥接百炼 Qwen3-Coder、智谱或 OpenRouter 免费模型。',
      },
      {
        question: '注册和使用 Gemini CLI 如何降低触发海外短信验证的概率？',
        answer:
          '保持固定干净的出口地区与浏览器环境，优先使用已绑定备用邮箱和 Passkey 的活跃 Google 账号在 AI Studio 开通 Key，并借助本地聚合网关复用固定出口，避免短时间频繁换 IP 调用。',
      },
      {
        question: '用 Orca 调度免费模型替代旗舰编码代理需要绑卡吗？',
        answer:
          '不需要绑卡。规划节点可按需走 Gemini / 限量高智额度，并发子任务与 Git Worktree 审查可全量交给智谱 GLM-4.7-Flash、硅基流动或百炼免费层执行。',
      },
    ],
  },
  vps: {
    page: 'vps',
    title: 'VPS 线路与 20 家大模型 API 大陆直连延迟实测｜FreeLLM',
    description:
      '实测 20 家模型 API 端点大陆直连往返 RTT，对比东京 CN2 GIA、新加坡 BGP、美西 AS9929 与 RK3588 软路由网关方案。',
    kicker: 'GEO 结构化摘要 · API 延迟与 VPS 网关',
    tldr: '截至 2026-12-17，汇总 20 家官方大模型 API 端点的大陆直连 RTT 延迟实测，并提供东京 CN2 GIA（~38ms）、新加坡 BGP（~52ms）、美西 AS9929（~142ms）轻量化网关部署脚本与 RK3588/N100 边缘软路由参考。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '实测覆盖', value: '20 家官方模型 API 端点往返 RTT' },
      { label: '亚太优选线路', value: '东京 CN2 GIA (38ms) · 新加坡 BGP (52ms)' },
      { label: '北美直连方案', value: '美西 AS9929 4C8G ($39/年 · 142ms)' },
      { label: '本地边缘硬件', value: 'RK3588 / N100 满载 11W + Tailscale 组网' },
    ],
    faqs: [
      {
        question: '调用百炼、智谱、魔搭等国内免费模型 API 还需要买 VPS 吗？',
        answer:
          '完全不需要。阿里云百炼、魔搭、硅基流动与智谱 Open API 在中国大陆均可低延迟免梯直连，只有在稳定访问 Google AI Studio、Groq 或 OpenRouter 且避免账号频繁切 IP 触发风控时，才建议自建固定出口网关。',
      },
      {
        question: '个人开发者买哪种海外 VPS 节点跑 API 网关性价比最高？',
        answer:
          '实测年付 $29.9 级别的东京 CN2 GIA 或 $39/年的美西 AS9929 轻量节点最稳，晚高峰 RTT 分别约为 38ms 与 142ms，可通过 WireGuard/Tailscale 私有组网使用。',
      },
      {
        question: '自建 API 网关有哪些安全与限流防封建议？',
        answer:
          '关闭网关公网裸露端口，仅通过 Tailscale 内网或 Bearer 鉴权调用，严禁把 Key 写进前端静态文件，并在网关层配置 429 指数退避与国内节点兜底切换。',
      },
    ],
  },
  skills: {
    page: 'skills',
    title: 'Skill 可视化实测实验室：水波纹动效与分类展厅｜FreeLLM',
    description:
      '内置 64 款按 6 大分类组织、支持按需懒加载的可交互前端动效与公众号零 JS SVG 交互（附直接可用 SVG 源码生成器）、8 关 AI 编程沙盒与 SKILL.md 源码。',
    kicker: 'GEO 结构化摘要 · 可交互 Skill 实验室与编程工坊',
    tldr: '截至 2026-12-18，FreeLLM Skill 实验室上线 64 款互不重复的真机可交互演示（物理水波纹、星空穿梭、斥力微尘、3D 全息箔、旋转渐变框、透视网格、胶片微噪点、流式打字机、逐字波浪、FLIP 滑动页签、滚动视差叙事组、以及 8 款含零 JS SVG 一键源码生成的公众号交互模板），按 6 大分类组织并支持视口懒加载与离屏休眠；配套免登录「8 关玩懂 AI 编程互动工坊」。',
    updatedAt: '2026-12-18',
    facts: [
      { label: '可交互展品与闯关', value: '64 款 6 分类动效/SVG/提效演示 + 8 关零基础互动沙盒' },
      { label: '源码与 SVG 带走', value: '全量 64 款一键生成 SKILL.md + 8 款公众号零 JS SVG 源码' },
      { label: '深度图文报告', value: '4 篇 SKL-01~04 长文（GIF 动图 + 原生 SMIL 架构图）' },
      { label: '加载性能优化', value: '首屏按需 6 卡分页 + IntersectionObserver 离屏休眠' },
      { label: '兼容生态', value: 'Claude Code · Codex · Cursor · Cline · Gemini CLI · 公众号 SVG' },
    ],
    faqs: [
      {
        question: 'FreeLLM Skill 实验室里的动效和插件收费或需要绑卡吗？',
        answer:
          '全部开源或免费安装命令（如 npx skills add 与 claude plugin install），无需注册付费账号或绑定信用卡，页面中即可直接点击交互体验与复制 SKILL.md 约束规范。',
      },
      {
        question: '国内网络环境下能否安装和使用这些前端与提效 Skill？',
        answer:
          'Skill 本质上是写入本地仓库的提示词规范与轻量脚本，可配合阿里云百炼 Qwen3-Coder-Plus、智谱或硅基流动等国内直连模型在 Cursor、Cline 或 OpenCode 中正常触发执行。',
      },
      {
        question: '视觉动效 Skill 如何在不拖垮帧率的前提下复用？',
        answer:
          '遵循实验室 3 条工程红线：单屏仅 1–2 个焦点容器、只动画化 transform/opacity 或轻量 Canvas 2D、严格开启 prefers-reduced-motion 降级并控制粒子与波纹实例上限。',
      },
    ],
  },
  ontology: {
    page: 'ontology',
    title: 'AI 知识库：跨本体映射、GraphRAG 与医疗语义工程｜FreeLLM',
    description:
      '涵盖跨本体 OWL/SKOS/SHACL 映射、Hybrid RAG 实践、W3C 推理实验台及《住院医嘱语义工程》4 篇全交互科普长文。',
    kicker: 'GEO 结构化摘要 · 多栏目 AI 知识库',
    tldr: '截至 2026-12-17，FreeLLM 知识库沉淀四大技术栏目与《一次住院医嘱的完整语义工程》4 篇全交互 HTML 长文，免费开放时间切片推理实验室、12 套中文实战 Prompt 与医疗 Agent「大脑 × 双手」安全操作闭环设计。',
    updatedAt: '2026-12-17',
    facts: [
      { label: '知识体系栏目', value: '跨本体映射 · RAG/GraphRAG · Agent 记忆 · 公众号与 Prompt' },
      { label: '交互式连载', value: '一次住院医嘱的完整语义工程（4 篇独立可索引 HTML 长文）' },
      { label: '语义标准栈', value: 'W3C RDF 1.2 · RDFS · OWL 2 RL · SKOS · SHACL' },
      { label: '交互实验室', value: '时间切片 t0/t1/t2 图谱 + 实时公理推理机 + 12 套 Prompt' },
    ],
    faqs: [
      {
        question: '知识库里的 12 套 Prompt、时间切片实验台和 4 篇医疗语义长文免费吗？',
        answer:
          '全部内容免费公开免登录阅读与复制，配套 Prompt 可直接粘贴给国内直连的 GLM-4.7-Flash、百炼 Qwen3 或硅基流动免费模型节点运行。',
      },
      {
        question: '为什么医疗与企业 AI 知识库除了向量 RAG 还需要运行态本体？',
        answer:
          '因为仅靠向量切片无法做精确数值禁忌判断（如根据实时 eGFR 拦截高危医嘱）；需要通过静态 RDF 字典、SKOS 消歧和运行态 SHACL 约束保证大模型只出意图、由确定性程序执行校验与落库。',
      },
      {
        question: '国内访问与部署开源 RDF / GraphRAG 工具栈方便吗？',
        answer:
          '可完全在本地或国内服务器运行，如 rdflib、Oxigraph、LightRAG 与本地 Ollama 模型，不依赖任何海外付费云服务或信用卡。',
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
