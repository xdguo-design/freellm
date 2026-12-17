import React, { useEffect, useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { EditorialCover } from '../components/EditorialCover';
import { assignUniqueCovers, BESPOKE_IMAGES } from '../utils/mediaRegistry';
import {
  BENCHMARK_MODELS,
  filterActiveLatestOffers,
  rankModelsByWeights,
  SCENARIO_PRESETS,
  type BenchmarkWeights,
  type CustomEvalRecord,
} from '../utils/modelBenchmarks';
import type { BriefItem } from '../data/portalData';
import {
  MODEL_EVAL_DOCS,
  modelEvalDocToBrief,
  type ModelDocCategory,
} from '../data/modelDocs';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import type { WeChatLinkEntry } from '../lib/firebase';

type OfferFilter = 'all' | 'api' | 'open' | 'coding' | 'china';

const CUSTOM_EVAL_STORAGE_KEY = 'freellm_custom_evals_v1';

const DIMENSION_META: Array<{ key: keyof BenchmarkWeights; label: string }> = [
  { key: 'coding', label: '中文编码与重构' },
  { key: 'longContext', label: '长上下文召回' },
  { key: 'toolCall', label: 'Tool Call / MCP' },
  { key: 'speed', label: 'TTFT 与吞吐速度' },
  { key: 'quota', label: '免费额度充裕度' },
];

export function ModelsView({
  searchQuery,
  activeSubMenu,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenCustomBrief?: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
}) {
  const [catFilter, setCatFilter] = useState<OfferFilter>('all');
  const [docCat, setDocCat] = useState<'all' | ModelDocCategory>('all');
  const [presetId, setPresetId] = useState<string>('balanced');
  const [chinaOnlyRank, setChinaOnlyRank] = useState(false);
  const [weights, setWeights] = useState<BenchmarkWeights>(SCENARIO_PRESETS[0].weights);

  // Arena Head-to-Head state
  const [modelAId, setModelAId] = useState<string>(BENCHMARK_MODELS[0].id);
  const [modelBId, setModelBId] = useState<string>(BENCHMARK_MODELS[1].id);

  // User Custom Evaluation Log state
  const [customEvals, setCustomEvals] = useState<CustomEvalRecord[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_EVAL_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CustomEvalRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [evalModelId, setEvalModelId] = useState<string>(BENCHMARK_MODELS[0].id);
  const [evalTask, setEvalTask] = useState('');
  const [evalLatency, setEvalLatency] = useState('280');
  const [evalScore, setEvalScore] = useState('9');
  const [evalPassed, setEvalPassed] = useState(true);
  const [evalNotes, setEvalNotes] = useState('');
  const [evalError, setEvalError] = useState('');

  useEffect(() => {
    if (activeSubMenu === 'all-offers') setCatFilter('all');
    else if (activeSubMenu === 'free-api') setCatFilter('api');
    else if (activeSubMenu === 'china-api') setCatFilter('china');
    else if (activeSubMenu === 'open-weights') setCatFilter('open');
  }, [activeSubMenu]);

  const { active: latestOffers, filteredOutCount } = useMemo(
    () => filterActiveLatestOffers(freellmData.offers),
    []
  );

  const rankedBenchmarks = useMemo(
    () => rankModelsByWeights(BENCHMARK_MODELS, weights, chinaOnlyRank),
    [weights, chinaOnlyRank]
  );

  const modelA = BENCHMARK_MODELS.find((m) => m.id === modelAId) || BENCHMARK_MODELS[0];
  const modelB = BENCHMARK_MODELS.find((m) => m.id === modelBId) || BENCHMARK_MODELS[1];

  const heroCoverMap = useMemo(
    () =>
      assignUniqueCovers(
        [{ id: 'model-bench-hero', title: 'FreeLLM 模型评测实验室', categoryLabel: 'BENCHMARK LAB' }],
        { 'model-bench-hero': BESPOKE_IMAGES.modelBench }
      ),
    []
  );

  const docCoverMap = useMemo(
    () =>
      assignUniqueCovers(
        MODEL_EVAL_DOCS.map((doc) => ({
          id: doc.id,
          title: doc.title,
          categoryLabel: `${doc.code} · ${doc.categoryLabel}`,
        }))
      ),
    []
  );

  const applyPreset = (id: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setWeights({ ...found.weights });
    setChinaOnlyRank(Boolean(found.chinaOnly));
  };

  const handleWeightChange = (key: keyof BenchmarkWeights, val: number) => {
    setPresetId('custom');
    setWeights((prev) => ({ ...prev, [key]: val }));
  };

  const handleAddCustomEval = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTask = evalTask.trim();
    if (cleanTask.length < 2) {
      setEvalError('请填写至少 2 个字的实测任务名称（例如：Vue3 表单重构、JSON 提取）');
      return;
    }
    const latencyNum = Math.max(10, Math.min(30000, Number(evalLatency) || 300));
    const scoreNum = Math.max(1, Math.min(10, Number(evalScore) || 8));
    const targetModel = BENCHMARK_MODELS.find((m) => m.id === evalModelId) || BENCHMARK_MODELS[0];
    const nextRecord: CustomEvalRecord = {
      id: `eval-${Date.now()}`,
      modelId: targetModel.id,
      modelName: targetModel.name,
      taskTitle: cleanTask,
      latencyMs: latencyNum,
      score: scoreNum,
      passed: evalPassed,
      notes: evalNotes.trim() || '实测完成，结论已归档',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [nextRecord, ...customEvals].slice(0, 30);
    setCustomEvals(updated);
    try {
      localStorage.setItem(CUSTOM_EVAL_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
    setEvalTask('');
    setEvalNotes('');
    setEvalError('');
  };

  const handleDeleteCustomEval = (id: string) => {
    const updated = customEvals.filter((r) => r.id !== id);
    setCustomEvals(updated);
    try {
      localStorage.setItem(CUSTOM_EVAL_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredOffers = latestOffers.filter((o) => {
    const typeList = [...(o.types || []), o.productType].map((x) => x.toLowerCase());
    const region = `${o.originCountry || ''} ${o.availability || ''} ${o.access || ''}`.toLowerCase();
    const catOk =
      catFilter === 'all' ||
      (catFilter === 'api' && typeList.some((t) => t.includes('api'))) ||
      (catFilter === 'open' &&
        (typeList.some((t) => t.includes('open') || t.includes('weight')) ||
          `${o.name} ${o.model || ''}`.toLowerCase().match(/qwen|deepseek|llama|intern|glm/))) ||
      (catFilter === 'coding' &&
        `${o.name} ${o.freeSummary || ''} ${o.why || ''} ${o.productType}`
          .toLowerCase()
          .match(/code|ide|coding|编程|cursor|cli/)) ||
      (catFilter === 'china' &&
        (region.includes('china') || region.includes('cn') || region.includes('国内') || region.includes('中国')));

    const searchOk =
      !q ||
      `${o.name} ${o.provider} ${o.model || ''} ${o.freeSummary || ''} ${o.why || ''} ${o.access || ''}`
        .toLowerCase()
        .includes(q);
    return catOk && searchOk;
  });

  const filteredDocs = MODEL_EVAL_DOCS.filter((doc) => {
    const catOk = docCat === 'all' || doc.category === docCat;
    const searchOk =
      !q ||
      `${doc.title} ${doc.summary} ${doc.categoryLabel} ${doc.tags.join(' ')} ${doc.points.join(' ')}`
        .toLowerCase()
        .includes(q);
    return catOk && searchOk;
  });

  const docTabs: Array<{ id: 'all' | ModelDocCategory; label: string }> = [
    { id: 'all', label: `全部文档 (${MODEL_EVAL_DOCS.length})` },
    {
      id: 'deep-dive',
      label: `单模型深测 (${MODEL_EVAL_DOCS.filter((d) => d.category === 'deep-dive').length})`,
    },
    {
      id: 'comparison',
      label: `横向对比 (${MODEL_EVAL_DOCS.filter((d) => d.category === 'comparison').length})`,
    },
    {
      id: 'methodology',
      label: `评测方法论 (${MODEL_EVAL_DOCS.filter((d) => d.category === 'methodology').length})`,
    },
  ];

  const channelLinks = wechatLinks.filter((l) => l.channel === 'models');

  const tabs: Array<{ id: OfferFilter; label: string }> = [
    { id: 'all', label: `最新有效优惠 (${latestOffers.length})` },
    { id: 'api', label: '免费 API 额度' },
    { id: 'china', label: '国内免梯直连' },
    { id: 'open', label: '开源权重模型' },
    { id: 'coding', label: 'AI 编程与免费 IDE' },
  ];

  return (
    <>
      {/* Editorial Hero with Bespoke Benchmark Photography */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-dark-secondary">
              <span>2026-12 最新核验</span>
              <span aria-hidden="true">·</span>
              <span>已自动剔除 {filteredOutCount} 条过期或付费捆绑项</span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              最新免费大模型 API 与 FreeLLM 自研五维评测室
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty max-w-2xl">
              拒绝过期羊毛和失效接口。这里只保留 2026-12 仍实测可用的免费层模型，并提供按业务场景自由调权的动态榜单、双模型真题竞技场与个人实测记录器。
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-3 pt-4 border-t border-dark-outline-variant">
            <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant">
              <dt className="font-label text-label-sm text-dark-on-surface-variant">最新深度评测模型</dt>
              <dd className="font-mono text-headline-sm text-dark-secondary tabular-nums mt-1">
                {BENCHMARK_MODELS.length} 款主力
              </dd>
            </div>
            <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant">
              <dt className="font-label text-label-sm text-dark-on-surface-variant">当前有效免费渠道</dt>
              <dd className="font-mono text-headline-sm text-dark-primary tabular-nums mt-1">
                {latestOffers.length} 条可用
              </dd>
            </div>
            <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant">
              <dt className="font-label text-label-sm text-dark-on-surface-variant">我的自定义实测</dt>
              <dd className="font-mono text-headline-sm text-dark-on-surface tabular-nums mt-1">
                {customEvals.length} 条记录
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-4 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest flex flex-col">
          <EditorialCover
            cover={heroCoverMap.get('model-bench-hero')!}
            alt="FreeLLM 光学精密模型评测基准实验室"
            className="w-full h-48 lg:h-full object-cover flex-1"
          />
          <div className="p-4 border-t border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between gap-2">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Fig.01 — 五维加权评测基准
            </span>
            <span className="font-mono text-label-sm text-light-secondary">2026-12 VERIFIED</span>
          </div>
        </div>
      </section>

      {/* Section 1: Deep Interactive 5-Dimension Weighted Evaluation Lab */}
      <section
        id="section-benchmark-lab"
        aria-label="FreeLLM 五维加权场景评测室"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              01. FreeLLM 自研五维场景评测与动态排名
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              切换业务场景或手动拖动右侧权重滑块，系统将按真实工程需求实时重算免费模型综合得分。
            </p>
          </div>
          <div role="tablist" aria-label="评测场景预设" className="flex flex-wrap items-center gap-1.5">
            {SCENARIO_PRESETS.map((preset) => {
              const active = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => applyPreset(preset.id)}
                  className={`px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Dynamic Ranked Leaderboard (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            {rankedBenchmarks.map((model, idx) => (
              <article
                key={model.id}
                className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-label-sm font-mono text-light-on-surface-variant">
                      <span className="text-light-primary font-semibold tabular-nums">
                        #{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{model.accessRegion === 'china' ? '国内免梯直连' : '国际网络'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{model.contextLabel} 上下文</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">核验 {model.verifiedAt}</span>
                    </div>
                    <h3 className="font-title text-title-lg text-light-on-surface">{model.name}</h3>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {model.provider} · {model.freeQuota}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="font-mono text-headline-md text-light-primary tabular-nums leading-none">
                        {model.weightedScore.toFixed(1)}
                      </div>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        当前加权分
                      </span>
                    </div>
                    <div className="text-right border-l border-light-outline-variant pl-4">
                      <div className="font-mono text-title-sm text-light-secondary tabular-nums">
                        {model.ttftMs}ms / {model.tokensPerSec} t/s
                      </div>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        TTFT · 输出速度
                      </span>
                    </div>
                  </div>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {model.verdictZh}
                </p>

                {/* 5-Dimension Metric Bars */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                  {DIMENSION_META.map((dim) => {
                    const val = model.scores[dim.key];
                    return (
                      <div key={dim.key} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between font-mono text-label-sm">
                          <span className="text-light-on-surface-variant truncate">{dim.label.slice(0, 4)}</span>
                          <span className="text-light-on-surface tabular-nums font-semibold">{val}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-light-surface-container-high overflow-hidden">
                          <div
                            className="h-full bg-light-primary transition-all duration-200"
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setModelAId(model.id);
                        document
                          .getElementById('section-model-arena')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="font-label text-label-md text-light-primary hover:underline"
                    >
                      设为对比基准 A
                    </button>
                    <a
                      href={model.registerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-md text-light-secondary hover:underline"
                    >
                      官方免费入口 ↗
                    </a>
                  </div>
                  <CopyButton
                    text={model.endpoint}
                    label="复制 API 端点"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-sm"
                  />
                </footer>
              </article>
            ))}
          </div>

          {/* Right: Weight Customizer Sliders (4 cols) */}
          <aside className="lg:col-span-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                自定义评测权重
              </h3>
              <button
                type="button"
                onClick={() => applyPreset('balanced')}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                重置默认
              </button>
            </div>

            <div className="flex flex-col gap-3.5">
              {DIMENSION_META.map((dim) => (
                <div key={dim.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`weight-${dim.key}`}
                      className="font-label text-label-md text-light-on-surface"
                    >
                      {dim.label}
                    </label>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      权重 {weights[dim.key]}
                    </span>
                  </div>
                  <input
                    id={`weight-${dim.key}`}
                    type="range"
                    min={0}
                    max={50}
                    step={5}
                    value={weights[dim.key]}
                    onChange={(e) => handleWeightChange(dim.key, Number(e.target.value))}
                    className="w-full accent-light-primary cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 pt-2 border-t border-light-outline-variant cursor-pointer">
              <input
                type="checkbox"
                checked={chinaOnlyRank}
                onChange={(e) => setChinaOnlyRank(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary"
              />
              <span className="font-label text-label-md text-light-on-surface">
                仅看国内免梯直连模型
              </span>
            </label>

            <p className="font-body text-body-sm text-light-on-surface-variant">
              所有得分均基于 FreeLLM 实验室 2026-12 同题盲测用例（AST 重构、中文本体抽取、多步 MCP 调用与 128K 冲突检索）。
            </p>
          </aside>
        </div>
      </section>

      {/* Section 2: Head-to-Head Model Arena + Custom Lab Logger */}
      <section
        id="section-model-arena"
        aria-label="双模型真题竞技场与个人评测记录"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        {/* Left: Head-to-Head Arena (7 cols) */}
        <div className="lg:col-span-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                02. 双模型同题实测对比（Arena）
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                任选两款免费主力模型，逐项对比 4 道真实工程基准题通过表现。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                aria-label="选择模型 A"
                value={modelAId}
                onChange={(e) => setModelAId(e.target.value)}
                className="min-w-0 max-w-full flex-1 sm:flex-initial px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface"
              >
                {BENCHMARK_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    A: {m.name}
                  </option>
                ))}
              </select>
              <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">VS</span>
              <select
                aria-label="选择模型 B"
                value={modelBId}
                onChange={(e) => setModelBId(e.target.value)}
                className="min-w-0 max-w-full flex-1 sm:flex-initial px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface"
              >
                {BENCHMARK_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    B: {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
            <div>
              <span className="font-mono text-label-sm text-light-primary">MODEL A</span>
              <div className="font-title text-title-md text-light-on-surface">{modelA.name}</div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {modelA.contextLabel} · TTFT {modelA.ttftMs}ms · {modelA.tokensPerSec} tok/s
              </div>
            </div>
            <div className="border-l border-light-outline-variant pl-3">
              <span className="font-mono text-label-sm text-light-secondary">MODEL B</span>
              <div className="font-title text-title-md text-light-on-surface">{modelB.name}</div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {modelB.contextLabel} · TTFT {modelB.ttftMs}ms · {modelB.tokensPerSec} tok/s
              </div>
            </div>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {modelA.cases.map((caseA, idx) => {
              const caseB = modelB.cases[idx];
              return (
                <div key={caseA.caseId} className="py-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm text-light-on-surface">
                      {caseA.caseName}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {caseA.category}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-2.5 rounded bg-light-surface-container-low/70 border border-light-outline-variant">
                      <div className="flex items-center justify-between font-mono text-label-sm">
                        <span className="text-light-primary">{modelA.name}</span>
                        <span className="tabular-nums font-semibold">
                          {caseA.passed ? '通过' : '未通过'} · {caseA.score} 分
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                        {caseA.notes}
                      </p>
                    </div>
                    {caseB && (
                      <div className="p-2.5 rounded bg-light-surface-container-low/70 border border-light-outline-variant">
                        <div className="flex items-center justify-between font-mono text-label-sm">
                          <span className="text-light-secondary">{modelB.name}</span>
                          <span className="tabular-nums font-semibold">
                            {caseB.passed ? '通过' : '未通过'} · {caseB.score} 分
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                          {caseB.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Personal Benchmark Logger (5 cols) */}
        <div className="lg:col-span-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              03. 记录我的模型实测笔记
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              把你在自己业务 Prompt 上的真实延迟与打分沉淀到本地评测账本中。
            </p>
          </div>

          <form onSubmit={handleAddCustomEval} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor="eval-model" className="font-label text-label-sm text-light-on-surface">
                  被测模型
                </label>
                <select
                  id="eval-model"
                  value={evalModelId}
                  onChange={(e) => setEvalModelId(e.target.value)}
                  className="px-2.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                >
                  {BENCHMARK_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="eval-task" className="font-label text-label-sm text-light-on-surface">
                  实测任务名称 *
                </label>
                <input
                  id="eval-task"
                  type="text"
                  value={evalTask}
                  onChange={(e) => setEvalTask(e.target.value)}
                  placeholder="例如：SQL 转 Prisma Schema"
                  className="px-2.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor="eval-latency" className="font-label text-label-sm text-light-on-surface">
                  首字延迟 (ms)
                </label>
                <input
                  id="eval-latency"
                  type="number"
                  min={10}
                  max={30000}
                  value={evalLatency}
                  onChange={(e) => setEvalLatency(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="eval-score" className="font-label text-label-sm text-light-on-surface">
                  实测评分 (1-10)
                </label>
                <input
                  id="eval-score"
                  type="number"
                  min={1}
                  max={10}
                  step={0.5}
                  value={evalScore}
                  onChange={(e) => setEvalScore(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">用例结论</span>
                <button
                  type="button"
                  onClick={() => setEvalPassed((v) => !v)}
                  className={`py-1.5 px-2.5 rounded border font-label text-label-md ${
                    evalPassed
                      ? 'bg-light-secondary-container/60 border-light-secondary text-light-on-secondary-container'
                      : 'bg-light-error-container/60 border-light-error text-light-on-error-container'
                  }`}
                >
                  {evalPassed ? '通过' : '未通过'}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="eval-notes" className="font-label text-label-sm text-light-on-surface">
                观察记录（可选）
              </label>
              <input
                id="eval-notes"
                type="text"
                value={evalNotes}
                onChange={(e) => setEvalNotes(e.target.value)}
                placeholder="例如：代码一次跑通，无多余废话"
                className="px-2.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
              />
            </div>

            {evalError && <p className="font-body text-body-sm text-light-error">{evalError}</p>}

            <button
              type="submit"
              className="w-full py-2 px-4 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors"
            >
              保存评测记录
            </button>
          </form>

          <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface">
              我的实测账本 ({customEvals.length})
            </span>
            {customEvals.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                暂无个人实测记录。在上方填入任意 Prompt 实测表现即可生成专属对比账本。
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                {customEvals.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-2.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-title text-title-sm text-light-on-surface truncate">
                        {rec.taskTitle} · {rec.modelName}
                      </div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {rec.passed ? '通过' : '未通过'} · {rec.score}/10 · {rec.latencyMs}ms · {rec.createdAt}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {rec.notes}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`删除评测记录 ${rec.taskTitle}`}
                      onClick={() => handleDeleteCustomEval(rec.id)}
                      className="text-light-on-surface-variant hover:text-light-error text-label-sm shrink-0"
                    >
                      删除
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Google AdSense Placement */}
      <AdSenseSlot placement="feed" />

      {/* Section 3: Active Latest Verified Offers Table (Expired items automatically excluded) */}
      <section id="section-offers-table" aria-label="最新核验免费模型与 API 列表" className="flex flex-col gap-4 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              04. 最新核验免费额度目录（已排除过期项）
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              当前展示 {filteredOffers.length} 条核验可用的免费 API / IDE 渠道，每条均附核验日期与官方直达入口。
            </p>
          </div>
          <div role="tablist" aria-label="免费优惠分类筛选" className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const active = catFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCatFilter(tab.id)}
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

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  资源名称 / 服务商
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  最新免费政策与说明
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  接入条件 · 核验时间
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredOffers.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 px-4 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    未找到匹配「{searchQuery}」的最新免费模型优惠，请切换分类或清空搜索词。
                  </td>
                </tr>
              ) : (
                filteredOffers.map((offer) => (
                  <tr
                    key={offer.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-title text-title-sm text-light-on-surface">
                        {offer.name}
                      </div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant truncate mt-0.5">
                        {offer.provider} · {offer.productType}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-body text-body-sm text-light-on-surface">
                        {offer.freeSummary || offer.why}
                      </div>
                      {offer.validity && (
                        <div className="font-mono text-label-sm text-light-secondary mt-0.5">
                          {offer.validity}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {offer.access || offer.availability || '官方注册可用'}
                      </div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                        核验：{offer.lastVerifiedAt || '2026-12'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {(offer.endpoint || offer.curlExample) && (
                          <CopyButton
                            text={offer.endpoint || offer.curlExample || ''}
                            label="复制端点"
                            icon="content_copy"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-label text-label-sm"
                          />
                        )}
                        {offer.registerUrl && (
                          <a
                            href={offer.registerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm"
                          >
                            直达 ↗
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 5: Deep Models & Benchmarks Documentation Library */}
      <section
        id="section-model-docs"
        aria-label="模型与评测深度实战文档库"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              05. 模型与评测深度实战文档库 ({filteredDocs.length}/{MODEL_EVAL_DOCS.length} 篇)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              覆盖主力免费模型单测报告、国内免梯双雄横评、容灾降级路由方案与 FreeLLM 五维评测方法论。
            </p>
          </div>
          <div role="tablist" aria-label="模型评测文档分类筛选" className="flex flex-wrap items-center gap-1.5">
            {docTabs.map((tab) => {
              const active = docCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDocCat(tab.id)}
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

        {filteredDocs.length === 0 ? (
          <div className="p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            未找到匹配「{searchQuery}」的模型评测文档，请切换分类或清空搜索词。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5" data-testid="model-docs-grid">
            {filteredDocs.map((doc) => {
              const matchedWeChatUrl = findPublishedWeChatUrlForTitle(doc.title, wechatLinks);
              const openDocBrief = () => {
                const brief = modelEvalDocToBrief(doc);
                onOpenCustomBrief?.(matchedWeChatUrl ? { ...brief, url: matchedWeChatUrl } : brief);
              };
              return (
                <article
                  key={doc.id}
                  className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between hover:border-light-primary/60 transition-colors"
                >
                  <div className="flex flex-col">
                    <EditorialCover
                      cover={docCoverMap.get(doc.id)!}
                      alt={doc.title}
                      className="w-full h-40 object-cover border-b border-light-outline-variant"
                    />
                    <div className="p-5 flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-light-on-surface-variant">
                        <span className="text-light-primary font-semibold">{doc.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-light-secondary">{doc.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{doc.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">约 {doc.readMinutes} 分钟</span>
                      </div>
                      <h3 className="font-title text-title-lg text-light-on-surface text-balance leading-snug">
                        {doc.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                        {doc.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-label-sm text-light-on-surface-variant">
                        {doc.tags.map((tag) => (
                          <span key={tag}>#{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <footer className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={openDocBrief}
                        aria-label={`阅读完整文档：${doc.title}`}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        阅读完整文档 →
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
                    {doc.cmd && (
                      <CopyButton
                        text={doc.cmd}
                        label="复制实测命令"
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-on-surface"
                      />
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Channel-Specific Own WeChat Link Pool */}
      {channelLinks.length > 0 && (
        <WeChatLinkGrid
          id="section-curated-models"
          title="我的公众号 · 免费模型实测与踩坑文章"
          links={channelLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      {/* GEO Summary Band */}
      <GeoSummaryBand page="models" />
    </>
  );
}
