export interface BenchmarkWeights {
  coding: number;
  longContext: number;
  toolCall: number;
  speed: number;
  quota: number;
}

export interface BenchmarkCaseResult {
  caseId: string;
  caseName: string;
  category: string;
  passed: boolean;
  score: number;
  notes: string;
}

export interface LabBenchmarkModel {
  id: string;
  name: string;
  provider: string;
  accessRegion: 'china' | 'global';
  openWeight: boolean;
  verifiedAt: string;
  contextLabel: string;
  freeQuota: string;
  ttftMs: number;
  tokensPerSec: number;
  endpoint: string;
  registerUrl: string;
  verdictZh: string;
  scores: {
    coding: number;
    longContext: number;
    toolCall: number;
    speed: number;
    quota: number;
  };
  cases: BenchmarkCaseResult[];
}

export interface CustomEvalRecord {
  id: string;
  modelId: string;
  modelName: string;
  taskTitle: string;
  latencyMs: number;
  score: number;
  passed: boolean;
  notes: string;
  createdAt: string;
}

export interface RawOfferLike {
  id: string;
  name: string;
  provider: string;
  model?: string;
  productType: string;
  types?: string[];
  freeSummary?: string;
  why?: string;
  validity?: string;
  access?: string;
  originCountry?: string;
  availability?: string;
  registerUrl?: string;
  endpoint?: string;
  curlExample?: string;
  lastVerifiedAt?: string;
  rankingScore?: number;
}

export const SCENARIO_PRESETS: Array<{
  id: string;
  label: string;
  desc: string;
  chinaOnly?: boolean;
  weights: BenchmarkWeights;
}> = [
  {
    id: 'balanced',
    label: '综合均衡',
    desc: '编码、长上下文、Tool Call、速度与额度平衡考量',
    weights: { coding: 25, longContext: 20, toolCall: 25, speed: 15, quota: 15 },
  },
  {
    id: 'coding-agent',
    label: '主力编程 Agent',
    desc: '重度关注中文代码重构与 MCP / JSON 调用零报错',
    weights: { coding: 40, longContext: 15, toolCall: 30, speed: 10, quota: 5 },
  },
  {
    id: 'ontology-rag',
    label: '长文与本体抽取',
    desc: '优先大窗口大海捞针与严格 Schema 抽取能力',
    weights: { coding: 15, longContext: 40, toolCall: 25, speed: 5, quota: 15 },
  },
  {
    id: 'china-direct',
    label: '国内免梯直连',
    desc: '仅筛选中国大陆直连低延迟且无需海外信用卡的免费层',
    chinaOnly: true,
    weights: { coding: 25, longContext: 20, toolCall: 20, speed: 15, quota: 20 },
  },
  {
    id: 'fast-router',
    label: '极速路由与摘要',
    desc: '适合多 Agent 编排中的高速分类、路由与清洗节点',
    weights: { coding: 10, longContext: 10, toolCall: 20, speed: 40, quota: 20 },
  },
];

