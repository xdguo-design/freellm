import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

type ChapterKey = 'overview' | 'moments' | 'running' | 'works' | 'resume';
type MomentCategory = 'all' | 'morning' | 'craft' | 'kindness' | 'life';
type RaceKey = 'hm' | '5k';
type ProductKey = 'run-club' | 'note-search' | 'life-board';

interface SplitPoint {
  kmLabel: string;
  cumTime: string;
  paceSec: number;
  paceText: string;
  hr: number;
  feeling: string;
}

interface RaceTelemetry {
  title: string;
  subtitle: string;
  pbText: string;
  pbSec: number;
  avgPace: string;
  splitNote: string;
  bib: string;
  splits: SplitPoint[];
}

interface EverydayMoment {
  id: string;
  indexLabel: string;
  date: string;
  place: string;
  category: Exclude<MomentCategory, 'all'>;
  categoryLabel: string;
  title: string;
  story: string;
  lesson: string;
  initialLights: number;
}

interface SparkPreview {
  num: string;
  title: string;
  sub: string;
  targetMomentId: string;
}

interface GuestNote {
  id: string;
  text: string;
  author: string;
  date: string;
  isSample?: boolean;
}

interface MedalItem {
  id: string;
  emblem: string;
  unit: string;
  title: string;
  chipTime: string;
  avgPace: string;
  date: string;
  bib: string;
  place: string;
  backTitle: string;
  story: string;
  sheenBg: string;
  ringColor: string;
  inkColor: string;
}

interface WorkCase {
  tab: string;
  name: string;
  role: string;
  period: string;
  origin: string;
  v1Note: string;
  v2Note: string;
  result: string;
  honestRetro: string;
  bars: { label: string; value: string; pct: number }[];
  stackText: string;
}

interface SkillEvidenceItem {
  id: string;
  skill: string;
  level: string;
  proofs: { label: string; detail: string; targetTab: ChapterKey }[];
}

const STORAGE_LIGHTS_KEY = 'freellm_grad_resume_lights_v1';
const STORAGE_NOTES_KEY = 'freellm_grad_resume_notes_v1';

const CHAPTERS: { key: ChapterKey; label: string }[] = [
  { key: 'overview', label: '总览与微光' },
  { key: 'moments', label: '点滴手账' },
  { key: 'running', label: '长跑与奖牌' },
  { key: 'works', label: '亲手作品' },
  { key: 'resume', label: '履历与打印' },
];

const SPARK_PREVIEWS: SparkPreview[] = [
  {
    num: '01',
    title: '凌晨 6:10 的操场',
    sub: '没人鼓掌的 3 公里热身，跑完天刚亮。',
    targetMomentId: 'dawn-track',
  },
  {
    num: '02',
    title: '第 7 版才跑通的检索',
    sub: '不聪明没关系，把报错一行行划掉总会亮。',
    targetMomentId: 'seventh-draft',
  },
  {
    num: '03',
    title: '给奶奶调大的字号',
    sub: '少加一个动效，多留两毫米行距。',
    targetMomentId: 'grandma-font',
  },
  {
    num: '04',
    title: '最后关灯的那个人',
    sub: '顺手把椅子摆齐，是不用写进简历的靠谱。',
    targetMomentId: 'last-light',
  },
];

const QUOTES: { line: string; note: string }[] = [
  {
    line: '大多数人不需要惊天动地的转折，只要在普通的一天里，再多走半步。',
    note: '摘自 2026 春 · 宿舍书桌便利贴',
  },
  {
    line: '把 21 公里想成 21 个 1 公里，就不会在还没出发时先被吓住。',
    note: '摘自 2026.04.19 · 半马赛前笔记',
  },
  {
    line: '代码写得不够炫不要紧，先让第一个用它的人不觉得麻烦。',
    note: '摘自 2026.02 · 课程检索工具复盘',
  },
  {
    line: '我们都是普通人，但认真对待过的每一件小事，都会悄悄替你说话。',
    note: '写给重新打开这一页的你',
  },
];

const MOMENT_CATEGORIES: { key: MomentCategory; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'morning', label: '清晨与跑步' },
  { key: 'craft', label: '笨功夫' },
  { key: 'kindness', label: '帮到别人' },
  { key: 'life', label: '普通生活' },
];

const EVERYDAY_MOMENTS: EverydayMoment[] = [
  {
    id: 'dawn-track',
    indexLabel: '01',
    date: '2026.03.14',
    place: '南操场东门 · 06:10',
    category: 'morning',
    categoryLabel: '清晨与跑步',
    title: '下着细雨，但鞋带已经系好了',
    story:
      '闹钟响时窗外还是灰白的，本想关掉再睡半小时。结果想起前一天把跑鞋放在了门边，坐起来系完鞋带就不好意思躺回去了。操场只有保洁阿姨和一只橘猫，跑完 5 公里，额头的雨水混着热气，一天的心气儿忽然稳了。',
    lesson: '启动最难，但只要先完成一个极小的动作（系好鞋带、打开编辑器），抵抗就会自己消失。',
    initialLights: 18,
  },
  {
    id: 'seventh-draft',
    indexLabel: '02',
    date: '2026.01.08',
    place: '图书馆三层靠窗 · 21:40',
    category: 'craft',
    categoryLabel: '笨功夫',
    title: '第 7 版才跑通的中文检索',
    story:
      '做课程笔记检索时，搜「梯度下降」老是漏掉扫描版里的同义词。前六版改了又崩，差点想放弃直接 Ctrl+F。那天晚上一页页画流程图，把分词、去重和本地缓存拆成三个小文件，第 7 版终于在 0.8 秒内蹦出了所有相关页码。',
    lesson: '遇到看似混乱的大问题，别急着找捷径；笨一点拆小、写清边界，反而最省时间。',
    initialLights: 24,
  },
  {
    id: 'grandma-font',
    indexLabel: '03',
    date: '2026.08.02',
    place: '外婆家饭桌旁 · 19:20',
    category: 'kindness',
    categoryLabel: '帮到别人',
    title: '给奶奶调大的字号与行距',
    story:
      '暑假回家教奶奶用手机看社区体检通知，她总把手机举得很远眯着眼。我顺手做了个极简的放大版日程页：去掉花哨图标，字号拉到 22px，按钮只留「看今天」「打电话」。第二天她自己点开了两次，还笑说「这个字不晃眼」。',
    lesson: '好设计不是塞进多少炫技，而是蹲下来看清使用者的眼睛究竟在费力找什么。',
    initialLights: 31,
  },
  {
    id: 'last-light',
    indexLabel: '04',
    date: '2026.05.23',
    place: '活动室 B204 · 22:15',
    category: 'kindness',
    categoryLabel: '帮到别人',
    title: '社团聚会后，最后一个关灯的人',
    story:
      '跑团百公里分享会散场时大家都赶回宿舍，桌上还留着没喝完的纸杯和两把散开的折叠椅。我顺手倒掉垃圾、擦干净白板、关掉空调和投影仪，拍了张门锁照片发进群里让社长安心。没人表扬，但第二天社长说以后钥匙放你这儿最放心。',
    lesson: '真正的可靠往往发生在没有人打分的时候，把收尾做好，本身就是一种稀缺的能力。',
    initialLights: 19,
  },
  {
    id: 'canteen-noodle',
    indexLabel: '05',
    date: '2025.12.19',
    place: '二食堂二楼 · 18:35',
    category: 'life',
    categoryLabel: '普通生活',
    title: '一碗加了双份青菜的番茄面',
    story:
      '调试课程大作业到傍晚，脑子像糊了一层雾。下楼吃了碗十块钱的番茄面，热汤下肚才想起一整天没喝水。吃完散步十分钟回去，原本卡了两小时的布局错位，一眼就看出了是父容器少了 min-w-0。',
    lesson: '长期跑得远的人，都知道什么时候该停下来吃碗热面、睡个好觉，而不是硬熬到情绪崩盘。',
    initialLights: 15,
  },
  {
    id: 'first-pacer',
    indexLabel: '06',
    date: '2026.04.05',
    place: '滨江绿道 · 07:30',
    category: 'morning',
    categoryLabel: '清晨与跑步',
    title: '第一次陪学弟把 5 公里跑完',
    story:
      '社团里有个刚加入的学弟跑到第 3 公里就喘着说想走。我没有催他加快，只是跟他一起放慢到 7 分半配速，一边聊食堂哪个菜好吃一边数路灯。冲过终点栏杆时他笑得很亮，说原来自己也能跑完五公里。',
    lesson: '团队协作里，自己跑得快只是个人成绩；能稳住节奏带身边人一起到终点，才算真正的靠谱。',
    initialLights: 22,
  },
  {
    id: 'notebook-margin',
    indexLabel: '07',
    date: '2026.09.16',
    place: '教三 402 · 14:10',
    category: 'craft',
    categoryLabel: '笨功夫',
    title: '写满红批注的三本纸质旧笔记本',
    story:
      '虽然一直在写网页工具，但每学一个陌生框架，我还是习惯用黑笔把数据流画在横线纸上。三年下来攒了三本卷边的本子，翻回大二那页写着「这里还是没懂」，再看现在的自己，突然觉得平凡的坚持其实一直在长出年轮。',
    lesson: '不怕此刻不懂，怕的是没有留下轨迹。把今天走歪的路记下来，三个月后就是自己的底气。',
    initialLights: 27,
  },
];

