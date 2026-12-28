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
    {
      title: 'Page 3 · Happy Ending',
      words: [
        { en: 'The', ipa: '/ðə/', zh: '这本' },
        { en: 'story', ipa: '/ˈstɔːri/', zh: '故事' },
        { en: 'makes', ipa: '/meɪks/', zh: '使……变得' },
        { en: 'him', ipa: '/hɪm/', zh: '他' },
        { en: 'very', ipa: '/ˈveri/', zh: '非常' },
        { en: 'happy.', ipa: '/ˈhæpi/', zh: '开心的' },
      ],
      full: 'The story makes him very happy.',
      cn: '这个故事让他非常开心。',
    },
  ];
  const books = [
    { id: 'fox', title: 'WonderFox · 森林图书馆', level: 'Level 1', desc: '当前在读 · 3 页点读故事', page: 0 },
    { id: 'book', title: 'WonderFox · 神奇故事书', level: 'Level 1', desc: '从第 2 页开始的魔法冒险', page: 1 },
    { id: 'happy', title: 'WonderFox · 开心结局', level: 'Level 2', desc: '短句复述练习，适合读完后挑战', page: 2 },
  ];
  const quizQs = [
    { word: 'magical', q: '听一听，magical 是什么意思？', opts: ['安静的', '神奇的', '小小的'], ans: 1 },
    { word: 'library', q: '听一听，library 是什么意思？', opts: ['书架', '图书馆', '故事'], ans: 1 },
    { word: 'happy', q: '听一听，happy 是什么意思？', opts: ['开心的', '非常', '发现'], ans: 0 },
  ];
  const [pageIdx, setPageIdx] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(2);
  const [showCn, setShowCn] = useState(false);
  const [vocab, setVocab] = useState<{ en: string; ipa: string; zh: string }[]>([
    { en: 'fox', ipa: '/fɒks/', zh: '狐狸' },
  ]);
  const [readPages, setReadPages] = useState<number[]>([]);
  const [bookId, setBookId] = useState('fox');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState<Record<number, boolean>>({});
  const [notice, setNotice] = useState('点任意英文单词查音标、听朗读，喜欢的词可加入生词本');
  const mobile = deviceMode === 'mobile';
  const page = pages[pageIdx];
  const activeWord = page.words[activeWordIdx] || page.words[0];
  const quiz = quizQs[quizIdx];
  const inVocab = vocab.some((v) => v.en === activeWord.en);
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const speak = (text: string) => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 0.88;
        window.speechSynthesis.speak(u);
        setNotice(`正在朗读：${text}`);
      } else {
        setNotice('当前浏览器不支持语音朗读，可先看音标跟读');
      }
    } catch {
      setNotice('朗读启动失败，可先看音标跟读');
    }
  };
  const gotoPage = (n: number) => {
    const next = (n + pages.length) % pages.length;
    setPageIdx(next);
    setActiveWordIdx(0);
    setShowCn(false);
    setNotice(`已翻到 ${pages[next].title}`);
  };

  return (
    <div className="w-full h-full bg-[#FBF5EA] text-slate-800 overflow-y-auto">
      {/* 粘性导航 */}
      <header className="sticky top-0 z-10 bg-[#FBF5EA]/95 backdrop-blur border-b border-amber-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go('eng-hero')} className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-full bg-amber-600 text-white flex items-center justify-center shadow-sm">
            <AppIcon name="auto_stories" className="text-[16px]" />
          </span>
          <span className="font-bold text-sm text-amber-950">WonderFox 绘本馆</span>
        </button>
        {!mobile && (
          <nav className="flex items-center gap-1 text-xs font-semibold text-amber-900">
            {([['eng-reader', '点读绘本'], ['eng-vocab', '生词本'], ['eng-quiz', '听力小测'], ['eng-books', '分级书单']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="px-2.5 py-1 rounded-full hover:bg-amber-100">{label}</button>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">示例数据</span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-amber-200 text-[11px] font-semibold text-amber-700 tabular-nums">生词 {vocab.length}</span>
        </div>
      </header>

      {/* Hero */}
      <section id="eng-hero" className="px-4 sm:px-5 pt-5 pb-4">
        <div className={`grid gap-4 items-center ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={mobile ? '' : 'col-span-7'}>
            <p className="text-[11px] font-bold tracking-wide text-amber-600 mb-1">分级点读 · 查词朗读 · 生词本（示例站点）</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-amber-950 leading-snug">点一点单词，<br />听懂小狐狸的故事</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">每页一句话，点词看音标和中文、听真人式朗读；生词一键收藏，再用听力小测检查记住没有。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => { speak(page.full); go('eng-reader'); }} className="px-4 py-2 rounded-full bg-amber-600 text-white text-xs font-bold shadow-sm hover:bg-amber-700 active:scale-95 transition-all">开始点读</button>
              <button type="button" onClick={() => go('eng-vocab')} className="px-4 py-2 rounded-full bg-white border border-amber-300 text-amber-800 text-xs font-bold active:scale-95 transition-all">复习生词本</button>
            </div>
            <div className="flex gap-4 mt-4 text-center">
              {[[`${readPages.length}/${pages.length}`, '已读页数'], [`${vocab.length}`, '生词本'], [`${quizScore}`, '小测答对']].map(([v, l]) => (
                <div key={l}><p className="font-extrabold text-amber-950 text-sm tabular-nums">{v}</p><p className="text-[10px] text-slate-500">{l}</p></div>
              ))}
            </div>
          </div>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-3xl bg-gradient-to-br from-amber-100 via-orange-50 to-emerald-50 border border-amber-200/70 p-5 flex flex-col items-center justify-center gap-2 text-center`}>
            <span className="w-16 h-16 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-amber-600">
              <AppIcon name="menu_book" className="text-[34px]" />
            </span>
            <p className="text-xs font-bold text-amber-950">{page.title} · {pageIdx + 1}/{pages.length}</p>
            <p className="text-[11px] text-amber-800/80">{notice}</p>
          </div>
        </div>
      </section>

      {/* 区块1 点读绘本 */}
      <section id="eng-reader" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm text-amber-950">点读绘本</h4>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-amber-200 text-amber-700 tabular-nums">{pageIdx + 1} / {pages.length} 页</span>
        </div>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-emerald-50 border border-amber-200/70 p-4 flex flex-col items-center justify-center text-center gap-2`}>
            <span className="w-14 h-14 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-amber-600">
              <AppIcon name="menu_book" className="text-[30px]" />
            </span>
            <p className="text-xs font-semibold text-amber-900">{page.title}</p>
            <p className="text-[11px] text-amber-700/80">点右侧任意英文单词可查音标与朗读</p>
            <div className="w-full h-2 rounded-full bg-white/70 overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${((pageIdx + 1) / pages.length) * 100}%` }} />
            </div>
          </div>
          <div className={`${mobile ? '' : 'col-span-7'} flex flex-col gap-3`}>
            <div className="rounded-2xl bg-white border border-amber-200/80 p-4 shadow-sm flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                {page.words.map((w, i) => (
                  <button key={w.en + i} type="button" onClick={() => { setActiveWordIdx(i); speak(w.en); }}
                    className={`px-2 py-1 rounded-lg text-sm sm:text-base font-semibold transition-all active:scale-95 ${i === activeWordIdx ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-50 text-slate-800 hover:bg-blue-50 hover:text-blue-700'}`}>
                    {w.en}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-blue-50/80 border border-blue-100 px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="font-bold text-blue-900 text-sm">{activeWord.en}</span>
                  <span className="font-mono text-[11px] text-blue-700">{activeWord.ipa}</span>
                  <span className="text-xs text-slate-700 truncate">{activeWord.zh}</span>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button type="button" onClick={() => {
                    if (inVocab) { setVocab((v) => v.filter((x) => x.en !== activeWord.en)); setNotice(`已把 ${activeWord.en} 移出生词本`); }
                    else { setVocab((v) => [...v, activeWord]); setNotice(`已把 ${activeWord.en} 加入生词本`); }
                  }} className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold active:scale-95 transition-all ${inVocab ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-white text-amber-800 border border-amber-300 hover:border-amber-500'}`}>
                    {inVocab ? '已在生词本 ✓' : '+ 生词本'}
                  </button>
                  <button type="button" onClick={() => speak(page.full)} className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 active:scale-95 transition-all" title="朗读整句" aria-label="朗读整句">
                    <AppIcon name="volume_up" className="text-[16px]" />
                  </button>
                </div>
              </div>
              {showCn && <p className="text-xs text-slate-600 pt-1 border-t border-slate-100">{page.cn}</p>}
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button type="button" onClick={() => setShowCn((v) => !v)} className="text-xs px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-slate-700 hover:border-blue-400 active:scale-95 transition-all">
                {showCn ? '隐藏整句翻译' : '显示整句翻译'}
              </button>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => gotoPage(pageIdx - 1)} className="text-xs px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-slate-700 active:scale-95 transition-all">← 上一页</button>
                <button type="button" onClick={() => {
                  setReadPages((r) => (r.includes(pageIdx) ? r : [...r, pageIdx]));
                  if (pageIdx === pages.length - 1) setNotice('最后一页读完啦，去听力小测挑战一下');
                  else gotoPage(pageIdx + 1);
                }} className="text-xs px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700 active:scale-95 transition-all">
                  {pageIdx === pages.length - 1 ? '读完本页 ✓' : '读完，下一页 →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 区块2 生词本 */}
      <section id="eng-vocab" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-amber-950 mb-1">我的生词本</h4>
        <p className="text-[11px] text-slate-500 mb-3">点喇叭听发音，记住了可以移出；新词在点读区点「+ 生词本」收藏。</p>
        {vocab.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-amber-300 p-4 text-center">
            <p className="text-xs text-slate-600 mb-2">生词本还是空的，去绘本里收藏第一个生词吧。</p>
            <button type="button" onClick={() => go('eng-reader')} className="px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-bold active:scale-95 transition-all">去点读收藏</button>
          </div>
        ) : (
          <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {vocab.map((v) => (
              <div key={v.en} className="rounded-2xl bg-white border border-amber-200/80 shadow-sm p-3 flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900">{v.en} <span className="font-mono text-[11px] font-normal text-blue-700">{v.ipa}</span></p>
                  <p className="text-[11px] text-slate-500">{v.zh}</p>
                </div>
                <button type="button" onClick={() => speak(v.en)} aria-label={`朗读 ${v.en}`} className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 hover:bg-blue-100 active:scale-95 transition-all">
                  <AppIcon name="volume_up" className="text-[16px]" />
                </button>
                <button type="button" onClick={() => { setVocab((list) => list.filter((x) => x.en !== v.en)); setNotice(`「${v.en}」已记住，移出生词本`); }} className="px-2 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0 active:scale-95 transition-all">记住了</button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 区块3 听力小测 */}
      <section id="eng-quiz" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm text-amber-950">听力小测</h4>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">第 {quizIdx + 1}/{quizQs.length} 题 · 答对 {quizScore} 题</span>
        </div>
        <div className="rounded-2xl bg-white border border-amber-200/80 shadow-sm p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-slate-900">{quiz.q}</p>
            <button type="button" onClick={() => speak(quiz.word)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 active:scale-95 transition-all">
              <AppIcon name="volume_up" className="text-[14px]" /> 听发音
            </button>
          </div>
          <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {quiz.opts.map((opt, i) => {
              const isCorrect = quizPicked !== null && i === quiz.ans;
              const isWrong = quizPicked === i && i !== quiz.ans;
              return (
                <button key={opt} type="button" onClick={() => {
                  if (quizPicked !== null) return;
                  setQuizPicked(i);
                  if (quizDone[quizIdx]) { setNotice('这一题已经计过分啦，看看答案就好'); return; }
                  setQuizDone((d) => ({ ...d, [quizIdx]: true }));
                  if (i === quiz.ans) { setQuizScore((s) => s + 1); setNotice(`答对啦，${quiz.word} 就是「${opt}」`); }
                  else setNotice(`再想想，${quiz.word} 的意思已标绿`);
                }} className={`p-2.5 rounded-xl text-xs font-bold text-left transition-all active:scale-[0.98] ${isCorrect ? 'bg-emerald-600 text-white' : isWrong ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-400'}`}>
                  {String.fromCharCode(65 + i)}. {opt}{isCorrect ? ' ✓' : isWrong ? ' ✕' : ''}
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button type="button" onClick={() => { setQuizPicked(null); setQuizIdx((n) => (n + 1) % quizQs.length); }} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 active:scale-95 transition-all">下一题 →</button>
          </div>
        </div>
      </section>

      {/* 区块4 分级书单与进度 */}
      <section id="eng-books" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-amber-950 mb-1">分级书单</h4>
        <p className="text-[11px] text-slate-500 mb-3">点任意一本跳到对应页开始读；已读 {readPages.length}/{pages.length} 页。</p>
        <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {books.map((b) => (
            <button key={b.id} type="button" onClick={() => { setBookId(b.id); gotoPage(b.page); go('eng-reader'); }}
              className={`text-left rounded-2xl border p-3 flex flex-col gap-1.5 transition-all active:scale-[0.98] ${bookId === b.id ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-200' : 'bg-white border-amber-200/80 hover:border-amber-400'}`}>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 w-fit">{b.level}</span>
              <span className="text-xs font-bold text-slate-900">{b.title}</span>
              <span className="text-[11px] text-slate-500">{b.desc}{bookId === b.id ? ' · 正在读' : ''}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 页脚 */}
      <footer className="px-4 sm:px-5 py-5 mt-2 border-t border-amber-200/70 bg-white/60 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold text-xs text-amber-950">WonderFox 绘本馆</span>
          <button type="button" onClick={() => go('eng-hero')} className="text-[11px] font-semibold text-amber-700 hover:underline">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          本页面为模板演示（示例数据）：绘本、生词与小测均为示例，进度只保存在当前页面。联系老师（示例）：
          <a href="mailto:teacher@example.com" className="text-amber-700 font-semibold hover:underline">teacher@example.com</a>
        </p>
      </footer>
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
    { q: '3 个角、3 条边的图形是什么？', opts: ['圆形', '三角形', '正方形', '五角星'], ans: 1, cat: '图形', why: '三角形正好有 3 条边和 3 个角。' },
    { q: '8 + 7 等于多少？', opts: ['14', '15', '16', '13'], ans: 1, cat: '数学', why: '8 先凑成 10 再加 5，等于 15。' },
    { q: '英文 "Apple" 是什么水果？', opts: ['香蕉', '橙子', '苹果', '葡萄'], ans: 2, cat: '英语', why: 'Apple 是苹果，Banana 才是香蕉。' },
    { q: '小蝌蚪长大后会变成什么？', opts: ['小鱼', '青蛙', '乌龟', '鸭子'], ans: 1, cat: '科学', why: '小蝌蚪先长后腿、再长前腿，最后变成青蛙。' },
    { q: '15 - 6 等于多少？', opts: ['8', '9', '10', '7'], ans: 1, cat: '数学', why: '15 先减 5 得 10，再减 1 得 9。' },
    { q: '英文 "Cat" 是哪种小动物？', opts: ['小狗', '小鸟', '小猫', '小鱼'], ans: 2, cat: '英语', why: 'Cat 是小猫，Dog 是小狗。' },
  ];
  const rewards = [
    { id: 'r1', label: '多讲一个睡前故事', cost: 10 },
    { id: 'r2', label: '选一次周末动画片', cost: 25 },
    { id: 'r3', label: '新贴纸一包', cost: 40 },
  ];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [stars, setStars] = useState(45);
  const [results, setResults] = useState<Record<number, boolean>>({});
  const [owned, setOwned] = useState<string[]>([]);
  const [notice, setNotice] = useState('选一个你认为对的答案吧，答对 +3 颗星');
  const mobile = deviceMode === 'mobile';
  const q = qs[idx];
  const colors = ['bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500'];
  const answered = Object.keys(results).length;
  const correct = Object.values(results).filter(Boolean).length;
  const wrongIdx = qs.map((_, i) => i).filter((i) => results[i] === false);
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const jumpTo = (n: number) => {
    setIdx(n);
    setPicked(null);
    setNotice(results[n] === undefined ? `第 ${n + 1} 题：${qs[n].cat}题，选一个答案吧` : `第 ${n + 1} 题已答过，再答一次不重复加星`);
  };

  return (
    <div className="w-full h-full bg-[#ECFBF6] text-slate-800 overflow-y-auto">
      {/* 粘性导航 */}
      <header className="sticky top-0 z-10 bg-[#ECFBF6]/95 backdrop-blur border-b border-emerald-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go('kq-hero')} className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <AppIcon name="sports_esports" className="text-[16px]" />
          </span>
          <span className="font-bold text-sm text-emerald-950">趣味闯关题库</span>
        </button>
        {!mobile && (
          <nav className="flex items-center gap-1 text-xs font-semibold text-emerald-900">
            {([['kq-quiz', '闯关答题'], ['kq-map', '关卡地图'], ['kq-rewards', '星星奖励'], ['kq-review', '待复习']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="px-2.5 py-1 rounded-full hover:bg-emerald-100">{label}</button>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">示例数据</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold tabular-nums">
            <AppIcon name="star" className="text-[14px]" />{stars}
          </span>
        </div>
      </header>

      {/* Hero */}
      <section id="kq-hero" className="px-4 sm:px-5 pt-5 pb-4">
        <div className={`grid gap-4 items-center ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={mobile ? '' : 'col-span-7'}>
            <p className="text-[11px] font-bold tracking-wide text-emerald-600 mb-1">图形 · 数学 · 英语 · 科学（示例站点）</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-950 leading-snug">答对一题得 3 颗星，<br />攒星星换小奖励</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">一共 {qs.length} 关，答错的题会自动进待复习栏，看完讲解再挑战一次。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => go('kq-quiz')} className="px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-sm hover:bg-emerald-700 active:scale-95 transition-all">开始闯关</button>
              <button type="button" onClick={() => go('kq-map')} className="px-4 py-2 rounded-full bg-white border border-emerald-300 text-emerald-800 text-xs font-bold active:scale-95 transition-all">看关卡地图</button>
            </div>
            <div className="flex gap-4 mt-4 text-center">
              {[[`${stars}`, '我的星星'], [`${correct}/${answered || 0}`, '答对/已答'], [`${wrongIdx.length}`, '待复习']].map(([v, l]) => (
                <div key={l}><p className="font-extrabold text-emerald-950 text-sm tabular-nums">{v}</p><p className="text-[10px] text-slate-500">{l}</p></div>
              ))}
            </div>
          </div>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-3xl bg-gradient-to-br from-emerald-100 via-teal-50 to-amber-50 border border-emerald-200/70 p-5 flex flex-col items-center justify-center gap-2 text-center`}>
            <span className="w-16 h-16 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-amber-500">
              <AppIcon name="celebration" className="text-[34px]" />
            </span>
            <p className="text-xs font-bold text-emerald-950">闯关进度 {answered}/{qs.length} 关</p>
            <div className="w-full h-2 rounded-full bg-white/70 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(answered / qs.length) * 100}%` }} />
            </div>
            <p className="text-[11px] text-emerald-800/80">{notice}</p>
          </div>
        </div>
      </section>

      {/* 区块1 闯关答题 */}
      <section id="kq-quiz" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-3 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200 tabular-nums">第 {idx + 1} / {qs.length} 题 · {q.cat}</span>
          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 inline-flex items-center gap-1 tabular-nums">
            <AppIcon name="star" className="text-[14px]" />{stars}
          </span>
        </div>
        <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-col gap-4">
          <h4 className="text-center font-bold text-base sm:text-lg text-slate-900">{q.q}</h4>
          <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {q.opts.map((opt, i) => {
              const isCorrect = picked !== null && i === q.ans;
              const isWrong = picked === i && i !== q.ans;
              return (
                <button key={opt} type="button" onClick={() => {
                  if (picked !== null) return;
                  setPicked(i);
                  if (results[idx] !== undefined) { setNotice('这一题已经计过分啦，看看讲解就好'); return; }
                  const firstTry = true;
                  setResults((r) => ({ ...r, [idx]: i === q.ans }));
                  if (i === q.ans) {
                    if (firstTry) { setStars((s) => s + 3); setNotice('答对啦！获得 +3 颗星星'); }
                    else setNotice('这次答对啦！这一题之前答过，不重复加星');
                  } else {
                    setNotice('没关系，这道题已自动收入待复习栏');
                  }
                }} className={`p-3 rounded-xl text-white font-bold text-sm transition-all flex items-center justify-between active:scale-95 ${isCorrect ? 'bg-emerald-600 ring-2 ring-emerald-300 scale-[1.02]' : isWrong ? 'bg-rose-400 opacity-75' : `${colors[i]} hover:opacity-90`}`}>
                  <span>{String.fromCharCode(65 + i)}. {opt}</span>
                  {isCorrect && <AppIcon name="check_circle" className="text-[18px]" />}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <p className={`text-[11px] rounded-lg px-2.5 py-1.5 border ${picked === q.ans ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-amber-50 border-amber-100 text-amber-800'}`}>
              {picked === q.ans ? '答对啦！' : '正确答案已标绿。'}讲解：{q.why}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-emerald-900 font-medium">{notice}</span>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => {
                setIdx(0); setPicked(null); setResults({}); setStars(45); setOwned([]);
                setNotice('新的一轮开始啦，星星回到 45 颗');
              }} className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-bold active:scale-95 transition-all">重新开始</button>
              <button type="button" onClick={() => jumpTo((idx + 1) % qs.length)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 active:scale-95 transition-all">下一题 →</button>
            </div>
          </div>
        </div>
      </section>

      {/* 区块2 关卡地图 */}
      <section id="kq-map" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-emerald-950 mb-1">关卡地图</h4>
        <p className="text-[11px] text-slate-500 mb-3">点任意关卡直接跳过去答，绿色是答对、红色是待复习。</p>
        <div className={`grid gap-2.5 ${mobile ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {qs.map((item, i) => {
            const st = results[i];
            return (
              <button key={item.q} type="button" onClick={() => { jumpTo(i); go('kq-quiz'); }}
                className={`text-left rounded-2xl border p-3 flex flex-col gap-1.5 transition-all active:scale-[0.98] ${i === idx ? 'border-emerald-500 ring-1 ring-emerald-200 bg-white' : 'border-emerald-100 bg-white hover:border-emerald-300'}`}>
                <span className="flex items-center justify-between">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold text-white ${st === true ? 'bg-emerald-500' : st === false ? 'bg-rose-400' : 'bg-slate-300'}`}>{i + 1}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">{item.cat}</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-700 leading-snug">{item.q}</span>
                <span className="text-[10px] text-slate-500">{st === true ? '已答对 ✓' : st === false ? '待复习，再试一次' : i === idx ? '正在答这一关' : '还没答'}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 区块3 星星奖励 */}
      <section id="kq-rewards" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-emerald-950 mb-1">星星奖励</h4>
        <p className="text-[11px] text-slate-500 mb-3">现在有 {stars} 颗星{owned.length ? `，已兑换：${owned.join('、')}` : ''}。</p>
        <div className={`grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {rewards.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-3 flex flex-col gap-2">
              <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-500 flex items-center justify-center"><AppIcon name="star" className="text-[20px]" /></span>
              <p className="text-xs font-bold text-slate-700 flex-1">{r.label}</p>
              <button type="button" onClick={() => {
                if (stars >= r.cost) { setStars((s) => s - r.cost); setOwned((o) => [...o, r.label]); setNotice(`兑换成功：${r.label}，扣 ${r.cost} 颗星`); }
                else setNotice(`还差 ${r.cost - stars} 颗星，先去答对几道题吧`);
              }} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 ${stars >= r.cost ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                {stars >= r.cost ? `${r.cost} 星兑换` : `还差 ${r.cost - stars} 星`}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 区块4 待复习与成绩单 */}
      <section id="kq-review" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-emerald-950 mb-1">待复习与成绩单</h4>
        <p className="text-[11px] text-slate-500 mb-3">已答 {answered} 题、答对 {correct} 题{answered ? `，正确率 ${Math.round((correct / answered) * 100)}%` : ''}。</p>
        {wrongIdx.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-emerald-300 p-4 text-center">
            <p className="text-xs text-slate-600 mb-2">{answered === qs.length ? '全部答对，太厉害啦！' : '暂时没有待复习的题，继续闯关吧。'}</p>
            <button type="button" onClick={() => go('kq-quiz')} className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold active:scale-95 transition-all">继续答题</button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {wrongIdx.map((i) => (
              <div key={qs[i].q} className="rounded-xl bg-white border border-rose-100 p-3 flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-xs font-extrabold shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800">{qs[i].q}</p>
                  <p className="text-[11px] text-slate-500">讲解：{qs[i].why}</p>
                </div>
                <button type="button" onClick={() => {
                  setResults((r) => { const next = { ...r }; delete next[i]; return next; });
                  setIdx(i); setPicked(null); setNotice(`重新挑战第 ${i + 1} 题，答对 +3 颗星`);
                  go('kq-quiz');
                }} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shrink-0 active:scale-95 transition-all">再答一次</button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 页脚 */}
      <footer className="px-4 sm:px-5 py-5 mt-2 border-t border-emerald-200/70 bg-white/60 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold text-xs text-emerald-950">趣味闯关题库</span>
          <button type="button" onClick={() => go('kq-hero')} className="text-[11px] font-semibold text-emerald-700 hover:underline">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          本页面为模板演示（示例数据）：题目、星星与奖励均为示例，成绩只保存在当前页面。联系老师（示例）：
          <a href="mailto:teacher@example.com" className="text-emerald-700 font-semibold hover:underline">teacher@example.com</a>
        </p>
      </footer>
    </div>
  );
}

/* ---------------- 5. 家庭每日学习计划与星星奖励板 ---------------- */
export function StudyPlannerDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const habits = ['亲子阅读', '数学练习', '跳绳运动', '准时睡觉'];
  const days = ['一', '二', '三', '四', '五'];
  const rewards = [
    { id: 'r1', label: '周末多玩 30 分钟', cost: 8 },
    { id: 'r2', label: '选一本新绘本', cost: 14 },
    { id: 'r3', label: '全家公园野餐', cost: 20 },
  ];
  const [checked, setChecked] = useState<Record<string, boolean>>({
    '0-0': true, '0-1': true, '0-2': true, '0-3': true,
    '1-1': true, '1-2': true,
    '2-0': true, '2-2': true, '2-3': true,
    '3-2': true, '3-3': true,
  });
  const [tasks, setTasks] = useState([
    { id: 't1', time: '16:30', label: '数学口算 1 页', done: true },
    { id: 't2', time: '17:10', label: '亲子阅读《小猫头鹰》', done: false },
    { id: 't3', time: '18:00', label: '跳绳 200 下', done: false },
    { id: 't4', time: '20:30', label: '收拾书包、准时睡觉', done: false },
  ]);
  const [newTask, setNewTask] = useState('');
  const [spent, setSpent] = useState(0);
  const [owned, setOwned] = useState<string[]>([]);
  const [notice, setNotice] = useState('点格子打卡得星星，今日计划完成一项划掉一项');
  const [duration, setDuration] = useState(25);
  const [running, setRunning] = useState(false);
  const [secs, setSecs] = useState(25 * 60);
  const mobile = deviceMode === 'mobile';

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (running && secs === 0) {
      setRunning(false);
      setNotice('番茄钟到啦，休息 5 分钟再继续');
    }
  }, [running, secs]);

  const checkedCount = Object.values(checked).filter(Boolean).length;
  const totalCells = habits.length * days.length;
  const stars = Math.max(0, checkedCount - spent);
  const tasksDone = tasks.filter((t) => t.done).length;
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="w-full h-full bg-[#F8EFE3] text-slate-800 overflow-y-auto">
      {/* 粘性导航 */}
      <header className="sticky top-0 z-10 bg-[#F8EFE3]/95 backdrop-blur border-b border-emerald-200/60 px-4 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go('sp-hero')} className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow-sm">
            <AppIcon name="calendar_month" className="text-[16px]" />
          </span>
          <span className="font-bold text-sm text-emerald-950">家庭学习计划板</span>
        </button>
        {!mobile && (
          <nav className="flex items-center gap-1 text-xs font-semibold text-emerald-900">
            {([['sp-board', '习惯打卡'], ['sp-today', '今日计划'], ['sp-timer', '番茄钟'], ['sp-rewards', '星星奖励']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="px-2.5 py-1 rounded-full hover:bg-emerald-100/70">{label}</button>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">示例数据</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold tabular-nums">
            <AppIcon name="star" className="text-[14px]" />{stars}
          </span>
        </div>
      </header>

      {/* Hero */}
      <section id="sp-hero" className="px-4 sm:px-5 pt-5 pb-4">
        <div className={`grid gap-4 items-center ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={mobile ? '' : 'col-span-7'}>
            <p className="text-[11px] font-bold tracking-wide text-emerald-700 mb-1">习惯打卡 · 今日计划 · 专心番茄钟（示例站点）</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-950 leading-snug">每天打卡攒星星，<br />一周习惯看得见</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">阅读、数学、运动、睡觉四件事，周一到周五打卡；今日计划逐项完成，专心时打开番茄钟。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => go('sp-today')} className="px-4 py-2 rounded-full bg-emerald-700 text-white text-xs font-bold shadow-sm hover:bg-emerald-800 active:scale-95 transition-all">看今日计划</button>
              <button type="button" onClick={() => { setRunning(true); setNotice(`番茄钟开始，专心 ${duration} 分钟`); go('sp-timer'); }} className="px-4 py-2 rounded-full bg-white border border-emerald-300 text-emerald-800 text-xs font-bold active:scale-95 transition-all">开始番茄钟</button>
            </div>
            <div className="flex gap-4 mt-4 text-center">
              {[[`${checkedCount}/${totalCells}`, '本周打卡'], [`${tasksDone}/${tasks.length}`, '今日计划'], [`${stars}`, '可用星星']].map(([v, l]) => (
                <div key={l}><p className="font-extrabold text-emerald-950 text-sm tabular-nums">{v}</p><p className="text-[10px] text-slate-500">{l}</p></div>
              ))}
            </div>
          </div>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-3xl bg-[#E9F2EC] border border-emerald-200/80 p-5 flex flex-col items-center justify-center gap-2 text-center`}>
            <span className="w-16 h-16 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-emerald-700">
              <AppIcon name="timer" className="text-[34px]" />
            </span>
            <p className="font-mono text-xl font-bold text-emerald-950 tabular-nums">{mm}:{ss}{running ? ' · 专心中' : ''}</p>
            <p className="text-[11px] text-emerald-800/80">{notice}</p>
          </div>
        </div>
      </section>

      {/* 区块1 习惯打卡板 */}
      <section id="sp-board" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-bold text-sm text-emerald-950">本周习惯打卡板</h4>
          <span className="text-[11px] font-semibold text-amber-700 tabular-nums">⭐ {checkedCount} / {totalCells}</span>
        </div>
        <p className="text-[11px] text-slate-500 mb-3">点格子打卡或取消，每打一次卡得 1 颗星（兑换会扣星）。</p>
        <div className="rounded-2xl bg-white p-3 sm:p-4 border border-emerald-100 shadow-sm">
          <div className="grid grid-cols-6 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-2">
            <span className="text-left">项目</span>
            {days.map((d) => <span key={d}>周{d}</span>)}
          </div>
          <div className="flex flex-col gap-2">
            {habits.map((h, r) => (
              <div key={h} className="grid grid-cols-6 gap-1.5 items-center">
                <span className="text-[11px] font-semibold text-slate-700 truncate">{h}</span>
                {days.map((d, c) => {
                  const k = `${r}-${c}`;
                  const on = !!checked[k];
                  return (
                    <button key={k} type="button" aria-label={`${h}周${d}${on ? '已打卡' : '打卡'}`}
                      onClick={() => {
                        setChecked((prev) => ({ ...prev, [k]: !prev[k] }));
                        setNotice(on ? `已取消「${h}」周${d}打卡` : `「${h}」周${d}打卡成功，+1 颗星`);
                      }}
                      className={`h-8 rounded-lg border flex items-center justify-center transition-all active:scale-95 ${on ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-emerald-50/40 border-emerald-200 text-emerald-300 hover:border-emerald-400'}`}>
                      <AppIcon name={on ? 'star' : 'radio_button_unchecked'} className="text-[15px]" />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-3 h-2 rounded-full bg-emerald-50 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(checkedCount / totalCells) * 100}%` }} />
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">本周完成率 {Math.round((checkedCount / totalCells) * 100)}%</p>
        </div>
      </section>

      {/* 区块2 今日计划 */}
      <section id="sp-today" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm text-emerald-950">今日计划</h4>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">{tasksDone}/{tasks.length} 已完成</span>
        </div>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${mobile ? '' : 'col-span-7'} flex flex-col gap-2`}>
            {tasks.map((t) => (
              <div key={t.id} className={`rounded-xl border p-3 flex items-center gap-3 transition-all ${t.done ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-emerald-100 shadow-sm'}`}>
                <button type="button" aria-label={t.label} onClick={() => {
                  setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
                  setNotice(t.done ? `「${t.label}」已取消完成` : `「${t.label}」完成啦`);
                }} className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${t.done ? 'bg-emerald-500 text-white' : 'bg-white text-emerald-400 border border-emerald-200'}`}>
                  <AppIcon name={t.done ? 'check_circle' : 'radio_button_unchecked'} className="text-[15px]" />
                </button>
                <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0 tabular-nums">{t.time}</span>
                <span className={`flex-1 text-xs font-semibold ${t.done ? 'text-emerald-900 line-through' : 'text-slate-700'}`}>{t.label}</span>
                <button type="button" onClick={() => { setTasks((prev) => prev.filter((x) => x.id !== t.id)); setNotice(`已删除计划「${t.label}」`); }} className="text-[11px] font-semibold text-rose-500 shrink-0 hover:underline">删除</button>
              </div>
            ))}
            {tasks.length === 0 && <p className="text-xs text-slate-500 rounded-xl bg-white border border-dashed border-emerald-300 p-3 text-center">今日计划已清空，在右侧添加一项吧。</p>}
          </div>
          <form className={`${mobile ? '' : 'col-span-5'} rounded-2xl bg-white border border-emerald-100 shadow-sm p-3 flex flex-col gap-2.5 h-fit`}
            onSubmit={(e) => {
              e.preventDefault();
              const label = newTask.trim();
              if (!label) { setNotice('先写下要添加的计划内容'); return; }
              setTasks((prev) => [...prev, { id: `t${Date.now()}`, time: '待定', label, done: false }]);
              setNewTask('');
              setNotice(`已添加今日计划「${label}」`);
            }}>
            <p className="text-xs font-bold text-slate-800">添加一项计划</p>
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="例如：练琴 15 分钟"
              className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-xs outline-none focus:border-emerald-500 bg-emerald-50/30" />
            <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 active:scale-95 transition-all">添加到今日计划</button>
          </form>
        </div>
      </section>

      {/* 区块3 番茄钟 */}
      <section id="sp-timer" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-emerald-950 mb-3">专心番茄钟</h4>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-2xl bg-[#E9F2EC] p-4 border border-emerald-200/80 flex flex-col items-center justify-center gap-2.5 text-center">
            <span className="text-[11px] font-semibold text-emerald-900">{running ? '专心中，写完再休息' : secs === 0 ? '时间到，休息一下' : '准备好就开始'}</span>
            <span className="font-mono text-3xl font-bold text-emerald-950 tabular-nums">{mm}:{ss}</span>
            <div className="w-full h-2 rounded-full bg-white/70 overflow-hidden">
              <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: `${duration ? (secs / (duration * 60)) * 100 : 0}%` }} />
            </div>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => {
                if (secs === 0) setSecs(duration * 60);
                setRunning((r) => !r);
                setNotice(running ? '番茄钟已暂停' : `番茄钟开始，专心 ${duration} 分钟`);
              }} className="px-4 py-1.5 rounded-full bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 active:scale-95 transition-all">
                {running ? '暂停' : secs === 0 ? '再来一轮' : '开始'}
              </button>
              <button type="button" onClick={() => { setRunning(false); setSecs(duration * 60); setNotice(`番茄钟已重置为 ${duration} 分钟`); }} className="px-3 py-1.5 rounded-full bg-white text-emerald-800 text-xs font-bold border border-emerald-200 active:scale-95 transition-all">重置</button>
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-4">
            <p className="text-xs font-bold text-slate-800 mb-1">选一个专注时长</p>
            <p className="text-[11px] text-slate-500 mb-3">低年级先从 15 分钟开始，坐得住再加长。</p>
            <div className="flex flex-wrap gap-1.5">
              {[15, 25, 45].map((m) => (
                <button key={m} type="button" onClick={() => { setDuration(m); setRunning(false); setSecs(m * 60); setNotice(`番茄钟已设为 ${m} 分钟`); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 ${duration === m ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:border-emerald-400'}`}>{m} 分钟</button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">小提示：番茄钟运行时把玩具收起来，时间到再休息 5 分钟。</p>
          </div>
        </div>
      </section>

      {/* 区块4 星星奖励与本周小结 */}
      <section id="sp-rewards" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-emerald-950 mb-1">星星奖励</h4>
        <p className="text-[11px] text-slate-500 mb-3">可用星星 {stars} 颗{owned.length ? `，已兑换：${owned.join('、')}` : ''}；取消打卡会让可用星星变少。</p>
        <div className={`grid gap-2.5 mb-4 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {rewards.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-3 flex flex-col gap-2">
              <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-500 flex items-center justify-center"><AppIcon name="star" className="text-[20px]" /></span>
              <p className="text-xs font-bold text-slate-700 flex-1">{r.label}</p>
              <button type="button" onClick={() => {
                if (stars >= r.cost) { setSpent((s) => s + r.cost); setOwned((o) => [...o, r.label]); setNotice(`兑换成功：${r.label}，扣 ${r.cost} 颗星`); }
                else setNotice(`还差 ${r.cost - stars} 颗星，先去打卡吧`);
              }} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 ${stars >= r.cost ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                {stars >= r.cost ? `${r.cost} 星兑换` : `还差 ${r.cost - stars} 星`}
              </button>
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-4">
          <p className="text-xs font-bold text-slate-800 mb-2.5">本周小结（每个习惯打卡几天）</p>
          <div className="flex flex-col gap-2">
            {habits.map((h, r) => {
              const n = days.filter((_, c) => checked[`${r}-${c}`]).length;
              return (
                <div key={h} className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-600 w-16 shrink-0">{h}</span>
                  <div className="flex-1 h-2 rounded-full bg-emerald-50 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(n / days.length) * 100}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 tabular-nums w-8 text-right">{n}/5 天</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="px-4 sm:px-5 py-5 mt-2 border-t border-emerald-200/60 bg-white/60 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold text-xs text-emerald-950">家庭学习计划板</span>
          <button type="button" onClick={() => go('sp-hero')} className="text-[11px] font-semibold text-emerald-700 hover:underline">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          本页面为模板演示（示例数据）：打卡、计划与奖励均为示例，只保存在当前页面。联系家长群（示例）：
          <a href="mailto:family@example.com" className="text-emerald-700 font-semibold hover:underline">family@example.com</a>
        </p>
      </footer>
    </div>
  );
}

/* ---------------- 6. 初中数理化公式与互动实验 ---------------- */
export function ScienceLabDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const formulas = [
    { id: 'ohm', name: '欧姆定律', expr: 'I = U / R', desc: '电流等于电压除以电阻，电压越大、电阻越小，电流越大。' },
    { id: 'power', name: '电功率', expr: 'P = U × I', desc: '功率等于电压乘电流，灯泡功率越大通常越亮。' },
    { id: 'angle', name: '三角形内角和', expr: '∠A + ∠B + ∠C = 180°', desc: '任意三角形三个内角加起来都是 180°，知道两个就能求第三个。' },
  ];
  const quizQs = [
    { q: '电压 6V、电阻 3Ω，电流是多少？', opts: ['0.5A', '2A', '18A'], ans: 1, why: 'I = U / R = 6 / 3 = 2A。' },
    { q: '三角形两个角是 50° 和 65°，第三个角是？', opts: ['55°', '65°', '75°'], ans: 1, why: '180 - 50 - 65 = 65°。' },
    { q: '电压不变，电阻变大，电流会？', opts: ['变大', '不变', '变小'], ans: 2, why: 'I = U / R，分母变大，电流变小。' },
  ];
  const [voltage, setVoltage] = useState(4.5);
  const [resistance, setResistance] = useState(15);
  const [angleA, setAngleA] = useState(50);
  const [angleB, setAngleB] = useState(65);
  const [formulaId, setFormulaId] = useState('ohm');
  const [logs, setLogs] = useState<{ id: number; text: string }[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState<Record<number, boolean>>({});
  const [notice, setNotice] = useState('拖动滑杆改电压和电阻，看电流与灯泡亮度怎么变');
  const mobile = deviceMode === 'mobile';
  const current = voltage / resistance;
  const power = voltage * current;
  const angleC = 180 - angleA - angleB;
  const glow = Math.min(1, current / 0.8);
  const maxAngle = Math.max(angleA, angleB, angleC);
  const triType = maxAngle > 90 ? '钝角三角形' : maxAngle === 90 ? '直角三角形' : '锐角三角形';
  const formula = formulas.find((f) => f.id === formulaId) || formulas[0];
  const formulaExample =
    formulaId === 'ohm'
      ? `代入当前实验：I = ${voltage.toFixed(1)}V / ${resistance}Ω = ${current.toFixed(2)}A`
      : formulaId === 'power'
        ? `代入当前实验：P = ${voltage.toFixed(1)}V × ${current.toFixed(2)}A = ${power.toFixed(2)}W`
        : `代入当前实验：${angleA}° + ${angleB}° + ${angleC}° = 180°`;
  const quiz = quizQs[quizIdx];
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="w-full h-full bg-[#EEF6F7] text-slate-800 overflow-y-auto">
      {/* 粘性导航 */}
      <header className="sticky top-0 z-10 bg-[#EEF6F7]/95 backdrop-blur border-b border-teal-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go('sci-hero')} className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-sm">
            <AppIcon name="bolt" className="text-[16px]" />
          </span>
          <span className="font-bold text-sm text-slate-900">数理化互动实验台</span>
        </button>
        {!mobile && (
          <nav className="flex items-center gap-1 text-xs font-semibold text-teal-900">
            {([['sci-circuit', '电路实验'], ['sci-triangle', '三角形'], ['sci-formulas', '公式速查'], ['sci-quiz', '随堂小测']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="px-2.5 py-1 rounded-full hover:bg-teal-100/80">{label}</button>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">示例数据</span>
          <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-[11px] font-mono font-bold tabular-nums">I = {current.toFixed(2)}A</span>
        </div>
      </header>

      {/* Hero */}
      <section id="sci-hero" className="px-4 sm:px-5 pt-5 pb-4">
        <div className={`grid gap-4 items-center ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={mobile ? '' : 'col-span-7'}>
            <p className="text-[11px] font-bold tracking-wide text-teal-700 mb-1">欧姆定律 · 电功率 · 内角和（示例站点）</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">拖一拖滑杆，<br />公式自己算给你看</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">改电压、电阻看电流和灯泡亮度；拖三角形顶角验证内角和；实验数据可记录下来对比。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => go('sci-circuit')} className="px-4 py-2 rounded-full bg-teal-600 text-white text-xs font-bold shadow-sm hover:bg-teal-700 active:scale-95 transition-all">做电路实验</button>
              <button type="button" onClick={() => go('sci-quiz')} className="px-4 py-2 rounded-full bg-white border border-teal-300 text-teal-800 text-xs font-bold active:scale-95 transition-all">随堂小测</button>
            </div>
            <div className="flex gap-4 mt-4 text-center">
              {[[`${current.toFixed(2)}A`, '当前电流'], [`${power.toFixed(2)}W`, '灯泡功率'], [`${angleA + angleB + angleC}°`, '内角和']].map(([v, l]) => (
                <div key={l}><p className="font-extrabold text-slate-900 text-sm tabular-nums">{v}</p><p className="text-[10px] text-slate-500">{l}</p></div>
              ))}
            </div>
          </div>
          <div className={`${mobile ? '' : 'col-span-5'} rounded-3xl bg-gradient-to-br from-teal-100 via-cyan-50 to-indigo-50 border border-teal-200/70 p-5 flex flex-col items-center justify-center gap-2 text-center`}>
            <div className="w-16 h-16 rounded-full border-2 border-amber-400 flex items-center justify-center transition-all"
              style={{ backgroundColor: `rgba(250, 204, 21, ${0.15 + glow * 0.75})`, boxShadow: `0 0 ${Math.round(glow * 30)}px rgba(250, 204, 21, ${glow * 0.8})` }}>
              <AppIcon name="lightbulb" className="text-amber-800 text-[32px]" />
            </div>
            <p className="text-xs font-bold text-slate-900">U {voltage.toFixed(1)}V · R {resistance}Ω · I {current.toFixed(2)}A</p>
            <p className="text-[11px] text-teal-800/80">{notice}</p>
          </div>
        </div>
      </section>

      {/* 区块1 电路模拟器 */}
      <section id="sci-circuit" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-slate-900 mb-3">电路模拟器 · 欧姆定律</h4>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-2xl bg-white border border-teal-100 shadow-sm p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">灯泡亮度随电流变化</span>
              <span className="font-mono text-xs font-bold text-teal-700 tabular-nums">{current.toFixed(2)} A · {power.toFixed(2)} W</span>
            </div>
            <div className="flex items-center justify-center py-2">
              <div className="w-14 h-14 rounded-full border-2 border-amber-400 flex items-center justify-center transition-all"
                style={{ backgroundColor: `rgba(250, 204, 21, ${0.15 + glow * 0.75})`, boxShadow: `0 0 ${Math.round(glow * 26)}px rgba(250, 204, 21, ${glow * 0.8})` }}>
                <AppIcon name="lightbulb" className="text-amber-800 text-[28px]" />
              </div>
            </div>
            <p className={`text-[11px] rounded-lg px-2.5 py-1.5 border text-center ${current > 0.8 ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-teal-50 border-teal-100 text-teal-800'}`}>
              {current > 0.8 ? '电流偏大，真实实验里要注意灯泡额定值，别烧坏灯丝' : current < 0.2 ? '电流较小，灯泡只是微微发亮' : '电流适中，灯泡亮度正常'}
            </p>
            <label className="text-[11px] text-slate-600 flex flex-col gap-1">
              <span>电压 U：{voltage.toFixed(1)} V</span>
              <input type="range" min="1.5" max="12" step="0.5" value={voltage}
                onChange={(e) => { const v = Number(e.target.value); setVoltage(v); setNotice(`电压调到 ${v.toFixed(1)}V，电流变为 ${(v / resistance).toFixed(2)}A`); }}
                className="accent-teal-600 w-full" />
            </label>
            <label className="text-[11px] text-slate-600 flex flex-col gap-1">
              <span>电阻 R：{resistance} Ω</span>
              <input type="range" min="5" max="30" step="1" value={resistance}
                onChange={(e) => { const r = Number(e.target.value); setResistance(r); setNotice(`电阻调到 ${r}Ω，电流变为 ${(voltage / r).toFixed(2)}A`); }}
                className="accent-teal-600 w-full" />
            </label>
          </div>
          <div className="rounded-2xl bg-white border border-teal-100 shadow-sm p-4 flex flex-col gap-3">
            <p className="text-xs font-bold text-slate-800">一键预设实验</p>
            <div className="flex flex-col gap-2">
              {([
                ['微光', 3, 20, '低电压大电阻，灯泡微微亮'],
                ['正常发光', 6, 15, '课本常用数值，电流 0.40A'],
                ['强光（注意额定值）', 12, 10, '电流 1.20A，观察过载提示'],
              ] as const).map(([label, u, r, desc]) => (
                <button key={label} type="button" onClick={() => { setVoltage(u); setResistance(r); setNotice(`已载入「${label}」：U ${u}V、R ${r}Ω、I ${(u / r).toFixed(2)}A`); }}
                  className={`text-left rounded-xl border p-3 transition-all active:scale-[0.98] ${voltage === u && resistance === r ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-200' : 'border-slate-200 hover:border-teal-300'}`}>
                  <span className="text-xs font-bold text-slate-800">{label}</span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => {
              setLogs((prev) => [{ id: Date.now(), text: `U ${voltage.toFixed(1)}V · R ${resistance}Ω · I ${current.toFixed(2)}A · P ${power.toFixed(2)}W` }, ...prev]);
              setNotice('已把当前电路数据记到实验记录');
            }} className="px-3 py-2 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 active:scale-95 transition-all">记录这次实验数据</button>
          </div>
        </div>
      </section>

      {/* 区块2 三角形内角和 */}
      <section id="sci-triangle" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-slate-900 mb-3">三角形内角和</h4>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-2xl bg-white border border-indigo-100 shadow-sm p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">{triType}</span>
              <span className="font-mono text-[11px] text-indigo-700 tabular-nums">{angleA}° + {angleB}° + {angleC}° = 180°</span>
            </div>
            <div className="flex items-center justify-center py-1">
              <svg viewBox="0 0 180 110" className="w-44 h-28 max-w-full">
                <polygon points={`${90 + (angleA - 50) * 0.6},12 24,96 156,96`} fill="#E0E7FF" stroke="#4338CA" strokeWidth="2" />
                <text x="80" y="28" fontSize="10" fill="#312E81">{angleA}°</text>
                <text x="32" y="90" fontSize="10" fill="#312E81">{angleB}°</text>
                <text x="126" y="90" fontSize="10" fill="#312E81">{angleC}°</text>
              </svg>
            </div>
            <label className="text-[11px] text-slate-600 flex flex-col gap-1">
              <span>拖动顶角 ∠A：{angleA}°（∠C 自动 = {angleC}°）</span>
              <input type="range" min="25" max="95" step="1" value={angleA}
                onChange={(e) => { const a = Number(e.target.value); setAngleA(a); setNotice(`∠A ${a}°、∠B ${angleB}°，∠C 自动变为 ${180 - a - angleB}°`); }}
                className="accent-indigo-600 w-full" />
            </label>
            <label className="text-[11px] text-slate-600 flex flex-col gap-1">
              <span>拖动左下角 ∠B：{angleB}°</span>
              <input type="range" min="25" max="75" step="1" value={angleB}
                onChange={(e) => { const b = Number(e.target.value); setAngleB(b); setNotice(`∠B ${b}°，∠C 自动变为 ${180 - angleA - b}°`); }}
                className="accent-indigo-600 w-full" />
            </label>
          </div>
          <div className="rounded-2xl bg-white border border-indigo-100 shadow-sm p-4 flex flex-col gap-3">
            <p className="text-xs font-bold text-slate-800">试试特殊三角形</p>
            <div className="flex flex-col gap-2">
              {([
                ['等边三角形', 60, 60, '三个角都是 60°'],
                ['直角三角形', 90, 45, '顶角 90°，另外两个角 45°'],
                ['钝角三角形', 95, 40, '顶角大于 90°，第三个角只剩 45°'],
              ] as const).map(([label, a, b, desc]) => (
                <button key={label} type="button" onClick={() => { setAngleA(a); setAngleB(b); setNotice(`已载入${label}：${a}° + ${b}° + ${180 - a - b}° = 180°`); }}
                  className={`text-left rounded-xl border p-3 transition-all active:scale-[0.98] ${angleA === a && angleB === b ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300'}`}>
                  <span className="text-xs font-bold text-slate-800">{label}</span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">不管怎么拖，∠C 都会自动补齐到 180°——这就是内角和定理。</p>
          </div>
        </div>
      </section>

      {/* 区块3 公式速查与实验记录 */}
      <section id="sci-formulas" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <h4 className="font-bold text-sm text-slate-900 mb-1">公式速查</h4>
        <p className="text-[11px] text-slate-500 mb-3">点公式卡，下面会用当前实验数值代入算一遍。</p>
        <div className={`grid gap-2.5 mb-3 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {formulas.map((f) => (
            <button key={f.id} type="button" onClick={() => { setFormulaId(f.id); setNotice(`正在看「${f.name}」`); }}
              className={`text-left rounded-2xl border p-3 flex flex-col gap-1.5 transition-all active:scale-[0.98] ${formulaId === f.id ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-200' : 'bg-white border-slate-200 hover:border-teal-300'}`}>
              <span className="text-xs font-bold text-slate-800">{f.name}</span>
              <span className="font-mono text-sm font-bold text-teal-700">{f.expr}</span>
              <span className="text-[11px] text-slate-500 leading-relaxed">{f.desc}</span>
            </button>
          ))}
        </div>
        <div className={`grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-2xl bg-teal-700 text-white p-4">
            <p className="text-[11px] font-bold text-teal-200 mb-1">{formula.name} · 代入当前数值</p>
            <p className="font-mono text-sm font-bold tabular-nums">{formulaExample}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800">实验记录（{logs.length} 条）</p>
              {logs.length > 0 && (
                <button type="button" onClick={() => { setLogs([]); setNotice('实验记录已清空'); }} className="text-[11px] font-semibold text-rose-500 hover:underline">清空</button>
              )}
            </div>
            {logs.length === 0 ? (
              <div>
                <p className="text-[11px] text-slate-500 mb-2">还没有记录。调好电路后点「记录这次实验数据」。</p>
                <button type="button" onClick={() => go('sci-circuit')} className="px-3 py-1.5 rounded-full bg-teal-600 text-white text-[11px] font-bold active:scale-95 transition-all">去做实验</button>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto">
                {logs.map((log, i) => (
                  <div key={log.id} className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5">
                    <span className="text-[10px] font-bold text-teal-700 shrink-0">#{logs.length - i}</span>
                    <span className="flex-1 font-mono text-[11px] text-slate-700 tabular-nums">{log.text}</span>
                    <button type="button" onClick={() => setLogs((prev) => prev.filter((x) => x.id !== log.id))} className="text-[11px] font-semibold text-rose-500 shrink-0 hover:underline">删除</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 区块4 随堂小测 */}
      <section id="sci-quiz" className="px-4 sm:px-5 py-4 scroll-mt-14">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm text-slate-900">随堂小测</h4>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">第 {quizIdx + 1}/{quizQs.length} 题 · 答对 {quizScore} 题</span>
        </div>
        <div className="rounded-2xl bg-white border border-teal-100 shadow-sm p-4 flex flex-col gap-3">
          <p className="text-sm font-bold text-slate-900">{quiz.q}</p>
          <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {quiz.opts.map((opt, i) => {
              const isCorrect = quizPicked !== null && i === quiz.ans;
              const isWrong = quizPicked === i && i !== quiz.ans;
              return (
                <button key={opt} type="button" onClick={() => {
                  if (quizPicked !== null) return;
                  setQuizPicked(i);
                  if (quizDone[quizIdx]) { setNotice('这一题已经计过分啦，看看讲解就好'); return; }
                  setQuizDone((d) => ({ ...d, [quizIdx]: true }));
                  if (i === quiz.ans) { setQuizScore((s) => s + 1); setNotice('答对啦，公式用得很准'); }
                  else setNotice('再想想，正确答案已标绿');
                }} className={`p-2.5 rounded-xl text-xs font-bold text-left transition-all active:scale-[0.98] ${isCorrect ? 'bg-emerald-600 text-white' : isWrong ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-teal-400'}`}>
                  {String.fromCharCode(65 + i)}. {opt}{isCorrect ? ' ✓' : isWrong ? ' ✕' : ''}
                </button>
              );
            })}
          </div>
          {quizPicked !== null && (
            <p className={`text-[11px] rounded-lg px-2.5 py-1.5 border ${quizPicked === quiz.ans ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-amber-50 border-amber-100 text-amber-800'}`}>
              {quizPicked === quiz.ans ? '答对了！' : '正确答案已标绿。'}{quiz.why}
            </p>
          )}
          <div className="flex justify-end">
            <button type="button" onClick={() => { setQuizPicked(null); setQuizIdx((n) => (n + 1) % quizQs.length); }} className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 active:scale-95 transition-all">下一题 →</button>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="px-4 sm:px-5 py-5 mt-2 border-t border-teal-200/70 bg-white/60 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold text-xs text-slate-900">数理化互动实验台</span>
          <button type="button" onClick={() => go('sci-hero')} className="text-[11px] font-semibold text-teal-700 hover:underline">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          本页面为模板演示（示例数据）：实验数值与记录均为示例，只保存在当前页面，不接真实电路。联系老师（示例）：
          <a href="mailto:teacher@example.com" className="text-teal-700 font-semibold hover:underline">teacher@example.com</a>
        </p>
      </footer>
    </div>
  );
}