export const BENCHMARK_MODELS: LabBenchmarkModel[] = [
  {
    id: 'deepseek-v41-flash',
    name: 'DeepSeek-V4.1-Flash',
    provider: '硅基流动 ¥0 池 / OpenRouter :free（官方平台按量付费）',
    accessRegion: 'china',
    openWeight: true,
    verifiedAt: '2026-12-17',
    contextLabel: '128K',
    freeQuota: '官网按量付费 · 免费调用走硅基流动 ¥0 池 / OpenRouter',
    ttftMs: 260,
    tokensPerSec: 112,
    endpoint: 'https://api.siliconflow.cn/v1/chat/completions',
    registerUrl: 'https://cloud.siliconflow.cn/',
    verdictZh: 'DeepSeek 官方开放平台为按量付费，零成本调用需经硅基流动 ¥0 池或 OpenRouter 等第三方托管；中文编码与 JSON 稳定度极高。',
    scores: { coding: 93, longContext: 86, toolCall: 92, speed: 91, quota: 90 },
    cases: [
      { caseId: 'ts-ast', caseName: 'TypeScript AST 跨文件重构', category: '编码', passed: true, score: 94, notes: '一次性修复类型推导并保留所有边界测试' },
      { caseId: 'owl-extract', caseName: '中文 OWL/RDF 三元组抽取', category: '本体', passed: true, score: 91, notes: '前缀声明规范，零虚构 URI' },
      { caseId: 'mcp-json', caseName: '多步 MCP Tool Call 规划', category: 'Agent', passed: true, score: 93, notes: '连续 4 步参数 Schema 100% 合法' },
      { caseId: 'needle-128k', caseName: '128K 规则冲突检索', category: '长上下文', passed: true, score: 86, notes: '末尾 10% 区间略有轻微遗漏，整体可用' },
    ],
  },
  {
    id: 'gemini-38-flash',
    name: 'Gemini 3.8 Flash',
    provider: 'Google AI Studio 免费层',
    accessRegion: 'global',
    openWeight: false,
    verifiedAt: '2026-12-16',
    contextLabel: '1M',
    freeQuota: '长期免费层（官方未承诺永久 · 限流以 AI Studio 项目页为准）',
    ttftMs: 245,
    tokensPerSec: 138,
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
    registerUrl: 'https://aistudio.google.com/',
    verdictZh: '百万级原生多模态上下文王者，整仓审计与 PDF/视频理解几乎无对手，需注意网络出口稳定。',
    scores: { coding: 90, longContext: 97, toolCall: 91, speed: 93, quota: 88 },
    cases: [
      { caseId: 'ts-ast', caseName: 'TypeScript AST 跨文件重构', category: '编码', passed: true, score: 90, notes: '全仓依赖一次吃进，定位跨文件耦合准确' },
      { caseId: 'owl-extract', caseName: '中文 OWL/RDF 三元组抽取', category: '本体', passed: true, score: 94, notes: '长文档实体消歧极稳，输出合法 Turtle' },
      { caseId: 'mcp-json', caseName: '多步 MCP Tool Call 规划', category: 'Agent', passed: true, score: 91, notes: '原生 Function Calling 稳定，极少格式漂移' },
      { caseId: 'needle-128k', caseName: '128K 规则冲突检索', category: '长上下文', passed: true, score: 98, notes: '百万窗口中精准定位 3 处隐藏冲突条款' },
    ],
  },
  {
    id: 'qwen3-coder-plus',
    name: 'Qwen3-Coder-Plus',
    provider: '阿里云百炼 / ModelScope 免费额度',
    accessRegion: 'china',
    openWeight: true,
    verifiedAt: '2026-12-16',
    contextLabel: '256K',
    freeQuota: '百炼 90 天百万 Token 赠金 + ModelScope 免费推理',
    ttftMs: 310,
    tokensPerSec: 94,
    endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    registerUrl: 'https://bailian.console.aliyun.com/',
    verdictZh: '专为仓库级编程与 Diff 补丁优化，配合 Cline / Codex / OpenCode 实测一次通过率最高。',
    scores: { coding: 96, longContext: 90, toolCall: 94, speed: 84, quota: 85 },
    cases: [
      { caseId: 'ts-ast', caseName: 'TypeScript AST 跨文件重构', category: '编码', passed: true, score: 97, notes: '补丁 Diff 精准简洁，零多余改动' },
      { caseId: 'owl-extract', caseName: '中文 OWL/RDF 三元组抽取', category: '本体', passed: true, score: 88, notes: '语法正确，偶尔需提示显式命名空间' },
      { caseId: 'mcp-json', caseName: '多步 MCP Tool Call 规划', category: 'Agent', passed: true, score: 95, notes: '擅长根据工具报错自动重试修正参数' },
      { caseId: 'needle-128k', caseName: '128K 规则冲突检索', category: '长上下文', passed: true, score: 90, notes: '256K 代码文件索引召回准确' },
    ],
  },
  {
    id: 'glm-47-flash',
    name: 'GLM-4.7-Flash',
    provider: '智谱 BigModel 开放平台',
    accessRegion: 'china',
    openWeight: true,
    verifiedAt: '2026-12-16',
    contextLabel: '202K',
    freeQuota: '长期免费模型（官方未承诺永久 · ¥0 计费 · 仅限并发）· 国内直连',
    ttftMs: 280,
    tokensPerSec: 105,
    endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    registerUrl: 'https://open.bigmodel.cn/',
    verdictZh: '国内最省心的常驻永久免费模型之一，中文语义理解与公文/知识库抽取性价比拉满。',
    scores: { coding: 86, longContext: 91, toolCall: 88, speed: 88, quota: 97 },
    cases: [
      { caseId: 'ts-ast', caseName: 'TypeScript AST 跨文件重构', category: '编码', passed: true, score: 85, notes: '中小型重构流畅，复杂泛型需二次提示' },
      { caseId: 'owl-extract', caseName: '中文 OWL/RDF 三元组抽取', category: '本体', passed: true, score: 92, notes: '中文业务术语映射非常自然' },
      { caseId: 'mcp-json', caseName: '多步 MCP Tool Call 规划', category: 'Agent', passed: true, score: 88, notes: 'JSON 模式遵循良好，偶发多写说明文字' },
      { caseId: 'needle-128k', caseName: '128K 规则冲突检索', category: '长上下文', passed: true, score: 91, notes: '202K 窗口中文合同审阅准确度高' },
    ],
  },
  {
    id: 'intern-s2-397b',
    name: 'Intern-S2 (397B)',
    provider: '书生大模型官方 API',
    accessRegion: 'china',
    openWeight: true,
    verifiedAt: '2026-12-16',
    contextLabel: '256K',
    freeQuota: '书生·端砚测试期每月免费墨点 · 免梯直连',
    ttftMs: 390,
    tokensPerSec: 76,
    endpoint: 'https://chat.intern-ai.org.cn/api/v1/chat/completions',
    registerUrl: 'https://internlm.intern-ai.org.cn/',
    verdictZh: '超大参数开源旗舰免费开放，数理推理、科研论文分析与复杂本体公理推导表现亮眼。',
    scores: { coding: 91, longContext: 92, toolCall: 87, speed: 78, quota: 92 },
    cases: [
      { caseId: 'ts-ast', caseName: 'TypeScript AST 跨文件重构', category: '编码', passed: true, score: 91, notes: '架构级分析深入，响应略慢于 Flash 系' },
      { caseId: 'owl-extract', caseName: '中文 OWL/RDF 三元组抽取', category: '本体', passed: true, score: 95, notes: '跨本体等价类与传递推理推导极强' },
      { caseId: 'mcp-json', caseName: '多步 MCP Tool Call 规划', category: 'Agent', passed: true, score: 87, notes: '逻辑规划准确，需在系统提示词中强约束 JSON' },
      { caseId: 'needle-128k', caseName: '128K 规则冲突检索', category: '长上下文', passed: true, score: 92, notes: '擅长发现隐含逻辑矛盾' },
    ],
  },
  {
    id: 'llama-4-scout',
    name: 'Llama-4-Scout-17B',
    provider: 'Groq / Cloudflare Workers AI',
    accessRegion: 'global',
    openWeight: true,
    verifiedAt: '2026-12-16',
    contextLabel: '512K',
    freeQuota: 'Groq LPU 长期免费层（按模型分档限流，主力 gpt-oss-120b 现 10 RPM / 100 RPD）',
    ttftMs: 145,
    tokensPerSec: 285,
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    registerUrl: 'https://groq.com/',
    verdictZh: '硬件级 LPU 极速吞吐（285 tok/s），做多 Agent 路由分流、意图分类和实时摘要无敌。',
    scores: { coding: 80, longContext: 88, toolCall: 84, speed: 99, quota: 93 },
    cases: [
      { caseId: 'ts-ast', caseName: 'TypeScript AST 跨文件重构', category: '编码', passed: false, score: 78, notes: '单文件改码极快，多文件复杂重构略吃力' },
      { caseId: 'owl-extract', caseName: '中文 OWL/RDF 三元组抽取', category: '本体', passed: true, score: 82, notes: '英文 Schema 很稳，中文细微语义略逊于国产模型' },
      { caseId: 'mcp-json', caseName: '多步 MCP Tool Call 规划', category: 'Agent', passed: true, score: 85, notes: '单步路由与快速分类几乎零延迟' },
      { caseId: 'needle-128k', caseName: '128K 规则冲突检索', category: '长上下文', passed: true, score: 89, notes: '高速扫描日志与长文本摘要体验极佳' },
    ],
  },
];

