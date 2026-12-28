import React, { useEffect, useRef, useState } from 'react';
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

/* ---------------- NEW 3. 活动邀请（完整小站） ---------------- */
const EVENT_NAV = [
  { id: 'event-hero', label: '邀请' },
  { id: 'event-highlights', label: '亮点' },
  { id: 'event-agenda', label: '日程' },
  { id: 'event-speakers', label: '嘉宾' },
  { id: 'event-venue', label: '地点' },
  { id: 'event-rsvp', label: '报名' },
];

const EVENT_AGENDA = [
  { time: '14:00', title: '签到入场与自由逛展', desc: '凭电子票二维码签到，领取活动手册与茶歇券；展厅内陈列 12 件空间色彩小样，可自由拍照。' },
  { time: '14:30', title: '主题分享：自然与日常美学', desc: '主讲嘉宾从材料、光线与留白三个角度，拆解小户型也能落地的色彩搭配方法，含现场问答。' },
  { time: '15:40', title: '圆桌对谈：把家过成展厅', desc: '设计师、家居博主与空间主理人对谈，聊预算有限时先改哪一处最划算，观众可举手提问。' },
  { time: '16:30', title: '自由交流与下午茶歇', desc: '茶歇区自由交流，可与嘉宾合影、交换名片；17:00 抽取 3 份色彩咨询名额后散场。' },
];

const EVENT_SPEAKERS = [
  { name: '沈亦舟', role: '空间设计师', field: 'design', topic: '小户型的色彩秩序', bio: '从业 11 年，主持过 60+ 住宅与民宿项目，擅长用低饱和色块重构空间层次。' },
  { name: '唐小满', role: '家居内容创作者', field: 'life', topic: '把日常过成展厅', bio: '全网粉丝 80 万，分享租房改造与平价好物，现场带来她的「三件套改造法」。' },
  { name: '顾清晏', role: '材料顾问', field: 'design', topic: '涂料与织物的配色雷区', bio: '为多个家居品牌做材料选型，讲清色差、光泽度与耐脏性这些容易翻车的细节。' },
  { name: '林晚晴', role: '茶空间主理人', field: 'life', topic: '一席茶里的东方留白', bio: '经营独立茶空间 6 年，分享如何用器物与光影营造安静的角落，茶歇区有她的茶席。' },
];

