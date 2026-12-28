import React, { useEffect, useRef, useState } from 'react';
import coverImg from '../../assets/images/student-intern-resume-cover.webp';

/**
 * 大学生实习简历 · 完整可交互站点实例（不是封面图）
 * 点开模板详情后呈现一个真实可逛的实习简历网站：
 * 导航锚点 / Hero / 教育 / 经历时间线 / 项目切换 / 技能条 / 证书 / 联系下载。
 * 示例人物「陈小满」，所有数据标注示例、可替换。
 */

const NAV = [
  { id: 'intern-hero', label: '主页' },
  { id: 'intern-edu', label: '教育' },
  { id: 'intern-exp', label: '经历' },
  { id: 'intern-proj', label: '项目' },
  { id: 'intern-skill', label: '技能' },
  { id: 'intern-contact', label: '联系' },
] as const;

const TIMELINE = [
  {
    period: '2026.07 – 2026.09',
    kind: '实习',
    title: '产品运营实习生 · 校园生活服务平台',
    points: ['负责新生季活动页排期与文案，3 周上线 6 个专题页', '整理用户反馈 400+ 条，推动 2 个高频问题修复'],
    result: '活动页点击率 +18%',
    color: '#0E9F6E',
  },
  {
    period: '2025.09 – 至今',
    kind: '社团',
    title: '新媒体部部长 · 校学生会',
    points: ['带 8 人小组运营公众号，选题—排版—复盘全流程', '迎新季推文阅读量从 2k 做到 1.2w'],
    result: '粉丝净增 3,600',
    color: '#F59E0B',
  },
  {
    period: '2025.03 – 2025.06',
    kind: '课程项目',
    title: '《数据可视化》课程项目 · 食堂排队看板',
    points: ['用 Python 清洗 3 万条刷卡记录，做时段热力图', '小组答辩第一名，作品被学院公众号转载'],
    result: '课程成绩 94 分',
    color: '#2563EB',
  },
  {
    period: '2024.10 – 2025.01',
    kind: '自己做的',
    title: '二手书交换小站（独立完成）',
    points: ['用免费 AI 工具搭站，上线后在宿舍楼推广', '累计上架 800+ 本书，完成交换 260 单'],
    result: '校内真实用户 1,100+',
    color: '#DB2777',
  },
] as const;

const PROJECTS = [
  {
    key: 'book',
    tab: '二手书小站',
    name: '二手书交换小站',
    role: '独立策划 + 建站',
    desc: '解决学期末教材闲置、学弟学妹买书贵的问题：扫码上架、按课程搜索、宿舍楼自提。',
    metrics: ['上架 800+ 本', '完成交换 260 单', '用户 1,100+'],
    stack: ['网页建站', '表单收集', '社群运营'],
  },
  {
    key: 'canteen',
    tab: '食堂看板',
    name: '食堂排队热力看板',
    role: '数据处理 + 可视化',
    desc: '清洗 3 万条刷卡记录，按食堂/窗口/时段做热力图，帮同学错峰吃饭。',
    metrics: ['3 万条数据', '答辩第一名', '成绩 94 分'],
    stack: ['Python', 'Excel', '数据可视化'],
  },
  {
    key: 'media',
    tab: '公众号运营',
    name: '校学生会公众号迎新季',
    role: '选题 + 排版 + 复盘',
    desc: '迎新季做「新生生存指南」系列 8 篇，把报到、选课、社团招新讲成故事。',
    metrics: ['单篇阅读 1.2w', '粉丝 +3,600', '系列 8 篇'],
    stack: ['文案', '排版工具', '数据复盘'],
  },
] as const;

const SKILLS = [
  { name: '文案与内容策划', level: 88, note: '公众号系列 8 篇 · 阅读 1.2w' },
  { name: 'Excel / 数据整理', level: 82, note: '3 万条刷卡记录清洗' },
  { name: 'Python 入门', level: 65, note: '课程项目独立完成数据处理' },
  { name: '排版与视觉工具', level: 78, note: '推文排版、海报、活动页' },
  { name: '英语', level: 72, note: 'CET-6 · 512 分' },
] as const;

const CERTS = [
  { name: '大学英语六级', detail: 'CET-6 · 512 分', year: '2025' },
  { name: '计算机二级', detail: 'MS Office 高级应用', year: '2025' },
  { name: '校级优秀学生干部', detail: '新媒体部部长', year: '2026' },
  { name: '普通话二级甲等', detail: '92.1 分', year: '2024' },
] as const;

