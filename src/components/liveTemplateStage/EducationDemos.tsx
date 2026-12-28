import React, { useEffect, useState } from 'react';
import { AppIcon } from '../AppIcon';


/* ---------------- 1. 儿童专属游戏桌面 OS ---------------- */
export function KidsDesktopDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [stars, setStars] = useState(12);
  const [toast, setToast] = useState('轻点图标玩一玩，无广告更安心');
  const [tasks, setTasks] = useState([
    { id: 't1', label: '完成 1 次森林动物拼图', reward: 2, done: true },
    { id: 't2', label: '听完《小猫头鹰找星星》', reward: 2, done: false },
    { id: 't3', label: '开心数学跳跳乐 5 题', reward: 3, done: false },
    { id: 't4', label: '画一幅彩虹蜡笔画', reward: 2, done: false },
  ]);
  const [guards, setGuards] = useState({ eye: true, noAds: true, remind: false });
  const [limit, setLimit] = useState(30);
  const apps = [
    { id: 'puzzle', label: '拼图游戏', icon: 'extension', bg: 'bg-sky-500', note: '已打开森林动物 6 块拼图，完成 +2 颗星' },
    { id: 'draw', label: '小小画板', icon: 'palette', bg: 'bg-emerald-500', note: '已打开彩虹蜡笔白板，自由涂鸦中' },
    { id: 'piano', label: '音乐钢琴', icon: 'piano', bg: 'bg-amber-500', note: '叮咚！弹响了 C-E-G 小和弦' },
    { id: 'stars', label: '星星奖励', icon: 'star', bg: 'bg-yellow-400', note: '哇！又获得 1 颗自律小星星' },
    { id: 'story', label: '睡前故事', icon: 'auto_stories', bg: 'bg-indigo-500', note: '正在朗读《小猫头鹰找星星》' },
    { id: 'math', label: '开心数学', icon: 'calculate', bg: 'bg-rose-500', note: '数字青蛙跳跳乐准备开始' },
  ];
  const rewards = [
    { id: 'r1', label: '多听 1 个睡前故事', cost: 5 },
    { id: 'r2', label: '周末公园野餐券', cost: 20 },
    { id: 'r3', label: '新蜡笔套装', cost: 30 },
  ];
  const doneCount = tasks.filter((t) => t.done).length;
  const mobile = deviceMode === 'mobile';
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="w-full h-full bg-[#FFF7E8] text-slate-800 select-none overflow-y-auto">
      {/* 粘性导航 */}
      <header className="sticky top-0 z-10 bg-[#FFF7E8]/95 backdrop-blur border-b border-amber-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go('kids-hero')} className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-sm">
            <AppIcon name="wb_sunny" className="text-[16px]" />
          </span>
          <span className="font-bold text-sm text-amber-950">宝宝专属游戏桌面</span>
        </button>
        {!mobile && (
          <nav className="flex items-center gap-1 text-xs font-semibold text-amber-900">
            {([['kids-apps', '应用'], ['kids-tasks', '今日任务'], ['kids-guard', '家长守护'], ['kids-rewards', '星星兑换']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="px-2.5 py-1 rounded-full hover:bg-amber-100">{label}</button>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">示例数据</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200 text-xs font-semibold text-amber-700 shadow-sm">
            <AppIcon name="star" className="text-[14px] text-amber-500" />
            <span className="tabular-nums">{stars}</span>
          </span>
        </div>
      </header>

      {/* Hero */}
      <section id="kids-hero" className="px-4 sm:px-5 pt-5 pb-4">
        <div className={`grid gap-4 items-center ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={mobile ? '' : 'col-span-7'}>
            <p className="text-[11px] font-bold tracking-wide text-amber-600 mb-1">无广告 · 护眼锁 · 家长可控（示例站点）</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-amber-950 leading-snug">孩子自己的小桌面，<br />玩得开心，家长放心</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">拼图、画板、钢琴、故事和数学都在一个桌面里；完成今日任务攒星星，到点自动提醒休息。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => { setToast('今日任务开始啦，先选一个应用吧'); go('kids-apps'); }} className="px-4 py-2 rounded-full bg-amber-500 text-white text-xs font-bold shadow-sm hover:bg-amber-600 active:scale-95 transition-all">开始今日任务</button>
              <button type="button" onClick={() => go('kids-guard')} className="px-4 py-2 rounded-full bg-white border border-amber-300 text-amber-800 text-xs font-bold hover:border-amber-500 active:scale-95 transition-all">家长守护设置</button>
            </div>
            <div className="flex gap-4 mt-4 text-center">
              {[[`${stars}`, '我的星星'], [`${doneCount}/${tasks.length}`, '今日任务'], [`${limit} 分钟`, '每日时长']].map(([v, l]) => (
                <div key={l}><p className="font-extrabold text-amber-950 text-sm tabular-nums">{v}</p><p className="text-[10px] text-slate-500">{l}</p></div>
              ))}
            </div>
          </div>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-3xl bg-gradient-to-br from-amber-200 via-orange-100 to-emerald-100 border border-amber-200 p-5 flex flex-col items-center justify-center gap-2 text-center`}>
            <span className="w-16 h-16 rounded-full bg-white/90 shadow flex items-center justify-center text-amber-500">
              <AppIcon name="wb_sunny" className="text-[36px]" />
            </span>
            <p className="text-xs font-bold text-amber-950">护眼锁 {guards.eye ? '已开启 · 18:40 休息提醒' : '已关闭'}</p>
            <p className="text-[11px] text-amber-800/80">{toast}</p>
          </div>
        </div>
      </section>

      {/* 区块1 应用桌面 */}
      <section id="kids-apps" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-amber-950 mb-1">应用桌面</h4>
        <p className="text-[11px] text-slate-500 mb-3">轻点任意图标打开，拼图、钢琴和星星奖励会增加星星。</p>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {apps.map((app) => (
            <button key={app.id} type="button" onClick={() => { setToast(app.note); if (['stars', 'puzzle', 'piano'].includes(app.id)) setStars((s) => s + 1); }} className="group rounded-2xl bg-white p-3 sm:p-4 border border-amber-100 shadow-sm hover:-translate-y-1 active:scale-95 transition-all flex flex-col items-center gap-2">
              <span className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${app.bg} text-white flex items-center justify-center shadow-inner group-hover:rotate-3 transition-transform`}>
                <AppIcon name={app.icon} className="text-[24px]" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-700">{app.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-white/90 border border-amber-200/80 px-3 py-2 flex items-center justify-between gap-2 text-xs text-amber-900 shadow-sm">
          <span className="truncate">{toast}</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 whitespace-nowrap shrink-0">护眼锁 18:40</span>
        </div>
      </section>

      {/* 区块2 今日任务 */}
      <section id="kids-tasks" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-bold text-sm text-amber-950">今日任务</h4>
          <span className="text-[11px] font-semibold text-amber-700">{doneCount}/{tasks.length} 已完成</span>
        </div>
        <div className="h-2 rounded-full bg-amber-100 overflow-hidden mb-3">
          <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
        </div>
        <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {tasks.map((t) => (
            <button key={t.id} type="button" onClick={() => {
              setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
              setStars((s) => Math.max(0, s + (t.done ? -t.reward : t.reward)));
              setToast(t.done ? `已取消「${t.label}」，退回 ${t.reward} 颗星` : `太棒了！「${t.label}」完成，+${t.reward} 颗星`);
            }} className={`text-left rounded-2xl border p-3 flex items-center gap-3 transition-all active:scale-[0.98] ${t.done ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-amber-100 shadow-sm hover:border-amber-300'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${t.done ? 'bg-emerald-500 text-white' : 'bg-amber-50 text-amber-400 border border-amber-200'}`}>
                <AppIcon name={t.done ? 'check_circle' : 'radio_button_unchecked'} className="text-[15px]" />
              </span>
              <span className={`flex-1 text-xs sm:text-sm font-semibold ${t.done ? 'text-emerald-900 line-through' : 'text-slate-700'}`}>{t.label}</span>
              <span className="text-[11px] font-bold text-amber-600 whitespace-nowrap">+{t.reward} 星</span>
            </button>
          ))}
        </div>
      </section>

      {/* 区块3 家长守护 */}
      <section id="kids-guard" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-amber-950 mb-3">家长守护</h4>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-2xl bg-white border border-amber-100 shadow-sm p-3 flex flex-col gap-2.5">
            {([['eye', '护眼锁', '到点提醒休息、降低亮度'], ['noAds', '无广告模式', '桌面内不出现任何广告'], ['remind', '时长提醒', '快到上限时提前 5 分钟提醒']] as const).map(([key, label, desc]) => (
              <div key={key} className="flex items-center justify-between gap-2">
                <div><p className="text-xs font-bold text-slate-700">{label}</p><p className="text-[10px] text-slate-500">{desc}</p></div>
                <button type="button" aria-label={label} onClick={() => { setGuards((g) => ({ ...g, [key]: !g[key] })); setToast(`${label}已${guards[key] ? '关闭' : '开启'}`); }} className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${guards[key] ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                  <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${guards[key] ? 'translate-x-5' : ''}`} />
                </button>
              </div>
            ))}
          </div>
          <div className="rounded-2xl bg-white border border-amber-100 shadow-sm p-3">
            <p className="text-xs font-bold text-slate-700 mb-1">每日使用时长上限</p>
            <p className="text-[10px] text-slate-500 mb-2.5">当前 {limit} 分钟，选一个更合适的。</p>
            <div className="flex flex-wrap gap-1.5">
              {[15, 30, 45, 60].map((m) => (
                <button key={m} type="button" onClick={() => { setLimit(m); setToast(`每日时长上限已设为 ${m} 分钟`); }} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 ${limit === m ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800 border border-amber-200 hover:border-amber-400'}`}>{m} 分钟</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 区块4 星星兑换 */}
      <section id="kids-rewards" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-amber-950 mb-1">星星兑换</h4>
        <p className="text-[11px] text-slate-500 mb-3">现在有 {stars} 颗星，攒够就能兑换下面的奖励。</p>
        <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {rewards.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white border border-amber-100 shadow-sm p-3 flex flex-col gap-2">
              <span className="w-9 h-9 rounded-xl bg-yellow-100 text-amber-500 flex items-center justify-center"><AppIcon name="star" className="text-[20px]" /></span>
              <p className="text-xs font-bold text-slate-700 flex-1">{r.label}</p>
              <button type="button" onClick={() => {
                if (stars >= r.cost) { setStars((s) => s - r.cost); setToast(`兑换成功：${r.label}，扣 ${r.cost} 颗星`); }
                else setToast(`还差 ${r.cost - stars} 颗星，先去完成今日任务吧`);
              }} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 ${stars >= r.cost ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                {stars >= r.cost ? `${r.cost} 星兑换` : `还差 ${r.cost - stars} 星`}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 页脚 */}
      <footer className="px-4 sm:px-5 py-5 mt-2 border-t border-amber-200/70 bg-white/60 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold text-xs text-amber-950">宝宝专属游戏桌面</span>
          <button type="button" onClick={() => go('kids-hero')} className="text-[11px] font-semibold text-amber-700 hover:underline">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">本页面为模板演示（示例数据）：星星、任务与守护设置均为示例，不会保存到真实设备。正式使用时可替换为自家孩子的应用与奖励。</p>
      </footer>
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
            <AppIcon name="menu_book" className="text-[34px]" />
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
                <AppIcon name="volume_up" className="text-[15px]" />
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
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [plan, setPlan] = useState([
    { id: 'p1', day: '周一', label: '重做数学 SAS 错题 + 2 道变式', done: true },
    { id: 'p2', day: '周三', label: '物理单位换算专项 10 题', done: false },
    { id: 'p3', day: '周五', label: '英语过去时否定句小测', done: false },
    { id: 'p4', day: '周日', label: '本周错题全部复盘一遍', done: false },
  ]);
  const [sheet, setSheet] = useState<string | null>(null);
  const [notice, setNotice] = useState('点「开始今日重练」从未掌握的错题开始');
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
  const quizzes = [
    { from: '来自数学错题 · SAS', q: '两边和其中一边的对角对应相等，能判定全等吗？', opts: ['能，这是 SAS', '不能，角必须是夹角', '能，这是 SSS'], ans: 1, why: 'SAS 的 A 是两边的夹角，对角相等不能判定全等。' },
    { from: '来自英语错题 · 过去时', q: "She didn't ___ to school yesterday.", opts: ['went', 'go', 'goes'], ans: 1, why: "didn't 后接动词原形 go。" },
    { from: '来自物理错题 · 单位换算', q: '电流 500mA、电阻 10Ω，电压是多少？', opts: ['5000V', '5V', '0.05V'], ans: 1, why: '500mA = 0.5A，U = 0.5 × 10 = 5V。' },
  ];
  const filtered = subject === 'all' ? items : items.filter((i) => i.subject === subject);
  const unmastered = items.filter((i) => !masteredIds.includes(i.id));
  const rate = Math.round((masteredIds.length / items.length) * 100);
  const quiz = quizzes[quizIdx];
  const mobile = deviceMode === 'mobile';
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const makeSheet = () => {
    const list = unmastered.length ? unmastered : items;
    const text = ['错题重练卷（示例）', '', ...list.map((i, n) => `${n + 1}. [${i.subject}] ${i.title}
   思路：${i.hint}`)].join(String.fromCharCode(10));
    setSheet(text);
    setNotice(`已生成重练卷：共 ${list.length} 题${unmastered.length ? '（未掌握）' : '（已全部掌握，含全部题目）'}，可下载保存`);
  };
  const downloadSheet = () => {
    if (!sheet) return;
    const url = URL.createObjectURL(new Blob([sheet], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = '错题重练卷.txt';
    a.click();
    URL.revokeObjectURL(url);
    setNotice('重练卷已下载为文本文件');
  };

  return (
    <div className="w-full h-full bg-[#F4F6FA] overflow-y-auto">
      {/* 粘性导航 */}
      <header className="sticky top-0 z-10 bg-[#F4F6FA]/95 backdrop-blur border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go('err-hero')} className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-lg text-white flex items-center justify-center" style={{ backgroundColor: accent }}>
            <AppIcon name="menu_book" className="text-[16px]" />
          </span>
          <span className="font-bold text-sm text-slate-900">我的错题集</span>
        </button>
        {!mobile && (
          <nav className="flex items-center gap-1 text-xs font-semibold text-slate-600">
            {([['err-overview', '概览'], ['err-list', '错题列表'], ['err-quiz', '举一反三'], ['err-plan', '复习计划']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="px-2.5 py-1 rounded-full hover:bg-white">{label}</button>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">示例数据</span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 tabular-nums">{masteredIds.length}/{items.length} 已掌握</span>
        </div>
      </header>

      {/* Hero */}
      <section id="err-hero" className="px-4 sm:px-5 pt-5 pb-4">
        <div className={`grid gap-4 items-center ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={mobile ? '' : 'col-span-7'}>
            <p className="text-[11px] font-bold tracking-wide mb-1" style={{ color: accent }}>错因归类 · 举一反三 · 复习计划（示例站点）</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">把错题变成提分清单，<br />每一道都弄懂再放过</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">按学科和错因整理错题，看思路提示、做变式练习、排复习计划，掌握一道划掉一道。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => {
                const first = unmastered[0];
                if (first) { setSubject('all'); setOpenHint(first.id); setNotice(`先攻克：${first.title}`); }
                else setNotice('全部错题已掌握，去举一反三巩固一下吧');
                go('err-list');
              }} className="px-4 py-2 rounded-full text-white text-xs font-bold shadow-sm active:scale-95 transition-all" style={{ backgroundColor: accent }}>开始今日重练</button>
              <button type="button" onClick={() => go('err-plan')} className="px-4 py-2 rounded-full bg-white border border-slate-300 text-slate-700 text-xs font-bold active:scale-95 transition-all">查看复习计划</button>
            </div>
            <p className="text-[11px] text-slate-500 mt-3">{notice}</p>
          </div>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-2xl bg-white border border-slate-200 shadow-sm p-4`}>
            <div className="flex items-end justify-between mb-1">
              <span className="text-xs font-bold text-slate-700">掌握率</span>
              <span className="text-2xl font-extrabold tabular-nums" style={{ color: accent }}>{rate}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden mb-3">
              <div className="h-full rounded-full transition-all" style={{ width: `${rate}%`, backgroundColor: accent }} />
            </div>
            <div className="grid grid-cols-3 text-center">
              {[[`${items.length}`, '错题总数'], [`${masteredIds.length}`, '已掌握'], [`${unmastered.length}`, '待攻克']].map(([v, l]) => (
                <div key={l}><p className="font-extrabold text-slate-900 tabular-nums">{v}</p><p className="text-[10px] text-slate-500">{l}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 区块1 概览 / 错因分布 */}
      <section id="err-overview" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-slate-900 mb-1">错因概览</h4>
        <p className="text-[11px] text-slate-500 mb-3">点任意学科卡片，下面的错题列表会只看这一科。</p>
        <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {(['数学', '物理', '英语'] as const).map((s) => {
            const list = items.filter((i) => i.subject === s);
            const done = list.filter((i) => masteredIds.includes(i.id)).length;
            return (
              <button key={s} type="button" onClick={() => { setSubject(subject === s ? 'all' : s); go('err-list'); }} className={`text-left rounded-xl bg-white border p-3 transition-all active:scale-[0.98] ${subject === s ? 'border-blue-400 ring-1 ring-blue-200' : 'border-slate-200 hover:border-slate-300'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-800">{s}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">{list[0].reason}</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-2">{done}/{list.length} 已掌握{subject === s ? ' · 正在筛选，再点取消' : ''}</p>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(done / list.length) * 100}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 区块2 错题列表 */}
      <section id="err-list" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
          <h4 className="font-bold text-sm text-slate-900">错题列表</h4>
          <div className="flex gap-1">
            {(['all', '数学', '物理', '英语'] as const).map((s) => (
              <button key={s} type="button" onClick={() => setSubject(s)} className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${subject === s ? 'text-white' : 'bg-white text-slate-600 border border-slate-200'}`} style={subject === s ? { backgroundColor: accent } : undefined}>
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
              <div key={item.id} className={`rounded-xl bg-white border p-3 flex flex-col gap-2 transition-all ${done ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">{item.subject}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">{item.reason}</span>
                    </div>
                    <p className={`text-xs sm:text-sm font-semibold ${done ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>{item.title}</p>
                  </div>
                  <button type="button" onClick={() => {
                    setMasteredIds((prev) => (prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]));
                    setNotice(done ? `「${item.title}」已移回待攻克` : `「${item.title}」已标记掌握`);
                  }} className={`px-2 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap shrink-0 ${done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    {done ? '已掌握 ✓' : '标记掌握'}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setOpenHint(expanded ? null : item.id)} className="text-[11px] font-medium text-blue-600 hover:underline">
                    {expanded ? '收起思路提示' : '查看思路提示'}
                  </button>
                  <button type="button" onClick={() => { setQuizIdx(items.findIndex((i) => i.id === item.id)); setQuizPicked(null); go('err-quiz'); }} className="text-[11px] font-medium text-blue-600 hover:underline">
                    做一道举一反三 →
                  </button>
                </div>
                {expanded && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">思路：{item.hint}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 区块3 举一反三 */}
      <section id="err-quiz" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm text-slate-900">举一反三练习</h4>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">第 {quizIdx + 1}/{quizzes.length} 题 · 答对 {quizScore} 题</span>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col gap-3">
          <p className="text-[10px] font-bold text-blue-600">{quiz.from}</p>
          <p className="text-sm font-bold text-slate-900">{quiz.q}</p>
          <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {quiz.opts.map((opt, i) => {
              const isCorrect = quizPicked !== null && i === quiz.ans;
              const isWrong = quizPicked === i && i !== quiz.ans;
              return (
                <button key={opt} type="button" onClick={() => {
                  if (quizPicked !== null) return;
                  setQuizPicked(i);
                  if (i === quiz.ans) setQuizScore((s) => s + 1);
                }} className={`p-2.5 rounded-xl text-xs font-bold text-left transition-all active:scale-[0.98] ${isCorrect ? 'bg-emerald-600 text-white' : isWrong ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-400'}`}>
                  {String.fromCharCode(65 + i)}. {opt}{isCorrect ? ' ✓' : isWrong ? ' ✕' : ''}
                </button>
              );
            })}
          </div>
          {quizPicked !== null && (
            <p className={`text-[11px] rounded-lg px-2.5 py-1.5 border ${quizPicked === quiz.ans ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-amber-50 border-amber-100 text-amber-800'}`}>
              {quizPicked === quiz.ans ? '答对了！' : '再想想，正确答案已标绿。'}{quiz.why}
            </p>
          )}
          <div className="flex justify-end">
            <button type="button" onClick={() => { setQuizPicked(null); setQuizIdx((n) => (n + 1) % quizzes.length); }} className="px-3 py-1.5 rounded-lg text-white text-xs font-bold active:scale-95 transition-all" style={{ backgroundColor: accent }}>下一题 →</button>
          </div>
        </div>
      </section>

      {/* 区块4 复习计划 + 重练卷 */}
      <section id="err-plan" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-slate-900 mb-3">本周复习计划</h4>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="flex flex-col gap-2">
            {plan.map((p) => (
              <button key={p.id} type="button" onClick={() => {
                setPlan((prev) => prev.map((x) => (x.id === p.id ? { ...x, done: !x.done } : x)));
                setNotice(p.done ? `${p.day}计划已取消完成` : `${p.day}计划已完成：${p.label}`);
              }} className={`text-left rounded-xl border p-3 flex items-center gap-3 transition-all active:scale-[0.98] ${p.done ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${p.done ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-400 border border-slate-200'}`}>
                  <AppIcon name={p.done ? 'check_circle' : 'radio_button_unchecked'} className="text-[15px]" />
                </span>
                <span className="text-[11px] font-bold text-slate-500 shrink-0">{p.day}</span>
                <span className={`text-xs font-semibold ${p.done ? 'text-emerald-900 line-through' : 'text-slate-700'}`}>{p.label}</span>
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-2.5">
            <p className="text-xs font-bold text-slate-800">生成重练卷</p>
            <p className="text-[11px] text-slate-500 leading-relaxed">把{unmastered.length ? ` ${unmastered.length} 道未掌握错题` : '全部错题'}连同思路提示生成一份重练卷，可下载保存打印。</p>
            <div className="flex gap-2 flex-wrap">
              <button type="button" onClick={makeSheet} className="px-3 py-1.5 rounded-lg text-white text-xs font-bold active:scale-95 transition-all" style={{ backgroundColor: accent }}>生成重练卷</button>
              {sheet && (
                <button type="button" onClick={downloadSheet} className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold active:scale-95 transition-all">下载文本版</button>
              )}
            </div>
            {sheet && <pre className="text-[10px] leading-relaxed text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-2.5 whitespace-pre-wrap max-h-36 overflow-y-auto">{sheet}</pre>}
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="px-4 sm:px-5 py-5 mt-2 border-t border-slate-200 bg-white/70 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold text-xs text-slate-900">我的错题集</span>
          <button type="button" onClick={() => go('err-hero')} className="text-[11px] font-semibold text-blue-600 hover:underline">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">本页面为模板演示（示例数据）：错题、练习与复习计划均为示例，掌握状态只保存在当前页面。正式使用时可替换为自己的错题。</p>
      </footer>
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
          <AppIcon name="star" className="text-[14px]" />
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
                {isCorrect && <AppIcon name="check_circle" className="text-[18px]" />}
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
                      <AppIcon name={on ? 'star' : 'radio_button_unchecked'} className="text-[15px]" />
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
              <AppIcon name="lightbulb" className="text-amber-800 text-[24px]" />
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
