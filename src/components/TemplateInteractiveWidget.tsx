import React, { useEffect, useState } from 'react';
import { AppIcon } from './AppIcon';
import { CopyButton } from './PortalUI';
import type {
  AvailabilityBadgeWidgetConfig,
  ComboCalculatorWidgetConfig,
  ElderFontPreviewWidgetConfig,
  HighlightMinerWidgetConfig,
  NoticeCheckerWidgetConfig,
  ReadinessQuizWidgetConfig,
  RiceCalculatorWidgetConfig,
  SampleChecklistWidgetConfig,
  SjTemplateInteractiveWidget,
  SoakConverterWidgetConfig,
  SpeechTimerWidgetConfig,
  WebStoryBuilderWidgetConfig,
} from '../data/templateDetails/types';

const STORAGE_PREFIX = 'freellm_tpl_widget_v1_';

function loadWidgetState<T>(templateId: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${templateId}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<T>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function saveWidgetState<T>(templateId: string, value: T) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${templateId}`, JSON.stringify(value));
  } catch {
    // ignore storage quota or private mode errors
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(28, 25, 23, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function WidgetShell({
  title,
  subtitle,
  meta,
  children,
}: {
  title: string;
  subtitle: string;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-stone-200/90 bg-[#FAF8F4] p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col gap-1 pb-3 border-b border-stone-200/80">
        <div className="flex items-baseline justify-between gap-3">
          <h4 className="font-headline text-[17px] font-semibold text-stone-900 leading-snug">
            {title}
          </h4>
          {meta && (
            <span className="text-[11px] text-stone-500 tabular-nums shrink-0">{meta}</span>
          )}
        </div>
        <p className="text-xs leading-relaxed text-stone-600">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function PersistedChecklist({
  items,
  checked,
  onToggle,
  accent,
  label = '本地自检清单',
}: {
  items: string[];
  checked: number[];
  onToggle: (idx: number) => void;
  accent: string;
  label?: string;
}) {
  const doneCount = items.reduce((acc, _, i) => (checked.includes(i) ? acc + 1 : acc), 0);
  const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-2.5 pt-3 border-t border-stone-200/75">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-stone-700">{label}</span>
        <span className="text-stone-500 tabular-nums">
          已完成 {doneCount} / {items.length}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-stone-200/75 overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-200 ease-out"
          style={{ width: `${pct}%`, backgroundColor: accent }}
        />
      </div>
      <ul className="flex flex-col divide-y divide-stone-200/60">
        {items.map((text, idx) => {
          const isDone = checked.includes(idx);
          return (
            <li key={idx}>
              <button
                type="button"
                onClick={() => onToggle(idx)}
                className="w-full py-2 flex items-start gap-2.5 text-left group transition-colors"
              >
                <span
                  className="mt-0.5 w-4 h-4 rounded border inline-flex items-center justify-center shrink-0 transition-colors"
                  style={
                    isDone
                      ? { backgroundColor: accent, borderColor: accent, color: '#fff' }
                      : { borderColor: 'rgba(120,113,108,0.4)', backgroundColor: '#fff' }
                  }
                >
                  {isDone && <AppIcon name="check" className="text-[12px]" />}
                </span>
                <span
                  className={`text-[13px] leading-relaxed transition-colors ${
                    isDone ? 'text-stone-400 line-through' : 'text-stone-700 group-hover:text-stone-900'
                  }`}
                >
                  {text}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* 1. 应届生简历：闪光点挖掘机 */
function HighlightMinerWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: HighlightMinerWidgetConfig;
  accent: string;
}) {
  const defaultTraits = config.traits.slice(0, 2).map((t) => t.id);
  const [state, setState] = useState<{ selectedIds: string[]; checked: number[] }>(() =>
    loadWidgetState(templateId, { selectedIds: defaultTraits, checked: [] })
  );

  useEffect(() => {
    setState(loadWidgetState(templateId, { selectedIds: defaultTraits, checked: [] }));
  }, [templateId]);

  const update = (next: { selectedIds: string[]; checked: number[] }) => {
    setState(next);
    saveWidgetState(templateId, next);
  };

  const toggleTrait = (id: string) => {
    const exists = state.selectedIds.includes(id);
    const selectedIds = exists
      ? state.selectedIds.filter((item) => item !== id)
      : [...state.selectedIds, id];
    update({ ...state, selectedIds });
  };

  const toggleCheck = (idx: number) => {
    const checked = state.checked.includes(idx)
      ? state.checked.filter((i) => i !== idx)
      : [...state.checked, idx];
    update({ ...state, checked });
  };

  const composed = config.traits
    .filter((t) => state.selectedIds.includes(t.id))
    .map((t) => t.sentence)
    .join('');

  const finalIntro =
    composed || '请先在上方点选 1–3 段最贴近你的真实经历，这里会帮你拼出一段克制真诚的开场白。';

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`已选 ${state.selectedIds.length} 项`}
    >
      <div className="flex flex-wrap gap-2">
        {config.traits.map((trait) => {
          const active = state.selectedIds.includes(trait.id);
          return (
            <button
              key={trait.id}
              type="button"
              onClick={() => toggleTrait(trait.id)}
              className="px-3 py-1.5 rounded-lg text-xs border transition-colors"
              style={
                active
                  ? {
                      backgroundColor: accent,
                      borderColor: accent,
                      color: '#FFFFFF',
                      fontWeight: 600,
                    }
                  : {
                      backgroundColor: '#FFFFFF',
                      borderColor: 'rgba(120,113,108,0.28)',
                      color: '#44403C',
                    }
              }
            >
              {trait.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-500">生成的首屏自我介绍草稿</span>
          {composed && (
            <CopyButton
              text={composed}
              label="复制草稿"
              copiedLabel="已复制"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
            />
          )}
        </div>
        <p className="text-[13.5px] leading-[1.78] text-stone-800">{finalIntro}</p>
      </div>

      <PersistedChecklist
        items={config.checklist}
        checked={state.checked}
        onToggle={toggleCheck}
        accent={accent}
        label="投递前 5 秒自检"
      />
    </WidgetShell>
  );
}

/* 2. 大学生实习简历：到岗徽章 + 前后改写对比 */
function AvailabilityBadgeWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: AvailabilityBadgeWidgetConfig;
  accent: string;
}) {
  const initial = {
    startWhen: '下周一',
    daysPerWeek: 4,
    months: 3,
    mode: 'vivid' as 'bland' | 'vivid',
  };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const greeting = `老师您好，我是大三在读学生，目前课程时间已协调好，预计「${state.startWhen}」即可到岗，每周可稳定出勤 ${state.daysPerWeek} 天，持续实习 ${state.months} 个月以上。附件是我做过的一个课程实操页，麻烦您抽空过目。`;

  return (
    <WidgetShell title={config.title} subtitle={config.subtitle} meta="自动保存本地">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-stone-500">最早到岗</span>
          <div className="flex flex-wrap gap-1.5">
            {['下周一', '本月底', '寒/暑假'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => update({ startWhen: opt })}
                className="px-2.5 py-1 rounded-md text-xs border transition-colors"
                style={
                  state.startWhen === opt
                    ? { backgroundColor: accent, borderColor: accent, color: '#fff', fontWeight: 600 }
                    : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.28)', color: '#44403C' }
                }
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-stone-500">每周出勤</span>
          <div className="flex gap-1.5">
            {[3, 4, 5].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => update({ daysPerWeek: d })}
                className="flex-1 py-1 rounded-md text-xs border tabular-nums transition-colors"
                style={
                  state.daysPerWeek === d
                    ? { backgroundColor: accent, borderColor: accent, color: '#fff', fontWeight: 600 }
                    : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.28)', color: '#44403C' }
                }
              >
                {d}天
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-stone-500">可持续时长</span>
          <div className="flex gap-1.5">
            {[2, 3, 6].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => update({ months: m })}
                className="flex-1 py-1 rounded-md text-xs border tabular-nums transition-colors"
                style={
                  state.months === m
                    ? { backgroundColor: accent, borderColor: accent, color: '#fff', fontWeight: 600 }
                    : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.28)', color: '#44403C' }
                }
              >
                {m}月
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-500">给 HR 的打招呼话术</span>
          <CopyButton
            text={greeting}
            label="复制话术"
            copiedLabel="已复制"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
          />
        </div>
        <p className="text-[13.5px] leading-[1.75] text-stone-800">{greeting}</p>
      </div>

      <div className="flex flex-col gap-2.5 pt-3 border-t border-stone-200/75">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-700">改写前后一键对比</span>
          <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => update({ mode: 'bland' })}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                state.mode === 'bland' ? 'bg-stone-800 text-white font-medium' : 'text-stone-500'
              }`}
            >
              空洞写法
            </button>
            <button
              type="button"
              onClick={() => update({ mode: 'vivid' })}
              className="px-2.5 py-1 rounded-md transition-colors"
              style={
                state.mode === 'vivid'
                  ? { backgroundColor: accent, color: '#fff', fontWeight: 600 }
                  : { color: '#78716C' }
              }
            >
              讲清故事
            </button>
          </div>
        </div>
        <div className="flex flex-col divide-y divide-stone-200/60 rounded-xl border border-stone-200/80 bg-white overflow-hidden">
          {config.comparePairs.map((pair, idx) => (
            <div key={idx} className="p-3 flex flex-col gap-1">
              <span className="text-[11px] text-stone-400">{pair.label}</span>
              <p
                className={`text-[13px] leading-relaxed ${
                  state.mode === 'bland' ? 'text-stone-500' : 'text-stone-800 font-medium'
                }`}
              >
                {state.mode === 'bland' ? pair.bland : pair.vivid}
              </p>
            </div>
          ))}
        </div>
      </div>
    </WidgetShell>
  );
}

