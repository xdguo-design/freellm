import React, { useEffect, useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { AXIOMS, ONTO_TOOLS, STACK_DATA, type BriefItem } from '../data/portalData';
import {
  filterUserOwnWeChatLinks,
  ORIGINAL_HOME_POSTS,
  originalPostToBrief,
} from '../data/originalContent';
import {
  SJ_HERO_IMAGES,
  SJ_KB_ARTICLES,
  SJ_KB_TERMS,
  type SjKbTerm,
} from '../data/sjGalleryData';
import { OntologyGraphCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { SectionNav } from '../components/SectionNav';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { HtmlArticleModal } from '../components/HtmlArticleModal';
import {
  MEDICAL_SEMANTIC_ARTICLES,
  medicalArticleToBrief,
  type MedicalSemanticArticle,
} from '../data/medicalSeries';
import {
  assignUniqueCovers,
  BESPOKE_IMAGES,
  COVER_LEGACY_IMAGES,
  SKILL_SHOWCASE_IMAGES,
} from '../utils/mediaRegistry';
import type { WeChatLinkEntry } from '../lib/firebase';

type KnowledgeColumnId = 'inter-ontology' | 'rag-graphrag' | 'agent-memory' | 'wechat-prompts';

const KNOWLEDGE_COLUMNS: Array<{
  id: KnowledgeColumnId;
  num: string;
  title: string;
  shortTitle: string;
  subtitle: string;
}> = [
  { id: 'inter-ontology', num: '栏目 01', title: '本体建模与跨本体映射', shortTitle: '跨本体映射', subtitle: 'OWL/SKOS/SHACL 语义桥接与确定性推理' },
  { id: 'rag-graphrag', num: '栏目 02', title: 'RAG 与 GraphRAG 混合检索', shortTitle: 'RAG / GraphRAG', subtitle: 'BM25 + 向量 + 本体子图混合召回与幻觉拦截' },
  { id: 'agent-memory', num: '栏目 03', title: 'Agent 长期记忆与语义栈', shortTitle: 'Agent 记忆', subtitle: '记忆分层、validAt 时间切片与 W3C 技术栈' },
  { id: 'wechat-prompts', num: '栏目 04', title: '公众号归档与 Prompt 资产', shortTitle: '公众号与 Prompt', subtitle: '自有公众号知识归档 + 12 套中文实战模板' },
];

const RAG_STACK_ROWS = [
  { stack: 'Dify', scene: '快速验证 & 可视化工作流', pdf: '良好', cost: '低 · Docker 一键' },
  { stack: 'RAGFlow', scene: '复杂 PDF 表格与扫描件', pdf: '极佳 (版面还原)', cost: '中 · 需独立内存' },
  { stack: 'Qdrant + BGE-M3', scene: '高并发强权限业务自研', pdf: '自接 MinerU', cost: '中高 · 灵活可控' },
  { stack: 'GraphRAG + 本体', scene: '跨多文档多跳推理与审计', pdf: '配合结构化抽取', cost: '高 · 精准低幻觉' },
];

const ROLLOUT_STEPS = [
  { num: '01', title: '挑高频有标准答案的场景', desc: '先从 IT 报修、HR 制度或售后工单切入，避免一上来做全公司大杂烩。' },
  { num: '02', title: '文档清洗与父子切片', desc: 'PDF 表格还原为 Markdown，附加生效日期与部门 Metadata 标签。' },
  { num: '03', title: '双路召回 + 强制溯源', desc: 'BM25 + 向量召回后再 Rerank，每句回答绑定原文段落出处。' },
  { num: '04', title: '50 条黄金集持续回归', desc: '每次改模型或切片参数都跑召回率与忠实度评测，拒答优于瞎编。' },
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
  { id: 'rag-negation', title: '解决纯向量检索的「否定逻辑失效」', badge: 'RAG 避坑', metric: '多跳准确率 +34%', summary: '用户问「哪些免费模型不需要海外手机号且不限制国内直连」，纯向量往往召回包含「海外手机号」字样的反例。', method: '先用轻量 RDFS/属性图谱过滤结构化谓词（accessRegion = china），再对剩余候选做 Dense + BM25 精排。' },
  { id: 'rag-graphrag', title: '轻量 GraphRAG × 本体 Schema 抽取', badge: 'GraphRAG', metric: '维护成本降为 1/5', summary: '无 Schema 自由抽取图谱会产生大量同义碎片节点（如「Gemini」「谷歌模型」「AI Studio」各自孤立）。', method: '限定 6 个核心实体类与 8 条标准关系谓词，写入前用 owl:sameAs / skos:altLabel 归并，大幅提升跨文档推理连贯性。' },
  { id: 'rag-eval-loop', title: 'RAG 评测三件套：Recall@k、忠实度与引用核验', badge: '评测闭环', metric: '幻觉率下降 62%', summary: '很多团队上线 RAG 后只凭感觉调 chunk_size，无法区分到底是「没召回」还是「模型乱编」。', method: '拆分检索召回率（Context Recall）与答案忠实度（Faithfulness）双指标，并用 SHACL 核验数值与日期字段。' },
];

const SLICE_INFO: Record<0 | 1 | 2, { label: string; count: string; triple: string }> = {
  0: { label: 't0 · 初始领域本体 (6 节点)', count: '8 条三元组', triple: ':AgentMemory rdf:type owl:Class ; rdfs:subClassOf :DynamicGraph .' },
  1: { label: 't1 · 跨本体桥接对齐 (7 节点)', count: '14 条三元组', triple: 'm:ToolCapableModel owl:equivalentClass a:ExecutableMCPBackend .' },
  2: { label: 't2 · OWL 跨界推理物化 (8 节点)', count: '21 条三元组', triple: '[OWL Inferred] :Agent :hasTrustedAccess :VerifiedFreeModel .' },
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
  const [termCat, setTermCat] = useState<'all' | SjKbTerm['category']>('all');
  const [termQuery, setTermQuery] = useState('');
  const [activeTerm, setActiveTerm] = useState<SjKbTerm | null>(null);
  const [activeKbArticle, setActiveKbArticle] = useState<(typeof SJ_KB_ARTICLES)[number] | null>(null);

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
    else if (activeSubMenu === 'semantic-stack') setActiveColumn('agent-memory');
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
  const activeBridge = INTER_ONTOLOGY_BRIDGES.find((b) => b.id === activeBridgeId) || INTER_ONTOLOGY_BRIDGES[0];

  const q = searchQuery.trim().toLowerCase();
  const tq = (termQuery || searchQuery).trim().toLowerCase();

  const filteredTerms = SJ_KB_TERMS.filter((term) => {
    const catOk = termCat === 'all' || term.category === termCat;
    const searchOk = !tq || `${term.title} ${term.tag} ${term.summary}`.toLowerCase().includes(tq);
    return catOk && searchOk;
  });

  const ownArchiveLinks = useMemo(() => filterUserOwnWeChatLinks(wechatLinks), [wechatLinks]);

  const columnCovers = useMemo(
    () =>
      assignUniqueCovers(
        [
          { id: 'onto-bridge-cover', title: '跨本体语义桥接与对齐 OWL SKOS', categoryLabel: 'INTER-ONTOLOGY' },
          { id: 'rag-hybrid-cover', title: 'RAG 与 GraphRAG 混合检索', categoryLabel: 'HYBRID RAG' },
          { id: 'guide-enterprise', title: '企业显式语义层 OWL 2', categoryLabel: 'OWL 2 DL' },
          { id: 'guide-dynamic', title: '动态本体与时空切片 RDF', categoryLabel: 'TEMPORAL' },
          { id: 'guide-graphrag', title: 'GraphRAG 神经符号检索', categoryLabel: 'GRAPHRAG' },
          ...MEDICAL_SEMANTIC_ARTICLES.map((item) => ({ id: item.id, title: item.shortTitle, categoryLabel: item.part })),
        ],
        {
          'onto-bridge-cover': BESPOKE_IMAGES.ontologyBridge,
          'rag-hybrid-cover': BESPOKE_IMAGES.ragHybrid,
          'guide-enterprise': COVER_LEGACY_IMAGES.ontologyStudio,
          'guide-dynamic': SKILL_SHOWCASE_IMAGES.crystalRefraction,
          'guide-graphrag': COVER_LEGACY_IMAGES.ragStudio,
          'med-01-static-rdf': BESPOKE_IMAGES.med01StaticRdf,
          'med-02-synonym-disambiguation': BESPOKE_IMAGES.med02SynonymDisambig,
          'med-03-runtime-ontology': BESPOKE_IMAGES.med03RuntimeOntology,
          'med-04-agent-closed-loop': BESPOKE_IMAGES.med04AgentSafety,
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
    const searchOk = !q || `${p.title} ${p.category} ${p.description} ${p.template}`.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const filteredTools = ONTO_TOOLS.filter(
    (t) => !q || `${t.name} ${t.subtitle} ${t.standard} ${t.highlight} ${t.license} ${t.cmd}`.toLowerCase().includes(q)
  );

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* SJ.HTML Knowledge Base Dual-Column Hero */}
      <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-light-secondary">
              <span>知识库 · 术语词典与企业级语义工程</span>
              <span aria-hidden="true">·</span>
              <span>4 大专题 · 4 篇医疗交互连载</span>
            </div>
            <h1 className="font-headline text-3xl lg:text-[2.45rem] leading-tight text-light-on-surface tracking-tight text-balance">
              把晦涩的 AI 概念讲成大白话，再往深处走
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-xl">
              顶部是零门槛术语词典与 RAG 选型对比表；向下进入完整的跨本体桥接实验室、动态图谱推演、医疗语义工程 4 篇交互长文与 Prompt 模板库。
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('section-kb-columns')}
                className="px-4 py-2 rounded-lg bg-light-primary text-white font-label text-xs whitespace-nowrap"
              >
                进入本体与 RAG 实验室 ↓
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-medical-semantics')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                医疗语义工程 4 篇连载 ↓
              </button>
              {onOpenPoolManager && (
                <button
                  type="button"
                  onClick={onOpenPoolManager}
                  className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
                >
                  归档我的公众号文章
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-3 border-t border-sj-outline-variant/70">
            <input
              type="search"
              value={termQuery}
              onChange={(e) => setTermQuery(e.target.value)}
              placeholder="搜词条：本体 / GraphRAG / 切片 / PRD..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-sj-outline-variant text-xs font-body text-light-on-surface focus:outline-none focus:border-light-primary"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'ontology', label: '本体与图谱' },
                  { id: 'rag', label: 'RAG 检索' },
                  { id: 'build', label: '建站基础' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTermCat(tab.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-label border whitespace-nowrap ${
                    termCat === tab.id
                      ? 'bg-light-on-surface text-white border-light-on-surface'
                      : 'bg-white text-light-on-surface-variant border-sj-outline-variant'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-sj-surface-low">
          <img
            src={SJ_HERO_IMAGES.knowledge}
            alt="AI 术语词典、本体建模与知识图谱"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Plain-Language Dictionary Grid */}
      <div className="sticky top-[60px] md:top-[64px] z-40"><SectionNav ariaLabel="本体知识库目录" items={[{id:'section-glossary',label:'术语大白话',hot:true},{id:'section-kb-columns',label:'知识库实验室'},{id:'section-rag-graphrag',label:'RAG 实战'},{id:'section-semantic-stack',label:'语义技术栈'},{id:'section-prompt-library',label:'Prompt 库'},{id:'section-medical-semantics',label:'医疗语义连载'}]} /></div>
      <section id="section-glossary" aria-label="AI 术语大白话词典" className="scroll-mt-32 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {filteredTerms.map((term) => (
          <article
            key={term.id}
            onClick={() => setActiveTerm(term)}
            className="cursor-pointer h-full p-4 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant hover:border-light-primary transition-colors flex flex-col justify-between gap-2.5 shadow-sm"
          >
            <div>
              <span className="font-mono text-[10px] text-light-secondary">{term.tag}</span>
              <h2 className="font-title text-sm text-light-on-surface mt-1">{term.title}</h2>
              <p className="font-body text-xs text-light-on-surface-variant mt-1.5 leading-relaxed">{term.summary}</p>
            </div>
            <span className="font-label text-xs text-light-primary">展开大白话解读 →</span>
          </article>
        ))}
      </section>

      {/* RAG Stack Comparison Table + Enterprise Rollout + 3 Editorial Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
          <div className="border-b border-sj-outline-variant/70 pb-3">
            <h2 className="font-headline text-xl text-light-on-surface">RAG 技术栈选型对比</h2>
            <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
              按团队规模、PDF 复杂度与权限需求选最省事的方案。
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-sj-outline-variant bg-sj-surface-low/80 font-mono text-[11px] text-light-on-surface-variant">
                  <th className="py-2.5 px-3">方案</th>
                  <th className="py-2.5 px-3">最适合场景</th>
                  <th className="py-2.5 px-3">PDF 表格解析</th>
                  <th className="py-2.5 px-3">维护成本</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sj-outline-variant/60">
                {RAG_STACK_ROWS.map((row) => (
                  <tr key={row.stack} className="hover:bg-sj-surface-low/50">
                    <td className="py-3 px-3 font-title text-light-on-surface whitespace-nowrap">{row.stack}</td>
                    <td className="py-3 px-3 font-body text-light-on-surface-variant">{row.scene}</td>
                    <td className="py-3 px-3 font-label text-light-secondary whitespace-nowrap">{row.pdf}</td>
                    <td className="py-3 px-3 font-mono text-light-primary whitespace-nowrap">{row.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-3 shadow-sm">
          <div className="border-b border-sj-outline-variant/70 pb-3">
            <h2 className="font-headline text-xl text-light-on-surface">企业知识库 4 步落地路线</h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {ROLLOUT_STEPS.map((st) => (
              <div key={st.num} className="flex gap-3 p-2.5 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
                <span className="font-mono text-xs font-semibold text-light-primary shrink-0">{st.num}</span>
                <div>
                  <div className="font-title text-xs text-light-on-surface">{st.title}</div>
                  <p className="font-body text-[11px] text-light-on-surface-variant mt-0.5 leading-relaxed">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="知识库精选原创解读" className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {SJ_KB_ARTICLES.map((art) => (
          <article
            key={art.id}
            onClick={() => setActiveKbArticle(art)}
            className="cursor-pointer group h-full rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant hover:border-light-primary overflow-hidden flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="aspect-[16/9] overflow-hidden border-b border-sj-outline-variant/60 bg-sj-surface-low">
                <img
                  src={art.cover}
                  alt={art.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <span className="font-mono text-[10px] text-light-secondary">{art.badge}</span>
                <h3 className="font-title text-sm text-light-on-surface mt-1 leading-snug">{art.title}</h3>
                <p className="font-body text-xs text-light-on-surface-variant mt-1.5 leading-relaxed line-clamp-2">{art.desc}</p>
              </div>
            </div>
            <footer className="px-4 py-2.5 border-t border-sj-outline-variant/60 bg-sj-surface-low/50 text-xs font-label text-light-primary">
              阅读要点 →
            </footer>
          </article>
        ))}
      </section>

      {/* Preserved 4-Column Interactive Ontology & Semantic Lab */}
      <section id="section-kb-columns" aria-label="AI 多栏目知识库实验室" className="flex flex-col gap-5 scroll-mt-24">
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
                className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 shadow-sm ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest/95 text-light-on-surface border-sj-outline-variant hover:border-light-primary'
                }`}
              >
                <span className={`font-mono text-[11px] ${active ? 'text-light-on-primary/80' : 'text-light-secondary'}`}>
                  {col.num}
                </span>
                <span className="font-title text-sm leading-snug">{col.shortTitle}</span>
                <span className={`font-body text-xs line-clamp-2 ${active ? 'text-light-on-primary/85' : 'text-light-on-surface-variant'}`}>
                  {col.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {activeColumn === 'inter-ontology' && (
        <>
          <section
            id="section-dynamic-graph"
            aria-label="跨本体映射与对齐实验室"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
          >
            <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col justify-between gap-4 shadow-sm">
              <div className="flex flex-col gap-3">
                <div className="overflow-hidden rounded-lg border border-light-outline-variant">
                  <EditorialCover
                    cover={columnCovers.get('onto-bridge-cover')!}
                    alt="多本体之间的跨领域语义桥接结构"
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="font-mono text-label-sm text-light-secondary">INTER-ONTOLOGY ALIGNMENT</div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  当企业拥有多套本体：如何让本体之间互联互通？
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  选择三组跨本体桥接场景，查看 OWL 等价类、SKOS 映射与 SHACL 护栏如何打通不同领域本体。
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
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <div className="font-title text-xs">{bridge.pair}</div>
                      <div className={`font-mono text-[11px] mt-0.5 ${active ? 'text-light-on-primary/80' : 'text-light-secondary'}`}>
                        {bridge.relation}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">{activeBridge.pair}</h3>
                  <span className="font-mono text-label-sm text-light-primary">{activeBridge.relation}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-sj-surface-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-tertiary">跨本体语义冲突</span>
                    <p className="font-body text-body-sm text-light-on-surface mt-1">{activeBridge.problem}</p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-sj-surface-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-secondary">桥接映射方案</span>
                    <p className="font-body text-body-sm text-light-on-surface mt-1">{activeBridge.solution}</p>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-white hover:border-light-primary font-label text-label-sm"
                    />
                  </div>
                  <pre className="p-4 rounded-lg bg-terminal-bg text-on-terminal font-mono text-mono-sm overflow-x-auto leading-relaxed">
                    {activeBridge.turtle}
                  </pre>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <span className="font-body text-xs text-light-on-surface-variant">
                  配合下方动态图谱与 OWL 推理模拟器验证跨界物化结果
                </span>
                <button
                  type="button"
                  onClick={() => onOpenBrief('guide-dynamic')}
                  className="font-label text-xs text-light-primary hover:underline"
                >
                  阅读动态本体长文 →
                </button>
              </div>
            </div>
          </section>

          <section aria-label="动态本体图谱与公理推理实验" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-7 relative flex flex-col justify-between rounded-xl bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[380px]">
              <OntologyGraphCanvas
                graphMode={graphMode}
                timeSlice={timeSlice}
                onSelectTriple={(triple) => setSelectedTriple(triple)}
              />
              <div className="relative z-10 p-5 flex flex-col justify-between gap-4 flex-1 pointer-events-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-dark-secondary">动态本体图谱 · {sliceMeta.label}</span>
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
                        className={`px-2.5 py-1 rounded font-label text-xs ${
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
                    <span className="font-label text-xs text-dark-on-surface">切换时空演化切片：</span>
                    <div className="flex items-center gap-1.5">
                      {[
                        { slice: 0 as const, label: 't0 初始' },
                        { slice: 1 as const, label: 't1 跨本体对齐' },
                        { slice: 2 as const, label: 't2 OWL 物化' },
                      ].map((item) => (
                        <button
                          key={item.slice}
                          type="button"
                          onClick={() => handleSliceChange(item.slice)}
                          className={`px-2.5 py-1 rounded font-mono text-xs ${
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
                    <code className="font-mono text-xs text-dark-primary truncate">{selectedTriple}</code>
                    <span className="font-mono text-[11px] text-dark-on-surface-variant shrink-0 tabular-nums">{sliceMeta.count}</span>
                  </div>
                </div>
              </div>
            </article>

            <aside aria-label="实时公理推理模拟器" className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 gap-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h3 className="font-headline text-headline-sm text-light-on-surface">实时公理推理与 SHACL 校验</h3>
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
                      className={`px-2.5 py-1.5 rounded font-mono text-xs transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-white text-light-on-surface-variant border border-light-outline-variant'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-xs text-light-on-surface-variant">输入显式三元组</span>
                <pre className="p-3 rounded-lg bg-sj-surface-low border border-light-outline-variant font-mono text-xs text-light-on-surface overflow-x-auto">
                  {axiom.input}
                </pre>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs text-light-secondary">推理机物化 / 拦截输出</span>
                  <span className="font-mono text-xs text-light-secondary tabular-nums">{axiom.latency}</span>
                </div>
                <pre className="p-3 rounded-lg bg-terminal-bg text-on-terminal font-mono text-xs overflow-x-auto">
                  {axiom.output}
                </pre>
              </div>
              <div className="flex justify-end pt-2 border-t border-light-outline-variant">
                <CopyButton
                  text={`${axiom.input}\n\n${axiom.output}`}
                  label="复制公理示例"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-white hover:border-light-primary font-label text-xs"
                />
              </div>
            </aside>
          </section>
        </>
      )}

      {activeColumn === 'rag-graphrag' && (
        <section id="section-rag-graphrag" aria-label="RAG 与 GraphRAG 工程实战" className="flex flex-col gap-6 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-sj-outline-variant bg-light-surface-container-lowest/95 flex flex-col">
              <EditorialCover
                cover={columnCovers.get('rag-hybrid-cover')!}
                alt="Hybrid RAG 与 GraphRAG 多层混合检索架构"
                className="w-full h-56 lg:h-full object-cover flex-1"
              />
            </div>
            <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-label-sm text-light-secondary">HYBRID RETRIEVAL · 向量 + 词法 + 本体子图</span>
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
                  className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-xs"
                >
                  阅读 GraphRAG 完整实战长文
                </button>
                <button
                  type="button"
                  onClick={() => setActiveColumn('inter-ontology')}
                  className="font-label text-xs text-light-primary hover:underline"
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
                className="h-full p-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between font-mono text-label-sm">
                    <span className="text-light-secondary font-semibold">{item.badge}</span>
                    <span className="text-light-primary tabular-nums">{item.metric}</span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface">{item.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{item.summary}</p>
                  <div className="p-3 rounded-lg bg-sj-surface-low border border-light-outline-variant">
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
                      points: [`核心痛点：${item.summary}`, `推荐工程落地：${item.method}`, `实测指标改善：${item.metric}`],
                    })
                  }
                  className="text-left font-label text-xs text-light-primary hover:underline pt-3 border-t border-light-outline-variant"
                >
                  展开案例拆解 →
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeColumn === 'agent-memory' && (
        <section id="section-semantic-stack" aria-label="Agent 长期记忆与 W3C 语义技术栈" className="flex flex-col gap-6 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm">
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
                    className={`px-3.5 py-1.5 rounded font-label text-xs whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-white text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 rounded-lg bg-white border border-light-outline-variant items-start">
              <div className="lg:col-span-6 flex flex-col gap-3">
                <div className="font-mono text-label-sm text-light-secondary">
                  {stack.badge} · {stack.standard}
                </div>
                <h3 className="font-headline text-headline-sm text-light-on-surface">{stack.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{stack.desc}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-sj-surface-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-primary">AI 工程价值</span>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{stack.value}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-sj-surface-low border border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-secondary">适用边界</span>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{stack.limit}</p>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">{stack.codeLabel}</span>
                  <CopyButton
                    text={stack.code}
                    label="复制示例"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-white font-label text-label-sm shrink-0"
                  />
                </div>
                <pre className="p-4 rounded-lg bg-terminal-bg text-on-terminal font-mono text-mono-sm overflow-x-auto leading-relaxed">
                  {stack.code}
                </pre>
              </div>
            </div>
          </div>

          <div className="rounded-md bg-white border border-light-outline-variant overflow-x-auto">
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
      )}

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

          <section id="section-prompt-library" aria-label="中文 Prompt 模板库" className="flex flex-col gap-5 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm">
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
                {promptCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={promptCat === cat}
                    onClick={() => setPromptCat(cat)}
                    className={`px-3 py-1 rounded font-label text-xs transition-colors ${
                      promptCat === cat
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-white text-light-on-surface-variant border border-light-outline-variant'
                    }`}
                  >
                    {PROMPT_CATEGORY_ZH[cat] || cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {filteredPrompts.map((prompt) => (
                <article
                  key={prompt.id}
                  className="h-full flex flex-col justify-between gap-3 p-4 rounded-lg bg-white border border-light-outline-variant"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant">
                      <span className="text-light-secondary font-semibold">
                        {PROMPT_CATEGORY_ZH[prompt.category] || prompt.category}
                      </span>
                      <span>{prompt.template.length} 字</span>
                    </div>
                    <h3 className="font-title text-sm text-light-on-surface">{prompt.title}</h3>
                    <pre className="p-3 rounded bg-sj-surface-low border border-light-outline-variant font-body text-xs text-light-on-surface-variant whitespace-pre-wrap line-clamp-5">
                      {prompt.template}
                    </pre>
                  </div>
                  <footer className="flex items-center justify-end pt-2.5 border-t border-light-outline-variant">
                    <CopyButton
                      text={prompt.template}
                      label="复制 Prompt"
                      copiedLabel="已复制模板"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-xs"
                    />
                  </footer>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Always-accessible Core Long-Form Reading Cards */}
      <section aria-label="核心本体与知识库深度专题" className="flex flex-col gap-4 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm">
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">知识库核心原创长文导读</h2>
          <span className="font-mono text-label-sm text-light-on-surface-variant">
            3 篇必读 · 覆盖跨本体、时空演进与 GraphRAG
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {[
            { id: 'guide-enterprise', cat: '公理体系', duration: '10 分钟', title: '重识本体：为什么企业级 AI 离不开显式语义层', desc: '对比概率向量检索与形式化本体在业务动词约束、因果审计与权限边界上的本质差异。' },
            { id: 'guide-dynamic', cat: '跨本体与演化', duration: '12 分钟', title: '动态本体与时空版本控制：应对业务概念漂移', desc: '结合 LLM 增量实体抽取与 SHACL 形状校验，在不中断线上 Agent 服务的前提下完成本体热更新。' },
            { id: 'guide-graphrag', cat: '神经符号 RAG', duration: '9 分钟', title: 'GraphRAG × 本体约束：多跳检索精度提升实践', desc: '当向量检索在否定逻辑与跨文档关系上频频失手，轻量级 Schema 抽取如何将维护成本降至 1/5。' },
          ].map((guide) => (
            <article
              key={guide.id}
              className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-white border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onOpenBrief(guide.id)}
                  className="block w-full text-left overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group"
                >
                  <EditorialCover
                    cover={columnCovers.get(guide.id)!}
                    alt={guide.title}
                    className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenBrief(guide.id)}
                      className="text-left font-title text-sm text-light-on-surface hover:text-light-primary line-clamp-1 min-w-0"
                    >
                      {guide.title}
                    </button>
                    <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap tabular-nums">
                      {guide.cat} · {guide.duration}
                    </span>
                  </div>
                  <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">{guide.desc}</p>
                </div>
              </div>
              <footer className="px-4 py-2.5 bg-light-surface-container-low/45 border-t border-light-outline-variant/75">
                <button
                  type="button"
                  onClick={() => onOpenBrief(guide.id)}
                  className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
                >
                  展开阅读要点 →
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive 4-Part Medical Semantic Engineering Series */}
      <section
        id="section-medical-semantics"
        aria-label="交互式科普连载：一次住院医嘱的完整语义工程"
        className="flex flex-col gap-4 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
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
              className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-white border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setActiveHtmlArticle(article)}
                  className="block w-full text-left overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group"
                >
                  <EditorialCover
                    cover={columnCovers.get(article.id)!}
                    alt={article.title}
                    className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveHtmlArticle(article)}
                      className="text-left font-title text-sm text-light-on-surface hover:text-light-primary line-clamp-1 min-w-0"
                    >
                      {article.shortTitle}
                    </button>
                    <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap tabular-nums">
                      {article.part} · {article.duration}
                    </span>
                  </div>
                  <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">{article.summary}</p>
                </div>
              </div>
              <footer className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-light-surface-container-low/45 border-t border-light-outline-variant/75">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveHtmlArticle(article)}
                    className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-90 font-label text-xs whitespace-nowrap"
                  >
                    交互阅读全文
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCustomBrief(medicalArticleToBrief(article))}
                    className="font-label text-xs text-light-on-surface-variant hover:text-light-primary whitespace-nowrap"
                  >
                    要点速览
                  </button>
                </div>
                <a
                  href={article.htmlPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-xs text-light-secondary hover:underline whitespace-nowrap"
                >
                  独立页面打开 ↗
                </a>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <AdSenseSlot placement="article" />
      {(() => {
        const ontologyOriginalPosts = ORIGINAL_HOME_POSTS.filter((p) => p.channel === 'ontology');
        if (ontologyOriginalPosts.length === 0) return null;
        return (
          <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-4 shadow-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              本体与 Hybrid RAG 原创专题
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ontologyOriginalPosts.map((post, idx) => (
                <article
                  key={post.id}
                  className="rounded-lg bg-white border border-sj-outline-variant p-4 flex flex-col justify-between gap-2.5 hover:border-light-primary transition-colors"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-secondary">
                      {post.originLabel} · {post.readMinutes} 分钟阅读
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                      {post.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {post.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCustomBrief(originalPostToBrief(post, idx))}
                    className="self-start font-label text-label-sm text-light-primary hover:underline"
                  >
                    展开全文摘要 →
                  </button>
                </article>
              ))}
            </div>
          </section>
        );
      })()}


      <HtmlArticleModal
        article={activeHtmlArticle}
        onClose={() => setActiveHtmlArticle(null)}
        onSelectArticle={(next) => setActiveHtmlArticle(next)}
      />

      {/* Dictionary Term Detail Modal */}
      {activeTerm && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeTerm.title}
          onClick={() => setActiveTerm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-sj-outline-variant shadow-2xl p-6 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] text-light-secondary">{activeTerm.tag}</span>
                <h3 className="font-headline text-xl text-light-on-surface mt-1">{activeTerm.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                aria-label="关闭弹窗"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant">{activeTerm.summary}</p>
            <div className="flex flex-col gap-2">
              {activeTerm.detail.map((p, i) => (
                <p key={i} className="font-body text-sm text-light-on-surface leading-relaxed p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* KB Editorial Article Modal */}
      {activeKbArticle && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeKbArticle.title}
          onClick={() => setActiveKbArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-sj-outline-variant shadow-2xl overflow-hidden"
          >
            <div className="aspect-[16/9] bg-sj-surface-low overflow-hidden">
              <img
                src={activeKbArticle.cover}
                alt={activeKbArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] text-light-secondary">{activeKbArticle.badge}</span>
                  <h3 className="font-headline text-xl text-light-on-surface mt-1">{activeKbArticle.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveKbArticle(null)}
                  className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                  aria-label="关闭弹窗"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              {activeKbArticle.paragraphs.map((p, i) => (
                <p key={i} className="font-body text-sm text-light-on-surface leading-relaxed p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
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
