import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../AppIcon';
import { SARAH_MEDIA, WEDDING_MEDIA } from '../DynamicCardCover';

export function WeddingInviteDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const compact = deviceMode === 'mobile';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState('wedding-hero');
  const [copied, setCopied] = useState('');
  const [name, setName] = useState('周安琪');
  const [guests, setGuests] = useState(2);
  const [rsvp, setRsvp] = useState<'idle' | 'yes' | 'no'>('idle');
  const [slideIdx, setSlideIdx] = useState(0);
  const [transport, setTransport] = useState<'drive' | 'bus' | 'shuttle'>('shuttle');
  const [diet, setDiet] = useState('无忌口');
  const [blessing, setBlessing] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % WEDDING_MEDIA.length);
    }, 3600);
    return () => window.clearInterval(id);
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

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date('2027-05-20T16:30:00').getTime() - Date.now()) / 86400000),
  );

  const transportText = {
    shuttle:
      '婚礼大巴：5月20日 15:00 从市中心「海悦酒店」正门发车，约 40 分钟直达仪式草坪，回程 21:30 / 22:30 两班。',
    drive: '自驾导航「听海崖度假酒店（示例）」，酒店停车场免费，入口处报「林夕&顾言婚礼」即可入场。',
    bus: '公交 K12 路「听海崖站」下车，沿海滨步道步行约 8 分钟；末班车 22:00，建议回程坐婚礼大巴。',
  }[transport];

  const nav = [
    { id: 'wedding-hero', label: '邀请' },
    { id: 'wedding-story', label: '我们的故事' },
    { id: 'wedding-schedule', label: '日程地点' },
    { id: 'wedding-faq', label: '宾客须知' },
    { id: 'wedding-rsvp', label: '回执' },
  ];

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2.5">
      <h3 className="font-serif text-[14px] font-bold text-[#2C2521]">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-[#B87B64] font-semibold">{en}</span>
      <span className="flex-1 h-px bg-[#E6DDD0]" />
    </div>
  );

  return (
    <div ref={rootRef} className="w-full h-full bg-[#FBF6F0] text-[#3A312C] overflow-y-auto scroll-smooth">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#FBF6F0]/90 backdrop-blur border-b border-[#E6DDD0] px-3 py-2 flex items-center gap-1.5">
        <span className="font-serif font-bold text-[13px] tracking-wide shrink-0">林夕 &amp; 顾言</span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">示例可替换</span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id ? 'bg-[#B87B64] text-white font-bold' : 'text-[#7D6B5D] hover:bg-white'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Hero 海边轮播 */}
      <section id="wedding-hero" className="scroll-mt-12">
        <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-[#E8DFD4]">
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

        <div className="px-3.5 sm:px-4 pt-3.5">
          <p className="text-center text-[12px] leading-relaxed text-[#4E433D]">
            谨定于 <span className="font-bold text-[#B87B64]">2027 年 5 月 20 日 16:30</span>，在听海崖的落日里
            <br className={compact ? 'hidden' : ''} />
            举行婚礼仪式，诚邀你来见证。距婚礼还有{' '}
            <span className="font-mono font-bold text-[#B87B64] tabular-nums">{daysLeft}</span> 天。
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => goto('wedding-rsvp')}
              className="text-[11px] font-bold bg-[#B87B64] hover:bg-[#A36A55] text-white rounded-full px-4 py-2 transition-colors"
            >
              填写回执 ↓
            </button>
            <button
              type="button"
              onClick={() => copy('invite', '林夕 & 顾言婚礼邀请：2027年5月20日16:30，听海崖度假酒店海景草坪（示例地址），期待你的到来！')}
              className="text-[11px] font-bold bg-white border border-[#E3D9CB] text-[#6B4E42] rounded-full px-4 py-2 transition-colors hover:bg-[#F3ECE6]"
            >
              {copied === 'invite' ? '✓ 邀请文案已复制' : '复制邀请文案转发'}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3.5">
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
        </div>
      </section>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3">
        {/* 我们的故事 */}
        <section id="wedding-story" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6DDD0] p-4 shadow-sm">
          {sectionTitle('我们的故事', 'OUR STORY')}
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[
              { year: '2019', title: '海边初遇', desc: '在同一场海边市集上抢最后一杯冰美式，顾言让给了林夕，顺便留下了联系方式。' },
              { year: '2022', title: '一起搬家', desc: '从合租单间搬进能看到海的小两居，阳台上的薄荷是两个人一起养活的第一盆植物。' },
              { year: '2026', title: '落日求婚', desc: '还是那片海滩，顾言在日落时单膝跪下。林夕哭着点头，路人帮忙拍下了全过程。' },
            ].map((s) => (
              <article key={s.year} className="rounded-xl bg-[#FBF6F0] border border-[#EDE3D8] p-3">
                <p className="font-mono text-[12px] font-bold text-[#B87B64]">{s.year}</p>
                <p className="text-[12px] font-bold mt-0.5">{s.title}</p>
                <p className="text-[11px] leading-relaxed text-[#6B5D52] mt-1">{s.desc}</p>
              </article>
            ))}
          </div>
          <p className="text-[10px] text-[#A08B7A] mt-2.5">新人姓名、故事与照片均为示例，替换成你们的相识经历即可。</p>
        </section>

        {/* 日程与地点 */}
        <section id="wedding-schedule" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6DDD0] p-4 shadow-sm">
          {sectionTitle('日程与地点', 'SCHEDULE & VENUE')}
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={compact ? '' : 'col-span-5'}>
              <div className="flex flex-col gap-2">
                {[
                  { time: '16:30', label: '悬崖白纱海景仪式', desc: '海景草坪，提前 20 分钟入座' },
                  { time: '18:00', label: '日落香槟晚宴', desc: '酒店宴会厅，西式分餐' },
                  { time: '20:30', label: '沙滩星光篝火派对', desc: '备有拖鞋与披肩，尽情玩' },
                ].map((it) => (
                  <div key={it.time} className="flex gap-2.5 rounded-lg bg-[#FBF6F0] border border-[#EDE3D8] px-3 py-2">
                    <span className="font-mono text-[11px] font-bold text-[#B87B64] tabular-nums shrink-0 pt-0.5">{it.time}</span>
                    <span>
                      <span className="block text-[12px] font-semibold text-[#2C2521]">{it.label}</span>
                      <span className="block text-[10.5px] text-[#7D6B5D]">{it.desc}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className={compact ? '' : 'col-span-7'}>
              <p className="text-[13px] font-bold text-[#2C2521]">听海崖度假酒店 · 海景草坪（示例）</p>
              <p className="text-[11px] text-[#7D6B5D] mt-0.5">滨海大道 520 号，仪式与晚宴在同一地点，无需转场。</p>
              <div className="flex gap-1.5 mt-3">
                {(
                  [
                    { id: 'shuttle', label: '婚礼大巴' },
                    { id: 'drive', label: '自驾' },
                    { id: 'bus', label: '公交' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTransport(t.id)}
                    className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                      transport === t.id ? 'bg-[#B87B64] text-white' : 'bg-[#F3ECE6] text-[#6B4E42] hover:bg-[#EAE0D7]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-[11.5px] leading-relaxed text-[#4E433D] mt-2.5 rounded-lg bg-[#FBF6F0] border border-[#EDE3D8] px-3 py-2">
                {transportText}
              </p>
              <button
                type="button"
                onClick={() => copy('venue', '听海崖度假酒店海景草坪，滨海大道520号（示例地址）')}
                className="text-[11px] font-bold bg-white border border-[#E3D9CB] text-[#6B4E42] rounded-full px-3.5 py-2 mt-2.5 transition-colors hover:bg-[#F3ECE6]"
              >
                {copied === 'venue' ? '✓ 地址已复制' : '复制婚礼地址'}
              </button>
            </div>
          </div>
        </section>

        {/* 宾客须知 FAQ */}
        <section id="wedding-faq" className="scroll-mt-12 rounded-2xl bg-white border border-[#E6DDD0] p-4 shadow-sm">
          {sectionTitle('宾客须知', 'GOOD TO KNOW')}
          <div className="flex flex-col gap-2">
            {[
              { q: '穿什么比较合适？', a: '建议浅色系小礼服或衬衫长裤，避免全白（留给新娘）。仪式在草坪上，细高跟容易陷进草里，粗跟或平底鞋更稳。' },
              { q: '可以带小朋友吗？', a: '非常欢迎！晚宴区备有儿童餐椅与小玩具，回执里把人数算上并在祝福留言里注明「带娃」即可。' },
              { q: '下雨怎么办？', a: '如遇雨天，仪式移至酒店落地窗宴会厅，时间不变；我们会提前一天在回执群里通知，不用担心白跑。' },
              { q: '礼金怎么随？', a: '人来就是最好的礼物。若想表达心意，现场签到台与下方联系方式都可以，金额随意，心意最重。' },
            ].map((f, idx) => (
              <div key={f.q} className="rounded-xl border border-[#EDE3D8] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-[#FBF6F0] transition-colors"
                >
                  <span className="text-[12px] font-semibold flex-1">{f.q}</span>
                  <AppIcon name={openFaq === idx ? 'expand_less' : 'expand_more'} className="text-[16px] text-[#B87B64]" />
                </button>
                {openFaq === idx && (
                  <p className="px-3 pb-3 text-[11px] leading-relaxed text-[#6B5D52]">{f.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* RSVP 回执 */}
        <section id="wedding-rsvp" className="scroll-mt-12 rounded-2xl bg-white border border-[#B87B64]/30 p-4 shadow-sm">
          {sectionTitle('宾客回执', 'RSVP')}
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">宾客姓名</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="请输入宾客姓名"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#E3D9CB] text-[12px] text-[#2C2521] focus:outline-none focus:border-[#B87B64]"
                />
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold">出席人数</span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="w-6 h-6 rounded-full bg-[#F2ECE3] font-bold hover:bg-[#EAE0D7]">-</button>
                  <span className="font-mono text-[13px] font-bold w-4 text-center tabular-nums">{guests}</span>
                  <button type="button" onClick={() => setGuests((g) => Math.min(6, g + 1))} className="w-6 h-6 rounded-full bg-[#F2ECE3] font-bold hover:bg-[#EAE0D7]">+</button>
                  <span className="text-[10px] text-[#7D6B5D]">位（最多 6）</span>
                </div>
              </div>
              <div>
                <span className="text-[11px] font-semibold">饮食忌口</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {['无忌口', '素食', '不吃辣', '海鲜过敏', '儿童餐'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDiet(d)}
                      className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                        diet === d ? 'bg-[#6F8275] text-white' : 'bg-[#EEF2EF] text-[#4C6153] hover:bg-[#E1E8E3]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">祝福留言（选填）</span>
                <input
                  type="text"
                  value={blessing}
                  onChange={(e) => setBlessing(e.target.value)}
                  placeholder="例如：百年好合，海边见！"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#E3D9CB] text-[12px] text-[#2C2521] focus:outline-none focus:border-[#B87B64]"
                />
              </label>
            </div>
            <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-[#FBF6F0] border border-[#EDE3D8] p-3.5 flex flex-col justify-between gap-2.5`}>
              <div className="text-[11.5px] leading-relaxed text-[#4E433D]">
                <p className="font-bold text-[#2C2521]">回执摘要</p>
                <p className="mt-1">
                  {name.trim() || '（待填姓名）'} · {guests} 位 · {diet}
                </p>
                <p className="text-[10.5px] text-[#7D6B5D] mt-0.5">
                  {blessing.trim() ? `留言：「${blessing.trim()}」` : '还没有留言，写一句祝福给新人吧'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRsvp('yes')}
                  className={`py-2 rounded-lg text-[11px] font-bold transition-colors ${
                    rsvp === 'yes' ? 'bg-[#B87B64] text-white' : 'bg-[#F3ECE6] text-[#6B4E42] hover:bg-[#EAE0D7]'
                  }`}
                >
                  准时赴约
                </button>
                <button
                  type="button"
                  onClick={() => setRsvp('no')}
                  className={`py-2 rounded-lg text-[11px] font-bold transition-colors ${
                    rsvp === 'no' ? 'bg-[#6F8275] text-white' : 'bg-[#EEF2EF] text-[#4C6153] hover:bg-[#E1E8E3]'
                  }`}
                >
                  遗憾缺席
                </button>
              </div>
              <p className="text-[11px] text-center text-[#7D6B5D]">
                {rsvp === 'yes'
                  ? `已收到 ${name.trim() || '宾客'} 的回执：共 ${guests} 位（${diet}）准时赴约，海边见。`
                  : rsvp === 'no'
                  ? `已收到 ${name.trim() || '宾客'} 的祝福，感谢心意，照片直播会发给你。`
                  : '填好后点「准时赴约」或「遗憾缺席」提交回执'}
              </p>
            </div>
          </div>
        </section>

        {/* 页脚联系 */}
        <footer className="rounded-2xl bg-[#3A312C] text-white p-4 shadow-sm">
          <p className="font-serif font-bold text-[14px]">林夕 &amp; 顾言 · 2027.05.20</p>
          <p className="text-[11px] text-white/65 mt-1 leading-relaxed">
            当天找不到路或临时改人数，联系伴娘小分队（示例联系方式，替换成你的即可）。
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              ['伴娘微信', 'wedding_demo_520'],
              ['新人电话', '138-0000-0520'],
              ['婚礼地址', '滨海大道520号听海崖度假酒店'],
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
              onClick={() => goto('wedding-hero')}
              className="text-[11px] font-bold bg-[#B87B64] hover:bg-[#A36A55] rounded-full px-3.5 py-2 transition-colors ml-auto"
            >
              回到顶部 ↑
            </button>
          </div>
          <p className="text-[9.5px] text-white/40 mt-3">
            本页为模板示例站点，新人、故事、地点与联系方式均为示例内容，复制提示词后换成你们的婚礼信息即可发给宾客。
          </p>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- NEW 2. 餐厅点菜（完整小站） ---------------- */
export function RestaurantOrderDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const compact = deviceMode === 'mobile';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState('rest-hero');
  const [copied, setCopied] = useState('');
  const [cat, setCat] = useState<'hot' | 'soup' | 'drink'>('hot');
  const [query, setQuery] = useState('');
  const [spicePref, setSpicePref] = useState('正常辣');
  const [remark, setRemark] = useState('');
  const [orderStage, setOrderStage] = useState<0 | 1 | 2>(0); // 0 未下单 1 后厨制作中 2 已上齐

  const MENU: Record<
    'hot' | 'soup' | 'drink',
    { id: string; name: string; price: number; tag: string; desc: string; sales: number }[]
  > = {
    hot: [
      { id: 'h1', name: '宫保鸡丁', price: 68, tag: '微辣', desc: '鸡腿肉丁配花生米，糊辣荔枝口，配米饭一绝', sales: 1280 },
      { id: 'h2', name: '黑椒牛仔骨', price: 88, tag: '鲜香', desc: '现磨黑椒大火快炒，肉嫩多汁，招牌必点', sales: 960 },
      { id: 'h3', name: '香辣口水鸡', price: 58, tag: '中辣', desc: '三黄鸡现煮现斩，红油花椒香而不燥', sales: 1540 },
      { id: 'h4', name: '干锅花菜', price: 46, tag: '香辣', desc: '五花肉煸香配有机花菜，锅气十足', sales: 720 },
    ],
    soup: [
      { id: 's1', name: '松茸土鸡汤', price: 76, tag: '清淡', desc: '散养土鸡慢炖 3 小时，松茸提鲜，老少皆宜', sales: 640 },
      { id: 's2', name: '蒜蓉炒时蔬', price: 42, tag: '素食', desc: '当日时令青菜，蒜蓉清炒，清爽解腻', sales: 890 },
      { id: 's3', name: '番茄牛腩煲', price: 82, tag: '酸甜', desc: '牛腩炖到软烂，番茄汤汁拌饭停不下来', sales: 1100 },
    ],
    drink: [
      { id: 'd1', name: '杨枝甘露', price: 36, tag: '冰饮', desc: '现切芒果配西柚粒与椰浆，饭后解辣神器', sales: 1320 },
      { id: 'd2', name: '冰爽柠檬茶', price: 18, tag: '去冰可选', desc: '手打香水柠檬，茶香清爽，可选甜度', sales: 2010 },
      { id: 'd3', name: '桂花酒酿圆子', price: 28, tag: '热甜品', desc: '手工小圆子配桂花酒酿，暖胃收尾', sales: 560 },
    ],
  };
  const ALL_DISHES = [...MENU.hot, ...MENU.soup, ...MENU.drink];

  const [cart, setCart] = useState<Record<string, { name: string; price: number; qty: number }>>({
    h3: { name: '香辣口水鸡', price: 58, qty: 1 },
    s2: { name: '蒜蓉炒时蔬', price: 42, qty: 1 },
  });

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

  const addDish = (d: { id: string; name: string; price: number }) => {
    setOrderStage(0);
    setCart((prev) => ({
      ...prev,
      [d.id]: { name: d.name, price: d.price, qty: (prev[d.id]?.qty || 0) + 1 },
    }));
  };

  const changeQty = (id: string, delta: number) => {
    setOrderStage(0);
    setCart((prev) => {
      const item = prev[id];
      if (!item) return prev;
      const qty = item.qty + delta;
      if (qty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: { ...item, qty } };
    });
  };

  const total = Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  const shownMenu = MENU[cat].filter((d) => !query.trim() || d.name.includes(query.trim()));
  const signatures = ALL_DISHES.filter((d) => ['h3', 'h2', 'd1'].includes(d.id));

  const nav = [
    { id: 'rest-hero', label: '小馆' },
    { id: 'rest-signature', label: '招牌' },
    { id: 'rest-menu', label: '点菜' },
    { id: 'rest-info', label: '门店信息' },
  ];

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2.5">
      <h3 className="font-serif text-[14px] font-bold text-[#5C2E1B]">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-[#C15B3A] font-semibold">{en}</span>
      <span className="flex-1 h-px bg-[#EADFD2]" />
    </div>
  );

  const dishRow = (d: (typeof ALL_DISHES)[number]) => (
    <div key={d.id} className="rounded-xl bg-white border border-[#EDE3D8] px-3 py-2.5 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
          {d.name}
          <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded-full bg-[#FBEEE7] text-[#C15B3A] font-bold align-middle">{d.tag}</span>
        </p>
        <p className="text-[10.5px] text-slate-500 truncate">{d.desc}</p>
        <p className="text-[11px] text-slate-500">
          月售 {d.sales} · <span className="font-mono text-[#C15B3A] font-semibold">¥{d.price}</span>
          {cart[d.id] ? <span className="text-[#C15B3A] font-bold"> · 已点 ×{cart[d.id].qty}</span> : null}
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
  );

  return (
    <div ref={rootRef} className="w-full h-full overflow-y-auto scroll-smooth bg-[#FAF5EE] text-slate-900">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#FAF5EE]/90 backdrop-blur border-b border-[#EADFD2] px-3 py-2 flex items-center gap-1.5">
        <span className="font-serif font-bold text-[13px] text-[#8F3E24] shrink-0">吉祥小馆</span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">示例可替换</span>
        <span className="text-[10px] text-slate-500 shrink-0 hidden sm:inline">桌号 A08</span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id ? 'bg-[#C15B3A] text-white font-bold' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {n.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => goto('rest-menu')}
            className="text-[10px] px-2 py-1 rounded-full whitespace-nowrap bg-[#5C2E1B] text-white font-bold"
          >
            购物车 {count} 份 · ¥{total}
          </button>
        </nav>
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3">
        {/* Hero */}
        <section id="rest-hero" className="scroll-mt-12 rounded-2xl bg-[#5C2E1B] text-white p-4 sm:p-5 shadow-sm">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#F5CDB4] bg-white/10 rounded-full px-2.5 py-1">
            <AppIcon name="storefront" className="text-[13px]" />
            营业中 · 11:00–22:00 · 桌号 A08 扫码点单
          </div>
          <h2 className="font-headline text-xl sm:text-2xl font-semibold leading-snug mt-2.5">
            吉祥小馆 · 家常川菜
          </h2>
          <p className="text-[11.5px] leading-relaxed text-white/75 mt-1.5 max-w-[520px]">
            开了 12 年的街坊小馆，现炒现做、不预制。扫码点单后后厨直接接单，
            加菜、改辣度都在手机上完成。示例菜单，换成你店里的菜品与价格即可开张。
          </p>
          <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2 mt-3.5 text-center`}>
            {[
              ['4.8 分', '食客评分'],
              ['12 年', '街坊老店'],
              ['现炒', '拒绝预制'],
              ['约 15 分', '平均上菜'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 border border-white/10 py-2">
                <div className="text-[14px] font-bold text-[#F5CDB4]">{v}</div>
                <div className="text-[9px] text-white/60">{l}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3.5">
            <button
              type="button"
              onClick={() => goto('rest-menu')}
              className="text-[11px] font-bold bg-[#C15B3A] hover:bg-[#A84A2C] text-white rounded-full px-4 py-2 transition-colors"
            >
              开始点菜 ↓
            </button>
            <button
              type="button"
              onClick={() => copy('hero-addr', '吉祥小馆：幸福路88号（示例地址），电话 138-0000-8888')}
              className="text-[11px] font-bold bg-white/10 hover:bg-white/20 text-white rounded-full px-4 py-2 transition-colors"
            >
              {copied === 'hero-addr' ? '✓ 门店信息已复制' : '复制门店地址电话'}
            </button>
          </div>
        </section>

        {/* 招牌推荐 */}
        <section id="rest-signature" className="scroll-mt-12 rounded-2xl bg-white border border-[#EDE3D8] p-4 shadow-sm">
          {sectionTitle('今日招牌', 'SIGNATURE')}
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {signatures.map((d) => (
              <article key={d.id} className="rounded-xl bg-[#FAF5EE] border border-[#EDE3D8] p-3 flex flex-col gap-1">
                <p className="flex items-center gap-1 text-[12.5px] font-bold">
                  <AppIcon name="star" className="text-[14px] text-[#C15B3A]" />
                  {d.name}
                </p>
                <p className="text-[11px] leading-relaxed text-slate-600 flex-1">{d.desc}。月售 {d.sales} 份。</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono text-[13px] font-bold text-[#C15B3A]">¥{d.price}</span>
                  <button
                    type="button"
                    onClick={() => addDish(d)}
                    className="text-[10.5px] font-bold bg-[#C15B3A] hover:bg-[#A84A2C] text-white rounded-full px-3 py-1.5 transition-colors"
                  >
                    {cart[d.id] ? `再来一份 ×${cart[d.id].qty}` : '加入购物车'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 菜单 + 购物车 */}
        <section id="rest-menu" className="scroll-mt-12 rounded-2xl bg-white border border-[#EDE3D8] p-4 shadow-sm">
          {sectionTitle('扫码点菜 · 桌号 A08', 'ORDER')}
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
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
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                  cat === tab.id ? 'bg-[#C15B3A] text-white' : 'bg-[#F4EDE3] text-slate-600 hover:bg-[#EDE3D8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜菜名，如：鸡"
              className="ml-auto w-32 px-2.5 py-1.5 rounded-full bg-[#FAF5EE] border border-[#EDE3D8] text-[11px] focus:outline-none focus:border-[#C15B3A]"
            />
          </div>

          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2`}>
              {shownMenu.length ? (
                shownMenu.map(dishRow)
              ) : (
                <p className="text-[11.5px] text-slate-500 rounded-xl bg-[#FAF5EE] border border-dashed border-[#E0D2BE] px-3 py-4 text-center">
                  本类里没有「{query}」，换个关键词或切换分类试试。
                </p>
              )}
              <div>
                <span className="text-[11px] font-semibold">整桌辣度</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {['不辣', '微辣', '正常辣', '加辣'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpicePref(s)}
                      className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                        spicePref === s ? 'bg-[#5C2E1B] text-white' : 'bg-[#F4EDE3] text-slate-600 hover:bg-[#EDE3D8]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="备注：如少油、不要香菜、米饭先上…"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#EDE3D8] text-[11.5px] focus:outline-none focus:border-[#C15B3A]"
              />
            </div>

            <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-[#FAF5EE] border border-[#EDE3D8] p-3 flex flex-col gap-2`}>
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-[#EDE3D8] pb-1.5">
                <span>已点清单</span>
                <span className="tabular-nums">{count} 份</span>
              </div>
              {count === 0 ? (
                <p className="text-[11.5px] text-slate-500 py-2">购物车是空的，点菜品右边的 + 加菜。</p>
              ) : (
                Object.entries(cart).map(([id, item]) => (
                  <div key={id} className="flex items-center justify-between gap-1.5 text-[11px] text-slate-700">
                    <span className="truncate flex-1">{item.name}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => changeQty(id, -1)} className="w-5 h-5 rounded-full bg-white border border-[#E0D2BE] font-bold" aria-label={`减少 ${item.name}`}>-</button>
                      <span className="font-mono w-3 text-center tabular-nums">{item.qty}</span>
                      <button type="button" onClick={() => changeQty(id, 1)} className="w-5 h-5 rounded-full bg-white border border-[#E0D2BE] font-bold" aria-label={`增加 ${item.name}`}>+</button>
                    </span>
                    <span className="font-mono tabular-nums w-10 text-right">¥{item.price * item.qty}</span>
                  </div>
                ))
              )}
              <p className="text-[10.5px] text-slate-500">
                辣度：{spicePref}{remark.trim() ? ` · 备注：${remark.trim()}` : ''}
              </p>
              <div className="pt-2 border-t border-[#EDE3D8] flex flex-col gap-2 mt-auto">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-slate-700">合计（餐后结账）</span>
                  <span className="font-mono text-base font-bold text-[#C15B3A] tabular-nums">¥{total}</span>
                </div>
                {orderStage === 0 ? (
                  <button
                    type="button"
                    disabled={count === 0}
                    onClick={() => setOrderStage(1)}
                    className="w-full py-2 rounded-lg bg-[#C15B3A] text-white text-xs font-bold hover:bg-[#A84A2C] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {count === 0 ? '先加几道菜再下单' : '确认下单，通知后厨'}
                  </button>
                ) : (
                  <>
                    <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-700">
                      <AppIcon name="check_circle" className="text-[15px]" />
                      {orderStage === 1
                        ? `订单 #A08-${count} 已下，后厨制作中（${spicePref}），约 15 分钟上齐`
                        : '菜已上齐，祝用餐愉快！需要加菜随时点 +'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {orderStage === 1 ? (
                        <button
                          type="button"
                          onClick={() => setOrderStage(2)}
                          className="py-2 rounded-lg bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800"
                        >
                          模拟：菜上齐了
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => copy('bill', `吉祥小馆 A08 账单：${Object.values(cart).map((i) => `${i.name}×${i.qty}`).join('，')}，合计 ¥${total}`)}
                          className="py-2 rounded-lg bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800"
                        >
                          {copied === 'bill' ? '✓ 账单已复制' : '复制账单'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCart({});
                          setOrderStage(0);
                          setRemark('');
                        }}
                        className="py-2 rounded-lg bg-white border border-[#E0D2BE] text-slate-700 text-[11px] font-bold hover:bg-[#F4EDE3]"
                      >
                        清空，重新点
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 门店信息 */}
        <section id="rest-info" className="scroll-mt-12 rounded-2xl bg-white border border-[#EDE3D8] p-4 shadow-sm">
          {sectionTitle('门店信息', 'VISIT US')}
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[
              { icon: 'home', title: '幸福路 88 号（示例）', desc: '地铁 2 号线幸福路站 C 口步行 5 分钟，门口可停电动车。' },
              { icon: 'timer', title: '11:00–22:00', desc: '午市 11:00–14:30，晚市 17:00–22:00，下午茶饮甜品照常供应。' },
              { icon: 'celebration', title: '包间与订餐', desc: '2 间 10 人包间可提前预订，工作日午市套餐 38 元起。' },
            ].map((it) => (
              <div key={it.title} className="rounded-xl bg-[#FAF5EE] border border-[#EDE3D8] p-3">
                <AppIcon name={it.icon} className="text-[19px] text-[#C15B3A]" />
                <p className="text-[12px] font-bold mt-1">{it.title}</p>
                <p className="text-[11px] leading-relaxed text-slate-600 mt-0.5">{it.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 页脚联系 */}
        <footer className="rounded-2xl bg-[#5C2E1B] text-white p-4 shadow-sm">
          <p className="font-serif font-bold text-[14px]">吉祥小馆 · 家常川菜</p>
          <p className="text-[11px] text-white/65 mt-1 leading-relaxed">
            订包间、问等位，联系店里（示例联系方式，替换成你的即可）。
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              ['订餐电话', '138-0000-8888'],
              ['门店微信', 'jixiang_demo'],
              ['门店地址', '幸福路88号吉祥小馆'],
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
              onClick={() => goto('rest-hero')}
              className="text-[11px] font-bold bg-[#C15B3A] hover:bg-[#A84A2C] rounded-full px-3.5 py-2 transition-colors ml-auto"
            >
              回到顶部 ↑
            </button>
          </div>
          <p className="text-[9.5px] text-white/40 mt-3">
            本页为模板示例站点，店名、菜单、价格与联系方式均为示例内容，复制提示词后换成你的门店信息即可扫码点单。
          </p>
        </footer>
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

/* ---------------- NEW 4. 个人读书（完整小站） ---------------- */
export function PersonalReadingDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const compact = deviceMode === 'mobile';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState('read-hero');
  const [copied, setCopied] = useState('');
  const [pages, setPages] = useState(302);
  const totalPages = 444;
  const pct = Math.round((pages / totalPages) * 100);
  const [goal, setGoal] = useState(24);
  const [shelfFilter, setShelfFilter] = useState<'all' | 'reading' | 'done' | 'want'>('all');
  const [favorites, setFavorites] = useState<string[]>(['walden']);
  const [likedQuotes, setLikedQuotes] = useState<number[]>([0]);
  const [noteDraft, setNoteDraft] = useState('');
  const [notes, setNotes] = useState<{ text: string; from: string }[]>([
    { text: '我步入丛林，因为我希望生活得有意义，我希望活得深刻。', from: '瓦尔登湖 · p.102' },
    { text: '多数人过着平静的绝望生活，而真正清醒的早晨总是从阅读开始。', from: '瓦尔登湖 · p.118' },
  ]);
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState('');

  const finishedBase = 18;
  const finished = finishedBase + (pages === totalPages ? 1 : 0);

  const BOOKS: { id: string; title: string; author: string; status: 'reading' | 'done' | 'want'; note: string; rating: number }[] = [
    { id: 'walden', title: '瓦尔登湖', author: '亨利·戴维·梭罗', status: 'reading', note: '读到「孤独」一章，湖边小屋的账本写得像诗。', rating: 5 },
    { id: 'sapiens', title: '人类简史', author: '尤瓦尔·赫拉利', status: 'done', note: '「想象的秩序」一节反复划线，适合重读。', rating: 5 },
    { id: 'little', title: '小王子', author: '圣埃克苏佩里', status: 'done', note: '每年重读一遍，今年读懂了狐狸那句驯养。', rating: 4 },
    { id: 'thinking', title: '思考，快与慢', author: '丹尼尔·卡尼曼', status: 'reading', note: '系统1与系统2，边读边对照自己的决策习惯。', rating: 4 },
    { id: 'letters', title: '给青年的十二封信', author: '朱光潜', status: 'want', note: '朋友力荐，排在下个月书单第一位。', rating: 0 },
    { id: 'poems', title: '飞鸟集', author: '泰戈尔', status: 'want', note: '睡前读物候选，想配郑振铎译本。', rating: 0 },
  ];
  const statusLabel = { reading: '在读', done: '已读完', want: '想读' } as const;
  const shownBooks = shelfFilter === 'all' ? BOOKS : BOOKS.filter((b) => b.status === shelfFilter);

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

  const toggleFav = (id: string) =>
    setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  const toggleLike = (idx: number) =>
    setLikedQuotes((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));

  const addNote = () => {
    const text = noteDraft.trim();
    if (!text) return;
    setNotes((prev) => [{ text, from: `瓦尔登湖 · p.${pages}（我的摘录）` }, ...prev]);
    setNoteDraft('');
  };

  const nav = [
    { id: 'read-hero', label: '书房' },
    { id: 'read-now', label: '在读' },
    { id: 'read-shelf', label: '书架' },
    { id: 'read-notes', label: '摘录笔记' },
    { id: 'read-plan', label: '阅读计划' },
  ];

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2.5">
      <h3 className="font-serif text-[14px] font-bold text-[#173A2E]">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-[#1F4D3D] font-semibold">{en}</span>
      <span className="flex-1 h-px bg-[#DDE3DC]" />
    </div>
  );

  const months = [
    { m: '7月', n: 2 }, { m: '8月', n: 3 }, { m: '9月', n: 2 },
    { m: '10月', n: 4 }, { m: '11月', n: 3 }, { m: '12月', n: 2 },
  ];

  return (
    <div ref={rootRef} className="w-full h-full overflow-y-auto scroll-smooth bg-[#F6F5F0] text-slate-900">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#F6F5F0]/90 backdrop-blur border-b border-[#DDE3DC] px-3 py-2 flex items-center gap-1.5">
        <span className="font-serif font-bold text-[13px] text-[#1F4D3D] shrink-0">云水书房</span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">示例可替换</span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id ? 'bg-[#1F4D3D] text-white font-bold' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3">
        {/* Hero */}
        <section id="read-hero" className="scroll-mt-12 rounded-2xl bg-[#1F4D3D] text-white p-4 sm:p-5 shadow-sm">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#BFE3D2] bg-white/10 rounded-full px-2.5 py-1">
            <AppIcon name="menu_book" className="text-[13px]" />
            每晚睡前 30 分钟 · 今年已读 {finished} 本
          </div>
          <h2 className="font-headline text-xl sm:text-2xl font-semibold leading-snug mt-2.5">
            云水书房 · 我的阅读角落
          </h2>
          <p className="text-[11.5px] leading-relaxed text-white/75 mt-1.5 max-w-[520px]">
            记录在读的书、划过的句子和每年的阅读目标。不追速度，只留痕迹——
            读完一本，就在这里给它留一句话。示例书单，换成你的书架即可开张。
          </p>
          <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2 mt-3.5 text-center`}>
            {[
              [`${finished} 本`, '今年已读'],
              [`${pct}%`, '瓦尔登湖进度'],
              [`${notes.length} 条`, '摘录笔记'],
              [`${favorites.length} 本`, '收藏好书'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 border border-white/10 py-2">
                <div className="text-[14px] font-bold text-[#BFE3D2] tabular-nums">{v}</div>
                <div className="text-[9px] text-white/60">{l}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3.5">
            <button
              type="button"
              onClick={() => goto('read-now')}
              className="text-[11px] font-bold bg-white text-[#1F4D3D] hover:bg-[#E4F0E9] rounded-full px-4 py-2 transition-colors"
            >
              继续读《瓦尔登湖》↓
            </button>
            <button
              type="button"
              onClick={() => copy('booklist', `云水书房书单：${BOOKS.map((b) => `《${b.title}》${b.author}（${statusLabel[b.status]}）`).join('；')}`)}
              className="text-[11px] font-bold bg-white/10 hover:bg-white/20 text-white rounded-full px-4 py-2 transition-colors"
            >
              {copied === 'booklist' ? '✓ 书单已复制' : '复制整份书单'}
            </button>
          </div>
        </section>

        {/* 在读 + 年度目标 */}
        <section id="read-now" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm">
          {sectionTitle('正在读', 'NOW READING')}
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${compact ? '' : 'col-span-8'} rounded-xl bg-[#F6F5F0] border border-[#E3E6DF] p-3.5 flex flex-col justify-between gap-2.5`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif font-bold text-base text-slate-900">瓦尔登湖</p>
                  <p className="text-[11px] text-slate-500">亨利·戴维·梭罗 · 散文经典</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFav('walden')}
                  className={`text-[10.5px] font-bold rounded-full px-3 py-1.5 transition-colors ${
                    favorites.includes('walden')
                      ? 'bg-[#1F4D3D] text-white'
                      : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {favorites.includes('walden') ? '♥ 已收藏' : '♡ 收藏这本书'}
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
                  <span>阅读进度 {pct}%{pages === totalPages ? ' · 已读完！' : ''}</span>
                  <span>{pages} / {totalPages} 页</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200/70 overflow-hidden">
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
                <div className="flex flex-wrap gap-1.5">
                  {[10, 30].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setPages((p) => Math.min(totalPages, p + step))}
                      className="text-[10.5px] font-bold bg-white border border-slate-300 text-slate-700 rounded-full px-3 py-1.5 hover:bg-slate-50 transition-colors"
                    >
                      今晚读了 +{step} 页
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPages(totalPages)}
                    className="text-[10.5px] font-bold bg-[#1F4D3D] text-white rounded-full px-3 py-1.5 hover:bg-[#173A2E] transition-colors"
                  >
                    标记读完
                  </button>
                  <span className="text-[10px] text-slate-400 self-center">还剩 {totalPages - pages} 页，约 {Math.ceil((totalPages - pages) / 20)} 个晚上</span>
                </div>
              </div>
            </div>

            <div className={`${compact ? '' : 'col-span-4'} rounded-xl bg-[#F6F5F0] border border-[#E3E6DF] p-3 flex flex-col items-center justify-center text-center gap-1`}>
              <span className="text-[11px] text-slate-500">年度阅读目标</span>
              <span className="font-mono text-2xl font-bold text-[#1F4D3D] tabular-nums">
                {finished}/{goal}
              </span>
              <div className="w-full h-1.5 rounded-full bg-slate-200/70 overflow-hidden my-1">
                <div
                  className="h-full bg-[#1F4D3D] transition-all"
                  style={{ width: `${Math.min(100, Math.round((finished / goal) * 100))}%` }}
                />
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setGoal((g) => Math.max(finished, g - 1))} className="w-6 h-6 rounded-full bg-white border border-slate-300 font-bold" aria-label="减少年度目标">-</button>
                <span className="text-[10px] text-slate-500">目标 {goal} 本</span>
                <button type="button" onClick={() => setGoal((g) => Math.min(60, g + 1))} className="w-6 h-6 rounded-full bg-white border border-slate-300 font-bold" aria-label="增加年度目标">+</button>
              </div>
              <span className="text-[10px] text-slate-400">读完《瓦尔登湖》自动 +1 本</span>
            </div>
          </div>
        </section>

        {/* 书架 */}
        <section id="read-shelf" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm">
          {sectionTitle('我的书架', 'BOOKSHELF')}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(
              [
                { id: 'all', label: '全部' },
                { id: 'reading', label: '在读' },
                { id: 'done', label: '已读完' },
                { id: 'want', label: '想读' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setShelfFilter(f.id)}
                className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                  shelfFilter === f.id ? 'bg-[#1F4D3D] text-white' : 'bg-[#F0EFE8] text-slate-600 hover:bg-[#E6E4D8]'
                }`}
              >
                {f.label}
              </button>
            ))}
            <span className="text-[10.5px] text-slate-400 self-center ml-auto">共 {shownBooks.length} 本</span>
          </div>
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {shownBooks.map((b) => (
              <article key={b.id} className="rounded-xl bg-[#F6F5F0] border border-[#E3E6DF] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-serif text-[13px] font-bold truncate">《{b.title}》</p>
                    <p className="text-[10.5px] text-slate-500">{b.author}</p>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    b.status === 'reading'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : b.status === 'done'
                      ? 'bg-slate-100 text-slate-600 border border-slate-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {statusLabel[b.status]}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 mt-1.5">{b.note}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[11px] text-[#1F4D3D] tracking-wide" aria-label={b.rating ? `评分 ${b.rating} 星` : '未评分'}>
                    {b.rating ? '★'.repeat(b.rating) + '☆'.repeat(5 - b.rating) : '还没读，不评分'}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFav(b.id)}
                    className={`text-[10.5px] font-bold rounded-full px-2.5 py-1 transition-colors ${
                      favorites.includes(b.id)
                        ? 'bg-[#1F4D3D] text-white'
                        : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {favorites.includes(b.id) ? '♥ 已收藏' : '♡ 收藏'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 摘录笔记 */}
        <section id="read-notes" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm">
          {sectionTitle('摘录笔记', 'HIGHLIGHTS')}
          <div className="flex flex-col gap-2">
            {notes.map((n, idx) => (
              <blockquote key={`${n.from}-${idx}`} className="rounded-xl bg-[#F6F5F0] border border-[#E3E6DF] p-3.5">
                <p className="text-[12px] leading-relaxed text-slate-700">“{n.text}”</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10.5px] text-slate-400">{n.from}</span>
                  <span className="ml-auto flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleLike(idx)}
                      className={`text-[10px] font-bold rounded-full px-2.5 py-1 transition-colors ${
                        likedQuotes.includes(idx)
                          ? 'bg-[#1F4D3D] text-white'
                          : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {likedQuotes.includes(idx) ? '♥ 已喜欢' : '♡ 喜欢'}
                    </button>
                    <button
                      type="button"
                      onClick={() => copy(`quote-${idx}`, `“${n.text}” —— ${n.from}`)}
                      className="text-[10px] font-bold rounded-full px-2.5 py-1 bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      {copied === `quote-${idx}` ? '✓ 已复制' : '复制摘录'}
                    </button>
                  </span>
                </div>
              </blockquote>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <input
              type="text"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addNote();
              }}
              placeholder={`摘一句今晚读到的话（自动标注 p.${pages}）…`}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#FAF9F4] border border-[#E3E6DF] text-[11.5px] focus:outline-none focus:border-[#1F4D3D]"
            />
            <button
              type="button"
              onClick={addNote}
              disabled={!noteDraft.trim()}
              className="text-[11px] font-bold bg-[#1F4D3D] text-white rounded-lg px-4 py-2 hover:bg-[#173A2E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              记下来
            </button>
          </div>
        </section>

        {/* 阅读计划 */}
        <section id="read-plan" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm">
          {sectionTitle('阅读计划', 'READING PLAN')}
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={compact ? '' : 'col-span-7'}>
              <p className="text-[11px] font-semibold text-slate-600 mb-2">近半年每月读完（本）</p>
              <div className="flex items-end gap-2 h-24">
                {months.map((it) => (
                  <div key={it.m} className="flex-1 flex flex-col items-center gap-1">
                    <span className="font-mono text-[10px] font-bold text-[#1F4D3D] tabular-nums">{it.n}</span>
                    <div
                      className="w-full max-w-9 rounded-t-md bg-[#1F4D3D]/85"
                      style={{ height: `${it.n * 16}px` }}
                    />
                    <span className="text-[9.5px] text-slate-400">{it.m}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-[#F6F5F0] border border-[#E3E6DF] p-3.5`}>
              <p className="text-[12px] font-bold text-[#173A2E]">下个月的书单</p>
              <ul className="text-[11.5px] leading-relaxed text-slate-600 mt-1.5 list-disc pl-4 flex flex-col gap-0.5">
                <li>《给青年的十二封信》—— 每天一封，配早餐读</li>
                <li>《飞鸟集》—— 睡前 10 分钟，读到困为止</li>
                <li>重读《人类简史》货币一章，做一页笔记</li>
              </ul>
              <button
                type="button"
                onClick={() => {
                  setShelfFilter('want');
                  goto('read-shelf');
                }}
                className="text-[11px] font-bold bg-white border border-slate-300 text-slate-700 rounded-full px-3.5 py-2 mt-3 hover:bg-slate-50 transition-colors"
              >
                去书架看「想读」清单 ↑
              </button>
            </div>
          </div>
        </section>

        {/* 页脚联系 + 订阅 */}
        <footer className="rounded-2xl bg-[#173A2E] text-white p-4 shadow-sm">
          <p className="font-serif font-bold text-[14px]">云水书房</p>
          <p className="text-[11px] text-white/65 mt-1 leading-relaxed">
            每月一封读书信：本月读完的书 + 三句摘录。留邮箱订阅，或直接联系我聊书（示例联系方式）。
          </p>
          {subscribed ? (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#BFE3D2] mt-3">
              <AppIcon name="check_circle" className="text-[16px]" />
              已订阅，下一封读书信会寄到 {email.trim()}。
            </p>
          ) : (
            <div className="flex gap-2 mt-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="你的邮箱，如 reader@example.com"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-[11.5px] text-white placeholder:text-white/40 focus:outline-none focus:border-[#BFE3D2]"
              />
              <button
                type="button"
                disabled={!/^\S+@\S+\.\S+$/.test(email.trim())}
                onClick={() => setSubscribed(true)}
                className="text-[11px] font-bold bg-white text-[#173A2E] rounded-lg px-4 py-2 hover:bg-[#E4F0E9] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                订阅读书信
              </button>
            </div>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              ['邮箱', 'hello@yunshui.example.com'],
              ['微信', 'yunshui_reading_demo'],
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
              onClick={() => goto('read-hero')}
              className="text-[11px] font-bold bg-[#1F4D3D] hover:bg-[#2A6350] border border-white/20 rounded-full px-3.5 py-2 transition-colors ml-auto"
            >
              回到顶部 ↑
            </button>
          </div>
          <p className="text-[9.5px] text-white/40 mt-3">
            本页为模板示例站点，书单、进度与联系方式均为示例内容，复制提示词后换成你的阅读记录即可。
          </p>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- NEW 5. 个人主页（Sarah Chen 连贯动作肖像，完整小站） ---------------- */
export function PersonalHomepageDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const compact = deviceMode === 'mobile';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState('home-hero');
  const [copied, setCopied] = useState('');
  const [poseIdx, setPoseIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [workFilter, setWorkFilter] = useState<'all' | 'product' | 'brand'>('all');
  const [openPost, setOpenPost] = useState(0);
  const [bookName, setBookName] = useState('');
  const [bookTopic, setBookTopic] = useState('品牌视觉');
  const [bookMsg, setBookMsg] = useState('');
  const [booked, setBooked] = useState(false);
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setPoseIdx((p) => (p + 1) % SARAH_MEDIA.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [autoPlay]);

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
    window.setTimeout(() => setCopied(''), 1800);
  };

  const WORKS: { name: string; kind: 'product' | 'brand'; year: string; desc: string; metric: string }[] = [
    { name: 'The Minimalist Journals', kind: 'product', year: '2025', desc: '一套帮助深度思考与每日写作的安静数字工具集，晨间页、周复盘与月度回顾三件套。', metric: '上线半年 12,000+ 订阅用户' },
    { name: 'Northwind Coffee 品牌焕新', kind: 'brand', year: '2024', desc: '为伦敦独立咖啡馆重做视觉识别：手写体标志、菜单系统与包装，保留街坊气。', metric: '门店客流 +18%，周边售罄 2 次' },
    { name: 'Quiet Reader 阅读应用', kind: 'product', year: '2024', desc: '无推送、无红点的极简阅读器，专注排版与夜间模式，获 App Store 今日推荐。', metric: '4.9 分 · 8,400 条评价' },
    { name: 'Studio Fern 官网与画册', kind: 'brand', year: '2023', desc: '植物工作室的官网与纸质画册同源设计，留白与大图讲述植物的故事。', metric: '线上订单占比 35%→61%' },
  ];
  const shownWorks = workFilter === 'all' ? WORKS : WORKS.filter((w) => w.kind === workFilter);

  const POSTS = [
    { date: '12.10', title: '极简界面的留白比例经验', excerpt: '留白不是空，是呼吸。我的经验是：标题与正文之间至少留一行半，卡片内边距不小于字号的 1.2 倍。把元素删到不能再删，再把间距加回来——界面立刻安静下来。' },
    { date: '11.28', title: '信息过载时代如何做减法', excerpt: '每个页面只回答一个问题。做 Minimalist Journals 时，我砍掉了标签、文件夹和统计图表，只留下「今天写什么」。用户反而写得更多了——减法减的是选择负担。' },
    { date: '10.15', title: '用微动效给个人网站一点体温', excerpt: '头像轻轻呼吸、按钮按下时微微下沉、页面切换 200 毫秒淡入。动效的秘诀是克制：让人感觉到「活着」，但说不出哪里在动。' },
  ];

  const submitBooking = () => {
    if (!bookName.trim()) {
      setBookError('请先填写你的称呼，我好知道怎么回复你。');
      return;
    }
    setBookError('');
    setBooked(true);
  };

  const nav = [
    { id: 'home-hero', label: '主页' },
    { id: 'home-works', label: '作品' },
    { id: 'home-journal', label: '日志' },
    { id: 'home-services', label: '合作' },
  ];

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2.5">
      <h3 className="font-serif text-[14px] font-bold text-slate-900">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-slate-400 font-semibold">{en}</span>
      <span className="flex-1 h-px bg-slate-200" />
    </div>
  );

  return (
    <div ref={rootRef} className="w-full h-full overflow-y-auto scroll-smooth bg-[#F4F5F7] text-slate-900">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#F4F5F7]/90 backdrop-blur border-b border-slate-200 px-3 py-2 flex items-center gap-1.5">
        <span className="font-serif font-bold text-[13px] shrink-0">Sarah Chen</span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">示例可替换</span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {n.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => copy('nav-email', 'sarah@studio.io')}
            className="text-[10px] px-2 py-1 rounded-full whitespace-nowrap border border-slate-300 bg-white font-bold text-slate-700"
          >
            {copied === 'nav-email' ? '✓ 邮箱已复制' : '复制邮箱'}
          </button>
        </nav>
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3">
        {/* Hero：连贯动作肖像 + 自我介绍 */}
        <section id="home-hero" className="scroll-mt-12">
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${compact ? '' : 'col-span-5'} rounded-2xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-2.5 shadow-sm`}>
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
                onClick={() => copy('hero-email', 'sarah@studio.io')}
                className="w-full py-2 rounded-lg bg-slate-900 text-white text-[11px] font-bold hover:bg-slate-700 transition-colors"
              >
                {copied === 'hero-email' ? '✓ 已复制邮箱 sarah@studio.io' : '复制联系邮箱'}
              </button>
            </div>

            <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-400">HELLO, I'M SARAH</p>
                <h2 className="font-headline text-lg sm:text-xl font-semibold leading-snug mt-1.5">
                  我帮小团队把产品做得安静、好用、有体温。
                </h2>
                <p className="text-[11.5px] leading-relaxed text-slate-600 mt-1.5">
                  8 年产品与品牌设计经验，常驻伦敦、远程协作全球。擅长从 0 到 1 的产品定义、
                  极简界面与品牌视觉系统。示例人物与作品，换成你的照片与经历即可上线。
                </p>
                <div className={`grid ${compact ? 'grid-cols-3' : 'grid-cols-3'} gap-2 mt-3 text-center`}>
                  {[
                    ['8 年', '设计经验'],
                    ['40+', '交付项目'],
                    ['12 国', '远程客户'],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-[#F4F5F7] border border-slate-200/70 py-2">
                      <div className="text-[14px] font-bold">{v}</div>
                      <div className="text-[9px] text-slate-400">{l}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => goto('home-services')}
                    className="text-[11px] font-bold bg-slate-900 hover:bg-slate-700 text-white rounded-full px-4 py-2 transition-colors"
                  >
                    预约合作咨询 ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => goto('home-works')}
                    className="text-[11px] font-bold bg-white border border-slate-300 text-slate-700 rounded-full px-4 py-2 hover:bg-slate-50 transition-colors"
                  >
                    先看作品
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span>London, UK</span>
                  </div>
                  <p className="text-[10px] text-slate-500">可预约远程品牌设计合作，本月还剩 1 个档期</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-slate-800">☕ 正在喝手冲</span>
                  <p className="text-[10px] text-slate-500">在读 E.B. White 随笔集，听着雨声改稿</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 作品 */}
        <section id="home-works" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          {sectionTitle('代表作品', 'SELECTED WORKS')}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(
              [
                { id: 'all', label: '全部作品' },
                { id: 'product', label: '产品设计' },
                { id: 'brand', label: '品牌视觉' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setWorkFilter(f.id)}
                className={`text-[10.5px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                  workFilter === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
            <span className="text-[10.5px] text-slate-400 self-center ml-auto">{shownWorks.length} 个项目</span>
          </div>
          <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {shownWorks.map((w) => (
              <article key={w.name} className="rounded-xl bg-[#F4F5F7] border border-slate-200/80 p-3.5 flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                    w.kind === 'product'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-300 text-slate-600'
                  }`}>
                    {w.kind === 'product' ? '产品设计' : '品牌视觉'}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">{w.year}</span>
                </div>
                <p className="text-[13px] font-bold mt-0.5">{w.name}</p>
                <p className="text-[11px] leading-relaxed text-slate-600 flex-1">{w.desc}</p>
                <p className="text-[11px] font-semibold text-slate-800 mt-1">{w.metric}</p>
                <button
                  type="button"
                  onClick={() => copy(`work-${w.name}`, `${w.name}（${w.year}）：${w.desc} ${w.metric}。联系 Sarah：sarah@studio.io`)}
                  className="self-start text-[10.5px] font-bold bg-white border border-slate-300 text-slate-700 rounded-full px-3 py-1.5 mt-1.5 hover:bg-slate-50 transition-colors"
                >
                  {copied === `work-${w.name}` ? '✓ 项目简介已复制' : '复制项目简介'}
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* 日志 */}
        <section id="home-journal" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          {sectionTitle('近期日志', 'JOURNAL')}
          <div className="flex flex-col gap-2">
            {POSTS.map((p, idx) => (
              <div key={p.title} className="rounded-xl border border-slate-200/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenPost(openPost === idx ? -1 : idx)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-[#F4F5F7] transition-colors"
                >
                  <span className="font-mono text-[10.5px] text-slate-400 tabular-nums shrink-0">{p.date}</span>
                  <span className="text-[12px] font-semibold flex-1">{p.title}</span>
                  <AppIcon name={openPost === idx ? 'expand_less' : 'expand_more'} className="text-[16px] text-slate-400" />
                </button>
                {openPost === idx && (
                  <div className="px-3 pb-3">
                    <p className="text-[11.5px] leading-relaxed text-slate-600">{p.excerpt}</p>
                    <button
                      type="button"
                      onClick={() => copy(`post-${idx}`, `${p.title}：${p.excerpt}`)}
                      className="text-[10.5px] font-bold bg-slate-100 text-slate-700 rounded-full px-3 py-1.5 mt-2 hover:bg-slate-200 transition-colors"
                    >
                      {copied === `post-${idx}` ? '✓ 已复制这段日志' : '复制这段日志'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 服务与预约 */}
        <section id="home-services" className="scroll-mt-12 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          {sectionTitle('合作方式', 'WORK WITH ME')}
          <div className={`grid gap-2.5 mb-3 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[
              { name: '品牌视觉', price: '£1,800 起', desc: '标志、配色与字体系统，2–3 周交付，含使用规范。' },
              { name: '产品设计', price: '£3,500 起', desc: '从需求梳理到高保真界面，陪跑到上线。' },
              { name: '设计顾问', price: '£120 / 小时', desc: '评审现有产品，给出可落地的改版清单。' },
            ].map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => {
                  setBookTopic(s.name);
                  setBooked(false);
                }}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  bookTopic === s.name
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-[#F4F5F7] border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                <p className="text-[12.5px] font-bold">{s.name}</p>
                <p className={`font-mono text-[11px] font-semibold mt-0.5 ${bookTopic === s.name ? 'text-slate-300' : 'text-slate-500'}`}>{s.price}</p>
                <p className={`text-[11px] leading-relaxed mt-1 ${bookTopic === s.name ? 'text-slate-300' : 'text-slate-600'}`}>{s.desc}</p>
                <p className={`text-[9.5px] font-bold mt-1.5 ${bookTopic === s.name ? 'text-white' : 'text-slate-400'}`}>
                  {bookTopic === s.name ? '✓ 已选，下方填写预约' : '点选这个服务'}
                </p>
              </button>
            ))}
          </div>

          {booked ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
              <p className="flex items-center gap-1.5 text-[13px] font-bold text-emerald-800">
                <AppIcon name="check_circle" className="text-[17px]" />
                预约已收到，{bookName.trim()}！
              </p>
              <p className="text-[11.5px] leading-relaxed text-emerald-700 mt-1">
                你选的是「{bookTopic}」{bookMsg.trim() ? `，留言：「${bookMsg.trim()}」` : ''}。
                Sarah 会在 2 个工作日内回复（示例流程，正式站点可接表单或邮箱）。
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => copy('booking', `预约咨询：${bookName.trim()} 想聊「${bookTopic}」${bookMsg.trim() ? `，${bookMsg.trim()}` : ''}。发给 sarah@studio.io`)}
                  className="text-[11px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-full px-3.5 py-2 transition-colors"
                >
                  {copied === 'booking' ? '✓ 预约内容已复制' : '复制预约内容发邮件'}
                </button>
                <button
                  type="button"
                  onClick={() => setBooked(false)}
                  className="text-[11px] font-bold bg-white border border-emerald-300 text-emerald-700 rounded-full px-3.5 py-2 transition-colors"
                >
                  修改预约
                </button>
              </div>
            </div>
          ) : (
            <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2.5`}>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">你的称呼 *</span>
                  <input
                    type="text"
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                    placeholder="例如：Alex / 某咖啡馆主理人"
                    className="w-full px-3 py-2 rounded-lg bg-[#FAFAFB] border border-slate-200 text-[12px] focus:outline-none focus:border-slate-900"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">想聊的项目（选填）</span>
                  <input
                    type="text"
                    value={bookMsg}
                    onChange={(e) => setBookMsg(e.target.value)}
                    placeholder="一句话说说你的项目和时间"
                    className="w-full px-3 py-2 rounded-lg bg-[#FAFAFB] border border-slate-200 text-[12px] focus:outline-none focus:border-slate-900"
                  />
                </label>
                {bookError && <p className="text-[11px] font-semibold text-rose-600">{bookError}</p>}
              </div>
              <div className={`${compact ? '' : 'col-span-5'} rounded-xl bg-[#F4F5F7] border border-slate-200/80 p-3.5 flex flex-col justify-between gap-2.5`}>
                <p className="text-[11.5px] leading-relaxed text-slate-600">
                  <span className="font-bold text-slate-900">预约摘要</span>
                  <br />
                  {bookName.trim() || '（待填称呼）'} · {bookTopic}
                  {bookMsg.trim() ? ` · ${bookMsg.trim()}` : ''}
                </p>
                <button
                  type="button"
                  onClick={submitBooking}
                  className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-700 text-white text-[12px] font-bold transition-colors"
                >
                  提交预约咨询
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 页脚联系 */}
        <footer className="rounded-2xl bg-slate-900 text-white p-4 shadow-sm">
          <p className="font-serif font-bold text-[14px]">Sarah Chen · Independent Designer</p>
          <p className="text-[11px] text-white/60 mt-1 leading-relaxed">
            合作、约稿或只是打个招呼，都欢迎联系（示例联系方式，替换成你的即可）。
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              ['邮箱', 'sarah@studio.io'],
              ['微信', 'sarah_design_demo'],
              ['所在地', 'London, UK'],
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
              onClick={() => goto('home-hero')}
              className="text-[11px] font-bold bg-white text-slate-900 hover:bg-slate-200 rounded-full px-3.5 py-2 transition-colors ml-auto"
            >
              回到顶部 ↑
            </button>
          </div>
          <p className="text-[9.5px] text-white/40 mt-3">
            本页为模板示例站点，人物、作品、价格与联系方式均为示例内容，复制提示词后换成你的资料即可上线。
          </p>
        </footer>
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
