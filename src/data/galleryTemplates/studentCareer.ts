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
    liveDemoKind: 'graduate-resume-runner',
    tags: ['大学生求职', '应届生简历', '跑步奖牌墙', '产品作品集', 'A4打印'],
    privacy: '公网 / 私密链接',
    deploy: 'GitHub Pages 免费',
    effectsCount: 4,
    sceneLabel: '大四应届生校招投递、双选会递链接、用个人特长与自研作品让人一眼记住',
    featureLabel: '跑步奖牌墙 + 撞线动画 + 3 个产品切换卡 + 技能证据矩阵 + 一键导出A4',
    prompt:
      '做一个有记忆点、内容扎实的应届生求职简历网页（蓝白配色、苹果风圆角卡片、大留白、手机 390px 宽度零横向溢出）：\n1. 顶部个人名片：姓名、求职意向岗位、学校专业、毕业年份、绩点排名、可入职时间，配「在线可约 · 投递中」状态点，并支持一键复制微信、邮箱、电话（示例数据明确标注，方便替换）。\n2. 个人特长（以「长跑 / 半程马拉松」为示范，可替换成摄影、乐器、志愿服务等）：\n   - 撞线互动动画：点击「重播撞线」或首次进入视野时播放一次（尊重减少动态效果设置），跑者冲过黑白终点线，红色冲线带平滑裂开轻飘，金色纸屑克制绽放，计时器定格在个人最好成绩（如 01:42:18 或 5000 米 19:36）。\n   - 完赛奖牌墙：3 枚可点击翻面的质感奖牌（如城市半程马拉松完赛、校运会 5000 米季军、年度 1,200 公里自律徽章），正面显示赛事与成绩，背面显示日期、平均配速与复盘收获。\n   - 把「目标拆解、逆风控节奏、长期自律」自然映射到求职竞争力，并附简洁的分段配速曲线。\n3. 我的产品与作品集：做可切换的 3 个真实学生作品（示例：校园跑团打卡小程序、课程笔记检索工具、训练与课业看板），每项写清：解决的问题、我的角色、可量化成果、核心技术标签、预览与开源地址占位说明。\n4. 完整简历模块：教育背景与奖学金、实习与实验室经历（每条带具体结果数字）、技能证据矩阵（每项技能直接对应到哪个作品或经历）。\n5. 右上角带「导出 A4」打印按钮，打印样式清爽干净；全站使用自然清晰的中文，不堆生硬英文术语；所有学校、成绩、电话和经历都使用我提供的真实信息，缺什么提醒我补充，不要替我编造。',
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
    liveDemoKind: 'intern-resume-site',
    tags: ['大学生求职', '实习简历', '大二大三', '项目经历'],
    privacy: '公网 / 私密链接',
    deploy: 'Cloudflare 免费',
    effectsCount: 6,
    sceneLabel: '大二大三找暑期/日常实习、社团与课程项目变经历、投递前快速定制',
    featureLabel: '完整实习简历网站：导航锚点 + 经历时间线 + 项目切换 + 技能条 + 一键下载',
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