/* 3. 考研复试：3 分钟口播节奏计时器 */
function SpeechTimerWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: SpeechTimerWidgetConfig;
  accent: string;
}) {
  const initial = { charCount: 630, checked: [] as number[] };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const toggleCheck = (idx: number) => {
    const checked = state.checked.includes(idx)
      ? state.checked.filter((i) => i !== idx)
      : [...state.checked, idx];
    update({ checked });
  };

  const totalSeconds = Math.max(0, Math.round((state.charCount / 210) * 60));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const paceStatus =
    totalSeconds < 140
      ? '略短，可以再补一个具体例子或读研小计划'
      : totalSeconds <= 185
      ? '节奏刚好，留出几秒微笑和停顿会更从容'
      : '偏长，建议删减套话，避免老师打断';
  const totalSeg = config.segments.reduce((s, item) => s + item.seconds, 0) || 1;

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`约 ${mins} 分 ${String(secs).padStart(2, '0')} 秒`}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor={`speech-count-${templateId}`} className="text-stone-700 font-medium">
            你的自我介绍字数
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id={`speech-count-${templateId}`}
              type="number"
              min={100}
              max={1500}
              step={10}
              value={state.charCount}
              onChange={(e) => {
                const n = Number(e.target.value);
                update({ charCount: Number.isFinite(n) ? Math.min(2000, Math.max(0, n)) : 0 });
              }}
              className="w-20 px-2 py-1 rounded-md border border-stone-300 bg-white text-right text-xs tabular-nums text-stone-900"
            />
            <span className="text-stone-500">字</span>
          </div>
        </div>
        <input
          type="range"
          min={200}
          max={1000}
          step={10}
          value={Math.min(1000, Math.max(200, state.charCount))}
          onChange={(e) => update({ charCount: Number(e.target.value) })}
          className="w-full accent-stone-800 cursor-pointer"
          style={{ accentColor: accent }}
        />
        <p className="text-xs leading-relaxed text-stone-600">
          按正常清晰语速（210 字/分钟）估算：
          <span className="font-semibold text-stone-900 tabular-nums">
            {mins}分{String(secs).padStart(2, '0')}秒
          </span>
          ——{paceStatus}。
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <span className="text-[11px] font-medium text-stone-500">参考 4 段分配比例</span>
        <div className="flex w-full h-2.5 rounded-full overflow-hidden gap-0.5 bg-stone-200/70">
          {config.segments.map((seg, i) => (
            <div
              key={seg.label}
              title={`${seg.label} ${seg.seconds}秒`}
              className="h-full transition-all"
              style={{
                width: `${(seg.seconds / totalSeg) * 100}%`,
                backgroundColor: hexToRgba(accent, 0.35 + (i % 4) * 0.2),
              }}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {config.segments.map((seg) => (
            <div key={seg.label} className="text-xs flex flex-col">
              <span className="text-stone-700 font-medium">{seg.label}</span>
              <span className="text-stone-500 tabular-nums">{seg.seconds} 秒</span>
            </div>
          ))}
        </div>
      </div>

      <PersistedChecklist
        items={config.checklist}
        checked={state.checked}
        onToggle={toggleCheck}
        accent={accent}
        label="进考场前确认清单"
      />
    </WidgetShell>
  );
}

/* 4. 爆米花蹦咖啡：双人套餐算账器 */
function ComboCalculatorWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: ComboCalculatorWidgetConfig;
  accent: string;
}) {
  const initial = {
    popcornId: config.popcornOptions[0]?.id || '',
    drinkId: config.drinkOptions[0]?.id || '',
    withSnack: false,
  };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const popcorn =
    config.popcornOptions.find((p) => p.id === state.popcornId) || config.popcornOptions[0];
  const drink = config.drinkOptions.find((d) => d.id === state.drinkId) || config.drinkOptions[0];
  const rawTotal = (popcorn?.price || 0) + (drink?.price || 0) + (state.withSnack ? config.snackPrice : 0);
  const comboTotal = Math.max(0, rawTotal - config.comboDiscount);
  const wechatOrder = `老板你好，想预约一份周末下午茶套餐：${popcorn?.label} + ${drink?.label}${
    state.withSnack ? ' + 一份分享小食' : ''
  }，预计到店现点现做，麻烦留个窗边位～（试算参考价 ¥${comboTotal}）`;

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`套餐省 ¥${config.comboDiscount}`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-stone-500">选一桶爆米花</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {config.popcornOptions.map((item) => {
              const active = item.id === popcorn?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ popcornId: item.id })}
                  className="px-3 py-2 rounded-lg border text-left transition-colors flex items-baseline justify-between gap-2"
                  style={
                    active
                      ? { backgroundColor: hexToRgba(accent, 0.1), borderColor: accent }
                      : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.25)' }
                  }
                >
                  <span className="text-xs font-medium text-stone-800">{item.label}</span>
                  <span className="text-xs tabular-nums text-stone-600">¥{item.price}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-stone-500">配一杯咖啡 / 饮品</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {config.drinkOptions.map((item) => {
              const active = item.id === drink?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ drinkId: item.id })}
                  className="px-3 py-2 rounded-lg border text-left transition-colors flex items-baseline justify-between gap-2"
                  style={
                    active
                      ? { backgroundColor: hexToRgba(accent, 0.1), borderColor: accent }
                      : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.25)' }
                  }
                >
                  <span className="text-xs font-medium text-stone-800">{item.label}</span>
                  <span className="text-xs tabular-nums text-stone-600">¥{item.price}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => update({ withSnack: !state.withSnack })}
          className="px-3 py-2 rounded-lg border bg-white text-left flex items-center justify-between gap-2 text-xs transition-colors"
          style={
            state.withSnack
              ? { borderColor: accent, backgroundColor: hexToRgba(accent, 0.08) }
              : { borderColor: 'rgba(120,113,108,0.25)' }
          }
        >
          <span className="inline-flex items-center gap-2 text-stone-800">
            <AppIcon
              name={state.withSnack ? 'check_box' : 'check_box_outline_blank'}
              className="text-[16px]"
            />
            再加一份分享小食
          </span>
          <span className="tabular-nums text-stone-600">+¥{config.snackPrice}</span>
        </button>
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[11px] text-stone-500">
            单买合计 <span className="line-through tabular-nums">¥{rawTotal}</span> · 组合立省{' '}
            <span className="tabular-nums font-medium" style={{ color: accent }}>
              ¥{config.comboDiscount}
            </span>
          </span>
          <span className="text-xl font-semibold text-stone-900 tabular-nums leading-tight mt-0.5">
            ¥{comboTotal}
          </span>
        </div>
        <CopyButton
          text={wechatOrder}
          label="复制微信预约文案"
          copiedLabel="已复制文案"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-900 hover:bg-stone-800 text-white transition-colors"
        />
      </div>
      <p className="text-[11px] text-stone-500 -mt-2">
        价格仅作演示试算，不产生线上扣费；上线前请替换成你门店的真实菜单与定价。
      </p>
    </WidgetShell>
  );
}

