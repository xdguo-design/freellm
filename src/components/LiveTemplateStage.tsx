import React, { useEffect, useState } from 'react';
import type { LiveDemoKind, SjTemplate } from '../data/sjGalleryData';
import { SARAH_MEDIA, WEDDING_MEDIA } from './DynamicCardCover';
import {
  CRYSTAL_THEMES,
  CrystalCube3D,
  type CrystalThemeId,
} from './CrystalCube3D';
import imgCorvidCamera from '../assets/images/tpl_corvid_camera_uniq.jpg';
import { Cad3dViewerStage } from './Cad3dViewerStage';

/**
 * Interactive mini-app preview rendered inside the left stage of TemplateDetailModal
 * so visitors can genuinely click, slide, toggle, and explore dynamic templates.
 */
export function LiveTemplateStage({
  template,
  deviceMode,
  accent,
}: {
  template: SjTemplate;
  deviceMode: 'desktop' | 'mobile';
  accent: string;
}) {
  const kind: LiveDemoKind | undefined = template.liveDemoKind;
  if (!kind) {
    // Graceful dynamic showcase shell for visual-only templates
    return (
      <div className="relative w-full h-full overflow-hidden rounded-xl bg-slate-900/5 group">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-[4500ms] ease-out group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent flex items-center justify-between gap-2 text-white">
          <span className="text-[11px] font-medium opacity-90 truncate">{template.featureLabel}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm whitespace-nowrap">
            {deviceMode === 'mobile' ? '手机视口' : '桌面视口'}
          </span>
        </div>
      </div>
    );
  }

  switch (kind) {
    case 'wedding-invite':
      return <WeddingInviteDemo deviceMode={deviceMode} />;
    case 'restaurant-order':
      return <RestaurantOrderDemo deviceMode={deviceMode} />;
    case 'event-invite':
      return <EventInviteDemo deviceMode={deviceMode} />;
    case 'personal-reading':
      return <PersonalReadingDemo deviceMode={deviceMode} />;
    case 'personal-homepage':
      return <PersonalHomepageDemo deviceMode={deviceMode} />;
    case 'personal-resume':
      return <PersonalResumeDemo deviceMode={deviceMode} />;
    case 'kids-desktop':
      return <KidsDesktopDemo deviceMode={deviceMode} />;
    case 'english-reader':
      return <EnglishReaderDemo deviceMode={deviceMode} />;
    case 'error-notebook':
      return <ErrorNotebookDemo deviceMode={deviceMode} accent={accent} />;
    case 'kids-quiz':
      return <KidsQuizDemo deviceMode={deviceMode} />;
    case 'study-planner':
      return <StudyPlannerDemo deviceMode={deviceMode} />;
    case 'science-lab':
      return <ScienceLabDemo deviceMode={deviceMode} />;
    case 'drink-menu':
      return <DrinkMenuDemo deviceMode={deviceMode} />;
    case 'qr-tree':
      return <QrTreeDemo />;
    case 'clothing-rack':
      return <ClothingRackDemo deviceMode={deviceMode} />;
    case 'advent-calendar':
      return <AdventCalendarDemo deviceMode={deviceMode} />;
    case 'quote-calc':
      return <QuoteCalcDemo deviceMode={deviceMode} accent={accent} />;
    case 'smart-dashboard':
      return <SmartDashboardDemo deviceMode={deviceMode} />;
    case 'ontology-monitor':
      return <OntologyMonitorDemo deviceMode={deviceMode} />;
    case 'device-inspect':
      return <DeviceInspectDemo deviceMode={deviceMode} accent={accent} />;
    case 'pediatric-clinic':
      return <PediatricClinicDemo deviceMode={deviceMode} />;
    case 'internet-hospital':
      return <InternetHospitalDemo deviceMode={deviceMode} />;
    case 'corvid-camera':
      return <CorvidCameraDemo deviceMode={deviceMode} />;
    case 'standup-comedian':
      return <StandupComedianDemo deviceMode={deviceMode} />;
    case 'podcast-talkshow':
      return <PodcastTalkshowDemo deviceMode={deviceMode} />;
    case 'terminal-resume':
      return <TerminalResumeDemo deviceMode={deviceMode} />;
    case 'editorial-bio':
      return <EditorialBioDemo deviceMode={deviceMode} />;
    case 'zine-cv':
      return <ZineCvDemo deviceMode={deviceMode} />;
    case 'creator-presskit':
      return <CreatorPresskitDemo deviceMode={deviceMode} />;
    case 'bento-product-hall':
      return <BentoProductHallDemo deviceMode={deviceMode} />;
    case 'cad-3d-viewer':
      return <Cad3dViewerStage deviceMode={deviceMode} accent={accent} />;
    default:
      return null;
  }
}

