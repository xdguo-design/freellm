import type { SjTemplateDetail } from './types';

export const DETAILS_PERSONAL_RESUMES: Record<string, Partial<SjTemplateDetail>> = {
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
        body: '每天睡前随手点一下在读书籍的页数滑块，看着年度进度环从 18/24 慢慢合拢，非常有成就感。',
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
    estimatedTime: '按实际资料与模块数而定',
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
      '左侧是带头像的简短名片和社交入口，右侧用 Bento 格子收纳代表作品、最新文章、常驻城市和近期状态，打开就能清晰看到你的核心信息。',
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
    estimatedTime: '按实际资料与模块数而定',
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
        heading: '左经历、右能力，HR 一眼抓重点',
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
    estimatedTime: '按实际资料与模块数而定',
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
      '同时保留快捷命令按钮，不熟悉命令行的人点一下也能顺畅浏览全部履历与联系方式，兼顾趣味性和可读性。',
    ],
    highlights: [
      {
        heading: '真实命令行交互 + 一键快捷指令',
        body: '输入或点击 help / experience / projects 即可按等宽终端排版输出工作经历树、技术栈与开源项目链接。',
      },
      {
        heading: '极简 ASCII 签名与彩蛋指令',
        body: '顶部带经典窗口三色圆点与 ASCII 抬头，内置 fun 彩蛋指令和一键复制邮箱，特别适合工程师投递创意或初创团队。',
      },
    ],
    pageModules: ['窗口标题栏与 ASCII 签名', '一键点击/输入命令', '经历树状图输出', '技能栈高亮', '彩蛋 fun 指令'],
    audience: '全栈/前端工程师、开源作者、产品黑客与极客学生',
    estimatedTime: '按实际资料与模块数而定',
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
      '大号衬线刊头配合克制的黑白肖像与陶土红金句引文，让读完这一页的人更容易记住你的气质与方法论。',
    ],
    highlights: [
      {
        heading: '四篇章沉浸式叙事切换',
        body: '把职业经历拆成四个有起承转合的短章节，点击即可平滑切换正文与代表作注释，比一长条年表更耐读。',
      },
      {
        heading: '杂志级刊头排版与陶土红引文',
        body: '严格控制行宽、段距与留白比例，黑白人物肖像与暖纸底色互相衬托，手机端阅读也保持舒适呼吸感。',
      },
    ],
    pageModules: ['报刊衬线大标题', '黑白人物肖像卡', '四篇章切换阅读', '陶土红金句引文', '联系与约谈按钮'],
    audience: '创意总监、建筑师、文案策划、独立顾问与自由撰稿人',
    estimatedTime: '按实际资料与模块数而定',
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
      '正面是清晰的经历时间线与设计技能进度条，翻面则展示你的灵感书单、工作习惯和小趣味，非常契合创意行业投递。',
    ],
    highlights: [
      {
        heading: '双面翻转「正经履历 / 有趣的我」',
        body: '面试官点一下翻转按钮，就能从专业项目履历切到创作者私房爱好与创作怪癖，快速拉近沟通距离。',
      },
      {
        heading: '孔版印刷网点与印章贴纸细节',
        body: '用克莱因蓝、荧光粉和暖纸底模拟 Risograph 叠印质感，搭配斜贴卡片和几何徽章，辨识度远超常规模板。',
      },
    ],
    pageModules: ['网点纸底主视觉', '双面趣味翻转卡片', '视觉技能进度条', '创意里程碑时间线', '印章徽章'],
    audience: '插画师、平面设计师、摄影师、新媒体创意人',
    estimatedTime: '按实际资料与模块数而定',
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
      '主办方和媒体编辑无需再发邮件反复确认头衔写法，直接点「复制」就能拿到干净规范的简介文案与高清头像包。',
    ],
    highlights: [
      {
        heading: '50 / 150 / 300 字三版 Bio 一键复制',
        body: '预设短简介、主持人开场词与完整专访履历三档标签，切换即显示对应字数并提供一键复制按钮。',
      },
      {
        heading: '高清头像资料包与 Now 近况格',
        body: '集中提供横竖版媒体肖像、近期演讲题目清单以及「最近在做什么」的 Now 动态卡，让主页始终保持新鲜感。',
      },
    ],
    pageModules: ['长短 Bio 切换与复制', '高清头像资料包卡', '近期演讲清单', '此刻近况 Now 模块', '合作邀约入口'],
    audience: '峰会讲者、独立设计师、作家、自媒体博主',
    estimatedTime: '按实际资料与模块数而定',
  },
  'creator-link-bio': {
    curator: '林一',
    curatorInitial: '一',
    curatorColor: '#1F2937',
    categoryLabel: '个人 · 链接聚合名片',
    headline: '创作者 Link-in-bio 链接聚合名片站',
    tagline: '瑞士极简灰白细网格，一页收齐作品集、视频号、专栏、播客与微信二维码。',
    creatorNotes: [
      '在小红书、公众号、GitHub 或 YouTube 简介里只能放一个链接？这个清爽克制的 Link-in-bio 名片站让你把所有阵地整齐排在一屏里。',
      '居中头像配轻盈呼吸光环与一句话简介，下方用卡片区分主推作品、社媒账号与付费专栏，点击还能弹出微信扫码名片。',
    ],
    highlights: [
      {
        heading: '高对比卡片层级，主推入口一眼看见',
        body: '通过网格细线与轻阴影区分「本周置顶」和日常社交入口，避免所有按钮长得一模一样导致点击分散。',
      },
      {
        heading: '内置微信扫码弹窗与零成本托管',
        body: '无需订阅国外付费 Bio 工具，纯静态放进 Cloudflare Pages 即可绑自己域名，国内国外打开都飞快。',
      },
    ],
    pageModules: ['头像呼吸光环与简介', '置顶作品集重点卡', '社媒/视频/播客链接', '微信二维码弹窗', '一键复制联络方式'],
    audience: '自媒体创作者、设计师、自由职业者与独立开发者',
    estimatedTime: '按实际资料与模块数而定',
  },
  'swiss-arch-portfolio': {
    curator: '沈一',
    curatorInitial: '沈',
    curatorColor: '#111827',
    categoryLabel: '个人 · 建筑作品集',
    headline: '干净利落的瑞士极简作品集主页',
    tagline: '纯白画布加细线网格，左侧固定极简大标题与导航，右侧 3 列黑白摄影作品。',
    creatorNotes: [
      '建筑师、摄影师和平面设计师的作品集最忌讳模板本身抢了作品风头。这套瑞士极简网格把装饰减到零，只留下精准的细线比例和黑白光影。',
      '左侧固定姓名、作品分类与联系入口，右侧 3 列作品点击即可放大浏览项目地点、面积、竣工年份与完整图文说明。',
    ],
    highlights: [
      {
        heading: '严丝合缝的细线网格与留白',
        body: '以经典瑞士国际主义排版托起高对比建筑摄影，不论横图还是竖图都能自然对齐、耐看不过时。',
      },
      {
        heading: '点击放大浏览完整项目详情',
        body: '每个作品卡片支持展开高清大图与设计理念备注，无干扰沉浸浏览，发给甲方或评委极显专业。',
      },
    ],
    pageModules: ['左侧固定大标题导航', '细线网格画布', '3 列黑白摄影作品墙', '项目详情放大视图', '个人简介与联系页'],
    audience: '建筑师、摄影师与独立设计师的作品集官网',
    estimatedTime: '按实际资料与模块数而定',
  },
  'ws-business-ai-desk': {
    curator: '顾明',
    curatorInitial: '顾',
    curatorColor: '#D9B36C',
    categoryLabel: '个人 · 商务 AI 工作站',
    headline: '深色商务 AI 简报、日程与决策个人工作站',
    tagline: '打开第一眼就能用：把会议纪要、季度营收、重点日程和 AI 秘书收进同一张深炭鎏金工作台。',
    creatorNotes: [
      '遵循「资料收纳大于生成」的实战思路，左侧固定「今日简报 / 合同审核 / 客户推进 / 会议纪要 / 资料库」，顶栏随时搜客户或向 AI 提问。',
      '首屏直接摆出最常用的四块业务面板：带待确认标记的会议纪要摘要、季度营收进度条、今日三场关键日程，以及右下角可一键起草周报的 AI 秘书输入框。',
    ],
    highlights: [
      {
        heading: '「搜索 → 简报 → 行动」一屏闭环',
        body: '不用在微信、邮件和表格之间反复横跳，重点客户进度、合同待办与会议结论集中呈现，打开浏览器就知道今天先推哪件事。',
      },
      {
        heading: '克制稳重的深炭鎏金视觉',
        body: '抛弃杂乱刺眼的传统 OA 蓝白表单，采用深炭底色与低饱和香槟金强调核心数字与待确认状态，投屏给客户看也足够得体。',
      },
    ],
    pageModules: ['五项商务侧栏导航', '全局搜索客户/合同栏', '会议纪要摘要卡', '季度营收进度条图', '今日日程与 AI 秘书'],
    audience: '企业高管、商务拓展、独立顾问、律师与销售负责人',
    estimatedTime: '按实际接入的数据源而定',
  },
  'ws-office-daily-hub': {
    curator: '林岚',
    curatorInitial: '林',
    curatorColor: '#2563EB',
    categoryLabel: '个人 · 日常办公工作台',
    headline: '清爽日常办公待办、番茄钟与 AI 写作工作台',
    tagline: '一屏看清今天 5 项待办、25 分钟番茄专注与本周日程色块，轻盈实用无负担。',
    creatorNotes: [
      '日常办公最怕打开页面先看半天说明。这套工作台用直观的左侧菜单直达「今日待办 / 日历日程 / AI 写作 / 表格助手 / 邮件模板」。',
      '顶部放了三个最高频的顺手工具——一键开计时番茄钟、AI 写周报邮件、Excel 公式助手；下方左列勾选任务、右列拖排周一到周五的彩色日程块。',
    ],
    highlights: [
      {
        heading: '高频轻工具抬头即点',
        body: '把写周报、查公式和专注计时放在第一排卡片，省去来回切换标签页的时间，新手第一眼就知道每个按钮是干什么的。',
      },
      {
        heading: '清爽亮色，久看护眼',
        body: '浅灰白底色配晴空蓝和薄荷绿状态块，会议与方案评审一眼区分，非常适合放在浏览器新标签页里全天打开。',
      },
    ],
    pageModules: ['左侧办公功能导航', '番茄专注 25:00 计时卡', 'AI 周报与 Excel 助手', '勾选式今日待办清单', '周一至周五彩色日程表'],
    audience: '日常办公白领、产品经理、运营人员与大学生',
    estimatedTime: '按个人工具清单与数据源而定',
  },
  'ws-teacher-ai-bench': {
    curator: '周宁',
    curatorInitial: '周',
    curatorColor: '#2F6F5E',
    categoryLabel: '个人 · 教师 AI 工作站',
    headline: '教师 AI 四步备课、教案生成与随堂测验工作台',
    tagline: '把一线老师的备课流程做成直观界面：1. 导入教材 → 2. 生成教案 → 3. 随堂测验 → 4. 课后作业。',
    creatorNotes: [
      '老师打开工作台就能看到清晰完整的备课路径，无需每次反复调试提示词。左边按「我的课程 / 一键教案 / PPT大纲 / 课堂测验 / 错题统计」切换，每一步产出一目了然。',
      '以「八年级物理 · 光的折射」为例，主区直接给出教学目标、重难点和 45 分钟课堂时间轴，右侧同步生成 3 道随堂选择题和班级掌握对比图，并留好「一键导出PPT / 生成Word教案」按钮。',
    ],
    highlights: [
      {
        heading: '教材驱动的四步可视化流程',
        body: '顶部步骤条清晰标记当前所处环节，从教材笔记一路顺滑流转到教案、学案与测验题，教研组内部也能统一模板复用。',
      },
      {
        heading: '温润护眼的米白青绿配色',
        body: '告别冰冷死板的教务系统，暖米白底色搭配鼠尾草绿与陶土橙图标，备一晚上的课视觉也依然轻松舒适。',
      },
    ],
    pageModules: ['顶部四步备课流程条', '课程与教案侧栏', '结构化教案与时间轴', '随堂小测选择题库', '掌握柱图与 PPT/Word 导出'],
    audience: '中小学教师、高校讲师、教研组长与培训讲师',
    estimatedTime: '按实际课程与教材资料而定',
  },
  'ws-dev-cyber-cockpit': {
    curator: 'Kiro',
    curatorInitial: 'K',
    curatorColor: '#10B981',
    categoryLabel: '个人 · 开发者 AI 工作站',
    headline: '暗黑开发者 AI 编程、Diff 审阅与终端工作台',
    tagline: '贴合工程师真实直觉的浏览器工作台：文件树、⌘K 搜索、红绿代码 Diff、构建终端与 Git 热力图一应俱全。',
    creatorNotes: [
      '开发者一眼就能认出这是自己的主战场——左侧 `src/ components/ api/` 文件树，顶部居中 `⌘K` 命令条配 `Build Passing` 绿灯，不再堆砌华而不实的科幻星云。',
      '中间主视窗直观呈现 TypeScript 红绿 Diff 对比与底部终端构建耗时（`✓ Build passed in 1.8s`），右侧收纳 AI Agent 变更摘要和翡翠绿 Git 提交记录热力图。',
    ],
    highlights: [
      {
        heading: '真工具感，零概念图炫技',
        body: '严格参考 VS Code 与 GitHub Dark 的空间布局和 1px 细边框，既适合做个人开发主页展示，也能直接接后端跑成真实工作台。',
      },
      {
        heading: '代码改动与提交活跃度同屏可见',
        body: 'Agent 摘要卡把本次变更行数浓缩在一角，配合下方经典绿格提交热力图，项目健康度一目了然。',
      },
    ],
    pageModules: ['项目文件目录树', '顶部 ⌘K 命令与构建状态', '红绿行 Diff 代码编辑器', '底部终端输出条', 'AI Agent 摘要与 Git 热力图'],
    audience: '独立开发者、全栈工程师、前端开发与开源作者',
    estimatedTime: '按实际接口接入量而定',
  },
  'ws-creator-brutalist-os': {
    curator: '阿野',
    curatorInitial: '野',
    curatorColor: '#2563EB',
    categoryLabel: '个人 · 创作者野性工作台',
    headline: '新野兽派自媒体创作者选题看板与发布日历',
    tagline: '一眼看懂的自媒体指挥板：顶部三平台粉丝数据、中间三列选题看板、底部 7 天发布排期。',
    creatorNotes: [
      '用最直白的中文导航（选题库 / 脚本草稿 / 素材箱 / 数据复盘 / 发布日历）取代花哨的装饰摆拍，保留醒目的 2px 纯黑粗框、硬阴影和电光黄/朱砂橙/钴蓝撞色，辨识度直接拉满。',
      '顶部一眼看清小红书、B站、公众号粉丝量与周涨幅，中间像便利贴一样把选题从「灵感池」拖进「撰写中」再到「已发布」，底部 7 天日历用彩点标清每天发哪个平台。',
    ],
    highlights: [
      {
        heading: '高饱和撞色看板，重点状态秒识别',
        body: '不同题材与平台用黄、红、蓝、绿纯色卡片直观区分，打开网页不用读说明就知道本周还有几篇稿子没写完。',
      },
      {
        heading: '既个性鲜明，又能真正管内容',
        body: '兼顾新野兽派的波普趣味与自媒体高频刚需，把数据看板、选题排期和脚本入口稳稳收在一屏内。',
      },
    ],
    pageModules: ['六项创作者顶部导航', '多平台粉丝与涨幅卡', '三列彩色选题看板', '7 天多平台发布日历', '黑框硬阴影风格主题'],
    audience: '自媒体博主、小红书/B站/公众号创作者与个人 IP',
    estimatedTime: '按个人内容与项目数而定',
  },
  'hp-graffiti-resume': {
    curator: 'Varus',
    curatorInitial: 'V',
    curatorColor: '#FF0080',
    categoryLabel: '个人 · 涂鸦街头主页/简历',
    headline: '先锋画廊级涂鸦透明胶片个人主页与简历',
    tagline: '像 Awwwards 年度实验站点一样出场：清水混凝土瑞士网格 × 悬浮喷漆透明胶片层。',
    creatorNotes: [
      '好的「野性涂鸦」绝不是乱贴贴纸和脏乱背景，而是先用极严谨的瑞士细线网格和博物馆级黑白肖像建立秩序，再用极大胆的洋红、荧光青柠与钴蓝透明喷漆胶片去「打破秩序」。',
      '参考 Awwwards 获奖创意总监主页，四角巨幅无衬线排版、索引编号（INDEX NO. 042）和极简印章让整个页面兼具街头反叛感与画廊级审美。',
    ],
    highlights: [
      {
        heading: '秩序与反叛的极致张力',
        body: '底层是冷静精确的混凝土网格与黑白人像，表层浮起带真实阴影的荧光喷漆醋酸胶片，层次高级不杂乱。',
      },
      {
        heading: '极强个人品牌记忆点',
        body: '适合创意总监、导演、建筑/服装设计师或独立艺术从业者，访客打开 1 秒就会记住你的气场。',
      },
    ],
    pageModules: ['瑞士索引细线网格', '高对比黑白肖像主视觉', '悬浮透明喷漆胶片层', '巨幅无衬线实验排版', '极简印章与联系入口'],
    audience: '创意总监、潮牌/视觉设计师、摄影师、导演与独立艺术家',
    estimatedTime: '按个人肖像与作品资料而定',
  },
};
