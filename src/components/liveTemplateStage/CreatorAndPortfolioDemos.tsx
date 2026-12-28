import React, { useState } from 'react';
import { CRYSTAL_THEMES, CrystalCube3D, type CrystalThemeId } from '../CrystalCube3D';


/* ---------------- NEW: 海外脱口秀巡演站 ---------------- */
export function StandupComedianDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [jokeIdx, setJokeIdx] = useState(0);
  const [booked, setBooked] = useState<string | null>(null);
  const jokes = [
    '「在伦敦打车就像找前任复合——起步价很高，而且永远绕路。」',
    '「AI 抢不走脱口秀演员的工作，因为机器人还没学会在冷场时强颜欢笑。」',
    '「我爸问我什么时候找份正经工作，我说我现在每天逗笑 800 个人，比他公司年会管用。」',
  ];
  const shows = [
    { city: 'New York · Beacon Theatre', date: '10/18', status: '余票紧张' },
    { city: 'London · Hammersmith Apollo', date: '10/25', status: '可购票' },
    { city: 'Chicago · Chicago Theatre', date: '11/01', status: '可购票' },
  ];

  return (
    <div className="w-full h-full bg-[#110D0A] text-[#F7F1E8] p-4 flex flex-col justify-between gap-3 overflow-y-auto relative">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
        <div>
          <p className="font-serif text-lg tracking-wide text-amber-200">ALEXEI VOLKOV</p>
          <p className="text-[10px] text-amber-100/60">Stand-Up Comedy · World Tour 2027</p>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
          ● LIVE 巡演中
        </span>
      </div>

      <div className="rounded-xl bg-[#1C1611] border border-amber-400/20 p-3.5 flex flex-col gap-2">
        <p className="text-[10px] font-mono text-amber-400">热门 Crowd Work 现场摘录</p>
        <p className="text-xs sm:text-sm leading-relaxed text-amber-50">{jokes[jokeIdx]}</p>
        <button
          type="button"
          onClick={() => setJokeIdx((i) => (i + 1) % jokes.length)}
          className="self-start px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-bold hover:bg-amber-300"
        >
          换个段子哈哈一下
        </button>
      </div>

      <div className={`grid gap-2 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {shows.map((s) => (
          <div key={s.city} className="rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col gap-1.5">
            <span className="font-mono text-[10px] text-amber-300">{s.date} · {s.status}</span>
            <span className="text-[11px] font-semibold truncate">{s.city}</span>
            <button
              type="button"
              onClick={() => setBooked(s.city)}
              className={`py-1 rounded text-[10px] font-bold transition-colors ${
                booked === s.city ? 'bg-emerald-400 text-slate-950' : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {booked === s.city ? '已锁座占位' : '抢购门票'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- NEW: 深夜播客脱口秀 ---------------- */
export function PodcastTalkshowDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [ep, setEp] = useState(0);
  const [playing, setPlaying] = useState(true);
  const episodes = [
    { num: 'EP 247', title: '建筑与未来城市漫谈', guest: 'Aisha Khan', dur: '52:10' },
    { num: 'EP 246', title: '凌晨三点还在写代码的人', guest: 'Kenji Tanaka', dur: '44:28' },
    { num: 'EP 245', title: '喜剧演员如何克服冷场', guest: 'Marcus Cole', dur: '61:05' },
  ];

  return (
    <div className="w-full h-full bg-[#0C1A1D] text-white p-4 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-serif text-lg text-amber-200">The Late Night Conversation</p>
          <p className="text-[10px] text-teal-200/70">Elias Thorne 深夜对谈播客</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-bold"
        >
          {playing ? '⏸ 暂停' : '▶ 播放'}
        </button>
      </div>

      <div className="rounded-xl bg-[#13292D] border border-teal-400/20 p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-amber-200">{episodes[ep].num} · {episodes[ep].title}</span>
          <span className="font-mono text-[10px] text-teal-200/70">{episodes[ep].dur}</span>
        </div>
        <div className="h-12 flex items-end gap-1 px-1">
          {Array.from({ length: 28 }).map((_, i) => (
            <span
              key={i}
              className={`flex-1 rounded-full bg-gradient-to-t from-teal-400 to-amber-300 ${playing ? 'anim-eq-bar' : ''}`}
              style={{
                height: `${28 + ((i * 23) % 72)}%`,
                animationDelay: `${(i * 90) % 900}ms`,
              }}
            />
          ))}
        </div>
        <p className="text-[10.5px] text-teal-100/75">本期嘉宾：{episodes[ep].guest}</p>
      </div>

      <div className={`grid gap-2 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {episodes.map((item, idx) => (
          <button
            key={item.num}
            type="button"
            onClick={() => {
              setEp(idx);
              setPlaying(true);
            }}
            className={`p-2.5 rounded-lg text-left border transition-colors ${
              idx === ep ? 'bg-amber-400/15 border-amber-300/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <p className="font-mono text-[10px] text-amber-300">{item.num}</p>
            <p className="text-[11px] font-semibold truncate">{item.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- NEW: 命令行交互简历 ---------------- */
export function TerminalResumeDemo({ deviceMode: _deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const cmds: Record<string, string[]> = {
    whoami: ['Lex · 全栈开发者 & 创意前端工程师', '擅长把冰冷的功能做成有体温、有动效的网页。'],
    experience: ['├─ 2021-至今 · Studio Form · 高级前端负责人', '├─ 2019-2021 · InnoLabs · 全栈工程师', '└─ 2017-2019 · PixelCore · UI 动效开发'],
    skills: ['React / TypeScript / Tailwind / WebGL / Node.js', '审美在线 · 性能洁癖 · 乐于写好玩的小工具'],
    contact: ['Email: lex@terminal.dev', 'GitHub: github.com/lex-creative'],
    fun: ['☕ 每天 3 杯手冲 | 🎸 周末弹木吉他 | 🐱 一只叫 Pixel 的橘猫'],
  };
  const [active, setActive] = useState<string>('whoami');

  return (
    <div className="w-full h-full bg-[#0B0F14] text-emerald-300 font-mono p-4 flex flex-col gap-3 overflow-y-auto text-xs">
      <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
        <span className="ml-2 text-[10.5px] text-slate-400">lex@portfolio:~</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {Object.keys(cmds).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setActive(k)}
            className={`px-2.5 py-1 rounded text-[10.5px] transition-colors ${
              active === k
                ? 'bg-emerald-400 text-slate-950 font-bold'
                : 'bg-white/10 text-emerald-200 hover:bg-white/15'
            }`}
          >
            $ {k}
          </button>
        ))}
      </div>

      <div className="flex-1 rounded-xl bg-[#111822] border border-emerald-500/20 p-3.5 flex flex-col gap-1.5 leading-relaxed">
        <p className="text-amber-300">lex@portfolio:~$ {active}</p>
        {cmds[active].map((line) => (
          <p key={line} className="text-slate-100">{line}</p>
        ))}
        <p className="text-emerald-400/70 mt-auto pt-2 text-[10px]">点击上方任意命令切换输出内容 _</p>
      </div>
    </div>
  );
}

/* ---------------- NEW: 杂志风故事简历 ---------------- */
export function EditorialBioDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const [ch, setCh] = useState(0);
  const chapters = [
    { key: '01 起源', title: '从纸媒排版到数字叙事', quote: '「好设计像一篇耐读的散文，不喧哗却让人久久记得。」', body: '毕业于伦敦皇家艺术学院，早年为独立杂志做版式设计，后来把纸张留白带入网页世界。' },
    { key: '02 理念', title: '用真实的故事连接人与品牌', quote: '「冰冷的参数会被遗忘，但打动人心的节奏永远有效。」', body: '坚持少即是多的视觉克制，拒绝模板化的廉价弹窗与套路排版。' },
    { key: '03 作品', title: '跨越伦敦、巴黎与纽约的合作', quote: '「每一个项目，都是一次共同编写新章节的旅程。」', body: '服务过独立书店、精品咖啡、艺术画廊与科技初创品牌。' },
    { key: '04 愿景', title: '做有生命力的安静网页', quote: '「希望十年后再打开你的网站，依然觉得体面、温柔。」', body: '目前开放远程品牌官网与个人数字花园定制预约。' },
  ];

  return (
    <div className="w-full h-full bg-[#F7F3EA] text-[#2B2622] p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-y-auto">
      <div className="flex items-baseline justify-between border-b border-[#D8CEC0] pb-2">
        <span className="font-serif text-lg font-bold">ELIZA CARTER</span>
        <span className="text-[10px] text-[#8A7360]">叙事型「关于我」简历</span>
      </div>

      <div className={`grid gap-3 my-auto ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-4'} flex flex-col gap-1.5`}>
          {chapters.map((c, idx) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCh(idx)}
              className={`px-3 py-2 rounded-lg text-left text-xs font-serif transition-colors ${
                idx === ch ? 'bg-[#A85537] text-white font-semibold' : 'bg-white/70 text-[#5C4E44] hover:bg-white'
              }`}
            >
              {c.key}
            </button>
          ))}
        </div>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-8'} rounded-xl bg-white border border-[#E5DCCF] p-4 flex flex-col gap-2`}>
          <p className="font-serif text-base font-bold text-[#2B2622]">{chapters[ch].title}</p>
          <p className="text-xs italic text-[#A85537] border-l-2 border-[#A85537] pl-2.5">
            {chapters[ch].quote}
          </p>
          <p className="text-xs text-[#544A42] leading-relaxed">{chapters[ch].body}</p>
        </div>
      </div>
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
  const dragRef = React.useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const isMobile = deviceMode === 'mobile';
  const themeSpec = CRYSTAL_THEMES[themeId];
  const cubeSize = isMobile ? 86 : 112;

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

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden text-slate-900 select-none"
      style={{
        background: 'linear-gradient(155deg, #EEF2F7 0%, #E3E9F1 55%, #D9E1EB 100%)',
      }}
    >
      {/* Top Showroom Header */}
      <div className="shrink-0 px-4 py-2.5 flex items-center justify-between border-b border-black/5 bg-white/45 backdrop-blur-md">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.14em] text-slate-900 truncate">
            THE DESIGN SHOWROOM
          </p>
          <p className="text-[9.5px] tracking-[0.1em] text-slate-500">
            TRANSLUCENT CORE · 3D 交互展厅
          </p>
        </div>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/75 border border-black/5 text-slate-600 shrink-0">
          {themeSpec.label}
        </span>
      </div>

      {/* Main Bento Stage */}
      <div className="flex-1 min-h-0 p-3 sm:p-4 grid grid-cols-12 gap-2.5 sm:gap-3 items-center">
        {/* Left info card (desktop only) */}
        {!isMobile && (
          <div className="col-span-3 flex flex-col gap-2.5">
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">OPTICAL CORE</p>
              <p className="mt-1 text-xs font-semibold text-slate-900">双层折射晶体</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-600">
                外层 2×2 切割玻璃壳与内层反向自转暖光核，支持自由拖拽与展开。
              </p>
            </div>
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">交互提示</p>
              <p className="mt-1 text-[10.5px] text-slate-600">按住中间水晶任意拖拽旋转</p>
              <p className="mt-0.5 text-[10.5px] text-slate-600">点击下方按钮切换拆解与材质</p>
            </div>
          </div>
        )}

        {/* Center Interactive 3D Crystal Viewport */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`${
            isMobile ? 'col-span-12 h-[270px]' : 'col-span-6 h-full min-h-[260px]'
          } relative flex flex-col items-center justify-center rounded-2xl cursor-grab active:cursor-grabbing touch-none`}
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

        {/* Right telemetry cards (desktop only) */}
        {!isMobile && (
          <div className="col-span-3 flex flex-col gap-2.5">
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">GLOBAL REACH</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">2.5M</p>
              <p className="text-[10px] text-emerald-700 font-semibold">+18.4% 展厅停留提升</p>
            </div>
            <div className="rounded-xl bg-white/72 backdrop-blur-md border border-white/80 shadow-sm p-3 flex flex-col gap-1.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-500">材质状态</p>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-slate-600">结构形态</span>
                <span className="font-semibold text-slate-900">
                  {exploded ? '展开折射' : '闭合立方'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-slate-600">渲染引擎</span>
                <span className="font-mono text-[10px] text-slate-700">CSS 3D</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 bg-white/65 backdrop-blur-md border-t border-black/5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(Object.keys(CRYSTAL_THEMES) as CrystalThemeId[]).map((id) => {
            const t = CRYSTAL_THEMES[id];
            const active = id === themeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setThemeId(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold transition-all border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: t.swatch }}
                />
                <span className="whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${
              exploded
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'
            }`}
          >
            {exploded ? '还原立方' : '展开变换'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSpin((v) => {
                const next = !v;
                if (next) setRot(null);
                return next;
              });
            }}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${
              autoSpin
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/85 text-slate-700 border-black/10 hover:bg-white'
            }`}
          >
            {autoSpin ? '暂停旋转' : '自动旋转'}
          </button>
        </div>
      </div>
    </div>
  );
}