/* ---------------- NEW 1. 海边婚礼请柬（多图轮播 + 动态海浪） ---------------- */
function WeddingInviteDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [name, setName] = useState('周安琪');
  const [guests, setGuests] = useState(2);
  const [rsvp, setRsvp] = useState<'idle' | 'yes' | 'no'>('idle');
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % WEDDING_MEDIA.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="w-full h-full bg-[#FBF6F0] text-[#3A312C] flex flex-col overflow-y-auto">
      {/* Seaside Hero Slideshow with rolling ocean waves */}
      <div className="relative h-44 sm:h-52 w-full overflow-hidden shrink-0 bg-[#E8DFD4]">
        {WEDDING_MEDIA.map((m, idx) => (
          <img
            key={m.caption}
            src={m.src}
            alt={m.caption}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
              idx === slideIdx ? 'opacity-100 anim-wedding-ken' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-amber-900/10 to-transparent" />

        {/* Rolling waves */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-11 overflow-hidden">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-[140%] h-full anim-wave-a">
            <path d="M0,58 C200,10 380,108 560,55 C760,0 940,98 1120,50 C1160,40 1185,46 1200,48 L1200,120 L0,120 Z" fill="rgba(255,255,255,0.34)" />
          </svg>
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-0 w-[140%] h-full anim-wave-b">
            <path d="M0,76 C220,118 400,26 620,76 C840,120 990,34 1200,72 L1200,120 L0,120 Z" fill="rgba(251,246,240,0.92)" />
          </svg>
        </div>

        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2 text-white">
          <div className="drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
            <p className="font-serif text-xl sm:text-2xl tracking-wider">林夕 &amp; 顾言</p>
            <p className="text-[11px] text-white/90 tracking-wide">
              2027.05.20 · {WEDDING_MEDIA[slideIdx].caption}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {WEDDING_MEDIA.map((m, idx) => (
              <button
                key={m.caption}
                type="button"
                aria-label={`切换到 ${m.caption}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Photo thumbnail strip + schedule + RSVP */}
      <div className="p-3.5 sm:p-4 flex flex-col gap-3 flex-1">
        <div className="grid grid-cols-3 gap-2">
          {WEDDING_MEDIA.map((m, idx) => (
            <button
              key={m.caption}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`relative aspect-[16/9] rounded-lg overflow-hidden border transition-all ${
                idx === slideIdx
                  ? 'border-[#B87B64] ring-2 ring-[#B87B64]/35'
                  : 'border-[#E6DDD0] opacity-75 hover:opacity-100'
              }`}
            >
              <img src={m.src} alt={m.caption} className="w-full h-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-1.5 py-0.5 text-[9.5px] text-white truncate text-left">
                {m.caption}
              </span>
            </button>
          ))}
        </div>

        <div className={`grid gap-2.5 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} rounded-xl bg-white border border-[#E6DDD0] p-3 flex flex-col gap-2`}>
            <p className="text-xs font-bold text-[#2C2521]">海边婚礼日程</p>
            {[
              { time: '16:30', label: '悬崖白纱海景仪式' },
              { time: '18:00', label: '日落香槟晚宴' },
              { time: '20:30', label: '沙滩星光篝火派对' },
            ].map((it) => (
              <div key={it.time} className="flex items-center gap-2 text-xs">
                <span className="font-mono text-[11px] text-[#B87B64] tabular-nums">{it.time}</span>
                <span className="text-[#4E433D]">{it.label}</span>
              </div>
            ))}
          </div>

          <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} rounded-xl bg-white border border-[#E6DDD0] p-3 flex flex-col gap-2`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#2C2521]">宾客回执 RSVP</p>
              <div className="flex items-center gap-1.5 text-xs">
                <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="w-5 h-5 rounded bg-[#F2ECE3] font-bold">-</button>
                <span className="font-mono w-3 text-center tabular-nums">{guests}</span>
                <button type="button" onClick={() => setGuests((g) => Math.min(6, g + 1))} className="w-5 h-5 rounded bg-[#F2ECE3] font-bold">+</button>
                <span className="text-[10px] text-[#7D6B5D]">位</span>
              </div>
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入宾客姓名"
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E3D9CB] text-xs text-[#2C2521] focus:outline-none focus:border-[#B87B64]"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRsvp('yes')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                  rsvp === 'yes' ? 'bg-[#B87B64] text-white' : 'bg-[#F3ECE6] text-[#6B4E42] hover:bg-[#EAE0D7]'
                }`}
              >
                准时赴约
              </button>
              <button
                type="button"
                onClick={() => setRsvp('no')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                  rsvp === 'no' ? 'bg-[#6F8275] text-white' : 'bg-[#EEF2EF] text-[#4C6153] hover:bg-[#E1E8E3]'
                }`}
              >
                遗憾缺席
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#7D6B5D]">
          {rsvp === 'yes'
            ? `已收到 ${name || '宾客'} 的回执：共 ${guests} 位准时赴约，海边见。`
            : rsvp === 'no'
            ? `已收到 ${name || '宾客'} 的祝福，感谢心意。`
            : '点击缩略图切换婚照，填写姓名后点「准时赴约」体验回执'}
        </p>
      </div>
    </div>
  );
}

/* ---------------- NEW 2. 餐厅点菜 ---------------- */
function RestaurantOrderDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [cat, setCat] = useState<'hot' | 'soup' | 'drink'>('hot');
  const menu = {
    hot: [
      { id: 'h1', name: '宫保鸡丁', price: 68, spice: '微辣' },
      { id: 'h2', name: '黑椒牛仔骨', price: 88, spice: '鲜香' },
      { id: 'h3', name: '香辣口水鸡', price: 58, spice: '中辣' },
    ],
    soup: [
      { id: 's1', name: '松茸土鸡汤', price: 76, spice: '清淡' },
      { id: 's2', name: '蒜蓉炒时蔬', price: 42, spice: '素食' },
    ],
    drink: [
      { id: 'd1', name: '杨枝甘露', price: 36, spice: '冰饮' },
      { id: 'd2', name: '冰爽柠檬茶', price: 18, spice: '去冰' },
    ],
  }[cat];

  const [cart, setCart] = useState<Record<string, { name: string; price: number; qty: number }>>({
    h3: { name: '香辣口水鸡', price: 58, qty: 1 },
    s2: { name: '蒜蓉炒时蔬', price: 42, qty: 1 },
  });
  const [submitted, setSubmitted] = useState(false);

  const addDish = (d: { id: string; name: string; price: number }) => {
    setSubmitted(false);
    setCart((prev) => ({
      ...prev,
      [d.id]: { name: d.name, price: d.price, qty: (prev[d.id]?.qty || 0) + 1 },
    }));
  };

  const total = Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="w-full h-full bg-[#FAF5EE] text-slate-900 p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between border-b border-[#EADFD2] pb-2">
        <span className="font-bold text-sm text-[#8F3E24]">吉祥小馆 · 桌号 A08</span>
        <div className="flex gap-1">
          {(
            [
              { id: 'hot', label: '招牌热菜' },
              { id: 'soup', label: '汤品时蔬' },
              { id: 'drink', label: '茶饮甜品' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCat(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                cat === tab.id ? 'bg-[#C15B3A] text-white' : 'bg-white text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-3 flex-1 min-h-0 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} flex flex-col gap-2`}>
          {menu.map((d) => (
            <div
              key={d.id}
              className="rounded-xl bg-white border border-[#EDE3D8] px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{d.name}</p>
                <p className="text-[11px] text-slate-500">
                  {d.spice} · <span className="font-mono text-[#C15B3A] font-semibold">¥{d.price}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => addDish(d)}
                className="w-7 h-7 rounded-full bg-[#C15B3A] text-white text-sm font-bold flex items-center justify-center shrink-0 hover:bg-[#A84A2C]"
                aria-label={`添加 ${d.name}`}
              >
                +
              </button>
            </div>
          ))}
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} rounded-xl bg-white border border-[#EDE3D8] p-3 flex flex-col justify-between gap-2`}>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-100 pb-1.5">
              <span>已点清单</span>
              <span className="tabular-nums">{count} 份</span>
            </div>
            {Object.entries(cart).map(([id, item]) => (
              <div key={id} className="flex items-center justify-between text-[11px] text-slate-600">
                <span className="truncate">{item.name} ×{item.qty}</span>
                <span className="font-mono tabular-nums">¥{item.price * item.qty}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-700">合计</span>
              <span className="font-mono text-base font-bold text-[#C15B3A] tabular-nums">¥{total}</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="w-full py-1.5 rounded-lg bg-[#C15B3A] text-white text-xs font-semibold hover:bg-[#A84A2C]"
            >
              {submitted ? '已通知后厨出菜' : '去结算'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- NEW 3. 活动邀请 ---------------- */
function EventInviteDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <div className="w-full h-full bg-[#F7F4EE] text-[#1D2340] p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-center justify-between border-b border-[#E3DDD2] pb-2">
        <span className="font-serif font-bold text-base tracking-wide">HUES SALON</span>
        <span className="text-[11px] font-medium text-[#A23B2A]">11月16日 周六 · 14:00</span>
      </div>

      <div className={`grid gap-3 my-auto ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
          <h4 className="font-headline text-base sm:text-lg font-semibold leading-snug">
            秋季创意雅集：空间与色彩
          </h4>
          <p className="text-[11px] text-slate-600">地点：朝阳区三里屯北街 11 号楼 2F</p>
          <div className="rounded-xl bg-white border border-[#E6E0D6] p-3 flex flex-col gap-2 text-xs">
            <div className="flex gap-3">
              <span className="font-mono text-[#A23B2A] tabular-nums">14:00</span>
              <span>签到入场与自由逛展</span>
            </div>
            <div className="flex gap-3">
              <span className="font-mono text-[#A23B2A] tabular-nums">14:30</span>
              <span>主题分享：自然与日常美学</span>
            </div>
            <div className="flex gap-3">
              <span className="font-mono text-[#A23B2A] tabular-nums">16:30</span>
              <span>自由交流与下午茶歇</span>
            </div>
          </div>
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} rounded-xl bg-white border border-[#1D2340]/15 p-3.5 flex flex-col justify-between gap-2.5 shadow-sm`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">专属入场券</span>
            <span className="font-mono text-[10px] text-slate-500">#HS-1116</span>
          </div>
          <div className="flex-1 rounded-lg bg-[#F4F2EC] border border-dashed border-[#C7BFAF] flex items-center justify-center py-4">
            <span className="material-symbols-outlined text-[42px] text-[#1D2340]">qr_code_2</span>
          </div>
          <button
            type="button"
            onClick={() => setConfirmed((v) => !v)}
            className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors ${
              confirmed ? 'bg-emerald-700 text-white' : 'bg-[#1D2340] text-white hover:bg-[#2A335C]'
            }`}
          >
            {confirmed ? '已出票 · 期待光临' : '立即确认参会'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- NEW 4. 个人读书 ---------------- */
function PersonalReadingDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [pages, setPages] = useState(302);
  const totalPages = 444;
  const pct = Math.round((pages / totalPages) * 100);
  const [tab, setTab] = useState<'reading' | 'notes'>('reading');

  return (
    <div className="w-full h-full bg-[#F6F5F0] text-slate-900 p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between rounded-lg bg-[#1F4D3D] text-white px-3.5 py-2">
        <span className="text-xs font-semibold">云水书房</span>
        <div className="flex gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => setTab('reading')}
            className={tab === 'reading' ? 'font-bold underline underline-offset-4' : 'opacity-75'}
          >
            在读
          </button>
          <button
            type="button"
            onClick={() => setTab('notes')}
            className={tab === 'notes' ? 'font-bold underline underline-offset-4' : 'opacity-75'}
          >
            摘录笔记
          </button>
        </div>
      </div>

      {tab === 'reading' ? (
        <div className={`grid gap-3 flex-1 min-h-0 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${deviceMode === 'mobile' ? '' : 'col-span-8'} rounded-xl bg-white border border-slate-200/80 p-3.5 flex flex-col justify-between gap-2.5`}>
            <div>
              <p className="font-serif font-bold text-base text-slate-900">瓦尔登湖</p>
              <p className="text-[11px] text-slate-500">亨利·戴维·梭罗</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
                <span>阅读进度 {pct}%</span>
                <span>{pages} / {totalPages} 页</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#1F4D3D] transition-all" style={{ width: `${pct}%` }} />
              </div>
              <input
                type="range"
                min={0}
                max={totalPages}
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
                className="accent-[#1F4D3D] mt-1"
                aria-label="拖动更新阅读页数"
              />
            </div>
          </div>

          <div className={`${deviceMode === 'mobile' ? '' : 'col-span-4'} rounded-xl bg-white border border-slate-200/80 p-3 flex flex-col items-center justify-center text-center gap-1`}>
            <span className="text-[11px] text-slate-500">年度阅读目标</span>
            <span className="font-mono text-2xl font-bold text-[#1F4D3D] tabular-nums">
              {pages === totalPages ? '19' : '18'}/24
            </span>
            <span className="text-[10px] text-slate-400">拖至末页自动+1本</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 my-auto">
          <blockquote className="rounded-xl bg-white border border-slate-200/80 p-3.5 text-xs leading-relaxed text-slate-700">
            “我步入丛林，因为我希望生活得有意义，我希望活得深刻。”
            <footer className="mt-1.5 text-[11px] text-slate-400">瓦尔登湖 · p.102</footer>
          </blockquote>
          <blockquote className="rounded-xl bg-white border border-slate-200/80 p-3.5 text-xs leading-relaxed text-slate-700">
            “多数人过着平静的绝望生活，而真正清醒的早晨总是从阅读开始。”
            <footer className="mt-1.5 text-[11px] text-slate-400">瓦尔登湖 · p.118</footer>
          </blockquote>
        </div>
      )}
    </div>
  );
}

/* ---------------- NEW 5. 个人主页（Sarah Chen 连贯动作肖像） ---------------- */
function PersonalHomepageDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [copied, setCopied] = useState(false);
  const [poseIdx, setPoseIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setPoseIdx((p) => (p + 1) % SARAH_MEDIA.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  return (
    <div className="w-full h-full bg-[#F4F5F7] text-slate-900 p-4 flex flex-col gap-3 overflow-y-auto">
      <div className={`grid gap-3 flex-1 min-h-0 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-2.5`}>
          <div>
            <div className="relative aspect-[4/4.2] w-full rounded-lg overflow-hidden bg-slate-100 mb-2.5">
              {SARAH_MEDIA.map((pose, idx) => (
                <img
                  key={pose.label}
                  src={pose.src}
                  alt={`Sarah Chen - ${pose.label}`}
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 anim-sarah-breathe ${
                    idx === poseIdx ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
              <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-slate-950/65 text-white text-[10px] font-medium backdrop-blur-sm">
                {SARAH_MEDIA[poseIdx].label}
              </span>
            </div>
            <p className="font-serif font-bold text-base">Sarah Chen</p>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              独立产品设计师 · 伦敦 · 实时连贯动作展示
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {SARAH_MEDIA.map((pose, idx) => (
              <button
                key={pose.label}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setPoseIdx(idx);
                }}
                className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                  idx === poseIdx ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {pose.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="px-2 py-1 rounded text-[10px] font-semibold border border-slate-300 text-slate-700 ml-auto"
            >
              {autoPlay ? '暂停连播' : '自动连播'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="w-full py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold"
          >
            {copied ? '已复制邮箱 sarah@studio.io' : '复制联系邮箱'}
          </button>
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
          <div className="rounded-xl bg-white border border-slate-200 p-3">
            <p className="text-[11px] font-semibold text-slate-400">代表作品</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">The Minimalist Journals</p>
            <p className="text-[11px] text-slate-500 mt-0.5">一套帮助深度思考与每日写作的安静数字工具集</p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-1.5">
            <p className="text-[11px] font-semibold text-slate-400">近期日志</p>
            <p className="text-xs text-slate-700">12.10 · 极简界面的留白比例经验</p>
            <p className="text-xs text-slate-700">11.28 · 信息过载时代如何做减法</p>
            <p className="text-xs text-slate-700">10.15 · 用微动效给个人网站一点体温</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span>London, UK</span>
              </div>
              <p className="text-[10px] text-slate-500">可预约远程品牌设计合作</p>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-slate-800">☕ 正在喝手冲</span>
              <p className="text-[10px] text-slate-500">在读 E.B. White 随笔集</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- NEW 6. 个人简历 ---------------- */
function PersonalResumeDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [role, setRole] = useState<'all' | 'product' | 'system'>('all');
  const exps = [
    { year: '2021–至今', title: '资深 UX 设计师 · 某科技公司', tag: 'product', impact: '主导 3 次核心版本升级，活跃度 +24%' },
    { year: '2018–2021', title: '交互设计师 · 某音乐平台', tag: 'system', impact: '建立跨端设计规范，交付效率提升 40%' },
  ];
  const list = role === 'all' ? exps : exps.filter((e) => e.tag === role);

  return (
    <div className="w-full h-full bg-[#ECEEF1] p-4 flex items-center justify-center overflow-y-auto">
      <div className="w-full h-full max-w-[560px] rounded-lg bg-white border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div>
            <p className="font-bold text-base text-slate-900 tracking-tight">林知夏</p>
            <p className="text-[11px] text-slate-500">资深产品设计师 · 上海 · zhixia@mail.com</p>
          </div>
          <div className="flex gap-1">
            {(
              [
                { id: 'all', label: '全部' },
                { id: 'product', label: '产品' },
                { id: 'system', label: '规范' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRole(f.id)}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  role === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid gap-3 flex-1 min-h-0 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
            <p className="text-[11px] font-bold text-slate-900">工作经历</p>
            {list.map((ex) => (
              <div key={ex.year} className="text-xs">
                <p className="font-mono text-[10px] text-slate-400 tabular-nums">{ex.year}</p>
                <p className="font-semibold text-slate-800">{ex.title}</p>
                <p className="text-[11px] text-slate-600">{ex.impact}</p>
              </div>
            ))}
          </div>
          <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} flex flex-col gap-2`}>
            <p className="text-[11px] font-bold text-slate-900">核心技能</p>
            {[
              { name: '用户研究', pct: 90 },
              { name: '界面设计', pct: 95 },
              { name: '设计系统', pct: 88 },
            ].map((s) => (
              <div key={s.name} className="flex flex-col gap-0.5">
                <div className="flex justify-between text-[10px] text-slate-600 tabular-nums">
                  <span>{s.name}</span>
                  <span>{s.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-slate-900" style={{ width: `${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 1. 儿童专属游戏桌面 OS ---------------- */
function KidsDesktopDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [stars, setStars] = useState(12);
  const [toast, setToast] = useState('轻点图标玩一玩，无广告更安心');
  const apps = [
    { id: 'puzzle', label: '拼图游戏', icon: 'extension', bg: 'bg-sky-500', note: '已打开森林动物 6 块拼图，完成 +2 颗星' },
    { id: 'draw', label: '小小画板', icon: 'palette', bg: 'bg-emerald-500', note: '已打开彩虹蜡笔白板，自由涂鸦中' },
    { id: 'piano', label: '音乐钢琴', icon: 'piano', bg: 'bg-amber-500', note: '叮咚！弹响了 C-E-G 小和弦' },
    { id: 'stars', label: '星星奖励', icon: 'star', bg: 'bg-yellow-400', note: '哇！又获得 1 颗自律小星星' },
    { id: 'story', label: '睡前故事', icon: 'auto_stories', bg: 'bg-indigo-500', note: '正在朗读《小猫头鹰找星星》' },
    { id: 'math', label: '开心数学', icon: 'calculate', bg: 'bg-rose-500', note: '数字青蛙跳跳乐准备开始' },
  ];

  return (
    <div className="w-full h-full bg-[#FFF7E8] text-slate-800 p-4 sm:p-5 flex flex-col justify-between select-none overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-[16px]">wb_sunny</span>
          </span>
          <span className="font-bold text-sm sm:text-base text-amber-950">宝宝专属游戏桌面</span>
        </div>
        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200 text-xs font-semibold text-amber-700 shadow-sm">
          <span className="material-symbols-outlined text-[14px] text-amber-500">star</span>
          <span className="tabular-nums">{stars}</span>
        </div>
      </div>

      <div
        className={`grid gap-3 my-auto py-3 ${
          deviceMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => {
              setToast(app.note);
              if (app.id === 'stars' || app.id === 'puzzle' || app.id === 'piano') {
                setStars((s) => s + 1);
              }
            }}
            className="group rounded-2xl bg-white p-3 sm:p-4 border border-amber-100 shadow-sm hover:-translate-y-1 active:scale-95 transition-all flex flex-col items-center gap-2"
          >
            <span
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${app.bg} text-white flex items-center justify-center shadow-inner group-hover:rotate-3 transition-transform`}
            >
              <span className="material-symbols-outlined text-[24px]">{app.icon}</span>
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-700">{app.label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white/90 border border-amber-200/80 px-3 py-2 flex items-center justify-between gap-2 text-xs text-amber-900 shadow-sm">
        <span className="truncate">{toast}</span>
        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 whitespace-nowrap shrink-0">
          护眼锁 18:40
        </span>
      </div>
    </div>
  );
}

/* ---------------- 2. 英语分级点读绘本馆 ---------------- */
function EnglishReaderDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const pages = [
    {
      title: 'Page 1 · Forest Library',
      words: [
        { en: 'The', ipa: '/ðə/', zh: '这只' },
        { en: 'little', ipa: '/ˈlɪtl/', zh: '小小的' },
        { en: 'fox', ipa: '/fɒks/', zh: '狐狸' },
        { en: 'reads', ipa: '/riːdz/', zh: '正在读' },
        { en: 'in the', ipa: '/ɪn ðə/', zh: '在……里' },
        { en: 'quiet', ipa: '/ˈkwaɪət/', zh: '安静的' },
        { en: 'library.', ipa: '/ˈlaɪbrəri/', zh: '图书馆' },
      ],
      full: 'The little fox reads in the quiet library.',
      cn: '小狐狸在安静的森林图书馆里读书。',
    },
    {
      title: 'Page 2 · Magical Book',
      words: [
        { en: 'He', ipa: '/hiː/', zh: '他' },
        { en: 'finds', ipa: '/faɪndz/', zh: '发现' },
        { en: 'a', ipa: '/ə/', zh: '一本' },
        { en: 'magical', ipa: '/ˈmædʒɪkl/', zh: '神奇的' },
        { en: 'storybook', ipa: '/ˈstɔːribʊk/', zh: '故事书' },
        { en: 'on the', ipa: '/ɒn ðə/', zh: '在……上' },
        { en: 'shelf.', ipa: '/ʃelf/', zh: '书架' },
      ],
      full: 'He finds a magical storybook on the shelf.',
      cn: '他在木头书架上发现了一本神奇的故事书。',
    },
  ];
  const [pageIdx, setPageIdx] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(2);
  const [showCn, setShowCn] = useState(false);

  const page = pages[pageIdx];
  const activeWord = page.words[activeWordIdx] || page.words[0];

  const speak = (text: string) => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 0.88;
        window.speechSynthesis.speak(u);
      }
    } catch {
      // silent fallback
    }
  };

  return (
    <div className="w-full h-full bg-[#FBF5EA] p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-hidden">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-amber-800 tracking-wide">WonderFox · Level 1</span>
        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-amber-200 text-amber-700">
          {pageIdx + 1} / {pages.length}
        </span>
      </div>

      <div
        className={`flex-1 grid gap-3 items-center min-h-0 ${
          deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'
        }`}
      >
        <div
          className={`${
            deviceMode === 'mobile' ? 'hidden' : 'col-span-5'
          } h-full rounded-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-emerald-50 border border-amber-200/70 p-4 flex flex-col items-center justify-center text-center gap-2`}
        >
          <span className="w-16 h-16 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-amber-600">
            <span className="material-symbols-outlined text-[34px]">menu_book</span>
          </span>
          <p className="text-xs font-semibold text-amber-900">{page.title}</p>
          <p className="text-[11px] text-amber-700/80">点右侧任意英文单词可查音标与朗读</p>
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} flex flex-col gap-3`}>
          <div className="rounded-2xl bg-white border border-amber-200/80 p-4 shadow-sm flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {page.words.map((w, i) => {
                const selected = i === activeWordIdx;
                return (
                  <button
                    key={w.en + i}
                    type="button"
                    onClick={() => {
                      setActiveWordIdx(i);
                      speak(w.en);
                    }}
                    className={`px-2 py-1 rounded-lg text-sm sm:text-base font-semibold transition-all ${
                      selected
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-blue-50 hover:text-blue-700'
                    }`}
                  >
                    {w.en}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-blue-50/80 border border-blue-100 px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-bold text-blue-900 text-sm">{activeWord.en}</span>
                <span className="font-mono text-[11px] text-blue-700">{activeWord.ipa}</span>
                <span className="text-xs text-slate-700 truncate">{activeWord.zh}</span>
              </div>
              <button
                type="button"
                onClick={() => speak(page.full)}
                className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 hover:bg-blue-700"
                title="朗读整句"
              >
                <span className="material-symbols-outlined text-[15px]">volume_up</span>
              </button>
            </div>

            {showCn && <p className="text-xs text-slate-600 pt-1 border-t border-slate-100">{page.cn}</p>}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowCn((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-slate-700 hover:border-blue-400"
            >
              {showCn ? '隐藏整句翻译' : '显示整句翻译'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPageIdx((p) => (p + 1) % pages.length);
                setActiveWordIdx(0);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700"
            >
              下一页 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. 智能错题集与举一反三 ---------------- */
function ErrorNotebookDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
  const [subject, setSubject] = useState<'all' | '数学' | '物理' | '英语'>('all');
  const [masteredIds, setMasteredIds] = useState<string[]>(['e2']);
  const [openHint, setOpenHint] = useState<string | null>('e1');
  const items = [
    {
      id: 'e1',
      subject: '数学',
      title: '三角形全等判定（SAS 夹角陷阱）',
      reason: '概念理解偏差',
      hint: '两边及夹角相等才可用 SAS，本题给出的角不是已知两边的夹角。',
    },
    {
      id: 'e2',
      subject: '英语',
      title: '一般过去时否定句动词还原',
      reason: '审题遗漏',
      hint: "didn't 后面需要接动词原形 go，不能再写 went。",
    },
    {
      id: 'e3',
      subject: '物理',
      title: '串联分压与欧姆定律单位换算',
      reason: '计算粗心',
      hint: '先将 500mA 换算为 0.5A，再代入 U = I × R 计算电压。',
    },
  ];
  const filtered = subject === 'all' ? items : items.filter((i) => i.subject === subject);

  return (
    <div className="w-full h-full bg-[#F4F6FA] p-4 sm:p-5 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-bold text-sm text-slate-900">我的错题集 · {masteredIds.length}/{items.length} 已掌握</span>
        <div className="flex gap-1">
          {(['all', '数学', '物理', '英语'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                subject === s ? 'text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
              style={subject === s ? { backgroundColor: accent } : undefined}
            >
              {s === 'all' ? '全部' : s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {filtered.map((item) => {
          const done = masteredIds.includes(item.id);
          const expanded = openHint === item.id;
          return (
            <div
              key={item.id}
              className={`rounded-xl bg-white border p-3 flex flex-col gap-2 transition-all ${
                done ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                      {item.subject}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
                      {item.reason}
                    </span>
                  </div>
                  <p className={`text-xs sm:text-sm font-semibold ${done ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>
                    {item.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setMasteredIds((prev) =>
                      prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                    )
                  }
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                    done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {done ? '已掌握 ✓' : '标记掌握'}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOpenHint(expanded ? null : item.id)}
                  className="text-[11px] font-medium text-blue-600 hover:underline"
                >
                  {expanded ? '收起思路提示' : '查看思路提示'}
                </button>
                {deviceMode === 'desktop' && (
                  <span className="text-[10px] text-slate-400">可导出 A4 重练卷</span>
                )}
              </div>
              {expanded && (
                <p className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                  思路：{item.hint}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- 4. 趣味闯关儿童学习题库 ---------------- */
function KidsQuizDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const qs = [
    { q: '3 个角、3 条边的图形是什么？', opts: ['圆形', '三角形', '正方形', '五角星'], ans: 1 },
    { q: '8 + 7 等于多少？', opts: ['14', '15', '16', '13'], ans: 1 },
    { q: '英文 "Apple" 是什么水果？', opts: ['香蕉', '橙子', '苹果', '葡萄'], ans: 2 },
  ];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [stars, setStars] = useState(45);
  const q = qs[idx];
  const colors = ['bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500'];

  return (
    <div className="w-full h-full bg-[#ECFBF6] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="px-2.5 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200">
          第 {idx + 1} / {qs.length} 题
        </span>
        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 inline-flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">star</span>
          {stars}
        </span>
      </div>

      <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-col gap-4 my-auto">
        <h4 className="text-center font-bold text-base sm:text-lg text-slate-900">{q.q}</h4>
        <div className={`grid gap-2.5 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {q.opts.map((opt, i) => {
            const isCorrect = picked !== null && i === q.ans;
            const isWrong = picked === i && i !== q.ans;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (picked === null) {
                    setPicked(i);
                    if (i === q.ans) setStars((s) => s + 3);
                  }
                }}
                className={`p-3 rounded-xl text-white font-bold text-sm transition-all flex items-center justify-between ${
                  isCorrect
                    ? 'bg-emerald-600 ring-2 ring-emerald-300 scale-[1.02]'
                    : isWrong
                    ? 'bg-rose-400 opacity-75'
                    : `${colors[i]} hover:opacity-92 active:scale-95`
                }`}
              >
                <span>
                  {String.fromCharCode(65 + i)}. {opt}
                </span>
                {isCorrect && <span className="material-symbols-outlined text-[18px]">check_circle</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-emerald-900 font-medium">
          {picked === null
            ? '选一个你认为对的答案吧'
            : picked === q.ans
            ? '答对啦！获得 +3 颗星星'
            : '没关系，这道题已自动收入待复习栏'}
        </span>
        <button
          type="button"
          onClick={() => {
            setPicked(null);
            setIdx((n) => (n + 1) % qs.length);
          }}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
        >
          下一题 →
        </button>
      </div>
    </div>
  );
}

/* ---------------- 5. 家庭每日学习计划与星星奖励板 ---------------- */
function StudyPlannerDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const habits = ['亲子阅读', '数学练习', '跳绳运动', '准时睡觉'];
  const days = ['一', '二', '三', '四', '五'];
  const [checked, setChecked] = useState<Record<string, boolean>>({
    '0-0': true, '0-1': true, '0-2': true, '0-3': true,
    '1-1': true, '1-2': true,
    '2-0': true, '2-2': true, '2-3': true,
    '3-2': true, '3-3': true,
  });
  const [running, setRunning] = useState(false);
  const [secs, setSecs] = useState(25 * 60);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const starCount = Object.values(checked).filter(Boolean).length + 7;
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <div className="w-full h-full bg-[#F8EFE3] p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-emerald-950">本周学习计划与习惯打卡板</span>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
          ⭐ {starCount} / 20
        </span>
      </div>

      <div className={`grid gap-3 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-8'} rounded-2xl bg-white p-3 border border-emerald-100 shadow-sm`}>
          <div className="grid grid-cols-6 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-2">
            <span className="text-left">项目</span>
            {days.map((d) => <span key={d}>周{d}</span>)}
          </div>
          <div className="flex flex-col gap-2">
            {habits.map((h, r) => (
              <div key={h} className="grid grid-cols-6 gap-1.5 items-center">
                <span className="text-[11px] font-semibold text-slate-700 truncate">{h}</span>
                {days.map((_, c) => {
                  const k = `${r}-${c}`;
                  const on = !!checked[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setChecked((prev) => ({ ...prev, [k]: !prev[k] }))}
                      className={`h-8 rounded-lg border flex items-center justify-center transition-all ${
                        on
                          ? 'bg-emerald-500 border-emerald-500 text-white scale-100'
                          : 'bg-emerald-50/40 border-emerald-200 text-emerald-300 hover:border-emerald-400'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {on ? 'star' : 'radio_button_unchecked'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-4'} rounded-2xl bg-[#E9F2EC] p-3 border border-emerald-200/80 flex flex-col items-center justify-center gap-2 text-center`}>
          <span className="text-[11px] font-semibold text-emerald-900">专心番茄钟</span>
          <span className="font-mono text-2xl font-bold text-emerald-950 tabular-nums">{mm}:{ss}</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="px-3 py-1 rounded-full bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800"
            >
              {running ? '暂停' : '开始'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecs(25 * 60);
              }}
              className="px-2.5 py-1 rounded-full bg-white text-emerald-800 text-[11px] border border-emerald-200"
            >
              重置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 6. 初中数理化公式与互动实验 ---------------- */
function ScienceLabDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [voltage, setVoltage] = useState(4.5);
  const [resistance, setResistance] = useState(15);
  const [angleA, setAngleA] = useState(50);
  const current = voltage / resistance;
  const angleB = 65;
  const angleC = 180 - angleA - angleB;
  const glow = Math.min(1, current / 0.8);

  return (
    <div className="w-full h-full bg-[#EEF6F7] p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-slate-900">初中数理化互动实验台</span>
        <span className="text-[11px] px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-mono">I = U / R</span>
      </div>

      <div className={`grid gap-3 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <div className="rounded-xl bg-white border border-teal-100 p-3 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">电路模拟器</span>
            <span className="font-mono text-xs font-bold text-teal-700">{current.toFixed(2)} A</span>
          </div>
          <div className="flex items-center justify-center py-2">
            <div
              className="w-12 h-12 rounded-full border-2 border-amber-400 flex items-center justify-center transition-all"
              style={{
                backgroundColor: `rgba(250, 204, 21, ${0.15 + glow * 0.75})`,
                boxShadow: `0 0 ${Math.round(glow * 26)}px rgba(250, 204, 21, ${glow * 0.8})`,
              }}
            >
              <span className="material-symbols-outlined text-amber-800 text-[24px]">lightbulb</span>
            </div>
          </div>
          <label className="text-[11px] text-slate-600 flex flex-col gap-1">
            <span>电压 U：{voltage.toFixed(1)} V</span>
            <input
              type="range"
              min="1.5"
              max="12"
              step="0.5"
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="accent-teal-600"
            />
          </label>
          <label className="text-[11px] text-slate-600 flex flex-col gap-1">
            <span>电阻 R：{resistance} Ω</span>
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={resistance}
              onChange={(e) => setResistance(Number(e.target.value))}
              className="accent-teal-600"
            />
          </label>
        </div>

        <div className="rounded-xl bg-white border border-indigo-100 p-3 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">三角形内角和</span>
            <span className="font-mono text-[11px] text-indigo-700">180°</span>
          </div>
          <div className="flex items-center justify-center py-1">
            <svg viewBox="0 0 180 110" className="w-40 h-24">
              <polygon
                points={`${90 + (angleA - 50) * 0.6},12 24,96 156,96`}
                fill="#E0E7FF"
                stroke="#4338CA"
                strokeWidth="2"
              />
              <text x="82" y="28" fontSize="10" fill="#312E81">{angleA}°</text>
              <text x="34" y="90" fontSize="10" fill="#312E81">{angleB}°</text>
              <text x="128" y="90" fontSize="10" fill="#312E81">{angleC}°</text>
            </svg>
          </div>
          <label className="text-[11px] text-slate-600 flex flex-col gap-1">
            <span>拖动顶角 ∠A：{angleA}°（∠C 自动 = {angleC}°）</span>
            <input
              type="range"
              min="25"
              max="95"
              step="1"
              value={angleA}
              onChange={(e) => setAngleA(Number(e.target.value))}
              className="accent-indigo-600"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 7. 3D 饮品酒单（对应 prototype image_e3da0d48.png）---------------- */
function DrinkMenuDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [cat, setCat] = useState<'Mocktails' | 'Cocktails'>('Mocktails');
  const [tilt, setTilt] = useState(0);
  const drinks =
    cat === 'Mocktails'
      ? [
          { name: 'Cranberry Fizz', price: '¥58', desc: '蔓越莓、青柠与苏打气泡，清爽无酒精' },
          { name: 'Rosemary Citrus Spritz', price: '¥62', desc: '新鲜柚子、迷迭香与接骨木花气泡' },
          { name: 'Virgin Mojito', price: '¥54', desc: '鲜摘薄荷与冰镇青柠汁，零负担特调' },
        ]
      : [
          { name: 'Spiced Negroni', price: '¥88', desc: '烟熏橙皮与金酒，微苦回甘冬季限定' },
          { name: 'Yuzu Highball', price: '¥78', desc: '日本柚子与高球气泡，轻盈爽冽' },
          { name: 'Velvet Espresso', price: '¥92', desc: '现萃意式浓缩融合黑朗姆，丝滑微醺' },
        ];

  return (
    <div className="w-full h-full bg-[#F3ECE1] text-[#3B2E22] p-4 sm:p-5 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between border-b border-[#E3D7C6] pb-2">
        <span className="font-serif italic text-base">merry &amp; mix.</span>
        <div className="flex gap-1.5">
          {(['Mocktails', 'Cocktails'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCat(c);
                setTilt((t) => (t === 0 ? 12 : -t));
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                cat === c ? 'bg-[#3B2E22] text-white' : 'bg-white/70 text-[#6A5643]'
              }`}
            >
              {c === 'Mocktails' ? '无酒精 Mocktails' : '鸡尾酒 Cocktails'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center py-2">
        <div
          onClick={() => setTilt((t) => (t >= 18 ? -18 : t + 18))}
          className="cursor-pointer px-6 py-4 rounded-full bg-white/65 border border-white shadow-[0_14px_30px_rgba(120,90,60,0.12)] flex items-center gap-4 transition-transform duration-500"
          style={{ transform: `perspective(600px) rotateY(${tilt}deg)` }}
        >
          <span className="w-11 h-11 rounded-full bg-amber-100/90 flex items-center justify-center text-amber-800">
            <span className="material-symbols-outlined text-[24px]">local_bar</span>
          </span>
          <div>
            <p className="font-serif text-sm italic">A little holiday spirit.</p>
            <p className="text-[11px] text-[#7D6A56]">轻点杯盘体验 3D 旋转视角</p>
          </div>
        </div>
      </div>

      <div className={`grid gap-2 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {drinks.map((d) => (
          <div key={d.name} className="rounded-xl bg-white/85 border border-[#E5DACA] p-3 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-1">
              <span className="font-semibold text-xs text-[#2E241B] truncate">{d.name}</span>
              <span className="text-[11px] font-mono text-[#8A623C]">{d.price}</span>
            </div>
            <p className="text-[10px] text-[#6E5C4A] leading-relaxed">{d.desc}</p>
            {cat === 'Mocktails' && (
              <span className="text-[9px] w-fit px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                Alcohol-free
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 8. 圣诞二维码树（顺序追光 / 波浪呼吸 / 星闪） ---------------- */
function QrTreeDemo() {
  const [theme, setTheme] = useState<'gold' | 'neon' | 'snow'>('gold');
  const [mode, setMode] = useState<'chase' | 'wave' | 'sparkle' | 'steady'>('chase');
  const [speed, setSpeed] = useState<'slow' | 'fast'>('fast');
  const [tick, setTick] = useState(0);

  const palette = {
    gold: ['#F59E0B', '#FDE68A', '#FB923C', '#FEF3C7'],
    neon: ['#38BDF8', '#A78BFA', '#34D399', '#F472B6'],
    snow: ['#E0F2FE', '#BAE6FD', '#FFFFFF', '#7DD3FC'],
  }[theme];

  const rows = [1, 3, 5, 7, 9];
  const totalNodes = rows.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (mode === 'steady') return;
    const ms = speed === 'fast' ? 120 : 280;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [mode, speed]);

  let runningIndex = 0;

  return (
    <div className="w-full h-full bg-[#090E18] text-white p-4 sm:p-5 flex items-center justify-between gap-4 overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center gap-1.5">
        <span
          className="material-symbols-outlined text-amber-300 text-[24px] anim-fairy-star"
          style={{ filter: 'drop-shadow(0 0 10px rgba(251,191,36,0.9))' }}
        >
          star
        </span>
        {rows.map((count, rIdx) => (
          <div key={rIdx} className="flex gap-1.5">
            {Array.from({ length: count }).map((_, cIdx) => {
              const idx = runningIndex++;
              const color = palette[(rIdx + cIdx) % palette.length];
              let intensity = 0.72;
              if (mode === 'chase') {
                const head = tick % totalNodes;
                const dist = (head - idx + totalNodes) % totalNodes;
                intensity = dist === 0 ? 1 : dist <= 3 ? 0.85 - dist * 0.16 : dist <= 6 ? 0.35 : 0.16;
              } else if (mode === 'wave') {
                const activeRow = tick % rows.length;
                const rowDist = Math.abs(activeRow - rIdx);
                intensity = rowDist === 0 ? 1 : rowDist === 1 ? 0.52 : 0.18;
              } else if (mode === 'sparkle') {
                const lit = (idx * 7 + tick * 5) % 4 === 0;
                intensity = lit ? 1 : 0.22;
              }
              return (
                <span
                  key={cIdx}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-[3px] transition-all duration-150"
                  style={{
                    backgroundColor: color,
                    opacity: intensity,
                    transform: `scale(${intensity > 0.8 ? 1.15 : 0.92})`,
                    boxShadow: intensity > 0.65 ? `0 0 ${intensity * 12}px ${color}` : 'none',
                  }}
                />
              );
            })}
          </div>
        ))}
        <div className="w-6 h-5 bg-amber-900 rounded-sm mt-1" />
      </div>

      <div className="w-40 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md p-3 flex flex-col gap-2 text-xs shrink-0">
        <span className="font-bold text-[11px] text-white/90">闪烁模式</span>
        <div className="grid grid-cols-2 gap-1">
          {(
            [
              { id: 'chase', label: '顺序追光' },
              { id: 'wave', label: '波浪呼吸' },
              { id: 'sparkle', label: '星闪' },
              { id: 'steady', label: '常亮' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-1.5 py-1 rounded text-[10px] font-semibold transition-colors ${
                mode === m.id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/75 hover:bg-white/20'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <span className="font-bold text-[11px] text-white/90 mt-1">灯光主题</span>
        {(
          [
            { id: 'gold', label: '圣诞暖金' },
            { id: 'neon', label: '极光霓虹' },
            { id: 'snow', label: '落雪冰蓝' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            className={`px-2.5 py-1 rounded-lg text-left text-[10.5px] transition-colors ${
              theme === opt.id ? 'bg-white text-slate-900 font-bold' : 'bg-white/5 text-white/75 hover:bg-white/15'
            }`}
          >
            {opt.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 'fast' ? 'slow' : 'fast'))}
          className="mt-1 px-2 py-1 rounded border border-white/20 text-[10px] text-white/85 hover:bg-white/10"
        >
          速度：{speed === 'fast' ? '灵动快闪' : '舒缓慢闪'}
        </button>
      </div>
    </div>
  );
}

/* ---------------- 9. 3D 店铺（Loose Thread）---------------- */
function ClothingRackDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const items = [
    { name: 'Vintage Denim 70s', price: '¥680', color: 'bg-sky-800', tag: '夹克' },
    { name: 'Merino Knitwear', price: '¥520', color: 'bg-amber-700', tag: '针织' },
    { name: 'Flannel Work Shirt', price: '¥390', color: 'bg-emerald-800', tag: '衬衫' },
    { name: 'Wool Trench Coat', price: '¥980', color: 'bg-stone-600', tag: '大衣' },
  ];
  const [selected, setSelected] = useState(0);

  return (
    <div className="w-full h-full bg-[#F4EDE3] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="text-center">
        <p className="font-serif text-xl text-stone-800 tracking-wide">Loose Thread</p>
        <p className="text-[11px] text-stone-500">点击衣架上的单品放大查看面料与价格</p>
      </div>

      <div className="relative flex flex-col items-center my-auto">
        <div className="w-full h-1 bg-amber-700/60 rounded-full mb-3" />
        <div className={`grid gap-3 w-full ${deviceMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'}`}>
          {items.map((it, i) => {
            const active = i === selected;
            return (
              <button
                key={it.name}
                type="button"
                onClick={() => setSelected(i)}
                className={`rounded-xl p-2.5 flex flex-col items-center gap-2 border transition-all ${
                  active
                    ? 'bg-white border-stone-800 -translate-y-2 shadow-lg scale-[1.03]'
                    : 'bg-white/60 border-stone-200 hover:bg-white'
                }`}
              >
                <div className={`w-full h-16 sm:h-20 rounded-lg ${it.color} opacity-90`} />
                <span className="text-[10px] font-semibold text-stone-800 truncate w-full text-center">
                  {it.name}
                </span>
                <span className="text-[10px] font-mono text-stone-500">{it.price}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl bg-white px-3.5 py-2 border border-stone-200 flex items-center justify-between text-xs">
        <span className="font-semibold text-stone-800">
          {items[selected].name} · {items[selected].tag}
        </span>
        <span className="font-mono font-bold text-stone-900">{items[selected].price}</span>
      </div>
    </div>
  );
}

/* ---------------- 10. 圣诞日历拆盲盒活动站 ---------------- */
function AdventCalendarDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [opened, setOpened] = useState<number[]>([1, 2, 12]);
  const gifts: Record<number, string> = {
    1: '满 199 减 30 礼券',
    2: '冬季限定贴纸',
    3: '买二赠一',
    4: '包邮特权',
    5: '热红酒香氛小样',
    6: '早鸟 88 折',
    7: '帆布袋兑换券',
    8: '积分翻倍卡',
    9: '隐藏款挂件',
    10: '咖啡试饮券',
    11: '限定贺卡套装',
    12: '🎉 今日惊喜：全场 8 折码 WINTER12',
  };
  const [lastMsg, setLastMsg] = useState('点击任意礼盒门拆开今日惊喜');

  return (
    <div className="w-full h-full bg-[#DCEEF8] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-serif font-bold text-base text-slate-900">Door 12 is ready to open</span>
        <span className="text-[11px] text-sky-900 bg-white/80 px-2 py-0.5 rounded-full">
          已解锁 {opened.length}/12
        </span>
      </div>
      <div className={`grid gap-2 my-auto ${deviceMode === 'mobile' ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {Array.from({ length: 12 }).map((_, i) => {
          const day = i + 1;
          const isOpen = opened.includes(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => {
                if (!isOpen) setOpened((o) => [...o, day]);
                setLastMsg(gifts[day] || '惊喜礼遇');
              }}
              className={`h-12 sm:h-14 rounded-xl font-bold text-sm transition-all flex items-center justify-center border ${
                isOpen
                  ? 'bg-white text-rose-700 border-rose-200 shadow-sm'
                  : day === 12
                  ? 'bg-amber-400 text-amber-950 border-amber-500 animate-pulse'
                  : 'bg-sky-700/85 text-white border-sky-800 hover:bg-sky-600'
              }`}
            >
              {isOpen ? '🎁' : day}
            </button>
          );
        })}
      </div>
      <div className="rounded-xl bg-white/90 border border-sky-200 px-3 py-2 text-xs text-slate-800 font-medium">
        {lastMsg}
      </div>
    </div>
  );
}

/* ---------------- 11. B2B 客户交易室与询价计算器 ---------------- */
function QuoteCalcDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
  const [kva, setKva] = useState(500);
  const [qty, setQty] = useState(2);
  const [install, setInstall] = useState(true);
  const unitPrice = 12000 + kva * 28;
  const total = unitPrice * qty + (install ? 8500 * qty : 0);

  return (
    <div className="w-full h-full bg-[#F2F4F8] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-slate-900">Bramwell 实时设备报价计算器</span>
        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">PDF 提案</span>
      </div>

      <div className={`grid gap-3 my-auto ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-3">
          <label className="text-xs text-slate-700 flex flex-col gap-1">
            <span className="font-semibold">机组功率：{kva} kVA</span>
            <input type="range" min="100" max="1000" step="50" value={kva} onChange={(e) => setKva(Number(e.target.value))} />
          </label>
          <label className="text-xs text-slate-700 flex flex-col gap-1">
            <span className="font-semibold">采购数量：{qty} 台</span>
            <input type="range" min="1" max="8" step="1" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" checked={install} onChange={(e) => setInstall(e.target.checked)} className="rounded" />
            <span>含现场吊装与调试服务</span>
          </label>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-2">
          <div className="text-[11px] text-slate-500 flex justify-between">
            <span>主机单价</span>
            <span className="font-mono text-slate-800">¥{unitPrice.toLocaleString()}</span>
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between">
            <span>安装调试</span>
            <span className="font-mono text-slate-800">¥{(install ? 8500 * qty : 0).toLocaleString()}</span>
          </div>
          <div className="border-t border-slate-100 pt-2 flex items-baseline justify-between">
            <span className="text-xs font-bold text-slate-800">估算总价</span>
            <span className="font-mono text-lg font-bold" style={{ color: accent }}>
              ¥{total.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 12. 智慧城市与园区运营指挥大屏 ---------------- */
function SmartDashboardDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1800);
    return () => clearInterval(t);
  }, []);

  const bars = [48, 62, 55, 78, 66, 84].map((v, i) => 30 + ((v + tick * (i + 3)) % 60));

  return (
    <div className="w-full h-full bg-[#08111F] text-sky-50 p-4 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between border-b border-sky-500/20 pb-2">
        <span className="font-bold text-xs sm:text-sm tracking-wide text-sky-200">
          智慧园区运营指挥大屏
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          动态数据模拟
        </span>
      </div>

      <div className={`grid gap-2.5 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'}`}>
        {[
          { label: '在园人数', val: (12480 + (tick % 9) * 14).toLocaleString(), tone: 'text-sky-300' },
          { label: '实时能耗', val: `${248 + (tick % 5)} MW`, tone: 'text-emerald-300' },
          { label: '空气指数', val: `${42 + (tick % 4)} 优`, tone: 'text-cyan-300' },
          { label: '设备在线', val: '99.4%', tone: 'text-amber-300' },
        ].map((k) => (
          <div key={k.label} className="rounded-xl bg-[#0F1E36] border border-sky-400/20 p-2.5 flex flex-col justify-center">
            <span className="text-[10px] text-sky-200/70">{k.label}</span>
            <span className={`font-mono text-sm sm:text-base font-bold ${k.tone}`}>{k.val}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#0D1A2E] border border-sky-400/20 p-3 flex items-end justify-between gap-2 h-28">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div
              className="w-full rounded-t bg-gradient-to-t from-sky-600 to-cyan-300 transition-all duration-700"
              style={{ height: `${h}%` }}
            />
            <span className="text-[9px] text-sky-300/70">{i * 4}h</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 13. 本体平台 · 设备运行监控台 ---------------- */
function OntologyMonitorDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const nodes = [
    { id: 'turbine', label: 'Turbine T-42', role: '核心机组', vib: '13.7 mm/s²', temp: '74.8°C', status: '警告' },
    { id: 'bearing', label: 'Bearing B1', role: '前主轴轴承', vib: '15.2 mm/s²', temp: '78.1°C', status: '警告' },
    { id: 'motor', label: 'Motor M-09', role: '驱动电机', vib: '3.4 mm/s²', temp: '49.2°C', status: '正常' },
  ];
  const [active, setActive] = useState(0);
  const cur = nodes[active];

  return (
    <div className="w-full h-full bg-[#09101D] text-slate-100 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="font-bold text-xs sm:text-sm text-emerald-300">OntoSphere · 资产本体联动监控</span>
        <span className="text-[10px] text-slate-400">点击节点切换遥测</span>
      </div>

      <div className={`grid gap-3 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-6'} rounded-xl bg-[#0F192B] border border-white/10 p-3 flex flex-col justify-center gap-2`}>
          {nodes.map((n, i) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-lg px-3 py-2 border text-left flex items-center justify-between transition-all ${
                active === i
                  ? 'border-amber-400/80 bg-amber-400/10'
                  : 'border-white/10 bg-white/5 hover:border-emerald-400/40'
              }`}
            >
              <div>
                <p className="text-xs font-bold">{n.label}</p>
                <p className="text-[10px] text-slate-400">{n.role}</p>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                  n.status === '警告' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {n.status}
              </span>
            </button>
          ))}
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-6'} rounded-xl bg-[#0F192B] border border-white/10 p-3 flex flex-col justify-between gap-2`}>
          <p className="text-xs font-bold text-white">{cur.label} 实时指标</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-950/60 p-2">
              <span className="text-[10px] text-slate-400">振动速度</span>
              <p className="font-mono text-xs font-bold text-amber-300">{cur.vib}</p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-2">
              <span className="text-[10px] text-slate-400">轴承温度</span>
              <p className="font-mono text-xs font-bold text-emerald-300">{cur.temp}</p>
            </div>
          </div>
          <p className="text-[10px] text-slate-300/80 bg-white/5 rounded-lg p-2">
            {cur.status === '警告'
              ? '预警溯源：Vibration 超过 12 mm/s² 阈值，建议安排检修。'
              : '运行平稳：各项指标均在健康基线范围内。'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 14. 现场设备巡检与工单系统 ---------------- */
function DeviceInspectDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
  const [tasks, setTasks] = useState([
    { id: '33112', name: '反应釜 R-101', status: '已完成' },
    { id: '33113', name: '离心泵 CP-04', status: '有预警' },
    { id: '33114', name: '储罐 T-502', status: '待检' },
  ]);

  const toggleStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === '已完成' ? '有预警' : t.status === '有预警' ? '待检' : '已完成' }
          : t
      )
    );
  };

  return (
    <div className="w-full h-full bg-[#F2F5FA] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-slate-900">今日巡检任务列表</span>
        <span className="text-[10px] text-slate-500">点击状态切换巡检结果</span>
      </div>

      <div className="flex flex-col gap-2">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[10px] text-slate-400">#{t.id}</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{t.name}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {deviceMode === 'desktop' && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 inline-flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[12px]">qr_code_scanner</span>
                  扫码
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleStatus(t.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  t.status === '已完成'
                    ? 'bg-emerald-100 text-emerald-800'
                    : t.status === '有预警'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {t.status}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto text-[11px] text-slate-600 flex items-center justify-between px-1">
        <span>已完成 {tasks.filter((t) => t.status === '已完成').length} / {tasks.length}</span>
        <span className="font-semibold" style={{ color: accent }}>异常项自动触发复核工单</span>
      </div>
    </div>
  );
}

/* ---------------- 15. 阳光儿科诊所预约主页 ---------------- */
function PediatricClinicDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const doctors = ['陈晓梅 · 呼吸儿科', '林医生 · 儿童保健', '周主任 · 皮肤过敏'];
  const slots = ['09:00', '10:00', '11:30', '14:00', '15:00', '16:30'];
  const [doc, setDoc] = useState(0);
  const [slot, setSlot] = useState('10:00');
  const [booked, setBooked] = useState(false);

  return (
    <div className="w-full h-full bg-[#F1F7F5] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-teal-950">阳光儿童诊所 · 便捷预约</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-teal-700 border border-teal-100">
          疫苗 &amp; 儿保
        </span>
      </div>

      <div className={`grid gap-3 my-auto ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <div className="rounded-xl bg-white p-3 border border-teal-100 flex flex-col gap-1.5">
          <span className="text-[11px] font-bold text-slate-700 mb-0.5">1. 选择儿科医生</span>
          {doctors.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDoc(i);
                setBooked(false);
              }}
              className={`text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                doc === i ? 'bg-teal-600 text-white font-semibold' : 'bg-slate-50 text-slate-700 hover:bg-teal-50'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-white p-3 border border-teal-100 flex flex-col gap-2">
          <span className="text-[11px] font-bold text-slate-700">2. 选择就诊时段</span>
          <div className="grid grid-cols-3 gap-1.5">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSlot(s);
                  setBooked(false);
                }}
                className={`py-1.5 rounded-lg text-[11px] font-mono border ${
                  slot === s ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBooked(true)}
            className="mt-auto py-1.5 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800"
          >
            {booked ? `已预留：${slot}` : '确认预约时段'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 16. 互联网医院在线问诊门户 ---------------- */
function InternetHospitalDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [dept, setDept] = useState('儿科');
  const depts = ['儿科', '呼吸内科', '皮肤科', '心血管科', '中医科', '骨科'];
  return (
    <div className="w-full h-full bg-[#F0F6FC] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-sky-950">互联网医院 · 线上复诊门户</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
          ● 视频接诊中
        </span>
      </div>

      <div className={`grid gap-3 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} rounded-xl bg-white p-3 border border-sky-100 flex flex-col gap-2`}>
          <span className="text-[11px] font-bold text-slate-700">科室快捷分诊</span>
          <div className="grid grid-cols-3 gap-1.5">
            {depts.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDept(d)}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  dept === d ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-900 hover:bg-sky-100'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} rounded-xl bg-white p-3 border border-sky-100 flex flex-col justify-between gap-2`}>
          <span className="text-[11px] font-bold text-slate-700">{dept} · 电子处方动态</span>
          <p className="text-[11px] text-slate-600 bg-sky-50 rounded-lg p-2">
            处方 #EP2405-03<br />
            当前状态：药师审方通过
          </p>
          <span className="text-[10px] text-sky-700 font-semibold">下次复诊提醒：7 天后</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- NEW: Corvid M1 相机快门闪光灯交互演示 ---------------- */
function CorvidCameraDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [flashCount, setFlashCount] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [autoStrobe, setAutoStrobe] = useState(true);
  const [iso, setIso] = useState('ISO 400');

  const triggerShutter = () => {
    setFlashKey((k) => k + 1);
    setFlashCount((c) => c + 1);
  };

  useEffect(() => {
    if (!autoStrobe) return;
    const id = window.setInterval(() => {
      setFlashKey((k) => k + 1);
    }, 3400);
    return () => window.clearInterval(id);
  }, [autoStrobe]);

  return (
    <div className="w-full h-full bg-[#090B0E] text-white p-4 flex flex-col gap-3 overflow-hidden">
      <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-white/15 bg-black">
        <img
          src={imgCorvidCamera}
          alt="Corvid M1"
          className="w-full h-full object-cover"
        />

        {/* Viewfinder AF brackets */}
        <div
          key={`af-${flashKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 anim-camera-af"
        >
          <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-400" />
          <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-amber-400" />
          <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-amber-400" />
          <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-amber-400" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-400" />
        </div>

        {/* Lens radial flash bloom */}
        {flashKey > 0 && (
          <div
            key={`bloom-${flashKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(255,215,150,0.6)_34%,transparent_72%)] anim-camera-flash-instant"
          />
        )}

        {/* Instant full-screen strobe flash */}
        {flashKey > 0 && (
          <div
            key={`flash-${flashKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white mix-blend-screen anim-camera-flash-instant"
          />
        )}

        {/* HUD overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-white/90">
          <span className="px-2 py-0.5 rounded bg-black/60 border border-white/15 backdrop-blur-sm">
            M · 1/250s · f/1.4 · {iso}
          </span>
          <span className="px-2 py-0.5 rounded bg-black/60 border border-amber-400/50 text-amber-300 backdrop-blur-sm">
            已拍摄 {flashCount} 张
          </span>
        </div>
      </div>

      <div className={`flex ${deviceMode === 'mobile' ? 'flex-col' : 'flex-row items-center'} justify-between gap-2`}>
        <div className="flex items-center gap-1.5">
          {['ISO 100', 'ISO 400', 'ISO 1600'].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setIso(val)}
              className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                iso === val ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-white/75 hover:bg-white/20'
              }`}
            >
              {val}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoStrobe((v) => !v)}
            className="px-2 py-1 rounded border border-white/20 text-[10px] text-white/80 hover:bg-white/10"
          >
            自动闪光：{autoStrobe ? '开' : '关'}
          </button>
        </div>

        <button
          type="button"
          onClick={triggerShutter}
          className="px-4 py-1.5 rounded-full bg-white text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-amber-300 transition-colors"
        >
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">photo_camera</span>
          <span>咔嚓拍摄（闪光）</span>
        </button>
      </div>
    </div>
  );
}

/* ---------------- NEW: 海外脱口秀巡演站 ---------------- */
function StandupComedianDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [jokeIdx, setJokeIdx] = useState(0);
  const [booked, setBooked] = useState<string | null>(null);
  const jokes = [
    '「在伦敦打车就像找前任复合——起步价很高，而且永远绕路。」',
    '「AI 抢不走脱口秀演员的工作，因为机器人还没学会在冷场时强颜欢笑。」',
    '「我爸问我什么时候找份正经工作，我说我现在每天逗笑 800 个人，比他公司年会管用。」',
  ];
  const shows = [
    { city: 'New York · Beacon Theatre', date: '10/18', status: '余票紧张' },
    { city: 'London · Hammersmith Apollo', date: '10/25', status: '可购票' },
    { city: 'Chicago · Chicago Theatre', date: '11/01', status: '可购票' },
  ];

  return (
    <div className="w-full h-full bg-[#110D0A] text-[#F7F1E8] p-4 flex flex-col justify-between gap-3 overflow-y-auto relative">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
        <div>
          <p className="font-serif text-lg tracking-wide text-amber-200">ALEXEI VOLKOV</p>
          <p className="text-[10px] text-amber-100/60">Stand-Up Comedy · World Tour 2027</p>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
          ● LIVE 巡演中
        </span>
      </div>

      <div className="rounded-xl bg-[#1C1611] border border-amber-400/20 p-3.5 flex flex-col gap-2">
        <p className="text-[10px] font-mono text-amber-400">热门 Crowd Work 现场摘录</p>
        <p className="text-xs sm:text-sm leading-relaxed text-amber-50">{jokes[jokeIdx]}</p>
        <button
          type="button"
          onClick={() => setJokeIdx((i) => (i + 1) % jokes.length)}
          className="self-start px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-bold hover:bg-amber-300"
        >
          换个段子哈哈一下
        </button>
      </div>

      <div className={`grid gap-2 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {shows.map((s) => (
          <div key={s.city} className="rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col gap-1.5">
            <span className="font-mono text-[10px] text-amber-300">{s.date} · {s.status}</span>
            <span className="text-[11px] font-semibold truncate">{s.city}</span>
            <button
              type="button"
              onClick={() => setBooked(s.city)}
              className={`py-1 rounded text-[10px] font-bold transition-colors ${
                booked === s.city ? 'bg-emerald-400 text-slate-950' : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {booked === s.city ? '已锁座占位' : '抢购门票'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- NEW: 深夜播客脱口秀 ---------------- */
function PodcastTalkshowDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [ep, setEp] = useState(0);
  const [playing, setPlaying] = useState(true);
  const episodes = [
    { num: 'EP 247', title: '建筑与未来城市漫谈', guest: 'Aisha Khan', dur: '52:10' },
    { num: 'EP 246', title: '凌晨三点还在写代码的人', guest: 'Kenji Tanaka', dur: '44:28' },
    { num: 'EP 245', title: '喜剧演员如何克服冷场', guest: 'Marcus Cole', dur: '61:05' },
  ];

  return (
    <div className="w-full h-full bg-[#0C1A1D] text-white p-4 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-serif text-lg text-amber-200">The Late Night Conversation</p>
          <p className="text-[10px] text-teal-200/70">Elias Thorne 深夜对谈播客</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-bold"
        >
          {playing ? '⏸ 暂停' : '▶ 播放'}
        </button>
      </div>

      <div className="rounded-xl bg-[#13292D] border border-teal-400/20 p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-amber-200">{episodes[ep].num} · {episodes[ep].title}</span>
          <span className="font-mono text-[10px] text-teal-200/70">{episodes[ep].dur}</span>
        </div>
        <div className="h-12 flex items-end gap-1 px-1">
          {Array.from({ length: 28 }).map((_, i) => (
            <span
              key={i}
              className={`flex-1 rounded-full bg-gradient-to-t from-teal-400 to-amber-300 ${playing ? 'anim-eq-bar' : ''}`}
              style={{
                height: `${28 + ((i * 23) % 72)}%`,
                animationDelay: `${(i * 90) % 900}ms`,
              }}
            />
          ))}
        </div>
        <p className="text-[10.5px] text-teal-100/75">本期嘉宾：{episodes[ep].guest}</p>
      </div>

      <div className={`grid gap-2 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {episodes.map((item, idx) => (
          <button
            key={item.num}
            type="button"
            onClick={() => {
              setEp(idx);
              setPlaying(true);
            }}
            className={`p-2.5 rounded-lg text-left border transition-colors ${
              idx === ep ? 'bg-amber-400/15 border-amber-300/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <p className="font-mono text-[10px] text-amber-300">{item.num}</p>
            <p className="text-[11px] font-semibold truncate">{item.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- NEW: 命令行交互简历 ---------------- */
function TerminalResumeDemo({ deviceMode: _deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const cmds: Record<string, string[]> = {
    whoami: ['Lex · 全栈开发者 & 创意前端工程师', '擅长把冰冷的功能做成有体温、有动效的网页。'],
    experience: ['├─ 2021-至今 · Studio Form · 高级前端负责人', '├─ 2019-2021 · InnoLabs · 全栈工程师', '└─ 2017-2019 · PixelCore · UI 动效开发'],
    skills: ['React / TypeScript / Tailwind / WebGL / Node.js', '审美在线 · 性能洁癖 · 乐于写好玩的小工具'],
    contact: ['Email: lex@terminal.dev', 'GitHub: github.com/lex-creative'],
    fun: ['☕ 每天 3 杯手冲 | 🎸 周末弹木吉他 | 🐱 一只叫 Pixel 的橘猫'],
  };
  const [active, setActive] = useState<string>('whoami');

  return (
    <div className="w-full h-full bg-[#0B0F14] text-emerald-300 font-mono p-4 flex flex-col gap-3 overflow-y-auto text-xs">
      <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
        <span className="ml-2 text-[10.5px] text-slate-400">lex@portfolio:~</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {Object.keys(cmds).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setActive(k)}
            className={`px-2.5 py-1 rounded text-[10.5px] transition-colors ${
              active === k
                ? 'bg-emerald-400 text-slate-950 font-bold'
                : 'bg-white/10 text-emerald-200 hover:bg-white/15'
            }`}
          >
            $ {k}
          </button>
        ))}
      </div>

      <div className="flex-1 rounded-xl bg-[#111822] border border-emerald-500/20 p-3.5 flex flex-col gap-1.5 leading-relaxed">
        <p className="text-amber-300">lex@portfolio:~$ {active}</p>
        {cmds[active].map((line) => (
          <p key={line} className="text-slate-100">{line}</p>
        ))}
        <p className="text-emerald-400/70 mt-auto pt-2 text-[10px]">点击上方任意命令切换输出内容 _</p>
      </div>
    </div>
  );
}

/* ---------------- NEW: 杂志风故事简历 ---------------- */
function EditorialBioDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [ch, setCh] = useState(0);
  const chapters = [
    { key: '01 起源', title: '从纸媒排版到数字叙事', quote: '「好设计像一篇耐读的散文，不喧哗却让人久久记得。」', body: '毕业于伦敦皇家艺术学院，早年为独立杂志做版式设计，后来把纸张留白带入网页世界。' },
    { key: '02 理念', title: '用真实的故事连接人与品牌', quote: '「冰冷的参数会被遗忘，但打动人心的节奏永远有效。」', body: '坚持少即是多的视觉克制，拒绝模板化的廉价弹窗与套路排版。' },
    { key: '03 作品', title: '跨越伦敦、巴黎与纽约的合作', quote: '「每一个项目，都是一次共同编写新章节的旅程。」', body: '服务过独立书店、精品咖啡、艺术画廊与科技初创品牌。' },
    { key: '04 愿景', title: '做有生命力的安静网页', quote: '「希望十年后再打开你的网站，依然觉得体面、温柔。」', body: '目前开放远程品牌官网与个人数字花园定制预约。' },
  ];

  return (
    <div className="w-full h-full bg-[#F7F3EA] text-[#2B2622] p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-baseline justify-between border-b border-[#D8CEC0] pb-2">
        <span className="font-serif text-lg font-bold">ELIZA CARTER</span>
        <span className="text-[10px] text-[#8A7360]">叙事型「关于我」简历</span>
      </div>

      <div className={`grid gap-3 my-auto ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-4'} flex flex-col gap-1.5`}>
          {chapters.map((c, idx) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCh(idx)}
              className={`px-3 py-2 rounded-lg text-left text-xs font-serif transition-colors ${
                idx === ch ? 'bg-[#A85537] text-white font-semibold' : 'bg-white/70 text-[#5C4E44] hover:bg-white'
              }`}
            >
              {c.key}
            </button>
          ))}
        </div>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-8'} rounded-xl bg-white border border-[#E5DCCF] p-4 flex flex-col gap-2`}>
          <p className="font-serif text-base font-bold text-[#2B2622]">{chapters[ch].title}</p>
          <p className="text-xs italic text-[#A85537] border-l-2 border-[#A85537] pl-2.5">
            {chapters[ch].quote}
          </p>
          <p className="text-xs text-[#544A42] leading-relaxed">{chapters[ch].body}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- NEW: 复古拼贴创意简历 ---------------- */
function ZineCvDemo({ deviceMode: _deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="w-full h-full bg-[#F6F2E8] text-slate-900 p-4 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <span className="font-black text-base tracking-tight text-blue-700">MAYA CHEN // ZINE CV</span>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="px-3 py-1 rounded-full bg-rose-600 text-white text-[10.5px] font-bold hover:bg-rose-700"
        >
          {flipped ? '切回正经履历' : '翻面看真实趣闻'}
        </button>
      </div>

      <div className="rounded-xl bg-white border-2 border-blue-700 shadow-[4px_4px_0_#1D4ED8] p-4 flex flex-col gap-2.5 my-auto">
        {!flipped ? (
          <>
            <span className="inline-block self-start px-2 py-0.5 rounded bg-blue-700 text-white text-[10px] font-bold">
              正经履历面
            </span>
            <p className="text-sm font-bold">独立视觉总监 · 7 年品牌与印刷经验</p>
            <div className="space-y-1.5 text-xs">
              {[
                { name: '品牌识别', pct: 92, color: 'bg-blue-700' },
                { name: '插画拼贴', pct: 86, color: 'bg-rose-600' },
                { name: '交互网页', pct: 78, color: 'bg-blue-700' },
              ].map((sk) => (
                <div key={sk.name} className="flex items-center gap-2">
                  <span className="w-16 text-[11px] font-semibold">{sk.name}</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${sk.color}`} style={{ width: `${sk.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <span className="inline-block self-start px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
              有趣彩蛋面
            </span>
            <p className="text-xs leading-relaxed">• 收集了 140 多本各国旧地铁图和独立小刊物。</p>
            <p className="text-xs leading-relaxed">• 写方案前必须把桌上的彩色荧光笔按色相排齐。</p>
            <p className="text-xs leading-relaxed">• 坚信「不好玩的简历是对读简历人时间的浪费」。</p>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- NEW: 演讲者媒体简介包 ---------------- */
function CreatorPresskitDemo({ deviceMode: _deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [len, setLen] = useState<'short' | 'med' | 'long'>('short');
  const [copied, setCopied] = useState(false);

  const bios = {
    short: 'Elara Vance，独立设计总监与峰会讲者，专注以人为本的极简数字产品体验。',
    med: 'Elara Vance 拥有 12 年跨国设计团队管理经验，长期探索设计伦理、排版美学与极简软件工具，曾受邀在 Cobalt、DesignThink 等国际峰会发表主题演讲。',
    long: '过去十二年间，Elara 曾主导多家知名科技与文化机构的品牌与界面升级。她相信优秀的设计不应制造焦虑，而是帮助人们更专注地思考与创作。目前常驻阿姆斯特丹，定期出版设计周报并举办线下极简工作坊。',
  };

  return (
    <div className="w-full h-full bg-[#DCE3EC] text-slate-900 p-4 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-slate-900">ELARA VANCE · Press Kit &amp; Bio</span>
        <div className="flex gap-1">
          {(
            [
              { id: 'short', label: '50 字简介' },
              { id: 'med', label: '主持词版' },
              { id: 'long', label: '完整故事' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setLen(t.id)}
              className={`px-2 py-1 rounded text-[10px] font-semibold ${
                len === t.id ? 'bg-blue-700 text-white' : 'bg-white text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-3 my-auto">
        <p className="text-xs sm:text-sm leading-relaxed text-slate-700">{bios[len]}</p>
        <button
          type="button"
          onClick={() => {
            if (navigator.clipboard) navigator.clipboard.writeText(bios[len]).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="self-start px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
        >
          {copied ? '已复制当前简介' : '一键复制此版本 Bio'}
        </button>
      </div>

      <div className="rounded-lg bg-white/80 px-3 py-2 text-[11px] text-slate-600 flex items-center justify-between">
        <span>NOW 此刻近况：筹备 2027 极简工作坊</span>
        <span className="font-mono text-[10px] text-blue-700">高清头像包可下载</span>
      </div>
    </div>
  );
}

/* ---------------- NEW. Bento 产品展厅（可拖拽旋转 / 展开变换 / 材质切换 3D 水晶） ---------------- */
function BentoProductHallDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [themeId, setThemeId] = useState<CrystalThemeId>('ice');
  const [exploded, setExploded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [rot, setRot] = useState<{ x: number; y: number } | null>(null);
  const dragRef = React.useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const isMobile = deviceMode === 'mobile';
  const themeSpec = CRYSTAL_THEMES[themeId];
  const cubeSize = isMobile ? 86 : 112;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    setAutoSpin(false);
    setRot((prev) => prev ?? { x: -22, y: 36 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setRot((prev) => {
      const base = prev ?? { x: -22, y: 36 };
      return {
        x: Math.max(-72, Math.min(72, base.x - dy * 0.65)),
        y: base.y + dx * 0.85,
      };
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden text-slate-900 select-none"
      style={{
        background: 'linear-gradient(155deg, #EEF2F7 0%, #E3E9F1 55%, #D9E1EB 100%)',
      }}
    >
      {/* Top Showroom Header */}
      <div className="shrink-0 px-4 py-2.5 flex items-center justify-between border-b border-black/5 bg-white/45 backdrop-blur-md">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.14em] text-slate-900 truncate">
            THE DESIGN SHOWROOM
          </p>
          <p className="text-[9.5px] tracking-[0.1em] text-slate-500">
            TRANSLUCENT CORE · 3D 交互展厅
          </p>
        </div>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/75 border border-black/5 text-slate-600 shrink-0">
          {themeSpec.label}
        </span>
      </div>

      {/* Main Bento Stage */}
      <div className="flex-1 min-h-0 p-3 sm:p-4 grid grid-cols-12 gap-2.5 sm:gap-3 items-center">
        {/* Left info card (desktop only) */}
        {!isMobile && (
          <div className="col-span-3 flex flex-col gap-2.5">
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">OPTICAL CORE</p>
              <p className="mt-1 text-xs font-semibold text-slate-900">双层折射晶体</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-600">
                外层 2×2 切割玻璃壳与内层反向自转暖光核，支持自由拖拽与展开。
              </p>
            </div>
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">交互提示</p>
              <p className="mt-1 text-[10.5px] text-slate-600">按住中间水晶任意拖拽旋转</p>
              <p className="mt-0.5 text-[10.5px] text-slate-600">点击下方按钮切换拆解与材质</p>
            </div>
          </div>
        )}

        {/* Center Interactive 3D Crystal Viewport */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`${
            isMobile ? 'col-span-12 h-[270px]' : 'col-span-6 h-full min-h-[260px]'
          } relative flex flex-col items-center justify-center rounded-2xl cursor-grab active:cursor-grabbing touch-none`}
        >
          <CrystalCube3D
            size={cubeSize}
            theme={themeId}
            exploded={exploded}
            autoSpin={autoSpin}
            manualRotX={autoSpin ? undefined : rot?.x ?? -22}
            manualRotY={autoSpin ? undefined : rot?.y ?? 36}
            showShadow={true}
          />
          <span className="pointer-events-none mt-1 text-[10px] text-slate-500/90">
            {autoSpin ? '自动 3D 旋转中 · 拖拽可自由控角' : '手动控角模式 · 可恢复自动旋转'}
          </span>
        </div>

        {/* Right telemetry cards (desktop only) */}
        {!isMobile && (
          <div className="col-span-3 flex flex-col gap-2.5">
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">GLOBAL REACH</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">2.5M</p>
              <p className="text-[10px] text-emerald-700 font-semibold">+18.4% 展厅停留提升</p>
            </div>
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3 flex flex-col gap-1.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">材质状态</p>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-slate-600">结构形态</span>
                <span className="font-semibold text-slate-900">
                  {exploded ? '展开折射' : '闭合立方'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-slate-600">渲染引擎</span>
                <span className="font-mono text-[10px] text-slate-700">CSS 3D</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 bg-white/65 backdrop-blur-md border-t border-black/5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(Object.keys(CRYSTAL_THEMES) as CrystalThemeId[]).map((id) => {
            const t = CRYSTAL_THEMES[id];
            const active = id === themeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setThemeId(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold transition-all border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: t.swatch }}
                />
                <span className="whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${
              exploded
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'
            }`}
          >
            {exploded ? '还原立方' : '展开变换'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSpin((v) => {
                const next = !v;
                if (next) setRot(null);
                return next;
              });
            }}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${
              autoSpin
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'
            }`}
          >
            {autoSpin ? '暂停旋转' : '自动旋转'}
          </button>
        </div>
      </div>
    </div>
  );
}
