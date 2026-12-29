import React, { useEffect, useRef, useState } from 'react';
import coverImg from '../../assets/images/student-intern-resume-cover.webp';
import { InternTimelineShowcase } from './InternTimelineShowcase';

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

type CertKey = 'cet6' | 'ncre2' | 'cadre' | 'mandarin';
type OfficeWorkTab = 'excel' | 'word' | 'ppt';

const SKILLS = [
  { name: '文案与内容策划', level: 88, note: '公众号系列 8 篇 · 阅读 1.2w', certId: 'cadre' as CertKey },
  { name: 'Excel / 数据整理', level: 82, note: '3 万条刷卡记录清洗', certId: 'ncre2' as CertKey },
  { name: 'Python 入门', level: 65, note: '课程项目独立完成数据处理', certId: 'ncre2' as CertKey },
  { name: '排版与视觉工具', level: 78, note: '推文排版、海报、活动页', certId: 'ncre2' as CertKey },
  { name: '英语', level: 72, note: 'CET-6 · 512 分 · 附英语自介', certId: 'cet6' as CertKey },
] as const;

const CERTS: {
  id: CertKey;
  code: string;
  name: string;
  detail: string;
  year: string;
  issuer: string;
  actionHint: string;
  sampleNote: string;
  accent: string;
  paperTint: string;
}[] = [
  {
    id: 'cet6',
    code: 'CET-6',
    name: '大学英语六级',
    detail: '512 分（阅读 189 · 听力 168）',
    year: '2025.06',
    issuer: '英语能力证明 · 示例样张',
    actionHint: '英语自介 · 试听',
    sampleNote: '可替换为本人成绩单照片或扫描件',
    accent: '#0E9F6E',
    paperTint: 'from-[#F4FBF7] to-[#FFFFFF]',
  },
  {
    id: 'ncre2',
    code: 'NCRE-2',
    name: '计算机二级',
    detail: 'MS Office 高级应用 · 良好',
    year: '2025.09',
    issuer: '办公软件能力 · 示例样张',
    actionHint: '挂载小作品',
    sampleNote: '可替换为本人证书实拍或作品链接',
    accent: '#1D4ED8',
    paperTint: 'from-[#F4F7FC] to-[#FFFFFF]',
  },
  {
    id: 'cadre',
    code: 'HONOR',
    name: '校级优秀学生干部',
    detail: '新媒体部部长 · 团队 8 人',
    year: '2026.05',
    issuer: '荣誉证书 · 示例样张',
    actionHint: '证书与合影槽',
    sampleNote: '可上传领奖合影或校内红头文件截图',
    accent: '#B45309',
    paperTint: 'from-[#FDF9F1] to-[#FFFFFF]',
  },
  {
    id: 'mandarin',
    code: 'PSC',
    name: '普通话二级甲等',
    detail: '92.1 分 · 吐字清晰',
    year: '2024.11',
    issuer: '语言表达证明 · 示例样张',
    actionHint: '证书 · 试听',
    sampleNote: '适合答辩、主持、口播类岗位附证',
    accent: '#0F766E',
    paperTint: 'from-[#F2FAF9] to-[#FFFFFF]',
  },
];

const ENGLISH_INTRO = {
  en: "Hi, I'm Xiaoman Chen, a junior majoring in Journalism and Communication. During campus life, I never waited for a perfect title to start building things. I led an 8-person student media team, cleaned 30,000 dining-hall records in Python and Excel, and launched a small textbook-exchange site used by over 1,100 classmates. I'm available four days a week starting January 2027, and I'd love to bring steady curiosity and hands-on execution to your team.",
  zh: '你好，我是陈小满，新闻传播学大三在读。在大学里我没有等「头衔齐全」才开始动手——我带过 8 人新媒体小组，用 Python 和 Excel 清洗过 3 万条食堂刷卡数据，也独立上线过服务 1,100 多名同学的二手书交换小站。我从 2027 年 1 月起每周可到岗 4 天，很希望能把好奇心和扎实执行力带到团队里。',
};

const MANDARIN_SAMPLE = {
  text: '大家好，我是陈小满。在过去一年的新媒体统筹和产品运营实习里，我学会了把复杂的信息讲清楚、把承诺过的小事按时交付。期待有机会和大家一起把下一件作品做好。',
  label: '30 秒答辩开场示范',
};

const OFFICE_EXCEL_ROWS = [
  { window: '一食堂 · 套餐档', meals: 4280, waitMin: 6.2, tip: '12:20 后错峰' },
  { window: '二食堂 · 麻辣烫', meals: 5140, waitMin: 9.8, tip: '建议增设叫号' },
  { window: '三食堂 · 面食区', meals: 3690, waitMin: 4.5, tip: '出餐稳定' },
  { window: '风味窗 · 盖饭', meals: 4610, waitMin: 7.4, tip: '午高峰分流' },
] as const;

