import React, { useEffect, useState } from 'react';
import { AppIcon } from '../AppIcon';
import { SARAH_MEDIA, WEDDING_MEDIA } from '../DynamicCardCover';

export function WeddingInviteDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function RestaurantOrderDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function EventInviteDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
            <AppIcon name="qr_code_2" className="text-[42px] text-[#1D2340]" />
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
export function PersonalReadingDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function PersonalHomepageDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function PersonalResumeDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
