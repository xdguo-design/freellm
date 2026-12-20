import type { SjTemplateDetail } from './types';

export const DETAILS_CREATIVE_AND_EVENTS: Record<string, Partial<SjTemplateDetail>> = {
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
    estimatedTime: '按实际资料与模块数而定',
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
    estimatedTime: '按实际资料与模块数而定',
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
    estimatedTime: '按实际资料与模块数而定',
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
    estimatedTime: '按实际资料与模块数而定',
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
    highlights: [
      {
        heading: '城市巡演日程与余票状态联动',
        body: '按城市、剧场与日期紧凑列出 upcoming 场次，区分「余票充足 / 即将售罄 / 候补名单」三种状态，点击即可跳转购票或锁座。',
      },
      {
        heading: '现场段子切换器与早鸟邮件订阅',
        body: '访客不用跳转视频网站就能先试看几句经典 one-liner 梗，看完顺手订阅下轮巡演的早鸟开票通知。',
      },
    ],
    pageModules: ['聚光灯剧场首屏', '城市巡演余票列表', '热门段子试看切换', '邮件早鸟订阅', '商业演出邀约入口'],
    audience: '脱口秀演员、单口喜剧俱乐部、演艺主持人与巡演博主',
    estimatedTime: '按实际资料与模块数而定',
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
      '支持在左侧舞台切换不同剧集查看简介与关键时间戳，配合胡桃木影棚暖调，把深夜对谈的沉浸氛围直接带进浏览器。',
    ],
    highlights: [
      {
        heading: '动态声波试听条与剧集快切',
        body: '点击剧集卡片即可更新当前播放标题、时长与跳动声波，方便新听众快速挑选最感兴趣的一期入坑。',
      },
      {
        heading: '嘉宾档案墙与跨平台订阅入口',
        body: '将往期访谈嘉宾、机构头衔与金句摘录排成干净的档案卡，底部一键引导至 Spotify、Apple Podcasts 或周报订阅。',
      },
    ],
    pageModules: ['影棚主持人首屏', '动态声波播放器', '剧集快捷切换', '嘉宾头像墙', '周报订阅栏'],
    audience: '播客主播、深夜访谈主持人、独立媒体人',
    estimatedTime: '按实际资料与模块数而定',
  },
  'indie-seo-blog': {
    curator: '陆行',
    curatorInitial: '陆',
    curatorColor: '#1F4D3D',
    categoryLabel: '个人 · SEO 博客',
    headline: '独立创作者 SEO 博客与邮件订阅站',
    tagline: '纯白纸感衬线排版 + 顶部阅读进度条 + 右侧固定邮件订阅与分类筛选。',
    creatorNotes: [
      '如果想做长线搜索流量和沉淀铁杆读者，把文章放进自己掌控的独立博客远比纯靠算法分发稳妥。这套模板围绕舒适长文阅读与订阅转化设计。',
      '左侧为带摘要和封面图的文章流，支持按话题标签即时筛选；右侧固定邮件订阅卡与社交图标，让好文章持续带来新订阅。',
    ],
    highlights: [
      {
        heading: '克制舒适的纸感排版与进度细线',
        body: '衬线标题搭配宽松行距与顶部墨绿阅读进度条，读者在桌面和手机端读 3000 字长文也不觉得累。',
      },
      {
        heading: '分类筛选 + 常驻邮件订阅栏',
        body: '读者读完任意一篇都能在右侧顺手留下邮箱订阅周刊，结构天然友好于搜索引擎抓取与内链组织。',
      },
    ],
    pageModules: ['顶部阅读进度细线', '话题分类筛选栏', '图文文章列表流', '右侧邮件订阅卡片', '社交矩阵与关于页'],
    audience: '技术博主、写作者、评测站与长线 SEO 变现个人站',
    estimatedTime: '按实际资料与模块数而定',
  },
  'pixel-pomodoro-island': {
    curator: '木瓜',
    curatorInitial: '木',
    curatorColor: '#4F46E5',
    categoryLabel: '工具 · 像素番茄钟',
    headline: '复古像素番茄钟与学习小岛',
    tagline: '暮色蓝天里漂浮的亮灯像素书屋，配 25:00 计时器与每日专注连胜打卡格。',
    creatorNotes: [
      '考研自习和居家办公时，白底黑字的倒计时网页实在太枯燥。这座漂浮在暮色天空里的 16-bit 像素书屋，每次打开都像走进自己的安静角落。',
      '底部保留清晰好点的 25:00 开始、暂停、重置按钮和每日专注连胜方块，所有记录保存在本地，放进 GitHub Pages 随时摸出手机就能用。',
    ],
    highlights: [
      {
        heading: '治愈系 16-bit 悬浮像素书屋',
        body: '暖黄窗灯与暮色蓝天营造安静专注氛围，工作/休息模式切换时视觉状态清晰柔和不刺眼。',
      },
      {
        heading: '零干扰 25 分钟计时与连胜方块',
        body: '每完成一个番茄钟自动点亮今日专注方块，无需注册登录即可直观看到这一周的坚持节奏。',
      },
    ],
    pageModules: ['悬浮像素书屋主舞台', '25:00 像素倒计时器', '开始/暂停/重置控制', '专注/休息模式切换', '每日连胜打卡方块'],
    audience: '考研、自习与居家办公的治愈系专注计时器用户',
    estimatedTime: '按实际资料与模块数而定',
  },
};
