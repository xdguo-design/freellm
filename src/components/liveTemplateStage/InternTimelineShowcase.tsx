import React, { useEffect, useRef, useState } from 'react';
import meetingImg from '../../assets/images/media_reel_meeting_1798524357423.jpg';
import filmingImg from '../../assets/images/media_reel_filming_1798524360516.jpg';
import editingImg from '../../assets/images/media_reel_editing_1798524363003.jpg';

export type TimelineId = 'intern' | 'media' | 'canteen' | 'books';

interface TimelineMeta {
  id: TimelineId;
  period: string;
  kind: string;
  title: string;
  summary: string;
  result: string;
  color: string;
  proofLabel: string;
}

const TIMELINE_ITEMS: TimelineMeta[] = [
  {
    id: 'intern',
    period: '2026.07 – 2026.09',
    kind: '实习',
    title: '产品运营实习生 · 校园生活服务平台',
    summary: '把纸面上的“负责活动页排期”换成可点开的改版前后对比与 6 期上线节奏。',
    result: '活动页点击率 +18%',
    color: '#0E9F6E',
    proofLabel: '改版对比',
  },
  {
    id: 'media',
    period: '2025.09 – 至今',
    kind: '社团',
    title: '新媒体部部长 · 校学生会',
    summary: '带 8 人小组运营公众号与日常短片：直接放上 12 秒纪实短片、涨粉曲线与账号主页。',
    result: '粉丝净增 3,600',
    color: '#D97706',
    proofLabel: '短片 · 账号',
  },
  {
    id: 'canteen',
    period: '2025.03 – 2025.06',
    kind: '课程项目',
    title: '《数据可视化》课程项目 · 食堂排队看板',
    summary: '清洗 3 万条刷卡记录做错峰热力看板，点选时段直接查看各窗口等待分钟数。',
    result: '课程成绩 94 分',
    color: '#2563EB',
    proofLabel: '热力演示',
  },
  {
    id: 'books',
    period: '2024.10 – 2025.01',
    kind: '自己做的',
    title: '二手书交换小站（独立完成）',
    summary: '把“上架 800 本书”变成真实可筛选的迷你书架，面试官一眼看懂产品逻辑。',
    result: '校内真实用户 1,100+',
    color: '#DB2777',
    proofLabel: '迷你书架',
  },
];

/* ------------------ 新媒体部：生活短片分镜 ------------------ */
const REEL_SCENES = [
  {
    id: 'meeting',
    img: meetingImg,
    timeLabel: '00:00',
    chapter: '01 选题周会',
    caption: '周一晚在活动室画分镜，把新生最容易踩坑的选课和报到拆成 8 期故事。',
    origin: 'origin-left',
  },
  {
    id: 'filming',
    img: filmingImg,
    timeLabel: '00:04',
    chapter: '02 迎新跟拍',
    caption: '趁下午四点的树影光线，拿着手机稳定器在林荫道边走边拍新生报到日常。',
    origin: 'origin-center',
  },
  {
    id: 'editing',
    img: editingImg,
    timeLabel: '00:08',
    chapter: '03 夜灯剪辑',
    caption: '回宿舍戴上耳机剪完最后 10 秒卡点，顺手记下发后 72 小时的完读率复盘。',
    origin: 'origin-right',
  },
] as const;