export function InternResumeDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeNav, setActiveNav] = useState<string>('intern-hero');
  const [projKey, setProjKey] = useState<string>('book');
  const [copied, setCopied] = useState<string>('');
  const [barsOn, setBarsOn] = useState(false);
  const [selectedCertId, setSelectedCertId] = useState<CertKey>('cet6');
  const [showZhTrans, setShowZhTrans] = useState(true);
  const [officeTab, setOfficeTab] = useState<OfficeWorkTab>('excel');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string>('');
  const [certPhotos, setCertPhotos] = useState<Partial<Record<CertKey, string>>>({});
  const compact = deviceMode === 'mobile';
  const project = PROJECTS.find((p) => p.key === projKey) ?? PROJECTS[0];
  const selectedCert = CERTS.find((c) => c.id === selectedCertId) ?? CERTS[0];

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = (id: string, text: string, lang: 'en-US' | 'zh-CN') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('当前浏览器暂不支持语音朗读，可直接复制稿件查看。');
      return;
    }
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    setSpeechNotice('');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = lang === 'en-US' ? 0.94 : 1.0;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => {
      setSpeakingId(null);
      setSpeechNotice('未能启动系统语音，请直接复制下方文字稿。');
    };
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const handleCertPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setCertPhotos((prev) => ({ ...prev, [selectedCertId]: result }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const excelTotalMeals = OFFICE_EXCEL_ROWS.reduce((acc, r) => acc + r.meals, 0);
  const excelAvgWait = (
    OFFICE_EXCEL_ROWS.reduce((acc, r) => acc + r.waitMin, 0) / OFFICE_EXCEL_ROWS.length
  ).toFixed(1);
  const excelMaxWait = Math.max(...OFFICE_EXCEL_ROWS.map((r) => r.waitMin)).toFixed(1);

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

        {/* 经历时间线 · 网页多元化展示（短片 / 账号粉丝 / 实操对比 / 数据看板） */}
        <section id="intern-exp" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          {sectionTitle('经历 · 告别纸面文字，点开看真实内容', 'EXPERIENCE')}
          <InternTimelineShowcase compact={compact} />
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

        {/* 技能 + 对应证书照片与挂载小作品 */}
        <section id="intern-skill" className="scroll-mt-12 rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          {sectionTitle('技能 · 点击联动证书与证据', 'SKILLS')}
          <div className="flex flex-col gap-2">
            {SKILLS.map((s) => {
              const linked = selectedCertId === s.certId;
              return (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setSelectedCertId(s.certId)}
                  className={`group text-left rounded-lg px-2 py-1.5 -mx-2 transition-colors ${
                    linked ? 'bg-emerald-50/75' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-900">
                      {s.name}
                      {linked && (
                        <span className="ml-1.5 text-[9px] font-medium text-emerald-700">
                          已联动证书
                        </span>
                      )}
                    </span>
                    <span className="text-slate-500 text-[10px] truncate">{s.note}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-emerald-100/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-[width] duration-1000 ease-out"
                      style={{ width: barsOn ? `${s.level}%` : '0%' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-emerald-100">
            {sectionTitle('证书档案 · 照片预览与挂载作品', 'CERTIFICATES')}
            <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2`}>
              {CERTS.map((c) => {
                const active = selectedCertId === c.id;
                const hasPhoto = Boolean(certPhotos[c.id]);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCertId(c.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      active
                        ? 'bg-white border-emerald-500 shadow-sm ring-1 ring-emerald-500/20'
                        : 'bg-[#FAFBF9] border-slate-200/80 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[9px] font-bold tracking-[0.12em]"
                        style={{ color: c.accent }}
                      >
                        {c.code}
                      </span>
                      <span className="text-[9px] text-slate-400 tabular-nums">{c.year}</span>
                    </div>
                    <div className="text-[11px] font-bold text-slate-900 mt-1.5 leading-snug">
                      {c.name}
                    </div>
                    <div className="text-[9.5px] text-slate-500 mt-0.5 truncate">
                      {hasPhoto ? '已换入实拍照片' : c.actionHint}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Hidden local photo picker for certificate preview */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCertPhotoChange}
            />

            {/* Linked Certificate Proof Panel */}
            <div className="mt-3 rounded-xl border border-slate-200/80 bg-[#FAFBF9] p-3.5">
              <div className={`grid gap-3.5 ${compact ? 'grid-cols-1' : 'grid-cols-12'}`}>
                {/* Left: Archival Certificate Specimen or User Uploaded Photo */}
                <div className={`${compact ? '' : 'col-span-5'} flex flex-col gap-2`}>
                  <div
                    className={`relative aspect-[4/3] rounded-lg border border-stone-900/12 bg-gradient-to-br ${selectedCert.paperTint} overflow-hidden flex flex-col justify-between p-3`}
                  >
                    {certPhotos[selectedCert.id] ? (
                      <img
                        src={certPhotos[selectedCert.id]}
                        alt={`${selectedCert.name} 证书实拍`}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-[8.5px] tracking-[0.14em] text-slate-400">
                          <span>{selectedCert.code}</span>
                          <span>示例样张</span>
                        </div>
                        <div className="text-center my-auto px-1">
                          <div
                            className="font-serif text-[14px] font-semibold leading-snug"
                            style={{ color: selectedCert.accent }}
                          >
                            {selectedCert.name}
                          </div>
                          <div className="mt-1 text-[10px] text-slate-700 font-medium tabular-nums">
                            {selectedCert.detail}
                          </div>
                          <div className="mt-1.5 mx-auto w-12 h-px bg-stone-900/15" />
                          <div className="mt-1 text-[8.5px] text-slate-400">
                            陈小满 · {selectedCert.year}
                          </div>
                        </div>
                        <div className="text-[8px] text-slate-400 text-center">
                          {selectedCert.issuer}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-slate-400 truncate">
                      {certPhotos[selectedCert.id] ? '仅当前浏览器本地预览' : selectedCert.sampleNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="shrink-0 font-semibold text-emerald-700 hover:underline underline-offset-2"
                    >
                      {certPhotos[selectedCert.id] ? '更换照片' : '上传照片预览'}
                    </button>
                  </div>
                </div>

                {/* Right: Tailored Verifiable Content */}
                <div className={`${compact ? '' : 'col-span-7'} flex flex-col gap-2.5 min-w-0`}>
                  {selectedCert.id === 'cet6' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-[12px] font-bold text-slate-900">
                            英语自我介绍 · 约 45 秒
                          </h4>
                          <p className="text-[9.5px] text-slate-500">
                            有六级证书，直接附一段能听能读的口语自介更让人信服
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-[10px]">
                          <button
                            type="button"
                            onClick={() => setShowZhTrans((v) => !v)}
                            className="text-slate-600 hover:text-slate-900 underline underline-offset-2"
                          >
                            {showZhTrans ? '仅看英文' : '中英对照'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSpeak('cet6', ENGLISH_INTRO.en, 'en-US')}
                            className="px-2 py-0.5 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors"
                          >
                            {speakingId === 'cet6' ? '停止朗读' : '朗读试听'}
                          </button>
                          <button
                            type="button"
                            onClick={() => copy('英语自介', ENGLISH_INTRO.en)}
                            className="px-2 py-0.5 rounded border border-slate-200 bg-white text-slate-700 font-medium hover:border-emerald-300"
                          >
                            {copied === '英语自介' ? '已复制' : '复制'}
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] leading-[1.68] text-slate-800 bg-white border border-slate-200/70 rounded-lg p-2.5 font-serif">
                        “{ENGLISH_INTRO.en}”
                      </p>
                      {showZhTrans && (
                        <p className="text-[10.5px] leading-[1.65] text-slate-500">
                          {ENGLISH_INTRO.zh}
                        </p>
                      )}
                      {speechNotice && (
                        <p className="text-[10px] text-amber-700">{speechNotice}</p>
                      )}
                    </>
                  )}

                  {selectedCert.id === 'ncre2' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-[12px] font-bold text-slate-900">
                            计算机二级挂载小作品
                          </h4>
                          <p className="text-[9.5px] text-slate-500">
                            证书之外直接挂出 Excel / Word / PPT 实操样张（示例数据可替换）
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] border-b border-slate-200">
                          {(
                            [
                              { key: 'excel', label: 'Excel 透视' },
                              { key: 'word', label: 'Word 目录' },
                              { key: 'ppt', label: 'PPT 单页' },
                            ] as const
                          ).map((t) => (
                            <button
                              key={t.key}
                              type="button"
                              onClick={() => setOfficeTab(t.key)}
                              className={`pb-1 border-b-2 -mb-px transition-colors whitespace-nowrap ${
                                officeTab === t.key
                                  ? 'border-blue-600 text-blue-700 font-bold'
                                  : 'border-transparent text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {officeTab === 'excel' && (
                        <div className="rounded-lg border border-slate-200/80 bg-white overflow-hidden text-[10px] tabular-nums">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200/80">
                                <tr>
                                  <th className="py-1.5 px-2 font-semibold">食堂窗口</th>
                                  <th className="py-1.5 px-2 font-semibold text-right">月刷卡量</th>
                                  <th className="py-1.5 px-2 font-semibold text-right">均等(分)</th>
                                  <th className="py-1.5 px-2 font-semibold">建议</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-slate-700">
                                {OFFICE_EXCEL_ROWS.map((r) => (
                                  <tr key={r.window}>
                                    <td className="py-1.5 px-2 whitespace-nowrap">{r.window}</td>
                                    <td className="py-1.5 px-2 text-right">{r.meals.toLocaleString()}</td>
                                    <td className="py-1.5 px-2 text-right">{r.waitMin.toFixed(1)}</td>
                                    <td className="py-1.5 px-2 text-slate-500 whitespace-nowrap">{r.tip}</td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot className="bg-blue-50/60 border-t border-blue-100 text-blue-900 font-semibold">
                                <tr>
                                  <td className="py-1.5 px-2">汇总公式</td>
                                  <td className="py-1.5 px-2 text-right">SUM {excelTotalMeals.toLocaleString()}</td>
                                  <td className="py-1.5 px-2 text-right">AVG {excelAvgWait}</td>
                                  <td className="py-1.5 px-2 whitespace-nowrap">MAX {excelMaxWait}m</td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </div>
                      )}

                      {officeTab === 'word' && (
                        <div className="rounded-lg border border-slate-200/80 bg-white p-3 text-[10.5px] leading-relaxed flex flex-col gap-1">
                          <div className="text-[9px] tracking-[0.14em] text-blue-700 font-semibold mb-0.5">
                            自动生成目录 · 毕业 / 调研报告模板
                          </div>
                          {[
                            ['摘要与关键词', 'I'],
                            ['1. 校园食堂高峰调研背景', '01'],
                            ['  1.1 数据来源与清洗口径（3 万条）', '02'],
                            ['2. 排队热力结论与错峰建议', '05'],
                            ['附录 · 问卷量表与页眉页脚规范', '09'],
                          ].map(([title, pg]) => (
                            <div key={title} className="flex items-baseline gap-2 text-slate-700">
                              <span className="whitespace-pre">{title}</span>
                              <span className="flex-1 border-b border-dotted border-slate-300" />
                              <span className="text-slate-400 tabular-nums">{pg}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {officeTab === 'ppt' && (
                        <div className="rounded-lg border border-slate-200/80 bg-slate-900 text-white p-3.5 aspect-[16/7.5] flex flex-col justify-between">
                          <div className="text-[9px] tracking-[0.16em] text-emerald-300">
                            PPT 汇报单页样张 · 2026 迎新复盘
                          </div>
                          <div className="flex items-end justify-between gap-3">
                            <div>
                              <div className="text-[14px] font-bold leading-snug">
                                8 篇系列推文 · 单篇最高 1.2w 阅读
                              </div>
                              <div className="text-[10px] text-slate-300 mt-0.5">
                                结构：痛点开篇 → 实拍图解 → 行动清单 → 次周复盘
                              </div>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <div className="text-[16px] font-black text-amber-300">+3,600</div>
                              <div className="text-[9px] text-slate-400">粉丝净增</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {selectedCert.id === 'cadre' && (
                    <div className="flex flex-col gap-2">
                      <h4 className="text-[12px] font-bold text-slate-900">
                        校级优秀学生干部 · 佐证说明
                      </h4>
                      <p className="text-[11px] leading-[1.7] text-slate-600">
                        担任校学生会新媒体部部长期间，带 8 人小组完成迎新季「新生生存指南」系列 8 篇，建立选题周会、排版规范与发后 72 小时复盘流程。
                      </p>
                      <div className="text-[10px] text-slate-500 bg-white border border-slate-200/70 rounded-lg px-2.5 py-2">
                        建议在左侧上传一张「领奖现场合影」或「红头文件证书实拍」，比单纯写头衔更有温度、也更有说服力。
                      </div>
                    </div>
                  )}

                  {selectedCert.id === 'mandarin' && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[12px] font-bold text-slate-900">
                          普通话二级甲等 · {MANDARIN_SAMPLE.label}
                        </h4>
                        <button
                          type="button"
                          onClick={() => toggleSpeak('mandarin', MANDARIN_SAMPLE.text, 'zh-CN')}
                          className="px-2 py-0.5 rounded bg-teal-600 text-white text-[10px] font-semibold hover:bg-teal-700 transition-colors shrink-0"
                        >
                          {speakingId === 'mandarin' ? '停止朗读' : '试听示范'}
                        </button>
                      </div>
                      <p className="text-[11px] leading-[1.7] text-slate-700 bg-white border border-slate-200/70 rounded-lg p-2.5">
                        「{MANDARIN_SAMPLE.text}」
                      </p>
                      <p className="text-[10px] text-slate-500">
                        可搭配左侧证书扫描件，投递活动主持、新媒体出镜或产品宣讲实习时尤为加分。
                      </p>
                      {speechNotice && (
                        <p className="text-[10px] text-amber-700">{speechNotice}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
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