const INITIAL_NOTES: GuestNote[] = [
  {
    id: 'sample-1',
    text: '读到「给奶奶调大字号」那段挺动容的，普通人的温柔最难得。',
    author: '路过的读者',
    date: '2026.12',
    isSample: true,
  },
  {
    id: 'sample-2',
    text: '原来没有大厂头衔，把日常小事写扎实也这么好看。祝顺利拿到心仪 offer！',
    author: '同届同学',
    date: '2026.12',
    isSample: true,
  },
];

const RACES: Record<RaceKey, RaceTelemetry> = {
  hm: {
    title: '城市半程马拉松 · 21.0975 公里',
    subtitle: '2026 年 4 月 19 日 · 负分割完赛',
    pbText: '01:42:18',
    pbSec: 6138,
    avgPace: '4:51 / km',
    splitNote: '后半程比前半程快 14 秒',
    bib: 'A-2418',
    splits: [
      { kmLabel: '5K', cumTime: '24:50', paceSec: 298, paceText: '4:58', hr: 158, feeling: '人群很吵，按住自己别跟着冲。' },
      { kmLabel: '10K', cumTime: '49:10', paceSec: 292, paceText: '4:52', hr: 164, feeling: '呼吸顺了，开始数桥墩找节奏。' },
      { kmLabel: '15K', cumTime: '01:13:00', paceSec: 286, paceText: '4:46', hr: 168, feeling: '路边有人举纸牌「你已经很棒了」。' },
      { kmLabel: '20K', cumTime: '01:36:25', paceSec: 281, paceText: '4:41', hr: 173, feeling: '小腿发酸，但终点拱门就在前面。' },
      { kmLabel: '21.1K', cumTime: '01:42:18', paceSec: 268, paceText: '4:28', hr: 179, feeling: '冲过线的那一秒，所有早起都值了。' },
    ],
  },
  '5k': {
    title: '校运会男子 5000 米 · 季军',
    subtitle: '2026 年 10 月 12 日 · 标准田径场',
    pbText: '19:36',
    pbSec: 1176,
    avgPace: '3:55 / km',
    splitNote: '末公里提速至 3:44 守住季军',
    bib: '0428',
    splits: [
      { kmLabel: '1K', cumTime: '04:02', paceSec: 242, paceText: '4:02', hr: 166, feeling: '发令枪响，守在第四位听风声。' },
      { kmLabel: '2K', cumTime: '08:00', paceSec: 238, paceText: '3:58', hr: 172, feeling: '看台上室友喊名字，心里稳了一半。' },
      { kmLabel: '3K', cumTime: '11:56', paceSec: 236, paceText: '3:56', hr: 177, feeling: '最难熬的一圈，只盯着前面脚后跟。' },
      { kmLabel: '4K', cumTime: '15:50', paceSec: 234, paceText: '3:54', hr: 181, feeling: '弯道上慢慢贴近了第三名的节奏。' },
      { kmLabel: '5K', cumTime: '19:36', paceSec: 224, paceText: '3:44', hr: 188, feeling: '最后直道把剩下的力气全交给跑道。' },
    ],
  },
};

const MEDALS: MedalItem[] = [
  {
    id: 'hm-2026',
    emblem: '21.1',
    unit: 'KM',
    title: '城市半程马拉松完赛',
    chipTime: '01:42:18',
    avgPace: '4:51 / km',
    date: '2026.04.19',
    bib: 'A-2418',
    place: '滨江大道起终点',
    backTitle: '「别被 21 公里吓到」',
    story: '那天清晨飘着薄雾。前 5 公里刻意压住配速，后程稳稳超过了 40 多个人。带回家挂在台灯旁，提醒自己任何长线目标都可以拆段稳步走完。',
    sheenBg: 'linear-gradient(145deg, #FBF7EE 0%, #FFFFFF 48%, #EFE5CE 100%)',
    ringColor: '#9C7537',
    inkColor: '#7A5922',
  },
  {
    id: 'track-5k',
    emblem: '5000',
    unit: 'M',
    title: '校运会 5000 米季军',
    chipTime: '19:36',
    avgPace: '3:55 / km',
    date: '2026.10.12',
    bib: '0428',
    place: '校体育场 400 米跑道',
    backTitle: '「最难的那一圈」',
    story: '12 圈半里最想停下来的是第 9 圈。没有神奇技巧，只是把呼吸调回三步一吸、三步一呼。原来压力最大的时候，稳住基本功比拼命加速更管用。',
    sheenBg: 'linear-gradient(145deg, #F2F5F9 0%, #FFFFFF 48%, #E1E7F0 100%)',
    ringColor: '#5C6B82',
    inkColor: '#3E4C61',
  },
  {
    id: 'annual-1200',
    emblem: '1200',
    unit: 'KM',
    title: '年度自律里程徽章',
    chipTime: '42 周',
    avgPace: '周均 28.5 km',
    date: '2025.10–2026.10',
    bib: '跑团 · 019',
    place: '校园南操场 & 河滨步道',
    backTitle: '「没有哪天特别壮烈」',
    story: '这一年其实没跑过什么极限挑战，只是每周三、周五和周日清晨都按时出门。1,200 公里不是靠一次冲刺凑出来的，而是靠几十次平常的坚持叠出来的。',
    sheenBg: 'linear-gradient(145deg, #F8F0E8 0%, #FFFFFF 48%, #E9DACB 100%)',
    ringColor: '#8F5F42',
    inkColor: '#70462D',
  },
];

