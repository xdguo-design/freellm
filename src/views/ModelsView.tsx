import React, { useEffect, useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { EditorialCover } from '../components/EditorialCover';
import {
  SJ_HERO_IMAGES,
  SJ_MODEL_VOICES,
  SJ_RADAR_MODELS,
  type SjRadarModel,
} from '../data/sjGalleryData';
import {
  assignUniqueCovers,
  BESPOKE_IMAGES,
  COVER_LEGACY_IMAGES,
  SKILL_SHOWCASE_IMAGES,
} from '../utils/mediaRegistry';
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
import { ORIGINAL_HOME_POSTS, originalPostToBrief } from '../data/originalContent';
import type { WeChatLinkEntry } from '../lib/firebase';

type OfferFilter = 'all' | 'api' | 'open' | 'coding' | 'china';
type CampFilter = 'all' | SjRadarModel['camp'];

const CUSTOM_EVAL_STORAGE_KEY = 'freellm_custom_evals_v1';

const RADAR_AXES = ['代码生成', '逻辑推理', '免费门槛', '国内速度', '长上下文'];

const DIMENSION_META: Array<{ key: keyof BenchmarkWeights; label: string }> = [
  { key: 'coding', label: '中文编码与重构' },
  { key: 'longContext', label: '长上下文召回' },
  { key: 'toolCall', label: 'Tool Call / MCP' },
  { key: 'speed', label: 'TTFT 与吞吐速度' },
  { key: 'quota', label: '免费额度充裕度' },
];

function polarPoint(cx: number, cy: number, r: number, index: number, total: number) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total;
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

function buildRadarPolygon(values: [number, number, number, number, number], cx: number, cy: number, maxR: number) {
  return values
    .map((v, i) => {
      const p = polarPoint(cx, cy, (v / 100) * maxR, i, 5);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

function FiveAxisRadarChart({ modelA, modelB }: { modelA: SjRadarModel; modelB: SjRadarModel }) {
  const cx = 160;
  const cy = 148;
  const maxR = 98;
  const levels = [0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox="0 0 320 296" className="w-full max-w-[360px] mx-auto" role="img" aria-label="模型五维能力雷达对比图">
      {levels.map((lvl) => (
        <polygon
          key={lvl}
          points={[0, 1, 2, 3, 4]
            .map((i) => {
              const p = polarPoint(cx, cy, maxR * lvl, i, 5);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ')}
          fill={lvl === 1 ? '#F7F9FB' : 'none'}
          stroke="#C3C6D7"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const outer = polarPoint(cx, cy, maxR, i, 5);
        const label = polarPoint(cx, cy, maxR + 24, i, 5);
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#C3C6D7" strokeOpacity="0.55" strokeWidth="1" />
            <text
              x={label.x}
              y={label.y + 4}
              textAnchor="middle"
              fontSize="11"
              fill="#434655"
              fontWeight="600"
            >
              {RADAR_AXES[i]}
            </text>
          </g>
        );
      })}

      {/* Model B Polygon */}
      <polygon
        points={buildRadarPolygon(modelB.values, cx, cy, maxR)}
        fill={modelB.color}
        fillOpacity="0.16"
        stroke={modelB.color}
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      {/* Model A Polygon */}
      <polygon
        points={buildRadarPolygon(modelA.values, cx, cy, maxR)}
        fill={modelA.color}
        fillOpacity="0.2"
        stroke={modelA.color}
        strokeWidth="2.5"
      />
      {modelA.values.map((v, i) => {
        const p = polarPoint(cx, cy, (v / 100) * maxR, i, 5);
        return <circle key={i} cx={p.x} cy={p.y} r="3.5" fill={modelA.color} />;
      })}
    </svg>
  );
}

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
  const [radarAId, setRadarAId] = useState<string>(SJ_RADAR_MODELS[1].id);
  const [radarBId, setRadarBId] = useState<string>(SJ_RADAR_MODELS[0].id);
  const [campFilter, setCampFilter] = useState<CampFilter>('all');

  const [catFilter, setCatFilter] = useState<OfferFilter>('all');
  const [docCat, setDocCat] = useState<'all' | ModelDocCategory>('all');
  const [presetId, setPresetId] = useState<string>('balanced');
  const [chinaOnlyRank, setChinaOnlyRank] = useState(false);
  const [weights, setWeights] = useState<BenchmarkWeights>(SCENARIO_PRESETS[0].weights);

  const [modelAId, setModelAId] = useState<string>(BENCHMARK_MODELS[0].id);
  const [modelBId, setModelBId] = useState<string>(BENCHMARK_MODELS[1].id);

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

  const radarA = SJ_RADAR_MODELS.find((m) => m.id === radarAId) || SJ_RADAR_MODELS[0];
  const radarB = SJ_RADAR_MODELS.find((m) => m.id === radarBId) || SJ_RADAR_MODELS[1];
  const filteredRadarModels = SJ_RADAR_MODELS.filter((m) => campFilter === 'all' || m.camp === campFilter);

  const modelA = BENCHMARK_MODELS.find((m) => m.id === modelAId) || BENCHMARK_MODELS[0];
  const modelB = BENCHMARK_MODELS.find((m) => m.id === modelBId) || BENCHMARK_MODELS[1];

  const docCoverMap = useMemo(
    () =>
      assignUniqueCovers(
        MODEL_EVAL_DOCS.map((doc) => ({
          id: doc.id,
          title: doc.title,
          categoryLabel: `${doc.code} · ${doc.categoryLabel}`,
        })),
        {
          'model-doc-deepseek-v41': BESPOKE_IMAGES.modelBench,
          'model-doc-gemini-38-flash': BESPOKE_IMAGES.geminiSeries,
          'model-doc-qwen3-coder-plus': SKILL_SHOWCASE_IMAGES.cyberStage,
          'model-doc-glm47-intern-s2': SKILL_SHOWCASE_IMAGES.crystalRefraction,
          'model-doc-llama4-groq-router': SKILL_SHOWCASE_IMAGES.neonRackMatrix,
          'model-doc-china-direct-matrix': BESPOKE_IMAGES.vpsGateway,
          'model-doc-five-dim-methodology': COVER_LEGACY_IMAGES.modelMicrometer,
          'model-doc-personal-eval-ledger': SKILL_SHOWCASE_IMAGES.editorialSealDesk,
          'model-doc-gemini4-vs-38': COVER_LEGACY_IMAGES.geminiPrism,
          'model-doc-orca-gemini-hybrid': SKILL_SHOWCASE_IMAGES.obsidianTitanium,
          'model-doc-gemini4-carbon-hydrogen-20261217': SKILL_SHOWCASE_IMAGES.luminousAfter,
        }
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
    { id: 'deep-dive', label: `单模型深测 (${MODEL_EVAL_DOCS.filter((d) => d.category === 'deep-dive').length})` },
    { id: 'comparison', label: `横向对比 (${MODEL_EVAL_DOCS.filter((d) => d.category === 'comparison').length})` },
    { id: 'methodology', label: `评测方法论 (${MODEL_EVAL_DOCS.filter((d) => d.category === 'methodology').length})` },
  ];

  const channelLinks = wechatLinks.filter((l) => l.channel === 'models');

  const tabs: Array<{ id: OfferFilter; label: string }> = [
    { id: 'all', label: `最新有效优惠 (${latestOffers.length})` },
    { id: 'api', label: '免费 API 额度' },
    { id: 'china', label: '国内免梯直连' },
    { id: 'open', label: '开源权重模型' },
    { id: 'coding', label: 'AI 编程与免费 IDE' },
  ];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* SJ.HTML Dual-Column Hero */}
      <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-light-secondary">
              <span>2026-12 最新核验</span>
              <span aria-hidden="true">·</span>
              <span>已剔除 {filteredOutCount} 条过期项</span>
            </div>
            <h1 className="font-headline text-3xl lg:text-[2.45rem] leading-tight text-light-on-surface tracking-tight text-balance">
              哪家模型好用又免费？一张图看清
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-xl">
              用五维能力雷达直观对比闭源旗舰、开源主力与免费通道，下方保留完整的自研五维调权评测室、双模型竞技场、最新免费额度清单和 {MODEL_EVAL_DOCS.length} 篇深度横评文档。
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('section-benchmark-lab')}
                className="px-4 py-2 rounded-lg bg-light-primary text-white font-label text-xs whitespace-nowrap"
              >
                去五维调权实验室 ↓
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-offers-table')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                查免费 API 通道 ({latestOffers.length})
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-model-docs')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                读评测文档 ({MODEL_EVAL_DOCS.length})
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 pt-4 border-t border-sj-outline-variant/70">
            <div className="p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
              <dt className="font-label text-[11px] text-light-on-surface-variant">主力深测模型</dt>
              <dd className="font-mono text-lg text-light-primary font-semibold tabular-nums mt-0.5">
                {BENCHMARK_MODELS.length} 款
              </dd>
            </div>
            <div className="p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
              <dt className="font-label text-[11px] text-light-on-surface-variant">有效免费渠道</dt>
              <dd className="font-mono text-lg text-light-secondary font-semibold tabular-nums mt-0.5">
                {latestOffers.length} 条
              </dd>
            </div>
            <div className="p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
              <dt className="font-label text-[11px] text-light-on-surface-variant">个人实测账本</dt>
              <dd className="font-mono text-lg text-light-on-surface font-semibold tabular-nums mt-0.5">
                {customEvals.length} 条
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-sj-surface-low">
          <img
            src={SJ_HERO_IMAGES.models}
            alt="FreeLLM 免费大模型对比与五维能力评测室"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Interactive 5-Axis SVG Radar Chart + Authoritative Benchmark Table */}
      <section aria-label="五维雷达图与权威榜单对比" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-xl text-light-on-surface">五维能力雷达</h2>
              <span className="font-mono text-[11px] text-light-secondary">点击切换对比</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <select
                aria-label="选择雷达主对比模型"
                value={radarAId}
                onChange={(e) => setRadarAId(e.target.value)}
                className="min-w-0 flex-1 px-2.5 py-1.5 rounded-lg bg-sj-surface-low border border-sj-outline-variant text-xs font-label text-light-on-surface"
              >
                {SJ_RADAR_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    实线：{m.shortLabel}
                  </option>
                ))}
              </select>
              <select
                aria-label="选择雷达参照模型"
                value={radarBId}
                onChange={(e) => setRadarBId(e.target.value)}
                className="min-w-0 flex-1 px-2.5 py-1.5 rounded-lg bg-sj-surface-low border border-sj-outline-variant text-xs font-label text-light-on-surface"
              >
                {SJ_RADAR_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    虚线：{m.shortLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FiveAxisRadarChart modelA={radarA} modelB={radarB} />

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-sj-outline-variant/60 text-xs">
            <span className="inline-flex items-center gap-1.5 font-label text-light-on-surface">
              <span className="w-3 h-1 rounded-full" style={{ backgroundColor: radarA.color }} />
              {radarA.label}
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-light-on-surface-variant">
              <span className="w-3 h-0.5 border-t-2 border-dashed" style={{ borderColor: radarB.color }} />
              {radarB.label}
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sj-outline-variant/70 pb-3">
            <div>
              <h2 className="font-headline text-xl text-light-on-surface">主流模型矩阵与公开榜单</h2>
              <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                汇总 Arena Elo、LiveCodeBench、SWE-bench 与输出吞吐，点行可快速切到左侧雷达。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'flagship', label: '闭源旗舰' },
                  { id: 'open', label: '开源免费' },
                  { id: 'free', label: '免费 API' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCampFilter(item.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-label whitespace-nowrap border transition-colors ${
                    campFilter === item.id
                      ? 'bg-light-on-surface text-white border-light-on-surface'
                      : 'bg-white text-light-on-surface-variant border-sj-outline-variant hover:border-light-primary'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sj-outline-variant bg-sj-surface-low/80 text-[11px] font-mono text-light-on-surface-variant">
                  <th className="py-2.5 px-3">模型</th>
                  <th className="py-2.5 px-3">阵营</th>
                  <th className="py-2.5 px-3 text-right">Arena Elo</th>
                  <th className="py-2.5 px-3 text-right">LiveCode</th>
                  <th className="py-2.5 px-3 text-right">SWE-bench</th>
                  <th className="py-2.5 px-3 text-right">速度</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sj-outline-variant/60 text-xs">
                {filteredRadarModels.map((m) => {
                  const isActive = m.id === radarAId;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => setRadarAId(m.id)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-sj-primary-container/35' : 'hover:bg-sj-surface-low/60'
                      }`}
                    >
                      <td className="py-3 px-3 font-title text-light-on-surface whitespace-nowrap">
                        <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: m.color }} />
                        {m.label}
                      </td>
                      <td className="py-3 px-3 font-label text-light-secondary whitespace-nowrap">
                        {m.campLabel}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-light-on-surface">
                        {m.arenaElo}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface-variant">
                        {m.liveCodeBench}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface-variant">
                        {m.sweBench}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-light-primary">
                        {m.speed}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {SJ_MODEL_VOICES.map((voice) => (
              <div
                key={voice.id}
                className="flex gap-3 p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/70 items-start"
              >
                <img
                  src={voice.cover}
                  alt={voice.topic}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-md object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-light-secondary">
                    {voice.author} · {voice.handle}
                  </div>
                  <div className="font-title text-xs text-light-on-surface mt-0.5">
                    {voice.topic}
                  </div>
                  <p className="font-body text-[11px] text-light-on-surface-variant mt-1 line-clamp-2 leading-relaxed">
                    {voice.quote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preserved Section 1: Deep Interactive 5-Dimension Weighted Evaluation Lab */}
      <section
        id="section-benchmark-lab"
        aria-label="FreeLLM 五维加权场景评测室"
        className="flex flex-col gap-5 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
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
          <div className="lg:col-span-8 flex flex-col gap-3">
            {rankedBenchmarks.map((model, idx) => (
              <article
                key={model.id}
                className="p-5 rounded-md bg-white border border-light-outline-variant flex flex-col gap-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-label-sm font-mono text-light-on-surface-variant">
                      <span className="text-light-primary font-semibold tabular-nums">#{idx + 1}</span>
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
                      <span className="font-label text-label-sm text-light-on-surface-variant">当前加权分</span>
                    </div>
                    <div className="text-right border-l border-light-outline-variant pl-4">
                      <div className="font-mono text-title-sm text-light-secondary tabular-nums">
                        {model.ttftMs}ms / {model.tokensPerSec} t/s
                      </div>
                      <span className="font-label text-label-sm text-light-on-surface-variant">TTFT · 输出速度</span>
                    </div>
                  </div>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant">{model.verdictZh}</p>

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
                          <div className="h-full bg-light-primary transition-all duration-200" style={{ width: `${val}%` }} />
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
                        scrollTo('section-model-arena');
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

          <aside className="lg:col-span-4 rounded-md bg-white border border-light-outline-variant p-5 flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">自定义评测权重</h3>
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
                    <label htmlFor={`weight-${dim.key}`} className="font-label text-label-md text-light-on-surface">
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
              <span className="font-label text-label-md text-light-on-surface">仅看国内免梯直连模型</span>
            </label>

            <p className="font-body text-body-sm text-light-on-surface-variant">
              所有得分均基于 FreeLLM 实验室 2026-12 同题盲测用例（AST 重构、中文本体抽取、多步 MCP 调用与 128K 冲突检索）。
            </p>
          </aside>
        </div>
      </section>

      {/* Preserved Section 2: Head-to-Head Model Arena + Custom Lab Logger */}
      <section
        id="section-model-arena"
        aria-label="双模型真题竞技场与个人评测记录"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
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
                    <span className="font-title text-title-sm text-light-on-surface">{caseA.caseName}</span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{caseA.category}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-2.5 rounded bg-white border border-light-outline-variant">
                      <div className="flex items-center justify-between font-mono text-label-sm">
                        <span className="text-light-primary">{modelA.name}</span>
                        <span className="tabular-nums font-semibold">
                          {caseA.passed ? '通过' : '未通过'} · {caseA.score} 分
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{caseA.notes}</p>
                    </div>
                    {caseB && (
                      <div className="p-2.5 rounded bg-white border border-light-outline-variant">
                        <div className="flex items-center justify-between font-mono text-label-sm">
                          <span className="text-light-secondary">{modelB.name}</span>
                          <span className="tabular-nums font-semibold">
                            {caseB.passed ? '通过' : '未通过'} · {caseB.score} 分
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{caseB.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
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

      <AdSenseSlot placement="feed" />

      {/* Preserved Section 3: Active Latest Verified Offers Table */}
      <section id="section-offers-table" aria-label="最新核验免费模型与 API 列表" className="flex flex-col gap-4 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm">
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

        <div className="rounded-md bg-white border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">资源名称 / 服务商</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">最新免费政策与说明</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">接入条件 · 核验时间</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredOffers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-4 text-center font-body text-body-md text-light-on-surface-variant">
                    未找到匹配「{searchQuery}」的最新免费模型优惠，请切换分类或清空搜索词。
                  </td>
                </tr>
              ) : (
                filteredOffers.map((offer) => (
                  <tr key={offer.id} className="hover:bg-light-surface-container-low/60 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-title text-title-sm text-light-on-surface">{offer.name}</div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant truncate mt-0.5">
                        {offer.provider} · {offer.productType}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-body text-body-sm text-light-on-surface">{offer.freeSummary || offer.why}</div>
                      {offer.validity && (
                        <div className="font-mono text-label-sm text-light-secondary mt-0.5">{offer.validity}</div>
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

      {/* Preserved Section 5: Deep Models & Benchmarks Documentation Library */}
      <section
        id="section-model-docs"
        aria-label="模型与评测深度实战文档库"
        className="flex flex-col gap-5 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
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
          <div className="p-8 rounded-md bg-white border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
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
                  className="rounded-lg bg-white border border-light-outline-variant/85 overflow-hidden flex flex-col justify-between hover:border-light-primary/60 transition-colors"
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={openDocBrief}
                      className="block w-full text-left overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <EditorialCover
                        cover={docCoverMap.get(doc.id)!}
                        alt={doc.title}
                        className="w-full h-56 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </button>
                    <div className="p-5 flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <button
                          type="button"
                          onClick={openDocBrief}
                          className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary line-clamp-1 min-w-0"
                        >
                          {doc.title}
                        </button>
                        <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap tabular-nums">
                          {doc.code} · {doc.readMinutes} 分钟
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                        {doc.summary}
                      </p>
                    </div>
                  </div>

                  <footer className="px-5 py-3 border-t border-light-outline-variant/75 bg-light-surface-container-low/45 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={openDocBrief}
                        aria-label={`阅读完整文档：${doc.title}`}
                        className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-white hover:border-light-primary font-label text-label-sm text-light-on-surface"
                      />
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {(() => {
        const modelOriginalPosts = ORIGINAL_HOME_POSTS.filter((p) => p.channel === 'models');
        if (modelOriginalPosts.length === 0) return null;
        return (
          <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-4 shadow-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              LLM 免费评测专题文章
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modelOriginalPosts.map((post, idx) => (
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
                    onClick={() => onOpenCustomBrief?.(originalPostToBrief(post, idx))}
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

      {channelLinks.length > 0 && (
        <WeChatLinkGrid
          id="section-curated-models"
          title="我的公众号 · 免费模型实测与踩坑文章"
          links={channelLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

    </>
  );
}
