import React, { useState } from 'react';
import { CRYSTAL_THEMES, CrystalCube3D, type CrystalThemeId } from '../CrystalCube3D';


/* ---------------- NEW: 海外脱口秀巡演站 ---------------- */
export function StandupComedianDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [jokeIdx, setJokeIdx] = useState(0);
  const [liked, setLiked] = useState<number[]>([]);
  const [showIdx, setShowIdx] = useState(0);
  const [tier, setTier] = useState<'看台' | '内场' | 'VIP 前排'>('内场');
  const [qty, setQty] = useState(2);
  const [locked, setLocked] = useState<string | null>(null);
  const [faq, setFaq] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isMobile = deviceMode === 'mobile';

  const jokes = [
    '「在伦敦打车就像找前任复合——起步价很高，而且永远绕路。」',
    '「AI 抢不走脱口秀演员的工作，因为机器人还没学会在冷场时强颜欢笑。」',
    '「我爸问我什么时候找份正经工作，我说我现在每天逗笑 800 个人，比他公司年会管用。」',
    '「健身房最贵的不是年卡，是你办完卡之后那份心安理得。」',
  ];
  const shows = [
    { city: 'New York', venue: 'Beacon Theatre', date: '10/18 周六 20:00', status: '余票紧张', left: 14 },
    { city: 'London', venue: 'Hammersmith Apollo', date: '10/25 周六 19:30', status: '可购票', left: 86 },
    { city: 'Chicago', venue: 'Chicago Theatre', date: '11/01 周六 20:00', status: '可购票', left: 52 },
    { city: 'Toronto', venue: 'Massey Hall', date: '11/08 周六 20:00', status: '可购票', left: 64 },
    { city: 'Sydney', venue: 'Enmore Theatre', date: '11/22 周六 19:30', status: '余票紧张', left: 9 },
    { city: 'Berlin', venue: 'Admiralspalast', date: '12/06 周六 20:00', status: '即将开票', left: 0 },
  ];
  const tiers = [
    { name: '看台' as const, price: 45, note: '高层俯瞰全场' },
    { name: '内场' as const, price: 75, note: '正对舞台中区' },
    { name: 'VIP 前排' as const, price: 120, note: '前 5 排 + 签名海报' },
  ];
  const show = shows[showIdx];
  const unit = tiers.find((t) => t.name === tier)!.price;
  const total = unit * qty;
  const faqs = [
    { q: '演出是英文还是中文？', a: '全英文演出，现场大屏提供中英双语字幕，梗的节奏不打折。' },
    { q: '可以退票或转票吗？', a: '开演前 7 天可免费转赠给朋友；退票收取 10% 手续费（示例规则）。' },
    { q: '未成年人能入场吗？', a: '建议 16 岁以上，内容含成人向幽默；16–18 岁需成人陪同。' },
    { q: '演出时长多久？', a: '约 90 分钟无中场，含 15 分钟 Crowd Work 即兴互动。' },
  ];

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const navBtn = 'px-2 py-1 rounded-full text-[10.5px] font-semibold text-amber-100/80 hover:bg-amber-500/20 hover:text-amber-200 transition-colors';

  return (
    <div ref={rootRef} className="w-full h-full bg-[#110D0A] text-[#F7F1E8] overflow-y-auto relative">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-10 bg-[#110D0A]/95 backdrop-blur border-b border-amber-500/20 px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <span className="font-serif text-sm tracking-wide text-amber-200">ALEXEI VOLKOV</span>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>首页</button>
          <button type="button" className={navBtn} onClick={() => goto('jokes')}>段子</button>
          <button type="button" className={navBtn} onClick={() => goto('tickets')}>巡演购票</button>
          <button type="button" className={navBtn} onClick={() => goto('about')}>专场介绍</button>
          <button type="button" className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-bold hover:bg-amber-300" onClick={() => goto('contact')}>包场邀约</button>
        </nav>
      </div>

      {/* Hero */}
      <section data-sec="hero" className="px-4 pt-5 pb-4 flex flex-col gap-3 scroll-mt-12">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] text-amber-100/80">示例站点 · 虚构演员与场次</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px]">● LIVE 巡演中</span>
        </div>
        <h3 className="font-serif text-3xl leading-tight">把冷场，<span className="text-amber-300">讲成全场最热的地方。</span></h3>
        <p className="text-xs text-amber-100/70 leading-relaxed max-w-xl">Stand-Up Comedy · World Tour 2027。90 分钟全英文专场 + 双语字幕，6 城巡演进行中，Crowd Work 即兴互动每场都不重样。</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => goto('tickets')} className="px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">选场次抢票</button>
          <button type="button" onClick={() => goto('jokes')} className="px-3.5 py-1.5 rounded-full border border-amber-400/50 text-amber-200 text-xs font-bold hover:bg-amber-500/15">先听个段子</button>
        </div>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-3' : 'grid-cols-3 max-w-lg'}`}>
          {[{ n: '6 城', l: '本轮巡演' }, { n: '90 分钟', l: '无中场专场' }, { n: '4.9', l: '观众评分（示例）' }].map((s) => (
            <div key={s.l} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <p className="text-base font-bold text-amber-300">{s.n}</p>
              <p className="text-[10px] text-amber-100/60">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 段子 */}
      <section data-sec="jokes" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">热门 Crowd Work 现场摘录</h4>
        <div className="rounded-xl bg-[#1C1611] border border-amber-400/20 p-4 flex flex-col gap-3">
          <p className="text-[10px] font-mono text-amber-400">段子 {jokeIdx + 1} / {jokes.length}</p>
          <p className="text-sm leading-relaxed text-amber-50">{jokes[jokeIdx]}</p>
          <div className="flex gap-2 flex-wrap">
            <button type="button" onClick={() => setJokeIdx((i) => (i + 1) % jokes.length)} className="px-3 py-1.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold hover:bg-amber-300">换个段子哈哈一下</button>
            <button type="button" onClick={() => setLiked((prev) => (prev.includes(jokeIdx) ? prev.filter((i) => i !== jokeIdx) : [...prev, jokeIdx]))}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${liked.includes(jokeIdx) ? 'bg-rose-500 text-white border-rose-500' : 'border-amber-400/50 text-amber-200 hover:bg-amber-500/15'}`}>
              {liked.includes(jokeIdx) ? '♥ 已收藏这个梗' : '♡ 收藏这个梗'}
            </button>
          </div>
          {liked.length > 0 && <p className="text-[10.5px] text-amber-100/60">已收藏 {liked.length} 个段子，现场可能会听到加长版。</p>}
        </div>
      </section>

      {/* 巡演购票：选场次 + 票档 + 张数 + 锁座 */}
      <section data-sec="tickets" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">巡演场次与购票</h4>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {shows.map((s, i) => (
            <button key={s.city} type="button" onClick={() => { setShowIdx(i); setLocked(null); }}
              className={`text-left rounded-lg border p-3 flex flex-col gap-1 transition-colors ${i === showIdx ? 'bg-amber-400/15 border-amber-300/70' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
              <span className="font-mono text-[10px] text-amber-300">{s.date} · {s.status}{s.left > 0 ? ` · 余 ${s.left} 张` : ''}</span>
              <span className="text-xs font-bold">{s.city}</span>
              <span className="text-[10.5px] text-amber-100/60">{s.venue}</span>
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-[#1C1611] border border-amber-400/20 p-4 flex flex-col gap-3">
          <p className="text-xs font-bold">已选：{show.city} · {show.venue} · {show.date}</p>
          <div className="flex gap-1.5 flex-wrap">
            {tiers.map((t) => (
              <button key={t.name} type="button" onClick={() => { setTier(t.name); setLocked(null); }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${tier === t.name ? 'bg-amber-400 text-slate-950 border-amber-400' : 'border-white/20 text-amber-100 hover:border-amber-400/60'}`}>
                {t.name} ${t.price} · {t.note}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[11px] text-amber-100/70">张数</span>
            <button type="button" aria-label="减少张数" onClick={() => { setQty((q) => Math.max(1, q - 1)); setLocked(null); }} className="w-7 h-7 rounded-full bg-white/10 font-bold hover:bg-white/20">−</button>
            <span className="font-mono text-sm font-bold w-6 text-center">{qty}</span>
            <button type="button" aria-label="增加张数" onClick={() => { setQty((q) => Math.min(8, q + 1)); setLocked(null); }} className="w-7 h-7 rounded-full bg-white/10 font-bold hover:bg-white/20">+</button>
            <span className="text-xs text-amber-100/70">合计 <span className="text-amber-300 font-bold text-sm">${total}</span>（示例价）</span>
          </div>
          {show.left === 0 ? (
            <button type="button" onClick={() => copyText('wait', `想加入 ${show.city} ${show.date} 开票提醒名单`)}
              className="self-start px-3.5 py-1.5 rounded-full bg-white/10 border border-amber-400/50 text-amber-200 text-xs font-bold hover:bg-amber-500/15">
              {copied === 'wait' ? '提醒文案已复制 ✓' : '本场未开票 · 复制开票提醒文案'}
            </button>
          ) : locked ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1.5 rounded-full bg-emerald-400 text-slate-950 text-xs font-bold">已锁座占位 ✓ {locked}</span>
              <button type="button" onClick={() => setLocked(null)} className="px-3 py-1.5 rounded-full border border-white/25 text-xs font-bold hover:bg-white/10">取消锁座</button>
            </div>
          ) : (
            <button type="button" onClick={() => setLocked(`${show.city} ${tier} × ${qty} · $${total}`)}
              className="self-start px-3.5 py-1.5 rounded-full bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400">
              锁座占位（示例，不扣款）
            </button>
          )}
        </div>
      </section>

      {/* 专场介绍 + 评价 */}
      <section data-sec="about" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">这场专场讲什么</h4>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            { t: '移民与口音', d: '在三种语言之间切换的人生，误会比笑话先到。' },
            { t: 'AI 与打工人', d: '机器人抢不走的工作清单，脱口秀演员排第几？' },
            { t: 'Crowd Work', d: '现场抓观众聊天，今晚的梗只属于今晚。' },
          ].map((c) => (
            <div key={c.t} className="rounded-lg bg-white/5 border border-white/10 p-3">
              <p className="text-xs font-bold text-amber-200">{c.t}</p>
              <p className="mt-1 text-[11px] text-amber-100/70 leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-[#1C1611] border border-amber-400/20 p-4">
          <p className="text-xs italic leading-relaxed text-amber-50">「笑到邻座陌生人跟我击掌。字幕跟得上，梗也跟得上。」</p>
          <p className="mt-1.5 text-[10.5px] text-amber-100/50">—— 伦敦场观众留言（示例评价）</p>
        </div>
      </section>

      {/* FAQ */}
      <section data-sec="faq" className="px-4 py-3 flex flex-col gap-2 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">乐迷问答</h4>
        {faqs.map((f, i) => (
          <div key={f.q} className="rounded-lg bg-white/5 border border-white/10 overflow-hidden">
            <button type="button" onClick={() => setFaq(faq === i ? -1 : i)} className="w-full text-left px-3 py-2.5 text-xs font-bold flex items-center justify-between gap-2">
              {f.q}<span className="text-amber-300">{faq === i ? '−' : '+'}</span>
            </button>
            {faq === i && <p className="px-3 pb-3 text-[11px] text-amber-100/75 leading-relaxed">{f.a}</p>}
          </div>
        ))}
      </section>

      {/* 页脚联系 */}
      <footer data-sec="contact" className="mt-2 bg-[#1C1611] border-t border-amber-500/20 px-4 py-4 flex flex-col gap-2.5 scroll-mt-12">
        <p className="font-serif text-base text-amber-200">包场 / 商演邀约</p>
        <p className="text-xs text-amber-100/70">经纪邮箱 booking@alexei-volkov.example · 企业年会与剧场包场均可聊</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => copyText('mail', 'booking@alexei-volkov.example')} className="px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">
            {copied === 'mail' ? '已复制邮箱 ✓' : '复制经纪邮箱'}
          </button>
          <button type="button" onClick={() => copyText('inquiry', '您好，想邀约 Alexei Volkov 脱口秀演出。活动城市/日期：___，观众规模：___，时长需求：___。期待报价，谢谢！')}
            className="px-3.5 py-1.5 rounded-full border border-amber-400/50 text-amber-200 text-xs font-bold hover:bg-amber-500/15">
            {copied === 'inquiry' ? '邀约模板已复制 ✓' : '复制包场邀约模板'}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded-full border border-white/25 text-xs font-bold hover:bg-white/10">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-amber-100/40">示例站点 · 虚构演员、场次与票价，仅作模板演示 · ALEXEI VOLKOV World Tour</p>
      </footer>
    </div>
  );
}

/* ---------------- NEW: 深夜播客脱口秀 ---------------- */
export function PodcastTalkshowDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const episodes = [
    { num: 'EP 247', title: '建筑与未来城市漫谈', guest: 'Aisha Khan', role: '城市建筑师', dur: '52:10', cat: '城市', notes: '从 15 分钟生活圈聊到夜里还亮着灯的写字楼：城市到底为谁而建？' },
    { num: 'EP 246', title: '凌晨三点还在写代码的人', guest: 'Kenji Tanaka', role: '独立开发者', dur: '44:28', cat: '科技', notes: '远程工作、开源倦怠，以及为什么深夜的代码总在早上被重写。' },
    { num: 'EP 245', title: '喜剧演员如何克服冷场', guest: 'Marcus Cole', role: '脱口秀演员', dur: '61:05', cat: '喜剧', notes: '冷场 8 秒的体感时长、救场话术，和把失败写进新段子的方法。' },
    { num: 'EP 244', title: '一家深夜食堂的菜单哲学', guest: 'Yuki Mori', role: '主厨', dur: '38:42', cat: '生活', notes: '只卖 6 道菜的小店如何活了 20 年：少即是多的经营学。' },
    { num: 'EP 243', title: 'AI 主播会取代真人对谈吗', guest: 'Priya Nair', role: '语音产品经理', dur: '49:17', cat: '科技', notes: '合成语音的温度边界，以及听众到底在为什么付费。' },
    { num: 'EP 242', title: '搬到小城市之后的生活账', guest: 'Tom Becker', role: '纪录片导演', dur: '55:03', cat: '生活', notes: '房租减半、通勤归零之后，新的焦虑从哪里来。' },
  ];
  const [ep, setEp] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [filter, setFilter] = useState<'全部' | '科技' | '喜剧' | '生活' | '城市'>('全部');
  const [favs, setFavs] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isMobile = deviceMode === 'mobile';

  const durSec = (d: string) => {
    const [m, s] = d.split(':').map(Number);
    return m * 60 + s;
  };
  const fmt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const total = durSec(episodes[ep].dur);

  React.useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setPos((p) => {
        const next = p + speed;
        if (next >= total) {
          setPlaying(false);
          return total;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [playing, speed, total]);

  const playEp = (idx: number) => {
    setEp(idx);
    setPos(0);
    setPlaying(true);
  };
  const shown = filter === '全部' ? episodes : episodes.filter((e) => e.cat === filter);

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const downloadNotes = () => {
    const e = episodes[ep];
    const text = `The Late Night Conversation（示例播客）\n${e.num} ${e.title}\n嘉宾：${e.guest}（${e.role}）· 时长 ${e.dur}\n\n本期提要：${e.notes}`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${e.num.replace(' ', '-').toLowerCase()}-notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setCopied('notes');
    setTimeout(() => setCopied(null), 1600);
  };
  const navBtn = 'px-2 py-1 rounded-full text-[10.5px] font-semibold text-teal-100/80 hover:bg-teal-400/15 hover:text-amber-200 transition-colors';

  return (
    <div ref={rootRef} className="w-full h-full bg-[#0C1A1D] text-white overflow-y-auto relative">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-10 bg-[#0C1A1D]/95 backdrop-blur border-b border-teal-400/20 px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <span className="font-serif text-sm text-amber-200">The Late Night Conversation</span>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>首页</button>
          <button type="button" className={navBtn} onClick={() => goto('player')}>正在播放</button>
          <button type="button" className={navBtn} onClick={() => goto('episodes')}>节目列表</button>
          <button type="button" className={navBtn} onClick={() => goto('host')}>主播</button>
          <button type="button" className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-bold hover:bg-amber-300" onClick={() => goto('contact')}>订阅</button>
        </nav>
      </div>

      {/* Hero */}
      <section data-sec="hero" className="px-4 pt-5 pb-4 flex flex-col gap-3 scroll-mt-12">
        <span className="inline-block self-start px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] text-teal-100/80">示例站点 · 虚构播客与嘉宾</span>
        <h3 className="font-serif text-3xl leading-tight">城市睡了，<span className="text-amber-300">对话才刚刚开始。</span></h3>
        <p className="text-xs text-teal-100/70 leading-relaxed max-w-xl">Elias Thorne 深夜对谈播客 · 每周三、周日晚 23:00 更新。每期一位嘉宾，聊城市、科技、喜剧和深夜里的人生账。</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => { goto('player'); setPlaying(true); }} className="px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">▶ 播放最新一期</button>
          <button type="button" onClick={() => goto('episodes')} className="px-3.5 py-1.5 rounded-full border border-teal-300/50 text-teal-100 text-xs font-bold hover:bg-teal-400/15">浏览往期节目</button>
        </div>
        <div className="grid grid-cols-3 gap-2 max-w-lg">
          {[{ n: '247 期', l: '已更新节目' }, { n: '每周 2 更', l: '周三 / 周日' }, { n: '38–61 分', l: '单期时长' }].map((s) => (
            <div key={s.l} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <p className="text-base font-bold text-amber-300">{s.n}</p>
              <p className="text-[10px] text-teal-100/60">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 播放器：播放/暂停、进度拖动、倍速、上下期 */}
      <section data-sec="player" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">正在播放</h4>
        <div className="rounded-xl bg-[#13292D] border border-teal-400/20 p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-amber-200">{episodes[ep].num} · {episodes[ep].title}</p>
              <p className="mt-0.5 text-[11px] text-teal-100/75">嘉宾：{episodes[ep].guest}（{episodes[ep].role}）· {episodes[ep].cat}</p>
            </div>
            <button type="button" onClick={() => setFavs((prev) => (prev.includes(episodes[ep].num) ? prev.filter((n) => n !== episodes[ep].num) : [...prev, episodes[ep].num]))}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-colors ${favs.includes(episodes[ep].num) ? 'bg-rose-500 text-white border-rose-500' : 'border-teal-300/50 text-teal-100 hover:bg-teal-400/15'}`}>
              {favs.includes(episodes[ep].num) ? '♥ 已收藏' : '♡ 收藏本期'}
            </button>
          </div>
          <div className="h-12 flex items-end gap-1 px-1">
            {Array.from({ length: 28 }).map((_, i) => (
              <span key={i} className={`flex-1 rounded-full bg-gradient-to-t from-teal-400 to-amber-300 ${playing ? 'anim-eq-bar' : ''}`}
                style={{ height: `${28 + ((i * 23) % 72)}%`, animationDelay: `${(i * 90) % 900}ms`, opacity: (i + 1) / 28 <= pos / total ? 1 : 0.35 }} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-teal-200/80 w-10">{fmt(pos)}</span>
            <input type="range" min={0} max={total} value={Math.floor(pos)} aria-label="播放进度"
              onChange={(e) => setPos(Number(e.target.value))} className="flex-1 accent-amber-400" />
            <span className="font-mono text-[10px] text-teal-200/80 w-10 text-right">{episodes[ep].dur}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={() => playEp((ep - 1 + episodes.length) % episodes.length)} className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-bold hover:bg-white/20">⏮ 上一期</button>
            <button type="button" onClick={() => { if (pos >= total) setPos(0); setPlaying((p) => !p); }} className="px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">
              {playing ? '⏸ 暂停' : pos >= total ? '↺ 重新播放' : '▶ 播放'}
            </button>
            <button type="button" onClick={() => playEp((ep + 1) % episodes.length)} className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-bold hover:bg-white/20">下一期 ⏭</button>
            <div className="flex gap-1 ml-auto">
              {[1, 1.5, 2].map((s) => (
                <button key={s} type="button" onClick={() => setSpeed(s)}
                  className={`px-2 py-1 rounded-full text-[10.5px] font-bold ${speed === s ? 'bg-teal-400 text-slate-950' : 'bg-white/10 text-teal-100 hover:bg-white/20'}`}>
                  {s}×
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-teal-100/75 leading-relaxed">本期提要：{episodes[ep].notes}</p>
          <button type="button" onClick={downloadNotes} className="self-start px-3 py-1.5 rounded-full border border-teal-300/50 text-teal-100 text-[11px] font-bold hover:bg-teal-400/15">
            {copied === 'notes' ? '提要已下载 ✓' : '下载本期提要'}
          </button>
        </div>
      </section>

      {/* 节目列表：分类筛选 + 点选播放 */}
      <section data-sec="episodes" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">往期节目</h4>
        <div className="flex gap-1.5 flex-wrap">
          {(['全部', '科技', '喜剧', '生活', '城市'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-colors ${filter === c ? 'bg-amber-400 text-slate-950 border-amber-400' : 'border-white/20 text-teal-100 hover:border-amber-300/60'}`}>
              {c}
            </button>
          ))}
          {favs.length > 0 && <span className="px-2.5 py-1 text-[10.5px] text-rose-300">♥ 已收藏 {favs.length} 期</span>}
        </div>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {shown.map((item) => {
            const idx = episodes.indexOf(item);
            return (
              <button key={item.num} type="button" onClick={() => { playEp(idx); goto('player'); }}
                className={`p-3 rounded-lg text-left border transition-colors flex flex-col gap-1 ${idx === ep ? 'bg-amber-400/15 border-amber-300/60' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                <span className="font-mono text-[10px] text-amber-300">{item.num} · {item.cat} · {item.dur}{favs.includes(item.num) ? ' · ♥' : ''}</span>
                <span className="text-xs font-bold leading-snug">{item.title}</span>
                <span className="text-[10.5px] text-teal-100/60">嘉宾 {item.guest}</span>
                <span className="text-[10.5px] font-bold text-teal-200">{idx === ep ? (playing ? '♪ 播放中' : '已选中 · 点播放继续') : '▶ 点选播放'}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 主播与嘉宾 */}
      <section data-sec="host" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base text-amber-200">主播与常驻嘉宾</h4>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            { name: 'Elias Thorne', role: '主播', d: '前深夜电台 DJ，相信最好的问题都出现在第 40 分钟之后。' },
            { name: 'Aisha Khan', role: '城市议题常驻', d: '建筑师，负责把宏大规划翻译成普通人的日常。' },
            { name: 'Marcus Cole', role: '喜剧议题常驻', d: '脱口秀演员，深夜笑点的质检员。' },
          ].map((p) => (
            <div key={p.name} className="rounded-lg bg-white/5 border border-white/10 p-3">
              <p className="text-xs font-bold text-amber-200">{p.name}</p>
              <p className="text-[10px] text-teal-300">{p.role}</p>
              <p className="mt-1 text-[11px] text-teal-100/70 leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-[#13292D] border border-teal-400/20 p-4">
          <p className="text-xs italic leading-relaxed">「这是我睡前唯一舍不得开倍速的节目——停顿里都有东西。」</p>
          <p className="mt-1.5 text-[10.5px] text-teal-100/50">—— 听众留言（示例评价）</p>
        </div>
      </section>

      {/* 页脚订阅联系 */}
      <footer data-sec="contact" className="mt-2 bg-[#13292D] border-t border-teal-400/20 px-4 py-4 flex flex-col gap-2.5 scroll-mt-12">
        <p className="font-serif text-base text-amber-200">订阅与投稿</p>
        <p className="text-xs text-teal-100/70">听众信箱 letters@latenight.example · 想当嘉宾或推荐选题都欢迎来信</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => copyText('rss', 'https://latenight.example/feed.xml')} className="px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">
            {copied === 'rss' ? 'RSS 地址已复制 ✓' : '复制 RSS 订阅地址'}
          </button>
          <button type="button" onClick={() => copyText('mail', 'letters@latenight.example')} className="px-3.5 py-1.5 rounded-full border border-teal-300/50 text-teal-100 text-xs font-bold hover:bg-teal-400/15">
            {copied === 'mail' ? '已复制信箱 ✓' : '复制听众信箱'}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded-full border border-white/25 text-xs font-bold hover:bg-white/10">回到顶部 ↑</button>
        </div>
        <p className="text-[10px] text-teal-100/40">示例站点 · 虚构播客、嘉宾与节目，仅作模板演示 · The Late Night Conversation</p>
      </footer>
    </div>
  );
}

/* ---------------- NEW: 命令行交互简历 ---------------- */
export function TerminalResumeDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const cmds: Record<string, string[]> = {
    whoami: ['Lex · 全栈开发者 & 创意前端工程师', '擅长把冰冷的功能做成有体温、有动效的网页。'],
    experience: ['├─ 2021-至今 · Studio Form · 高级前端负责人', '├─ 2019-2021 · InnoLabs · 全栈工程师', '└─ 2017-2019 · PixelCore · UI 动效开发'],
    skills: ['React / TypeScript / Tailwind / WebGL / Node.js', '审美在线 · 性能洁癖 · 乐于写好玩的小工具'],
    projects: ['├─ Nebula Dashboard · 实时数据可视化平台', '├─ Pocket Studio · 浏览器里的音乐合成器', '└─ Type Garden · 交互式排版实验场'],
    contact: ['Email: lex@terminal.dev', 'GitHub: github.com/lex-creative'],
    fun: ['☕ 每天 3 杯手冲 | 🎸 周末弹木吉他 | 🐱 一只叫 Pixel 的橘猫'],
    help: ['可用命令：whoami / experience / skills / projects / contact / fun / clear', '也可以点上方按钮，或在下方输入框敲命令回车。'],
  };
  const [active, setActive] = useState<string>('whoami');
  const [log, setLog] = useState<{ cmd: string; lines: string[] }[]>([{ cmd: 'whoami', lines: cmds.whoami }]);
  const [input, setInput] = useState('');
  const [projFilter, setProjFilter] = useState<'全部' | '数据' | '创意' | '工具'>('全部');
  const [pickedProj, setPickedProj] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isMobile = deviceMode === 'mobile';

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setLog([]);
      setActive('clear');
      return;
    }
    const lines = cmds[cmd] ?? [`command not found: ${cmd}`, '敲 help 看看能用什么命令。'];
    setActive(cmd);
    setLog((prev) => [...prev.slice(-5), { cmd, lines }]);
  };

  const projects = [
    { title: 'Nebula Dashboard', cat: '数据' as const, stack: 'React · WebSocket · D3', note: '10 万级实时数据点流畅渲染，首屏 0.8s，服务 40+ 运营团队。' },
    { title: 'Pocket Studio', cat: '创意' as const, stack: 'Web Audio · Canvas', note: '浏览器里的音乐合成器，上线首月 12 万次演奏。' },
    { title: 'Type Garden', cat: '创意' as const, stack: 'WebGL · GLSL', note: '交互式排版实验场，入选年度创意网站提名。' },
    { title: 'Snippet Vault', cat: '工具' as const, stack: 'TypeScript · IndexedDB', note: '离线优先的代码片段库，同步冲突自动合并。' },
    { title: 'Form Forge', cat: '工具' as const, stack: 'React · Zod', note: '拖拽生成表单与校验逻辑，团队表单开发提速 3 倍。' },
    { title: 'Pulse Board', cat: '数据' as const, stack: 'Node.js · Redis', note: '团队健康度看板，把会议时长变成可讨论的数据。' },
  ];
  const shownProjects = projFilter === '全部' ? projects : projects.filter((p) => p.cat === projFilter);

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const downloadCv = () => {
    const text = 'Lex · 全栈开发者 & 创意前端工程师（示例简历，虚构人物）\n技能：React / TypeScript / Tailwind / WebGL / Node.js\n经历：Studio Form 高级前端负责人（2021-至今）\n联系：lex@terminal.dev';
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lex-terminal-cv.txt';
    a.click();
    URL.revokeObjectURL(url);
    setCopied('cv');
    setTimeout(() => setCopied(null), 1600);
  };
  const navBtn = 'px-2 py-1 rounded text-[10.5px] text-emerald-200/80 hover:bg-emerald-400/15 hover:text-emerald-200 transition-colors';

  return (
    <div ref={rootRef} className="w-full h-full bg-[#0B0F14] text-emerald-300 font-mono overflow-y-auto relative text-xs">
      {/* 粘性导航（终端标题栏） */}
      <div className="sticky top-0 z-10 bg-[#0B0F14]/95 backdrop-blur border-b border-white/10 px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-1.5 text-[10.5px] text-slate-400">lex@portfolio:~</span>
        </span>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>~/home</button>
          <button type="button" className={navBtn} onClick={() => goto('terminal')}>~/terminal</button>
          <button type="button" className={navBtn} onClick={() => goto('projects')}>~/projects</button>
          <button type="button" className={navBtn} onClick={() => goto('stack')}>~/stack</button>
          <button type="button" className="px-2.5 py-1 rounded bg-emerald-400 text-slate-950 text-[10.5px] font-bold hover:bg-emerald-300" onClick={() => goto('contact')}>$ contact</button>
        </nav>
      </div>

      {/* Hero */}
      <section data-sec="hero" className="px-4 pt-5 pb-4 flex flex-col gap-3 scroll-mt-12">
        <span className="inline-block self-start px-2 py-0.5 rounded border border-emerald-500/40 text-[10px] text-emerald-200/80"># 示例站点 · 虚构人物 Lex</span>
        <h3 className="text-2xl leading-tight text-slate-50 font-sans font-bold">把冰冷的功能，做成<span className="text-emerald-300">有体温的网页。</span></h3>
        <p className="text-slate-400 leading-relaxed max-w-xl">全栈开发者 &amp; 创意前端工程师，8 年经验。下方终端可以直接敲命令，也可以往下滚动看项目与技能。</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => goto('terminal')} className="px-3.5 py-1.5 rounded bg-emerald-400 text-slate-950 text-xs font-bold hover:bg-emerald-300">$ 打开终端试试</button>
          <button type="button" onClick={() => goto('projects')} className="px-3.5 py-1.5 rounded border border-emerald-500/50 text-emerald-200 text-xs font-bold hover:bg-emerald-400/10">$ ls projects/</button>
        </div>
        <div className="grid grid-cols-3 gap-2 max-w-lg">
          {[{ n: '8 年', l: '开发经验' }, { n: '30+', l: '上线项目' }, { n: '0.8s', l: '代表作首屏' }].map((s) => (
            <div key={s.l} className="rounded-lg bg-[#111822] border border-emerald-500/20 px-3 py-2">
              <p className="text-base font-bold text-emerald-300">{s.n}</p>
              <p className="text-[10px] text-slate-500">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 终端：按钮 + 真输入命令 + 历史日志 */}
      <section data-sec="terminal" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="text-slate-100 font-bold">$ ./interactive-resume</h4>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(cmds).map((k) => (
            <button key={k} type="button" onClick={() => run(k)}
              className={`px-2.5 py-1 rounded text-[10.5px] transition-colors ${active === k ? 'bg-emerald-400 text-slate-950 font-bold' : 'bg-white/10 text-emerald-200 hover:bg-white/15'}`}>
              $ {k}
            </button>
          ))}
          <button type="button" onClick={() => run('clear')} className="px-2.5 py-1 rounded text-[10.5px] bg-white/10 text-rose-300 hover:bg-white/15">$ clear</button>
        </div>
        <div className="rounded-xl bg-[#111822] border border-emerald-500/20 p-3.5 flex flex-col gap-2 leading-relaxed max-h-72 overflow-y-auto">
          {log.length === 0 && <p className="text-slate-500">终端已清空。敲 help 或点上方按钮重新开始 _</p>}
          {log.map((entry, i) => (
            <div key={`${entry.cmd}-${i}`} className="flex flex-col gap-0.5">
              <p className="text-amber-300">lex@portfolio:~$ {entry.cmd}</p>
              {entry.lines.map((line) => (
                <p key={line} className="text-slate-100">{line}</p>
              ))}
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
            setInput('');
          }}
          className="flex items-center gap-2 rounded-lg bg-[#111822] border border-emerald-500/30 px-3 py-2"
        >
          <span className="text-amber-300 shrink-0">lex@portfolio:~$</span>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="输入命令，如 projects / fun / help，回车执行"
            aria-label="终端命令输入" className="flex-1 min-w-0 bg-transparent outline-none text-slate-100 placeholder:text-slate-600" />
          <button type="submit" className="shrink-0 px-3 py-1 rounded bg-emerald-400 text-slate-950 text-[11px] font-bold hover:bg-emerald-300">运行</button>
        </form>
      </section>

      {/* 项目：分类筛选 + 点选详情 */}
      <section data-sec="projects" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="text-slate-100 font-bold">$ ls projects/ <span className="text-slate-500 font-normal">--filter</span></h4>
        <div className="flex gap-1.5 flex-wrap">
          {(['全部', '数据', '创意', '工具'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setProjFilter(c)}
              className={`px-2.5 py-1 rounded text-[10.5px] font-bold transition-colors ${projFilter === c ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-emerald-200 hover:bg-white/15'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {shownProjects.map((p) => (
            <button key={p.title} type="button" onClick={() => setPickedProj(pickedProj === p.title ? null : p.title)}
              className={`text-left rounded-lg bg-[#111822] border p-3 flex flex-col gap-1 transition-colors ${pickedProj === p.title ? 'border-emerald-300' : 'border-emerald-500/20 hover:border-emerald-400/60'}`}>
              <span className="text-[10px] text-amber-300">{p.cat} · {p.stack}</span>
              <span className="text-slate-50 font-bold font-sans">{p.title}</span>
              {pickedProj === p.title && <span className="text-[11px] text-slate-400 leading-relaxed font-sans">{p.note}</span>}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-600"># 点任意项目卡展开成果说明，再点一次收起</p>
      </section>

      {/* 技能栈 + 经历 */}
      <section data-sec="stack" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="text-slate-100 font-bold">$ cat stack.json</h4>
        <div className="rounded-xl bg-[#111822] border border-emerald-500/20 p-4 space-y-2">
          {[
            { name: 'React / TS', pct: 94 },
            { name: 'WebGL 动效', pct: 85 },
            { name: 'Node.js', pct: 80 },
            { name: '性能优化', pct: 88 },
          ].map((sk) => (
            <div key={sk.name} className="flex items-center gap-2">
              <span className="w-24 text-[11px] text-slate-300 shrink-0">{sk.name}</span>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${sk.pct}%` }} />
              </div>
              <span className="text-[10px] text-slate-500">{sk.pct}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          {[
            { y: '2021—今', t: 'Studio Form · 高级前端负责人', d: '带 5 人小组交付品牌站与数据产品线。' },
            { y: '2019—2021', t: 'InnoLabs · 全栈工程师', d: '从 API 到动效一手包办，练就全栈手感。' },
            { y: '2017—2019', t: 'PixelCore · UI 动效开发', d: '把设计稿的每一帧都还原到像素级。' },
          ].map((e) => (
            <div key={e.y} className="flex gap-3 bg-[#111822] border border-white/5 rounded-lg px-3 py-2.5">
              <span className="text-[10.5px] font-bold text-amber-300 shrink-0 pt-0.5">{e.y}</span>
              <div>
                <p className="text-slate-100 font-bold font-sans">{e.t}</p>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">{e.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 页脚联系 */}
      <footer data-sec="contact" className="mt-2 bg-[#111822] border-t border-emerald-500/20 px-4 py-4 flex flex-col gap-2.5 scroll-mt-12">
        <p className="text-slate-50 font-bold font-sans text-base">$ ./hire-me --now</p>
        <p className="text-slate-400">lex@terminal.dev · 开放远程全职与创意项目合作</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => copyText('mail', 'lex@terminal.dev')} className="px-3.5 py-1.5 rounded bg-emerald-400 text-slate-950 text-xs font-bold hover:bg-emerald-300">
            {copied === 'mail' ? '已复制邮箱 ✓' : '复制邮箱'}
          </button>
          <button type="button" onClick={downloadCv} className="px-3.5 py-1.5 rounded border border-emerald-500/50 text-emerald-200 text-xs font-bold hover:bg-emerald-400/10">
            {copied === 'cv' ? '简历已下载 ✓' : '下载一页简历'}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded border border-white/20 text-slate-300 text-xs font-bold hover:bg-white/10">cd ~ ↑</button>
        </div>
        <p className="text-[10px] text-slate-600"># 示例站点 · 虚构人物与项目，仅作模板演示 · lex@portfolio</p>
      </footer>
    </div>
  );
}

/* ---------------- NEW: 杂志风故事简历 ---------------- */
export function EditorialBioDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [ch, setCh] = useState(0);
  const [workFilter, setWorkFilter] = useState<'全部' | '书店文化' | '餐饮' | '科技'>('全部');
  const [pickedWork, setPickedWork] = useState<string | null>(null);
  const [service, setService] = useState('品牌官网叙事设计');
  const [faq, setFaq] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isMobile = deviceMode === 'mobile';

  const chapters = [
    { key: '01 起源', title: '从纸媒排版到数字叙事', quote: '「好设计像一篇耐读的散文，不喧哗却让人久久记得。」', body: '毕业于伦敦皇家艺术学院，早年为独立杂志做版式设计，后来把纸张留白带入网页世界。' },
    { key: '02 理念', title: '用真实的故事连接人与品牌', quote: '「冰冷的参数会被遗忘，但打动人心的节奏永远有效。」', body: '坚持少即是多的视觉克制，拒绝模板化的廉价弹窗与套路排版。' },
    { key: '03 作品', title: '跨越伦敦、巴黎与纽约的合作', quote: '「每一个项目，都是一次共同编写新章节的旅程。」', body: '服务过独立书店、精品咖啡、艺术画廊与科技初创品牌。' },
    { key: '04 愿景', title: '做有生命力的安静网页', quote: '「希望十年后再打开你的网站，依然觉得体面、温柔。」', body: '目前开放远程品牌官网与个人数字花园定制预约。' },
  ];
  const works = [
    { title: '独立书店「慢页」官网', cat: '书店文化' as const, city: '伦敦', note: '以目录式排版呈现选书，线上订书转化提升 64%。' },
    { title: '精品咖啡「晨雾」品牌站', cat: '餐饮' as const, city: '巴黎', note: '产地故事长页 + 订阅入口，复购率提升 31%。' },
    { title: '艺术画廊数字展厅', cat: '书店文化' as const, city: '纽约', note: '展览档案可检索，媒体引用量翻倍。' },
    { title: '初创工具「静默」官网', cat: '科技' as const, city: '远程', note: '去掉所有弹窗后，试用注册反而增长 42%。' },
    { title: '面包房「麦田」菜单页', cat: '餐饮' as const, city: '伦敦', note: '每日菜单像报纸一样更新，老客收藏率极高。' },
    { title: '写作应用「留白」落地页', cat: '科技' as const, city: '远程', note: '一句话主张 + 真实用户故事，跳出率下降一半。' },
  ];
  const shownWorks = workFilter === '全部' ? works : works.filter((w) => w.cat === workFilter);
  const services: Record<string, string> = {
    品牌官网叙事设计: '从故事线到版式系统，6–8 周交付，含文案结构陪跑。',
    个人数字花园: '作家 / 研究者的长期主页，4 周，含归档与订阅设计。',
    编辑式落地页: '单页主张 + 证据链，2–3 周，适合产品发布。',
  };
  const faqs = [
    { q: '合作流程是怎样的？', a: '先聊故事（1 周），再定版式系统（2 周），最后上线陪跑与复盘。' },
    { q: '只做设计，还是也写文案？', a: '提供叙事结构与标题层级，终稿文案与客户共同打磨。' },
    { q: '现在还有档期吗？', a: '每季度只接 2 个项目，当前开放下一季度预约（示例）。' },
  ];

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const downloadBio = () => {
    const text = 'ELIZA CARTER · 叙事型设计师（示例简历，虚构人物）\n从纸媒排版到数字叙事，服务独立书店、精品咖啡、艺术画廊与科技初创。\n联系：hello@elizacarter.example';
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eliza-carter-bio.txt';
    a.click();
    URL.revokeObjectURL(url);
    setCopied('bio');
    setTimeout(() => setCopied(null), 1600);
  };
  const navBtn = 'px-2 py-1 rounded-full text-[10.5px] font-semibold text-[#5C4E44] hover:bg-white hover:text-[#A85537] transition-colors';

  return (
    <div ref={rootRef} className="w-full h-full bg-[#F7F3EA] text-[#2B2622] overflow-y-auto relative">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-10 bg-[#F7F3EA]/95 backdrop-blur border-b border-[#D8CEC0] px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <span className="font-serif text-sm font-bold">ELIZA CARTER</span>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>序章</button>
          <button type="button" className={navBtn} onClick={() => goto('chapters')}>四章故事</button>
          <button type="button" className={navBtn} onClick={() => goto('works')}>作品</button>
          <button type="button" className={navBtn} onClick={() => goto('services')}>服务</button>
          <button type="button" className="px-2.5 py-1 rounded-full bg-[#A85537] text-white text-[10.5px] font-bold hover:bg-[#93482E]" onClick={() => goto('contact')}>预约合作</button>
        </nav>
      </div>

      {/* Hero */}
      <section data-sec="hero" className="px-4 sm:px-5 pt-6 pb-4 flex flex-col gap-3 scroll-mt-12">
        <span className="inline-block self-start px-2 py-0.5 rounded-full bg-white border border-[#D8CEC0] text-[10px] font-semibold text-[#8A7360]">示例站点 · 虚构人物 Eliza Carter</span>
        <p className="text-[10px] tracking-[0.25em] text-[#A85537] font-semibold">叙事型「关于我」简历 · 序章</p>
        <h3 className="font-serif text-3xl leading-tight font-bold">好设计像一篇耐读的散文，<span className="text-[#A85537]">不喧哗，却让人久久记得。</span></h3>
        <p className="text-xs text-[#544A42] leading-relaxed max-w-xl">伦敦皇家艺术学院出身，从独立杂志版式走到数字叙事。12 年里为书店、咖啡馆、画廊与科技品牌，写下能被读完的官网。</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => goto('chapters')} className="px-3.5 py-1.5 rounded-full bg-[#A85537] text-white text-xs font-bold hover:bg-[#93482E]">开始读四章故事</button>
          <button type="button" onClick={() => goto('works')} className="px-3.5 py-1.5 rounded-full border border-[#A85537]/60 text-[#A85537] text-xs font-bold hover:bg-white">直接看作品</button>
        </div>
        <div className="grid grid-cols-3 gap-2 max-w-lg">
          {[{ n: '12 年', l: '编辑与设计' }, { n: '3 城', l: '伦敦 / 巴黎 / 纽约' }, { n: '40+', l: '品牌故事项目' }].map((s) => (
            <div key={s.l} className="rounded-xl bg-white border border-[#E5DCCF] px-3 py-2">
              <p className="text-base font-serif font-bold text-[#A85537]">{s.n}</p>
              <p className="text-[10px] text-[#8A7360]">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 四章故事 */}
      <section data-sec="chapters" className="px-4 sm:px-5 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base font-bold">四章故事</h4>
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${isMobile ? 'grid grid-cols-2' : 'col-span-4 flex flex-col'} gap-1.5`}>
            {chapters.map((c, idx) => (
              <button key={c.key} type="button" onClick={() => setCh(idx)}
                className={`px-3 py-2 rounded-lg text-left text-xs font-serif transition-colors ${idx === ch ? 'bg-[#A85537] text-white font-semibold' : 'bg-white/70 text-[#5C4E44] hover:bg-white'}`}>
                {c.key}
              </button>
            ))}
          </div>
          <div className={`${isMobile ? '' : 'col-span-8'} rounded-xl bg-white border border-[#E5DCCF] p-4 flex flex-col gap-2`}>
            <p className="font-serif text-base font-bold">{chapters[ch].title}</p>
            <p className="text-xs italic text-[#A85537] border-l-2 border-[#A85537] pl-2.5">{chapters[ch].quote}</p>
            <p className="text-xs text-[#544A42] leading-relaxed">{chapters[ch].body}</p>
            <div className="flex gap-2 mt-1">
              <button type="button" onClick={() => setCh((ch - 1 + chapters.length) % chapters.length)} className="px-3 py-1 rounded-full border border-[#D8CEC0] text-[11px] font-semibold hover:bg-[#F7F3EA]">← 上一章</button>
              <button type="button" onClick={() => setCh((ch + 1) % chapters.length)} className="px-3 py-1 rounded-full bg-[#2B2622] text-white text-[11px] font-semibold hover:bg-[#A85537]">下一章 →</button>
            </div>
          </div>
        </div>
      </section>

      {/* 作品：筛选 + 点选详情 */}
      <section data-sec="works" className="px-4 sm:px-5 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base font-bold">作品选集</h4>
        <div className="flex gap-1.5 flex-wrap">
          {(['全部', '书店文化', '餐饮', '科技'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setWorkFilter(c)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-colors ${workFilter === c ? 'bg-[#A85537] text-white border-[#A85537]' : 'bg-white border-[#D8CEC0] text-[#5C4E44] hover:border-[#A85537]'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {shownWorks.map((w) => (
            <button key={w.title} type="button" onClick={() => setPickedWork(pickedWork === w.title ? null : w.title)}
              className={`text-left rounded-xl bg-white border p-3 flex flex-col gap-1 transition-colors ${pickedWork === w.title ? 'border-[#A85537]' : 'border-[#E5DCCF] hover:border-[#A85537]/60'}`}>
              <span className="text-[10px] font-semibold text-[#A85537]">{w.cat} · {w.city}</span>
              <span className="text-xs font-serif font-bold leading-snug">{w.title}</span>
              {pickedWork === w.title && <span className="text-[11px] text-[#544A42] leading-relaxed">{w.note}</span>}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-[#8A7360]">点任意作品卡展开成果说明，再点一次收起。</p>
      </section>

      {/* 服务与流程 */}
      <section data-sec="services" className="px-4 sm:px-5 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-serif text-base font-bold">可预约服务</h4>
        <div className="flex gap-1.5 flex-wrap">
          {Object.keys(services).map((s) => (
            <button key={s} type="button" onClick={() => setService(s)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-colors ${service === s ? 'bg-[#2B2622] text-white border-[#2B2622]' : 'bg-white border-[#D8CEC0] text-[#5C4E44] hover:border-[#2B2622]'}`}>
              {s}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#544A42] bg-white border border-[#E5DCCF] rounded-xl px-4 py-3 leading-relaxed">{service}：{services[service]}</p>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            { step: '第一幕 · 聊故事', d: '访谈品牌与读者，找到那句值得被记住的话。' },
            { step: '第二幕 · 定版式', d: '字体、留白与节奏系统，先纸面后屏幕。' },
            { step: '第三幕 · 上线陪跑', d: '发布、复盘阅读数据，把故事继续写下去。' },
          ].map((p) => (
            <div key={p.step} className="rounded-xl bg-white/70 border border-[#E5DCCF] p-3">
              <p className="text-xs font-serif font-bold text-[#A85537]">{p.step}</p>
              <p className="mt-1 text-[11px] text-[#544A42] leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-white border border-[#E5DCCF] p-4">
          <p className="text-xs italic leading-relaxed">「她删掉了我们官网一半的字，询盘却多了一倍。原来安静也可以很有力。」</p>
          <p className="mt-1.5 text-[10.5px] text-[#8A7360]">—— 独立书店主理人（示例评价）</p>
        </div>
      </section>

      {/* FAQ */}
      <section data-sec="faq" className="px-4 sm:px-5 py-3 flex flex-col gap-2 scroll-mt-12">
        <h4 className="font-serif text-base font-bold">常见问题</h4>
        {faqs.map((f, i) => (
          <div key={f.q} className="rounded-xl bg-white border border-[#E5DCCF] overflow-hidden">
            <button type="button" onClick={() => setFaq(faq === i ? -1 : i)} className="w-full text-left px-3.5 py-2.5 text-xs font-bold flex items-center justify-between gap-2">
              {f.q}<span className="text-[#A85537]">{faq === i ? '−' : '+'}</span>
            </button>
            {faq === i && <p className="px-3.5 pb-3 text-[11px] text-[#544A42] leading-relaxed">{f.a}</p>}
          </div>
        ))}
      </section>

      {/* 页脚联系 */}
      <footer data-sec="contact" className="mt-2 bg-[#2B2622] text-[#F7F3EA] px-4 sm:px-5 py-4 flex flex-col gap-2.5 scroll-mt-12">
        <p className="font-serif text-base font-bold">下一章，一起写？</p>
        <p className="text-xs text-[#D8CEC0]">hello@elizacarter.example · 每季度只接 2 个项目，远程合作</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => copyText('mail', 'hello@elizacarter.example')} className="px-3.5 py-1.5 rounded-full bg-[#F7F3EA] text-[#2B2622] text-xs font-bold hover:bg-white">
            {copied === 'mail' ? '已复制邮箱 ✓' : '复制联系邮箱'}
          </button>
          <button type="button" onClick={() => copyText('inquiry', `您好，想预约【${service}】。品牌/项目：___，期望上线时间：___，最想讲清的一件事：___。期待回复，谢谢！`)}
            className="px-3.5 py-1.5 rounded-full bg-[#A85537] text-white text-xs font-bold hover:bg-[#93482E]">
            {copied === 'inquiry' ? '预约模板已复制 ✓' : `复制${service}预约模板`}
          </button>
          <button type="button" onClick={downloadBio} className="px-3.5 py-1.5 rounded-full border border-[#D8CEC0]/50 text-xs font-bold hover:bg-white/10">
            {copied === 'bio' ? '简介已下载 ✓' : '下载一页简介'}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded-full border border-[#D8CEC0]/50 text-xs font-bold hover:bg-white/10">回到序章 ↑</button>
        </div>
        <p className="text-[10px] text-[#8A7360]">示例站点 · 虚构人物与作品，仅作模板演示 · ELIZA CARTER</p>
      </footer>
    </div>
  );
}

/* ---------------- NEW: 复古拼贴创意简历 ---------------- */
export function ZineCvDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [flipped, setFlipped] = useState(false);
  const [workFilter, setWorkFilter] = useState<'全部' | '品牌' | '插画' | '网页'>('全部');
  const [pickedWork, setPickedWork] = useState<string | null>(null);
  const [service, setService] = useState('品牌识别全案');
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isMobile = deviceMode === 'mobile';

  const works = [
    { title: '旧书店「纸飞机」品牌重塑', cat: '品牌' as const, year: '2026', note: '手写字标 + 荧光贴纸系统，进店客流翻倍' },
    { title: '地铁图拼贴海报系列', cat: '插画' as const, year: '2025', note: '140 张旧地图再创作，巡展 3 城' },
    { title: '独立乐队巡演微站', cat: '网页' as const, year: '2026', note: '拼贴风售票页，转化率 +38%' },
    { title: '咖啡馆菜单 zine', cat: '插画' as const, year: '2024', note: '可带走收藏的菜单，复购率提升' },
    { title: '唱片店会员卡体系', cat: '品牌' as const, year: '2025', note: '集章卡 + 限定贴纸，会员增长 2.1 倍' },
    { title: '手作市集报名页', cat: '网页' as const, year: '2024', note: '3 天报满 120 个摊位' },
  ];
  const shownWorks = workFilter === '全部' ? works : works.filter((w) => w.cat === workFilter);
  const services: Record<string, string> = {
    品牌识别全案: '字标 / 色彩 / 贴纸系统，4–6 周交付，含印刷打样陪跑。',
    插画拼贴委托: '海报 / 菜单 / 专辑封面，2–3 周，附源文件与授权说明。',
    创意网页: '拼贴风个人站 / 活动页，3–5 周，含移动端适配。',
  };

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const copyEmail = () => {
    if (navigator.clipboard) navigator.clipboard.writeText('maya@zinecv.example').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const downloadCv = () => {
    const text = 'MAYA CHEN // ZINE CV（示例简历，虚构人物）\n独立视觉总监 · 7 年品牌与印刷经验\n技能：品牌识别 92 / 插画拼贴 86 / 交互网页 78\n联系：maya@zinecv.example';
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maya-chen-zine-cv.txt';
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 1600);
  };

  const navBtn = 'px-2 py-1 rounded-full text-[10.5px] font-bold hover:bg-blue-700 hover:text-white transition-colors';

  return (
    <div ref={rootRef} className="w-full h-full bg-[#F6F2E8] text-slate-900 overflow-y-auto relative">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-10 bg-[#F6F2E8]/95 backdrop-blur border-b-2 border-blue-700 px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <span className="font-black text-sm tracking-tight text-blue-700">MAYA CHEN // ZINE CV</span>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>首页</button>
          <button type="button" className={navBtn} onClick={() => goto('works')}>作品</button>
          <button type="button" className={navBtn} onClick={() => goto('skills')}>技能服务</button>
          <button type="button" className={navBtn} onClick={() => goto('story')}>经历</button>
          <button type="button" className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10.5px] font-bold hover:bg-rose-700" onClick={() => goto('contact')}>联系我</button>
        </nav>
      </div>

      {/* Hero + 翻面卡 */}
      <section data-sec="hero" className="px-4 pt-4 pb-3 flex flex-col gap-3 scroll-mt-12">
        <span className="inline-block self-start px-2 py-0.5 rounded bg-amber-300 border border-slate-900 text-[10px] font-bold rotate-[-1deg]">
          示例站点 · 虚构人物 Maya Chen
        </span>
        <div>
          <h3 className="font-black text-2xl leading-tight">不好玩的简历，<span className="text-rose-600">是对读简历人时间的浪费。</span></h3>
          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">独立视觉总监 · 7 年品牌与印刷经验。把 zine 的拼贴劲儿，带进品牌、插画和网页里。</p>
        </div>
        <div className="rounded-xl bg-white border-2 border-blue-700 shadow-[4px_4px_0_#1D4ED8] p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-block px-2 py-0.5 rounded text-white text-[10px] font-bold ${flipped ? 'bg-rose-600' : 'bg-blue-700'}`}>
              {flipped ? '有趣彩蛋面' : '正经履历面'}
            </span>
            <button type="button" onClick={() => setFlipped((f) => !f)} className="px-3 py-1 rounded-full bg-rose-600 text-white text-[10.5px] font-bold hover:bg-rose-700">
              {flipped ? '切回正经履历' : '翻面看真实趣闻'}
            </button>
          </div>
          {!flipped ? (
            <>
              <p className="text-sm font-bold">独立视觉总监 · 7 年品牌与印刷经验</p>
              <p className="text-xs text-slate-600 leading-relaxed">服务过独立书店、唱片店、咖啡馆与手作市集，擅长让小品牌有大声量。</p>
            </>
          ) : (
            <>
              <p className="text-xs leading-relaxed">• 收集了 140 多本各国旧地铁图和独立小刊物。</p>
              <p className="text-xs leading-relaxed">• 写方案前必须把桌上的彩色荧光笔按色相排齐。</p>
              <p className="text-xs leading-relaxed">• 坚信「不好玩的简历是对读简历人时间的浪费」。</p>
            </>
          )}
        </div>
      </section>

      {/* 作品精选：分类筛选 + 点选详情 */}
      <section data-sec="works" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-black text-base text-blue-700">作品精选</h4>
        <div className="flex gap-1.5 flex-wrap">
          {(['全部', '品牌', '插画', '网页'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setWorkFilter(c)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border-2 transition-colors ${workFilter === c ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-slate-300 hover:border-blue-700'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {shownWorks.map((w) => (
            <button key={w.title} type="button" onClick={() => setPickedWork(pickedWork === w.title ? null : w.title)}
              className={`text-left rounded-lg bg-white border-2 p-3 flex flex-col gap-1 transition-shadow ${pickedWork === w.title ? 'border-rose-600 shadow-[3px_3px_0_#E11D48]' : 'border-slate-900 shadow-[3px_3px_0_#0F172A] hover:shadow-[3px_3px_0_#1D4ED8]'}`}>
              <span className="text-[10px] font-bold text-rose-600">{w.cat} · {w.year}</span>
              <span className="text-xs font-bold leading-snug">{w.title}</span>
              {pickedWork === w.title && <span className="text-[11px] text-slate-600 leading-relaxed">{w.note}</span>}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500">点任意作品卡展开成果说明，再点一次收起。</p>
      </section>

      {/* 技能 & 服务 */}
      <section data-sec="skills" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-black text-base text-blue-700">技能 &amp; 可约服务</h4>
        <div className="rounded-xl bg-white border-2 border-slate-900 shadow-[4px_4px_0_#0F172A] p-4 space-y-2">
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
              <span className="text-[10px] font-mono text-slate-500">{sk.pct}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {Object.keys(services).map((s) => (
            <button key={s} type="button" onClick={() => setService(s)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border-2 transition-colors ${service === s ? 'bg-rose-600 text-white border-rose-600' : 'bg-white border-slate-300 hover:border-rose-600'}`}>
              {s}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-700 bg-amber-100 border border-amber-300 rounded-lg px-3 py-2">{service}：{services[service]}</p>
      </section>

      {/* 经历 */}
      <section data-sec="story" className="px-4 py-3 flex flex-col gap-2 scroll-mt-12">
        <h4 className="font-black text-base text-blue-700">经历剪贴簿</h4>
        {[
          { y: '2023—今', t: '独立视觉总监', d: '为小品牌做识别、印刷物与创意网页，年均交付 12 个项目。' },
          { y: '2020—2023', t: '独立杂志美术编辑', d: '主导 24 期版式与封面，刊物入选年度独立出版展。' },
          { y: '2018—2020', t: '品牌设计师', d: '从 logo 到包装的全链路设计，练就印刷打样基本功。' },
        ].map((e) => (
          <div key={e.y} className="flex gap-3 bg-white/70 border border-slate-200 rounded-lg px-3 py-2.5">
            <span className="font-mono text-[10.5px] font-bold text-blue-700 shrink-0 pt-0.5">{e.y}</span>
            <div>
              <p className="text-xs font-bold">{e.t}</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">{e.d}</p>
            </div>
          </div>
        ))}
      </section>

      {/* 页脚联系 */}
      <footer data-sec="contact" className="mt-2 bg-blue-700 text-white px-4 py-4 flex flex-col gap-2.5 scroll-mt-12">
        <p className="font-black text-base">有项目想拼贴一下？</p>
        <p className="text-xs text-blue-100">邮箱 maya@zinecv.example · 目前开放 2027 年春季档期</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={copyEmail} className="px-3.5 py-1.5 rounded-full bg-white text-blue-700 text-xs font-bold hover:bg-amber-300 hover:text-slate-900">
            {copied ? '已复制邮箱 ✓' : '复制联系邮箱'}
          </button>
          <button type="button" onClick={downloadCv} className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-500">
            {downloaded ? '简历已下载 ✓' : '下载一页简历'}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded-full border border-white/60 text-xs font-bold hover:bg-white/15">
            回到顶部 ↑
          </button>
        </div>
        <p className="text-[10px] text-blue-200">示例站点 · 虚构人物与作品，仅作模板演示 · MAYA CHEN // ZINE CV</p>
      </footer>
    </div>
  );
}

/* ---------------- NEW: 演讲者媒体简介包 ---------------- */
export function CreatorPresskitDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [len, setLen] = useState<'short' | 'med' | 'long'>('short');
  const [copied, setCopied] = useState<string | null>(null);
  const [topic, setTopic] = useState(0);
  const [talkFilter, setTalkFilter] = useState<'全部' | '峰会' | '工作坊'>('全部');
  const [eventType, setEventType] = useState('主题演讲');
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isMobile = deviceMode === 'mobile';

  const bios = {
    short: 'Elara Vance，独立设计总监与峰会讲者，专注以人为本的极简数字产品体验。',
    med: 'Elara Vance 拥有 12 年跨国设计团队管理经验，长期探索设计伦理、排版美学与极简软件工具，曾受邀在 Cobalt、DesignThink 等国际峰会发表主题演讲。',
    long: '过去十二年间，Elara 曾主导多家知名科技与文化机构的品牌与界面升级。她相信优秀的设计不应制造焦虑，而是帮助人们更专注地思考与创作。目前常驻阿姆斯特丹，定期出版设计周报并举办线下极简工作坊。',
  };
  const topics = [
    { title: '极简不是少，是刚刚好', desc: '从排版留白讲到产品信息架构：删掉什么，比加上什么更难。适合产品与设计团队。', mins: '30–45 分钟' },
    { title: '不制造焦虑的设计伦理', desc: '通知、红点与无限滚动之外，软件如何尊重人的注意力。含真实改版案例复盘。', mins: '45 分钟' },
    { title: '小团队的品牌系统', desc: '5 人团队如何维护一套不崩坏的视觉系统：模板、规范与取舍清单。', mins: '30 分钟 + Q&A' },
  ];
  const talks = [
    { year: '2026', name: 'Cobalt Design Summit · 主题演讲', kind: '峰会' as const },
    { year: '2026', name: '阿姆斯特丹极简工作坊 · 第 12 期', kind: '工作坊' as const },
    { year: '2025', name: 'DesignThink Europe · 圆桌嘉宾', kind: '峰会' as const },
    { year: '2025', name: '柏林排版实验室 · 半日工作坊', kind: '工作坊' as const },
  ];
  const shownTalks = talkFilter === '全部' ? talks : talks.filter((t) => t.kind === talkFilter);

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const downloadFile = (key: string, filename: string, content: string, type: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="#1D4ED8"/><circle cx="400" cy="330" r="150" fill="#DCE3EC"/><rect x="190" y="520" width="420" height="200" rx="100" fill="#DCE3EC"/><text x="400" y="770" font-size="34" fill="#FFFFFF" text-anchor="middle" font-family="sans-serif">ELARA VANCE · 示例头像</text></svg>`;

  const navBtn = 'px-2 py-1 rounded-full text-[10.5px] font-semibold text-slate-600 hover:bg-white hover:text-blue-700 transition-colors';

  return (
    <div ref={rootRef} className="w-full h-full bg-[#DCE3EC] text-slate-900 overflow-y-auto relative">
      {/* 粘性导航 */}
      <div className="sticky top-0 z-10 bg-[#DCE3EC]/95 backdrop-blur border-b border-slate-300/70 px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <span className="font-bold text-sm text-slate-900">ELARA VANCE · Press Kit</span>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>简介</button>
          <button type="button" className={navBtn} onClick={() => goto('bio')}>Bio 版本</button>
          <button type="button" className={navBtn} onClick={() => goto('topics')}>演讲主题</button>
          <button type="button" className={navBtn} onClick={() => goto('assets')}>媒体素材</button>
          <button type="button" className="px-2.5 py-1 rounded-full bg-blue-700 text-white text-[10.5px] font-bold hover:bg-blue-800" onClick={() => goto('booking')}>邀约演讲</button>
        </nav>
      </div>

      {/* Hero */}
      <section data-sec="hero" className="px-4 pt-4 pb-3 flex flex-col gap-3 scroll-mt-12">
        <span className="inline-block self-start px-2 py-0.5 rounded-full bg-white border border-slate-300 text-[10px] font-semibold text-slate-500">
          示例站点 · 虚构讲者 Elara Vance
        </span>
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={isMobile ? '' : 'col-span-8'}>
            <h3 className="font-serif text-2xl font-bold leading-tight">优秀的设计，不应制造焦虑。</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">独立设计总监与峰会讲者，常驻阿姆斯特丹。媒体与主办方所需的一切——简介、主题、素材、邀约方式——都在这一页。</p>
            <div className="mt-2.5 flex gap-2 flex-wrap">
              <button type="button" onClick={() => goto('booking')} className="px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800">邀约演讲</button>
              <button type="button" onClick={() => downloadFile('kit', 'elara-vance-presskit.txt', `ELARA VANCE · Press Kit（示例，虚构人物）\n\n【50 字简介】${bios.short}\n\n【主持词版】${bios.med}\n\n【完整故事】${bios.long}\n\n邀约：booking@elaravance.example`, 'text/plain;charset=utf-8')}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold hover:border-blue-700">
                {copied === 'kit' ? '资料包已下载 ✓' : '下载完整资料包'}
              </button>
            </div>
          </div>
          <div className={`${isMobile ? '' : 'col-span-4'} grid grid-cols-3 ${isMobile ? '' : 'grid-cols-1'} gap-2`}>
            {[{ n: '12 年', l: '设计团队管理' }, { n: '40+', l: '峰会与工作坊' }, { n: '3 城', l: '常驻巡讲城市' }].map((s) => (
              <div key={s.l} className="rounded-xl bg-white border border-slate-200 px-3 py-2">
                <p className="text-base font-bold text-blue-700">{s.n}</p>
                <p className="text-[10px] text-slate-500">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bio 版本 */}
      <section data-sec="bio" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h4 className="font-bold text-base">Bio · 按需取用</h4>
          <div className="flex gap-1">
            {(
              [
                { id: 'short', label: '50 字简介' },
                { id: 'med', label: '主持词版' },
                { id: 'long', label: '完整故事' },
              ] as const
            ).map((t) => (
              <button key={t.id} type="button" onClick={() => setLen(t.id)}
                className={`px-2 py-1 rounded text-[10px] font-semibold ${len === t.id ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 hover:text-blue-700'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-3">
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">{bios[len]}</p>
          <button type="button" onClick={() => copyText('bio', bios[len])}
            className="self-start px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800">
            {copied === 'bio' ? '已复制当前简介 ✓' : '一键复制此版本 Bio'}
          </button>
        </div>
      </section>

      {/* 演讲主题 */}
      <section data-sec="topics" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-bold text-base">可邀约主题</h4>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {topics.map((t, i) => (
            <button key={t.title} type="button" onClick={() => setTopic(i)}
              className={`text-left rounded-xl border p-3 flex flex-col gap-1 transition-colors ${topic === i ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-slate-200 hover:border-blue-400'}`}>
              <span className="text-xs font-bold leading-snug">{t.title}</span>
              <span className={`text-[10px] ${topic === i ? 'text-blue-100' : 'text-slate-500'}`}>{t.mins}</span>
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-2.5">
          <p className="text-xs text-slate-700 leading-relaxed">{topics[topic].desc}</p>
          <button type="button" onClick={() => copyText('topic', `《${topics[topic].title}》${topics[topic].desc}（${topics[topic].mins}）`)}
            className="self-start px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700">
            {copied === 'topic' ? '已复制主题介绍 ✓' : '复制此主题介绍给主办方'}
          </button>
        </div>
      </section>

      {/* 媒体素材 + 过往场次 */}
      <section data-sec="assets" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-12">
        <h4 className="font-bold text-base">媒体素材 &amp; 过往场次</h4>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-2">
            <p className="text-xs font-bold">高清头像包</p>
            <p className="text-[11px] text-slate-500 leading-relaxed">示例头像（SVG），正式站点可替换为摄影原图与横幅图。</p>
            <button type="button" onClick={() => downloadFile('avatar', 'elara-vance-avatar.svg', avatarSvg, 'image/svg+xml')}
              className="self-start px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800">
              {copied === 'avatar' ? '头像已下载 ✓' : '下载头像包'}
            </button>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold">过往场次</p>
              <div className="flex gap-1">
                {(['全部', '峰会', '工作坊'] as const).map((f) => (
                  <button key={f} type="button" onClick={() => setTalkFilter(f)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${talkFilter === f ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            {shownTalks.map((t) => (
              <p key={t.name} className="text-[11px] text-slate-600"><span className="font-mono text-blue-700 font-bold">{t.year}</span> · {t.name}</p>
            ))}
          </div>
        </div>
        <div className="rounded-lg bg-white/80 px-3 py-2 text-[11px] text-slate-600">
          NOW 此刻近况：筹备 2027 极简工作坊 · 设计周报每周二更新
        </div>
      </section>

      {/* 页脚邀约 */}
      <footer data-sec="booking" className="mt-2 bg-slate-900 text-white px-4 py-4 flex flex-col gap-2.5 scroll-mt-12">
        <p className="font-bold text-base">邀约演讲 / 采访</p>
        <div className="flex gap-1.5 flex-wrap">
          {['主题演讲', '工作坊', '媒体采访'].map((e) => (
            <button key={e} type="button" onClick={() => setEventType(e)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-colors ${eventType === e ? 'bg-blue-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}>
              {e}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-300">邀约邮箱 booking@elaravance.example · 通常 2 个工作日内回复</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => copyText('mail', 'booking@elaravance.example')}
            className="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold hover:bg-blue-100">
            {copied === 'mail' ? '已复制邮箱 ✓' : '复制邀约邮箱'}
          </button>
          <button type="button" onClick={() => copyText('inquiry', `您好，想邀约 Elara Vance 做【${eventType}】，主题意向：《${topics[topic].title}》。活动时间/城市：___，听众规模：___。期待回复，谢谢！`)}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-500">
            {copied === 'inquiry' ? '邀约模板已复制 ✓' : `复制${eventType}邀约模板`}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded-lg border border-white/40 text-xs font-semibold hover:bg-white/10">
            回到顶部 ↑
          </button>
        </div>
        <p className="text-[10px] text-slate-400">示例站点 · 虚构讲者与场次，仅作模板演示 · ELARA VANCE · Press Kit &amp; Bio</p>
      </footer>
    </div>
  );
}

/* ---------------- NEW. Bento 产品展厅（可拖拽旋转 / 展开变换 / 材质切换 3D 水晶） ---------------- */
export function BentoProductHallDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [themeId, setThemeId] = useState<CrystalThemeId>('ice');
  const [exploded, setExploded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [rot, setRot] = useState<{ x: number; y: number } | null>(null);
  const [sizeOpt, setSizeOpt] = useState<'S' | 'M' | 'L'>('M');
  const [qty, setQty] = useState(1);
  const [specTab, setSpecTab] = useState<'结构' | '光学' | '养护'>('结构');
  const [faq, setFaq] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const dragRef = React.useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const rootRef = React.useRef<HTMLDivElement>(null);

  const isMobile = deviceMode === 'mobile';
  const themeSpec = CRYSTAL_THEMES[themeId];
  const cubeSize = isMobile ? 86 : 112;

  const products: Record<CrystalThemeId, { name: string; desc: string; price: number; scene: string }> = {
    ice: { name: 'Translucent Core · 冰蓝暖芯', desc: '冷调玻璃壳包裹暖光核，适合桌面与展厅主视觉。', price: 1299, scene: '办公桌面 / 品牌展厅' },
    amber: { name: 'Translucent Core · 琥珀琉璃', desc: '暖金折射，夜里像一盏不用插电的氛围灯。', price: 1399, scene: '家居边柜 / 咖啡馆' },
    aurora: { name: 'Translucent Core · 极光幻彩', desc: '青紫幻彩随角度流动，拍照出片率最高的一款。', price: 1499, scene: '直播间 / 橱窗陈列' },
    obsidian: { name: 'Translucent Core · 曜石银辉', desc: '深灰壳体配银色高光，克制高级，适合商务赠礼。', price: 1599, scene: '会议室 / 商务赠礼' },
  };
  const sizeMul = { S: 0.8, M: 1, L: 1.4 } as const;
  const unit = Math.round(products[themeId].price * sizeMul[sizeOpt]);
  const total = unit * qty;
  const specText: Record<typeof specTab, string[]> = {
    结构: ['外层 2×2 切割玻璃壳，内层反向自转暖光核', '展开模式可分离壳体，查看内部折射路径', '底座隐藏式轴承，手动旋转无噪音'],
    光学: ['双层折射：壳体漫射 + 内核聚光', '环境光越暗，暖芯对比越明显', '四种材质对应四种色温与折射率'],
    养护: ['超细纤维布干擦即可，勿用酒精喷雾', '避免长时间暴晒导致壳体微黄', '两年内非人为损坏免费换新（示例条款）'],
  };
  const faqs = [
    { q: '需要插电吗？', a: '不需要。暖光核为蓄光材质，白天吸光、夜里缓释发光约 6 小时（示例说明）。' },
    { q: '展开模式是真拆开吗？', a: '展厅里是 3D 演示；实物壳体可沿磁吸轨道半展开，方便清洁与观赏内部。' },
    { q: '可以刻字定制吗？', a: 'L 号支持底座刻字（20 字内），下单备注即可，工期 +3 天。' },
  ];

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

  const goto = (id: string) =>
    rootRef.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };
  const downloadSpec = () => {
    const p = products[themeId];
    const text = `THE DESIGN SHOWROOM · 产品规格单（示例）\n${p.name}\n${p.desc}\n适用场景：${p.scene}\n所选规格：${sizeOpt} 号 × ${qty} · 示例总价 ¥${total}\n结构：${specText['结构'].join('；')}`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'translucent-core-spec.txt';
    a.click();
    URL.revokeObjectURL(url);
    setCopied('spec');
    setTimeout(() => setCopied(null), 1600);
  };
  const navBtn = 'px-2 py-1 rounded-full text-[10.5px] font-semibold text-slate-600 hover:bg-white hover:text-slate-900 transition-colors';
  const glass = 'rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm';

  return (
    <div
      ref={rootRef}
      className="w-full h-full overflow-y-auto relative text-slate-900"
      style={{ background: 'linear-gradient(155deg, #EEF2F7 0%, #E3E9F1 55%, #D9E1EB 100%)' }}
    >
      {/* 粘性导航 */}
      <div className="sticky top-0 z-10 px-4 py-2 flex items-center justify-between gap-2 flex-wrap border-b border-black/5 bg-white/55 backdrop-blur-md">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.14em] truncate">THE DESIGN SHOWROOM</p>
          <p className="text-[9.5px] tracking-[0.1em] text-slate-500">TRANSLUCENT CORE · 3D 交互展厅</p>
        </div>
        <nav className="flex items-center gap-1 flex-wrap">
          <button type="button" className={navBtn} onClick={() => goto('hero')}>展厅</button>
          <button type="button" className={navBtn} onClick={() => goto('lineup')}>产品线</button>
          <button type="button" className={navBtn} onClick={() => goto('detail')}>选配详情</button>
          <button type="button" className={navBtn} onClick={() => goto('specs')}>规格</button>
          <button type="button" className="px-2.5 py-1 rounded-full bg-slate-900 text-white text-[10.5px] font-bold hover:bg-slate-700" onClick={() => goto('contact')}>咨询订购</button>
        </nav>
      </div>

      {/* Hero + 3D 水晶舞台 */}
      <section data-sec="hero" className="px-4 pt-4 pb-3 flex flex-col gap-3 scroll-mt-14">
        <span className="inline-block self-start px-2 py-0.5 rounded-full bg-white/75 border border-black/5 text-[10px] font-medium text-slate-600">
          示例站点 · 虚构产品与价格 · 当前材质：{themeSpec.label}
        </span>
        <div>
          <h3 className="text-2xl font-bold leading-tight">一块会呼吸的玻璃，<span className="text-teal-700">放在哪里，哪里就是展厅。</span></h3>
          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed max-w-xl">双层折射晶体：外层 2×2 切割玻璃壳，内层反向自转暖光核。按住水晶任意拖拽旋转，或切换材质、展开结构慢慢看。</p>
        </div>
        <div className="grid grid-cols-12 gap-2.5 items-stretch">
          {!isMobile && (
            <div className="col-span-3 flex flex-col gap-2.5">
              <div className={`${glass} p-3`}>
                <p className="text-[10px] font-bold tracking-wider text-slate-500">OPTICAL CORE</p>
                <p className="mt-1 text-xs font-semibold">双层折射晶体</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-slate-600">外层切割玻璃壳与内层暖光核反向自转，支持自由拖拽与展开。</p>
              </div>
              <div className={`${glass} p-3`}>
                <p className="text-[10px] font-bold tracking-wider text-slate-500">交互提示</p>
                <p className="mt-1 text-[10.5px] text-slate-600">按住中间水晶任意拖拽旋转</p>
                <p className="mt-0.5 text-[10.5px] text-slate-600">下方按钮切换拆解与材质</p>
              </div>
            </div>
          )}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`${isMobile ? 'col-span-12 h-[270px]' : 'col-span-6 min-h-[260px]'} relative flex flex-col items-center justify-center rounded-2xl cursor-grab active:cursor-grabbing touch-none select-none`}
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
          {!isMobile && (
            <div className="col-span-3 flex flex-col gap-2.5">
              <div className={`${glass} p-3`}>
                <p className="text-[10px] font-bold tracking-wider text-slate-500">GLOBAL REACH</p>
                <p className="mt-1 text-lg font-bold tabular-nums">2.5M</p>
                <p className="text-[10px] text-emerald-700 font-semibold">+18.4% 展厅停留提升</p>
              </div>
              <div className={`${glass} p-3 flex flex-col gap-1.5`}>
                <p className="text-[10px] font-bold tracking-wider text-slate-500">材质状态</p>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-slate-600">结构形态</span>
                  <span className="font-semibold">{exploded ? '展开折射' : '闭合立方'}</span>
                </div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-slate-600">当前产品</span>
                  <span className="font-semibold">{themeSpec.label}</span>
                </div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-slate-600">渲染引擎</span>
                  <span className="font-mono text-[10px] text-slate-700">CSS 3D</span>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* 舞台控制条 */}
        <div className="px-3 py-2.5 bg-white/65 backdrop-blur-md border border-black/5 rounded-xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(Object.keys(CRYSTAL_THEMES) as CrystalThemeId[]).map((id) => {
              const t = CRYSTAL_THEMES[id];
              const active = id === themeId;
              return (
                <button key={id} type="button" onClick={() => setThemeId(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold transition-all border ${active ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'}`}>
                  <span className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: t.swatch }} />
                  <span className="whitespace-nowrap">{t.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setExploded((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${exploded ? 'bg-teal-700 text-white border-teal-700' : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'}`}>
              {exploded ? '还原立方' : '展开变换'}
            </button>
            <button type="button"
              onClick={() => setAutoSpin((v) => { const next = !v; if (next) setRot(null); return next; })}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${autoSpin ? 'bg-slate-900 text-white border-slate-900' : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'}`}>
              {autoSpin ? '暂停旋转' : '自动旋转'}
            </button>
          </div>
        </div>
      </section>

      {/* 产品线：点选切换 3D 材质 */}
      <section data-sec="lineup" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-14">
        <h4 className="font-bold text-base">产品线 · 四种材质</h4>
        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-4'}`}>
          {(Object.keys(products) as CrystalThemeId[]).map((id) => {
            const p = products[id];
            const active = id === themeId;
            return (
              <button key={id} type="button" onClick={() => { setThemeId(id); goto('detail'); }}
                className={`text-left rounded-xl border p-3 flex flex-col gap-1.5 backdrop-blur-md transition-all ${active ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white/72 border-white/80 hover:bg-white'}`}>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold">
                  <span className="w-2.5 h-2.5 rounded-full border border-black/15" style={{ backgroundColor: CRYSTAL_THEMES[id].swatch }} />
                  {CRYSTAL_THEMES[id].label}{active ? ' · 展台上' : ''}
                </span>
                <span className={`text-[11px] leading-relaxed ${active ? 'text-slate-300' : 'text-slate-600'}`}>{p.desc}</span>
                <span className={`text-[10px] ${active ? 'text-teal-300' : 'text-teal-700'} font-semibold`}>{p.scene}</span>
                <span className="text-sm font-bold">¥{p.price} <span className={`text-[10px] font-normal ${active ? 'text-slate-400' : 'text-slate-500'}`}>起（示例价）</span></span>
              </button>
            );
          })}
        </div>
        <p className="text-[10px] text-slate-500">点任意产品卡，展台水晶与下方选配详情会同步切换。</p>
      </section>

      {/* 选配详情：尺寸 + 数量 + 总价 */}
      <section data-sec="detail" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-14">
        <h4 className="font-bold text-base">选配详情</h4>
        <div className={`${glass} p-4 flex flex-col gap-3`}>
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <p className="text-sm font-bold">{products[themeId].name}</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{products[themeId].desc} · {products[themeId].scene}</p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-teal-700/10 text-teal-800 text-[10px] font-bold">{exploded ? '展开形态预览中' : '闭合形态预览中'}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-slate-500">尺寸</span>
            {(['S', 'M', 'L'] as const).map((s) => (
              <button key={s} type="button" onClick={() => setSizeOpt(s)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${sizeOpt === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-white/85 border-black/10 hover:bg-white'}`}>
                {s} 号 · ¥{Math.round(products[themeId].price * sizeMul[s])}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[11px] text-slate-500">数量</span>
            <button type="button" aria-label="减少数量" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-7 h-7 rounded-full bg-white border border-black/10 font-bold hover:bg-slate-100">−</button>
            <span className="font-mono text-sm font-bold w-6 text-center">{qty}</span>
            <button type="button" aria-label="增加数量" onClick={() => setQty((q) => Math.min(20, q + 1))} className="w-7 h-7 rounded-full bg-white border border-black/10 font-bold hover:bg-slate-100">+</button>
            <span className="text-xs text-slate-600">合计 <span className="text-base font-bold text-slate-900">¥{total}</span>（示例价，不下单）</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button type="button" onClick={() => copyText('order', `咨询订购：${products[themeId].name}，${sizeOpt} 号 × ${qty}，示例总价 ¥${total}。收货城市：___`)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-700">
              {copied === 'order' ? '订购咨询已复制 ✓' : '复制订购咨询'}
            </button>
            <button type="button" onClick={downloadSpec} className="px-3.5 py-1.5 rounded-lg bg-white border border-black/10 text-xs font-bold hover:border-teal-600">
              {copied === 'spec' ? '规格单已下载 ✓' : '下载规格单'}
            </button>
            <button type="button" onClick={() => { goto('hero'); setExploded(true); }} className="px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800">
              回展台看展开形态
            </button>
          </div>
        </div>
      </section>

      {/* 规格页签 */}
      <section data-sec="specs" className="px-4 py-3 flex flex-col gap-2.5 scroll-mt-14">
        <h4 className="font-bold text-base">规格与养护</h4>
        <div className="flex gap-1.5 flex-wrap">
          {(['结构', '光学', '养护'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setSpecTab(t)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${specTab === t ? 'bg-teal-700 text-white border-teal-700' : 'bg-white/80 border-black/10 text-slate-600 hover:bg-white'}`}>
              {t}
            </button>
          ))}
        </div>
        <div className={`${glass} p-4 flex flex-col gap-1.5`}>
          {specText[specTab].map((line) => (
            <p key={line} className="text-xs text-slate-700 leading-relaxed">· {line}</p>
          ))}
        </div>
        <div className={`${glass} p-4`}>
          <p className="text-xs italic leading-relaxed text-slate-700">「放在会议室里，客户第一句话总是问它是什么。展厅停留数据不是吹的。」</p>
          <p className="mt-1.5 text-[10.5px] text-slate-500">—— 品牌展厅运营者（示例评价）</p>
        </div>
      </section>

      {/* FAQ */}
      <section data-sec="faq" className="px-4 py-3 flex flex-col gap-2 scroll-mt-14">
        <h4 className="font-bold text-base">常见问题</h4>
        {faqs.map((f, i) => (
          <div key={f.q} className={`${glass} overflow-hidden`}>
            <button type="button" onClick={() => setFaq(faq === i ? -1 : i)} className="w-full text-left px-3.5 py-2.5 text-xs font-bold flex items-center justify-between gap-2">
              {f.q}<span className="text-teal-700">{faq === i ? '−' : '+'}</span>
            </button>
            {faq === i && <p className="px-3.5 pb-3 text-[11px] text-slate-600 leading-relaxed">{f.a}</p>}
          </div>
        ))}
      </section>

      {/* 页脚联系 */}
      <footer data-sec="contact" className="mt-2 bg-slate-900 text-white px-4 py-4 flex flex-col gap-2.5 scroll-mt-14">
        <p className="font-bold text-base">咨询订购 / 批量赠礼</p>
        <p className="text-xs text-slate-300">showroom@design-showroom.example · 企业批量与展厅合作可聊定制色</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => copyText('mail', 'showroom@design-showroom.example')} className="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold hover:bg-teal-100">
            {copied === 'mail' ? '已复制邮箱 ✓' : '复制咨询邮箱'}
          </button>
          <button type="button" onClick={() => copyText('bulk', `您好，想咨询 Translucent Core 批量订购（意向 ${qty} 件起，${themeSpec.label} ${sizeOpt} 号）。公司/场景：___，期望交付时间：___。`)}
            className="px-3.5 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-500">
            {copied === 'bulk' ? '批量咨询已复制 ✓' : '复制批量咨询模板'}
          </button>
          <button type="button" onClick={() => goto('hero')} className="px-3.5 py-1.5 rounded-lg border border-white/40 text-xs font-semibold hover:bg-white/10">回展台 ↑</button>
        </div>
        <p className="text-[10px] text-slate-400">示例站点 · 虚构产品、价格与条款，仅作模板演示 · THE DESIGN SHOWROOM</p>
      </footer>
    </div>
  );
}
