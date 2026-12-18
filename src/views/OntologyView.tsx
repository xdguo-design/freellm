import React, { useEffect, useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { AXIOMS, ONTO_TOOLS, STACK_DATA, type BriefItem } from '../data/portalData';
import { filterUserOwnWeChatLinks } from '../data/originalContent';
import { OntologyGraphCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { HtmlArticleModal } from '../components/HtmlArticleModal';
import {
  MEDICAL_SEMANTIC_ARTICLES,
  medicalArticleToBrief,
  type MedicalSemanticArticle,
} from '../data/medicalSeries';
import { assignUniqueCovers, BESPOKE_IMAGES } from '../utils/mediaRegistry';
import type { WeChatLinkEntry } from '../lib/firebase';

type KnowledgeColumnId = 'inter-ontology' | 'rag-graphrag' | 'agent-memory' | 'wechat-prompts';

const KEPU_ARTICLES: Array<{
  tag: string;
  title: string;
  desc: string;
  meta: string;
  href: string;
}> = [
  {
    tag: '科普篇 01 · 静态设计态',
    title: '静态 RDF 临床字典：给医院立一本机器能读的规矩书',
    desc: '传统 HIS 表格为什么让 AI"盲人摸象"？用 RDF 三元组（主语—关系—宾语）把罗氏芬、二甲双胍、奥美拉唑的临床常识织成机器可读的规则图谱。',
    meta: '可交互三元组拆解 + 临床规则图谱',
    href: 'semantic-engine-01-static-rdf.html',
  },
  {
    tag: '科普篇 02 · 词法与语义对齐',
    title: '同义词匹配与语义消歧："护胃药"和"罗氏芬"怎么不猜错？',
    desc: '"挂两克罗氏芬""停昨晚那片护胃药"这些病房黑话如何被三层机制接住：同义词词典 → Semantic RAG 对象锁定 → "不懂就问"安全反问。',
    meta: '四句口语医嘱三层流转演示',
    href: 'semantic-engine-02-semantic-disambiguation.html',
  },
  {
    tag: '科普篇 03 · 运行态本体',
    title: '运行态本体与统一语义层：死字典怎么连上实时病历和检验单？',
    desc: '半小时前刚出炉的 eGFR = 26 如何在开药前瞬间逆转决策？多源实时数据聚合成"唯一真相源"，高危禁忌在写入 HIS 前被硬拦截。',
    meta: '三场景推演 + eGFR 参考区间图',
    href: 'semantic-engine-03-runtime-ontology.html',
  },
  {
    tag: '科普篇 04 · 执行闭环',
    title: 'Agent 安全操作闭环：大模型当"大脑"，确定性程序当"双手"',
    desc: '为什么不能让大模型直接改医院数据库？"大脑规划 + 双手执行 + 每步校验"的三层协同，把幻觉拦截在医嘱生效之前。',
    meta: '单步闭环推演 + 三方案对比',
    href: 'semantic-engine-04-agent-safety-loop.html',
  },
];

const KNOWLEDGE_COLUMNS: Array<{
  id: KnowledgeColumnId;
  num: string;
  title: string;
  shortTitle: string;
  subtitle: string;
}> = [
  {
    id: 'inter-ontology',
    num: '栏目 01',
    title: '本体建模与跨本体映射（Inter-Ontology）',
    shortTitle: '跨本体映射',
    subtitle: '探索多套领域本体之间如何通过 OWL/SKOS/SHACL 建立语义桥接与确定性推理',
  },
  {
    id: 'rag-graphrag',
    num: '栏目 02',
    title: 'RAG 与 GraphRAG 混合检索工程',
    shortTitle: 'RAG / GraphRAG',
    subtitle: '切片策略、BM25 + 向量 + 本体子图混合召回与幻觉拦截实战',
  },
  {
    id: 'agent-memory',
    num: '栏目 03',
    title: 'Agent 长期记忆与时空版本演化',
    shortTitle: 'Agent 记忆',
    subtitle: '情景/语义/程序记忆分层、validAt 时间切片与 W3C 语义技术栈',
  },
  {
    id: 'wechat-prompts',
    num: '栏目 04',
    title: '我的公众号知识归档与 Prompt 资产',
    shortTitle: '公众号与 Prompt',
    subtitle: '自有公众号文章/图片/视频结构化归档 + 12 套中文实战提示词模板',
  },
];

const INTER_ONTOLOGY_BRIDGES = [
  {
    id: 'bridge-model-agent',
    pair: '模型能力本体 (ModelOnto) ↔ Agent 动作本体 (AgentOnto)',
    relation: 'owl:equivalentClass · rdfs:subPropertyOf',
    problem: '模型目录里写「支持 Function Calling」，而 Agent 编排器要求「可执行 MCP Tool」，两个本体命名不统一导致路由失配。',
    solution: '通过桥接本体声明等价类映射，无需修改上游两个独立本体，推理机自动识别支持原生工具调用的免费模型。',
    turtle: `@prefix m: <https://freellm.top/onto/model#> .
@prefix a: <https://freellm.top/onto/agent#> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .

m:ToolCapableModel owl:equivalentClass a:ExecutableMCPBackend .
m:hasFreeQuota rdfs:subPropertyOf a:hasZeroCostRoute .`,
  },
  {
    id: 'bridge-agent-business',
    pair: 'Agent 动作本体 (AgentOnto) ↔ 企业业务本体 (BizOnto)',
    relation: 'skos:exactMatch · sh:NodeShape 跨界护栏',
    problem: 'Agent 理解「更新订单状态」，但业务本体要求「仅已审核且库存锁定的订单允许流转」，跨界直接写入极易出事故。',
    solution: '在两套本体交界处挂接 SHACL 跨界约束形状，把业务状态机规则转化为写入前的确定性校验门禁。',
    turtle: `@prefix a: <https://freellm.top/onto/agent#> .
@prefix b: <https://freellm.top/onto/biz#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .

a:CommitOrderAction skos:exactMatch b:OrderStateTransition .
b:SafeTransitionShape a sh:NodeShape ;
  sh:targetClass b:OrderStateTransition ;
  sh:property [ sh:path b:inventoryLocked ; sh:hasValue true ] .`,
  },
  {
    id: 'bridge-temporal-rag',
    pair: '文档切片本体 (DocRAG) ↔ 时空版本本体 (TemporalOnto)',
    relation: 'prov:wasDerivedFrom · owl:hasKey',
    problem: '2025 年旧促销文档与 2026-12 新政策同时进入向量库，纯相似度检索会把过期额度混进答案。',
    solution: '为每个知识切片附加时空有效区间并对齐到同一实体 URI，检索时自动按当前时间截断旧版本三元组。',
    turtle: `@prefix r: <https://freellm.top/onto/rag#> .
@prefix t: <https://freellm.top/onto/time#> .

r:QuotaChunk_202612 prov:wasDerivedFrom t:ValidSnapshot_2026_12 ;
  t:validFrom "2026-12-01"^^xsd:date ;
  t:supersedes r:QuotaChunk_202509 .`,
  },
];

const RAG_PATTERNS = [
  {
    id: 'rag-negation',
    title: '解决纯向量检索的「否定逻辑失效」',
    badge: 'RAG 避坑',
    metric: '多跳准确率 +34%',
    summary: '用户问「哪些免费模型不需要海外手机号且不限制国内直连」，纯向量往往召回包含「海外手机号」字样的反例。',
    method: '先用轻量 RDFS/属性图谱过滤结构化谓词（accessRegion = china），再对剩余候选做 Dense + BM25 精排。',
  },
  {
    id: 'rag-graphrag',
    title: '轻量 GraphRAG × 本体 Schema 抽取',
    badge: 'GraphRAG',
    metric: '维护成本降为 1/5',
    summary: '无 Schema 自由抽取图谱会产生大量同义碎片节点（如「Gemini」「谷歌模型」「AI Studio」各自孤立）。',
    method: '限定 6 个核心实体类与 8 条标准关系谓词，写入前用 owl:sameAs / skos:altLabel 归并，大幅提升跨文档推理连贯性。',
  },
  {
    id: 'rag-eval-loop',
    title: 'RAG 评测三件套：Recall@k、忠实度与引用核验',
    badge: '评测闭环',
    metric: '幻觉率下降 62%',
    summary: '很多团队上线 RAG 后只凭感觉调 chunk_size，无法区分到底是「没召回」还是「模型乱编」。',
    method: '拆分检索召回率（Context Recall）与答案忠实度（Faithfulness）双指标，并用 SHACL 核验数值与日期字段。',
  },
];

const SLICE_INFO: Record<0 | 1 | 2, { label: string; count: string; triple: string }> = {
  0: {
    label: 't0 · 初始领域本体 (6 节点)',
    count: '8 条三元组',
    triple: ':AgentMemory rdf:type owl:Class ; rdfs:subClassOf :DynamicGraph .',
  },
  1: {
    label: 't1 · 跨本体桥接对齐 (7 节点)',
    count: '14 条三元组',
    triple: 'm:ToolCapableModel owl:equivalentClass a:ExecutableMCPBackend .',
  },
  2: {
    label: 't2 · OWL 跨界推理物化 (8 节点)',
    count: '21 条三元组',
    triple: '[OWL Inferred] :Agent :hasTrustedAccess :VerifiedFreeModel .',
  },
};

const PROMPT_CATEGORY_ZH: Record<string, string> = {
  all: '全部模板',
  work: '职场规划',
  writing: '写作编辑',
  coding: '编程开发',
  learning: '学习研究',
  analysis: '分析决策',
  life: '生活效率',
};

export function OntologyView({
  searchQuery,
  activeSubMenu,
  onOpenBrief,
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
  const [activeColumn, setActiveColumn] = useState<KnowledgeColumnId>('inter-ontology');
  const [activeBridgeId, setActiveBridgeId] = useState<string>(INTER_ONTOLOGY_BRIDGES[0].id);
  const [graphMode, setGraphMode] = useState<'rdf' | 'rdfs' | 'owl'>('owl');
  const [timeSlice, setTimeSlice] = useState<0 | 1 | 2>(1);
  const [selectedTriple, setSelectedTriple] = useState<string>(SLICE_INFO[1].triple);
  const [activeStackKey, setActiveStackKey] = useState<keyof typeof STACK_DATA>('rdf');
  const [activeAxiomKey, setActiveAxiomKey] = useState<keyof typeof AXIOMS>('transitive');
  const [promptCat, setPromptCat] = useState<string>('all');
  const [activeHtmlArticle, setActiveHtmlArticle] = useState<MedicalSemanticArticle | null>(null);

  useEffect(() => {
    if (activeSubMenu === 'dynamic-graph') setActiveColumn('inter-ontology');
    else if (activeSubMenu === 'rag-graphrag') setActiveColumn('rag-graphrag');
    else if (activeSubMenu === 'semantic-stack' || activeSubMenu === 'kepu-series') setActiveColumn('agent-memory');
    else if (activeSubMenu === 'wechat-archive' || activeSubMenu === 'prompt-library') {
      setActiveColumn('wechat-prompts');
    }
  }, [activeSubMenu]);

  const handleSliceChange = (slice: 0 | 1 | 2) => {
    setTimeSlice(slice);
    setSelectedTriple(SLICE_INFO[slice].triple);
  };

  const stack = STACK_DATA[activeStackKey];
  const axiom = AXIOMS[activeAxiomKey];
  const sliceMeta = SLICE_INFO[timeSlice];
  const activeBridge =
    INTER_ONTOLOGY_BRIDGES.find((b) => b.id === activeBridgeId) || INTER_ONTOLOGY_BRIDGES[0];

  const q = searchQuery.trim().toLowerCase();

  // Own WeChat links only (excluding third-party accounts!)
  const ownArchiveLinks = useMemo(() => filterUserOwnWeChatLinks(wechatLinks), [wechatLinks]);

  const columnCovers = useMemo(
    () =>
      assignUniqueCovers(
        [
          { id: 'onto-bridge-cover', title: '跨本体语义桥接与对齐', categoryLabel: 'INTER-ONTOLOGY' },
          { id: 'rag-hybrid-cover', title: 'RAG 与 GraphRAG 混合检索', categoryLabel: 'HYBRID RAG' },
          { id: 'guide-enterprise', title: '企业显式语义层', categoryLabel: 'OWL 2 DL' },
          { id: 'guide-dynamic', title: '动态本体与时空切片', categoryLabel: 'TEMPORAL' },
          { id: 'guide-graphrag', title: 'GraphRAG 神经符号检索', categoryLabel: 'GRAPHRAG' },
          ...MEDICAL_SEMANTIC_ARTICLES.map((item) => ({
            id: item.id,
            title: item.shortTitle,
            categoryLabel: item.part,
          })),
        ],
        {
          'onto-bridge-cover': BESPOKE_IMAGES.ontologyBridge,
          'rag-hybrid-cover': BESPOKE_IMAGES.ragHybrid,
        }
      ),
    []
  );

  const filteredMedicalArticles = useMemo(
    () =>
      MEDICAL_SEMANTIC_ARTICLES.filter(
        (item) =>
          !q ||
          `${item.part} ${item.title} ${item.shortTitle} ${item.subtitle} ${item.summary} ${item.tags.join(' ')}`
            .toLowerCase()
            .includes(q)
      ),
    [q]
  );

  const promptCategories = useMemo(() => {
    const cats = new Set<string>();
    freellmData.prompts.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return ['all', ...Array.from(cats)];
  }, []);

  const filteredPrompts = freellmData.prompts.filter((p) => {
    const catOk = promptCat === 'all' || p.category === promptCat;
    const searchOk =
      !q || `${p.title} ${p.category} ${p.description} ${p.template}`.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const filteredTools = ONTO_TOOLS.filter(
    (t) =>
      !q ||
      `${t.name} ${t.subtitle} ${t.standard} ${t.highlight} ${t.license} ${t.cmd}`
        .toLowerCase()
        .includes(q)
  );

  return (
    <>
      {/* Knowledge Base Header + 4-Column Navigation Architecture */}
      <section aria-label="AI 多栏目知识库总览" className="flex flex-col gap-5">
        <div className="rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="font-mono text-mono-sm text-dark-secondary">
              AI 知识库 · 四大专题栏目体系
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              不止是 RAG：跨本体语义映射、混合检索、Agent 记忆与自有公众号归档
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              把向量检索、领域本体之间的桥接对齐（Inter-Ontology Mapping）、Agent 时空长期记忆与个人公众号知识资产按四大独立栏目系统沉淀。
            </p>
          </div>
          {onOpenPoolManager && (
            <button
              type="button"
              onClick={onOpenPoolManager}
              className="px-4 py-2 rounded bg-dark-primary text-dark-on-primary font-label text-label-md whitespace-nowrap shrink-0"
            >
              归档我的公众号知识
            </button>
          )}
        </div>

        {/* 4 Column Switcher Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" role="tablist" aria-label="知识库栏目切换">
          {KNOWLEDGE_COLUMNS.map((col) => {
            const active = activeColumn === col.id;
            return (
              <button
                key={col.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveColumn(col.id)}
                className={`p-4 rounded-md border text-left transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <span
                  className={`font-mono text-label-sm ${
                    active ? 'text-light-on-primary/80' : 'text-light-secondary'
                  }`}
                >
                  {col.num}
                </span>
                <span className="font-title text-title-md leading-snug">{col.shortTitle}</span>
                <span
                  className={`font-body text-label-md line-clamp-2 ${
                    active ? 'text-light-on-primary/85' : 'text-light-on-surface-variant'
                  }`}
                >
                  {col.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* COLUMN 1: Inter-Ontology Mapping & Alignment + Dynamic Graph Lab */}
      {activeColumn === 'inter-ontology' && (
        <>
          <section
            id="section-dynamic-graph"
            aria-label="跨本体映射与对齐实验室"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
          >
            <div className="lg:col-span-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="overflow-hidden rounded border border-light-outline-variant">
                  <EditorialCover
                    cover={columnCovers.get('onto-bridge-cover')!}
                    alt="多本体之间的跨领域语义桥接结构"
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="font-mono text-label-sm text-light-secondary">
                  INTER-ONTOLOGY ALIGNMENT · 本体之间的关系桥接
                </div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  当企业拥有多套本体：如何让本体之间互联互通？
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  单套封闭本体无法应对跨系统协作。点击右侧选择三组经典跨本体桥接场景，查看如何用 OWL 等价类、SKOS 映射与 SHACL 护栏打通不同领域本体。
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                {INTER_ONTOLOGY_BRIDGES.map((bridge) => {
                  const active = bridge.id === activeBridge.id;
                  return (
                    <button
                      key={bridge.id}
                      type="button"
                      onClick={() => setActiveBridgeId(bridge.id)}
                      className={`p-3 rounded border text-left transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <div className="font-title text-title-sm">{bridge.pair}</div>
                      <div
                        className={`font-mono text-label-sm mt-0.5 ${
                          active ? 'text-light-on-primary/80' : 'text-light-secondary'
                        }`}
                      >
                        {bridge.relation}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    {activeBridge.pair}
                  </h3>
                  <span className="font-mono text-label-sm text-light-primary">
                    {activeBridge.relation}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-tertiary">跨本体语义冲突</span>
                    <p className="font-body text-body-sm text-light-on-surface mt-1">
                      {activeBridge.problem}
                    </p>
                  </div>
                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-secondary">桥接映射方案</span>
                    <p className="font-body text-body-sm text-light-on-surface mt-1">
                      {activeBridge.solution}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      跨本体桥接公理 (Turtle / SHACL)
                    </span>
                    <CopyButton
                      text={activeBridge.turtle}
                      label="复制桥接规则"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-sm"
                    />
                  </div>
                  <pre className="p-4 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
                    {activeBridge.turtle}
                  </pre>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  配合下方动态图谱与 OWL 推理模拟器验证跨界物化结果
                </span>
                <button
                  type="button"
                  onClick={() => onOpenBrief('guide-dynamic')}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  阅读动态本体长文 →
                </button>
              </div>
            </div>
          </section>

          {/* Interactive Dynamic Ontology Graph + OWL 2 RL Axiom Reasoner */}
          <section
            aria-label="动态本体图谱与公理推理实验"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[360px] lg:min-h-[440px]">
              <OntologyGraphCanvas
                graphMode={graphMode}
                timeSlice={timeSlice}
                onSelectTriple={(triple) => setSelectedTriple(triple)}
              />
              <div className="relative z-10 p-5 flex flex-col justify-between gap-4 flex-1 pointer-events-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-dark-secondary">
                    动态本体图谱 · {sliceMeta.label}
                  </span>
                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    {(
                      [
                        { id: 'rdf', label: 'RDF 三元组' },
                        { id: 'rdfs', label: 'RDFS 继承' },
                        { id: 'owl', label: 'OWL 推理' },
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setGraphMode(mode.id)}
                        className={`px-2.5 py-1 rounded font-label text-label-sm ${
                          graphMode === mode.id
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-4 border-t border-dark-outline-variant pointer-events-auto mt-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-dark-on-surface">
                      切换时空演化切片：
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { slice: 0 as const, label: 't0 初始' },
                          { slice: 1 as const, label: 't1 跨本体对齐' },
                          { slice: 2 as const, label: 't2 OWL 物化' },
                        ]
                      ).map((item) => (
                        <button
                          key={item.slice}
                          type="button"
                          onClick={() => handleSliceChange(item.slice)}
                          className={`px-2.5 py-1 rounded font-mono text-label-sm ${
                            timeSlice === item.slice
                              ? 'bg-dark-secondary text-dark-on-secondary'
                              : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded bg-dark-surface-container/90 border border-dark-outline-variant flex items-center justify-between gap-2">
                    <code className="font-mono text-mono-sm text-dark-primary truncate">
                      {selectedTriple}
                    </code>
                    <span className="font-mono text-label-sm text-dark-on-surface-variant shrink-0 tabular-nums">
                      {sliceMeta.count}
                    </span>
                  </div>
                </div>
              </div>
            </article>

            <aside
              aria-label="实时公理推理模拟器"
              className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 gap-4"
            >
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  实时公理推理与 SHACL 校验
                </h3>
                <span className="font-mono text-mono-sm text-light-secondary">OWL 2 RL</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(AXIOMS) as Array<keyof typeof AXIOMS>).map((key) => {
                  const item = AXIOMS[key];
                  const active = activeAxiomKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveAxiomKey(key)}
                      className={`px-2.5 py-1.5 rounded font-mono text-label-sm transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  输入显式三元组
                </span>
                <pre className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface overflow-x-auto">
                  {axiom.input}
                </pre>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-secondary">
                    推理机物化 / 拦截输出
                  </span>
                  <span className="font-mono text-label-sm text-light-secondary tabular-nums">
                    {axiom.latency}
                  </span>
                </div>
                <pre className="p-3 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto">
                  {axiom.output}
                </pre>
              </div>

              <div className="flex justify-end pt-2 border-t border-light-outline-variant">
                <CopyButton
                  text={`${axiom.input}\n\n${axiom.output}`}
                  label="复制公理示例"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-sm"
                />
              </div>
            </aside>
          </section>
        </>
      )}

      {/* COLUMN 2: RAG & GraphRAG Engineering */}
      {activeColumn === 'rag-graphrag' && (
        <section id="section-rag-graphrag" aria-label="RAG 与 GraphRAG 工程实战" className="flex flex-col gap-6 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest flex flex-col">
              <EditorialCover
                cover={columnCovers.get('rag-hybrid-cover')!}
                alt="Hybrid RAG 与 GraphRAG 多层混合检索架构"
                className="w-full h-56 lg:h-full object-cover flex-1"
              />
            </div>
            <div className="lg:col-span-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-label-sm text-light-secondary">
                  HYBRID RETRIEVAL · 向量 + 词法 + 本体子图
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  为什么现代知识库必须是「混合 RAG + 本体约束」？
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  纯向量切片擅长模糊语义匹配，但在「否定条件」「时间先后」「多跳关系」上极易失效。将向量库作为第一层候选召回，再由轻量本体子图完成关系推理与 SHACL 合规校验，才是生产级 AI 知识库的稳健形态。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onOpenBrief('guide-graphrag')}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  阅读 GraphRAG 完整实战长文
                </button>
                <button
                  type="button"
                  onClick={() => setActiveColumn('inter-ontology')}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  查看跨本体桥接层 →
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {RAG_PATTERNS.map((item, idx) => (
              <article
                key={item.id}
                className="h-full p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between font-mono text-label-sm">
                    <span className="text-light-secondary font-semibold">{item.badge}</span>
                    <span className="text-light-primary tabular-nums">{item.metric}</span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface">{item.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{item.summary}</p>
                  <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-primary">工程解法</span>
                    <p className="font-body text-body-sm text-light-on-surface mt-1">{item.method}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenCustomBrief({
                      id: item.id,
                      code: `RAG-0${idx + 1}`,
                      cat: item.badge,
                      meta: item.metric,
                      title: item.title,
                      summary: item.summary,
                      points: [
                        `核心痛点：${item.summary}`,
                        `推荐工程落地：${item.method}`,
                        `实测指标改善：${item.metric}`,
                      ],
                    })
                  }
                  className="text-left font-label text-label-md text-light-primary hover:underline pt-3 border-t border-light-outline-variant"
                >
                  展开案例拆解 →
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* COLUMN 3: Agent Memory & W3C Semantic Stack + Open-Source Toolchain */}
      {activeColumn === 'agent-memory' && (
        <>
        <section id="section-semantic-stack" aria-label="Agent 长期记忆与 W3C 语义技术栈" className="flex flex-col gap-6 scroll-mt-24">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-light-outline-variant pb-2">
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                Agent 长期记忆分层与 W3C 语义网技术栈
              </h2>
              <span className="font-mono text-label-sm text-light-secondary">
                RDF 1.2 → RDFS → OWL 2 → 动态本体 → SHACL
              </span>
            </div>

            <div role="tablist" aria-label="语义技术栈层级" className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(STACK_DATA) as Array<keyof typeof STACK_DATA>).map((key) => {
                const item = STACK_DATA[key];
                const active = activeStackKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveStackKey(key)}
                    className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant items-start">
              <div className="lg:col-span-6 flex flex-col gap-3">
                <div className="font-mono text-label-sm text-light-secondary">
                  {stack.badge} · {stack.standard}
                </div>
                <h3 className="font-headline text-headline-sm text-light-on-surface">{stack.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{stack.desc}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-primary">AI 工程价值</span>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{stack.value}</p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-secondary">适用边界</span>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{stack.limit}</p>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                    {stack.codeLabel}
                  </span>
                  <CopyButton
                    text={stack.code}
                    label="复制示例"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm shrink-0"
                  />
                </div>
                <pre className="p-4 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
                  {stack.code}
                </pre>
              </div>
            </div>
          </div>

          {/* Open-Source Ontology & Memory Toolchain Table */}
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">工具 / 引擎</th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">核心标准</th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">Agent 集成亮点</th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">安装命令</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredTools.map((tool) => (
                  <tr key={tool.id} className="hover:bg-light-surface-container-low/60">
                    <td className="py-3 px-4">
                      <div className="font-title text-title-sm text-light-on-surface">{tool.name}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">{tool.subtitle}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-primary">{tool.standard}</td>
                    <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{tool.highlight}</td>
                    <td className="py-3 px-4 text-right">
                      <CopyButton
                        text={tool.cmd}
                        label={tool.btnLabel}
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-label-sm"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="section-kepu-series" aria-label="住院医嘱语义工程互动科普系列" className="flex flex-col gap-5 scroll-mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-light-outline-variant pb-2">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              住院医嘱语义工程 · 互动图解科普系列
            </h2>
            <span className="font-mono text-label-sm text-light-secondary">
              静态 RDF → 运行态本体 → Agent 闭环
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            以"3 床张大爷的一次住院医嘱"为主线的 4 篇可交互科普长图页（场景切换 + SVG 流转动画，新窗口打开），把一本静态临床字典如何长成生产级 Agent 安全闭环一次讲透。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {KEPU_ARTICLES.map((a) => (
              <a
                key={a.href}
                href={`/kepu/${a.href}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary transition-colors flex flex-col gap-2"
              >
                <span className="font-mono text-label-sm text-light-primary">{a.tag}</span>
                <span className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors">
                  {a.title}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">{a.desc}</span>
                <span className="font-label text-label-sm text-light-secondary mt-auto pt-1">
                  {a.meta} · 新窗口打开 ↗
                </span>
              </a>
            ))}
          </div>
        </section>
        </>
      )}

      {/* COLUMN 4: Own WeChat Archive & Battle-Tested Chinese Prompt Library */}
      {activeColumn === 'wechat-prompts' && (
        <>
          <WeChatLinkGrid
            id="section-wechat-archive"
            title="我的微信公众号 · 知识库文章 / 图片 / 视频归档"
            subtitle="仅展示您自有公众号入库的原创或精选整理内容（已自动过滤第三方搬运号），每张配图均唯一。"
            links={ownArchiveLinks}
            searchQuery={searchQuery}
            onOpenPoolManager={onOpenPoolManager}
            emptyHint={
              onOpenPoolManager
                ? '尚未在知识库归档您自己的公众号链接，点击右侧「新增我的公众号链接」即可入库。'
                : '公众号知识库专题文章陆续更新中，敬请期待。'
            }
          />

          <section id="section-prompt-library" aria-label="中文 Prompt 模板库" className="flex flex-col gap-5 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                  实战中文 Prompt 资产库 ({filteredPrompts.length}/{freellmData.prompts.length})
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  免登录一键复制，直接粘贴给 DeepSeek / Gemini / Qwen / GLM 等免费模型使用。
                </p>
              </div>
              <div role="tablist" aria-label="Prompt 分类筛选" className="flex flex-wrap items-center gap-1.5">
                {promptCategories.map((cat) => {
                  const active = promptCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPromptCat(cat)}
                      className={`px-3 py-1 rounded font-label text-label-md transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
                      }`}
                    >
                      {PROMPT_CATEGORY_ZH[cat] || cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {filteredPrompts.map((prompt) => (
                <article
                  key={prompt.id}
                  className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant">
                      <span className="text-light-secondary font-semibold">
                        {PROMPT_CATEGORY_ZH[prompt.category] || prompt.category}
                      </span>
                      <span>{prompt.template.length} 字</span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface">{prompt.title}</h3>
                    <pre className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant whitespace-pre-wrap line-clamp-5">
                      {prompt.template}
                    </pre>
                  </div>
                  <footer className="flex items-center justify-end pt-2.5 border-t border-light-outline-variant">
                    <CopyButton
                      text={prompt.template}
                      label="复制 Prompt"
                      copiedLabel="已复制模板"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    />
                  </footer>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Always-accessible Core Long-Form Reading Cards (Unique Editorial SVG Covers) */}
      <section aria-label="核心本体与知识库深度专题" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            知识库核心原创长文导读
          </h2>
          <span className="font-mono text-label-sm text-light-on-surface-variant">
            3 篇必读 · 覆盖跨本体、时空演进与 GraphRAG
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {[
            {
              id: 'guide-enterprise',
              cat: '公理体系',
              duration: '10 分钟',
              title: '重识本体：为什么企业级 AI 离不开显式语义层',
              desc: '对比概率向量检索与形式化本体在业务动词约束、因果审计与权限边界上的本质差异。',
            },
            {
              id: 'guide-dynamic',
              cat: '跨本体与演化',
              duration: '12 分钟',
              title: '动态本体与时空版本控制：应对业务概念漂移',
              desc: '结合 LLM 增量实体抽取与 SHACL 形状校验，在不中断线上 Agent 服务的前提下完成本体热更新。',
            },
            {
              id: 'guide-graphrag',
              cat: '神经符号 RAG',
              duration: '9 分钟',
              title: 'GraphRAG × 本体约束：多跳检索精度提升实践',
              desc: '当向量检索在否定逻辑与跨文档关系上频频失手，轻量级 Schema 抽取如何将维护成本降至 1/5。',
            },
          ].map((guide) => (
            <article
              key={guide.id}
              className="h-full flex flex-col justify-between gap-3.5 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
            >
              <div className="flex flex-col gap-2.5">
                <div className="overflow-hidden rounded border border-light-outline-variant">
                  <EditorialCover
                    cover={columnCovers.get(guide.id)!}
                    alt={guide.title}
                    className="w-full h-32 object-cover"
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant">
                  <span className="text-light-secondary font-semibold">{guide.cat}</span>
                  <span>{guide.duration}</span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">{guide.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{guide.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenBrief(guide.id)}
                className="text-left font-label text-label-md text-light-primary hover:underline pt-2.5 border-t border-light-outline-variant"
              >
                展开阅读要点 →
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive 4-Part Medical Semantic Engineering & Agent Safety Series */}
      <section
        id="section-medical-semantics"
        aria-label="交互式科普连载：一次住院医嘱的完整语义工程"
        className="flex flex-col gap-4 scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-light-outline-variant pb-2">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              交互式科普连载：一次住院医嘱的完整语义工程（4 篇全交互长文）
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              从静态 RDF 临床字典、病房黑话消歧、运行态本体实时拦截到 Agent「大脑 × 双手」安全操作闭环，点击即可站内交互阅读或新标签全屏打开。
            </p>
          </div>
          <span className="font-mono text-label-sm text-light-secondary">
            {filteredMedicalArticles.length} / {MEDICAL_SEMANTIC_ARTICLES.length} 篇交互图解专题
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {filteredMedicalArticles.map((article) => (
            <article
              key={article.id}
              className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/60 transition-colors"
            >
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setActiveHtmlArticle(article)}
                  className="block text-left overflow-hidden rounded border border-light-outline-variant group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <EditorialCover
                    cover={columnCovers.get(article.id)!}
                    alt={article.title}
                    className="w-full h-36 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </button>

                <div className="flex items-center justify-between gap-2 font-mono text-label-sm">
                  <span className="text-light-primary font-semibold">
                    {article.part} · {article.code}
                  </span>
                  <span className="text-light-on-surface-variant tabular-nums">
                    {article.duration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveHtmlArticle(article)}
                  className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary text-balance"
                >
                  {article.shortTitle}
                </button>

                <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                  {article.summary}
                </p>

                <div className="font-mono text-label-sm text-light-secondary">
                  交互模块：{article.interactiveHighlights.join(' · ')}
                </div>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveHtmlArticle(article)}
                    className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-90 font-label text-label-md"
                  >
                    交互阅读全文
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCustomBrief(medicalArticleToBrief(article))}
                    className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
                  >
                    要点速览
                  </button>
                </div>
                <a
                  href={article.htmlPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                >
                  独立页面打开 ↗
                </a>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <AdSenseSlot placement="article" />
      <GeoSummaryBand page="ontology" />

      <HtmlArticleModal
        article={activeHtmlArticle}
        onClose={() => setActiveHtmlArticle(null)}
        onSelectArticle={(next) => setActiveHtmlArticle(next)}
      />
    </>
  );
}
