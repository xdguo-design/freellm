import type { SjTemplate } from './types';
import imgStudentGraduate from '../../assets/images/student-graduate-resume-cover.webp';
import imgStudentIntern from '../../assets/images/student-intern-resume-cover.webp';
import imgStudentPostgrad from '../../assets/images/student-postgrad-interview-cover.webp';

// 大学生求职专区（2026-12-24）：应届 / 实习 / 考研复试三套学生专属简历模板。
// 已有的 personal-resume、personal-homepage、terminal-resume、editorial-bio、
// zine-cv、swiss-arch-portfolio 通过 extraAisles 一并纳入本专区，不重复造。
export const TPL_STUDENT_CAREER: SjTemplate[] = [
  {
    id: 'student-graduate-resume',
    recipeThemeId: 'biz-apple-bento',
    shortTitle: '应届生求职简历',
    title: '应届生求职简历 · 点点滴滴里的闪光时刻',
    cat: 'personal',
    aisle: 'student-career',
    featured: true,
    featuredBadge: '编辑精选',
    publishedAt: '2026-12-24',
    style: '瑞士极简',
    img: imgStudentGraduate,
    secondaryImgs: [],
    liveDemoKind: 'graduate-resume-runner',
    tags: ['大学生求职', '普通人微光', '点滴手账', '可翻面奖牌', 'A4打印'],
    privacy: '公网 / 私密链接',
    deploy: 'GitHub Pages 免费',
    effectsCount: 5,
    sceneLabel: '大四应届生校招投递、把平凡日子里的坚持与小作品讲成让人想再打开的个人名片',
    featureLabel: '5 大篇章：总览微光 · 点滴手账(可点亮留纸条) · 精密计时与翻面奖牌 · v1→v2作品复盘 · 技能证据与A4预览',
    prompt:
      '做一个像独立纸媒刊物一样耐看、让人点进去还想再打开的应届生求职简历网页（暖白纸感底色 + 深墨文字 + 克制钴蓝与旧铜点缀，无多余胶囊标签堆砌，手机 390px 宽度零横向溢出）：\n1. 顶部名片与导航：简洁姓名、毕业届别、求职意向与一句真诚的自我注脚（如「我不是最耀眼的那一个，但我把每一件小事都跑到了终点」），配「总览与微光 / 点滴手账 / 长跑与奖牌 / 亲手作品 / 履历与打印」5 个细线切换栏。\n2. 总览与微光：4 列数据账本（绩点、跑量、上线小工具、连续记录），以及 4 个「普通人的小亮点」微故事卡（凌晨操场、第 7 版才跑通的工具、帮家人调大的字号、社团最后关灯的人），点击可展开或跳到手账全文。\n3. 点滴手账（核心温度层）：按「清晨与跑步 / 笨功夫 / 帮到别人 / 普通生活」筛选 7 件真实的小事，每件写清日期、地点、当时的真实经过和「后来教会我的事」，支持点亮微光并持久化保存在浏览器本地；底部留一个轻量的「留一句纸条」小模块。\n4. 长跑与奖牌：提供「半程马拉松 / 5000 米」切换、精密大字计时与干净的公里数细线进度（尊重减少动态效果），配可点击分段配速曲线与当时心情短句；下方 3 枚金属质感奖牌支持点击 3D 翻面查看背面日期、号码布与比赛小记。\n5. 亲手作品（3 个案例）：写清普通缘起、v1→v2 迭代对比切换、量化进度条和「如果重做我会改哪里」的诚实复盘。\n6. 履历与打印：教育与实习时间线、可点击高亮证据的技能矩阵、给面试官的三句话短笺、一键复制联系方式，以及「A4 纸质预览」打印开关；全站清晰标注示例数据，正式投递前提醒替换为真实信息。',
    recommendedSkills: ['scroll-progress-hairline', 'bento-modular-telemetry'],
    defaultColors: { bg: '#FAF9F6', surface: '#FFFFFF', accent: '#1D4ED8', label: '暖纸墨蓝' },
  },
  {
    id: 'student-intern-resume',
    recipeThemeId: 'biz-apple-bento',
    shortTitle: '大学生实习简历',
    title: '大学生找实习简历 · 没经验也能讲好故事',
    cat: 'personal',
    aisle: 'student-career',
    featured: true,
    featuredBadge: '编辑精选',
    publishedAt: '2026-12-24',
    style: '苹果 Bento',
    img: imgStudentIntern,
    secondaryImgs: [],
    liveDemoKind: 'intern-resume-site',
    tags: ['大学生求职', '实习简历', '大二大三', '项目经历'],
    privacy: '公网 / 私密链接',
    deploy: 'Cloudflare 免费',
    effectsCount: 6,
    sceneLabel: '大二大三找暑期/日常实习、社团与课程项目变经历、投递前快速定制',
    featureLabel: '技能联动证书照片预览 + CET-6 英语自介(可朗读) + 计算机二级挂载 Excel/Word/PPT 小作品',
    prompt:
      '做一个青春但不幼稚的大学生实习简历网页（薄荷绿+暖黄）：顶部是姓名、学校专业年级、想找的实习方向，旁边一个醒目徽章写「可到岗时间 + 每周可实习天数 + 能实习几个月」；中间把经历分成课程项目、社团/学生工作、自己做的小作品三类卡片；技能与证书区做到「技能有证书、证书有照片、能力有作品」：每项技能联动高亮对应证书卡片，每张证书支持点击展开档案预览和本地替换本人实拍照片；英语六级下附中英对照的 45 秒英语自我介绍（支持语音朗读与一键复制）；计算机二级下直接挂载 Excel 透视表 / Word 目录 / PPT 单页 3 个办公小作品演示；所有学校、分数、证书照片和作品都使用我提供的真实信息，不要编造。',
    recommendedSkills: ['bento-modular-telemetry', 'sticky-card-stack'],
    defaultColors: { bg: '#F0FAF4', surface: '#FFFFFF', accent: '#0E9F6E', label: '薄荷校园' },
  },
  {
    id: 'student-postgrad-interview',
    recipeThemeId: 'ip-swiss-advisor',
    shortTitle: '考研复试自我介绍',
    title: '考研复试自我介绍页 · 让导师提前认识你',
    cat: 'personal',
    aisle: 'student-career',
    featured: true,
    featuredBadge: '编辑精选',
    publishedAt: '2026-12-24',
    style: '瑞士极简',
    img: imgStudentPostgrad,
    secondaryImgs: [],
    tags: ['大学生求职', '考研复试', '自我介绍', '联系导师'],
    privacy: '公网 / 私密链接',
    deploy: 'GitHub Pages 免费',
    effectsCount: 1,
    sceneLabel: '考研复试自我介绍、提前邮件联系导师时附链接、调剂投递',
    featureLabel: '报考方向与初试成绩卡 + 本科科研经历 + 研究计划提纲',
    prompt:
      '做一个沉稳庄重的考研复试自我介绍网页（深蓝+米白、学术感、字号偏大好读）：顶部是姓名、本科学校专业、报考院校与研究方向；下面依次是初试成绩卡（各科分数用我提供的真实成绩，没出分就只写报考方向，不要编分）、本科学习情况（GPA/排名/核心课程，只写真实的）、科研与竞赛经历（课题、论文、专利、大创，写清我的具体工作）、毕业设计题目与进展、读研研究计划提纲三到五条、英语水平；底部放联系方式和一句克制的结尾；整体像一封排版讲究的自荐信，不要花哨动效，不要编造任何成绩和成果，缺的字段留空提醒我',
    recommendedSkills: ['scroll-progress-hairline'],
    defaultColors: { bg: '#F7F4EC', surface: '#FFFFFF', accent: '#1E3A5F', label: '学术深蓝' },
  },
];