const WORKS: Record<ProductKey, WorkCase> = {
  'run-club': {
    tab: '校园跑团打卡',
    name: '校园跑团打卡小程序',
    role: '独立全栈开发',
    period: '2026.03–2026.09',
    origin: '260 多名跑友全靠群接龙和截图报数，领队每周日晚上要花两个小时逐条对表格，经常对到眼花。',
    v1Note: 'v1 粗糙版：只有一张单页表单填公里数和截图。上线两天就被反馈「忘记点提交」「找不到上周记录」。',
    v2Note: 'v2 好用版：补上活动自动报名、异常补卡提醒、月度里程榜和一键导出周报，管理员耗时从 120 分钟降到 12 分钟。',
    result: '累计服务 260+ 校内成员，周活跃留存 74%，管理员周统计耗时缩减 90%。',
    honestRetro: '如果重做一次，我会更早把「补卡审核规则」写成页面上的白话提示，而不是等到大家群里来问再改。',
    bars: [
      { label: '周活跃留存', value: '74%', pct: 74 },
      { label: '统计耗时缩减', value: '90%', pct: 90 },
      { label: '成员覆盖率', value: '86%', pct: 86 },
    ],
    stackText: '小程序 · 云函数 · 自动周报汇总',
  },
  'note-search': {
    tab: '课程笔记检索',
    name: '课程笔记检索工具',
    role: '核心开发与交互设计',
    period: '2025.11–2026.02',
    origin: '期末复习时 PPT、手写扫描件和作业 PDF 散落在几十个文件夹里，每次找一个概念都要翻半天。',
    v1Note: 'v1 粗糙版：只支持按文件名精确搜，很多扫描笔记叫「扫描_0314.pdf」，根本搜不到正文内容。',
    v2Note: 'v2 好用版：改为纯本地全文索引 + 关键词上下文高亮 + 课程筛选，并支持一键整理成清爽的复习卡片。',
    result: '收录 1,400+ 页课程资料，平均检索响应 0.8 秒，已有 85 名同级同学日常试用。',
    honestRetro: '第一版我太想把所有功能塞进首页了，后来删掉了 4 个低频按钮，搜索框一居中，大家反而天天打开。',
    bars: [
      { label: '首屏索引覆盖', value: '96%', pct: 96 },
      { label: '检索秒开率', value: '92%', pct: 92 },
      { label: '同学推荐度', value: '88%', pct: 88 },
    ],
    stackText: '网页应用 · 纯本地检索 · 复习卡片导出',
  },
  'life-board': {
    tab: '训练与课业看板',
    name: '训练与课业复盘看板',
    role: '设计与前端实现',
    period: '2026.05–2026.11',
    origin: '总想知道哪一周效率高、状态稳，但跑量、睡眠和自习时长散落在三个不同 App 里，根本连不起来看。',
    v1Note: 'v1 粗糙版：堆了 8 张大图表，看着很唬人，但连自己打开都觉得累，坚持两周就懒得填了。',
    v2Note: 'v2 好用版：砍到每天只需填 3 个数字，用细线趋势曲线呈现规律，手机 390px 单手也能一眼看完。',
    result: '连续记录 310 天训练与学习日志，示例开源仓库累计获得 48 个收藏星标。',
    honestRetro: '看板不是越满越好；能让人愿意每周日晚上花两分钟打开复盘的页面，才是好页面。',
    bars: [
      { label: '计划执行率', value: '89%', pct: 89 },
      { label: '手机端适配', value: '100%', pct: 100 },
      { label: '周报完稿率', value: '94%', pct: 94 },
    ],
    stackText: '数据可视化 · 响应式排版 · 数据清洗',
  },
};

const SKILL_MATRIX: SkillEvidenceItem[] = [
  {
    id: 'fe',
    skill: 'React / TypeScript',
    level: '主力',
    proofs: [
      { label: '课程笔记检索工具', detail: '纯前端本地索引与高亮预览组件', targetTab: 'works' },
      { label: '训练与课业看板', detail: '390px 手机零溢出与响应式图表', targetTab: 'works' },
    ],
  },
  {
    id: 'perf',
    skill: '性能与细节打磨',
    level: '熟练',
    proofs: [
      { label: '暑期前端实习', detail: '首页首屏加载耗时从 2.4s 压降至 0.9s', targetTab: 'resume' },
      { label: '给奶奶调大的字号', detail: '真实长辈场景下的无障碍字号与行距调整', targetTab: 'moments' },
    ],
  },
  {
    id: 'ux',
    skill: '用户访谈与同理心',
    level: '扎实',
    proofs: [
      { label: '校内可用性实验室', detail: '累计参与整理 180 份真实测试样本', targetTab: 'resume' },
      { label: '校园跑团打卡', detail: '依据跑友反馈砍掉繁琐字段，完成 v1→v2 迭代', targetTab: 'works' },
    ],
  },
  {
    id: 'team',
    skill: '收尾与协作可靠性',
    level: '习惯',
    proofs: [
      { label: '最后关灯的那个人', detail: '活动收尾、文档归档与群内确认闭环', targetTab: 'moments' },
      { label: '陪学弟跑完 5 公里', detail: '放慢节奏协同同伴完成目标', targetTab: 'moments' },
    ],
  },
];

function formatClock(totalSec: number, key: RaceKey): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return key === 'hm' ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/**
 * Boutique archival-paper interactive resume & ordinary-person highlight journal
 * for `student-graduate-resume`.
 */