/* 5. 流浪猫救助：领养前准备自测 */
function ReadinessQuizWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: ReadinessQuizWidgetConfig;
  accent: string;
}) {
  const [checked, setChecked] = useState<number[]>(() =>
    loadWidgetState(templateId, { checked: [] as number[] }).checked
  );

  useEffect(() => {
    setChecked(loadWidgetState(templateId, { checked: [] as number[] }).checked);
  }, [templateId]);

  const toggle = (idx: number) => {
    const next = checked.includes(idx) ? checked.filter((i) => i !== idx) : [...checked, idx];
    setChecked(next);
    saveWidgetState(templateId, { checked: next });
  };

  const count = checked.length;
  const note =
    count >= 5 ? config.highNote : count >= 3 ? config.midNote : config.lowNote;

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`${count} / ${config.items.length} 项就绪`}
    >
      <PersistedChecklist
        items={config.items}
        checked={checked}
        onToggle={toggle}
        accent={accent}
        label="勾选你目前已做好的准备"
      />
      <div
        className="rounded-xl p-3 text-[13px] leading-relaxed text-stone-800 border border-stone-200/80"
        style={{ backgroundColor: hexToRgba(accent, 0.08) }}
      >
        {note}
      </div>
    </WidgetShell>
  );
}

/* 6. 寻人启事：6 项核对清单 + 转发对比 */
function NoticeCheckerWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: NoticeCheckerWidgetConfig;
  accent: string;
}) {
  const initial = { checked: [] as number[], view: 'structured' as 'raw' | 'structured' };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const toggle = (idx: number) => {
    const checked = state.checked.includes(idx)
      ? state.checked.filter((i) => i !== idx)
      : [...state.checked, idx];
    update({ checked });
  };

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`已核对 ${state.checked.length} / ${config.items.length}`}
    >
      <PersistedChecklist
        items={config.items}
        checked={state.checked}
        onToggle={toggle}
        accent={accent}
        label="发布前 6 项核对（真实情况请先报警）"
      />

      <div className="flex flex-col gap-2.5 pt-3 border-t border-stone-200/75">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => update({ view: 'raw' })}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                state.view === 'raw' ? 'bg-stone-800 text-white font-medium' : 'text-stone-500'
              }`}
            >
              群消息长文
            </button>
            <button
              type="button"
              onClick={() => update({ view: 'structured' })}
              className="px-2.5 py-1 rounded-md transition-colors"
              style={
                state.view === 'structured'
                  ? { backgroundColor: accent, color: '#fff', fontWeight: 600 }
                  : { color: '#78716C' }
              }
            >
              结构化转发
            </button>
          </div>
          <CopyButton
            text={config.structuredSample}
            label="复制结构化模板"
            copiedLabel="已复制"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
          />
        </div>
        <pre className="rounded-xl border border-stone-200/80 bg-white p-3.5 text-[12.5px] leading-[1.75] text-stone-800 whitespace-pre-wrap font-sans">
          {state.view === 'raw' ? config.rawSample : config.structuredSample}
        </pre>
      </div>
    </WidgetShell>
  );
}

/* 7. 海边长椅夕阳：长辈大字版切换预览 */
function ElderFontPreviewWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: ElderFontPreviewWidgetConfig;
  accent: string;
}) {
  const initial = { fontSize: 19 as 16 | 19 | 22, checked: [] as number[] };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const toggle = (idx: number) => {
    const checked = state.checked.includes(idx)
      ? state.checked.filter((i) => i !== idx)
      : [...state.checked, idx];
    update({ checked });
  };

  const options: Array<{ size: 16 | 19 | 22; label: string }> = [
    { size: 16, label: '标准 16px' },
    { size: 19, label: '舒适大字 19px' },
    { size: 22, label: '长辈超大 22px' },
  ];

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`当前 ${state.fontSize}px`}
    >
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.size}
            type="button"
            onClick={() => update({ fontSize: opt.size })}
            className="px-3 py-1.5 rounded-lg text-xs border tabular-nums transition-colors"
            style={
              state.fontSize === opt.size
                ? { backgroundColor: accent, borderColor: accent, color: '#fff', fontWeight: 600 }
                : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.28)', color: '#44403C' }
            }
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-[#FFFDF8] p-4 flex flex-col gap-2">
        <span className="text-[11px] text-stone-500">{config.sampleMeta}</span>
        <p
          className="leading-[1.85] text-stone-800 transition-[font-size] duration-200"
          style={{ fontSize: `${state.fontSize}px` }}
        >
          {config.sampleText}
        </p>
      </div>

      <PersistedChecklist
        items={config.checklist}
        checked={state.checked}
        onToggle={toggle}
        accent={accent}
        label="送给爸妈/长辈前的 5 项准备"
      />
    </WidgetShell>
  );
}

/* 8. 五常稻花香：家庭月耗米量计算器 */
function RiceCalculatorWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: RiceCalculatorWidgetConfig;
  accent: string;
}) {
  const initial = {
    people: 3,
    cookDaysPerWeek: 5,
    unitPrice: config.defaultUnitPricePerKg,
  };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  // 每人每顿约 85g 生米，按一天一顿主力煮饭估算（家庭常见节奏）
  const monthlyKg = Number(((state.people * 0.085 * state.cookDaysPerWeek * 4.3)).toFixed(1));
  const packKg = monthlyKg <= 3 ? 2.5 : monthlyKg <= 6.5 ? 5 : 10;
  const estCost = Math.round(packKg * state.unitPrice);
  const splitHint =
    packKg >= 10
      ? '够 2 户小家庭合拼一袋 10kg 现磨新米，分开存放更好保鲜。'
      : '建议单袋真空寄送，开袋后放在阴凉干燥处一两个月内吃完最香。';

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`推荐 ${packKg}kg 装`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-stone-600">家里吃饭人数</span>
            <span className="font-semibold text-stone-900 tabular-nums">{state.people} 人</span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={state.people}
            onChange={(e) => update({ people: Number(e.target.value) })}
            className="w-full cursor-pointer"
            style={{ accentColor: accent }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-stone-600">每周在家煮饭</span>
            <span className="font-semibold text-stone-900 tabular-nums">
              {state.cookDaysPerWeek} 天
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={7}
            value={state.cookDaysPerWeek}
            onChange={(e) => update({ cookDaysPerWeek: Number(e.target.value) })}
            className="w-full cursor-pointer"
            style={{ accentColor: accent }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={`rice-price-${templateId}`} className="text-stone-600">
          自定义单价（元 / 公斤，按农户报价填写）
        </label>
        <input
          id={`rice-price-${templateId}`}
          type="number"
          min={4}
          max={60}
          value={state.unitPrice}
          onChange={(e) => {
            const v = Number(e.target.value);
            update({ unitPrice: Number.isFinite(v) ? Math.max(0, v) : 0 });
          }}
          className="w-20 px-2 py-1 rounded-md border border-stone-300 bg-white text-right tabular-nums text-stone-900"
        />
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 grid grid-cols-3 gap-2 text-center">
        <div>
          <span className="block text-[11px] text-stone-500">月均耗米</span>
          <span className="text-base font-semibold text-stone-900 tabular-nums">{monthlyKg} kg</span>
        </div>
        <div className="border-x border-stone-200/70">
          <span className="block text-[11px] text-stone-500">建议规格</span>
          <span className="text-base font-semibold tabular-nums" style={{ color: accent }}>
            {packKg} kg
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-stone-500">估算参考价</span>
          <span className="text-base font-semibold text-stone-900 tabular-nums">¥{estCost}</span>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-stone-600">{splitHint}</p>
    </WidgetShell>
  );
}

/* 9. 长白山山珍：干湿泡发换算 */
function SoakConverterWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: SoakConverterWidgetConfig;
  accent: string;
}) {
  const initial = { itemId: config.items[0]?.id || '', dryGrams: 50 };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const selected = config.items.find((it) => it.id === state.itemId) || config.items[0];
  const wetGrams = Math.round(state.dryGrams * (selected?.ratio || 1));
  const servings = Math.max(1, Math.round(wetGrams / 120));

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`泡发约 ${selected?.ratio || 1} 倍`}
    >
      <div className="flex flex-wrap gap-2">
        {config.items.map((item) => {
          const active = item.id === selected?.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ itemId: item.id })}
              className="px-3 py-1.5 rounded-lg text-xs border transition-colors"
              style={
                active
                  ? { backgroundColor: accent, borderColor: accent, color: '#fff', fontWeight: 600 }
                  : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.28)', color: '#44403C' }
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-stone-600">称取干重</span>
          <span className="font-semibold text-stone-900 tabular-nums">{state.dryGrams} g</span>
        </div>
        <input
          type="range"
          min={20}
          max={150}
          step={5}
          value={state.dryGrams}
          onChange={(e) => update({ dryGrams: Number(e.target.value) })}
          className="w-full cursor-pointer"
          style={{ accentColor: accent }}
        />
      </div>

      {selected && (
        <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-stone-100">
            <span className="text-xs text-stone-500">泡发后预计湿重</span>
            <span className="text-lg font-semibold tabular-nums" style={{ color: accent }}>
              约 {wetGrams} g · 够 {servings} 人一顿配菜
            </span>
          </div>
          <p className="text-xs leading-relaxed text-stone-700">
            <span className="font-medium text-stone-900">水温与时间：</span>
            {selected.waterTip}
          </p>
          <p className="text-xs leading-relaxed text-stone-700">
            <span className="font-medium text-stone-900">推荐吃法：</span>
            {selected.dishTip}
          </p>
        </div>
      )}
    </WidgetShell>
  );
}

/* 10. 东北有机杂粮社：试吃/询价勾选单 */
function SampleChecklistWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: SampleChecklistWidgetConfig;
  accent: string;
}) {
  const initial = {
    channel: 'family' as 'family' | 'bulk',
    selectedIds: config.grains.slice(0, 2).map((g) => g.id),
  };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const toggleGrain = (id: string) => {
    const exists = state.selectedIds.includes(id);
    const selectedIds = exists
      ? state.selectedIds.filter((item) => item !== id)
      : [...state.selectedIds, id];
    update({ selectedIds });
  };

  const chosen = config.grains.filter((g) => state.selectedIds.includes(g.id));
  const inquiryText =
    state.channel === 'family'
      ? `你好，想从合作社试吃几样家庭装新粮：${
          chosen.map((g) => g.label).join('、') || '（待勾选）'
        }。麻烦告知近期生产日期、小袋规格和包邮门槛。`
      : `你好，我是社区团购 / 食堂采购负责人，想询价以下东北杂粮大袋批发：${
          chosen.map((g) => g.label).join('、') || '（待勾选）'
        }。方便发一下起订量、检验报告和物流运费吗？`;

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`已勾选 ${chosen.length} 种`}
    >
      <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 text-xs self-start">
        <button
          type="button"
          onClick={() => update({ channel: 'family' })}
          className="px-3 py-1 rounded-md transition-colors"
          style={
            state.channel === 'family'
              ? { backgroundColor: accent, color: '#fff', fontWeight: 600 }
              : { color: '#57534E' }
          }
        >
          家庭尝鲜
        </button>
        <button
          type="button"
          onClick={() => update({ channel: 'bulk' })}
          className="px-3 py-1 rounded-md transition-colors"
          style={
            state.channel === 'bulk'
              ? { backgroundColor: accent, color: '#fff', fontWeight: 600 }
              : { color: '#57534E' }
          }
        >
          食堂批发
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {config.grains.map((g) => {
          const active = state.selectedIds.includes(g.id);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => toggleGrain(g.id)}
              className="p-2.5 rounded-lg border text-left transition-colors flex flex-col gap-0.5"
              style={
                active
                  ? { backgroundColor: hexToRgba(accent, 0.08), borderColor: accent }
                  : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.25)' }
              }
            >
              <span className="text-xs font-medium text-stone-900 inline-flex items-center gap-1.5">
                <AppIcon
                  name={active ? 'check_box' : 'check_box_outline_blank'}
                  className="text-[15px]"
                />
                {g.label}
              </span>
              {state.channel === 'family' && (
                <span className="text-[11px] text-stone-500 pl-5">{g.ratioHint}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-500">生成的微信询价单</span>
          <CopyButton
            text={inquiryText}
            label="复制询价单"
            copiedLabel="已复制"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
          />
        </div>
        <p className="text-[13px] leading-[1.75] text-stone-800">{inquiryText}</p>
      </div>
    </WidgetShell>
  );
}

/* 11. 全画廊通用：一屏开场白 & 纸媒对比实验室 */
function WebStoryBuilderWidget({
  templateId,
  config,
  accent,
}: {
  templateId: string;
  config: WebStoryBuilderWidgetConfig;
  accent: string;
}) {
  const initial = {
    angleId: config.angles[0]?.id || '',
    mode: 'web' as 'paper' | 'web',
    checked: [] as number[],
  };
  const [state, setState] = useState(() => loadWidgetState(templateId, initial));

  useEffect(() => {
    setState(loadWidgetState(templateId, initial));
  }, [templateId]);

  const update = (patch: Partial<typeof initial>) => {
    const next = { ...state, ...patch };
    setState(next);
    saveWidgetState(templateId, next);
  };

  const toggleCheck = (idx: number) => {
    const checked = state.checked.includes(idx)
      ? state.checked.filter((i) => i !== idx)
      : [...state.checked, idx];
    update({ checked });
  };

  const selectedAngle = config.angles.find((a) => a.id === state.angleId) || config.angles[0];

  return (
    <WidgetShell
      title={config.title}
      subtitle={config.subtitle}
      meta={`清单 ${state.checked.length} / ${config.checklist.length}`}
    >
      <div className="flex flex-wrap gap-1.5">
        {config.angles.map((angle) => {
          const active = angle.id === selectedAngle?.id;
          return (
            <button
              key={angle.id}
              type="button"
              onClick={() => update({ angleId: angle.id })}
              className="px-3 py-1.5 rounded-lg text-xs border transition-colors"
              style={
                active
                  ? { backgroundColor: accent, borderColor: accent, color: '#fff', fontWeight: 600 }
                  : { backgroundColor: '#fff', borderColor: 'rgba(120,113,108,0.28)', color: '#44403C' }
              }
            >
              {angle.label}
            </button>
          );
        })}
      </div>

      {selectedAngle && (
        <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-stone-500">可复制的开场白 / 转发配文</span>
            <CopyButton
              text={selectedAngle.lead}
              label="复制配文"
              copiedLabel="已复制"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
            />
          </div>
          <p className="text-[13px] leading-[1.78] text-stone-800">{selectedAngle.lead}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 pt-2 border-t border-stone-200/75">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-700">
            {config.comparePair.label} · 写法对比
          </span>
          <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => update({ mode: 'paper' })}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                state.mode === 'paper' ? 'bg-stone-800 text-white font-medium' : 'text-stone-500'
              }`}
            >
              纸媒旧写法
            </button>
            <button
              type="button"
              onClick={() => update({ mode: 'web' })}
              className="px-2.5 py-1 rounded-md transition-colors"
              style={
                state.mode === 'web'
                  ? { backgroundColor: accent, color: '#fff', fontWeight: 600 }
                  : { color: '#78716C' }
              }
            >
              网页新表达
            </button>
          </div>
        </div>
        <p className="rounded-xl border border-stone-200/80 bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-stone-700">
          {state.mode === 'paper' ? config.comparePair.paper : config.comparePair.web}
        </p>
      </div>

      <PersistedChecklist
        items={config.checklist}
        checked={state.checked}
        onToggle={toggleCheck}
        accent={accent}
        label="上线前检查清单"
      />
    </WidgetShell>
  );
}

