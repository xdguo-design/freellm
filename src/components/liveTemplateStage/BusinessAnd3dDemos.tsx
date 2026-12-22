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
export function ClothingRackDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