/* ------------------ 新媒体部：双账号粉丝档案 ------------------ */
const SOCIAL_ACCOUNTS = {
  official: {
    tab: '社团公众号',
    name: '校园新声 · 学生会',
    handle: '示例账号 · @campus_voice_demo',
    platform: '微信公众号',
    bio: '记录校园里的真实故事：迎新生存指南、食堂错峰表、社团百态与人物专访。',
    followers: '14,280',
    netGain: '+3,600',
    posts: '48 篇',
    peak: '1.2w 阅读',
    growth: [
      { month: '09月', total: 10680, delta: 420 },
      { month: '10月', total: 11490, delta: 810 },
      { month: '11月', total: 12180, delta: 690 },
      { month: '12月', total: 12740, delta: 560 },
      { month: '01月', total: 13410, delta: 670 },
      { month: '02月', total: 14280, delta: 870 },
    ],
    highlights: [
      { title: '新生生存指南｜报到第一天别急着买这 5 样东西', tag: '图文', stat: '1.2w 阅读' },
      { title: '林荫道上的 24 小时：我们跟拍了 6 位迎新志愿者', tag: '短片', stat: '8,460 播放' },
      { title: '期中周图书馆哪层最好找座位？我们蹲点了 3 天', tag: '实测', stat: '6,920 阅读' },
    ],
  },
  personal: {
    tab: '生活记录号',
    name: '小满记 · 校园日常',
    handle: '示例账号 · @xiaoman_life_demo',
    platform: '小红书 / 视频号',
    bio: '大三新传生，随手拍下宿舍书桌、食堂热饭、社团排练和晚霞下的操场。',
    followers: '2,480',
    netGain: '+1,120',
    posts: '36 条',
    peak: '4.6w 浏览',
    growth: [
      { month: '09月', total: 1360, delta: 110 },
      { month: '10月', total: 1580, delta: 220 },
      { month: '11月', total: 1840, delta: 260 },
      { month: '12月', total: 2020, delta: 180 },
      { month: '01月', total: 2230, delta: 210 },
      { month: '02月', total: 2480, delta: 250 },
    ],
    highlights: [
      { title: '15 秒晚自习碎片：把 4 年宿舍灯火剪成一支小短片', tag: 'Vlog', stat: '4.6w 浏览' },
      { title: '带 8 人新媒体小组是什么体验？一份真实周报模板', tag: '笔记', stat: '2.1w 浏览' },
      { title: '雨后操场 5 张原图直出，胶片感其实靠这一点光', tag: '摄影', stat: '9,380 浏览' },
    ],
  },
} as const;

/* ------------------ 其余 3 段经历的网页实证数据 ------------------ */
const CANTEEN_SLOTS = {
  '11:30': [
    { name: '一食堂 · 套餐档', min: 3.1, level: '空闲' },
    { name: '二食堂 · 麻辣烫', min: 4.4, level: '顺畅' },
    { name: '三食堂 · 面食区', min: 2.8, level: '空闲' },
    { name: '风味窗 · 盖饭', min: 3.6, level: '顺畅' },
  ],
  '12:00': [
    { name: '一食堂 · 套餐档', min: 7.5, level: '高峰' },
    { name: '二食堂 · 麻辣烫', min: 11.4, level: '拥挤' },
    { name: '三食堂 · 面食区', min: 5.2, level: '适中' },
    { name: '风味窗 · 盖饭', min: 8.9, level: '高峰' },
  ],
  '12:30': [
    { name: '一食堂 · 套餐档', min: 5.4, level: '回落' },
    { name: '二食堂 · 麻辣烫', min: 8.2, level: '偏忙' },
    { name: '三食堂 · 面食区', min: 3.9, level: '顺畅' },
    { name: '风味窗 · 盖饭', min: 6.1, level: '回落' },
  ],
  '18:00': [
    { name: '一食堂 · 套餐档', min: 6.0, level: '适中' },
    { name: '二食堂 · 麻辣烫', min: 9.6, level: '高峰' },
    { name: '三食堂 · 面食区', min: 4.7, level: '顺畅' },
    { name: '风味窗 · 盖饭', min: 7.1, level: '偏忙' },
  ],
} as const;

const SAMPLE_BOOKS = [
  { title: '传播学教程（第 2 版）', course: '新传必修', dorm: '北苑 3 栋', status: '可交换' },
  { title: 'Python 数据分析基础', course: '数据新闻', dorm: '南苑 1 栋', status: '可交换' },
  { title: '统计学（第 8 版）', course: '通识选修', dorm: '东苑 5 栋', status: '已换出' },
  { title: '故事：材质、结构与风格', course: '影视编导', dorm: '北苑 2 栋', status: '可交换' },
] as const;

const SCENE_DURATION_MS = 4000;