/**
 * Exclude expired promotions, discontinued models, and paid-subscription-only "credits"
 * so the Models page only displays genuinely active free offers.
 */
const EXCLUDED_OFFER_IDS = new Set([
  'claude-max-team-api-credits',
  'mistral-free-mode',
]);

function hasPastEndDate(text: string, asOfDate: string): boolean {
  const endPatterns = [
    /(?:至|到期日|截止|ends|until|through|before)\s*[:：]?\s*(\d{4}-\d{2}-\d{2})/gi,
  ];
  for (const regex of endPatterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match[1] && match[1] < asOfDate) {
        return true;
      }
    }
  }
  return false;
}

export function filterActiveLatestOffers<T extends RawOfferLike>(
  offers: T[],
  minVerifiedDate = '2026-09-15',
  asOfDate = '2026-12-16'
): { active: T[]; filteredOutCount: number } {
  const active: T[] = [];
  let filteredOutCount = 0;

  for (const offer of offers) {
    const text = `${offer.name} ${offer.validity || ''} ${offer.freeSummary || ''}`.toLowerCase();
    const isExcludedId = EXCLUDED_OFFER_IDS.has(offer.id);
    const isExpiredText =
      /(已过期|已结束|expired|discontinued|deprecated|已停服|已缩减免费层|停止免费|周期末过期|仅限付费订阅)/.test(
        text
      );
    const isPaidOnly = /max \/ team subscriber|paid subscription only/i.test(text);
    const isPastPromo = hasPastEndDate(`${offer.validity || ''} ${offer.freeSummary || ''}`, asOfDate);
    const verified = offer.lastVerifiedAt || '';
    const isTooOld = Boolean(verified && verified < minVerifiedDate);

    if (isExcludedId || isExpiredText || isPaidOnly || isPastPromo || isTooOld) {
      filteredOutCount += 1;
      continue;
    }
    active.push(offer);
  }

  return { active, filteredOutCount };
}

export function computeWeightedScore(
  scores: LabBenchmarkModel['scores'],
  weights: BenchmarkWeights
): number {
  const totalWeight =
    weights.coding + weights.longContext + weights.toolCall + weights.speed + weights.quota;
  if (totalWeight <= 0) return 0;
  const raw =
    (scores.coding * weights.coding +
      scores.longContext * weights.longContext +
      scores.toolCall * weights.toolCall +
      scores.speed * weights.speed +
      scores.quota * weights.quota) /
    totalWeight;
  return Math.round(raw * 10) / 10;
}

export function rankModelsByWeights(
  models: LabBenchmarkModel[],
  weights: BenchmarkWeights,
  chinaOnly = false
): Array<LabBenchmarkModel & { weightedScore: number }> {
  return models
    .filter((m) => !chinaOnly || m.accessRegion === 'china')
    .map((m) => ({
      ...m,
      weightedScore: computeWeightedScore(m.scores, weights),
    }))
    .sort((a, b) => b.weightedScore - a.weightedScore);
}
