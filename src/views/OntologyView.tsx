import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { AXIOMS, IMAGES, ONTO_TOOLS, STACK_DATA } from '../data/portalData';
import { OntologyGraphCanvas } from '../components/InteractiveCanvases';
import { CopyButton, ResilientImage } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import type { WeChatLinkEntry } from '../lib/firebase';

const SLICE_INFO: Record<
  0 | 1 | 2,
  { label: string; mobileLabel: string; count: string; triple: string }
> = {
  0: {
    label: 't0 · 初始基础本体 (6 节点)',
    mobileLabel: 't0 · 4 节点',
    count: '8 条三元组',
    triple: ':AgentMemory rdf:type owl:Class ; rdfs:subClassOf :DynamicGraph .',
  },
  1: {
    label: 't1 · 增量概念对齐 (7 节点)',
    mobileLabel: 't1 · 5 节点',
    count: '14 条三元组',
    triple: ':TimeSlice_t1 :alignsConcept :ToolSchema_v2 .',
  },
  2: {
    label: 't2 · OWL 推理物化 (8 节点)',
    mobileLabel: 't2 · 6 节点',
    count: '21 条三元组',
    triple: '[OWL Inferred] :Agent :hasTrustedAccess :RDFTriple .',
  },
};

const EDITORIAL_GUIDES = [
  {
    id: 'guide-enterprise',
    image: IMAGES.ontologyRdf,
    alt: 'RDF 与 OWL 2 DL 公理体系结构图',
    fallback: 'RDF & OWL 2 DL',
    badge: '公理体系',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    duration: '10 分钟',
    title: '重识本体：为什么企业级 AI 离不开显式语义层',
    desc: '对比概率向量检索与形式化本体在业务动词约束、因果审计与权限边界上的本质差异。',
    tags: 'RDF · OWL 2',
  },
  {
    id: 'guide-dynamic',
    image: IMAGES.heroOntology,
    alt: '动态本体时空版本演化示意图',
    fallback: 'Dynamic Ontology',
    badge: '动态本体',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    duration: '12 分钟',
    title: '动态本体与时空版本控制：应对业务概念漂移',
    desc: '结合 LLM 增量实体抽取与 SHACL 形状校验，在不中断线上 Agent 服务的前提下完成本体热更新。',
    tags: 'SHACL · TimeSlice',
  },
  {
    id: 'guide-graphrag',
    image: IMAGES.mcpGit,
    alt: '神经符号融合与 GraphRAG 混合检索架构',
    fallback: 'GraphRAG × Ontology',
    badge: '神经符号',
    badgeClass: 'bg-light-surface-variant text-light-on-surface-variant',
    duration: '9 分钟',
    title: 'GraphRAG × 本体约束：多跳检索精度提升实践',
    desc: '当向量检索在否定逻辑与跨文档关系上频频失手，轻量级 Schema 抽取如何将维护成本降至 1/5。',
    tags: 'GraphRAG · SPARQL',
  },
];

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
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager: () => void;
}) {
  const [graphMode, setGraphMode] = useState<'rdf' | 'rdfs' | 'owl'>('rdf');
  const [timeSlice, setTimeSlice] = useState<0 | 1 | 2>(0);
  const [selectedTriple, setSelectedTriple] = useState<string>(SLICE_INFO[0].triple);
  const [activeStackKey, setActiveStackKey] = useState<keyof typeof STACK_DATA>('rdf');
  const [activeAxiomKey, setActiveAxiomKey] = useState<keyof typeof AXIOMS>('transitive');
  const [promptCat, setPromptCat] = useState<string>('all');

  const handleSliceChange = (slice: 0 | 1 | 2) => {
    setTimeSlice(slice);
    setSelectedTriple(SLICE_INFO[slice].triple);
  };

  const stack = STACK_DATA[activeStackKey];
  const axiom = AXIOMS[activeAxiomKey];
  const sliceMeta = SLICE_INFO[timeSlice];

  const q = searchQuery.trim().toLowerCase();

  // Merge user's live WeChat Official Account link pool with synced daily WeChat articles as archive
  const archiveLinks: WeChatLinkEntry[] = useMemo(() => {
    if (wechatLinks.length > 0) return wechatLinks;
    return freellmData.wechatNews.map((n) => ({
      id: n.id,
      title: n.title,
      summary: n.summary,
      url: n.url,
      coverImage: '',
      mediaType: 'article' as const,
      channel: 'ontology' as const,
      subMenu: 'wechat-archive',
      sourceAccount: n.account,
      tags: n.tags || [],
      status: 'published' as const,
      featured: false,
      authorId: 'freellm-sync',
      createdAtIso: n.publishedAt || '2026-12-16T00:00:00+08:00',
      updatedAtIso: n.publishedAt || '2026-12-16T00:00:00+08:00',
    }));
  }, [wechatLinks]);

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
      {/* Section 1: WeChat Official Account Storage Pool Archive (Articles, Images, Videos) */}
      <WeChatLinkGrid
        id="section-wechat-archive"
        title="微信公众号内容池总归档（文章 · 图片 · 视频链接）"
        subtitle={
          wechatLinks.length > 0
            ? `已接入云端公众号链接池，共 ${wechatLinks.length} 条记录；文章、图片与视频均托管于微信公众号，本站仅存结构化链接。`
            : '当前展示同步自 freellm.top 的公众号精选文章；管理员点击右侧「新增公众号链接」即可将自己公众号的新文章、图片、视频即时入库。'
        }
        links={archiveLinks}
        searchQuery={searchQuery}
        onOpenPoolManager={onOpenPoolManager}
        emptyHint="暂无匹配的公众号归档记录"
      />

      {/* Section 2: Interactive Dark-Tech Ontology Knowledge Graph & Time-Slice Simulator */}
      <section
        id="section-dynamic-graph"
        aria-label="动态本体交互图谱实验室"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left Interactive Graph Canvas (7 cols) */}
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 shadow-lg overflow-hidden min-h-[340px] lg:min-h-[480px]">
          <OntologyGraphCanvas
            graphMode={graphMode}
            timeSlice={timeSlice}
            onSelectTriple={(triple) => setSelectedTriple(triple)}
          />
          <div className="relative z-10 p-4 lg:p-6 flex flex-col justify-between gap-4 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  role="status"
                  className="inline-flex items-center shrink-0 px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container whitespace-nowrap"
                >
                  <span className="font-label text-label-md whitespace-nowrap">动态本体图谱</span>
                </span>
                <span className="hidden lg:inline font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  RDF · RDFS · OWL 2
                </span>
                <span className="lg:hidden font-mono text-mono-sm text-dark-secondary tabular-nums">
                  {sliceMeta.mobileLabel}
                </span>
              </div>
              <div className="hidden lg:flex flex-wrap items-center gap-1.5 pointer-events-auto">
                {(
                  [
                    { id: 'rdf', label: 'RDF 三元组' },
                    { id: 'rdfs', label: 'RDFS 继承' },
                    { id: 'owl', label: 'OWL 推理' },
                  ] as const
                ).map((mode) => {
                  const active = graphMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setGraphMode(mode.id)}
                      className={`px-2.5 py-1 rounded font-label text-label-md transition-colors duration-state-change ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface border border-dark-outline-variant'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 my-auto max-w-lg">
              <span className="hidden lg:inline font-mono text-mono-sm text-dark-secondary">
                AI KNOWLEDGE HUB · 公众号知识池 × 语义本体图谱
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                AI 知识库：从静态 RDF/OWL 到动态本体演化
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                切换语义层级、点击画布节点或时间切片，观察 Agent 记忆图谱如何通过公理推理自动补全隐含关系。
              </p>
            </div>

            {/* Interactive Time-Slice Evolution Bar */}
            <div className="flex flex-col gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="hidden lg:flex items-center gap-2">
                  <span className="font-label text-label-md text-dark-on-surface">
                    时空演化切片：
                  </span>
                  <span className="font-mono text-mono-sm text-dark-secondary tabular-nums">
                    {sliceMeta.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { slice: 0 as const, label: 't0' },
                      { slice: 1 as const, label: 't1 增量对齐' },
                      { slice: 2 as const, label: 't2 OWL 推理' },
                    ]
                  ).map((item) => {
                    const active = timeSlice === item.slice;
                    return (
                      <button
                        key={item.slice}
                        type="button"
                        onClick={() => handleSliceChange(item.slice)}
                        className={`px-2.5 py-1 rounded font-mono text-mono-sm transition-colors ${
                          active
                            ? 'bg-dark-secondary text-dark-on-secondary'
                            : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="px-3 py-2 rounded bg-dark-surface-container/90 border border-dark-outline-variant flex items-center justify-between gap-3">
                <code className="font-mono text-mono-sm text-dark-primary truncate">
                  {selectedTriple}
                </code>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant shrink-0 tabular-nums">
                  {sliceMeta.count}
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Right Live Reasoning & Triple Simulator (5 cols) */}
        <aside
          aria-label="实时公理推理模拟器"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-5 lg:p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full bg-light-secondary"
                role="status"
                aria-label="推理机就绪"
              />
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                实时推理与校验模拟器
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-secondary">OWL 2 RL</span>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-light-on-surface-variant">
              选择要激活的本体公理规则：
            </span>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(AXIOMS) as Array<keyof typeof AXIOMS>).map((key) => {
                const item = AXIOMS[key];
                const active = activeAxiomKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveAxiomKey(key)}
                    className={`px-3 py-1.5 rounded font-mono text-mono-sm transition-colors duration-state-change ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              输入事实三元组 (Explicit Triples)
            </span>
            <pre className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface overflow-x-auto">
              {axiom.input}
            </pre>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-secondary">
                推理机自动补全 / 校验结果
              </span>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                {axiom.latency}
              </span>
            </div>
            <pre className="p-3 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto">
              {axiom.output}
            </pre>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              当前二级栏目：{activeSubMenu || 'wechat-archive'}
            </span>
            <CopyButton
              text={`${axiom.input}\n\n${axiom.output}`}
              label="复制规则"
              icon="content_copy"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-label text-label-md transition-colors duration-state-change shrink-0"
            />
          </div>
        </aside>
      </section>

      {/* Section 3: Real Synced Chinese Prompt Library from xdguo-design/freellm */}
      <section
        id="section-prompt-library"
        aria-label="中文 Prompt 模板库"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              FreeLLM 实战中文 Prompt 模板库 ({filteredPrompts.length}/{freellmData.prompts.length})
            </h2>
            <span className="hidden md:inline font-mono text-mono-sm text-light-secondary">
              免登录一键复制 · 直接粘贴给任意免费模型
            </span>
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
                  className={`px-3 py-1 rounded-full font-label text-label-md transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {PROMPT_CATEGORY_ZH[cat] || cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPrompts.length === 0 ? (
          <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            未找到匹配的 Prompt 模板。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredPrompts.map((prompt) => (
              <article
                key={prompt.id}
                className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      {PROMPT_CATEGORY_ZH[prompt.category] || prompt.category}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {prompt.id}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface">{prompt.title}</h3>
                  <pre className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant whitespace-pre-wrap line-clamp-5">
                    {prompt.template}
                  </pre>
                </div>
                <footer className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    {prompt.template.length} 字
                  </span>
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
        )}
      </section>

      {/* Section 4: W3C Semantic Stack Interactive Explorer */}
      <section
        id="section-semantic-stack"
        aria-label="W3C 语义网技术栈分层解析"
        className="flex flex-col gap-4 lg:gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            语义网技术栈精讲：RDF → RDFS → OWL → 动态本体
          </h2>
          <span className="hidden lg:inline font-label text-label-md text-light-primary">
            点击标签切换层级规范与代码示例
          </span>
        </div>

        <div className="flex flex-col gap-4 lg:gap-5">
          <div
            role="tablist"
            aria-label="语义技术栈层级"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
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
                  className={`inline-flex items-center gap-1.5 px-3.5 lg:px-4 py-1.5 lg:py-2 rounded-full lg:rounded whitespace-nowrap transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                  }`}
                >
                  <span
                    className="hidden lg:inline material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-md lg:text-label-lg">
                    <span className="lg:hidden">{item.shortLabel}</span>
                    <span className="hidden lg:inline">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 p-4 lg:p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm items-start">
            <div className="lg:col-span-6 flex flex-col gap-3">
              <div className="flex items-center justify-between lg:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {stack.badge}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {stack.standard}
                </span>
              </div>
              <h3 className="font-headline text-title-md lg:text-headline-sm text-light-on-surface font-bold lg:font-semibold">
                {stack.title}
              </h3>
              <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant text-pretty">
                {stack.desc}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <span className="font-label text-label-md text-light-primary">AI 工程价值</span>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {stack.value}
                  </p>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <span className="font-label text-label-md text-light-secondary">适用边界</span>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {stack.limit}
                  </p>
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-md transition-colors duration-state-change shrink-0"
                />
              </div>
              <pre className="p-3.5 lg:p-4 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
                {stack.code}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Deep-Dive Editorial Guides with Cover Images & Summary Drawer Triggers */}
      <section aria-label="本体深度专题导读" className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            核心理论与工程落地长文
          </h2>
          <span className="hidden lg:inline font-label text-label-md text-light-primary">
            点击要点摘要快速浏览提炼结论
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {EDITORIAL_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="h-full flex flex-col justify-between gap-4 p-4 lg:p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
            >
              <div className="flex flex-col gap-3">
                <ResilientImage
                  src={guide.image}
                  alt={guide.alt}
                  fallbackLabel={guide.fallback}
                  className="w-full h-36 lg:h-40 object-cover rounded border border-light-outline-variant"
                />
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${guide.badgeClass}`}
                  >
                    {guide.badge}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {guide.duration}
                  </span>
                </div>
                <h3 className="font-title text-title-md lg:text-title-lg text-light-on-surface text-balance">
                  {guide.title}
                </h3>
                <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant text-pretty">
                  {guide.desc}
                </p>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {guide.tags}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenBrief(guide.id)}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  展开要点摘要
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Open-Source Ontology & GraphRAG Toolchain Matrix */}
      <section aria-label="开源本体工具链与推理引擎对比" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            开源本体引擎与 AI 工具链速查表
          </h2>
          <span className="hidden sm:inline font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            支持本地部署与 MCP 挂载
          </span>
        </div>

        <div className="hidden md:block rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  工具 / 引擎
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  核心标准
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  AI / Agent 集成亮点
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  开源协议
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  安装命令
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredTools.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    未找到匹配「{searchQuery}」的本体工具或引擎。
                  </td>
                </tr>
              ) : (
                filteredTools.map((tool) => (
                  <tr
                    key={tool.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-title text-title-sm text-light-on-surface">
                        {tool.name}
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {tool.subtitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-primary">
                      {tool.standard}
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">
                      {tool.highlight}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-secondary">
                      {tool.license}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <CopyButton
                        text={tool.cmd}
                        label={tool.btnLabel}
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-mono text-mono-sm text-light-on-surface"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden rounded-md bg-light-surface-container-lowest border border-light-outline-variant divide-y divide-light-outline-variant">
          {filteredTools.length === 0 ? (
            <div className="p-4 text-center font-body text-body-sm text-light-on-surface-variant">
              未找到匹配「{searchQuery}」的本体工具。
            </div>
          ) : (
            filteredTools.map((tool) => (
              <div key={tool.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-title text-title-sm text-light-on-surface">
                    {tool.name}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {tool.mobileSub}
                  </span>
                </div>
                <CopyButton
                  text={tool.cmd}
                  label={tool.mobileBadge}
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-secondary shrink-0"
                />
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