export function InternResumeDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState<string>('intern-hero');
  const [projKey, setProjKey] = useState<string>('book');
  const [copied, setCopied] = useState<string>('');
  const [barsOn, setBarsOn] = useState(false);
  const compact = deviceMode === 'mobile';
  const project = PROJECTS.find((p) => p.key === projKey) ?? PROJECTS[0];

  useEffect(() => {
    const t = setTimeout(() => setBarsOn(true), 350);
    return () => clearTimeout(t);
  }, []);

  const goto = (id: string) => {
    setActiveNav(id);
    rootRef.current
      ?.querySelector(`#${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(''), 1600);
    } catch {
      setCopied('');
    }
  };

  const download = () => {
    const text = [
      '陈小满（示例人物，可替换）',
      '求职意向：产品运营 / 内容运营实习生',
      '学校：示例大学 · 新闻传播学 · 大三（2028 届）',
      '可到岗：2027 年 1 月起 · 每周 4 天 · 可实习 6 个月',
      '',
      '教育背景：GPA 3.6/4.0，专业前 15%，校级奖学金',
      '实习经历：产品运营实习生（2026.07–2026.09），活动页点击率 +18%',
      '社团经历：校学生会新媒体部部长，公众号粉丝净增 3,600',
      '项目：二手书交换小站 / 食堂排队热力看板 / 迎新季推文系列',
      '技能：文案策划、Excel 数据整理、Python 入门、排版视觉、CET-6 512',
      '联系：chenxiaoman@example.com（示例）',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = '陈小满-实习简历-示例.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const sectionTitle = (cn: string, en: string) => (
    <div className="flex items-baseline gap-2 mb-2">
      <h3 className="text-[13px] font-extrabold text-slate-900">{cn}</h3>
      <span className="text-[9px] tracking-[0.18em] text-emerald-600 font-semibold">{en}</span>
      <span className="flex-1 h-px bg-emerald-100" />
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="w-full h-full overflow-y-auto rounded-xl bg-[#F0FAF4] text-slate-900 scroll-smooth"
    >
      {/* 站点导航 */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-emerald-100 px-3 py-2 flex items-center gap-1">
        <span className="text-[11px] font-extrabold mr-1 shrink-0">
          陈小满<span className="text-emerald-600">.</span>
        </span>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
          示例可替换
        </span>
        <nav className="ml-auto flex gap-0.5 overflow-x-auto">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => goto(n.id)}
              className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
                activeNav === n.id
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-slate-600 hover:bg-emerald-50'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-3 flex flex-col gap-3">
        {/* Hero */}
        <section id="intern-hero" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 overflow-hidden shadow-sm">
          <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-5'}`}>
            <div className={`${compact ? '' : 'col-span-3'} p-4`}>
              <div className="inline-flex items-center gap-1.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                正在找实习 · 2027 年 1 月可到岗
              </div>
              <h2 className="mt-2 text-[22px] leading-tight font-black">
                你好，我是陈小满
                <span className="block text-[13px] font-bold text-emerald-700 mt-1">
                  产品运营 / 内容运营实习生
                </span>
              </h2>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                示例大学新闻传播学大三。没等「有经验」才开始——运营过公众号、做过数据看板、
                独立上线过二手书小站。想把在校园里练出来的策划和数据能力，带到真实产品里。
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['每周可实习 4 天', '可实习 6 个月', '2028 届'].map((b) => (
                  <span key={b} className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-2.5 py-1">
                    {b}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => goto('intern-exp')}
                  className="text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-4 py-2 transition-colors"
                >
                  看我的经历 ↓
                </button>
                <button
                  onClick={download}
                  className="text-[11px] font-bold bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-4 py-2 transition-colors"
                >
                  下载简历
                </button>
              </div>
            </div>
            <div className={`${compact ? 'h-36' : 'col-span-2'} relative`}>
              <img src={coverImg} alt="陈小满示例照片" className="absolute inset-0 w-full h-full object-cover" />
              <span className="absolute bottom-2 right-2 text-[8px] bg-black/45 text-white rounded-full px-2 py-0.5">
                示例照片 · 换成你的
              </span>
            </div>
          </div>
          <div className="grid grid-cols-4 divide-x divide-emerald-50 border-t border-emerald-50 text-center">
            {[
              ['3.6', 'GPA / 4.0'],
              ['1.2w', '单篇推文阅读'],
              ['260 单', '二手书交换'],
              ['+18%', '活动页点击率'],
            ].map(([v, l]) => (
              <div key={l} className="py-2.5 hover:bg-emerald-50/60 transition-colors">
                <div className="text-[14px] font-black text-emerald-700">{v}</div>
                <div className="text-[9px] text-slate-500">{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 教育 */}
        <section id="intern-edu" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          {sectionTitle('教育背景', 'EDUCATION')}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[13px] font-extrabold">示例大学 · 新闻传播学（本科）</div>
              <div className="text-[11px] text-slate-500 mt-0.5">2024.09 – 2028.06 · 大三在读</div>
            </div>
            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-full px-2.5 py-1">
              GPA 3.6 · 专业前 15%
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['传播学概论 92', '数据新闻 94', '新媒体运营 90', '统计学基础 88', '校级奖学金 ×2'].map((c) => (
              <span key={c} className="text-[10px] bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 hover:border-emerald-200 transition-colors">
                {c}
              </span>
            ))}
          </div>
        </section>

        {/* 经历时间线 */}
        <section id="intern-exp" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          {sectionTitle('经历 · 没经验也能讲好故事', 'EXPERIENCE')}
          <div className="relative ml-1.5 border-l-2 border-dashed border-emerald-100 pl-4 flex flex-col gap-3">
            {TIMELINE.map((t) => (
              <article key={t.title} className="relative group">
                <span
                  className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-white transition-transform group-hover:scale-125"
                  style={{ background: t.color }}
                />
                <div className="rounded-xl border border-slate-100 hover:border-emerald-200 hover:shadow-sm transition-all p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[9px] font-bold text-white rounded-full px-2 py-0.5" style={{ background: t.color }}>
                      {t.kind}
                    </span>
                    <span className="text-[10px] text-slate-400">{t.period}</span>
                    <span className="ml-auto text-[10px] font-extrabold text-emerald-700">{t.result}</span>
                  </div>
                  <h4 className="mt-1.5 text-[12px] font-extrabold">{t.title}</h4>
                  <ul className="mt-1 text-[11px] leading-relaxed text-slate-600 list-disc pl-4">
                    {t.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 项目 */}
        <section id="intern-proj" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          {sectionTitle('项目作品', 'PROJECTS')}
          <div className="flex gap-1.5 mb-3">
            {PROJECTS.map((p) => (
              <button
                key={p.key}
                onClick={() => setProjKey(p.key)}
                className={`text-[10px] px-3 py-1.5 rounded-full font-bold transition-colors ${
                  projKey === p.key ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600 hover:bg-emerald-50'
                }`}
              >
                {p.tab}
              </button>
            ))}
          </div>
          <div key={project.key} className="rounded-xl bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-100 p-3.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <h4 className="text-[14px] font-black">{project.name}</h4>
              <span className="text-[10px] text-emerald-700 font-bold">{project.role}</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{project.desc}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {project.metrics.map((m) => (
                <span key={m} className="text-[10px] font-extrabold bg-white rounded-lg px-2 py-1 shadow-sm">{m}</span>
              ))}
              {project.stack.map((s) => (
                <span key={s} className="text-[10px] bg-white/60 text-slate-500 rounded-lg px-2 py-1">{s}</span>
              ))}
            </div>
          </div>
        </section>

        {/* 技能 + 证书 */}
        <section id="intern-skill" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          {sectionTitle('技能 · 只标真实水平', 'SKILLS')}
          <div className="flex flex-col gap-2.5">
            {SKILLS.map((s) => (
              <div key={s.name} className="group">
                <div className="flex items-baseline justify-between text-[11px]">
                  <span className="font-bold">{s.name}</span>
                  <span className="text-slate-400 text-[10px]">{s.note}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-emerald-50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-[width] duration-1000 ease-out group-hover:brightness-110"
                    style={{ width: barsOn ? `${s.level}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            {sectionTitle('证书与荣誉', 'CERTIFICATES')}
            <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2`}>
              {CERTS.map((c) => (
                <div key={c.name} className="rounded-xl border border-amber-100 bg-amber-50/50 p-2.5 hover:-translate-y-0.5 hover:shadow-sm transition-all">
                  <div className="text-[16px]">🏅</div>
                  <div className="text-[11px] font-extrabold mt-1">{c.name}</div>
                  <div className="text-[9px] text-slate-500">{c.detail} · {c.year}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 联系 */}
        <section id="intern-contact" className="scroll-mt-12 rounded-2xl bg-slate-900 text-white p-4 shadow-sm">
          <h3 className="text-[15px] font-black">想聊聊实习机会？</h3>
          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
            2027 年 1 月可到岗，每周 4 天，可实习 6 个月。示例联系方式，替换成你的即可投递。
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ['邮箱', 'chenxiaoman@example.com'],
              ['微信', 'chenxiaoman_demo'],
              ['电话', '138-0000-0000'],
            ].map(([label, value]) => (
              <button
                key={label}
                onClick={() => copy(label, value)}
                className="text-[11px] font-bold bg-white/10 hover:bg-white/20 rounded-full px-3.5 py-2 transition-colors"
              >
                {copied === label ? '✓ 已复制' : `${label}：${value}`}
              </button>
            ))}
            <button
              onClick={download}
              className="text-[11px] font-bold bg-emerald-500 hover:bg-emerald-400 text-white rounded-full px-4 py-2 transition-colors"
            >
              ⬇ 下载简历
            </button>
          </div>
          <p className="mt-3 text-[9px] text-slate-500">
            本页为模板示例站点，人物与数据均为示例，复制提示词后换成你的真实经历即可上线。
          </p>
        </section>
      </div>
    </div>
  );
}
