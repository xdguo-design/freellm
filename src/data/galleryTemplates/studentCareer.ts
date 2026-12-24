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
    title: '应届生求职简历 · 一页讲清你能干什么',
    cat: 'personal',
    aisle: 'student-career',
    featured: true,
    featuredBadge: '编辑精选',
    publishedAt: '2026-12-24',
    style: '苹果 Bento',
    img: imgStudentGraduate,
    secondaryImgs: [],
    tags: ['大学生求职', '应届生简历', '校招', 'A4打印'],
    privacy: '公网 / 私密链接',
    deploy: 'GitHub Pages 免费',
    effectsCount: 2,
    sceneLabel: '大四应届生校招投递、双选会递链接、网申附件之外的加分项',
    featureLabel: '求职意向大字 + 项目量化成果卡 + 技能标签 + 一键打印A4 PDF',
    prompt:
      '做一个清爽明亮的应届生求职简历网页（蓝白配色、大留白、苹果风）：顶部是姓名、求职意向岗位、学校专业和毕业年份，右边放一寸照位置和联系方式；下面依次是「我能干什么」三张能力卡（每张一句话+一个证据）、实习与项目经历时间线（每段写清做了什么、用了什么工具、结果数字多少，没有数字就写清交付了什么，不要编造）、技能标签墙（只放真会用的，标注熟练程度）、获奖与证书、自我评价三行以内；右上角有「打印 / 导出 PDF」按钮，打印出来正好一页 A4；所有经历、学校、成绩都用我提供的真实信息，缺的字段留空并提醒我补，不要替我编',
    recommendedSkills: ['scroll-progress-hairline', 'bento-modular-telemetry'],
    defaultColors: { bg: '#F2F6FC', surface: '#FFFFFF', accent: '#1D4ED8', label: '校招蓝白' },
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
    tags: ['大学生求职', '实习简历', '大二大三', '项目经历'],
    privacy: '公网 / 私密链接',
    deploy: 'Cloudflare 免费',
    effectsCount: 3,
    sceneLabel: '大二大三找暑期/日常实习、社团与课程项目变经历、投递前快速定制',
    featureLabel: '可到岗时间徽章 + 课程/社团/项目三类经历卡 + 技能进度条',
    prompt:
      '做一个青春但不幼稚的大学生实习简历网页（薄荷绿+暖黄、圆角卡片）：顶部是姓名、学校专业年级、想找的实习方向，旁边一个醒目徽章写「可到岗时间 + 每周可实习天数 + 能实习几个月」（用我提供的真实安排）；中间把经历分成三类卡片——课程项目、社团/学生工作、自己做的小作品，每张卡写清我负责哪部分、学到了什么、有什么看得见的成果（链接、截图、数据，没有就如实写过程）；下面是技能区（工具和语言，进度条只标真实水平）和获奖情况；页面要能在手机上流畅打开，方便在招聘软件里发链接；不要编造实习经历和成绩，缺什么提醒我补什么',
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
