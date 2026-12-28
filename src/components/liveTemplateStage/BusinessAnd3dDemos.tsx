import React, { useEffect, useState } from 'react';
import { AppIcon } from '../AppIcon';


/* ---------------- 7. 3D 饮品酒单（对应 prototype image_e3da0d48.png）---------------- */
export function DrinkMenuDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
            <AppIcon name="local_bar" className="text-[24px]" />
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
export function QuoteCalcDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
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