function MediaRichShowcase({ compact }: { compact: boolean }) {
  const [mediaTab, setMediaTab] = useState<'reel' | 'account' | 'workflow'>('reel');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string>('');
  const [accountKey, setAccountKey] = useState<'official' | 'personal'>('official');
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(5);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    };
  }, [localVideoUrl]);

  useEffect(() => {
    if (mediaTab !== 'reel' || !playing || localVideoUrl) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const tick = 80;
    const step = (tick / SCENE_DURATION_MS) * 100;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setSceneIdx((s) => (s + 1) % REEL_SCENES.length);
          return 0;
        }
        return prev + step;
      });
    }, tick);
    return () => window.clearInterval(id);
  }, [mediaTab, playing, localVideoUrl]);

  const handleVideoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    setLocalVideoUrl(URL.createObjectURL(file));
    setLocalVideoName(file.name);
    setMediaTab('reel');
    e.target.value = '';
  };

  const currentScene = REEL_SCENES[sceneIdx];
  const account = SOCIAL_ACCOUNTS[accountKey];
  const selectedMonth = account.growth[activeMonthIdx] ?? account.growth[account.growth.length - 1];

  // Build SVG growth polyline coords cleanly
  const minVal = Math.min(...account.growth.map((g) => g.total));
  const maxVal = Math.max(...account.growth.map((g) => g.total));
  const range = Math.max(1, maxVal - minVal);
  const svgW = 280;
  const svgH = 62;
  const pts = account.growth.map((g, i) => {
    const x = 14 + (i / (account.growth.length - 1)) * (svgW - 28);
    const y = svgH - 12 - ((g.total - minVal) / range) * (svgH - 22);
    return { x, y, ...g };
  });
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${svgH - 6} L${pts[0].x.toFixed(1)},${svgH - 6} Z`;

  return (
    <div className="mt-3 pt-3 border-t border-amber-100/90 flex flex-col gap-2.5">
      {/* Inline Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-0.5 border-b border-slate-200/80">
          {(
            [
              { id: 'reel', label: '生活短片' },
              { id: 'account', label: '账号与粉丝' },
              { id: 'workflow', label: '幕后分工' },
            ] as const
          ).map((t) => {
            const active = mediaTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMediaTab(t.id)}
                className={`px-2.5 py-1.5 text-[10.5px] whitespace-nowrap border-b-2 -mb-px transition-colors ${
                  active
                    ? 'border-amber-600 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <span className="text-[9px] text-slate-400">
          {mediaTab === 'reel' && localVideoUrl
            ? '本地视频预览中 · 不上传服务器'
            : '网页实证 · 示例可替换成你的'}
        </span>
      </div>

      {/* Tab 1: Interactive Short Film Reel / Local Video Player */}
      {mediaTab === 'reel' && (
        <div className="flex flex-col gap-2">
          <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-stone-900 shadow-sm">
            {localVideoUrl ? (
              <video
                src={localVideoUrl}
                controls
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <img
                  key={currentScene.id}
                  src={currentScene.img}
                  alt={currentScene.chapter}
                  className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-linear ${
                    playing ? 'scale-[1.07]' : 'scale-100'
                  } ${currentScene.origin}`}
                />
                {/* Soft bottom scrim for legible film caption */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/78 via-black/38 to-transparent" />
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[9.5px] text-white/95">
                  <span className="px-2 py-0.5 rounded bg-black/45 backdrop-blur-sm tabular-nums font-medium">
                    {currentScene.chapter} · {currentScene.timeLabel} / 00:12
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="px-2.5 py-0.5 rounded bg-black/50 hover:bg-black/70 backdrop-blur-sm text-white font-semibold transition-colors"
                  >
                    {playing ? '暂停' : '播放'}
                  </button>
                </div>

                {/* Live subtitle caption */}
                <div className="absolute inset-x-3 bottom-4 flex flex-col gap-1.5">
                  <p className="text-[11px] sm:text-[12px] leading-snug text-white font-medium drop-shadow-sm">
                    {currentScene.caption}
                  </p>
                  {/* 3-chapter scrub bar */}
                  <div className="grid grid-cols-3 gap-1">
                    {REEL_SCENES.map((s, i) => {
                      const fill = i < sceneIdx ? 100 : i === sceneIdx ? progress : 0;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`切换到${s.chapter}`}
                          onClick={() => {
                            setSceneIdx(i);
                            setProgress(0);
                          }}
                          className="h-1 rounded-full bg-white/30 overflow-hidden cursor-pointer"
                        >
                          <span
                            className="block h-full bg-amber-300 transition-[width] duration-75"
                            style={{ width: `${fill}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleVideoPick}
          />

          {/* Scene thumbnails + local upload */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {localVideoUrl ? (
              <div className="flex items-center gap-2 text-[10px] text-slate-600 min-w-0">
                <span className="truncate font-medium">正在预览：{localVideoName}</span>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(localVideoUrl);
                    setLocalVideoUrl(null);
                    setLocalVideoName('');
                  }}
                  className="text-amber-700 hover:underline shrink-0"
                >
                  切回示例短片
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                {REEL_SCENES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSceneIdx(i);
                      setProgress(0);
                    }}
                    className={`flex items-center gap-1.5 pr-2 rounded-md border overflow-hidden text-[9.5px] transition-colors ${
                      sceneIdx === i
                        ? 'border-amber-500 bg-amber-50/70 text-slate-900 font-semibold'
                        : 'border-slate-200/80 bg-white text-slate-500 hover:border-amber-300'
                    }`}
                  >
                    <img src={s.img} alt="" className="w-7 h-5 object-cover shrink-0" />
                    <span className="whitespace-nowrap">{s.chapter.slice(3)}</span>
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="text-[10px] font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2 shrink-0"
            >
              换上我的生活短片
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Live Social Account & Follower Growth */}
      {mediaTab === 'account' && (
        <div className="rounded-xl border border-slate-200/85 bg-[#FCFBF8] p-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-full text-white text-[13px] font-bold inline-flex items-center justify-center shrink-0"
                style={{ backgroundColor: accountKey === 'official' ? '#0E9F6E' : '#D97706' }}
              >
                {accountKey === 'official' ? '声' : '满'}
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-slate-900 truncate">
                  {account.name}
                  <span className="ml-1.5 text-[9.5px] font-normal text-slate-400">
                    {account.platform}
                  </span>
                </div>
                <div className="text-[9.5px] text-slate-500 truncate">{account.handle}</div>
              </div>
            </div>

            <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 text-[9.5px] shrink-0">
              {(['official', 'personal'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setAccountKey(key);
                    setActiveMonthIdx(5);
                  }}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    accountKey === key
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {SOCIAL_ACCOUNTS[key].tab}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[10.5px] leading-relaxed text-slate-600">{account.bio}</p>

          {/* 4 tabular metrics */}
          <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-2 py-2 border-y border-slate-200/70`}>
            {[
              { label: '当前粉丝', val: account.followers, accent: true },
              { label: '近半年净增', val: account.netGain, accent: false },
              { label: '发布内容', val: account.posts, accent: false },
              { label: '单条最高', val: account.peak, accent: false },
            ].map((m) => (
              <div key={m.label} className="flex flex-col">
                <span className="text-[9px] text-slate-400">{m.label}</span>
                <span
                  className={`text-[13px] font-extrabold tabular-nums leading-tight mt-0.5 ${
                    m.accent ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {m.val}
                </span>
              </div>
            ))}
          </div>

          {/* Interactive SVG Follower Growth Curve */}
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between text-[9.5px]">
              <span className="text-slate-500 font-medium">粉丝增长曲线（点选月份看变化）</span>
              <span className="tabular-nums text-slate-800 font-semibold">
                {selectedMonth.month} · {selectedMonth.total.toLocaleString()} 粉（+
                {selectedMonth.delta}）
              </span>
            </div>
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-[64px] overflow-visible"
              role="img"
              aria-label="近半年粉丝增长曲线"
            >
              <path d={areaPath} fill={accountKey === 'official' ? 'rgba(14,159,110,0.12)' : 'rgba(217,119,6,0.14)'} />
              <path
                d={linePath}
                fill="none"
                stroke={accountKey === 'official' ? '#0E9F6E' : '#D97706'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {pts.map((p, idx) => {
                const isActive = idx === activeMonthIdx;
                return (
                  <g
                    key={p.month}
                    onClick={() => setActiveMonthIdx(idx)}
                    onMouseEnter={() => setActiveMonthIdx(idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={p.x} cy={p.y} r="10" fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 4 : 2.5}
                      fill={isActive ? '#FFFFFF' : accountKey === 'official' ? '#0E9F6E' : '#D97706'}
                      stroke={accountKey === 'official' ? '#0E9F6E' : '#D97706'}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
            <div className="flex justify-between px-1 text-[9px] text-slate-400 tabular-nums">
              {account.growth.map((g, idx) => (
                <button
                  key={g.month}
                  type="button"
                  onClick={() => setActiveMonthIdx(idx)}
                  className={idx === activeMonthIdx ? 'text-slate-900 font-bold' : 'hover:text-slate-700'}
                >
                  {g.month}
                </button>
              ))}
            </div>
          </div>

          {/* Representative works list */}
          <div className="flex flex-col divide-y divide-slate-200/60 border-t border-slate-200/70 pt-1">
            {account.highlights.map((h) => (
              <div key={h.title} className="py-1.5 flex items-baseline justify-between gap-2 text-[10.5px]">
                <div className="min-w-0 truncate text-slate-800">
                  <span className="text-[9.5px] text-slate-400 mr-1.5">{h.tag}</span>
                  {h.title}
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 tabular-nums shrink-0">
                  {h.stat}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Behind-the-scenes 3-step visual workflow */}
      {mediaTab === 'workflow' && (
        <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-3'} gap-2`}>
          {[
            {
              step: '01',
              title: '选题周会',
              img: meetingImg,
              desc: '每周一 40 分钟定 2 个选题、分工文案 / 拍摄 / 排版，拒绝临时抱佛脚。',
            },
            {
              step: '02',
              title: '现场跟拍',
              img: filmingImg,
              desc: '用手机稳定器记录报到与社团排练，先拍真实笑脸再补环境空镜。',
            },
            {
              step: '03',
              title: '72h 复盘',
              img: editingImg,
              desc: '发后统计打开率、转发和留言关键词，反推下一篇标题和开头节奏。',
            },
          ].map((w) => (
            <div key={w.step} className="rounded-xl border border-slate-200/80 bg-[#FCFBF8] overflow-hidden flex flex-col">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={w.img} alt={w.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-2.5 flex flex-col gap-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[11px] font-bold text-amber-700 tabular-nums">{w.step}</span>
                  <span className="text-[11px] font-bold text-slate-900">{w.title}</span>
                </div>
                <p className="text-[10px] leading-relaxed text-slate-600">{w.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InternProofDrawer() {
  const [mode, setMode] = useState<'before' | 'after'>('after');
  return (
    <div className="mt-3 pt-3 border-t border-emerald-100 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-700">迎新活动页改版对比（示例）</span>
        <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[9.5px]">
          <button
            type="button"
            onClick={() => setMode('before')}
            className={`px-2 py-0.5 rounded ${mode === 'before' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-500'}`}
          >
            改版前
          </button>
          <button
            type="button"
            onClick={() => setMode('after')}
            className={`px-2 py-0.5 rounded ${mode === 'after' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-500'}`}
          >
            改版后 +18%
          </button>
        </div>
      </div>
      <div className="rounded-lg border border-slate-200/80 bg-[#FCFBF8] p-2.5 grid grid-cols-3 gap-2 text-center tabular-nums">
        <div>
          <div className="text-[9px] text-slate-400">首屏点击率</div>
          <div className={`text-[13px] font-bold ${mode === 'after' ? 'text-emerald-700' : 'text-slate-600'}`}>
            {mode === 'after' ? '14.2%' : '12.0%'}
          </div>
        </div>
        <div className="border-x border-slate-200/70">
          <div className="text-[9px] text-slate-400">报名入口折损</div>
          <div className={`text-[13px] font-bold ${mode === 'after' ? 'text-emerald-700' : 'text-slate-600'}`}>
            {mode === 'after' ? '2 步直达' : '4 次跳转'}
          </div>
        </div>
        <div>
          <div className="text-[9px] text-slate-400">上线专题</div>
          <div className="text-[13px] font-bold text-slate-800">6 期</div>
        </div>
      </div>
      <p className="text-[10px] text-slate-600 leading-relaxed">
        {mode === 'after'
          ? '把报名规则浓缩为 3 行大字，把最常问的 2 条反馈直接前置到按钮旁，3 周完成 6 个专题迭代。'
          : '旧版首屏堆满活动公告长文，学生翻两屏才找到报名按钮，反馈集中在“看不清截止时间”。'}
      </p>
    </div>
  );
}

function CanteenProofDrawer() {
  const [slot, setSlot] = useState<keyof typeof CANTEEN_SLOTS>('12:00');
  const rows = CANTEEN_SLOTS[slot];
  return (
    <div className="mt-3 pt-3 border-t border-blue-100 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-700">时段排队热力演示（示例）</span>
        <div className="inline-flex gap-1">
          {(Object.keys(CANTEEN_SLOTS) as Array<keyof typeof CANTEEN_SLOTS>).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSlot(k)}
              className={`px-2 py-0.5 rounded text-[9.5px] tabular-nums transition-colors ${
                slot === k ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-100 text-slate-600 hover:bg-blue-50'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((r) => {
          const pct = Math.min(100, Math.round((r.min / 12) * 100));
          const barColor = r.min >= 9 ? '#DC2626' : r.min >= 6 ? '#D97706' : '#2563EB';
          return (
            <div key={r.name} className="flex items-center gap-2 text-[10px]">
              <span className="w-24 shrink-0 text-slate-700 truncate">{r.name}</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
              <span className="w-16 text-right tabular-nums text-slate-600 shrink-0">
                {r.min.toFixed(1)}分 · {r.level}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BooksProofDrawer() {
  const [filter, setFilter] = useState<'all' | '可交换' | '已换出'>('all');
  const shown = SAMPLE_BOOKS.filter((b) => (filter === 'all' ? true : b.status === filter));
  return (
    <div className="mt-3 pt-3 border-t border-pink-100 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-700">迷你书架预览（示例）</span>
        <div className="inline-flex gap-1 text-[9.5px]">
          {(['all', '可交换', '已换出'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-2 py-0.5 rounded transition-colors ${
                filter === f ? 'bg-pink-600 text-white font-semibold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {f === 'all' ? '全部' : f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {shown.map((b) => (
          <div key={b.title} className="rounded-lg border border-slate-200/80 bg-[#FCFBF8] px-2.5 py-2 flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold text-slate-900 truncate">{b.title}</div>
              <div className="text-[9.5px] text-slate-500">{b.course} · {b.dorm}</div>
            </div>
            <span className={`text-[9.5px] shrink-0 font-semibold ${b.status === '可交换' ? 'text-emerald-700' : 'text-slate-400'}`}>
              {b.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InternTimelineShowcase({ compact }: { compact: boolean }) {
  // 默认展开「新媒体部部长」卡片，让生活短片与账号粉丝直接可见
  const [expanded, setExpanded] = useState<Partial<Record<TimelineId, boolean>>>({
    media: true,
  });

  const toggle = (id: TimelineId) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative ml-1.5 border-l border-dashed border-emerald-200 pl-4 flex flex-col gap-3">
      {TIMELINE_ITEMS.map((item) => {
        const isOpen = Boolean(expanded[item.id]);
        return (
          <article key={item.id} className="relative">
            <span
              className="absolute -left-[21px] top-3 w-2.5 h-2.5 rounded-full ring-4 ring-white"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <div
              className={`rounded-xl border transition-all p-3 bg-white ${
                isOpen
                  ? 'border-emerald-300/90 shadow-sm'
                  : 'border-slate-200/80 hover:border-emerald-200'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="text-[9px] font-bold text-white rounded-full px-2 py-0.5"
                  style={{ backgroundColor: item.color }}
                >
                  {item.kind}
                </span>
                <span className="text-[10px] text-slate-400 tabular-nums">{item.period}</span>
                <span className="ml-auto text-[10px] font-extrabold text-emerald-700 tabular-nums">
                  {item.result}
                </span>
              </div>

              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <h4 className="text-[12.5px] font-extrabold text-slate-900">{item.title}</h4>
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className="text-[10px] font-semibold text-emerald-700 hover:text-emerald-900 whitespace-nowrap shrink-0"
                >
                  {isOpen ? '收起展示' : `展开${item.proofLabel} ↓`}
                </button>
              </div>

              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-600">{item.summary}</p>

              {isOpen && item.id === 'media' && <MediaRichShowcase compact={compact} />}
              {isOpen && item.id === 'intern' && <InternProofDrawer />}
              {isOpen && item.id === 'canteen' && <CanteenProofDrawer />}
              {isOpen && item.id === 'books' && <BooksProofDrawer />}
            </div>
          </article>
        );
      })}
    </div>
  );
}
