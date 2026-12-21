import React, { useEffect, useState } from 'react';


/* ---------------- 1. 儿童专属游戏桌面 OS ---------------- */
export function KidsDesktopDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function EnglishReaderDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function ErrorNotebookDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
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
export function KidsQuizDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function StudyPlannerDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
export function ScienceLabDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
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