export function EventInviteDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const compact = deviceMode === 'mobile';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState('event-hero');
  const [copied, setCopied] = useState('');
  const [openAgenda, setOpenAgenda] = useState(1);
  const [speakerField, setSpeakerField] = useState<'all' | 'design' | 'life'>('all');
  const [transport, setTransport] = useState<'metro' | 'drive' | 'bus'>('metro');
  const [interests, setInterests] = useState<string[]>(['色彩搭配']);
  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const [session, setSession] = useState<'talk' | 'roundtable' | 'both'>('both');
  const [ticket, setTicket] = useState<null | { code: string; name: string; count: number; session: string }>(null);
  const [formError, setFormError] = useState('');

  const goto = (id: string) => {
    setActiveNav(id);
    rootRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(label);
    window.setTimeout(() => setCopied(''), 1600);
  };

  const toggleInterest = (tag: string) =>
    setInterests((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const submitRsvp = () => {
    const name = guestName.trim();
    if (!name) {
      setFormError('请先填写参会姓名，再确认报名。');
      return;
    }
    setFormError('');
    const seed = Array.from(name).reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const sessionLabel = session === 'talk' ? '主题分享' : session === 'roundtable' ? '圆桌对谈' : '全场通票';
    setTicket({ code: `#HS-1116-${String(1000 + (seed % 9000))}`, name, count: guestCount, session: sessionLabel });
  };

  const speakers = speakerField === 'all' ? EVENT_SPEAKERS : EVENT_SPEAKERS.filter((s) => s.field === speakerField);
  const transportText = {
    metro: '地铁 10 号线团结湖站 B 口出，步行约 6 分钟到三里屯北街 11 号楼。',
    drive: '导航「三里屯北街 11 号楼」，楼下有付费停车场，周六车位紧张，建议提前 20 分钟到。',
    bus: '公交 113 / 406 路「三里屯站」下车，向北步行约 300 米即到。',
  }[transport];

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2.5">
      <h3 className="font-serif text-[14px] font-bold text-[#1D2340]">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-[#A23B2A] font-semibold">{en}</span>
      <span className="flex-1 h-px bg-[#E3DDD2]" />
    </div>
  );

  return (
    <div ref={rootRef} className="w-full h-full overflow-y-auto scroll-smooth bg-[#F7F4EE] text-[#1D2340]">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#F7F4EE]/90 backdrop-blur border-b border-[#E3DDD2] px-3 py-2 flex items-center gap-1.5">
        <span className="font-serif font-bold text-[13px] tracking-wide shrink-0">HUES SALON</span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">示例可替换</span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {EVENT_NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id ? 'bg-[#1D2340] text-white font-bold' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3">
        {/* Hero */}
        <section id="event-hero" className="scroll-mt-12 rounded-2xl bg-[#1D2340] text-white p-4 sm:p-5 shadow-sm">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#F2C9BC] bg-white/10 rounded-full px-2.5 py-1">
            <AppIcon name="calendar_month" className="text-[13px]" />
            11月16日 周六 14:00–17:00 · 北京三里屯
          </div>
          <h2 className="font-headline text-xl sm:text-2xl font-semibold leading-snug mt-2.5">
            秋季创意雅集：空间与色彩
          </h2>
          <p className="text-[11.5px] leading-relaxed text-white/75 mt-1.5 max-w-[520px]">
            一场给家居爱好者与设计从业者的线下小聚：听分享、看小样、喝下午茶，
            把「家为什么好看」聊到能直接回家动手。示例活动，换成你的主题与时间即可发邀请。
          </p>
          <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2 mt-3.5 text-center`}>
            {[
              ['4 位', '分享嘉宾'],
              ['80 席', '限量席位'],
              ['3 小时', '分享+茶歇'],
              ['免费', '凭票入场'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 border border-white/10 py-2">
                <div className="text-[14px] font-bold text-[#F2C9BC]">{v}</div>
                <div className="text-[9px] text-white/60">{l}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3.5">
            <button
              type="button"
              onClick={() => goto('event-rsvp')}
              className="text-[11px] font-bold bg-[#A23B2A] hover:bg-[#8E3222] text-white rounded-full px-4 py-2 transition-colors"
            >
              立即报名 ↓
            </button>
            <button
              type="button"
              onClick={() => copy('address', '北京市朝阳区三里屯北街 11 号楼 2F')}
              className="text-[11px] font-bold bg-white/10 hover:bg-white/20 text-white rounded-full px-4 py-2 transition-colors"
            >
              {copied === 'address' ? '✓ 地址已复制' : '复制活动地址'}
            </button>
          </div>
        </section>

        {/* 亮点 + 兴趣选择 */}
        <section id="event-highlights" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6E0D6] p-4 shadow-sm">
          {sectionTitle('活动亮点', 'HIGHLIGHTS')}
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[
              { icon: 'palette', title: '12 件色彩小样', desc: '涂料、织物、木作小样现场可摸可比，附配色清单带走。' },
              { icon: 'forum', title: '圆桌自由提问', desc: '把你家最难改的角落拍照带来，嘉宾现场给改造思路。' },
              { icon: 'local_cafe', title: '茶席下午茶', desc: '茶空间主理人现场设席，茶歇与交流区连在一起慢慢聊。' },
            ].map((h) => (
              <div key={h.title} className="rounded-xl bg-[#F7F4EE] border border-[#EDE6DA] p-3">
                <AppIcon name={h.icon} className="text-[20px] text-[#A23B2A]" />
                <p className="text-[12px] font-bold mt-1">{h.title}</p>
                <p className="text-[11px] leading-relaxed text-slate-600 mt-0.5">{h.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-semibold mt-3.5 mb-1.5">你最想听什么？点选后报名时一并告诉我们</p>
          <div className="flex flex-wrap gap-1.5">
            {['色彩搭配', '小户型改造', '材料避坑', '茶空间美学', '租房改造'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleInterest(tag)}
                className={`text-[10.5px] px-2.5 py-1.5 rounded-full font-semibold transition-colors ${
                  interests.includes(tag)
                    ? 'bg-[#A23B2A] text-white'
                    : 'bg-[#F4F2EC] text-slate-600 hover:bg-[#EDE6DA]'
                }`}
              >
                {interests.includes(tag) ? '✓ ' : ''}{tag}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-2">
            {interests.length ? `已选 ${interests.length} 项：${interests.join('、')}` : '还没选，点上面的标签试试'}
          </p>
        </section>

        {/* 日程（可展开） */}
        <section id="event-agenda" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6E0D6] p-4 shadow-sm">
          {sectionTitle('活动日程', 'AGENDA')}
          <div className="flex flex-col gap-2">
            {EVENT_AGENDA.map((it, idx) => (
              <div key={it.time} className="rounded-xl border border-[#EDE6DA] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAgenda(openAgenda === idx ? -1 : idx)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-[#F7F4EE] transition-colors"
                >
                  <span className="font-mono text-[11px] font-bold text-[#A23B2A] tabular-nums shrink-0">{it.time}</span>
                  <span className="text-[12px] font-semibold flex-1">{it.title}</span>
                  <AppIcon name={openAgenda === idx ? 'expand_less' : 'expand_more'} className="text-[16px] text-slate-400" />
                </button>
                {openAgenda === idx && (
                  <p className="px-3 pb-3 pl-[52px] text-[11px] leading-relaxed text-slate-600">{it.desc}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 嘉宾（可筛选） */}
        <section id="event-speakers" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6E0D6] p-4 shadow-sm">
          {sectionTitle('分享嘉宾', 'SPEAKERS')}
          <div className="flex gap-1.5 mb-3">
            {(
              [
                { id: 'all', label: '全部嘉宾' },
                { id: 'design', label: '设计专业' },
                { id: 'life', label: '生活方式' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSpeakerField(f.id)}
                className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                  speakerField === f.id ? 'bg-[#1D2340] text-white' : 'bg-[#F4F2EC] text-slate-600 hover:bg-[#EDE6DA]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {speakers.map((s) => (
              <article key={s.name} className="rounded-xl bg-[#F7F4EE] border border-[#EDE6DA] p-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#1D2340] text-[#F2C9BC] font-serif font-bold flex items-center justify-center text-[14px] shrink-0">
                    {s.name[0]}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold leading-tight">{s.name}</p>
                    <p className="text-[10px] text-slate-500">{s.role}</p>
                  </div>
                </div>
                <p className="text-[11.5px] font-semibold text-[#A23B2A] mt-2">《{s.topic}》</p>
                <p className="text-[11px] leading-relaxed text-slate-600 mt-0.5">{s.bio}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 地点与交通 */}
        <section id="event-venue" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6E0D6] p-4 shadow-sm">
          {sectionTitle('地点与交通', 'VENUE')}
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={compact ? '' : 'col-span-7'}>
              <p className="text-[13px] font-bold">朝阳区三里屯北街 11 号楼 2F</p>
              <p className="text-[11px] text-slate-500 mt-0.5">HUES 空间 · 2 楼展厅（示例地址）</p>
              <div className="flex gap-1.5 mt-3">
                {(
                  [
                    { id: 'metro', label: '地铁' },
                    { id: 'drive', label: '自驾' },
                    { id: 'bus', label: '公交' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTransport(t.id)}
                    className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                      transport === t.id ? 'bg-[#A23B2A] text-white' : 'bg-[#F4F2EC] text-slate-600 hover:bg-[#EDE6DA]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-[11.5px] leading-relaxed text-slate-600 mt-2.5 rounded-lg bg-[#F7F4EE] border border-[#EDE6DA] px-3 py-2">
                {transportText}
              </p>
            </div>
            <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-[#1D2340] text-white p-3.5 flex flex-col justify-between gap-2`}>
              <div>
                <p className="text-[11px] font-bold text-[#F2C9BC]">入场须知</p>
                <ul className="text-[11px] leading-relaxed text-white/75 mt-1.5 list-disc pl-4 flex flex-col gap-0.5">
                  <li>提前 15 分钟签到，迟到可从侧门入场</li>
                  <li>可带 1 位朋友，报名时人数选 2</li>
                  <li>现场可拍照，分享请带活动话题</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => copy('venue', '北京市朝阳区三里屯北街 11 号楼 2F HUES 空间')}
                className="text-[11px] font-bold bg-white/10 hover:bg-white/20 rounded-full px-3.5 py-2 transition-colors self-start"
              >
                {copied === 'venue' ? '✓ 已复制地址' : '复制完整地址'}
              </button>
            </div>
          </div>
        </section>

        {/* RSVP 报名 + 电子票 */}
        <section id="event-rsvp" className="scroll-mt-12 rounded-2xl bg-white border border-[#1D2340]/15 p-4 shadow-sm">
          {sectionTitle('报名 RSVP', 'RESERVE')}
          {ticket ? (
            <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <div className={`${compact ? '' : 'col-span-7'} rounded-xl bg-emerald-50 border border-emerald-200 p-3.5`}>
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-emerald-800">
                  <AppIcon name="check_circle" className="text-[17px]" />
                  报名成功，{ticket.name}！
                </p>
                <p className="text-[11.5px] leading-relaxed text-emerald-700 mt-1.5">
                  {ticket.count} 人 · {ticket.session}
                  {interests.length ? ` · 关注：${interests.join('、')}` : ''}
                  <br />
                  11月16日 14:00 三里屯北街 11 号楼 2F，凭右侧电子票签到。
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => copy('ticket', `HUES SALON 电子票 ${ticket.code} ${ticket.name} ${ticket.count}人 ${ticket.session} 11月16日14:00 三里屯北街11号楼2F`)}
                    className="text-[11px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-full px-3.5 py-2 transition-colors"
                  >
                    {copied === 'ticket' ? '✓ 票面信息已复制' : '复制票面信息'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicket(null)}
                    className="text-[11px] font-bold bg-white border border-emerald-300 text-emerald-700 rounded-full px-3.5 py-2 transition-colors"
                  >
                    修改报名
                  </button>
                </div>
              </div>
              <div className={`${compact ? '' : 'col-span-5'} rounded-xl border border-dashed border-[#C7BFAF] bg-[#F4F2EC] p-3.5 flex flex-col items-center justify-center gap-1 text-center`}>
                <AppIcon name="qr_code_2" className="text-[52px] text-[#1D2340]" />
                <p className="font-mono text-[11px] font-bold">{ticket.code}</p>
                <p className="text-[10px] text-slate-500">{ticket.name} · {ticket.count} 人 · 示例票面</p>
              </div>
            </div>
          ) : (
            <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">参会姓名 *</span>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="例如：周安琪"
                    className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#E3DDD2] text-[12px] focus:outline-none focus:border-[#A23B2A]"
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold">参会人数</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="w-6 h-6 rounded-full bg-[#F4F2EC] font-bold hover:bg-[#EDE6DA]">-</button>
                    <span className="font-mono text-[13px] font-bold w-4 text-center tabular-nums">{guestCount}</span>
                    <button type="button" onClick={() => setGuestCount((c) => Math.min(4, c + 1))} className="w-6 h-6 rounded-full bg-[#F4F2EC] font-bold hover:bg-[#EDE6DA]">+</button>
                    <span className="text-[10px] text-slate-400">人（最多 4）</span>
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-semibold">想参加的环节</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {(
                      [
                        { id: 'talk', label: '主题分享' },
                        { id: 'roundtable', label: '圆桌对谈' },
                        { id: 'both', label: '全场通票' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSession(s.id)}
                        className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                          session === s.id ? 'bg-[#1D2340] text-white' : 'bg-[#F4F2EC] text-slate-600 hover:bg-[#EDE6DA]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                {formError && <p className="text-[11px] font-semibold text-[#A23B2A]">{formError}</p>}
              </div>
              <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-[#F7F4EE] border border-[#EDE6DA] p-3.5 flex flex-col justify-between gap-2.5`}>
                <div className="text-[11.5px] leading-relaxed text-slate-600">
                  <p className="font-bold text-[#1D2340]">报名摘要</p>
                  <p className="mt-1">
                    {guestName.trim() || '（待填姓名）'} · {guestCount} 人 ·{' '}
                    {session === 'talk' ? '主题分享' : session === 'roundtable' ? '圆桌对谈' : '全场通票'}
                  </p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">
                    {interests.length ? `关注：${interests.join('、')}` : '未选关注话题，可去「亮点」区点选'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={submitRsvp}
                  className="w-full py-2.5 rounded-lg bg-[#1D2340] hover:bg-[#2A335C] text-white text-[12px] font-bold transition-colors"
                >
                  确认参会，生成电子票
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 页脚联系 */}
        <footer className="rounded-2xl bg-[#1D2340] text-white p-4 shadow-sm">
          <p className="font-serif font-bold text-[14px]">HUES SALON · 秋季创意雅集</p>
          <p className="text-[11px] text-white/65 mt-1 leading-relaxed">
            报名或改期问题，联系活动小助手（示例联系方式，替换成你的即可）。
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              ['邮箱', 'hello@hues-salon.example.com'],
              ['微信', 'hues_salon_demo'],
              ['电话', '138-0000-0000'],
            ].map(([label, value]) => (
              <button
                key={label}
                type="button"
                onClick={() => copy(label, value)}
                className="text-[11px] font-bold bg-white/10 hover:bg-white/20 rounded-full px-3.5 py-2 transition-colors"
              >
                {copied === label ? '✓ 已复制' : `${label}：${value}`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => goto('event-hero')}
              className="text-[11px] font-bold bg-[#A23B2A] hover:bg-[#8E3222] rounded-full px-3.5 py-2 transition-colors ml-auto"
            >
              回到顶部 ↑
            </button>
          </div>
          <p className="text-[9.5px] text-white/40 mt-3">
            本页为模板示例站点，活动、嘉宾与联系方式均为示例数据，复制提示词后换成你的真实活动即可上线邀约。
          </p>
        </footer>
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

/* ---------------- NEW 6. 个人简历（完整小站） ---------------- */
const RESUME_NAV = [
  { id: 'resume-hero', label: '概览' },
  { id: 'resume-exp', label: '经历' },
  { id: 'resume-projects', label: '项目' },
  { id: 'resume-skills', label: '技能' },
  { id: 'resume-contact', label: '联系' },
];

const RESUME_EXPS = [
  {
    year: '2021–至今',
    title: '资深 UX 设计师 · 某科技公司',
    tag: 'product',
    impact: '主导 3 次核心版本升级，活跃度 +24%',
    points: ['负责核心产品线体验策略与版本规划，带领 4 人设计小组', '推动新手引导改版，次日留存提升 9 个百分点'],
  },
  {
    year: '2019–2021',
    title: '产品设计师 · 某出行平台',
    tag: 'product',
    impact: '下单流程改版，转化率 +13%',
    points: ['重构下单与支付链路，减少 2 个决策步骤', '建立 A/B 测试设计规范，上线 20+ 组实验'],
  },
  {
    year: '2018–2019',
    title: '交互设计师 · 某音乐平台',
    tag: 'system',
    impact: '建立跨端设计规范，交付效率提升 40%',
    points: ['沉淀 120+ 组件的跨端设计系统，覆盖 iOS / Android / Web', '制定无障碍与深色模式规范并全量落地'],
  },
  {
    year: '2016–2018',
    title: 'UI 设计师 · 某设计工作室',
    tag: 'system',
    impact: '交付 15+ 品牌与界面项目，复购率 70%',
    points: ['负责品牌视觉与界面设计全流程', '整理工作室组件库与交付模板，新人上手周期减半'],
  },
];

const RESUME_PROJECTS = [
  {
    key: 'growth',
    tab: '增长改版',
    name: '核心产品新手引导改版',
    role: '设计负责人 · 2023',
    desc: '把 7 步注册引导压缩为 3 步，并用渐进式提示替代一次性弹窗。新用户 10 分钟内完成首个关键动作的比例明显提升，客服相关咨询同步下降。',
    metrics: ['次日留存 +9pt', '完成率 41%→68%', '咨询量 -32%'],
  },
  {
    key: 'system',
    tab: '设计系统',
    name: '跨端设计系统「Lattice」',
    role: '发起人 · 2019',
    desc: '从零搭建覆盖三端的组件库与设计令牌，统一颜色、间距与动效规范，设计与前端共用一套命名，新页面拼装时间大幅缩短。',
    metrics: ['120+ 组件', '交付效率 +40%', '三端一致性 95%'],
  },
  {
    key: 'checkout',
    tab: '交易链路',
    name: '出行平台下单流程重构',
    role: '主设 · 2020',
    desc: '合并选座与支付确认页，价格明细前置展示，异常状态给出明确下一步。改版后下单转化与支付成功率双升，退款投诉下降。',
    metrics: ['转化率 +13%', '支付成功率 +6pt', '投诉 -21%'],
  },
];

export function PersonalResumeDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const compact = deviceMode === 'mobile';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState('resume-hero');
  const [role, setRole] = useState<'all' | 'product' | 'system'>('all');
  const [projKey, setProjKey] = useState('growth');
  const [copied, setCopied] = useState('');
  const [barsOn, setBarsOn] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setBarsOn(true), 350);
    return () => window.clearTimeout(t);
  }, []);

  const goto = (id: string) => {
    setActiveNav(id);
    rootRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(label);
    window.setTimeout(() => setCopied(''), 1600);
  };

  const download = () => {
    const text = [
      '林知夏（示例人物，可替换）',
      '资深产品设计师 · 上海',
      '邮箱：zhixia@example.com（示例） · 微信：zhixia_design_demo',
      '',
      '工作经历',
      ...RESUME_EXPS.map((e) => `${e.year} ${e.title} —— ${e.impact}`),
      '',
      '代表项目',
      ...RESUME_PROJECTS.map((p) => `${p.name}（${p.role}）：${p.metrics.join('，')}`),
      '',
      '核心技能：用户研究 90% / 界面设计 95% / 设计系统 88% / 交互原型 92%',
      '教育：示例大学 视觉传达设计 本科（2012–2016）',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = '林知夏-个人简历-示例.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const list = role === 'all' ? RESUME_EXPS : RESUME_EXPS.filter((e) => e.tag === role);
  const project = RESUME_PROJECTS.find((p) => p.key === projKey) ?? RESUME_PROJECTS[0];

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2.5">
      <h3 className="text-[13.5px] font-extrabold text-slate-900">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-slate-400 font-semibold">{en}</span>
      <span className="flex-1 h-px bg-slate-200" />
    </div>
  );

  return (
    <div ref={rootRef} className="w-full h-full overflow-y-auto scroll-smooth bg-[#ECEEF1] text-slate-900">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200 px-3 py-2 flex items-center gap-1.5">
        <span className="text-[12px] font-extrabold tracking-tight shrink-0">林知夏<span className="text-slate-400">.</span></span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">示例可替换</span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {RESUME_NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3 max-w-[640px] mx-auto w-full">
        {/* Hero */}
        <section id="resume-hero" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5">
          <div className="inline-flex items-center gap-1.5 text-[9.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            正在看新机会 · 上海 / 远程
          </div>
          <h2 className="text-[22px] leading-tight font-black tracking-tight mt-2.5">
            林知夏
            <span className="block text-[13px] font-bold text-slate-500 mt-1">资深产品设计师 · 8 年经验</span>
          </h2>
          <p className="text-[11.5px] leading-relaxed text-slate-600 mt-2">
            专注消费级产品的体验设计与设计系统：做过增长改版、交易链路重构，
            也从零搭过跨端组件库。相信好设计要能被数据验证，也要经得起长期维护。
            示例简历，换成你的经历与数字即可投递。
          </p>
          <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2 mt-3.5 text-center`}>
            {[
              ['8 年', '设计经验'],
              ['+24%', '活跃度提升'],
              ['120+', '系统组件'],
              ['40%', '交付提效'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-slate-50 border border-slate-100 py-2">
                <div className="text-[14px] font-black text-slate-900">{v}</div>
                <div className="text-[9px] text-slate-500">{l}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3.5">
            <button
              type="button"
              onClick={() => goto('resume-exp')}
              className="text-[11px] font-bold bg-slate-900 hover:bg-slate-700 text-white rounded-full px-4 py-2 transition-colors"
            >
              看我的经历 ↓
            </button>
            <button
              type="button"
              onClick={download}
              className="text-[11px] font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-full px-4 py-2 transition-colors"
            >
              下载简历（示例）
            </button>
            <button
              type="button"
              onClick={() => copy('hero-email', 'zhixia@example.com')}
              className="text-[11px] font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-full px-4 py-2 transition-colors"
            >
              {copied === 'hero-email' ? '✓ 邮箱已复制' : '复制邮箱'}
            </button>
          </div>
        </section>

        {/* 核心优势 */}
        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          {sectionTitle('核心优势', 'STRENGTHS')}
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[
              { title: '数据驱动改版', desc: '每个版本先定指标再画图，上线后用实验数据复盘去留。' },
              { title: '设计系统落地', desc: '组件、令牌、规范与前端共建，不做只停在稿子里的系统。' },
              { title: '跨端一致性', desc: 'iOS / Android / Web 一套语言，细节按平台习惯微调。' },
            ].map((s) => (
              <div key={s.title} className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <p className="text-[12px] font-bold text-slate-900">{s.title}</p>
                <p className="text-[11px] leading-relaxed text-slate-600 mt-0.5">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 工作经历（可筛选） */}
        <section id="resume-exp" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          {sectionTitle('工作经历', 'EXPERIENCE')}
          <div className="flex gap-1.5 mb-3">
            {(
              [
                { id: 'all', label: '全部' },
                { id: 'product', label: '产品设计' },
                { id: 'system', label: '设计规范' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRole(f.id)}
                className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                  role === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
            <span className="ml-auto text-[10px] text-slate-400 self-center">{list.length} 段经历</span>
          </div>
          <div className="relative ml-1.5 border-l-2 border-dashed border-slate-200 pl-4 flex flex-col gap-3">
            {list.map((ex) => (
              <article key={ex.year} className="relative">
                <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-900 ring-4 ring-white" />
                <p className="font-mono text-[10px] text-slate-400 tabular-nums">{ex.year}</p>
                <p className="text-[12.5px] font-bold text-slate-900 mt-0.5">{ex.title}</p>
                <p className="text-[11px] font-semibold text-emerald-700">{ex.impact}</p>
                <ul className="mt-1 text-[11px] leading-relaxed text-slate-600 list-disc pl-4">
                  {ex.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* 代表项目（页签切换） */}
        <section id="resume-projects" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          {sectionTitle('代表项目', 'PROJECTS')}
          <div className="flex gap-1.5 mb-3 overflow-x-auto">
            {RESUME_PROJECTS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setProjKey(p.key)}
                className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors ${
                  projKey === p.key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.tab}
              </button>
            ))}
          </div>
          <div key={project.key} className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <h4 className="text-[13.5px] font-black text-slate-900">{project.name}</h4>
              <span className="text-[10px] text-slate-500">{project.role}</span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600">{project.desc}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {project.metrics.map((m) => (
                <span key={m} className="text-[10px] font-extrabold bg-white border border-slate-200 rounded-lg px-2 py-1">{m}</span>
              ))}
            </div>
          </div>
        </section>

        {/* 技能 + 教育 */}
        <section id="resume-skills" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          {sectionTitle('核心技能', 'SKILLS')}
          <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
              {[
                { name: '界面设计', pct: 95 },
                { name: '交互原型', pct: 92 },
                { name: '用户研究', pct: 90 },
                { name: '设计系统', pct: 88 },
              ].map((s) => (
                <div key={s.name}>
                  <div className="flex justify-between text-[11px] tabular-nums">
                    <span className="font-semibold text-slate-800">{s.name}</span>
                    <span className="text-slate-400">{s.pct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-900 transition-[width] duration-1000 ease-out"
                      style={{ width: barsOn ? `${s.pct}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-1.5 mt-1">
                {['Figma', 'FigJam', 'Principle', 'Maze', 'Notion'].map((t) => (
                  <span key={t} className="text-[10px] font-semibold bg-slate-100 text-slate-600 rounded-full px-2.5 py-1">{t}</span>
                ))}
              </div>
            </div>
            <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-slate-50 border border-slate-100 p-3.5`}>
              <p className="text-[11px] font-bold text-slate-900">教育与荣誉</p>
              <p className="text-[11.5px] font-semibold text-slate-800 mt-2">示例大学 · 视觉传达设计</p>
              <p className="text-[10.5px] text-slate-500">本科 2012–2016</p>
              <ul className="mt-2 text-[11px] leading-relaxed text-slate-600 list-disc pl-4 flex flex-col gap-0.5">
                <li>公司年度优秀设计师（2023）</li>
                <li>设计系统案例入选行业分享会</li>
                <li>英语 CET-6，可读英文设计文档</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 页脚联系 */}
        <footer id="resume-contact" className="scroll-mt-12 rounded-2xl bg-slate-900 text-white p-4 shadow-sm">
          <h3 className="text-[15px] font-black">想聊聊合作机会？</h3>
          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
            上海 / 远程均可，示例联系方式，替换成你的即可开始投递。
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              ['邮箱', 'zhixia@example.com'],
              ['微信', 'zhixia_design_demo'],
              ['电话', '138-0000-0000'],
            ].map(([label, value]) => (
              <button
                key={label}
                type="button"
                onClick={() => copy(label, value)}
                className="text-[11px] font-bold bg-white/10 hover:bg-white/20 rounded-full px-3.5 py-2 transition-colors"
              >
                {copied === label ? '✓ 已复制' : `${label}：${value}`}
              </button>
            ))}
            <button
              type="button"
              onClick={download}
              className="text-[11px] font-bold bg-white text-slate-900 hover:bg-slate-200 rounded-full px-3.5 py-2 transition-colors"
            >
              下载简历
            </button>
            <button
              type="button"
              onClick={() => goto('resume-hero')}
              className="text-[11px] font-bold bg-white/10 hover:bg-white/20 rounded-full px-3.5 py-2 transition-colors ml-auto"
            >
              回到顶部 ↑
            </button>
          </div>
          <p className="text-[9.5px] text-slate-500 mt-3">
            本页为模板示例站点，人物、经历与数据均为示例，复制提示词后换成你的真实简历即可上线。
          </p>
        </footer>
      </div>
    </div>
  );
}
