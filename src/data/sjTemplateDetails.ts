import type { SjTemplate } from './sjGalleryData';
import { getThemeById } from './themeUniverse';

export interface SjTemplatePalette {
  label: string;
  bg: string;
  accent: string;
}

export interface SjTemplateHighlight {
  heading: string;
  body: string;
  caption?: string;
  /** Uses secondaryImgs[previewIndex] from the parent template */
  previewIndex?: number;
}

export interface SjTemplateDetail {
  curator: string;
  curatorInitial: string;
  curatorColor: string;
  categoryLabel: string;
  headline: string;
  tagline: string;
  creatorNotes: string[];
  highlights: SjTemplateHighlight[];
  pageModules: string[];
  audience: string;
  estimatedTime: string;
  palettes: SjTemplatePalette[];
}

const DEFAULT_EXTRA_PALETTES: SjTemplatePalette[] = [
  { label: '晨雾钴蓝', bg: '#EDF3FC', accent: '#0037B0' },
  { label: '青瓷留白', bg: '#ECF5F3', accent: '#006A63' },
  { label: '暖纸陶棕', bg: '#F8F1E7', accent: '#9B5A3C' },
];

const CURATED_DETAILS: Record<string, Partial<SjTemplateDetail>> = {
  'own-ai-assistant': {
    curator: '站长自研',
    curatorInitial: '郭',
    curatorColor: '#0F766E',
    categoryLabel: '自研产品 · 医疗 AI',
    headline: 'AI 智能助手平台：医疗知识库问答与 Agent 工作台',
    tagline: '把医院制度、诊疗规范和业务知识装进可追溯的 AI 助手，回答带出处、任务能执行。',
    creatorNotes: [
      '这是站长把多年 HIS 临床业务经验和企业级 RAG、意图识别结合起来的自研平台：不是套壳聊天框，而是面向医疗场景的知识库问答与 Agent 工作台。',
      '核心思路是「先理解意图，再检索知识，最后执行任务」：问题进来先做意图识别，命中知识库后给出带引用来源的回答，需要办事时由 Agent 按步骤调用工具并展示执行过程，方便信息科和临床科室核查。',
      '适合想看医疗 AI 到底怎么落地的同行、信息科老师和产品同行参考。',
    ],
    highlights: [
      {
        heading: '知识库问答，回答带引用出处',
        body: '基于 RAG 检索增强生成，回答不是凭空编造，而是从知识库片段里组织出来并标注来源，医疗场景最怕的「一本正经胡说」在这里有据可查。',
      },
      {
        heading: '意图识别 + Agent 任务编排',
        body: '先判断用户到底想问什么、办什么，再决定走问答还是走任务流程；Agent 执行步骤可视化，哪一步卡住、用了哪个工具，一眼能看清。',
      },
    ],
    pageModules: ['智能对话工作台', '医疗知识库管理', '意图识别', 'Agent 任务编排', '引用来源追溯', '会话历史'],
    audience: '医院信息科、医疗软件产品/研发团队、医疗 AI 落地探索者',
    estimatedTime: '自研产品',
  },
  'own-ehr-console': {
    curator: '站长自研',
    curatorInitial: '郭',
    curatorColor: '#0369A1',
    categoryLabel: '自研产品 · 电子病历',
    headline: 'EHR 平台：电子病历与临床数据控制台',
    tagline: '门诊、住院、医生站、护士站多年实战沉淀的病历查看与临床数据工作台。',
    creatorNotes: [
      '站长做 HIS 十余年，最熟的就是门诊、住院、医生工作站和护士工作站。这个 EHR 平台是把临床一线真正高频的病历查看路径单独抽出来做的控制台。',
      '设计原则是「医生找信息不超过三次点击」：患者列表快速检索，就诊记录按时间线展开，生命体征、检验检查和病历文档在同一屏内互相印证，不用来回跳系统。',
      '',
    ],
    highlights: [
      {
        heading: '患者全景时间线',
        body: '门诊、住院、检查检验按时间串成一条线，医生接诊前扫一眼就知道这个患者来过几次、做过什么、结果如何。',
      },
      {
        heading: '病历文档与体征同屏',
        body: '病历文书、生命体征曲线、检验结果并排呈现，写病历时不用切窗口抄数据，减少错录漏录。',
      },
    ],
    pageModules: ['患者检索与列表', '就诊时间线', '电子病历文档', '生命体征曲线', '检验检查结果', '临床数据概览'],
    audience: '临床医生、病案/质控人员、HIS 产品与研发同行',
    estimatedTime: '自研产品',
  },
  'own-appointment': {
    curator: '站长自研',
    curatorInitial: '郭',
    curatorColor: '#047857',
    categoryLabel: '自研产品 · 预约挂号',
    headline: '预约平台：分时段号源与就诊预约',
    tagline: '日期 × 时段的号源格子一目了然，患者少排队，科室好排班。',
    creatorNotes: [
      '预约是医院线上化的第一道门：号源放多少、时段怎么切、停诊怎么处理，直接决定患者体验和门诊秩序。这个平台把分时预约的核心链路做成了可直接体验的演示。',
      '患者侧看的是清楚：哪天、哪个时段、还剩几个号，颜色状态一眼分明；管理侧看的是可控：医生排班、号源投放和预约记录都在同一套逻辑里。',
      '',
    ],
    highlights: [
      {
        heading: '分时段号源格，余号状态可视化',
        body: '把一天切成可预约时段，满号、余号、停诊用状态色区分，患者不用猜、不用反复刷新。',
      },
      {
        heading: '排班与预约一条链',
        body: '医生排班生成号源，预约记录回流到排班视图，科室调班、停诊时影响范围立刻可见。',
      },
    ],
    pageModules: ['科室/医生筛选', '分时段号源格', '医生排班管理', '预约确认', '预约记录查询', '停诊/满号状态'],
    audience: '门诊部、信息科、民营诊所与体检中心运营人员',
    estimatedTime: '自研产品',
  },
  'own-internet-hospital': {
    curator: '站长自研',
    curatorInitial: '郭',
    curatorColor: '#C2410C',
    categoryLabel: '自研产品 · 互联网医院',
    headline: '互联网医院：在线问诊与复诊随访门户',
    tagline: '把复诊、图文问诊和随访搬到线上，老患者不用为一张处方跑一趟医院。',
    creatorNotes: [
      '互联网医院最有价值的场景不是首诊，而是复诊和慢病随访：病情稳定、用药明确的患者，线上问诊加处方流转就能闭环。这个门户就是围绕这条链路做的。',
      '患者侧入口简单：找科室、找医生、发起问诊、看处方和随访提醒；医生侧则把待接诊、问诊中、待随访的状态排得清清楚楚。',
      '',
    ],
    highlights: [
      {
        heading: '科室导航 + 医生卡片，找人不用绕',
        body: '按科室和医生专长组织入口，复诊患者能直接找到上次接诊的医生，连续性照护不断线。',
      },
      {
        heading: '问诊、处方、随访状态闭环',
        body: '从发起问诊到电子处方再到复诊随访提醒，每个状态都有明确去向，患者知道下一步该干什么。',
      },
    ],
    pageModules: ['科室导航宫格', '医生卡片与排班', '图文/视频问诊', '电子处方状态', '复诊随访提醒', '问诊记录'],
    audience: '互联网医院运营、慢病管理团队、医院线上业务负责人',
    estimatedTime: '自研产品',
  },
  'wedding-invite': {
    curator: '林夕',
    curatorInitial: '林',
    curatorColor: '#B87B64',
    categoryLabel: '生活 · 海边婚礼请柬',
    headline: '浪漫海边婚礼相册与动态海浪请柬',
    tagline: '不再是干巴巴的白纸文字：金色日落海滩婚照轮播、流动海浪与宾客实时回执。',
    creatorNotes: [
      '发朋友圈和亲友群的电子请柬，就应该充满幸福感和画面感！这次直接做成海边多图轮播画廊，配合缓缓起伏的半透明海浪、浮光星点和缓慢推拉的胶片感转场。',
      '默认纯静态托管，可设私密口令；宾客只需填姓名、人数与饮食偏好，筹备席位轻松省心。',
    ],
    highlights: [
      {
        heading: '多张海边婚照动态轮播 + 海浪光影',
        body: '覆盖日落牵手、悬崖白纱仪式与海浪对戒三组大片，支持自动切换与手动点选，打开就能感受到迎面而来的海风与浪漫。',
        caption: '图：悬崖白纱海景仪式',
        previewIndex: 0,
      },
      {
        heading: '简洁舒展的时间轴与 RSVP 出席回执',
        body: '宾客看完照片直接填写出席人数和忌口备注，即时生成回执确认文案，零广告零弹窗。',
        caption: '图：海浪贝壳对戒特写',
        previewIndex: 1,
      },
    ],
    pageModules: ['海边多图胶片轮播', '流动半透明海浪层', '仪式 / 晚宴 / 派对时间轴', '宾客 RSVP 回执表单', '私密口令与分享卡片'],
    audience: '备婚新人、目的地海岛婚礼策划师、周年纪念主办方',
    estimatedTime: '约 15 分钟出稿',
  },
  'restaurant-order': {
    curator: '陈掌柜',
    curatorInitial: '陈',
    curatorColor: '#C15B3A',
    categoryLabel: '商业 · 餐饮点菜',
    headline: '餐厅扫码点菜与桌号购物车',
    tagline: '暖陶色泽配高清俯拍菜品，客人不用装小程序也能顺滑点菜算总价。',
    creatorNotes: [
      '很多社区小馆和私房菜不想每年交几千块 SaaS 点餐费。这个纯网页版菜单直接放进 Cloudflare Pages 永久免费，打印桌号二维码就能用。',
      '左侧按热菜、汤煲、凉菜、茶饮清晰分类，每道菜带辣度标识和加号按钮；右侧实时显示已点菜品与小计金额，支持一键生成给后厨的文字点单清单。',
    ],
    highlights: [
      {
        heading: '食欲感排版 + 辣度忌口直观标记',
        body: '告别密密麻麻的表格菜单，大号方形菜品图配合简洁名称和价格，让第一次进店的客人 10 秒挑好招牌菜。',
        caption: '图：搭配 3D 酒吧特调饮品酒单',
        previewIndex: 0,
      },
      {
        heading: '实时结算篮，一键复制给店员下单',
        body: '客人加减菜品数量后金额即时联动，既可用于堂食预点，也能发给老板微信确认外带或私房菜预订。',
        caption: '图：可衔接手冲咖啡与门店预约主页',
        previewIndex: 1,
      },
    ],
    pageModules: ['左侧菜品分类栏', '高清菜品大图网格', '辣度与招牌标识', '桌号购物车与加减数', '实时合计与下单清单'],
    audience: '中餐馆、私房菜、烧烤小酒馆、茶餐厅与外卖档口',
    estimatedTime: '约 18 分钟出稿',
  },
  'event-invite': {
    curator: 'Hues 策展',
    curatorInitial: 'H',
    curatorColor: '#1D2340',
    categoryLabel: '生活 · 活动邀请',
    headline: '线下沙龙活动邀请函与电子入场券',
    tagline: '把场地指引、嘉宾议程与二维码入场券排在一张杂志画报里。',
    creatorNotes: [
      '组织线下读书会、设计沙龙或品牌开业酒会时，微信群里发长文字通知容易被刷掉。发一张体面的网页邀请函，日期、地址、流程和确认按钮一目了然。',
      '嘉宾点击「立即确认参会」后，右侧电子入场券即刻切换为已出票状态，还可一键复制日程信息添加到手机日历。',
    ],
    highlights: [
      {
        heading: '左场地、中议程、右入场券的三段黄金结构',
        body: '不用来回翻屏找地址，扫码即可看到交通指引与签到时间，现场核验体验非常利落。',
        caption: '图：可延展为私密双语婚礼请柬',
        previewIndex: 0,
      },
      {
        heading: '支持深浅两套氛围切换',
        body: '白天沙龙与读书会适合暖纸雅集风；晚间酒会与科技发布会可直接切换为暗夜舞台风。',
        caption: '图：暗夜发布会舞台氛围参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['活动日期与主题抬头', '场地实景与地址指引', '签到/分享/茶歇议程轴', '分享嘉宾名片', '交互式 RSVP 电子入场券'],
    audience: '主理人、社群运营、设计沙龙、企业内训与开业酒会',
    estimatedTime: '约 15 分钟出稿',
  },
  'personal-reading': {
    curator: '云水',
    curatorInitial: '云',
    curatorColor: '#1F4D3D',
    categoryLabel: '个人 · 读书书架',
    headline: '个人读书书架与摘录笔记馆',
    tagline: '松烟绿配暖白纸底，把读过的书、阅读进度与金句摘录好好存下来。',
    creatorNotes: [
      '在社交平台发书评容易散落，在笔记软件里又缺少「推开自家书房」的仪式感。这个个人读书站让你拥有一座安静、干净、永远属于自己的数字书架。',
      '顶部按「在读 / 想读 / 已读 / 摘录笔记」切换，右侧挂着年度阅读目标进度环和最打动你的几句书摘。',
    ],
    highlights: [
      {
        heading: '拖动滑块更新进度，年度目标环同步推进',
        body: '每天睡前花 10 秒点一下在读书籍的页数滑块，看着年度进度环从 18/24 慢慢合拢，非常有成就感。',
        caption: '图：可搭配宋韵读书花园沉淀长篇书评',
        previewIndex: 0,
      },
      {
        heading: '纯 JSON 管理书单，十年不会失效',
        body: '所有书名、作者、评分与金句都在本地 JSON 文件里，随时导出备份，不担心任何读书 App 停服。',
        caption: '图：亦可与个人主页互联展示近期书单',
        previewIndex: 1,
      },
    ],
    pageModules: ['在读/想读/已读筛选', '布面书封与进度条', '5 列书架评分墙', '年度阅读目标圆环', '精选书摘金句卡'],
    audience: '阅读爱好者、书评博主、读书会主理人与知识管理者',
    estimatedTime: '约 15 分钟出稿',
  },
  'personal-homepage': {
    curator: 'Sarah',
    curatorInitial: 'S',
    curatorColor: '#191C1E',
    categoryLabel: '个人 · 主页名片',
    headline: '独立创作者 Bento 个人主页',
    tagline: '用一张克制清爽的网格名片，把你是谁、做过什么、怎么联系讲清楚。',
    creatorNotes: [
      '无论是加微信后递出链接，还是挂在 GitHub 与社媒简介里，一页耐看的个人主页胜过冗长的自我介绍。',
      '左侧是带头像的简短名片和社交入口，右侧用 Bento 格子收纳代表作品、最新文章、常驻城市和近期状态，打开 3 秒就能留下深刻印象。',
    ],
    highlights: [
      {
        heading: '按模块自由开关，不强求写满十个项目',
        body: '就算只有 1 个代表作和 3 篇笔记，Bento 网格依然平衡饱满；后期做完新作品随时往里添一张格即可。',
        caption: '图：可一键链接至在线个人简历与 PDF',
        previewIndex: 0,
      },
      {
        heading: '一键复制邮箱与免费自定义域名',
        body: '配合 GitHub Pages 或 Cloudflare Pages 零成本部署，手机端会自动优雅排成单列卡片流。',
        caption: '图：也可与个人读书书架互相导流',
        previewIndex: 1,
      },
    ],
    pageModules: ['头像简介与社交名片', '代表作重点展卡', '近期文章日志列表', '常驻城市位置小卡', '最近在读/在听状态格'],
    audience: '设计师、独立开发者、产品经理、自由顾问与内容创作者',
    estimatedTime: '约 12 分钟出稿',
  },
  'personal-resume': {
    curator: 'Anna',
    curatorInitial: 'A',
    curatorColor: '#111827',
    categoryLabel: '个人 · 求职简历',
    headline: '瑞士极简在线简历与 PDF 导出',
    tagline: '严格控制留白与 A4 纸张比例，HR 打开网页顺滑、直接按打印也是一份满分 PDF。',
    creatorNotes: [
      '很多人用 Word 改简历改到对齐崩溃，转成 PDF 又担心字号太挤。这个瑞士极简网页简历把时间轴、量化成果和技能熟练度写成清晰的数据结构，永远保持严丝合缝的网格对齐。',
      '支持一键切换「中文 / 英文」或按投递岗位筛选重点项目，右上角自带打印为 A4 PDF 的洁净样式。',
    ],
    highlights: [
      {
        heading: '左经历、右能力，HR 扫一眼 6 秒抓重点',
        body: '核心工作经历用年份与量化指标清晰排布，右侧紧凑收纳教育背景、技能熟练度条、作品集链接与语言能力。',
        caption: '图：建议与 Bento 个人主页互挂链接',
        previewIndex: 0,
      },
      {
        heading: '自带浏览器打印样式，零水印导出 PDF',
        body: '点击右上角「导出 PDF」会自动隐藏交互按钮与外围灰底，输出干净标准的 A4 单页简历。',
        caption: '图：适合延展阅读笔记与项目复盘',
        previewIndex: 1,
      },
    ],
    pageModules: ['姓名与联系方式抬头', '工作经历与量化成果轴', '教育背景列表', '核心技能熟练度条', '作品集链接与导出 PDF'],
    audience: '求职者、应届毕业生、自由顾问与行业专家',
    estimatedTime: '约 10 分钟出稿',
  },
  'polaroid-baby': {
    curator: '林岚',
    curatorInitial: '林',
    curatorColor: '#C87D5A',
    categoryLabel: '家庭生活',
    headline: '把女儿的成长，做成一本会呼吸的相册',
    tagline: '像翻开实体拍立得相册一样，留住每一次笑脸与亲友祝福。',
    creatorNotes: [
      '家庭相册最怕做成冷冰冰的网盘列表。我们把纸张暖白、手写日期与淡淡阴影留在页面里，让爷爷奶奶在手机上也能一眼看清。',
      '打开首页就是按月份排布的成长时间轴，轻点照片可以放大查看当日记录，右下角还能开启亲友弹幕祝福墙，生日聚会气氛感拉满。',
    ],
    highlights: [
      {
        heading: '先翻看高光瞬间，再按年龄切换',
        body: '顶部提供「周岁 / 旅行 / 幼儿园 / 涂鸦」四个轻盈标签，长辈不用学复杂搜索也能找到某一次生日照片；每一张拍立得背面还可以藏一段语音或文字日记。',
        caption: '图：卡片堆叠与章节切换预览',
        previewIndex: 0,
      },
      {
        heading: '私密不外泄，随时能存家里 NAS',
        body: '整站默认纯静态打包，不依赖任何第三方相册服务器。放进群晖 / 飞牛 NAS 或挂上 Cloudflare Access 邮箱密码锁，只有家人链接能打开。',
        caption: '图：适合亲子延展的绘本卡片风格',
        previewIndex: 1,
      },
    ],
    pageModules: ['首屏拍立得呼吸封面', '按月份成长时间轴', '亲友弹幕祝福墙', '私密访问密码门', '手机单手翻页相册'],
    audience: '想记录孩子成长、婚礼纪念或旅行回顾的家庭用户',
    estimatedTime: '约 15 分钟出稿',
  },
  'dark-ai-saas': {
    curator: '陈默',
    curatorInitial: '陈',
    curatorColor: '#1E3A5F',
    categoryLabel: '落地页',
    headline: '暗夜电影感的 AI 产品发布主页',
    tagline: '用克制的聚光与交互终端，十秒讲透你的工具到底有多强。',
    creatorNotes: [
      '太多 AI 产品官网堆满发光紫渐变，反而让用户觉得浮夸。这套模板用深邃石板底色配合单一高光青绿，把视觉重心完全还给你的核心演示窗口。',
      '首屏中央放置一个可点击切换场景的交互终端，访客不用注册就能直接看到真实输入与输出效果，转化率远高于纯文字宣传。',
    ],
    highlights: [
      {
        heading: '可点选的实景演示终端',
        body: '预设 3 组高频业务场景标签，点击即切换终端内的提示词、运行结果与耗时对比，让非技术客户也能秒懂价值。',
        caption: '图：发布会级别的视觉舞台层次',
        previewIndex: 0,
      },
      {
        heading: '透明清晰的方案与常见问题',
        body: '下方以 Bento 网格呈现核心能力、性能基准数字与折叠式 FAQ，配合 Cloudflare Pages 零成本全球加速上线。',
        caption: '图：数据指标与速度对比板块参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['电影感聚光首屏', '可切换交互演示终端', '核心能力 Bento 矩阵', '定价与免费额度对比', '预约演示 / 邮箱订阅'],
    audience: 'AI 工具创始人、独立开发者、SaaS 产品团队',
    estimatedTime: '约 20 分钟出稿',
  },
  'pour-over-cafe': {
    curator: '苏禾',
    curatorInitial: '苏',
    curatorColor: '#7B4E2D',
    categoryLabel: '商业',
    headline: '街角手冲咖啡馆的豆单与预约页',
    tagline: '奶油暖调与手绘风味笔记，让客人还没到店就闻到烘焙香。',
    creatorNotes: [
      '好咖啡店的菜单不只是名字和价格。产区海拔、水洗或日晒、入口的柑橘与坚果尾韵，才是让客人记住这家店的细节。',
      '页面采用温暖的浅燕麦底色，把「今日手冲豆单」「季节特调」和「到店手冲体验预约」收在同一个手机友好的长页里，扫码即可点选对比。',
    ],
    highlights: [
      {
        heading: '先比一比今天想喝哪一支豆',
        body: '支持按酸度、焙度与是否含咖啡因轻点筛选，每支豆子旁边用简洁短句列出风味关键词，第一次喝手冲的人也不会纠结。',
        caption: '图：杂志级图文排版与留白细节',
        previewIndex: 0,
      },
      {
        heading: '顺手预约周末杯测与靠窗位',
        body: '底部附营业时间、交通指引与一键拨号/预约表单，无需下载小程序就能在浏览器直接完成到店沟通。',
        caption: '图：延伸好物电商与豆袋售卖板块',
        previewIndex: 1,
      },
    ],
    pageModules: ['暖调门店形象首屏', '风味筛选今日豆单', '季节特调图文卡片', '杯测 / 座位预约', '营业时间与地图指引'],
    audience: '独立咖啡馆、烘焙坊、小酒馆与线下生活空间主理人',
    estimatedTime: '约 12 分钟出稿',
  },
  'bento-3d-studio': {
    curator: '周屿',
    curatorInitial: '周',
    curatorColor: '#006A63',
    categoryLabel: '3D / 交互',
    headline: '轻盈 3D 卡片感的 Bento 产品展厅',
    tagline: '模块化格子布局 + 细腻倾角高光，一页展示十个卖点依然清爽。',
    creatorNotes: [
      '当你有多个产品亮点、参数指标与截图想同时呈现，传统通栏长页容易又长又累。苹果式 Bento 网格通过大小不一的圆角矩形制造节奏感。',
      '我们只给最核心的主角卡片加上悬停 3D 倾角与柔和折射，保持其余信息静止可读，既高级又不会让低配手机卡顿。',
    ],
    highlights: [
      {
        heading: '主次分明的信息权重',
        body: '大格放核心交互视觉，中格放量化对比指标，小格放下载入口与版本动态，访客 3 秒就能抓住重点。',
        caption: '图：动效与视觉层次的丝滑过渡',
        previewIndex: 0,
      },
      {
        heading: '点击展开规格参数抽屉',
        body: '每张展厅卡片都可以点开详细说明与高清图，不用跳转到一堆零碎子页面。',
        caption: '图：清爽透亮的产品细节展示质感',
        previewIndex: 1,
      },
    ],
    pageModules: ['Bento 英雄拼图', '悬停 3D 主角展卡', '参数对比小格', '详情展开抽屉', '暗亮主题切换'],
    audience: '消费电子品牌、设计工作室、SaaS 功能更新发布页',
    estimatedTime: '约 18 分钟出稿',
  },
  'retro-pixel-arcade': {
    curator: '阿K',
    curatorInitial: 'K',
    curatorColor: '#C48A1E',
    categoryLabel: '效率工具',
    headline: '打开就能玩的复古像素小游戏厅',
    tagline: '零下载零广告，聚会投屏或摸鱼五分钟都能直接开局。',
    creatorNotes: [
      '复古像素最大的魅力是亲切感和即时反馈。把两三款经典的贪吃蛇、翻牌配对、反应力挑战装进同一座虚拟街机厅，点开就能玩。',
      '所有分数与成就徽章自动保存在本地浏览器，赢了还有轻量彩带粒子庆祝，特别适合做品牌彩蛋页或朋友聚会破冰。',
    ],
    highlights: [
      {
        heading: '街机卡带式选择大厅',
        body: '像挑游戏卡带一样点开任意小游戏，手机端自带大面积触控方向键，电脑端支持键盘快捷键秒开。',
        caption: '图：水波与彩带等轻量互动反馈',
        previewIndex: 0,
      },
      {
        heading: '本地排行榜与彩蛋模式',
        body: '无需搭建后端数据库，就能保存个人最佳纪录与解锁称号，直接托管在 GitHub Pages 永久免费。',
        caption: '图：氛围感主视觉与夜晚模式参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['像素卡带大厅', '可玩小游戏合集', '本地最高分榜', '音效静音开关', '获胜彩带粒子反馈'],
    audience: '创意开发者、活动运营、想做趣味互动页的学生与团队',
    estimatedTime: '约 25 分钟出稿',
  },
  'song-dynasty-garden': {
    curator: '沈青',
    curatorInitial: '沈',
    curatorColor: '#3F6058',
    categoryLabel: '设计',
    headline: '宋韵留白感的个人读书与笔记花园',
    tagline: '克制的青瓷灰绿与衬线排版，让每一篇长文都值得静静读完。',
    creatorNotes: [
      '写作型博客最忌讳满屏弹窗和刺眼色块。我们从宋代书院与宣纸留白中汲取比例，正文控制在最舒适的 65 字行宽。',
      '首页只展示近期精选笔记与话题脉络，点开文章即可沉浸阅读，顶部细如发丝的阅读进度线默默陪你看到结尾。',
    ],
    highlights: [
      {
        heading: '安静有秩序的目录与归档',
        body: '按主题、年份或「书摘 / 随笔 / 方法论」标签快速过滤，不需要数据库，直接管理 JSON 或 Markdown 就能更新。',
        caption: '图：知识关联与专栏索引结构',
        previewIndex: 0,
      },
      {
        heading: '专注阅读的细节打磨',
        body: '精心调校了中英文混排字距与段间呼吸感，支持字号微调与引用一键复制，在手机和电脑上同样耐看。',
        caption: '图：极简案头风格与编辑排版',
        previewIndex: 1,
      },
    ],
    pageModules: ['素雅书斋首页', '话题标签归档', '沉浸长文阅读器', '阅读进度细线', '书单与年度回顾'],
    audience: '写作者、研究者、产品经理、想经营个人数字花园的人',
    estimatedTime: '约 15 分钟出稿',
  },
  'kids-picture-book': {
    curator: '米粒妈妈',
    curatorInitial: '米',
    curatorColor: '#D67C4E',
    categoryLabel: '教育',
    headline: '给 4 岁孩子的日系动物点读绘本',
    tagline: '大卡片、大按钮、柔和手绘色，点一下动物就会发声并鼓励宝宝。',
    creatorNotes: [
      '给幼儿做的页面，最重要的不是花哨特效，而是「指哪点哪」不会误触。每张卡片都留足安全间距，颜色温和不刺眼。',
      '家长还可以自己换入家里宠物的照片和录音文字，用浏览器自带的语音朗读或音频文件，做成独一无二的睡前识字本。',
    ],
    highlights: [
      {
        heading: '点读翻牌 + 趣味小提问',
        body: '正面是可爱动物插画，翻开背面显示中文、拼音与简短英文，每读完 5 张就弹出一个「哪只小动物爱吃竹子？」的小互动。',
        caption: '图：温暖亲子风相册扩展页面',
        previewIndex: 0,
      },
      {
        heading: '护眼配色与离线即开',
        body: '低饱和奶油纸底色，无广告无外链跳转；打包后直接存进平板桌面即可离网打开使用。',
        caption: '图：轻盈奖励反馈动效参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['大字点读动物卡', '翻牌拼音与英文', '星星集章奖励', '家长自定义词卡', '离线纯本地保存'],
    audience: '学龄前家长、幼教老师、早教绘本创作者',
    estimatedTime: '约 15 分钟出稿',
  },
  'ecommerce-boutique': {
    curator: '顾言',
    curatorInitial: '顾',
    curatorColor: '#9B5A3C',
    categoryLabel: '电商',
    headline: '暖调杂志感的独立家居好物小店',
    tagline: '用生活场景大片讲述每件器物的材质与故事，顺滑完成下单浏览。',
    creatorNotes: [
      '小众家居品牌不需要做成拥挤的大卖场。我们把杂志化的留白排版带进电商页面，先展示器物在自然光下的使用场景，再呈现清晰的规格与价格。',
      '右侧滑出式购物袋随时可改数量与查看包邮进度，没有打断阅读的强制登录弹窗，逛起来轻松自在。',
    ],
    highlights: [
      {
        heading: '场景图 + 规格快速切换',
        body: '每件商品支持直接切换颜色、材质或尺寸，库存状态与预计发货时间一目了然，减少客服反复解释。',
        caption: '图：暖调门店体验与故事氛围',
        previewIndex: 0,
      },
      {
        heading: '侧滑购物袋与搭配推荐',
        body: '加入购物袋后自动在底部推荐同色系搭配好物，也可外链 Stripe / 有赞 / 微店完成真实收款。',
        caption: '图：清透细节图与成分说明排版',
        previewIndex: 1,
      },
    ],
    pageModules: ['杂志风品牌大片首屏', '空间 / 材质筛选栏', '多规格商品卡片', '侧滑购物袋', '配送与售后说明'],
    audience: '家居器物、文创手工、香薰与独立设计师品牌主理人',
    estimatedTime: '约 20 分钟出稿',
  },
  'perfume-liquid-shop': {
    curator: '陆遥',
    curatorInitial: '陆',
    curatorColor: '#1E6F78',
    categoryLabel: '电商',
    headline: '沉浸式液态光影沙龙香水电商',
    tagline: '看不见的气味，用流动光影与前中后调色带替你表达。',
    creatorNotes: [
      '线上卖香水最大的难题是闻不到。这套模板用流动的渐变光影与「木质 / 花香 / 柑橘 / 海洋」情绪标签，帮客人靠直觉找到心仪香型。',
      '每款香水详情内嵌直观的前中后调时间轴，并贴心设置「试香小样组合」入口，大幅降低首次购买门槛。',
    ],
    highlights: [
      {
        heading: '情绪香调筛选与对比',
        body: '客人只需回答「喜欢雨后森林还是暖阳亚麻」，页面即刻高亮匹配香款与留香时长参考。',
        caption: '图：通透玻璃质感产品展示参考',
        previewIndex: 0,
      },
      {
        heading: '礼盒贺卡与试香装选购',
        body: '结账前可自选丝带颜色与手写贺卡文案，特别适合节日送礼与限定礼盒发售。',
        caption: '图：极简高定详情页视觉参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['液态光影氛围首屏', '香调情绪选择器', '前中后调时间轴', '试香套装选购', '礼盒贺卡定制'],
    audience: '香氛、护肤、精酿或任何主打氛围体验的小众消费品牌',
    estimatedTime: '约 20 分钟出稿',
  },
  'client-deal-room': {
    curator: '许恒',
    curatorInitial: '许',
    curatorColor: '#0037B0',
    categoryLabel: '商业',
    headline: 'B2B 客户交易与方案报价室',
    tagline: '把方案、合同、报价表与进度放进一个专属链接，专业感瞬间拉满。',
    creatorNotes: [
      '平时给客户发五六个零散压缩包和微信文件，既难找也不够体面。专属交易室让甲方打开一个链接就能看完阶段里程碑、关键负责人、PDF 报价单与确认清单。',
      '支持结合 Cloudflare Access 设置仅客户公司邮箱可访问，零服务器运维成本即可拥有企业级交付体验。',
    ],
    highlights: [
      {
        heading: '一目了然的阶段里程碑与清单',
        body: '清晰标出已完成、待确认和下一步交付物，把反复沟通的邮件往来收束成一条干净的时间线。',
        caption: '图：结构化指标与费用看板参考',
        previewIndex: 0,
      },
      {
        heading: '安全可控的报价预览与签收',
        body: '关键条款与验收标准并列展示，配合在线确认按钮与联系卡片，加速内部审批与签约效率。',
        caption: '图：工业与工程级稳重排版参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['专属客户欢迎抬头', '交付里程碑进度', '报价与 PDF 资料架', '常见问题与风险提示', '在线确认与对接人'],
    audience: '设计/软件外包工作室、B2B 顾问、工程投标团队',
    estimatedTime: '约 18 分钟出稿',
  },
  'kids-game-desktop': {
    curator: '小满妈妈',
    curatorInitial: '满',
    curatorColor: '#E07A3A',
    categoryLabel: '家庭 · 幼儿园至低年级',
    headline: '给孩子一个没有广告的专属游戏桌面',
    tagline: '像打开北欧木头玩具盒一样，把益智拼图、钢琴、画板和睡前故事放进同一块平板屏。',
    creatorNotes: [
      '平时把平板递给孩子，最担心误点广告、弹窗跳转或刷不停的短视频。这套纯静态游戏桌面把所有内容收进圆滚滚的大图标里，离线放进浏览器或家里 NAS 就能用。',
      '家长还可以设置单次 20 分钟护眼休息提醒，孩子完成拼图或阅读后点击星星罐就能攒奖励，告别反复催促。',
    ],
    highlights: [
      {
        heading: '大图标防误触，识字前也能自己挑着玩',
        body: '每个模块都用明快的动物插画和圆角按钮呈现，支持触控大面积点击；点开钢琴键会有音符波纹动画，点开星星奖励会撒出鼓励礼花。',
        caption: '图：配套趣味闯关题库参考',
        previewIndex: 0,
      },
      {
        heading: '零第三方追踪，家庭私密最安心',
        body: '所有学习与奖励记录只保存在孩子那台平板的本地浏览器里，没有任何外部账号登录、充值或陌生社交入口。',
        caption: '图：配套日系动物点读绘本风格',
        previewIndex: 1,
      },
    ],
    pageModules: ['无广告大图标桌面', '拼图与画板入口', '可视化小钢琴', '睡前故事抽屉', '星星奖励罐', '家长时长锁'],
    audience: '3–8 岁学龄前及小学低年级家庭',
    estimatedTime: '约 15 分钟出稿',
  },
  'english-graded-reader': {
    curator: 'Zoey 爸',
    curatorInitial: 'Z',
    curatorColor: '#3B6FD4',
    categoryLabel: '家庭 · 幼儿园至小学',
    headline: '会点读发音的家庭英语分级绘本馆',
    tagline: '左侧水彩插画，右侧大号英文句子；轻点生词就能看音标、听朗读与中文释义。',
    creatorNotes: [
      '很多家长陪孩子读英文绘本时，卡在个别词的发音和自然拼读拆分。这个模板把每一页做成清爽的双栏共读卡片，孩子自己就能点读跟读。',
      '利用浏览器自带的朗读接口（Web Speech API），不需要付费 TTS 密钥也能清晰读出单词与整句，还支持慢速 0.8x 陪练模式。',
    ],
    highlights: [
      {
        heading: '点词即查，不打断故事沉浸感',
        body: '轻点句子里的蓝色单词，气泡立刻显示自然拼读音节与简短中文，不用跳出页面翻词典，保护孩子的英文直觉思维。',
        caption: '图：配套动物认知启蒙绘本',
        previewIndex: 0,
      },
      {
        heading: '从 Level A 一直延展到小学高年级',
        body: '数据结构只是一份简单的 JSON 故事列表，家长随时可以让 AI 帮自己批量生成孩子喜欢的恐龙、太空或校园新故事放进去。',
        caption: '图：搭配每日打卡记录阅读天次',
        previewIndex: 1,
      },
    ],
    pageModules: ['双栏水彩共读页', '点词音标与翻译气泡', '整句语音跟读按钮', '分级书架切换', '阅读进度星标'],
    audience: '正在做英语启蒙与自然拼读的 4–11 岁家庭',
    estimatedTime: '约 20 分钟出稿',
  },
  'smart-error-notebook': {
    curator: '陈老师',
    curatorInitial: '陈',
    curatorColor: '#0037B0',
    categoryLabel: '家庭 · 小学至初中',
    headline: '让错题真正变薄的智能错题集',
    tagline: '告别手抄剪贴！按学科和错因归档，考前一键生成干净的 A4 重练打印卷。',
    creatorNotes: [
      '孩子刷一百道新题，不如把常错的十道题彻底吃透。很多错题本之所以沦为摆设，是因为抄题太累、复习时又找不到同类型题。',
      '这个方格纸风格的错题集把每道题拆成「题干、错因标签、思路提示、掌握进度」，点击「隐藏答案」就能马上在平板上重新作答。',
    ],
    highlights: [
      {
        heading: '先看错因分布，精准补短板',
        body: '每道题标清是「概念理解偏差」「计算粗心」还是「审题遗漏」，考前筛选出掌握度低于 70% 的题目集中突破，效率翻倍。',
        caption: '图：联动初中数理化互动公式页',
        previewIndex: 0,
      },
      {
        heading: '支持干净排版的一键 A4 打印',
        body: '内置打印样式表，点一下打印即可自动隐藏侧栏与按钮，只保留带留白答题区的纯净试卷，方便周末手写复测。',
        caption: '图：结合每日计划板安排重练时间',
        previewIndex: 1,
      },
    ],
    pageModules: ['学科分类筛选栏', '错因与知识点标签', '可展开思路提示', '掌握度进度标记', 'A4 纯净重练打印视图'],
    audience: '小学中高年级及初中 1–9 年级学生与家长',
    estimatedTime: '约 18 分钟出稿',
  },
  'kids-learning-quiz': {
    curator: '可可妈',
    curatorInitial: '可',
    curatorColor: '#008A68',
    categoryLabel: '家庭 · 幼小衔接至小学',
    headline: '每天 10 分钟的游戏化闯关题库',
    tagline: '像闯关小游戏一样练图形、口算与拼音，答对撒星星，错题自动记进待复习本。',
    creatorNotes: [
      '低年级孩子最怕白纸黑字一长串枯燥练习。把题目拆成「每日 10 题挑战」，配上大号圆角选项按钮和即时连胜提示，孩子自己就会主动想再玩一关。',
      '家长还可以根据学校本周进度，直接修改 JSON 题库里的数字或汉字，5 分钟变出一份专属周末闯关小游戏。',
    ],
    highlights: [
      {
        heading: '大按钮即时反馈，保护自信心',
        body: '答对时立刻点亮绿色对勾并增加星星总数；答错不扣分也不弹窗批评，而是用柔和气泡给出小提示，鼓励再试一次。',
        caption: '图：搭配无广告儿童桌面统一入口',
        previewIndex: 0,
      },
      {
        heading: '错题自动归集，复习不用翻书',
        body: '每一轮没答对的题目会记录在当前浏览器里，下一轮挑战优先提醒回顾，真正做到查漏补缺。',
        caption: '图：配套每周习惯打卡奖励罐',
        previewIndex: 1,
      },
    ],
    pageModules: ['每日 10 题进度条', '大号触控 A/B/C/D 选项', '连胜天数与星星罐', '温和错题提示', '错题回看队列'],
    audience: '5–10 岁幼小衔接及小学低年级家庭',
    estimatedTime: '约 15 分钟出稿',
  },
  'k9-study-planner': {
    curator: '暖暖爸',
    curatorInitial: '暖',
    curatorColor: '#4C7A63',
    categoryLabel: '家庭 · 幼儿园至初中全学段',
    headline: '告别吼娃的每日计划与星星奖励板',
    tagline: '把阅读、作业、跳绳和早睡变成看得见的打卡格，用正向激励培养自主规划习惯。',
    creatorNotes: [
      '一回家就催作业，家长累孩子也抵触。把每天要做的 4–5 件小事放进温柔鼠尾草绿的打卡板，让孩子自己点亮星星、自己启动 25 分钟番茄钟，掌控感完全不同。',
      '周五晚上一起打开星星罐，看看这周攒了多少颗星，兑换「去公园骑车」「选一道晚餐菜」或「看一部电影」，家庭氛围一下子轻松了。',
    ],
    highlights: [
      {
        heading: '一眼看懂本周节奏，点击即打卡',
        body: '横向周一到周五网格清晰简洁，点击圆圈立即点亮实心小星星并同步更新右侧星星奖励罐总数。',
        caption: '图：与儿童桌面无缝配合',
        previewIndex: 0,
      },
      {
        heading: '温和专注番茄钟，不制造焦虑',
        body: '右侧内置 25 分钟可暂停/重置的倒计时器，帮助拖延的孩子把大任务切成小段，专心完事就可以休息。',
        caption: '图：联动错题复盘任务格',
        previewIndex: 1,
      },
    ],
    pageModules: ['周一至周五打卡矩阵', '可视化星星奖励罐', '25 分钟专注番茄钟', '周末心愿兑换清单', '本地自动保存'],
    audience: '希望培养孩子时间管理与自主学习习惯的家庭',
    estimatedTime: '约 12 分钟出稿',
  },
  'junior-science-lab': {
    curator: '周明',
    curatorInitial: '周',
    curatorColor: '#006A63',
    categoryLabel: '家庭 · 初中 7–9 年级',
    headline: '把初中数理化公式变成能拖动的实验台',
    tagline: '滑一下电压滑块看灯泡亮度和电流表实时变化，抽象定理一秒变直观。',
    creatorNotes: [
      '初中物理和几何很多孩子学得吃力，不是智商问题，而是课本静态图太抽象。把欧姆定律 I=U/R、三角形内角和、常用化学元素做成可以亲手拖动的交互微实验，比死背十遍管用。',
      '页面按照 7 / 8 / 9 年级分层卡片收纳，考前打开浏览器 3 分钟就能把重点公式与典型条件过一遍。',
    ],
    highlights: [
      {
        heading: '实时电路模拟器：拖滑块看懂 I = U / R',
        body: '分别拖动电压（V）和电阻（Ω）滑块，右侧电流表读数与小灯泡光晕同步变化，亲眼理解「控制变量法」。',
        caption: '图：与错题集双向联动复习',
        previewIndex: 0,
      },
      {
        heading: '可调角度的几何与元素速查卡片',
        body: '支持把核心考点整理成简洁的卡片墙，考前手机上随时抽背公式与化学符号，零广告干扰。',
        caption: '图：知识图谱式章节关联视图',
        previewIndex: 1,
      },
    ],
    pageModules: ['欧姆定律电路模拟器', '动态几何角度滑块', '7-9 年级知识卡片墙', '元素周期表速查', '重点公式收藏'],
    audience: '初一至初三学生、理科辅导老师与家庭陪读',
    estimatedTime: '约 22 分钟出稿',
  },
  '3d-drink-menu': {
    curator: 'Fogggy',
    curatorInitial: 'F',
    curatorColor: '#9B6B43',
    categoryLabel: '商业 · 3D 互动酒单',
    headline: '酒吧里的互动 3D 饮品酒单',
    tagline: '转动酒杯时，也能对照风味说明。',
    creatorNotes: [
      '酒吧的饮品单不只是名字和价格。杯子的形状、一枝迷迭香，也能让客人想象第一轮喝到的是什么。',
      'Merry & Mix 把这些细节放在简短风味说明旁。客人滑动或轻点酒杯进入，再用分类标签或全酒单搜索来挑选；奶油色背景让杯型和无酒精标记都容易找到。',
    ],
    highlights: [
      {
        heading: '比一比第一轮想喝的饮品',
        body: '先找无酒精选择。打开 Mocktails，对比 ¥58 的 Cranberry Fizz 与 ¥62 的 Rosemary Citrus Spritz。酒杯旁分别列出原料和 Alcohol-free 标记，搜索覆盖五种分类。',
        caption: '图：奶油调菜单与风味对比排版',
        previewIndex: 0,
      },
      {
        heading: '轻点杯身，沉浸式逛完季节酒单',
        body: '用温柔的玻璃折射感托起主角特调，手机扫码即可丝滑切换鸡尾酒、无酒精、葡萄酒与精酿，小微商家也能拥有画廊级点单体验。',
        caption: '图：通透光影玻璃质感参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['互动酒杯主视觉舞台', '5 大饮品分类标签', '全酒单关键词搜索', 'Alcohol-free 无酒精标记', '原料与风味对照卡片'],
    audience: '精品酒吧、特调茶饮、西餐厅与酒店大堂吧',
    estimatedTime: '约 18 分钟出稿',
  },
  'christmas-qr-tree': {
    curator: 'Kiro',
    curatorInitial: 'K',
    curatorColor: '#F2B84B',
    categoryLabel: '3D · 节日互动',
    headline: '可换灯光的圣诞二维码树互动页',
    tagline: '把扫码祝福和营销活动，藏在一棵会呼吸发光的像素圣诞树里。',
    creatorNotes: [
      '节日期间发一张普通海报很难让人停下来扫码。这棵由彩色光点与二维码马赛克拼成的星空圣诞树，右侧配有毛玻璃控制台，访客可以自由切换灯光配色、飘雪与亮度。',
      '非常适用于品牌圣诞抽奖、门店扫码领券或发给家人朋友的定制电子祝福卡。',
    ],
    highlights: [
      {
        heading: '实时灯光主题与飘雪开关',
        body: '内置「午夜星空 / 圣诞暖金 / 极光霓虹 / 冰雪森林」多组主题光色，切换后整棵树的光点与背景氛围实时响应。',
        caption: '图：联动圣诞日历拆盲盒活动页',
        previewIndex: 0,
      },
      {
        heading: '扫码直达活动券或家庭祝福墙',
        body: '中间点阵区域可替换成品牌小程序码或私密相册链接，既好看又真正能带来转化和互动。',
        caption: '图：暗夜舞台光线层次参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['发光像素圣诞树舞台', '灯光主题选择器', '飘雪与星光开关', '亮度调节滑块', '定制二维码与分享入口'],
    audience: '品牌营销团队、咖啡门店、创意开发者与节日祝福制作',
    estimatedTime: '约 15 分钟出稿',
  },
  'smart-city-dashboard': {
    curator: '李昂',
    curatorInitial: '李',
    curatorColor: '#38BDF8',
    categoryLabel: '智慧大屏 · BI 指挥',
    headline: '智慧城市与产业园区运营指挥大屏',
    tagline: '深海蓝克制配色 + 动态指标卡片，让汇报大屏不再像杂乱的荧光 Excel。',
    creatorNotes: [
      '很多智慧大屏为了炫技塞满五颜六色的边框和闪动箭头，领导反而看不清核心数字。这套模板只用冷调海蓝与青绿高光，把 3D 园区态势放在正中，左右对称排布关键 KPI。',
      '适合作为 16:9 展厅汇报屏、园区值班大屏或数字化转型方案演示原型，打开浏览器按 F11 即可全屏展示。',
    ],
    highlights: [
      {
        heading: '一眼读懂全区运行健康度',
        body: '左栏集中展示人口、交通拥堵指数、能耗与空气质量，右栏实时更新用地分布环形图、效率曲线与工单柱状图。',
        caption: '图：联动冷链车队全局调度视图',
        previewIndex: 0,
      },
      {
        heading: '脉冲告警节点，点击即可下钻',
        body: '地图关键点位带轻盈呼吸脉冲，切换视图即可查看能耗趋势与突发事件响应进度。',
        caption: '图：与设备本体监控台联动参考',
        previewIndex: 1,
      },
    ],
    pageModules: ['16:9 沉浸指挥布局', '发光园区点位态势图', '4 组核心 KPI 动态卡', '24h 能耗与趋势曲线', '实时告警响应栏'],
    audience: '园区运营方、政企信息化团队、BI 产品经理',
    estimatedTime: '约 25 分钟出稿',
  },
  'ontology-device-monitor': {
    curator: '林哲',
    curatorInitial: '林',
    curatorColor: '#10B981',
    categoryLabel: '工业物联 · 本体平台',
    headline: '本体平台与设备运行状态监控台',
    tagline: '把「工厂 → 机组 → 轴承 → 传感器」本体图谱，与实时振动温升曲线真正连起来。',
    creatorNotes: [
      '传统监控只列一堆孤立测点 ID（如 S-1042），发生报警时工程师要靠脑子记它挂在哪台设备的哪个部位。',
      '借助资产本体图谱，左侧点选任意节点即可右侧高亮对应传感器实时曲线、数字孪生状态卡和历史报警链，把排障时间从小时级压到分钟级。',
    ],
    highlights: [
      {
        heading: '可点击的资产本体关系图',
        body: '清晰描绘 part_of / monitored_by / has_telemetry 语义边，一键看清异常究竟出在主轴轴承还是供电电机。',
        caption: '图：对应医疗/工业语义运行时本体文章',
        previewIndex: 0,
      },
      {
        heading: '实时遥测趋势与阈值预警联动',
        body: '集成振动速度、轴承温度、电机电压、转速四组动态波形，越界时自动标琥珀黄并同步写入右侧告警流。',
        caption: '图：可衔接智慧园区全局态势大屏',
        previewIndex: 1,
      },
    ],
    pageModules: ['可交互资产本体图谱', '设备树资产浏览器', '4 组实时遥测波形图', '数字孪生状态卡', '阈值越界告警时间线'],
    audience: '工业物联网、智慧能源、制造运维与本体平台研发团队',
    estimatedTime: '约 25 分钟出稿',
  },
  'device-inspection': {
    curator: '张工',
    curatorInitial: '张',
    curatorColor: '#0B47B8',
    categoryLabel: '工业 · 巡检工单',
    headline: '现场设备巡检与隐患闭环工作台',
    tagline: '状态清晰、扫码打卡、现场拍照存证，让一线巡检告别纸质表格和群里刷屏。',
    creatorNotes: [
      '工厂和物业的日常巡检最怕「打勾敷衍」与「发现问题没人跟进」。这个清爽亮白的 B2B 工作台把今日任务按状态分流，异常项用醒目琥珀黄置顶。',
      '每台设备附带 QR 扫码标识与区域定位入口，核验照片一目了然，管理人员打开浏览器就能看到完成率与待闭环隐患。',
    ],
    highlights: [
      {
        heading: '按状态快速筛选今日待办任务',
        body: '支持全部/已完成/有预警/进行中/待检一键过滤，点一下按钮即可切换巡检结论并实时更新右上角汇总统计。',
        caption: '图：异常设备可联动本体监控台排查',
        previewIndex: 0,
      },
      {
        heading: '模拟扫码与照片留痕机制',
        body: '内置扫码打卡与照片抽屉参考，确保巡检员真实到场，异常项可直接派发至维修负责人闭环。',
        caption: '图：与 B2B 客户交付与报价系统风格统一',
        previewIndex: 1,
      },
    ],
    pageModules: ['今日任务 KPI 汇总', '状态筛选与搜索栏', 'QR 扫码与定位列', '现场核验照片预览', '隐患预警派单流程'],
    audience: '化工制造、物业工程、数据中心运维与电力巡检团队',
    estimatedTime: '约 20 分钟出稿',
  },
  'pediatric-clinic': {
    curator: '沈医生',
    curatorInitial: '沈',
    curatorColor: '#3F867D',
    categoryLabel: '医疗健康 · 儿科诊所',
    headline: '温柔令人安心的儿科诊所预约主页',
    tagline: '淡奶白与青雾绿缓解家长焦虑，三步选好儿科医生、日期时段与疫苗接种计划。',
    creatorNotes: [
      '孩子发烧或体检时，家长最怕点进冰冷繁琐的医院旧网页。我们把配色放软、把字体放大，首页直接呈现医生擅长方向和可预约时段按钮。',
      '下方还附带清晰的儿童成长与疫苗接种里程碑时间轴，帮助新手爸妈提前规划每次儿保体检。',
    ],
    highlights: [
      {
        heading: '30 秒选定医生与具体就诊时段',
        body: '不用来回翻页找排班表，点选主治儿科医生后下方时段实时切换，点击即可生成预约回执摘要。',
        caption: '图：可延展至互联网医院在线复诊',
        previewIndex: 0,
      },
      {
        heading: '看得懂的疫苗与体检里程碑',
        body: '按月龄/年龄横向排布身高体重与疫苗提醒，让诊所主页同时成为家长愿意收藏的健康手册。',
        caption: '图：对应临床用药安全与随访闭环',
        previewIndex: 1,
      },
    ],
    pageModules: ['温馨首屏品牌区', '儿科专家名片网格', '日历与分时号源选择器', '疫苗接种里程碑轴', '就诊路线与急诊指引'],
    audience: '私立儿科诊所、儿童保健中心、社区妇幼保健院',
    estimatedTime: '约 18 分钟出稿',
  },
  'internet-hospital': {
    curator: '顾博士',
    curatorInitial: '顾',
    curatorColor: '#1565C0',
    categoryLabel: '医疗健康 · 互联网医院',
    headline: '现代清晰的互联网医院在线问诊门户',
    tagline: '视频问诊、8 大科室快速分诊、电子处方与复诊随访日程尽在一屏。',
    creatorNotes: [
      '线上问诊平台最考验信息层级：患者进门要快速找到科室和医生，医生工作台要一眼看清当前通话、开方记录与随访节点。',
      '采用纯净白底配合沉稳医疗晴空蓝，严格控制卡片圆角与间距，在高密度医疗信息下依然保持清晰可信。',
    ],
    highlights: [
      {
        heading: '视频问诊卡与科室宫格同屏联动',
        body: '点击科室图标即可快速筛选值班专家，当前问诊卡片清晰显示患者信息、通话时长与快捷开方入口。',
        caption: '图：可配合儿科门诊预约页形成闭环',
        previewIndex: 0,
      },
      {
        heading: '电子处方与随访动态一目了然',
        body: '右侧动态栏将处方编号、审核状态与下次随访日期排成清晰时间线，降低漏访与用药差错风险。',
        caption: '图：底层可对接医学语义安全质控',
        previewIndex: 1,
      },
    ],
    pageModules: ['科室医生全局搜索', '进行中视频问诊卡', '8 大科室导航宫格', '电子处方状态卡', '患者随访日程线'],
    audience: '互联网医院平台、专科连锁集团、数字化医疗 SaaS 团队',
    estimatedTime: '约 22 分钟出稿',
  },
  'b2b-quote-deal': {
    curator: '许恒',
    curatorInitial: '许',
    curatorColor: '#0037B0',
    categoryLabel: '工业 · 报价与交易室',
    headline: 'Bramwell 工业设备询价与客户交易室',
    tagline: '拖动功率和数量滑块实时出报价清单，把提案、附件与确认收进同一个专属页面。',
    creatorNotes: [
      '以前销售发报价要改好几次 Excel 再导 PDF，客户想加一个配件又得重发一轮。这个交易室把配置器与提案单合并，客户自己勾选附加项就能看到预算区间。',
      '结合企业内网或邮箱白名单访问，既有专业大厂交付感，又省去了笨重的 CRM 开发成本。',
    ],
    highlights: [
      {
        heading: '交互式设备参数与总价计算器',
        body: '支持型号选择、功率滑块、数量增减与安装/备件附加勾选，底部实时汇总总价并支持导出打印版提案。',
        caption: '图：配套现场设备巡检服务闭环',
        previewIndex: 0,
      },
      {
        heading: '清晰的客户沟通动态与签收区',
        body: '右侧保留版本记录、客户备注与状态变更，避免多轮邮件沟通信息散落。',
        caption: '图：与工程顾问官网无缝衔接',
        previewIndex: 1,
      },
    ],
    pageModules: ['设备功率配置器', '附加服务勾选清单', '实时汇总报价表格', '客户动态时间线', 'PDF 提案预览与确认'],
    audience: '装备制造、机电工程、外贸 B2B 与技术服务商',
    estimatedTime: '约 20 分钟出稿',
  },
  'corvid-m1': {
    curator: '陈景深',
    curatorInitial: '陈',
    curatorColor: '#E07A3A',
    categoryLabel: '硬件 · 相机新品发布',
    headline: 'Corvid M1 相机发布站 · 动态闪光快门',
    tagline: '暗棚光影叠加真实对焦锁定、突然的闪光灯频闪与快门帘眨眼动效。',
    creatorNotes: [
      '硬件新品页最忌讳死板地放一张静态渲染图。我们给 Corvid M1 加入了周期性对焦框锁定、镜头光晕与真实感相机闪光灯效果，悬停卡片还能立刻触发一次闪光。',
      '点击「动态演示」可直接当取景器玩：按下「咔嚓拍摄」按钮体验闪光灯爆发、快门眨眼并实时拍进右侧胶片缩略条。',
    ],
    highlights: [
      {
        heading: '真实物理感的对焦框 + 闪光灯爆发',
        body: '模拟 1/250s 闪光同步瞬时爆亮与黑帘快门眨眼，既震撼又不刺眼，支持系统减弱动态偏好。',
        caption: '图：暗棚实拍轮廓光',
        previewIndex: 0,
      },
    ],
    pageModules: ['取景器与 AF 锁定框', '点击触发闪光快门', '全画幅规格参数条', '成片胶片条预览', '预购预约入口'],
    audience: '相机/硬件厂商、摄影师个人作品站、极客产品发布会',
    estimatedTime: '约 15 分钟出稿',
  },
  'standup-comedian': {
    curator: 'Alexei',
    curatorInitial: 'A',
    curatorColor: '#F59E0B',
    categoryLabel: '个人 · 海外脱口秀',
    headline: '欧美脱口秀演员巡演与段子俱乐部',
    tagline: '复古砖墙麦克风 + 暖琥珀聚光灯扫描 + 城市余票一键预订。',
    creatorNotes: [
      '国外知名单口喜剧演员（Stand-up Comedian）的官网从来不写长篇简历，第一屏就是聚光灯下的麦克风、一句狠话和近期巡演城市抢票按钮。',
      '内置可交互的巡演日程表、模拟「现场段子切换器」以及新专场早鸟提醒订阅栏，把观众直接转化为买票粉丝。',
    ],
    pageModules: ['聚光灯剧场首屏', '城市巡演余票列表', '热门段子试看切换', '邮件早鸟订阅', '商业演出邀约入口'],
    audience: '脱口秀演员、单口喜剧俱乐部、演艺主持人与巡演博主',
    estimatedTime: '约 15 分钟出稿',
  },
  'podcast-talkshow': {
    curator: 'Elias',
    curatorInitial: 'E',
    curatorColor: '#E5A158',
    categoryLabel: '个人 · 播客脱口秀',
    headline: '海外深夜播客与主持人对谈主页',
    tagline: '影棚松烟绿与胡桃木质感，实时跳动音频声波与嘉宾档案墙。',
    creatorNotes: [
      '把你的每一期播客节目、访谈金句和嘉宾头像汇总成一张高级感十足的主持人名片，访客不用跳转多个音频平台就能先试听亮点。',
    ],
    pageModules: ['影棚主持人首屏', '动态声波播放器', '剧集快捷切换', '嘉宾头像墙', '周报订阅栏'],
    audience: '播客主播、深夜访谈主持人、独立媒体人',
    estimatedTime: '约 16 分钟出稿',
  },
  'terminal-resume': {
    curator: 'Lex',
    curatorInitial: 'L',
    curatorColor: '#34D399',
    categoryLabel: '个人 · 创意简历',
    headline: '开发者终端 CLI 交互式简历',
    tagline: '把死板 PDF 简历变成可敲命令互动的极客命令行自我介绍。',
    creatorNotes: [
      'HR 和技术面试官每天看上百份千篇一律的简历，点开一个能敲 whoami、skills、projects、contact 的清爽终端网页，印象分立刻拉满。',
    ],
    pageModules: ['窗口标题栏与 ASCII 签名', '一键点击/输入命令', '经历树状图输出', '技能栈高亮', '彩蛋 fun 指令'],
    audience: '全栈/前端工程师、开源作者、产品黑客与极客学生',
    estimatedTime: '约 12 分钟出稿',
  },
  'editorial-bio': {
    curator: 'Eliza',
    curatorInitial: 'E',
    curatorColor: '#A85537',
    categoryLabel: '个人 · 叙事简历',
    headline: 'Kinfolk 杂志感「关于我」叙事简历',
    tagline: '用四个杂志篇章讲清楚你是谁、为什么做这件事，温柔又有分量。',
    creatorNotes: [
      '适合设计师、导演、撰稿人和顾问：告别冷冰冰的表格履历，以「起源 / 理念 / 作品 / 愿景」展开故事型自我介绍。',
    ],
    pageModules: ['报刊衬线大标题', '黑白人物肖像卡', '四篇章切换阅读', '陶土红金句引文', '联系与约谈按钮'],
    audience: '创意总监、建筑师、文案策划、独立顾问与自由撰稿人',
    estimatedTime: '约 15 分钟出稿',
  },
  'zine-cv': {
    curator: 'Maya',
    curatorInitial: 'M',
    curatorColor: '#1D4ED8',
    categoryLabel: '个人 · 创意简历',
    headline: 'Risograph 印刷风拼贴创意 CV',
    tagline: '网点撞色 + 斜贴拍立得 + 一键翻转「正经履历 / 有趣的我」。',
    creatorNotes: [
      '如果你不想让简历显得太严肃，这种带丝网印刷颗粒感和印章贴纸的独立杂志风 CV 能一秒展现你的审美和性格。',
    ],
    pageModules: ['网点纸底主视觉', '双面趣味翻转卡片', '视觉技能进度条', '创意里程碑时间线', '印章徽章'],
    audience: '插画师、平面设计师、摄影师、新媒体创意人',
    estimatedTime: '约 15 分钟出稿',
  },
  'creator-presskit': {
    curator: 'Elara',
    curatorInitial: 'E',
    curatorColor: '#1D4ED8',
    categoryLabel: '个人 · 媒体资料包',
    headline: '演讲者 / 创作者 Bio、Press Kit 与 Now 页',
    tagline: '活动主办方最爱的自助简介页：50 字短简介、150 字主持词一键复制。',
    creatorNotes: [
      '经常受邀分享或合作的人，总要反复发自我介绍和头像。把长短三版 Bio、近期演讲和「此刻近况」放在同一个清晰 Bento 页面里，甩一个链接就够了。',
    ],
    pageModules: ['长短 Bio 切换与复制', '高清头像资料包卡', '近期演讲清单', '此刻近况 Now 模块', '合作邀约入口'],
    audience: '峰会讲者、独立设计师、作家、自媒体博主',
    estimatedTime: '约 14 分钟出稿',
  },
};

export function getTemplateDetail(tpl: SjTemplate): SjTemplateDetail {
  const custom = CURATED_DETAILS[tpl.id];
  // Align modal palettes 1:1 with the template's recipeThemeId palettes so paletteIdx never drifts when entering the Takeoff Pack
  const themePalettes = getThemeById(tpl.recipeThemeId).palettes;
  const paletteList: SjTemplatePalette[] =
    themePalettes.length > 0
      ? themePalettes.map((p) => ({ label: p.label, bg: p.bg, accent: p.accent }))
      : [
          {
            label: tpl.defaultColors.label,
            bg: tpl.defaultColors.bg,
            accent: tpl.defaultColors.accent,
          },
          ...DEFAULT_EXTRA_PALETTES.slice(0, 2),
        ];

  const sanitizeHighlights = (items: SjTemplateHighlight[]): SjTemplateHighlight[] =>
    items.map((hl) => {
      if (hl.previewIndex !== undefined && !tpl.secondaryImgs[hl.previewIndex]) {
        const { previewIndex: _dropIdx, caption: _dropCaption, ...rest } = hl;
        return rest;
      }
      return hl;
    });

  if (custom) {
    return {
      curator: custom.curator || 'FreeLLM 编辑部',
      curatorInitial: custom.curatorInitial || 'F',
      curatorColor: custom.curatorColor || tpl.defaultColors.accent,
      categoryLabel: custom.categoryLabel || tpl.style,
      headline: custom.headline || tpl.title,
      tagline: custom.tagline || tpl.featureLabel,
      creatorNotes: custom.creatorNotes || [],
      highlights: sanitizeHighlights(custom.highlights || []),
      pageModules: custom.pageModules || ['首屏视觉区', '核心内容卡片', '交互筛选', '底部联系'],
      audience: custom.audience || tpl.sceneLabel,
      estimatedTime: custom.estimatedTime || '约 15 分钟出稿',
      palettes: paletteList,
    };
  }

  return {
    curator: 'FreeLLM 精选',
    curatorInitial: 'F',
    curatorColor: tpl.defaultColors.accent,
    categoryLabel: tpl.sceneLabel,
    headline: tpl.title,
    tagline: `${tpl.featureLabel}，零门槛套用并可自由换色微调。`,
    creatorNotes: [
      `这套「${tpl.title}」围绕 ${tpl.sceneLabel} 设计，采用 ${tpl.style} 视觉气质，控制信息密度并放大核心图文比例，打开页面就能立刻看懂主题。`,
      `结构上已经提前预留移动端适配与留白呼吸感，无论发给客户、分享给家人还是自己长期维护，都不需要额外折腾复杂前端框架。`,
    ],
    highlights: sanitizeHighlights([
      {
        heading: '一眼看懂的结构与核心交互',
        body: `围绕「${tpl.featureLabel}」安排首屏重点与交互入口，访客在手机或电脑上都可以 3 秒完成主要浏览与操作。`,
        caption: '图：配套版式细节与信息层级参考',
        previewIndex: 0,
      },
      {
        heading: `推荐搭配 ${tpl.deploy} 安心上线`,
        body: `当前预设隐私策略为「${tpl.privacy}」。导出 5 件套起飞包后，交给 Trae、Cursor 或 DeepSeek 即可一键生成完整可运行的网页。`,
        caption: '图：视觉氛围与延展模块参考',
        previewIndex: 1,
      },
    ]),
    pageModules: ['主题首屏视觉', tpl.featureLabel.split('+')[0]?.trim() || '核心内容展厅', tpl.featureLabel.split('+')[1]?.trim() || '互动筛选栏', '隐私与部署指引', '移动端自适应布局'],
    audience: tpl.sceneLabel,
    estimatedTime: '约 15 分钟出稿',
    palettes: paletteList,
  };
}