export function GraduateResumeRunnerDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { shouldAnimate, reducedMotion } = useRafVisibility(rootRef);

  const [chapter, setChapter] = useState<ChapterKey>('overview');
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Moments journal state (persisted in localStorage so revisiting feels alive)
  const [momentFilter, setMomentFilter] = useState<MomentCategory>('all');
  const [expandedMomentId, setExpandedMomentId] = useState<string>('dawn-track');
  const [litIds, setLitIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_LIGHTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [notes, setNotes] = useState<GuestNote[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_NOTES_KEY);
      const parsed = raw ? (JSON.parse(raw) as GuestNote[]) : [];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_NOTES;
    } catch {
      return INITIAL_NOTES;
    }
  });
  const [noteInput, setNoteInput] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');

  // Running & medals state
  const [raceKey, setRaceKey] = useState<RaceKey>('hm');
  const [progress, setProgress] = useState(1);
  const [replayCount, setReplayCount] = useState(0);
  const [activeSplitIdx, setActiveSplitIdx] = useState<number>(4);
  const [flippedMedals, setFlippedMedals] = useState<Record<string, boolean>>({});
  const initialAutoPlayed = useRef(false);

  // Works state
  const [productKey, setProductKey] = useState<ProductKey>('run-club');
  const [workVersion, setWorkVersion] = useState<'v1' | 'v2'>('v2');

  // Resume & print state
  const [selectedSkillId, setSelectedSkillId] = useState<string>('fe');
  const [printPreview, setPrintPreview] = useState(false);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const isMobile = deviceMode === 'mobile';

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LIGHTS_KEY, JSON.stringify(litIds));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }, [litIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }, [notes]);

  useEffect(() => {
    if (chapter !== 'running') return;
    if (reducedMotion) {
      setProgress(1);
      return;
    }
    if (!shouldAnimate && replayCount === 0) return;
    if (replayCount === 0 && initialAutoPlayed.current) return;
    initialAutoPlayed.current = true;

    let raf = 0;
    const duration = 1650;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    setProgress(0);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [chapter, shouldAnimate, reducedMotion, replayCount, raceKey]);

  const jumpToChapter = (next: ChapterKey, momentId?: string) => {
    setChapter(next);
    if (momentId) {
      setMomentFilter('all');
      setExpandedMomentId(momentId);
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const toggleLight = (id: string) => {
    setLitIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const now = new Date();
    const stamp = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`;
    const nextNote: GuestNote = {
      id: `user-${Date.now()}`,
      text: trimmed.slice(0, 120),
      author: noteAuthor.trim().slice(0, 16) || '来访的朋友',
      date: stamp,
    };
    setNotes((prev) => [nextNote, ...prev].slice(0, 12));
    setNoteInput('');
    setNoteAuthor('');
  };

  const toggleMedalFlip = (id: string) => {
    setFlippedMedals((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (label: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedLabel(label);
    window.setTimeout(() => {
      setCopiedLabel((prev) => (prev === label ? null : prev));
    }, 1800);
  };

  const race = RACES[raceKey];
  const activeSplit = race.splits[activeSplitIdx] ?? race.splits[race.splits.length - 1];
  const clockText = progress >= 0.995 ? race.pbText : formatClock(race.pbSec * progress, raceKey);

  const paceCoords = useMemo(() => {
    const pts = race.splits;
    const minP = Math.min(...pts.map((p) => p.paceSec)) - 8;
    const maxP = Math.max(...pts.map((p) => p.paceSec)) + 8;
    const spanX = 316;
    const startX = 22;
    const stepX = spanX / Math.max(1, pts.length - 1);
    return pts.map((p, i) => {
      const x = startX + i * stepX;
      const y = 14 + ((p.paceSec - minP) / Math.max(1, maxP - minP)) * 40;
      return { x, y, ...p, idx: i };
    });
  }, [race]);

  const linePath = paceCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${paceCoords[paceCoords.length - 1].x} 62 L ${paceCoords[0].x} 62 Z`;

  const filteredMoments =
    momentFilter === 'all'
      ? EVERYDAY_MOMENTS
      : EVERYDAY_MOMENTS.filter((m) => m.category === momentFilter);

  const totalLitByUser = litIds.length;
  const activeWork = WORKS[productKey];
  const activeSkill = SKILL_MATRIX.find((s) => s.id === selectedSkillId) ?? SKILL_MATRIX[0];
  const currentQuote = QUOTES[quoteIdx % QUOTES.length];

  return (
    <div
      ref={rootRef}
      className="w-full h-full flex flex-col bg-[#FAF9F6] text-[#161B24] overflow-hidden tabular-nums"
    >
      {/* Top archival header bar + single-line hairline chapter tabs */}
      <header className="shrink-0 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-stone-900/10 px-4 sm:px-5 pt-3">
        <div className="flex items-center justify-between gap-2 pb-2.5">
          <div className="min-w-0 flex items-baseline gap-2">
            <span className="font-serif text-[15px] font-semibold tracking-wide text-[#161B24] truncate">
              林知远
            </span>
            <span className="text-[11px] text-[#5B6472] truncate">
              2027 届计算机本科 · 示例可替换
            </span>
          </div>
          <span className="text-[10px] tracking-[0.14em] text-[#967032] shrink-0">
            NO. 2026-AUT
          </span>
        </div>

        <nav
          aria-label="简历篇章切换"
          className="flex items-center gap-4 overflow-x-auto no-scrollbar -mb-px"
        >
          {CHAPTERS.map((ch) => {
            const active = chapter === ch.key;
            return (
              <button
                key={ch.key}
                type="button"
                onClick={() => jumpToChapter(ch.key)}
                className={`relative pb-2.5 text-[12px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#161B24] font-semibold'
                    : 'text-[#667080] hover:text-[#161B24]'
                }`}
              >
                <span>{ch.label}</span>
                {ch.key === 'moments' && totalLitByUser > 0 && (
                  <span className="ml-1 text-[10px] text-[#967032]">
                    {totalLitByUser}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] transition-opacity ${
                    active ? 'bg-[#1D4ED8] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </header>

      {/* Scrollable chapter viewport */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 sm:px-6 py-5"
      >
        {/* ============ CHAPTER 1: 总览与微光 ============ */}
        {chapter === 'overview' && (
          <div className="max-w-[640px] mx-auto flex flex-col gap-6">
            {/* Editorial opening statement */}
            <section className="flex flex-col gap-3">
              <div className="text-[10px] tracking-[0.18em] text-[#1D4ED8] font-medium">
                写给打开这一页的你 · 个人手札与履历
              </div>
              <h2 className="font-serif text-[21px] sm:text-[25px] leading-[1.45] font-semibold text-[#161B24] tracking-tight">
                我不是最耀眼的那一个，但我把每一件小事都跑到了终点。
              </h2>
              <p className="text-[13px] leading-[1.78] text-[#4C5564]">
                没有炫目的头衔，也还在努力变好。这页不仅放着成绩、代码和跑步数据，更认真收好了这一年里普通人发光的点点滴滴——早起的操场、改到第七版才通的检索工具、以及帮别人把字号调大的那个傍晚。
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px]">
                <button
                  type="button"
                  onClick={() => jumpToChapter('moments')}
                  className="inline-flex items-center gap-1.5 text-[#1D4ED8] font-semibold underline underline-offset-4 decoration-[#1D4ED8]/40 hover:decoration-[#1D4ED8]"
                >
                  <span>翻开点滴手账（7 篇）</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  onClick={() => jumpToChapter('resume')}
                  className="text-[#525B6B] hover:text-[#161B24] underline underline-offset-4 decoration-stone-900/20"
                >
                  直接看完整履历与 A4 预览
                </button>
              </div>
            </section>

            {/* Hairline 4-column proof ledger (no boxed cards) */}
            <section className="border-y border-stone-900/12 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-y-3 gap-x-4">
              {[
                { val: '3.82 / 4.0', label: '专业绩点 · 前 8%' },
                { val: '1,200 km', label: '年度累计跑量' },
                { val: '3 件', label: '亲手上线小工具' },
                { val: '42 周', label: '连续自律记录' },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col gap-0.5">
                  <span className="font-serif text-[17px] font-semibold text-[#161B24]">
                    {stat.val}
                  </span>
                  <span className="text-[11px] text-[#667080]">{stat.label}</span>
                </div>
              ))}
            </section>

            {/* Core Highlight: Ordinary people's 4 quiet sparks */}
            <section className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[13px] font-semibold text-[#161B24]">
                  普通人的四个小亮点
                </h3>
                <span className="text-[11px] text-[#667080]">点开看背后的故事</span>
              </div>

              <div className={`grid gap-x-6 gap-y-1 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {SPARK_PREVIEWS.map((item) => {
                  const isLit = litIds.includes(item.targetMomentId);
                  return (
                    <button
                      key={item.num}
                      type="button"
                      onClick={() => jumpToChapter('moments', item.targetMomentId)}
                      className="group py-3 border-b border-stone-900/10 text-left flex items-start gap-3 transition-colors hover:border-[#1D4ED8]/45"
                    >
                      <span className="font-serif text-[13px] text-[#967032] shrink-0 pt-0.5">
                        {item.num}
                      </span>
                      <span className="min-w-0 flex-1 flex flex-col gap-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#161B24] group-hover:text-[#1D4ED8] transition-colors truncate">
                            {item.title}
                          </span>
                          <span className={`text-[12px] shrink-0 ${isLit ? 'text-[#967032]' : 'text-stone-300 group-hover:text-[#1D4ED8]'}`}>
                            {isLit ? '★' : '→'}
                          </span>
                        </span>
                        <span className="text-[11.5px] leading-relaxed text-[#5B6472]">
                          {item.sub}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Revisit-worthy daily quote / note strip */}
            <section className="bg-[#F3F1EC] px-4 py-3.5 rounded-lg flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] tracking-[0.14em] text-[#967032] font-medium">
                  留白一隅 · 今日小注
                </span>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((n) => (n + 1) % QUOTES.length)}
                  className="text-[11px] text-[#525B6B] hover:text-[#161B24] underline underline-offset-4 decoration-stone-900/20"
                >
                  换一条小事
                </button>
              </div>
              <p className="font-serif text-[14px] leading-[1.68] text-[#1E2530]">
                「{currentQuote.line}」
              </p>
              <span className="text-[11px] text-[#667080]">{currentQuote.note}</span>
            </section>

            {/* Subtle footer navigation hint */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#667080]">
              <span>接下来：看看这一年的长跑配速与可翻面奖牌</span>
              <button
                type="button"
                onClick={() => jumpToChapter('running')}
                className="text-[#161B24] font-medium hover:text-[#1D4ED8] transition-colors"
              >
                去「长跑与奖牌」→
              </button>
            </div>
          </div>
        )}

        {/* ============ CHAPTER 2: 点滴手账 (Emotional Core) ============ */}
        {chapter === 'moments' && (
          <div className="max-w-[640px] mx-auto flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-[20px] font-semibold text-[#161B24]">
                  点滴手账
                </h2>
                <span className="text-[11px] text-[#967032]">
                  {totalLitByUser > 0 ? `你已点亮 ${totalLitByUser} 盏微光` : '轻点 ★ 为小事留光'}
                </span>
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#525B6B]">
                普通人的闪光点，往往藏在没人围观的日常里。点亮过的微光和留下的纸条会保存在你的浏览器本地，下次打开还在。
              </p>
            </div>

            {/* Clean hairline category filter */}
            <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar border-b border-stone-900/10">
              {MOMENT_CATEGORIES.map((cat) => {
                const active = momentFilter === cat.key;
                const count =
                  cat.key === 'all'
                    ? EVERYDAY_MOMENTS.length
                    : EVERYDAY_MOMENTS.filter((m) => m.category === cat.key).length;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setMomentFilter(cat.key)}
                    className={`pb-2 text-[11.5px] whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors ${
                      active
                        ? 'border-[#161B24] text-[#161B24] font-semibold'
                        : 'border-transparent text-[#667080] hover:text-[#161B24]'
                    }`}
                  >
                    {cat.label} · {count}
                  </button>
                );
              })}
            </div>

            {/* Editorial diary timeline */}
            <div className="divide-y divide-stone-900/10">
              {filteredMoments.map((m) => {
                const isLit = litIds.includes(m.id);
                const isOpen = expandedMomentId === m.id;
                const count = m.initialLights + (isLit ? 1 : 0);
                return (
                  <article key={m.id} className="py-4 first:pt-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#667080]">
                      <div className="flex items-center gap-2 min-w-0 truncate">
                        <span className="font-serif text-[#967032]">{m.indexLabel}</span>
                        <span>{m.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{m.place}</span>
                      </div>
                      <span className="shrink-0 text-[#525B6B]">{m.categoryLabel}</span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedMomentId(isOpen ? '' : m.id)}
                        className="text-left flex-1 min-w-0 group"
                      >
                        <h3 className="font-serif text-[15.5px] font-semibold text-[#161B24] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                          {m.title}
                        </h3>
                      </button>
                      <button
                        type="button"
                        aria-label={isLit ? `取消点亮「${m.title}」` : `为「${m.title}」点亮微光`}
                        onClick={() => toggleLight(m.id)}
                        className={`shrink-0 inline-flex items-center gap-1 text-[11.5px] transition-colors pt-0.5 ${
                          isLit ? 'text-[#967032] font-semibold' : 'text-[#7A8291] hover:text-[#967032]'
                        }`}
                      >
                        <span>{isLit ? '★' : '☆'}</span>
                        <span>{count}</span>
                      </button>
                    </div>

                    <p className="text-[12.5px] leading-[1.78] text-[#3F4856]">
                      {m.story}
                    </p>

                    <div className="pt-0.5">
                      <button
                        type="button"
                        onClick={() => setExpandedMomentId(isOpen ? '' : m.id)}
                        className="text-[11px] text-[#1D4ED8] hover:underline underline-offset-4"
                      >
                        {isOpen ? '收起「后来教会我什么」' : '展开「后来教会我什么」'}
                      </button>
                      {isOpen && (
                        <div className="mt-2 bg-[#F3F1EC] px-3.5 py-2.5 rounded-md text-[12px] leading-[1.7] text-[#28303D]">
                          <span className="font-semibold text-[#967032] mr-1.5">后来教会我：</span>
                          {m.lesson}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Warm local guestbook note */}
            <section className="pt-4 border-t border-stone-900/12 flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-[15px] font-semibold text-[#161B24]">
                  留一句纸条给未来的自己 / 他
                </h3>
                <span className="text-[10px] text-[#667080]">仅存当前浏览器 · 示例交互</span>
              </div>

              <form onSubmit={handleAddNote} className="flex flex-col gap-2">
                <textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  rows={2}
                  maxLength={120}
                  placeholder="比如：写得挺真诚的，希望你也能遇到欣赏细节的团队。"
                  className="w-full rounded-lg bg-white border border-stone-900/12 px-3 py-2 text-[12.5px] text-[#161B24] placeholder:text-[#8E96A4] focus:outline-none focus:border-[#1D4ED8]/60 resize-none"
                />
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    maxLength={16}
                    placeholder="署名（可选）"
                    className="w-36 rounded-lg bg-white border border-stone-900/12 px-2.5 py-1.5 text-[11.5px] text-[#161B24] placeholder:text-[#8E96A4] focus:outline-none focus:border-[#1D4ED8]/60"
                  />
                  <button
                    type="submit"
                    disabled={!noteInput.trim()}
                    className="px-3.5 py-1.5 rounded-lg bg-[#161B24] text-white text-[11.5px] font-medium hover:bg-[#1D4ED8] disabled:opacity-40 transition-colors"
                  >
                    贴上纸条
                  </button>
                </div>
              </form>

              <div className="divide-y divide-stone-900/8 pt-1">
                {notes.map((n) => (
                  <div key={n.id} className="py-2.5 flex flex-col gap-1">
                    <p className="text-[12px] leading-relaxed text-[#2F3744]">{n.text}</p>
                    <div className="text-[10.5px] text-[#6E7685] flex items-center gap-1.5">
                      <span>— {n.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{n.date}</span>
                      {n.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>示例</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ============ CHAPTER 3: 长跑与奖牌 ============ */}
        {chapter === 'running' && (
          <div className="max-w-[640px] mx-auto flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] tracking-[0.16em] text-[#967032] font-medium">
                  个人特长 · 把长期主义跑成看得见的刻度
                </div>
                <h2 className="font-serif text-[20px] font-semibold text-[#161B24] mt-0.5 truncate">
                  {race.title}
                </h2>
              </div>
              <div className="flex items-center gap-3 text-[12px] shrink-0">
                {(['hm', '5k'] as RaceKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setRaceKey(key);
                      setActiveSplitIdx(4);
                      setReplayCount((n) => n + 1);
                    }}
                    className={`pb-0.5 border-b transition-colors ${
                      raceKey === key
                        ? 'border-[#161B24] text-[#161B24] font-semibold'
                        : 'border-transparent text-[#667080] hover:text-[#161B24]'
                    }`}
                  >
                    {key === 'hm' ? '半程马拉松' : '5000 米'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setReplayCount((n) => n + 1)}
                  className="text-[#1D4ED8] font-semibold hover:underline underline-offset-4"
                >
                  重演计时
                </button>
              </div>
            </div>

            {/* Watch-grade Swiss typographic race ledger & hairline distance scale */}
            <section className="bg-white border-y border-stone-900/12 px-4 sm:px-5 py-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-[10.5px] tracking-[0.06em] text-[#667080]">
                    芯片净成绩 · 参赛号 {race.bib}
                  </div>
                  <div className="font-serif text-[32px] sm:text-[36px] font-semibold tracking-tight text-[#161B24] leading-none mt-1.5">
                    {clockText}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] font-semibold text-[#1D4ED8]">均配 {race.avgPace}</div>
                  <div className="text-[11px] text-[#5B6472] mt-0.5">{race.splitNote}</div>
                </div>
              </div>

              {/* Clean typographic kilometer hairline progress */}
              <div className="flex flex-col gap-2 pt-1">
                <div className="relative h-[2px] w-full bg-stone-900/10 overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 w-full bg-[#1D4ED8] origin-left"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
                <div className="grid grid-cols-5 text-[10px] text-[#667080]">
                  {race.splits.map((sp, i) => {
                    const isActive = i === activeSplitIdx;
                    return (
                      <button
                        key={sp.kmLabel}
                        type="button"
                        onClick={() => setActiveSplitIdx(i)}
                        className={`text-center transition-colors ${
                          i === 0 ? 'text-left' : i === race.splits.length - 1 ? 'text-right' : ''
                        } ${isActive ? 'text-[#161B24] font-semibold' : 'hover:text-[#161B24]'}`}
                      >
                        <span className="block">{sp.kmLabel}</span>
                        <span className="block text-[9.5px] opacity-75">{sp.cumTime}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clickable split curve with human feeling note */}
              <div className="pt-2 border-t border-stone-900/8 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#5B6472]">
                  <span>点击节点看当时配速与心情</span>
                  <span className="font-medium text-[#161B24]">
                    {activeSplit.kmLabel} · 累计 {activeSplit.cumTime} · 心率 {activeSplit.hr}
                  </span>
                </div>
                <svg viewBox="0 0 360 68" className="block w-full h-auto" aria-label="分段配速曲线">
                  <defs>
                    <linearGradient id="boutiquePaceFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line x1="22" y1="20" x2="338" y2="20" stroke="#ECE9E2" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="22" y1="42" x2="338" y2="42" stroke="#ECE9E2" strokeWidth="1" strokeDasharray="3 3" />
                  <path d={areaPath} fill="url(#boutiquePaceFill)" />
                  <path d={linePath} fill="none" stroke="#1D4ED8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  {paceCoords.map((pt) => {
                    const isSelected = pt.idx === activeSplitIdx;
                    return (
                      <g
                        key={pt.kmLabel}
                        className="cursor-pointer"
                        onClick={() => setActiveSplitIdx(pt.idx)}
                      >
                        <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 4.2 : 2.6}
                          fill={isSelected ? '#1D4ED8' : '#FFFFFF'}
                          stroke="#1D4ED8"
                          strokeWidth="1.6"
                        />
                        <text
                          x={pt.x}
                          y={64}
                          textAnchor="middle"
                          fill={isSelected ? '#161B24' : '#667080'}
                          fontSize="7.5"
                          fontWeight={isSelected ? '600' : '400'}
                        >
                          {pt.kmLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <div className="bg-[#FAF9F6] px-3 py-2 rounded-md text-[12px] text-[#2B3340] flex items-center justify-between gap-2">
                  <span>
                    <strong className="font-semibold text-[#1D4ED8] mr-1.5">{activeSplit.kmLabel}</strong>
                    「{activeSplit.feeling}」
                  </span>
                  <span className="text-[11px] text-[#667080] shrink-0">{activeSplit.paceText} / km</span>
                </div>
              </div>
            </section>

            {/* Real 3D-flippable brushed-metal medals */}
            <section className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[13px] font-semibold text-[#161B24]">
                  三枚完赛奖牌
                </h3>
                <span className="text-[11px] text-[#667080]">轻点任意奖牌翻面看背后故事</span>
              </div>

              <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                {MEDALS.map((m) => {
                  const flipped = Boolean(flippedMedals[m.id]);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMedalFlip(m.id)}
                      aria-label={`${m.title}，点击${flipped ? '翻回正面' : '翻面看故事'}`}
                      className="text-left focus:outline-none group"
                      style={{ perspective: '900px' }}
                    >
                      <div
                        className="relative h-[168px] transition-transform duration-500 ease-out"
                        style={{
                          transformStyle: 'preserve-3d',
                          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        }}
                      >
                        {/* Front engraved face */}
                        <div
                          className="absolute inset-0 rounded-xl border border-stone-900/10 p-3.5 flex flex-col justify-between shadow-[0_2px_10px_rgba(22,27,36,0.04)]"
                          style={{
                            background: m.sheenBg,
                            backfaceVisibility: 'hidden',
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
                              <circle cx="22" cy="22" r="20" fill="rgba(255,255,255,0.6)" stroke={m.ringColor} strokeWidth="1.2" />
                              <circle cx="22" cy="22" r="16.2" fill="none" stroke={m.ringColor} strokeWidth="0.6" strokeDasharray="1.8 1.8" />
                              <text x="22" y="21.5" textAnchor="middle" fill={m.ringColor} fontSize="8.5" fontWeight="700">
                                {m.emblem}
                              </text>
                              <text x="22" y="29.5" textAnchor="middle" fill="#667080" fontSize="5" fontWeight="600" letterSpacing="0.5">
                                {m.unit}
                              </text>
                            </svg>
                            <span className="text-[10px] text-[#667080] group-hover:text-[#1D4ED8] transition-colors">
                              翻面 ↻
                            </span>
                          </div>
                          <div>
                            <div className="text-[12px] font-semibold text-[#161B24] leading-snug">
                              {m.title}
                            </div>
                            <div className="font-serif text-[19px] font-semibold mt-0.5" style={{ color: m.inkColor }}>
                              {m.chipTime}
                            </div>
                            <div className="text-[10.5px] text-[#5B6472] mt-0.5">
                              {m.date} · {m.avgPace}
                            </div>
                          </div>
                        </div>

                        {/* Back archival story card */}
                        <div
                          className="absolute inset-0 rounded-xl bg-[#FFFFFF] border border-[#967032]/30 p-3.5 flex flex-col justify-between shadow-[0_4px_14px_rgba(22,27,36,0.06)]"
                          style={{
                            transform: 'rotateY(180deg)',
                            backfaceVisibility: 'hidden',
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] text-[#967032]">
                            <span>{m.bib}</span>
                            <span>{m.date}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="font-serif text-[12.5px] font-semibold text-[#161B24]">
                              {m.backTitle}
                            </div>
                            <p className="text-[11px] leading-[1.6] text-[#4A5362] line-clamp-4">
                              {m.story}
                            </p>
                          </div>
                          <div className="text-[10px] text-[#667080] truncate">{m.place}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ============ CHAPTER 4: 亲手作品 (v1 -> v2 Iteration & Honest Retro) ============ */}
        {chapter === 'works' && (
          <div className="max-w-[640px] mx-auto flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="font-serif text-[20px] font-semibold text-[#161B24]">
                亲手做出的三件小工具
              </h2>
              <p className="text-[12.5px] text-[#525B6B]">
                每一件都源于身边具体的小烦恼——点击切换版本，能看到它们是怎么从粗糙一步步磨顺手的。
              </p>
            </div>

            {/* Underline project switcher */}
            <div className="flex items-center gap-4 border-b border-stone-900/10 overflow-x-auto no-scrollbar">
              {(Object.keys(WORKS) as ProductKey[]).map((key) => {
                const active = productKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setProductKey(key);
                      setWorkVersion('v2');
                    }}
                    className={`pb-2 text-[12px] whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors ${
                      active
                        ? 'border-[#1D4ED8] text-[#161B24] font-semibold'
                        : 'border-transparent text-[#667080] hover:text-[#161B24]'
                    }`}
                  >
                    {WORKS[key].tab}
                  </button>
                );
              })}
            </div>

            {/* Monograph case study */}
            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-[18px] font-semibold text-[#161B24]">
                  {activeWork.name}
                </h3>
                <span className="text-[11px] text-[#667080]">
                  {activeWork.role} · {activeWork.period}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10.5px] tracking-[0.14em] text-[#967032] font-medium">
                  缘起 · 一个普通的小烦恼
                </span>
                <p className="text-[13px] leading-[1.76] text-[#3B4452]">
                  {activeWork.origin}
                </p>
              </div>

              {/* Interactive v1 vs v2 comparison */}
              <div className="border-y border-stone-900/10 py-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#161B24]">
                    迭代记录对比
                  </span>
                  <div className="flex items-center gap-3 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => setWorkVersion('v1')}
                      className={`pb-0.5 border-b transition-colors ${
                        workVersion === 'v1'
                          ? 'border-[#161B24] text-[#161B24] font-semibold'
                          : 'border-transparent text-[#667080] hover:text-[#161B24]'
                      }`}
                    >
                      v1 粗糙版
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkVersion('v2')}
                      className={`pb-0.5 border-b transition-colors ${
                        workVersion === 'v2'
                          ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                          : 'border-transparent text-[#667080] hover:text-[#161B24]'
                      }`}
                    >
                      v2 好用版
                    </button>
                  </div>
                </div>
                <p
                  className={`text-[12.5px] leading-[1.75] px-3.5 py-3 rounded-md transition-colors ${
                    workVersion === 'v1'
                      ? 'bg-[#F5F2EC] text-[#4C5564]'
                      : 'bg-[#EEF3FB] text-[#1D2B44]'
                  }`}
                >
                  {workVersion === 'v1' ? activeWork.v1Note : activeWork.v2Note}
                </p>
              </div>

              {/* Metrics + clean bars */}
              <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
                <div className={`${isMobile ? '' : 'col-span-6'} flex flex-col gap-1.5`}>
                  <span className="text-[11px] font-semibold text-[#1D4ED8]">真实结果（示例数据）</span>
                  <p className="text-[12.5px] leading-[1.72] text-[#2B3340]">{activeWork.result}</p>
                  <span className="text-[11px] text-[#667080] pt-1">{activeWork.stackText}</span>
                </div>
                <div className={`${isMobile ? '' : 'col-span-6'} flex flex-col gap-2.5`}>
                  {activeWork.bars.map((bar) => (
                    <div key={bar.label}>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-[#525B6B]">{bar.label}</span>
                        <span className="font-semibold text-[#161B24]">{bar.value}</span>
                      </div>
                      <div className="h-[3px] w-full bg-stone-900/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1D4ED8] transition-all duration-300"
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Honest retrospective */}
              <div className="bg-[#F3F1EC] px-4 py-3 rounded-lg flex flex-col gap-1">
                <span className="text-[10.5px] font-semibold text-[#967032]">
                  诚实复盘 · 如果重做一次，我会改哪里
                </span>
                <p className="text-[12px] leading-[1.7] text-[#353D4B]">
                  {activeWork.honestRetro}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* ============ CHAPTER 5: 履历与打印 ============ */}
        {chapter === 'resume' && (
          <div className="max-w-[640px] mx-auto flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-[20px] font-semibold text-[#161B24]">
                完整履历与联系
              </h2>
              <div className="flex items-center gap-3 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setPrintPreview((v) => !v)}
                  className="text-[#1D4ED8] font-semibold underline underline-offset-4 decoration-[#1D4ED8]/40 hover:decoration-[#1D4ED8]"
                >
                  {printPreview ? '返回交互视图' : 'A4 纸质预览'}
                </button>
                {printPreview && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-2.5 py-1 rounded bg-[#161B24] text-white text-[11px] font-medium hover:bg-[#1D4ED8] transition-colors"
                  >
                    打印 / 导出 PDF
                  </button>
                )}
              </div>
            </div>

            {printPreview ? (
              /* Clean miniature A4 archival print sheet */
              <article className="bg-white border border-stone-900/12 shadow-[0_8px_28px_rgba(22,27,36,0.08)] p-5 sm:p-7 flex flex-col gap-4 text-[#161B24]">
                <header className="border-b border-stone-900 pb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-[20px] font-semibold">林知远</h3>
                    <p className="text-[11px] text-[#525B6B] mt-0.5">
                      前端 / 全栈工程 · 2027 届计算机本科 · 示例简历
                    </p>
                  </div>
                  <div className="text-[10.5px] text-[#525B6B] text-right leading-relaxed">
                    <div>lin.demo@example.edu.cn</div>
                    <div>138-0000-1234 · 微信 linzhiyuan_demo</div>
                  </div>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 text-[11px] leading-relaxed">
                  <div className="sm:col-span-8 flex flex-col gap-3">
                    <section>
                      <div className="text-[10px] tracking-[0.14em] font-semibold text-[#1D4ED8] mb-1">
                        教育背景
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>示范大学 · 计算机科学与技术（本科）</span>
                        <span>2023–2027</span>
                      </div>
                      <p className="text-[#525B6B]">GPA 3.82 / 4.0（前 8%）· 连续两年校二等奖学金</p>
                    </section>
                    <section>
                      <div className="text-[10px] tracking-[0.14em] font-semibold text-[#1D4ED8] mb-1">
                        实习与实验室
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>前端工程实习生 · 示范科技</span>
                        <span>2026.06–09</span>
                      </div>
                      <p className="text-[#525B6B]">重构核心列表渲染与按需加载，首屏耗时 2.4s → 0.9s。</p>
                      <div className="flex justify-between font-semibold mt-1.5">
                        <span>校内可用性实验室 · 助研</span>
                        <span>2025.09–2026.05</span>
                      </div>
                      <p className="text-[#525B6B]">整理 180 份真实用户样本，沉淀长辈与移动端排版检查单。</p>
                    </section>
                    <section>
                      <div className="text-[10px] tracking-[0.14em] font-semibold text-[#1D4ED8] mb-1">
                        代表作品
                      </div>
                      <p className="text-[#525B6B]">
                        校园跑团打卡小程序（服务 260+ 成员）· 课程笔记本地检索（1,400+ 页秒开）· 训练与课业复盘看板（连续记录 310 天）。
                      </p>
                    </section>
                  </div>
                  <div className="sm:col-span-4 border-t sm:border-t-0 sm:border-l border-stone-900/10 pt-3 sm:pt-0 sm:pl-4 flex flex-col gap-3">
                    <section>
                      <div className="text-[10px] tracking-[0.14em] font-semibold text-[#967032] mb-1">
                        技能概览
                      </div>
                      <p className="text-[#525B6B]">
                        React · TypeScript · Tailwind CSS · 响应式排版 · 性能优化 · 本地检索 · 基础云函数
                      </p>
                    </section>
                    <section>
                      <div className="text-[10px] tracking-[0.14em] font-semibold text-[#967032] mb-1">
                        个人特长
                      </div>
                      <p className="text-[#525B6B]">
                        半程马拉松 01:42:18 · 5000m 19:36 · 年度跑量 1,200 km
                      </p>
                    </section>
                  </div>
                </div>
                <footer className="pt-2 border-t border-stone-900/10 text-[9.5px] text-[#7A8291] flex justify-between">
                  <span>A4 打印预览示意 · 正式投递请替换为本人真实信息</span>
                  <span>第 1 页 / 共 1 页</span>
                </footer>
              </article>
            ) : (
              /* Interactive editorial resume */
              <div className="flex flex-col gap-5">
                {/* Education & Experience timeline */}
                <section className="divide-y divide-stone-900/10 border-y border-stone-900/10">
                  {[
                    {
                      period: '2026.06–09',
                      title: '前端工程实习生 · 示范科技（示例）',
                      detail: '参与核心业务列表重构与图片按需加载，将首屏加载耗时从 2.4s 压降至 0.9s，并补齐移动端无横向溢出检查。',
                    },
                    {
                      period: '2025.09–2026.05',
                      title: '校内可用性实验室 · 助研',
                      detail: '协助完成 180 份真实测试样本记录，整理出针对长辈和普通同学的 6 条可读性改进清单。',
                    },
                    {
                      period: '2023.09–2027.06',
                      title: '示范大学 · 计算机科学与技术（本科）',
                      detail: 'GPA 3.82 / 4.0（前 8%），连续两年校二等奖学金，担任校园跑团领队与技术维护。',
                    },
                  ].map((row) => (
                    <div key={row.title} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3">
                      <span className="sm:col-span-3 text-[11px] text-[#667080] pt-0.5">
                        {row.period}
                      </span>
                      <div className="sm:col-span-9 flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-[#161B24]">{row.title}</span>
                        <p className="text-[12px] leading-relaxed text-[#4C5564]">{row.detail}</p>
                      </div>
                    </div>
                  ))}
                </section>

                {/* Interactive Skill-to-Evidence matrix */}
                <section className="flex flex-col gap-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-[#161B24]">
                      技能证据矩阵
                    </h3>
                    <span className="text-[11px] text-[#667080]">点选技能看它落在哪里</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 border-b border-stone-900/10 pb-2.5">
                    {SKILL_MATRIX.map((s) => {
                      const active = s.id === activeSkill.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelectedSkillId(s.id)}
                          className={`text-[12px] transition-colors pb-0.5 border-b ${
                            active
                              ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                              : 'border-transparent text-[#5B6472] hover:text-[#161B24]'
                          }`}
                        >
                          {s.skill}
                          <span className="text-[10px] opacity-70 ml-1">{s.level}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {activeSkill.proofs.map((pf) => (
                      <button
                        key={pf.label}
                        type="button"
                        onClick={() => jumpToChapter(pf.targetTab)}
                        className="bg-[#F3F1EC] hover:bg-[#EAE7DF] transition-colors rounded-lg px-3.5 py-2.5 text-left flex flex-col gap-1"
                      >
                        <span className="text-[12px] font-semibold text-[#161B24] flex items-center justify-between gap-2">
                          <span>{pf.label}</span>
                          <span className="text-[11px] text-[#1D4ED8]">↗</span>
                        </span>
                        <span className="text-[11.5px] text-[#525B6B]">{pf.detail}</span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Sincere 3-sentence closing letter */}
                <section className="bg-white border-y border-stone-900/10 py-4 px-4 flex flex-col gap-2">
                  <span className="text-[10px] tracking-[0.16em] text-[#967032] font-medium">
                    给面试官的三句话
                  </span>
                  <p className="font-serif text-[13.5px] leading-[1.82] text-[#1E2530]">
                    第一，我不敢说自己天赋异禀，但交给我的事，一定会认真收好尾。第二，遇到不懂的技术，我愿意用笨功夫一点点拆明白。第三，如果团队需要一个情绪稳定、能扛住长跑节奏的新人，很希望能有机会聊聊。
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-900/8">
                    <span className="font-serif text-[12px] text-[#525B6B]">— 林知远 · 敬上</span>
                    <div className="flex flex-wrap items-center gap-3 text-[11.5px]">
                      {[
                        { label: '微信', value: 'linzhiyuan_demo' },
                        { label: '邮箱', value: 'lin.demo@example.edu.cn' },
                        { label: '电话', value: '13800001234' },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => handleCopy(item.label, item.value)}
                          className="text-[#1D4ED8] hover:underline underline-offset-4"
                        >
                          {copiedLabel === item.label ? `已复制${item.label}` : `复制${item.label}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>
        )}

        <div className="max-w-[640px] mx-auto pt-5 pb-1 text-center text-[10px] text-[#7F8796]">
          示例数据仅供交互预览 · 学校、赛事编号、联系方式、日记与项目指标投递前请替换为真实信息
        </div>
      </div>
    </div>
  );
}