export function TemplateInteractiveWidget({
  templateId,
  widget,
  accent,
}: {
  templateId: string;
  widget: SjTemplateInteractiveWidget;
  accent: string;
}) {
  switch (widget.kind) {
    case 'highlight-miner':
      return <HighlightMinerWidget templateId={templateId} config={widget} accent={accent} />;
    case 'availability-badge':
      return <AvailabilityBadgeWidget templateId={templateId} config={widget} accent={accent} />;
    case 'speech-timer':
      return <SpeechTimerWidget templateId={templateId} config={widget} accent={accent} />;
    case 'combo-calculator':
      return <ComboCalculatorWidget templateId={templateId} config={widget} accent={accent} />;
    case 'readiness-quiz':
      return <ReadinessQuizWidget templateId={templateId} config={widget} accent={accent} />;
    case 'notice-checker':
      return <NoticeCheckerWidget templateId={templateId} config={widget} accent={accent} />;
    case 'elder-font-preview':
      return <ElderFontPreviewWidget templateId={templateId} config={widget} accent={accent} />;
    case 'rice-calculator':
      return <RiceCalculatorWidget templateId={templateId} config={widget} accent={accent} />;
    case 'soak-converter':
      return <SoakConverterWidget templateId={templateId} config={widget} accent={accent} />;
    case 'sample-checklist':
      return <SampleChecklistWidget templateId={templateId} config={widget} accent={accent} />;
    case 'web-story-builder':
      return <WebStoryBuilderWidget templateId={templateId} config={widget} accent={accent} />;
    default:
      return null;
  }
}
