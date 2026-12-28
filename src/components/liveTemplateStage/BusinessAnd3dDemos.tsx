import React, { useEffect, useState } from 'react';
import { AppIcon } from '../AppIcon';


/* ---------------- 7. 3D 饮品酒单（对应 prototype image_e3da0d48.png）---------------- */
export function DrinkMenuDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const [cat, setCat] = useState<'Mocktails' | 'Cocktails'>('Mocktails');
  const [tilt, setTilt] = useState(0);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [ice, setIce] = useState<'正常冰' | '少冰' | '去冰'>('正常冰');
  const [sweet, setSweet] = useState<'正常甜' | '少甜' | '无糖'>('正常甜');
  const [table, setTable] = useState('');
  const [orderMsg, setOrderMsg] = useState('');

  const allDrinks = [
    { id: 'cranberry', cat: 'Mocktails' as const, name: 'Cranberry Fizz', price: 58, desc: '蔓越莓、青柠与苏打气泡，清爽无酒精' },
    { id: 'rosemary', cat: 'Mocktails' as const, name: 'Rosemary Citrus Spritz', price: 62, desc: '新鲜柚子、迷迭香与接骨木花气泡' },
    { id: 'mojito', cat: 'Mocktails' as const, name: 'Virgin Mojito', price: 54, desc: '鲜摘薄荷与冰镇青柠汁，零负担特调' },
    { id: 'pear', cat: 'Mocktails' as const, name: 'Spiced Pear Cooler', price: 56, desc: '香梨、肉桂与姜汁气泡，冬日暖香' },
    { id: 'negroni', cat: 'Cocktails' as const, name: 'Spiced Negroni', price: 88, desc: '烟熏橙皮与金酒，微苦回甘冬季限定' },
    { id: 'yuzu', cat: 'Cocktails' as const, name: 'Yuzu Highball', price: 78, desc: '日本柚子与高球气泡，轻盈爽冽' },
    { id: 'velvet', cat: 'Cocktails' as const, name: 'Velvet Espresso', price: 92, desc: '现萃意式浓缩融合黑朗姆，丝滑微醺' },
    { id: 'maple', cat: 'Cocktails' as const, name: 'Smoked Maple Old Fashioned', price: 96, desc: '枫糖与烟熏橡木香，慢饮一杯' },
  ];
  const drinks = allDrinks.filter((d) => d.cat === cat);
  const cartItems = allDrinks.filter((d) => (cart[d.id] || 0) > 0);
  const cartCount = cartItems.reduce((s, d) => s + cart[d.id], 0);
  const cartTotal = cartItems.reduce((s, d) => s + cart[d.id] * d.price, 0);

  const scrollToId = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const setQty = (id: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(20, qty);
      return next;
    });
    setOrderMsg('');
  };

  const submitOrder = () => {
    if (cartCount === 0) {
      setOrderMsg('点单篮还是空的，先在酒单里点「加入点单」。');
      return;
    }
    if (!table.trim()) {
      setOrderMsg('请填写桌号或称呼（示例表单，不会真的发送），方便吧台送到你手边。');
      return;
    }
    const lines = cartItems.map((d) => `${d.name} × ${cart[d.id]}`).join('、');
    setOrderMsg(
      `下单成功（示例）：${lines}，${ice} / ${sweet}，合计 ¥${cartTotal.toLocaleString()}。吧台会送到「${table.trim()}」，预计 8 分钟。`
    );
    setCart({});
  };

  return (
    <div className="w-full h-full overflow-y-auto scroll-smooth bg-[#F3ECE1] text-[#3B2E22]">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#F3ECE1]/92 backdrop-blur border-b border-[#E3D7C6] px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button type="button" onClick={() => scrollToId('drink-hero')} className="font-serif italic text-base">
          merry &amp; mix.
        </button>
        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/80 border border-[#E3D7C6] text-[#8A7560]">
          示例站点
        </span>
        <nav className="flex flex-wrap items-center gap-1 ml-auto">
          {[
            { id: 'drink-menu', label: '酒单' },
            { id: 'drink-order', label: '点单' },
            { id: 'drink-visit', label: '到店' },
            { id: 'drink-contact', label: '联系' },
          ].map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => scrollToId(n.id)}
              className="px-2 py-1 rounded-full text-[11px] text-[#6A5643] hover:bg-white/80 transition-colors"
            >
              {n.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => scrollToId('drink-order')}
            className="px-2.5 py-1 rounded-full bg-[#3B2E22] text-white text-[11px] font-semibold hover:bg-[#55402E] transition-colors"
          >
            点单篮{cartCount > 0 ? ` · ${cartCount} 杯` : ''}
          </button>
        </nav>
      </div>

      {/* Hero */}
      <section id="drink-hero" className="scroll-mt-14 px-4 sm:px-6 pt-6 pb-5 text-center flex flex-col items-center gap-3">
        <span className="text-[10px] tracking-[0.25em] text-[#8A623C] font-semibold">HOLIDAY DRINK BAR</span>
        <h3 className="font-serif italic text-xl sm:text-2xl leading-snug">A little holiday spirit.</h3>
        <p className="text-xs text-[#7D6A56] leading-relaxed max-w-md">
          无酒精特调与冬季鸡尾酒各四款，轻点杯盘转个视角，选好冰量甜度就能点单，
          吧台现调送到桌边。
        </p>
        <button
          type="button"
          onClick={() => setTilt((t) => (t >= 18 ? -18 : t + 18))}
          aria-label="旋转杯盘视角"
          className="cursor-pointer px-6 py-4 rounded-full bg-white/65 border border-white shadow-[0_14px_30px_rgba(120,90,60,0.12)] flex items-center gap-4 transition-transform duration-500"
          style={{ transform: `perspective(600px) rotateY(${tilt}deg)` }}
        >
          <span className="w-11 h-11 rounded-full bg-amber-100/90 flex items-center justify-center text-amber-800">
            <AppIcon name="local_bar" className="text-[24px]" />
          </span>
          <span className="text-left">
            <span className="font-serif text-sm italic block">merry &amp; mix.</span>
            <span className="text-[11px] text-[#7D6A56] block">轻点杯盘体验 3D 旋转视角</span>
          </span>
        </button>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => scrollToId('drink-menu')}
            className="px-4 py-2 rounded-full bg-[#3B2E22] text-white text-xs font-bold hover:bg-[#55402E] transition-colors"
          >
            看酒单点单
          </button>
          <button
            type="button"
            onClick={() => scrollToId('drink-visit')}
            className="px-4 py-2 rounded-full border border-[#C9B79C] text-xs font-semibold text-[#6A5643] hover:bg-white/70 transition-colors"
          >
            到店与包场
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full max-w-md mt-1">
          {[
            { num: `${allDrinks.length} 款`, label: '本季酒单' },
            { num: '4 款', label: '无酒精特调' },
            { num: '8 分钟', label: '现调出杯' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/70 border border-[#E5DACA] py-2">
              <p className="text-sm font-extrabold">{s.num}</p>
              <p className="text-[10px] text-[#8A7560]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 酒单 */}
      <section id="drink-menu" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-[#E3D7C6]">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h4 className="font-serif font-bold text-sm">本季酒单</h4>
          <div className="flex gap-1.5 ml-auto">
            {(['Mocktails', 'Cocktails'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setTilt((t) => (t === 0 ? 12 : -t));
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  cat === c ? 'bg-[#3B2E22] text-white' : 'bg-white/70 text-[#6A5643] hover:bg-white'
                }`}
              >
                {c === 'Mocktails' ? '无酒精 Mocktails' : '鸡尾酒 Cocktails'}
              </button>
            ))}
          </div>
        </div>
        <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {drinks.map((d) => {
            const qty = cart[d.id] || 0;
            return (
              <div key={d.id} className="rounded-xl bg-white/85 border border-[#E5DACA] p-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-xs text-[#2E241B]">{d.name}</span>
                  <span className="text-[11px] font-mono text-[#8A623C]">¥{d.price}</span>
                </div>
                <p className="text-[10px] text-[#6E5C4A] leading-relaxed flex-1">{d.desc}</p>
                <div className="flex items-center gap-2">
                  {cat === 'Mocktails' && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      Alcohol-free
                    </span>
                  )}
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => setQty(d.id, 1)}
                      className="ml-auto px-3 py-1.5 rounded-full bg-[#3B2E22] text-white text-[11px] font-semibold hover:bg-[#55402E] transition-colors"
                    >
                      加入点单
                    </button>
                  ) : (
                    <span className="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`减少 ${d.name}`}
                        onClick={() => setQty(d.id, qty - 1)}
                        className="w-6 h-6 rounded-full border border-[#C9B79C] text-[#6A5643] hover:bg-white"
                      >
                        −
                      </button>
                      <span className="font-mono font-bold text-xs w-5 text-center">{qty}</span>
                      <button
                        type="button"
                        aria-label={`增加 ${d.name}`}
                        onClick={() => setQty(d.id, qty + 1)}
                        className="w-6 h-6 rounded-full border border-[#C9B79C] text-[#6A5643] hover:bg-white"
                      >
                        +
                      </button>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 点单篮 / 购物车 */}
      <section id="drink-order" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-[#E3D7C6]">
        <h4 className="font-serif font-bold text-sm mb-1">点单篮</h4>
        <p className="text-[11px] text-[#8A7560] mb-3">增减杯数、选冰量甜度，填桌号就能下单（示例价）。</p>
        <div className="rounded-xl bg-white/85 border border-[#E5DACA] p-3.5 flex flex-col gap-3 text-xs">
          {cartItems.length === 0 ? (
            <p className="text-[11px] text-[#8A7560] leading-relaxed">
              还没有选饮品。回酒单点「加入点单」，这里会实时算总价。
            </p>
          ) : (
            cartItems.map((d) => (
              <div key={d.id} className="flex items-center gap-2">
                <span className="font-semibold text-[#2E241B] flex-1 min-w-0 truncate">{d.name}</span>
                <span className="font-mono text-[#8A623C]">¥{d.price}</span>
                <button
                  type="button"
                  aria-label={`减少 ${d.name}`}
                  onClick={() => setQty(d.id, cart[d.id] - 1)}
                  className="w-6 h-6 rounded-full border border-[#C9B79C] text-[#6A5643] hover:bg-white"
                >
                  −
                </button>
                <span className="font-mono font-bold w-5 text-center">{cart[d.id]}</span>
                <button
                  type="button"
                  aria-label={`增加 ${d.name}`}
                  onClick={() => setQty(d.id, cart[d.id] + 1)}
                  className="w-6 h-6 rounded-full border border-[#C9B79C] text-[#6A5643] hover:bg-white"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setQty(d.id, 0)}
                  className="text-[11px] text-rose-700 hover:underline"
                >
                  移除
                </button>
                <span className="font-mono font-bold w-14 text-right">¥{(d.price * cart[d.id]).toLocaleString()}</span>
              </div>
            ))
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#EFE6D6] pt-3">
            <span className="flex items-center gap-1.5">
              <span className="font-semibold text-[#6A5643]">冰量</span>
              {(['正常冰', '少冰', '去冰'] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => {
                    setIce(o);
                    setOrderMsg('');
                  }}
                  className={`px-2 py-1 rounded-full font-semibold transition-colors ${
                    ice === o ? 'bg-[#3B2E22] text-white' : 'bg-[#F3ECE1] text-[#6A5643] hover:bg-white'
                  }`}
                >
                  {o}
                </button>
              ))}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="font-semibold text-[#6A5643]">甜度</span>
              {(['正常甜', '少甜', '无糖'] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => {
                    setSweet(o);
                    setOrderMsg('');
                  }}
                  className={`px-2 py-1 rounded-full font-semibold transition-colors ${
                    sweet === o ? 'bg-[#8A623C] text-white' : 'bg-[#F3ECE1] text-[#6A5643] hover:bg-white'
                  }`}
                >
                  {o}
                </button>
              ))}
            </span>
            <span className="ml-auto text-[#6A5643]">
              共 {cartCount} 杯 · 合计{' '}
              <span className="font-mono text-base font-extrabold text-[#2E241B]">
                ¥{cartTotal.toLocaleString()}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={table}
              onChange={(e) => setTable(e.target.value)}
              placeholder="桌号 / 称呼（示例表单）"
              className="flex-1 min-w-[160px] rounded-lg bg-[#FBF7EE] border border-[#E3D7C6] px-3 py-2 text-xs placeholder:text-[#B4A189] outline-none focus:border-[#8A623C]"
            />
            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCart({});
                  setOrderMsg('点单篮已清空，重新选喜欢的吧。');
                }}
                className="px-3 py-2 rounded-lg border border-[#C9B79C] text-[#6A5643] font-semibold hover:bg-white transition-colors"
              >
                清空
              </button>
            )}
            <button
              type="button"
              onClick={submitOrder}
              className="px-4 py-2 rounded-lg bg-[#3B2E22] text-white text-xs font-bold hover:bg-[#55402E] transition-colors"
            >
              提交点单
            </button>
          </div>
          {orderMsg && (
            <p className="text-[11px] leading-relaxed text-[#55402E] bg-[#F3ECE1] border border-[#E3D7C6] rounded-lg px-2.5 py-2">
              {orderMsg}
            </p>
          )}
        </div>
      </section>

      {/* 到店 */}
      <section id="drink-visit" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-[#E3D7C6]">
        <h4 className="font-serif font-bold text-sm mb-1">到店小坐</h4>
        <p className="text-[11px] text-[#8A7560] mb-3">选一种到店方式，会同步到点单篮的备注里。</p>
        <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            { name: '吧台座位', desc: '看调酒师现调，适合一两个人慢慢喝。', action: '预约吧台座位', note: '吧台座位' },
            { name: '窗边小桌', desc: '看街景与灯火，四人以内最舒服。', action: '预约窗边小桌', note: '窗边小桌' },
            { name: '无酒精专场', desc: '整单换成 Mocktails，开车也能尽兴。', action: '只看无酒精', note: '' },
          ].map((s) => (
            <div key={s.name} className="rounded-xl bg-white/80 border border-[#E5DACA] p-3 flex flex-col gap-1.5">
              <span className="font-bold text-xs flex items-center gap-1.5">
                <AppIcon name="local_bar" className="text-[#8A623C]" />
                {s.name}
              </span>
              <p className="text-[11px] text-[#7D6A56] leading-relaxed flex-1">{s.desc}</p>
              <button
                type="button"
                onClick={() => {
                  if (s.note) {
                    setTable((t) => (t.includes(s.note) ? t : t ? `${t} · ${s.note}` : s.note));
                    setOrderMsg(`已备注「${s.note}」，在点单篮补上称呼就能提交。`);
                    scrollToId('drink-order');
                  } else {
                    setCat('Mocktails');
                    scrollToId('drink-menu');
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#F3ECE1] text-[#6A5643] text-[11px] font-semibold hover:bg-[#3B2E22] hover:text-white transition-colors"
              >
                {s.action}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 页脚 / 联系 */}
      <footer id="drink-contact" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-[#E3D7C6] flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif italic text-base">merry &amp; mix.</span>
          <button
            type="button"
            onClick={() => scrollToId('drink-hero')}
            className="ml-auto px-2.5 py-1 rounded-full border border-[#C9B79C] text-[11px] text-[#6A5643] hover:bg-white"
          >
            回到顶部
          </button>
        </div>
        <p className="text-[11px] text-[#7D6A56] leading-relaxed">
          联系（示例）：hello@example.com · 微信 MerryMixDemo · 示例市梧桐路 8 号 · 每日 16:00–24:00
        </p>
        <p className="text-[10px] text-[#A68F73] leading-relaxed">
          本页为模板示例站点，酒单、价格与联系方式均为示例，换成你的真实酒单即可营业。饮酒请适量，未成年人请选无酒精特调。
        </p>
      </footer>
    </div>
  );
}


/* ---------------- 8. 圣诞二维码树（顺序追光 / 波浪呼吸 / 星闪） ---------------- */
export function QrTreeDemo() {
  const [theme, setTheme] = useState<'gold' | 'neon' | 'snow'>('gold');
  const [mode, setMode] = useState<'chase' | 'wave' | 'sparkle' | 'steady'>('chase');
  const [speed, setSpeed] = useState<'slow' | 'fast'>('fast');
  const [tick, setTick] = useState(0);
  const [notice, setNotice] = useState('选一种闪烁模式，或到下方场景区一键套用整套灯光。');
  const [specIdx, setSpecIdx] = useState(1);
  const [qty, setQty] = useState(1);
  const [landing, setLanding] = useState(true);
  const [contact, setContact] = useState('');
  const [formMsg, setFormMsg] = useState('');

  const palette = {
    gold: ['#F59E0B', '#FDE68A', '#FB923C', '#FEF3C7'],
    neon: ['#38BDF8', '#A78BFA', '#34D399', '#F472B6'],
    snow: ['#E0F2FE', '#BAE6FD', '#FFFFFF', '#7DD3FC'],
  }[theme];

  const rows = [1, 3, 5, 7, 9];
  const totalNodes = rows.reduce((a, b) => a + b, 0);

  const modeLabel = { chase: '顺序追光', wave: '波浪呼吸', sparkle: '星闪', steady: '常亮' }[mode];
  const themeLabel = { gold: '圣诞暖金', neon: '极光霓虹', snow: '落雪冰蓝' }[theme];

  const specs = [
    { name: '桌面小树', desc: '吧台 / 前台摆放，25 灯格', price: 299 },
    { name: '橱窗大树', desc: '门店橱窗主视觉，含支架', price: 899 },
    { name: '整墙灯阵', desc: '活动背景墙，多树联动', price: 2499 },
  ];
  const total = specs[specIdx].price * qty + (landing ? 199 : 0);

  const scenes = [
    {
      name: '门店橱窗',
      desc: '暖金追光，路人扫码进店领券',
      theme: 'gold',
      mode: 'chase',
    },
    {
      name: '活动签到墙',
      desc: '极光霓虹星闪，拍照打卡最出片',
      theme: 'neon',
      mode: 'sparkle',
    },
    {
      name: '节日贺卡页',
      desc: '落雪冰蓝波浪呼吸，安静治愈',
      theme: 'snow',
      mode: 'wave',
    },
  ] as const;

  useEffect(() => {
    if (mode === 'steady') return;
    const ms = speed === 'fast' ? 120 : 280;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [mode, speed]);

  const scrollToId = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const shuffle = () => {
    const modes = ['chase', 'wave', 'sparkle', 'steady'] as const;
    const themes = ['gold', 'neon', 'snow'] as const;
    const nextMode = modes[Math.floor(Math.random() * modes.length)];
    const nextTheme = themes[Math.floor(Math.random() * themes.length)];
    setMode(nextMode);
    setTheme(nextTheme);
    setNotice('已随机组合一套灯光，看看合不合眼缘，不满意再点一次。');
  };

  const submitCustom = () => {
    if (!contact.trim()) {
      setFormMsg('请先填写店名或联系方式（示例表单，不会真的发送）。');
      return;
    }
    setFormMsg(
      `已收到示例需求：${specs[specIdx].name} × ${qty}${landing ? ' + 二维码落地页' : ''}，估算 ¥${total.toLocaleString()}（示例价）。我们会按「${contact.trim()}」联系你确认。`
    );
  };

  let runningIndex = 0;

  return (
    <div className="w-full h-full overflow-y-auto scroll-smooth bg-[#090E18] text-white">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#090E18]/90 backdrop-blur border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          onClick={() => scrollToId('qr-hero')}
          className="flex items-center gap-1.5 font-bold text-[13px] text-amber-200"
        >
          <AppIcon name="star" className="fill-amber-300 text-amber-300" />
          Fairy Tree
        </button>
        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/15 text-amber-200 border border-amber-300/30">
          示例站点
        </span>
        <nav className="flex flex-wrap gap-1 ml-auto">
          {[
            { id: 'qr-show', label: '灯光秀' },
            { id: 'qr-scenes', label: '使用场景' },
            { id: 'qr-custom', label: '定制报价' },
            { id: 'qr-contact', label: '联系' },
          ].map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => scrollToId(n.id)}
              className="px-2 py-1 rounded-full text-[11px] text-white/75 hover:bg-white/10 hover:text-white transition-colors"
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Hero */}
      <section id="qr-hero" className="scroll-mt-14 px-4 sm:px-6 pt-6 pb-5 text-center flex flex-col items-center gap-3">
        <span className="text-[10px] tracking-[0.25em] text-amber-300/90 font-semibold">
          CHRISTMAS QR TREE
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
          扫一扫，点亮整棵圣诞树
        </h3>
        <p className="text-xs text-white/65 leading-relaxed max-w-md">
          二维码像素拼成的圣诞树，灯光会追光、呼吸、星闪。顾客扫码进你的活动页，
          橱窗自己会招揽客人。下面这棵是活的，模式和主题都能换。
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => scrollToId('qr-show')}
            className="px-4 py-2 rounded-full bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition-colors"
          >
            开始点灯
          </button>
          <button
            type="button"
            onClick={() => scrollToId('qr-custom')}
            className="px-4 py-2 rounded-full border border-white/25 text-xs font-semibold text-white/85 hover:bg-white/10 transition-colors"
          >
            看定制报价
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full max-w-md mt-1">
          {[
            { num: `${totalNodes} 个`, label: '发光灯格' },
            { num: '4 种', label: '闪烁模式' },
            { num: '3 套', label: '灯光主题' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/5 border border-white/10 py-2">
              <p className="text-sm font-extrabold text-amber-200">{s.num}</p>
              <p className="text-[10px] text-white/55">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 灯光秀：树 + 控制面板（窄屏自动单列） */}
      <section id="qr-show" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-white/10">
        <h4 className="font-bold text-sm mb-1">灯光秀 · 实时预览</h4>
        <p className="text-[11px] text-white/55 mb-3">
          当前：{themeLabel} · {modeLabel} · {speed === 'fast' ? '灵动快闪' : '舒缓慢闪'}
        </p>
        <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] items-start">
          <div className="flex flex-col items-center justify-center gap-1.5 py-2">
            <span
              className="inline-flex text-amber-300 text-[24px] anim-fairy-star"
              style={{ filter: 'drop-shadow(0 0 10px rgba(251,191,36,0.9))' }}
            >
              <AppIcon name="star" className="fill-amber-300" />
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

          <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-md p-3 flex flex-col gap-2 text-xs">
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
                  onClick={() => {
                    setMode(m.id);
                    setNotice(`已切换为「${m.label}」，看树的变化。`);
                  }}
                  className={`px-1.5 py-1.5 rounded text-[11px] font-semibold transition-colors ${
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
                onClick={() => {
                  setTheme(opt.id);
                  setNotice(`已换上「${opt.label}」主题。`);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-left text-[11px] transition-colors ${
                  theme === opt.id ? 'bg-white text-slate-900 font-bold' : 'bg-white/5 text-white/75 hover:bg-white/15'
                }`}
              >
                {opt.label}
              </button>
            ))}

            <div className="flex gap-1.5 mt-1">
              <button
                type="button"
                onClick={() => {
                  setSpeed((s) => (s === 'fast' ? 'slow' : 'fast'));
                  setNotice(speed === 'fast' ? '已放慢，舒缓慢闪。' : '已加速，灵动快闪。');
                }}
                className="flex-1 px-2 py-1.5 rounded border border-white/20 text-[11px] text-white/85 hover:bg-white/10"
              >
                速度：{speed === 'fast' ? '灵动快闪' : '舒缓慢闪'}
              </button>
              <button
                type="button"
                onClick={shuffle}
                className="flex-1 px-2 py-1.5 rounded border border-amber-300/40 text-[11px] font-semibold text-amber-200 hover:bg-amber-400/10"
              >
                随机组合
              </button>
            </div>
            <p className="text-[11px] text-amber-100/80 leading-relaxed bg-white/5 border border-white/10 rounded-lg px-2.5 py-2">
              {notice}
            </p>
          </div>
        </div>
      </section>

      {/* 使用场景：一键套用 */}
      <section id="qr-scenes" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-white/10">
        <h4 className="font-bold text-sm mb-1">用在哪儿</h4>
        <p className="text-[11px] text-white/55 mb-3">点任意场景，上面的树立刻换成对应灯光。</p>
        <div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(100%,170px),1fr))]">
          {scenes.map((s) => {
            const active = theme === s.theme && mode === s.mode;
            return (
              <div
                key={s.name}
                className={`rounded-xl border p-3 flex flex-col gap-1.5 ${
                  active ? 'bg-amber-400/10 border-amber-300/50' : 'bg-white/5 border-white/10'
                }`}
              >
                <span className="font-bold text-xs flex items-center gap-1.5">
                  <AppIcon name="qr_code_2" className="text-amber-300" />
                  {s.name}
                </span>
                <p className="text-[11px] text-white/60 leading-relaxed flex-1">{s.desc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setTheme(s.theme);
                    setMode(s.mode);
                    setNotice(`已套用「${s.name}」灯光：${s.desc}。`);
                    scrollToId('qr-show');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {active ? '正在展示这套' : '套用这套灯光'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 定制报价：选规格 + 提交 */}
      <section id="qr-custom" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-white/10">
        <h4 className="font-bold text-sm mb-1">定制一棵你的树</h4>
        <p className="text-[11px] text-white/55 mb-3">选规格、数量，价格实时算（示例价，可替换）。</p>
        <div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(100%,160px),1fr))] mb-3">
          {specs.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => {
                setSpecIdx(i);
                setFormMsg('');
              }}
              className={`rounded-xl border p-3 text-left transition-colors ${
                specIdx === i
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
              }`}
            >
              <span className="font-bold text-xs block">{s.name}</span>
              <span className={`text-[10px] block mt-0.5 ${specIdx === i ? 'text-slate-500' : 'text-white/55'}`}>
                {s.desc}
              </span>
              <span className="font-mono font-bold text-sm block mt-1.5">¥{s.price.toLocaleString()}</span>
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex flex-col gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-2">
              <span className="text-white/70 font-semibold">数量</span>
              <button
                type="button"
                aria-label="减少数量"
                onClick={() => {
                  setQty((q) => Math.max(1, q - 1));
                  setFormMsg('');
                }}
                className="w-6 h-6 rounded-full border border-white/25 text-white/85 hover:bg-white/10"
              >
                −
              </button>
              <span className="font-mono font-bold w-5 text-center">{qty}</span>
              <button
                type="button"
                aria-label="增加数量"
                onClick={() => {
                  setQty((q) => Math.min(20, q + 1));
                  setFormMsg('');
                }}
                className="w-6 h-6 rounded-full border border-white/25 text-white/85 hover:bg-white/10"
              >
                +
              </button>
            </span>
            <label className="inline-flex items-center gap-2 text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={landing}
                onChange={(e) => {
                  setLanding(e.target.checked);
                  setFormMsg('');
                }}
                className="rounded accent-amber-400"
              />
              含二维码落地页（+¥199）
            </label>
            <span className="ml-auto text-white/70">
              估算总价{' '}
              <span className="font-mono text-base font-extrabold text-amber-300">
                ¥{total.toLocaleString()}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="店名 / 微信 / 邮箱（示例表单）"
              className="flex-1 min-w-[180px] rounded-lg bg-[#0D1526] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/35 outline-none focus:border-amber-300/60"
            />
            <button
              type="button"
              onClick={submitCustom}
              className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition-colors"
            >
              提交定制需求
            </button>
          </div>
          {formMsg && (
            <p className="text-[11px] leading-relaxed text-amber-100/90 bg-amber-400/10 border border-amber-300/25 rounded-lg px-2.5 py-2">
              {formMsg}
            </p>
          )}
        </div>
      </section>

      {/* 页脚 / 联系 */}
      <footer id="qr-contact" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-white/10 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[13px] text-amber-200 flex items-center gap-1.5">
            <AppIcon name="star" className="fill-amber-300 text-amber-300" />
            Fairy Tree
          </span>
          <button
            type="button"
            onClick={() => scrollToId('qr-hero')}
            className="ml-auto px-2.5 py-1 rounded-full border border-white/20 text-[11px] text-white/80 hover:bg-white/10"
          >
            回到顶部
          </button>
        </div>
        <p className="text-[11px] text-white/60 leading-relaxed">
          联系（示例）：hello@example.com · 微信 FairyTreeDemo · 示例市圣诞路 12 号
        </p>
        <p className="text-[10px] text-white/40 leading-relaxed">
          本页为模板示例站点，品牌、价格与联系方式均为示例，换成你的真实信息即可上线。
        </p>
      </footer>
    </div>
  );
}

/* ---------------- 9. 3D 店铺（Loose Thread）---------------- */
export function ClothingRackDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const items = [
    {
      name: 'Vintage Denim 70s',
      price: 680,
      color: 'bg-sky-800',
      tag: '夹克',
      size: 'M',
      stock: 2,
      fabric: '12oz 丹宁棉',
      condition: '9 成新',
      desc: '七十年代版型，落色自然，内里干净无破洞。',
    },
    {
      name: 'Merino Knitwear',
      price: 520,
      color: 'bg-amber-700',
      tag: '针织',
      size: 'M',
      stock: 3,
      fabric: '100% 美利奴羊毛',
      condition: '近全新',
      desc: '细针织不扎皮肤，单穿叠穿都利落。',
    },
    {
      name: 'Flannel Work Shirt',
      price: 390,
      color: 'bg-emerald-800',
      tag: '衬衫',
      size: 'L',
      stock: 2,
      fabric: '磨毛法兰绒',
      condition: '9 成新',
      desc: '工装口袋加厚面料，秋冬当外搭正好。',
    },
    {
      name: 'Wool Trench Coat',
      price: 980,
      color: 'bg-stone-600',
      tag: '大衣',
      size: 'L',
      stock: 1,
      fabric: '羊毛混纺',
      condition: '9.5 成新',
      desc: '长款垂坠感强，腰带与纽扣齐全，仅此一件。',
    },
    {
      name: 'Corduroy Trucker',
      price: 460,
      color: 'bg-[#9A5B3C]',
      tag: '夹克',
      size: 'S',
      stock: 2,
      fabric: '细条灯芯绒',
      condition: '9 成新',
      desc: '焦糖色短款，小个子友好，配牛仔裤绝了。',
    },
    {
      name: 'Cable Knit Cardigan',
      price: 560,
      color: 'bg-[#7C6A58]',
      tag: '针织',
      size: 'M',
      stock: 2,
      fabric: '绞花粗针织',
      condition: '近全新',
      desc: '复古绞花开衫，扣子是原装木扣。',
    },
  ];
  const filters = ['全部', '夹克', '针织', '衬衫', '大衣'];
  const sizes = ['S', 'M', 'L', 'XL'];

  const [filter, setFilter] = useState('全部');
  const [selected, setSelected] = useState(0);
  const [size, setSize] = useState(items[0].size);
  const [qty, setQty] = useState(1);
  const [fulfill, setFulfill] = useState<'到店试穿' | '邮寄试穿'>('到店试穿');
  const [bag, setBag] = useState<{ count: number; total: number }>({ count: 0, total: 0 });
  const [contact, setContact] = useState('');
  const [orderMsg, setOrderMsg] = useState('');

  const mobile = deviceMode === 'mobile';
  const item = items[selected];
  const visible = items
    .map((it, i) => ({ it, i }))
    .filter(({ it }) => filter === '全部' || it.tag === filter);

  const scrollToId = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const pickItem = (i: number) => {
    setSelected(i);
    setSize(items[i].size);
    setQty(1);
    setOrderMsg('');
  };

  const pickFilter = (f: string) => {
    setFilter(f);
    const first = items.findIndex((it) => f === '全部' || it.tag === f);
    if (first >= 0) pickItem(first);
  };

  const addToBag = () => {
    setBag((b) => ({ count: b.count + qty, total: b.total + item.price * qty }));
    setOrderMsg(
      `已加入预留单：${item.name} · ${size} 码 × ${qty}，${fulfill}。填好联系方式后点「提交预留」。`
    );
  };

  const submitOrder = () => {
    if (bag.count === 0) {
      setOrderMsg('预留单还是空的，先选好单品、尺码，点「加入预留单」。');
      return;
    }
    if (!contact.trim()) {
      setOrderMsg('请填写联系方式（示例表单，不会真的发送），方便我们为你留衣。');
      return;
    }
    setOrderMsg(
      `预留成功（示例）：共 ${bag.count} 件，合计 ¥${bag.total.toLocaleString()}，${fulfill}。我们会按「${contact.trim()}」联系你确认时间。`
    );
    setBag({ count: 0, total: 0 });
  };

  return (
    <div className="w-full h-full overflow-y-auto scroll-smooth bg-[#F4EDE3] text-stone-800">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#F4EDE3]/92 backdrop-blur border-b border-stone-300/60 px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          onClick={() => scrollToId('lt-hero')}
          className="font-serif text-base text-stone-800 tracking-wide"
        >
          Loose Thread
        </button>
        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white border border-stone-300 text-stone-500">
          示例店铺
        </span>
        <nav className="flex flex-wrap items-center gap-1 ml-auto">
          {[
            { id: 'lt-rack', label: '本季衣架' },
            { id: 'lt-detail', label: '单品预留' },
            { id: 'lt-visit', label: '试穿服务' },
            { id: 'lt-contact', label: '联系' },
          ].map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => scrollToId(n.id)}
              className="px-2 py-1 rounded-full text-[11px] text-stone-600 hover:bg-white hover:text-stone-900 transition-colors"
            >
              {n.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => scrollToId('lt-detail')}
            className="px-2.5 py-1 rounded-full bg-stone-800 text-white text-[11px] font-semibold hover:bg-stone-700 transition-colors"
          >
            预留单 {bag.count > 0 ? `· ${bag.count} 件` : ''}
          </button>
        </nav>
      </div>

      {/* Hero */}
      <section id="lt-hero" className="scroll-mt-14 px-4 sm:px-6 pt-6 pb-5 text-center flex flex-col items-center gap-3">
        <span className="text-[10px] tracking-[0.25em] text-amber-800/80 font-semibold">
          VINTAGE SELECT SHOP
        </span>
        <h3 className="font-serif text-xl sm:text-2xl text-stone-800 leading-snug">
          旧衣新穿，每件都挑过
        </h3>
        <p className="text-xs text-stone-500 leading-relaxed max-w-md">
          一根衣架挂满本季精选：丹宁、针织、法兰绒与羊毛大衣。点任意单品看面料与成色，
          选好尺码就能预留试穿，不合适不勉强。
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => scrollToId('lt-rack')}
            className="px-4 py-2 rounded-full bg-stone-800 text-white text-xs font-bold hover:bg-stone-700 transition-colors"
          >
            逛本季衣架
          </button>
          <button
            type="button"
            onClick={() => scrollToId('lt-visit')}
            className="px-4 py-2 rounded-full border border-stone-400 text-xs font-semibold text-stone-700 hover:bg-white transition-colors"
          >
            怎么试穿
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full max-w-md mt-1">
          {[
            { num: `${items.length} 件`, label: '本季在架' },
            { num: '逐件', label: '成色标注' },
            { num: '48h', label: '预留保留' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/70 border border-stone-200 py-2">
              <p className="text-sm font-extrabold text-stone-800">{s.num}</p>
              <p className="text-[10px] text-stone-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 衣架：筛选 + 单品 */}
      <section id="lt-rack" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-stone-300/50">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h4 className="font-serif font-bold text-sm text-stone-800">本季衣架</h4>
          <div className="flex flex-wrap gap-1 ml-auto">
            {filters.map((f) => {
              const count = f === '全部' ? items.length : items.filter((it) => it.tag === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => pickFilter(f)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    filter === f
                      ? 'bg-stone-800 text-white'
                      : 'bg-white/80 text-stone-600 border border-stone-200 hover:bg-white'
                  }`}
                >
                  {f} {count}
                </button>
              );
            })}
          </div>
        </div>
        <div className="w-full h-1 bg-amber-700/60 rounded-full mb-3" />
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {visible.map(({ it, i }) => {
            const active = i === selected;
            return (
              <button
                key={it.name}
                type="button"
                onClick={() => {
                  pickItem(i);
                  scrollToId('lt-detail');
                }}
                className={`rounded-xl p-2.5 flex flex-col items-center gap-2 border text-center transition-all ${
                  active
                    ? 'bg-white border-stone-800 -translate-y-1 shadow-lg'
                    : 'bg-white/60 border-stone-200 hover:bg-white'
                }`}
              >
                <div className={`w-full h-16 sm:h-20 rounded-lg ${it.color} opacity-90`} />
                <span className="text-[11px] font-semibold text-stone-800 leading-tight">{it.name}</span>
                <span className="text-[10px] text-stone-500">
                  {it.tag} · {it.size} 码 · {it.condition}
                </span>
                <span className="text-[11px] font-mono font-bold text-stone-700">
                  ¥{it.price.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-stone-500 mt-3">
          点任意单品，下方会出现它的面料、成色和预留选项。
        </p>
      </section>

      {/* 单品详情：选尺码 / 数量 / 试穿方式 / 下单预留 */}
      <section id="lt-detail" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-stone-300/50">
        <h4 className="font-serif font-bold text-sm text-stone-800 mb-3">单品预留</h4>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-xl bg-white border border-stone-200 p-3.5 flex flex-col gap-2">
            <div className={`w-full h-28 rounded-lg ${item.color} opacity-90`} />
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold text-sm text-stone-800">{item.name}</span>
              <span className="font-mono font-extrabold text-stone-900">
                ¥{item.price.toLocaleString()}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">{item.desc}</p>
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">{item.tag}</span>
              <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">面料：{item.fabric}</span>
              <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">成色：{item.condition}</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                仅剩 {item.stock} 件
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 p-3.5 flex flex-col gap-3 text-xs">
            <div>
              <span className="font-semibold text-stone-700 block mb-1.5">
                选尺码（这件是 {item.size} 码）
              </span>
              <div className="flex gap-1.5">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setOrderMsg('');
                    }}
                    className={`flex-1 py-1.5 rounded-lg border font-semibold transition-colors ${
                      size === s
                        ? 'bg-stone-800 text-white border-stone-800'
                        : 'bg-white text-stone-600 border-stone-300 hover:border-stone-500'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {size !== item.size && (
                <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5 mt-1.5 leading-relaxed">
                  提醒：这件实物是 {item.size} 码，你选了 {size} 码。建议到店试穿确认，或备注改衣需求。
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="flex items-center gap-2">
                <span className="font-semibold text-stone-700">数量</span>
                <button
                  type="button"
                  aria-label="减少数量"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-6 h-6 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-100"
                >
                  −
                </button>
                <span className="font-mono font-bold w-5 text-center">{qty}</span>
                <button
                  type="button"
                  aria-label="增加数量"
                  onClick={() => setQty((q) => Math.min(item.stock, q + 1))}
                  className="w-6 h-6 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-100"
                >
                  +
                </button>
              </span>
              <span className="flex gap-1.5">
                {(['到店试穿', '邮寄试穿'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setFulfill(f);
                      setOrderMsg('');
                    }}
                    className={`px-2.5 py-1.5 rounded-full font-semibold transition-colors ${
                      fulfill === f
                        ? 'bg-amber-700 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </span>
            </div>

            <div className="border-t border-stone-100 pt-2.5 flex items-baseline justify-between">
              <span className="text-stone-500">
                本件小计
                {bag.count > 0 && (
                  <span className="block text-[10px] mt-0.5">
                    预留单已有 {bag.count} 件 · ¥{bag.total.toLocaleString()}
                  </span>
                )}
              </span>
              <span className="font-mono text-base font-extrabold text-stone-900">
                ¥{(item.price * qty).toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={addToBag}
              className="w-full py-2 rounded-lg border border-stone-800 text-stone-800 font-bold hover:bg-stone-800 hover:text-white transition-colors"
            >
              加入预留单
            </button>
            <div className="flex flex-wrap gap-2">
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="微信 / 手机号（示例表单）"
                className="flex-1 min-w-[150px] rounded-lg bg-[#FBF8F2] border border-stone-300 px-3 py-2 text-xs text-stone-800 placeholder:text-stone-400 outline-none focus:border-stone-600"
              />
              <button
                type="button"
                onClick={submitOrder}
                className="px-4 py-2 rounded-lg bg-stone-800 text-white text-xs font-bold hover:bg-stone-700 transition-colors"
              >
                提交预留
              </button>
            </div>
            {orderMsg && (
              <p className="text-[11px] leading-relaxed text-stone-700 bg-[#F4EDE3] border border-stone-300/70 rounded-lg px-2.5 py-2">
                {orderMsg}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 试穿服务 */}
      <section id="lt-visit" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-stone-300/50">
        <h4 className="font-serif font-bold text-sm text-stone-800 mb-1">试穿与服务</h4>
        <p className="text-[11px] text-stone-500 mb-3">选一种方式，会同步到上面的预留单。</p>
        <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {(
            [
              {
                name: '到店试穿',
                desc: '预留 48 小时，到店慢慢试，配一杯热茶。',
                action: '选到店试穿',
                fulfill: '到店试穿',
              },
              {
                name: '邮寄试穿',
                desc: '寄到家试 3 天，不合适原样寄回即可。',
                action: '选邮寄试穿',
                fulfill: '邮寄试穿',
              },
              {
                name: '改衣服务',
                desc: '改裤脚、收腰、换扣，店内师傅手工处理。',
                action: '预留时备注改衣',
                fulfill: '到店试穿',
              },
            ] as const
          ).map((s) => (
            <div key={s.name} className="rounded-xl bg-white/80 border border-stone-200 p-3 flex flex-col gap-1.5">
              <span className="font-bold text-xs text-stone-800 flex items-center gap-1.5">
                <AppIcon name="storefront" className="text-amber-800" />
                {s.name}
              </span>
              <p className="text-[11px] text-stone-500 leading-relaxed flex-1">{s.desc}</p>
              <button
                type="button"
                onClick={() => {
                  setFulfill(s.fulfill);
                  setOrderMsg(
                    s.name === '改衣服务'
                      ? '已选到店试穿，提交预留时在联系方式后备注改衣需求即可（示例）。'
                      : `已切换为「${s.fulfill}」，回到预留单继续选尺码。`
                  );
                  scrollToId('lt-detail');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-[11px] font-semibold hover:bg-stone-800 hover:text-white transition-colors"
              >
                {s.action}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 页脚 / 联系 */}
      <footer id="lt-contact" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-stone-300/50 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-base text-stone-800">Loose Thread</span>
          <button
            type="button"
            onClick={() => scrollToId('lt-hero')}
            className="ml-auto px-2.5 py-1 rounded-full border border-stone-400 text-[11px] text-stone-600 hover:bg-white"
          >
            回到顶部
          </button>
        </div>
        <p className="text-[11px] text-stone-500 leading-relaxed">
          联系（示例）：hello@example.com · 微信 LooseThreadDemo · 示例市梧桐路 8 号 · 周二至周日 11:00–20:00
        </p>
        <p className="text-[10px] text-stone-400 leading-relaxed">
          本页为模板示例店铺，单品、价格与联系方式均为示例，换成你的真实库存即可营业。
        </p>
      </footer>
    </div>
  );
}

/* ---------------- 10. 圣诞日历拆盲盒活动站 ---------------- */
export function AdventCalendarDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const gifts: Record<number, { name: string; code: string }> = {
    1: { name: '满 199 减 30 礼券', code: 'WINTER01' },
    2: { name: '冬季限定贴纸', code: 'WINTER02' },
    3: { name: '买二赠一', code: 'WINTER03' },
    4: { name: '包邮特权', code: 'WINTER04' },
    5: { name: '热红酒香氛小样', code: 'WINTER05' },
    6: { name: '早鸟 88 折', code: 'WINTER06' },
    7: { name: '帆布袋兑换券', code: 'WINTER07' },
    8: { name: '积分翻倍卡', code: 'WINTER08' },
    9: { name: '隐藏款挂件', code: 'WINTER09' },
    10: { name: '咖啡试饮券', code: 'WINTER10' },
    11: { name: '限定贺卡套装', code: 'WINTER11' },
    12: { name: '今日惊喜：全场 8 折', code: 'WINTER12' },
  };
  const [opened, setOpened] = useState<number[]>([1, 2, 12]);
  const [claimed, setClaimed] = useState<number[]>([]);
  const [lastMsg, setLastMsg] = useState('点击任意礼盒门拆开今日惊喜，已拆的礼物在下方「我的礼物」里领取。');
  const [contact, setContact] = useState('');
  const [formMsg, setFormMsg] = useState('');

  const scrollToId = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const openDoor = (day: number) => {
    if (!opened.includes(day)) setOpened((o) => [...o, day]);
    setLastMsg(
      `第 ${day} 扇门：${gifts[day].name}，兑换码 ${gifts[day].code}。到「我的礼物」点领取并复制兑换码。`
    );
  };

  const copyCode = async (day: number) => {
    const code = gifts[day].code;
    try {
      await navigator.clipboard.writeText(code);
      setLastMsg(`兑换码 ${code} 已复制，结账时粘贴即可（示例码）。`);
    } catch {
      setLastMsg(`复制失败，请手动记下兑换码：${code}（示例码）。`);
    }
  };

  const submitReminder = () => {
    if (!contact.trim()) {
      setFormMsg('请填写邮箱或微信（示例表单，不会真的发送），我们才好提醒你拆下一扇门。');
      return;
    }
    setFormMsg(
      `已订阅开门提醒（示例）：下一扇门开启时通知「${contact.trim()}」。你已拆开 ${opened.length}/12 扇门。`
    );
  };

  const resetDemo = () => {
    setOpened([]);
    setClaimed([]);
    setLastMsg('演示已重置，12 扇门全部关上了，从第 1 扇开始拆吧。');
    setFormMsg('');
    scrollToId('advent-calendar');
  };

  return (
    <div className="w-full h-full overflow-y-auto scroll-smooth bg-[#DCEEF8] text-slate-800">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#DCEEF8]/92 backdrop-blur border-b border-sky-200/70 px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          onClick={() => scrollToId('advent-hero')}
          className="flex items-center gap-1.5 font-serif font-bold text-[13px] text-slate-900"
        >
          <AppIcon name="celebration" className="text-rose-600" />
          Winter Doors
        </button>
        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/80 border border-sky-200 text-sky-900">
          示例活动站
        </span>
        <nav className="flex flex-wrap items-center gap-1 ml-auto">
          {[
            { id: 'advent-calendar', label: '拆礼盒' },
            { id: 'advent-prizes', label: '我的礼物' },
            { id: 'advent-rules', label: '活动规则' },
            { id: 'advent-contact', label: '联系' },
          ].map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => scrollToId(n.id)}
              className="px-2 py-1 rounded-full text-[11px] text-sky-900/75 hover:bg-white/80 transition-colors"
            >
              {n.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => scrollToId('advent-prizes')}
            className="px-2.5 py-1 rounded-full bg-sky-700 text-white text-[11px] font-semibold hover:bg-sky-600 transition-colors"
          >
            已解锁 {opened.length}/12
          </button>
        </nav>
      </div>

      {/* Hero */}
      <section id="advent-hero" className="scroll-mt-14 px-4 sm:px-6 pt-6 pb-5 text-center flex flex-col items-center gap-3">
        <span className="text-[10px] tracking-[0.25em] text-sky-800/80 font-semibold">ADVENT CALENDAR</span>
        <h3 className="font-serif font-bold text-xl sm:text-2xl text-slate-900 leading-snug">
          Door 12 is ready to open
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed max-w-md">
          十二扇冬日小门，门后是礼券、贴纸与隐藏款挂件。拆开、领取、复制兑换码，
          每天回来拆一扇，惊喜不断档。
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => scrollToId('advent-calendar')}
            className="px-4 py-2 rounded-full bg-sky-700 text-white text-xs font-bold hover:bg-sky-600 transition-colors"
          >
            去拆礼盒
          </button>
          <button
            type="button"
            onClick={() => scrollToId('advent-rules')}
            className="px-4 py-2 rounded-full border border-sky-400 text-xs font-semibold text-sky-900 hover:bg-white/70 transition-colors"
          >
            看活动规则
          </button>
        </div>
        <div className="w-full max-w-md">
          <div className="flex justify-between text-[10px] text-sky-900/70 mb-1">
            <span>拆门进度</span>
            <span>
              {opened.length}/12 · 已领取 {claimed.length} 份
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/80 border border-sky-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-600 to-rose-500 transition-all duration-500"
              style={{ width: `${(opened.length / 12) * 100}%` }}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full max-w-md">
          {[
            { num: '12 扇', label: '冬日小门' },
            { num: '12 份', label: '门后礼物' },
            { num: '8 折', label: '第 12 门大奖' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/75 border border-sky-200 py-2">
              <p className="text-sm font-extrabold text-slate-900">{s.num}</p>
              <p className="text-[10px] text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 拆礼盒 */}
      <section id="advent-calendar" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-sky-200/70">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h4 className="font-serif font-bold text-sm text-slate-900">拆礼盒日历</h4>
          <span className="text-[11px] text-sky-900 bg-white/80 px-2 py-0.5 rounded-full">
            已解锁 {opened.length}/12
          </span>
          <button
            type="button"
            onClick={resetDemo}
            className="ml-auto px-2.5 py-1 rounded-full border border-sky-400 text-[11px] font-semibold text-sky-900 hover:bg-white/80 transition-colors"
          >
            重置演示
          </button>
        </div>
        <div className={`grid gap-2 ${mobile ? 'grid-cols-3' : 'grid-cols-4'}`}>
          {Array.from({ length: 12 }).map((_, i) => {
            const day = i + 1;
            const isOpen = opened.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => openDoor(day)}
                aria-label={isOpen ? `第 ${day} 扇门已拆开：${gifts[day].name}` : `拆开第 ${day} 扇门`}
                className={`h-14 sm:h-16 rounded-xl font-bold text-sm transition-all flex flex-col items-center justify-center gap-0.5 border px-1 ${
                  isOpen
                    ? 'bg-white text-rose-700 border-rose-200 shadow-sm'
                    : day === 12
                      ? 'bg-amber-400 text-amber-950 border-amber-500 animate-pulse'
                      : 'bg-sky-700/85 text-white border-sky-800 hover:bg-sky-600'
                }`}
              >
                {isOpen ? (
                  <>
                    <span aria-hidden="true">🎁</span>
                    <span className="text-[9px] font-semibold leading-tight text-center">{gifts[day].name}</span>
                  </>
                ) : (
                  day
                )}
              </button>
            );
          })}
        </div>
        <div className="rounded-xl bg-white/90 border border-sky-200 px-3 py-2 text-xs text-slate-800 font-medium mt-3 leading-relaxed">
          {lastMsg}
        </div>
      </section>

      {/* 我的礼物 */}
      <section id="advent-prizes" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-sky-200/70">
        <h4 className="font-serif font-bold text-sm text-slate-900 mb-1">我的礼物</h4>
        <p className="text-[11px] text-slate-500 mb-3">拆开的礼物都在这里，领取后复制兑换码使用（示例码）。</p>
        {opened.length === 0 ? (
          <div className="rounded-xl bg-white/80 border border-sky-200 p-3.5 text-xs text-slate-600 flex flex-wrap items-center gap-2">
            <span>还没有拆开任何一扇门。</span>
            <button
              type="button"
              onClick={() => scrollToId('advent-calendar')}
              className="px-3 py-1.5 rounded-full bg-sky-700 text-white text-[11px] font-bold hover:bg-sky-600 transition-colors"
            >
              去拆第一扇
            </button>
          </div>
        ) : (
          <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {[...opened]
              .sort((a, b) => a - b)
              .map((day) => {
                const isClaimed = claimed.includes(day);
                return (
                  <div
                    key={day}
                    className={`rounded-xl border p-3 flex flex-col gap-1.5 ${
                      isClaimed ? 'bg-white/60 border-sky-200' : 'bg-white border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900">
                        第 {day} 门 · {gifts[day].name}
                      </span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-full shrink-0 ${
                          isClaimed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isClaimed ? '已领取' : '待领取'}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-sky-900">兑换码 {gifts[day].code}</span>
                    <div className="flex gap-2 mt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setClaimed((c) => (c.includes(day) ? c.filter((d) => d !== day) : [...c, day]));
                          setLastMsg(
                            isClaimed
                              ? `已取消领取「${gifts[day].name}」，兑换码 ${gifts[day].code} 仍可使用。`
                              : `已领取「${gifts[day].name}」，复制兑换码 ${gifts[day].code} 到结账页使用。`
                          );
                        }}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                          isClaimed
                            ? 'bg-sky-100 text-sky-900 hover:bg-sky-200'
                            : 'bg-rose-600 text-white hover:bg-rose-500'
                        }`}
                      >
                        {isClaimed ? '取消领取' : '领取礼物'}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyCode(day)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-sky-300 text-sky-900 text-[11px] font-semibold hover:bg-white transition-colors inline-flex items-center justify-center gap-1"
                      >
                        <AppIcon name="content_copy" className="text-[13px]" />
                        复制兑换码
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      {/* 规则 + 提醒订阅 */}
      <section id="advent-rules" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-sky-200/70">
        <h4 className="font-serif font-bold text-sm text-slate-900 mb-3">活动规则</h4>
        <div className={`grid gap-2 mb-3 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            { title: '每天拆一扇', desc: '活动期内每天解锁一扇门，错过的门可以补拆。', action: '去拆礼盒', target: 'advent-calendar' },
            { title: '兑换码结账用', desc: '领取礼物后复制兑换码，结账时粘贴即可抵扣。', action: '看我的礼物', target: 'advent-prizes' },
            { title: '第 12 门大奖', desc: '最后一扇门是全场 8 折码，记得回来拆。', action: '订阅开门提醒', target: 'advent-reminder' },
          ].map((r) => (
            <div key={r.title} className="rounded-xl bg-white/80 border border-sky-200 p-3 flex flex-col gap-1.5">
              <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <AppIcon name="calendar_month" className="text-sky-700" />
                {r.title}
              </span>
              <p className="text-[11px] text-slate-500 leading-relaxed flex-1">{r.desc}</p>
              <button
                type="button"
                onClick={() => scrollToId(r.target)}
                className="px-2.5 py-1.5 rounded-lg bg-sky-100 text-sky-900 text-[11px] font-semibold hover:bg-sky-700 hover:text-white transition-colors"
              >
                {r.action}
              </button>
            </div>
          ))}
        </div>
        <div id="advent-reminder" className="scroll-mt-14 rounded-xl bg-white/85 border border-sky-200 p-3.5 flex flex-col gap-2.5 text-xs">
          <span className="font-bold text-slate-900">开门提醒</span>
          <div className="flex flex-wrap gap-2">
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="邮箱 / 微信（示例表单）"
              className="flex-1 min-w-[180px] rounded-lg bg-[#F4FAFE] border border-sky-200 px-3 py-2 text-xs placeholder:text-slate-400 outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={submitReminder}
              className="px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-bold hover:bg-sky-600 transition-colors"
            >
              订阅提醒
            </button>
          </div>
          {formMsg && (
            <p className="text-[11px] leading-relaxed text-sky-950 bg-sky-100/70 border border-sky-200 rounded-lg px-2.5 py-2">
              {formMsg}
            </p>
          )}
        </div>
      </section>

      {/* 页脚 / 联系 */}
      <footer id="advent-contact" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-sky-200/70 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif font-bold text-[13px] text-slate-900 flex items-center gap-1.5">
            <AppIcon name="celebration" className="text-rose-600" />
            Winter Doors
          </span>
          <button
            type="button"
            onClick={() => scrollToId('advent-hero')}
            className="ml-auto px-2.5 py-1 rounded-full border border-sky-400 text-[11px] text-sky-900 hover:bg-white/80"
          >
            回到顶部
          </button>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          联系（示例）：hello@example.com · 微信 WinterDoorsDemo · 示例市雪松路 12 号
        </p>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          本页为模板示例活动站，礼物、兑换码与联系方式均为示例，换成你的真实活动即可上线。
        </p>
      </footer>
    </div>
  );
}


/* ---------------- 11. B2B 客户交易室与询价计算器 ---------------- */
export function QuoteCalcDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
  const mobile = deviceMode === 'mobile';
  const [kva, setKva] = useState(500);
  const [qty, setQty] = useState(2);
  const [install, setInstall] = useState(true);
  const [rush, setRush] = useState(false);
  const [addons, setAddons] = useState<{ id: string; name: string; unit: number; qty: number }[]>([
    { id: 'monitor', name: '远程监控模块', unit: 6800, qty: 1 },
  ]);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [contact, setContact] = useState('');
  const [msg, setMsg] = useState('');

  const presetAddons = [
    { id: 'monitor', name: '远程监控模块', unit: 6800 },
    { id: 'maintenance', name: '首年维保服务', unit: 12000 },
    { id: 'spares', name: '常用备件包', unit: 4500 },
    { id: 'warranty', name: '延保两年', unit: 9800 },
    { id: 'training', name: '操作培训（2 天）', unit: 6000 },
  ];

  const unitPrice = 12000 + kva * 28;
  const equipmentTotal = unitPrice * qty;
  const installTotal = install ? 8500 * qty : 0;
  const addonsTotal = addons.reduce((s, a) => s + a.unit * a.qty, 0);
  const subtotal = equipmentTotal + installTotal + addonsTotal;
  const rushFee = rush ? Math.round(subtotal * 0.05) : 0;
  const discount = qty >= 4 ? Math.round((subtotal + rushFee) * 0.05) : 0;
  const total = subtotal + rushFee - discount;

  const scrollToId = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const quoteText = () =>
    [
      'Bramwell 设备报价单（示例）',
      `生成日期：${new Date().toLocaleDateString('zh-CN')}`,
      '',
      `主机：${kva} kVA 机组 × ${qty} 台，单价 ¥${unitPrice.toLocaleString()}，小计 ¥${equipmentTotal.toLocaleString()}`,
      install
        ? `现场吊装与调试：¥8,500 × ${qty} 台，小计 ¥${installTotal.toLocaleString()}`
        : '现场吊装与调试：未包含',
      ...(addons.length > 0
        ? addons.map(
            (a) => `附加项：${a.name} × ${a.qty}，单价 ¥${a.unit.toLocaleString()}，小计 ¥${(a.unit * a.qty).toLocaleString()}`
          )
        : ['附加项：无']),
      rush ? `加急交付（+5%）：¥${rushFee.toLocaleString()}` : '交付周期：标准',
      discount > 0 ? `批量优惠（4 台起 95 折）：-¥${discount.toLocaleString()}` : '批量优惠：未达到 4 台',
      '',
      `估算总价：¥${total.toLocaleString()}`,
      '',
      '说明：本报价单由示例站点实时生成，价格为示例价，正式报价以合同为准。',
      '联系（示例）：sales@example.com · 微信 BramwellDemo',
    ].join('\n');

  const downloadQuote = () => {
    const blob = new Blob([quoteText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bramwell-报价单-示例.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMsg(`报价单已生成并下载（文本文件），估算总价 ¥${total.toLocaleString()}，可直接转发或打印。`);
  };

  const copyQuote = async () => {
    try {
      await navigator.clipboard.writeText(quoteText());
      setMsg('报价摘要已复制，粘贴到微信或邮件即可发送（示例价）。');
    } catch {
      setMsg('复制失败，请改用「下载报价单」保存文本文件。');
    }
  };

  const addPreset = (p: (typeof presetAddons)[number]) => {
    setAddons((list) =>
      list.some((a) => a.id === p.id)
        ? list.map((a) => (a.id === p.id ? { ...a, qty: Math.min(20, a.qty + 1) } : a))
        : [...list, { ...p, qty: 1 }]
    );
    setMsg('');
  };

  const addCustom = () => {
    const price = Number(customPrice);
    if (!customName.trim() || !Number.isFinite(price) || price <= 0) {
      setMsg('自定义项需要填写名称和大于 0 的单价。');
      scrollToId('quote-detail');
      return;
    }
    setAddons((list) => [
      ...list,
      { id: `custom-${Date.now()}`, name: customName.trim(), unit: Math.round(price), qty: 1 },
    ]);
    setCustomName('');
    setCustomPrice('');
    setMsg('');
  };

  const submitInquiry = () => {
    if (!contact.trim()) {
      setMsg('请填写公司名或联系方式（示例表单，不会真的发送），销售才能回正式报价。');
      return;
    }
    setMsg(
      `询价已提交（示例）：${kva} kVA × ${qty} 台${addons.length ? ` + ${addons.length} 项附加服务` : ''}，估算 ¥${total.toLocaleString()}。我们会按「${contact.trim()}」回复正式报价与交期。`
    );
  };

  return (
    <div className="w-full h-full overflow-y-auto scroll-smooth bg-[#F2F4F8] text-slate-800">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-20 bg-[#F2F4F8]/92 backdrop-blur border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button type="button" onClick={() => scrollToId('quote-hero')} className="font-bold text-[13px] text-slate-900">
          Bramwell
        </button>
        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white border border-slate-300 text-slate-500">
          示例站点
        </span>
        <nav className="flex flex-wrap items-center gap-1 ml-auto">
          {[
            { id: 'quote-calc', label: '报价计算' },
            { id: 'quote-detail', label: '附加项' },
            { id: 'quote-process', label: '交付流程' },
            { id: 'quote-contact', label: '联系' },
          ].map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => scrollToId(n.id)}
              className="px-2 py-1 rounded-full text-[11px] text-slate-600 hover:bg-white transition-colors"
            >
              {n.label}
            </button>
          ))}
          <button
            type="button"
            onClick={downloadQuote}
            className="px-2.5 py-1 rounded-full text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            <AppIcon name="download" className="text-[13px]" />
            下载报价单
          </button>
        </nav>
      </div>

      {/* Hero */}
      <section id="quote-hero" className="scroll-mt-14 px-4 sm:px-6 pt-6 pb-5 text-center flex flex-col items-center gap-3">
        <span className="text-[10px] tracking-[0.25em] font-semibold" style={{ color: accent }}>
          BRAMWELL POWER SYSTEMS
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
          实时设备报价，自己先算一遍
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed max-w-md">
          拖动功率与数量，增删维保、备件等附加项，总价实时更新。
          算好一键下载报价单文本，转发给采购或打印留档都行。
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => scrollToId('quote-calc')}
            className="px-4 py-2 rounded-full text-white text-xs font-bold transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            开始算价
          </button>
          <button
            type="button"
            onClick={downloadQuote}
            className="px-4 py-2 rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-slate-400 transition-colors inline-flex items-center gap-1"
          >
            <AppIcon name="download" className="text-[14px]" />
            下载当前报价单
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full max-w-md mt-1">
          {[
            { num: '100–1000', label: 'kVA 功率范围' },
            { num: '4 台起', label: '享 95 折' },
            { num: '实时', label: '总价更新' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white border border-slate-200 py-2">
              <p className="text-sm font-extrabold text-slate-900">{s.num}</p>
              <p className="text-[10px] text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 报价计算 */}
      <section id="quote-calc" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-slate-200">
        <h4 className="font-bold text-sm text-slate-900 mb-1">Bramwell 实时设备报价计算器</h4>
        <p className="text-[11px] text-slate-500 mb-3">调整配置，右侧明细与总价同步变化（示例价）。</p>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-3.5">
            <label className="text-xs text-slate-700 flex flex-col gap-1.5">
              <span className="font-semibold">机组功率：{kva} kVA</span>
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={kva}
                onChange={(e) => {
                  setKva(Number(e.target.value));
                  setMsg('');
                }}
              />
              <span className="flex justify-between text-[10px] text-slate-400">
                <span>100 kVA</span>
                <span>1000 kVA</span>
              </span>
            </label>
            <label className="text-xs text-slate-700 flex flex-col gap-1.5">
              <span className="font-semibold">
                采购数量：{qty} 台{qty >= 4 ? '（已享 95 折）' : '（4 台起 95 折）'}
              </span>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={qty}
                onChange={(e) => {
                  setQty(Number(e.target.value));
                  setMsg('');
                }}
              />
              <span className="flex justify-between text-[10px] text-slate-400">
                <span>1 台</span>
                <span>8 台</span>
              </span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={install}
                onChange={(e) => {
                  setInstall(e.target.checked);
                  setMsg('');
                }}
                className="rounded"
              />
              <span>含现场吊装与调试服务（¥8,500 / 台）</span>
            </label>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-700">交付周期</span>
              {[
                { label: '标准交付', value: false },
                { label: '加急 +5%', value: true },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => {
                    setRush(o.value);
                    setMsg('');
                  }}
                  className={`px-2.5 py-1.5 rounded-full font-semibold transition-colors ${
                    rush === o.value ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  style={rush === o.value ? { backgroundColor: accent } : undefined}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-2">
            {[
              { label: `主机单价（${kva} kVA）`, value: `¥${unitPrice.toLocaleString()}` },
              { label: `主机小计 × ${qty} 台`, value: `¥${equipmentTotal.toLocaleString()}` },
              { label: '安装调试', value: `¥${installTotal.toLocaleString()}` },
              { label: `附加项（${addons.length} 项）`, value: `¥${addonsTotal.toLocaleString()}` },
              ...(rush ? [{ label: '加急交付 +5%', value: `¥${rushFee.toLocaleString()}` }] : []),
              ...(discount > 0
                ? [{ label: '批量优惠 95 折', value: `-¥${discount.toLocaleString()}` }]
                : []),
            ].map((row) => (
              <div key={row.label} className="text-[11px] text-slate-500 flex justify-between gap-2">
                <span>{row.label}</span>
                <span className="font-mono text-slate-800">{row.value}</span>
              </div>
            ))}
            <div className="border-t border-slate-100 pt-2.5 mt-auto flex items-baseline justify-between">
              <span className="text-xs font-bold text-slate-800">估算总价</span>
              <span className="font-mono text-lg font-extrabold" style={{ color: accent }}>
                ¥{total.toLocaleString()}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={downloadQuote}
                className="flex-1 py-2 rounded-lg text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent }}
              >
                <AppIcon name="download" className="text-[14px]" />
                下载报价单（文本）
              </button>
              <button
                type="button"
                onClick={copyQuote}
                className="flex-1 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1"
              >
                <AppIcon name="content_copy" className="text-[14px]" />
                复制报价摘要
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 附加项增删 */}
      <section id="quote-detail" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-slate-200">
        <h4 className="font-bold text-sm text-slate-900 mb-1">附加项明细</h4>
        <p className="text-[11px] text-slate-500 mb-3">点预设项加入报价，可改数量、删除，也能加自定义项。</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {presetAddons.map((p) => {
            const inQuote = addons.some((a) => a.id === p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => addPreset(p)}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
                  inQuote
                    ? 'bg-blue-50 border-blue-300 text-blue-900'
                    : 'bg-white border-slate-300 text-slate-600 hover:border-slate-400'
                }`}
              >
                {inQuote ? '再加一份 · ' : '+ '}
                {p.name} ¥{p.unit.toLocaleString()}
              </button>
            );
          })}
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-2.5 text-xs">
          {addons.length === 0 ? (
            <p className="text-[11px] text-slate-500">暂无附加项，点上方预设项或在下方添加自定义项。</p>
          ) : (
            addons.map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <span className="font-semibold text-slate-800 flex-1 min-w-0 truncate">{a.name}</span>
                <span className="font-mono text-slate-500">¥{a.unit.toLocaleString()}</span>
                <button
                  type="button"
                  aria-label={`减少 ${a.name} 数量`}
                  onClick={() => {
                    setAddons((list) =>
                      a.qty <= 1
                        ? list.filter((x) => x.id !== a.id)
                        : list.map((x) => (x.id === a.id ? { ...x, qty: x.qty - 1 } : x))
                    );
                    setMsg('');
                  }}
                  className="w-6 h-6 rounded-full border border-slate-300 text-slate-600 hover:bg-slate-50"
                >
                  −
                </button>
                <span className="font-mono font-bold w-5 text-center">{a.qty}</span>
                <button
                  type="button"
                  aria-label={`增加 ${a.name} 数量`}
                  onClick={() => {
                    setAddons((list) =>
                      list.map((x) => (x.id === a.id ? { ...x, qty: Math.min(20, x.qty + 1) } : x))
                    );
                    setMsg('');
                  }}
                  className="w-6 h-6 rounded-full border border-slate-300 text-slate-600 hover:bg-slate-50"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddons((list) => list.filter((x) => x.id !== a.id));
                    setMsg('');
                  }}
                  className="text-[11px] text-rose-700 hover:underline"
                >
                  删除
                </button>
                <span className="font-mono font-bold w-20 text-right">
                  ¥{(a.unit * a.qty).toLocaleString()}
                </span>
              </div>
            ))
          )}
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="自定义项名称，如：防雨罩"
              className="flex-1 min-w-[150px] rounded-lg bg-[#F8FAFC] border border-slate-300 px-3 py-2 text-xs placeholder:text-slate-400 outline-none focus:border-slate-500"
            />
            <input
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value.replace(/[^0-9]/g, ''))}
              inputMode="numeric"
              placeholder="单价（元）"
              className="w-28 rounded-lg bg-[#F8FAFC] border border-slate-300 px-3 py-2 text-xs placeholder:text-slate-400 outline-none focus:border-slate-500"
            />
            <button
              type="button"
              onClick={addCustom}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-700 transition-colors"
            >
              添加自定义项
            </button>
          </div>
          <div className="flex items-baseline justify-between border-t border-slate-100 pt-2.5">
            <span className="text-slate-500">附加项小计</span>
            <span className="font-mono font-extrabold text-slate-900">¥{addonsTotal.toLocaleString()}</span>
          </div>
        </div>
      </section>

      {/* 交付流程 */}
      <section id="quote-process" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-slate-200">
        <h4 className="font-bold text-sm text-slate-900 mb-3">从算价到交付</h4>
        <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            { step: '1 · 在线算价', desc: '选功率、数量与附加项，下载报价单内部流转。', action: '回到计算器', target: 'quote-calc' },
            { step: '2 · 销售确认', desc: '提交询价后核对现场条件，给出正式报价与交期。', action: '提交询价', target: 'quote-inquiry' },
            { step: '3 · 吊装调试', desc: '含安装时工程师到场吊装、接线与带载调试。', action: '看附加服务', target: 'quote-detail' },
          ].map((s) => (
            <div key={s.step} className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-1.5">
              <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <span style={{ color: accent }}><AppIcon name="calculate" /></span>
                {s.step}
              </span>
              <p className="text-[11px] text-slate-500 leading-relaxed flex-1">{s.desc}</p>
              <button
                type="button"
                onClick={() => scrollToId(s.target)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold hover:bg-slate-900 hover:text-white transition-colors"
              >
                {s.action}
              </button>
            </div>
          ))}
        </div>
        <div id="quote-inquiry" className="scroll-mt-14 rounded-xl bg-white border border-slate-200 p-3.5 mt-3 flex flex-col gap-2.5 text-xs">
          <span className="font-bold text-slate-900">
            提交询价（当前估算 ¥{total.toLocaleString()}）
          </span>
          <div className="flex flex-wrap gap-2">
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="公司名 / 微信 / 邮箱（示例表单）"
              className="flex-1 min-w-[190px] rounded-lg bg-[#F8FAFC] border border-slate-300 px-3 py-2 text-xs placeholder:text-slate-400 outline-none focus:border-slate-500"
            />
            <button
              type="button"
              onClick={submitInquiry}
              className="px-4 py-2 rounded-lg text-white text-xs font-bold transition-opacity hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              提交询价
            </button>
          </div>
          {msg && (
            <p className="text-[11px] leading-relaxed text-slate-700 bg-[#F2F4F8] border border-slate-200 rounded-lg px-2.5 py-2">
              {msg}
            </p>
          )}
        </div>
      </section>

      {/* 页脚 / 联系 */}
      <footer id="quote-contact" className="scroll-mt-14 px-4 sm:px-6 py-5 border-t border-slate-200 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[13px] text-slate-900">Bramwell</span>
          <button
            type="button"
            onClick={() => scrollToId('quote-hero')}
            className="ml-auto px-2.5 py-1 rounded-full border border-slate-300 bg-white text-[11px] text-slate-600 hover:border-slate-400"
          >
            回到顶部
          </button>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          联系（示例）：sales@example.com · 微信 BramwellDemo · 示例市工业路 88 号 · 工作日 9:00–18:00
        </p>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          本页为模板示例站点，设备价格为示例价，正式报价以合同为准；换成你的真实价目即可接询价。
        </p>
      </footer>
    </div>
  );
}
