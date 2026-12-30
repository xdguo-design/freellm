import type { SjAisleKey, SjTemplate } from '../sjGalleryData';
import type {
  SjBeyondPaperRow,
  SjShareKit,
  SjTemplateDetail,
  WebStoryBuilderWidgetConfig,
} from './types';

interface AisleEditorialProfile {
  label: string;
  readTime: string;
  pullQuoteTemplate: (tpl: SjTemplate) => string;
  designDetails: Array<{ title: string; why: string }>;
  beyondPaper: SjBeyondPaperRow[];
  pitfalls: string[];
  paletteInspiration: string;
  typographyRhythm: string;
  mobileFriendliness: string;
  storyAngles: Array<{ id: string; label: string; lead: string }>;
  comparePair: { label: string; paper: string; web: string };
  checklist: string[];
  videoHookPrefix: string;
  hashtags: string[];
}

function pickTitle(tpl: SjTemplate): string {
  return tpl.shortTitle || tpl.title;
}

const AISLE_PROFILES: Record<Exclude<SjAisleKey, 'featured'>, AisleEditorialProfile> = {
  'student-career': {
    label: '求职与校园',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `纸质简历只有一页白纸，网页却能把「${pickTitle(tpl)}」背后的短片、数据与作品现场一起摊开给面试官看。`,
    designDetails: [
      {
        title: '把头衔换成可点开的过程证据',
        why: '面试官每天看上百份 PDF，一段 12 秒纪实画面或前后对比，比写满三行形容词更能证明你真做过。',
      },
      {
        title: '首屏 3 秒交代到岗时间与代表作',
        why: '不用翻页找电话和实习周期，手机点开链接第一屏就能判断匹配度并一键联系。',
      },
      {
        title: '零夸大、全部标注可替换示例',
        why: '诚实区分示例数据与本人成果，替换成自己的经历就能放心发给 HR 或导师。',
      },
    ],
    beyondPaper: [
      {
        dimension: '经历展示',
        paper: '只能写干巴巴的“参与过某项目”，过程全靠脑补',
        web: '直接内嵌生活短片、涨粉曲线、作品前后对比与本地视频预览',
      },
      {
        dimension: '信息更新',
        paper: '改一个数字就要重新导出 PDF、重新发一遍微信',
        web: '原链接直接更新，发过邮箱或群里的链接永远是最新版本',
      },
      {
        dimension: '传播转发',
        paper: '长 PDF 容易被微信压缩、手机上需要双指放大',
        web: '自带 3:4 社交封面海报与手机单列排版，转发朋友圈更有面子',
      },
    ],
    pitfalls: [
      '发布前务必把所有示例学校、联系方式、成绩与作品数据替换成真实信息。',
      '若附带公开链接，避免放身份证号、完整住址等敏感隐私字段。',
      '投递前用手机 390px 宽度完整滑一遍，确认按钮点按顺手、没有横向滚动条。',
    ],
    paletteInspiration: '柔和纸面搭配清晰主色强调，克制耐看，打印与投屏都显专业',
    typographyRhythm: '标题果断醒目，正文留白松弛，所有数据统一等宽对齐方便扫读',
    mobileFriendliness: '手机单列直读，核心联系与作品入口一屏可达，无需双指缩放',
    storyAngles: [
      { id: 'story', label: '讲参与过程', lead: '没有惊天动地的头衔，但每一步我都亲手参与、留有画面记录：' },
      { id: 'result', label: '讲实际改变', lead: '相比空写“性格开朗”，我更习惯把做前后的数据变化直接放上页面：' },
      { id: 'cta', label: '讲到岗节奏', lead: '目前课程与时间已协调好，点开链接就能看到我的作品实证与联系入口：' },
    ],
    comparePair: {
      label: '自我介绍开场',
      paper: '本人工作认真负责、具备良好沟通能力和新媒体运营经验。',
      web: '点开经历卡就能看 12 秒跟拍短片与账号半年涨粉曲线，下面附可复用的复盘步骤。',
    },
    checklist: [
      '已把示例姓名、学校、电话、邮箱替换为本人真实资料',
      '至少准备 1 张真实作品图或一段 10–15 秒生活/工作短片',
      '在手机微信里打开测试过加载速度和字号清晰度',
      '确认公开页面不包含身份证、家庭门牌等敏感隐私',
    ],
    videoHookPrefix: '别再只发干巴巴的 PDF 简历了，',
    hashtags: ['#大学生求职', '#网页简历', '#新媒体作品集', '#个人主页'],
  },
  'life-personal': {
    label: '生活与个人表达',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `最好的记录不是锁在相册角落，而是做成一页打开就能翻阅、有温度也能分享的「${pickTitle(tpl)}」。`,
    designDetails: [
      {
        title: '像翻阅纸刊一样有呼吸感的留白',
        why: '克制装饰与弹窗，把最珍贵的时间留给照片、文字和真正想表达的那句话。',
      },
      {
        title: '比朋友圈九宫格更能留住前因后果',
        why: '九宫格 3 天就沉底，独立网页却能串联时间线、背景音乐感与长辈大字模式。',
      },
      {
        title: '一键生成海报，适合发群也适合收藏',
        why: '想分享给家人或同好时，保存一张 3:4 封面海报就能直接发出，不用再做图。',
      },
    ],
    beyondPaper: [
      {
        dimension: '媒介表达',
        paper: '纸质相册或单张海报不能翻看互动，也很难补加新照片',
        web: '支持多幕分镜短片、大字切换、时间线展开与持续追加记录',
      },
      {
        dimension: '长辈阅读',
        paper: '聊天记录里的长文字密密麻麻，父母看久了费眼睛',
        web: '柔和暖纸底色搭配大号字与清晰行距，手机拿在手里就能舒服读完',
      },
      {
        dimension: '保存传播',
        paper: '传单会丢、微信群消息会被刷走',
        web: '一个网址长期留存，还能随时导出 3:4 / 9:16 分享海报扩散',
      },
    ],
    pitfalls: [
      '涉及家人、朋友、孩子或他人肖像时，公开发布前请先征得本人或监护人同意。',
      '如果是寻人/救助等公益页面，真实情况请第一时间先报警或联系正规机构，核实电话无误。',
      '静态网页表单不接后台服务器，建议直接留清晰可拨打的电话或微信联系说明。',
    ],
    paletteInspiration: '暖白档案纸衬托柔和自然光色温，像一本愿意反复翻看的私人画册',
    typographyRhythm: '导语金句采用衬线强调，正文保持舒展行距，让慢读成为一种享受',
    mobileFriendliness: '专为手机竖屏优化，关键按钮醒目好按，长辈也能顺畅浏览',
    storyAngles: [
      { id: 'warm', label: '温暖记录', lead: '日子过得很快，我把这段值得留下的画面收进了一页会呼吸的小站：' },
      { id: 'action', label: '邀请参与', lead: '与其在群里刷屏发长文，不如把时间和重点理成这一页清晰入口：' },
      { id: 'gift', label: '送给重要的人', lead: '这不只是一张静态海报，点开可以慢慢看细节，也能存成图片留念：' },
    ],
    comparePair: {
      label: '内容分享方式',
      paper: '微信群里连发 9 张图配 400 字小作文，很快被新消息顶掉。',
      web: '一条清爽链接把故事、分镜短片和联系方式排成杂志，随时打开随时续写。',
    },
    checklist: [
      '已核实照片、时间、地点与文字没有错漏',
      '涉及他人肖像或联络方式已获得授权',
      '联系按钮已替换为真实可用的电话或微信说明',
      '已测试生成分享海报，确认标题清晰不裁切',
    ],
    videoHookPrefix: '原来普通人的日常，也能做成杂志一样的网页：',
    hashtags: ['#记录生活', '#网页设计', '#数字纪念册', '#生活美学'],
  },
  'northeast-agri': {
    label: '东北助农',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `好粮食不怕慢慢讲清楚，「${pickTitle(tpl)}」把地头画面、批次实重和真实联系方式一次交代明白。`,
    designDetails: [
      {
        title: '实拍产地与批次，比喊口号更有信任感',
        why: '不靠“全网最低”博眼球，把产季、净重、泡发/熬煮方法讲透，回购更稳。',
      },
      {
        title: '为村里长辈与亲友拼单专门放大触控区',
        why: '拨号与询价按钮足够大、对比度足够高，老人拿手机看也不费力。',
      },
      {
        title: '诚实提示静态页面不在线扣款',
        why: '不搞假支付弹窗，写清直接电话或复制微信清单联系农户，买卖双方更安心。',
      },
    ],
    beyondPaper: [
      {
        dimension: '信任建立',
        paper: '包装盒背面只有几行小字，看不到产地环境与农忙过程',
        web: '可展示多幕产地画面、当季收割日期与真实泡发/焖煮换算',
      },
      {
        dimension: '购买决策',
        paper: '顾客总要反复微信问“买几斤够吃、怎么泡、怎么煮”',
        web: '内嵌耗米量/泡发换算与试吃询价清单，自己算明白再一键发微信',
      },
      {
        dimension: '传播扩散',
        paper: '纸质名片带回家容易忘在抽屉里',
        web: '保存助农海报发进小区群、亲友群，扫眼就能看清产地和口味',
      },
    ],
    pitfalls: [
      '严禁夸大保健或医疗功效，只如实写明产地、净重、保存方法与食用口感。',
      '所有报价与包邮门槛需按农户当季真实情况更新，明确提示静态页不产生线上扣款。',
      '电话链接替换为真实可用手机号（格式 tel:138...），并写明方便接听时段。',
    ],
    paletteInspiration: '取自黑土地、稻穗暖金与山林松青，质朴干净，有真实泥土气息',
    typographyRhythm: '数字、规格与净重清晰放大，段落短促直接，长辈扫一眼就懂',
    mobileFriendliness: '手机端严格单列，核心拨号与询价按钮高度足够大，方便户外单手点按',
    storyAngles: [
      { id: 'origin', label: '讲地头实拍', lead: '没有花哨修图，我们把今年新收的这批粮食从地头拍到了餐桌：' },
      { id: 'cook', label: '讲怎么吃透', lead: '很多人问回家怎么焖最香、干货要泡多久，这一页把比例都整理好了：' },
      { id: 'group', label: '讲拼单直发', lead: '想先尝鲜或和邻居合拼的，勾好清单直接复制发微信就行：' },
    ],
    comparePair: {
      label: '助农介绍方式',
      paper: '纯文字朋友圈喊卖“正宗东北特产，需要的私信我”。',
      web: '产季实拍短片 + 净重规格 + 一键算用量与复制微信询价单，信任感直接拉满。',
    },
    checklist: [
      '确认没有夸大医疗或养生功效的表述',
      '已填写真实产季批次、净重规格与发货周期',
      '已替换真实农户电话，并注明不线上自动扣费',
      '在 390px 手机上检查大字按钮是否好点按',
    ],
    videoHookPrefix: '帮家里好粮食做个会说话的网页，',
    hashtags: ['#助农', '#东北特产', '#产地直发', '#新媒体助农'],
  },
  'local-livelihood': {
    label: '便民民生',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `街坊要的从来不是花哨动画，而是打开「${pickTitle(tpl)}」三秒找到营业时间、价目和能打通的电话。`,
    designDetails: [
      {
        title: '核心三件事永远顶在第一屏',
        why: '几点开门、在哪一条街、什么价位，不藏在二级菜单里绕弯子。',
      },
      {
        title: '大字高对比，户外强光下也看得清',
        why: '给修车师傅、早点摊和社区街坊用，触控区域宁大勿小。',
      },
      {
        title: '诚实说明预约流程，减少白跑一趟',
        why: '标注临时休店提醒、高峰时段与直接电话联系入口，贴心又实在。',
      },
    ],
    beyondPaper: [
      {
        dimension: '信息时效',
        paper: '墙上的纸质价目表或小传单改个营业时间就要重印',
        web: '随时在网页里更新今日出摊时间、休店通知与新价目',
      },
      {
        dimension: '查找成本',
        paper: '街坊记不住店名和电话，还得去群里翻聊天记录',
        web: '存一条链接到微信收藏，一键拨号或发给邻居指路',
      },
      {
        dimension: '信任细节',
        paper: '黑白小卡片看不出手艺细节与服务范围',
        web: '配上手艺实拍画面与透明收费说明，上门或到店都放心',
      },
    ],
    pitfalls: [
      '务必写清真实服务区域、营业时间与收费标准，避免产生误解。',
      '静态展示页不直接处理线上支付，请引导电话或微信当面确认。',
      '大字与高对比按钮优先保留，方便老年街坊与户外强光查看。',
    ],
    paletteInspiration: '温和市井色系搭配高对比深墨文字，清爽可靠、不扎眼',
    typographyRhythm: '价格与时间加粗对齐，信息分组像社区便民栏一样一目了然',
    mobileFriendliness: '单列排版零横向溢出，拨号与说明按钮醒目易点',
    storyAngles: [
      { id: 'time', label: '讲准点服务', lead: '怕大家大老远白跑一趟，我把每天出摊时间和联系方式做成了这一页：' },
      { id: 'price', label: '讲明码实价', lead: '常见项目、大概费用和服务范围全写在明面上，省得来回问：' },
      { id: 'share', label: '方便发邻居', lead: '有需要的朋友可以存下这个链接，或者保存成便民海报转给家人：' },
    ],
    comparePair: {
      label: '街坊通知方式',
      paper: '打印一堆黑白小名片，塞门缝容易丢、改电话还要重印。',
      web: '手机一点就能看时间、价目和实拍手艺，更新一次全小区都看到最新信息。',
    },
    checklist: [
      '营业时间、服务范围和价格已核实无误',
      '电话链接已换成真实手机号',
      '明确写清静态页不在线扣款，以到店/电话确认为准',
      '生成一张便民海报方便贴群里或发朋友圈',
    ],
    videoHookPrefix: '街边小手艺也能做张超清楚的电子名片：',
    hashtags: ['#社区便民', '#街边小店', '#实体店引流', '#实用网页'],
  },
  business: {
    label: '商业与小店',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `宣传单只能被塞进包里，「${pickTitle(tpl)}」却能让客户还没到店，就先看懂你的招牌与诚意。`,
    designDetails: [
      {
        title: '招牌第一眼见真章，不铺陈空洞简介',
        why: '访客只有几秒耐心，把你最拿手的菜品、服务或案例放在首屏。',
      },
      {
        title: '对比与问答前置，少接十遍重复私信',
        why: '把套餐怎么搭、大概多少钱、怎么预约说透，沟通效率翻倍。',
      },
      {
        title: '天生带传播力，适合同城种草与转发',
        why: '一键生成 3:4 封面和短视频脚本，老板自己也能发小红书、视频号。',
      },
    ],
    beyondPaper: [
      {
        dimension: '门店展示',
        paper: '三折页只能印几张静态小图，菜单换季就作废',
        web: '多幕实拍分镜 + 可点击筛选菜单与最新优惠，随时更新不过时',
      },
      {
        dimension: '客户转化',
        paper: '看完宣传单还要手动加微信、打字问套餐',
        web: '直接点选需求生成微信预约话术，一步发给店主确认',
      },
      {
        dimension: '新媒体传播',
        paper: '纸媒很难被二次传播到小红书或朋友圈',
        web: '内置海报生成与 15 秒探店口播脚本，自带社交扩散势能',
      },
    ],
    pitfalls: [
      '菜单价位、门店地址和营业时间上线前需与线下保持一致。',
      '没有接入真实收银或预约后台时，务必提示以电话或微信确认为准。',
      '图片尽量使用真实门店与产品实拍，少用过度修图或夸张宣传词。',
    ],
    paletteInspiration: '沉稳商业感搭配有辨识度的主题色，干净克制不显得廉价促销',
    typographyRhythm: '看板式清晰分区，数据与价格等宽排布，扫读体验干脆利落',
    mobileFriendliness: '手机端打开即用，适合放在公众号菜单、抖音主页或微信名片里',
    storyAngles: [
      { id: 'signature', label: '讲招牌特色', lead: '开店做了这么久，最想让新朋友先看懂这几件用心做的招牌：' },
      { id: 'trust', label: '讲透明流程', lead: '不用担心隐形消费，所有套餐组合、周期和联系入口都写在页面里：' },
      { id: 'invite', label: '邀同城体验', lead: '最近路过附近的朋友，点开这一页挑好喜欢的组合发微信给我们就行：' },
    ],
    comparePair: {
      label: '商业获客方式',
      paper: '线下发一摞三折页，看完就扔，看不到转化也改不了内容。',
      web: '一条链接放遍公众号、抖音和小红书，客户点选看完直接发微信预约。',
    },
    checklist: [
      '地址、营业时间与价格表已更新为最新线下版本',
      '替换了真实门店/作品图与店主联系方式',
      '在微信里测试过分享卡片与海报文字排版',
      '静态表单已说明不直接扣款、以人工确认为准',
    ],
    videoHookPrefix: '把纸质三折页升级成会接单的小店主页：',
    hashtags: ['#实体店运营', '#同城引流', '#小店官网', '#门店营销'],
  },
  ecommerce: {
    label: '电商与新品发布',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `详情页不止于堆砌卖点，「${pickTitle(tpl)}」用节奏、互动和情绪画面把新品变成让人想转发的作品。`,
    designDetails: [
      {
        title: '像发布会一样的屏间节奏感',
        why: '先用视觉和一句好懂的主张抓住注意力，再分层展开规格与细节。',
      },
      {
        title: '把干涩参数翻译成生活场景',
        why: '用户不在乎一串冷冰冰的缩写，而在乎“拿在手里是什么体验”。',
      },
      {
        title: '内嵌社交种草资产，首发当天就能传播',
        why: '一键导出 3:4 封面海报与 15 秒开箱/发布口播脚本，省下做宣发的时间。',
      },
    ],
    beyondPaper: [
      {
        dimension: '产品体验',
        paper: '画册只能看到一个角度的死图',
        web: '支持多视角切换、动态演示、参数对比与交互试配',
      },
      {
        dimension: '卖点表达',
        paper: '满屏促销红字拉低质感，很难让人记住品牌',
        web: '杂志级排版留白与克制光影，让产品本身成为绝对主角',
      },
      {
        dimension: '首发传播',
        paper: '做完图册还要重新裁切不同平台的宣传尺寸',
        web: '页面内置小红书/朋友圈海报生成与多平台文案脚本，即做即发',
      },
    ],
    pitfalls: [
      '所有规格参数、价格区间和售后说明需以实际在售产品为准。',
      '未接真实电商结算系统前，清楚提示引导至官方渠道或联系客服购买。',
      '避免使用绝对化违禁广告词（如“全网第一”“百分百根治”等）。',
    ],
    paletteInspiration: '干净展厅底色衬托产品主色，克制高级，让每一件单品都像在美术馆亮相',
    typographyRhythm: '大标题塑造第一印象，参数区规整对齐，阅读张弛有度',
    mobileFriendliness: '触控滑动顺畅，图片比例自适应，适合投放移动端社交信息流',
    storyAngles: [
      { id: 'launch', label: '讲新品首发', lead: '打磨了很久的新品终于上线，这一页带你看清它的细节与真实质感：' },
      { id: 'diff', label: '讲不同之处', lead: '比起堆砌参数，我们更想用互动页面让你直观感受它到底好在哪里：' },
      { id: 'share', label: '讲种草分享', lead: '喜欢这种干净审美的朋友，可以直接保存封面海报分享给同好：' },
    ],
    comparePair: {
      label: '新品宣发方式',
      paper: '长条促销图拼满文字，手机滑两屏就审美疲劳直接关掉。',
      web: '互动展示 + 分镜故事 + 社交海报一站打包，看完忍不住转给朋友。',
    },
    checklist: [
      '检查参数、尺寸、材质与价格是否与实物一致',
      '删掉绝对化营销词，用具体细节代替夸张形容',
      '确认购买/咨询按钮跳转到真实有效渠道',
      '导出 3:4 海报预览在小红书信息流里的醒目度',
    ],
    videoHookPrefix: '新品发布别再做千篇一律的长图详情页了：',
    hashtags: ['#新品发布', '#品牌官网', '#电商设计', '#视觉审美'],
  },
  dashboard: {
    label: '智慧大屏与监测',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `好大屏不是炫光堆数字，而是让值班人打开「${pickTitle(tpl)}」十秒钟就能看清：哪里有风险、谁去处理、闭环了没。`,
    designDetails: [
      {
        title: '只留能指导行动的关键数字',
        why: '砍掉无关的天气与装饰指标，把异常、待闭环与责任人推到最显眼位置。',
      },
      {
        title: '异常可点、工单可流转的真实闭环',
        why: '不是贴一张会闪的死图表，而是能点开看详情、确认派单、追踪复核状态。',
      },
      {
        title: '清晰标注演示数据边界，汇报不翻车',
        why: '演示阶段醒目标注“模拟示例数据”，接入真实网关或表格后即可平滑切换。',
      },
    ],
    beyondPaper: [
      {
        dimension: '巡检记录',
        paper: '纸质台账字迹潦草，隐患拍完照散落在各微信群里难统计',
        web: '电子点位实时聚合、隐患状态一键流转、闭环率自动汇总',
      },
      {
        dimension: '风险发现',
        paper: '月底翻本子才发现某台设备连续两周没点检',
        web: '红黄绿分区看板一眼锁定逾期点位与高风险待整改项',
      },
      {
        dimension: '领导汇报',
        paper: '每次开会临时截十几张表格贴进 PPT',
        web: '一个网址直接投屏演示，还能导出汇报海报与关键结论摘要',
      },
    ],
    pitfalls: [
      '演示环境所有指标均为模拟示例数据，严禁当作真实生产安全或调度依据。',
      '正式投产前务必接入权威数据源、配置权限校验与操作留痕日志。',
      '深色大屏投屏时注意保持文字高对比度，避免过度霓虹色导致值班视疲劳。',
    ],
    paletteInspiration: '沉稳深空岩灰底色搭配红黄绿工业语义色，长时间值守也不刺眼',
    typographyRhythm: '数字严格等宽不跳动，区块边界克制利落，信息层级一目了然',
    mobileFriendliness: 'PC 端适合中控大屏投屏，手机端自动重排为值班员单手可查清单',
    storyAngles: [
      { id: 'focus', label: '讲减法聚焦', lead: '受够了堆满天气和花哨动效的演示屏？这一版只聚焦一线真正要盯的风险闭环：' },
      { id: 'loop', label: '讲处置闭环', lead: '从发现隐患、现场拍照到复核销项，每一步状态都能直接在屏上流转：' },
      { id: 'demo', label: '讲汇报效率', lead: '方案汇报不用再拼几十页 PPT，直接投屏互动演示更有说服力：' },
    ],
    comparePair: {
      label: '巡检与汇报',
      paper: '纸质签到表 + 微信群发照片，月底人工翻账汇总耗时又易漏。',
      web: '分区风险看板 + 闭环状态流转 + 实时趋势，打开一屏就知道该盯哪。',
    },
    checklist: [
      '醒目标注当前为模拟演示数据，避免误作真实监控',
      '按真实点位名称与风险等级替换分区清单',
      '确认正式接入后台时补齐登录鉴权与操作留痕',
      '在大屏和手机两端各走一遍异常确认流程',
    ],
    videoHookPrefix: '这才是实用不花哨的指挥大屏，',
    hashtags: ['#安全巡检', '#数据大屏', '#数字化管理', '#可视化看板'],
  },
  industrial: {
    label: '工业智造与硬科技',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `硬核技术不该只躺在参数手册里，「${pickTitle(tpl)}」用清晰结构和直观交互让客户一秒看懂你的工程实力。`,
    designDetails: [
      {
        title: '规格参数规整透明，采购方扫一眼就能核对',
        why: '行程、精度、材质、交付周期用表格和等宽数字清晰排列，专业感拉满。',
      },
      {
        title: '把复杂工艺拆成看得见的流程卡片',
        why: '客户不用啃 50 页 PDF 画册，顺着页面节奏就能完成初步选型与询价准备。',
      },
      {
        title: '克制稳重的工业配色，告别廉价闪灯',
        why: '用真实的车间、样件与结构质感说话，更有值得托付订单的信任感。',
      },
    ],
    beyondPaper: [
      {
        dimension: '画册成本',
        paper: '厚重的纸质产品册印费贵、寄送慢，参数改动就整批报废',
        web: '一条链接随时发给全球采购，参数变更实时同步',
      },
      {
        dimension: '询价效率',
        paper: '发来一堆截图和模糊需求，技术支持要反复电话确认',
        web: '交互式选型/估价与清单一目了然，大幅减少无效沟通',
      },
      {
        dimension: '品牌形象',
        paper: '十年前的老旧模板网页让人怀疑工厂研发能力',
        web: '现代极简工业审美，展会扫码瞬间拉开与同行的差距',
      },
    ],
    pitfalls: [
      '报价测算器与工艺参数如为示例，务必提示“仅供参考，以工程图纸与正式报价单为准”。',
      '展示真实客户案例或设备照片时，注意打码涉密图纸与敏感编号。',
      '留清楚商务对接邮箱与微信，确保询盘能及时响应。',
    ],
    paletteInspiration: '冷冽精钢灰与深邃石墨蓝搭配，传递精确、可靠与长期主义',
    typographyRhythm: '标题硬朗稳重，表格与指标严格等宽对齐，阅读效率极高',
    mobileFriendliness: '展会现场客户扫码用手机即可顺畅浏览参数与发起询价',
    storyAngles: [
      { id: 'spec', label: '讲硬核实力', lead: '把 50 页厚画册浓缩进这一页，核心参数、实拍案例与交付流程一眼看清：' },
      { id: 'quote', label: '讲沟通效率', lead: '客户来询盘不用再反复对齐基础规格，对着页面选好条件就能直接对接：' },
      { id: 'expo', label: '讲展会传播', lead: '印个二维码放展台，客户带走的不止是一张名片，而是一整座数字展厅：' },
    ],
    comparePair: {
      label: 'B2B 展示方式',
      paper: '厚重纸质画册或几十 MB 的 PDF，微信里半天打不开。',
      web: '手机秒开的互动数字展厅，参数清晰、选型直观、还能一键转发决策人。',
    },
    checklist: [
      '核实所有设备型号、精度参数与认证资质',
      '涉密图纸、客户合同与核心数据已完成脱敏处理',
      '示例报价明确标注“以正式工程报价单为准”',
      '配置真实有效的商务联系邮箱与电话',
    ],
    videoHookPrefix: '制造业工厂也能拥有杂志级数字展厅：',
    hashtags: ['#工业制造', '#工厂官网', '#B2B获客', '#硬科技'],
  },
  'family-k9': {
    label: '家庭与亲子学习',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `学习不用靠吼和刷纸卷，「${pickTitle(tpl)}」把枯燥练习变成孩子愿意点开、家长也能安心陪伴的小互动。`,
    designDetails: [
      {
        title: '温柔清晰、没有广告弹窗的干净界面',
        why: '给孩子用的页面必须纯净克制，不放花哨诱导和乱跳动画，保护专注力。',
      },
      {
        title: '即时正反馈替代冷冰冰的红叉',
        why: '点一点就能听、能看解析、能记录进步，让小小坚持更有成就感。',
      },
      {
        title: '纯本地运行，保护孩子隐私零打扰',
        why: '进度保存在当前浏览器里，不用注册账号也不用担心数据外泄。',
      },
    ],
    beyondPaper: [
      {
        dimension: '练习反馈',
        paper: '纸质练习册做完要等家长对答案、手动抄错题',
        web: '交互式自测即时提示，错题与打卡进度自动留在本地',
      },
      {
        dimension: '趣味与专注',
        paper: '白纸黑字容易走神，反复讲同一道题双方都累',
        web: '分步演示与轻量互动让抽象概念一下看得懂',
      },
      {
        dimension: '家长省心',
        paper: '资料散在十几个群文件里，下次想复习又找不到',
        web: '收藏一个网址随时打开，还能保存成长海报发家庭群鼓励孩子',
      },
    ],
    pitfalls: [
      '知识内容与答案解析发布前请家长或老师再次核对，确保准确严谨。',
      '控制孩子单次屏幕使用时间，建议每 15–20 分钟休息远眺一次。',
      '页面不收集孩子姓名、学校等真实隐私信息，纯本地保存更安全。',
    ],
    paletteInspiration: '柔和明快而不刺眼的书本纸色，呵护视力同时保持轻快陪伴感',
    typographyRhythm: '字号适中偏大，行距宽松，按钮触控友好，孩子自己就能轻松操作',
    mobileFriendliness: '平板与手机横竖屏都能稳稳使用，无弹窗、无广告干扰',
    storyAngles: [
      { id: 'calm', label: '讲无痛陪伴', lead: '把每天反复要催的小练习做成干净互动页，孩子自己点着点着就学会了：' },
      { id: 'safe', label: '讲纯净安全', lead: '没有广告、不用注册，所有打卡记录只留在自己设备里：' },
      { id: 'share', label: '讲家长互助', lead: '好用顺手的自制小工具，直接转发给同班家长群一起省心：' },
    ],
    comparePair: {
      label: '家庭学习方式',
      paper: '打印一堆散页练习纸，做完丢失、复习难找、也没法即时互动。',
      web: '清爽无广告互动网页，即开即练、本地留痕、还能给孩子存成长记录。',
    },
    checklist: [
      '已核对所有题目、读音或知识点没有错误',
      '确认页面无外部广告链接与隐私收集项',
      '提醒配合定时护眼休息，劳逸结合',
      '在平板和手机端测试过点击区域大小',
    ],
    videoHookPrefix: '给孩子做个干净无广告的互动学习页，',
    hashtags: ['#亲子教育', '#家庭学习', '#实用小工具', '#家长必备'],
  },
  medical: {
    label: '医疗与科普',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `医疗页面最可贵的不是炫技，而是把「${pickTitle(tpl)}」里的就诊指引、科普说明和边界提示写得明明白白。`,
    designDetails: [
      {
        title: '冷静安抚的视觉秩序，降低焦虑感',
        why: '看诊或查科普的人本来就容易紧张，克制清爽的蓝绿纸感能让人定下心来。',
      },
      {
        title: '步骤清晰、不夸大承诺的科普表达',
        why: '清晰写清流程、注意事项与适用边界，绝不替代正规医生面诊。',
      },
      {
        title: '长辈与家属都能顺畅阅读',
        why: '放大重要科室、时间与联系电话，手机上单手就能找到关键入口。',
      },
    ],
    beyondPaper: [
      {
        dimension: '就诊指引',
        paper: '纸质须知单折几下就丢，到了大厅还是找不到流程',
        web: '结构化分步引导，随手点开手机就能看清带什么证件、去哪个楼层',
      },
      {
        dimension: '科普传播',
        paper: '晦涩的学术长文患者看不懂也懒得转发',
        web: '图解卡片 + 重点摘要 + 清晰边界说明，更方便家庭群安心转发',
      },
      {
        dimension: '更新合规',
        paper: '门诊时间或须知微调后旧传单误导患者',
        web: '线上统一更新一处，所有人看到的都是最新须知',
      },
    ],
    pitfalls: [
      '必须醒目标注“仅作流程演示与健康科普参考，不构成任何医疗诊断或处方建议”。',
      '严禁在静态演示页面输入或收集患者真实病历、身份证或隐私健康信息。',
      '真实上线须对接正规机构合规系统并完成执业医师内容审校。',
    ],
    paletteInspiration: '沉静瓷白配温和医疗青蓝，克制专业，给访客踏实感',
    typographyRhythm: '流程节点与重要提醒层次分明，杜绝密密麻麻的文字墙',
    mobileFriendliness: '单列高对比排版，重要提示与导航在手机首屏清晰呈现',
    storyAngles: [
      { id: 'clarity', label: '讲清晰指引', lead: '把最容易让人着急跑冤枉路的流程理成几步清楚指引，一看就懂：' },
      { id: 'safe', label: '讲合规边界', lead: '所有演示均标注科普参考边界，不夸大、不误导，安心也专业：' },
      { id: 'care', label: '讲温柔体验', lead: '少一点冰冷术语，多一点好懂的说明，陪家人和患者把每一步走稳：' },
    ],
    comparePair: {
      label: '健康信息传达',
      paper: '印得密密麻麻的纸质须知单，容易折损丢失、也难以随时修订。',
      web: '清爽分步交互引导，手机随查随看，同时守住清晰合规的科普边界。',
    },
    checklist: [
      '已醒目添加“不构成医疗诊断或处方建议”声明',
      '确认演示界面不真实采集患者敏感隐私信息',
      '所有科普文案由专业人士审校核实',
      '真实门诊时间、科室电话已核对准确',
    ],
    videoHookPrefix: '好的医疗科普网页，第一件事是让人安心：',
    hashtags: ['#医疗信息化', '#健康科普', '#就诊指南', '#体验设计'],
  },
  '3d-event': {
    label: '3D 与互动活动',
    readTime: '约 2 分钟读完',
    pullQuoteTemplate: (tpl) =>
      `静态邀请函看过就忘，「${pickTitle(tpl)}」把立体视角、光影情绪和参与感放进了一个点开即玩的链接里。`,
    designDetails: [
      {
        title: '第一屏就制造“哇”的记忆点',
        why: '用可拖拽视角或沉浸式光影瞬间抓住注意力，比静态海报更容易被主动转发。',
      },
      {
        title: '兼顾惊艳视觉与手机流畅降级',
        why: '低性能设备或偏好减少动态的用户也能看到清晰稳妥的静态画面，不卡死。',
      },
      {
        title: '视觉震撼之外仍把关键时间地点说清楚',
        why: '再酷的 3D 或活动页，也不能让客人找半天时间、地址和参与方式。',
      },
    ],
    beyondPaper: [
      {
        dimension: '空间体验',
        paper: '纸质请柬或海报只能固定在一个角度看平面图',
        web: '可旋转视角、切换材质光影、实时互动拆解细节',
      },
      {
        dimension: '社交裂变',
        paper: '发张普通图到群里，大家点个赞就划过去了',
        web: '炫酷互动链接自带话题度，朋友忍不住截图发圈“这是怎么做的”',
      },
      {
        dimension: '信息更新',
        paper: '活动时间场地若微调，印好的邀请函全得重做',
        web: '链接不变、后台内容更新一次即可即时生效',
      },
    ],
    pitfalls: [
      '3D 模型与大资源需注意加载体积，建议在手机流量环境下实测首屏打开速度。',
      '务必同时提供清晰文字版的时间、地点与活动规则，照顾不方便交互的访客。',
      '留意 `prefers-reduced-motion` 系统设置，避免眩晕用户不适。',
    ],
    paletteInspiration: '光影剧场感底色突出立体主体，让色彩和材质成为视觉焦点',
    typographyRhythm: '极简标题搭配留白舞台，不让多余文字打扰沉浸观赏',
    mobileFriendliness: '触控滑动与缩放自然跟手，并在小屏自动调整文字安全边距',
    storyAngles: [
      { id: 'wow', label: '讲视觉亮点', lead: '还在发普通平面邀请函？试试这个点开就能转视角玩的互动网页：' },
      { id: 'flow', label: '讲参与体验', lead: '把活动亮点、时间和惊喜细节融进同一个链接，朋友圈转发自带话题感：' },
      { id: 'poster', label: '讲传播出片', lead: '一键保存活动封面海报发小红书和朋友圈，质感直接拉满：' },
    ],
    comparePair: {
      label: '活动与展示',
      paper: '死板的平面海报，信息全挤在一起，看过就滑走。',
      web: '可交互立体舞台 + 沉浸式氛围 + 社交分享海报，让人记住也愿意转发。',
    },
    checklist: [
      '在手机 4G/5G 网络下实测过首屏打开速度',
      '时间、地点、参与方式已放在明显可复制位置',
      '确认无闪烁过强动效，支持减少动态效果设置',
      '导出 3:4 活动海报确认主标题清晰突出',
    ],
    videoHookPrefix: '谁说普通活动只能发张静态海报？',
    hashtags: ['#互动网页', '#3D展示', '#活动策划', '#创意前端'],
  },
};

function hashIndex(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function buildShareKit(
  tpl: SjTemplate,
  detail: SjTemplateDetail,
  profile: AisleEditorialProfile
): SjShareKit {
  const shortName = pickTitle(tpl);
  const hook = `${profile.videoHookPrefix}把「${shortName}」做成了能点、能算、能转发的互动网页`;
  const bullets = [
    detail.designDetails?.[0]?.title || tpl.featureLabel,
    detail.beyondPaper?.[0]?.web || '比静态纸媒更立体，手机点开直接交互',
    `自带 ${detail.palettes.length} 套配色与 3:4 传播海报，改完就能上线`,
  ];
  const hashtags = [...new Set([...profile.hashtags, ...tpl.tags.slice(0, 2).map((t) => `#${t}`)])].slice(0, 5);

  const xiaohongshu = [
    hook,
    '',
    `以前做「${shortName}」，大多数人还停留在纸质传单或干巴巴的 PDF。`,
    `这次换成网页思路后，真正做出了纸媒做不到的 3 个亮点：`,
    `1. ${bullets[0]}`,
    `2. ${bullets[1]}`,
    `3. ${bullets[2]}`,
    '',
    `“${detail.pullQuote || detail.tagline}”`,
    '',
    hashtags.join(' '),
  ].join('\n');

  const moments = `刚把「${shortName}」做成了会互动的网页版——${detail.tagline}。比发一堆图片和长文字清爽多了，需要同类参考的朋友可以拿去改成自己的。`;

  const videoScript = [
    {
      time: '0–3s',
      beat: '抓人开场',
      line: `${profile.videoHookPrefix}看这页「${shortName}」点开长什么样。`,
    },
    {
      time: '4–10s',
      beat: '演示亮点',
      line: `以前纸媒只能放静态文字，现在${bullets[1]}，还能边看边换配色试效果。`,
    },
    {
      time: '11–15s',
      beat: '互动收尾',
      line: `需要同款结构和提示词的，评论区打个「想要」或者直接存下这张海报慢慢看。`,
    },
  ];

  return { hook, xiaohongshu, moments, videoScript, hashtags };
}

function buildFallbackWidget(
  tpl: SjTemplate,
  profile: AisleEditorialProfile
): WebStoryBuilderWidgetConfig {
  return {
    kind: 'web-story-builder',
    title: '一屏开场白 & 纸媒对比实验室',
    subtitle: '选一个讲故事的角度，一键拼出适合发给客户、HR 或朋友圈的开场白；清单进度自动保存在浏览器本地。',
    angles: profile.storyAngles.map((a) => ({
      id: a.id,
      label: a.label,
      lead: `${a.lead}「${pickTitle(tpl)}」——${tpl.featureLabel}。`,
    })),
    comparePair: profile.comparePair,
    checklist: profile.checklist,
  };
}

export function enrichTemplateDetail(tpl: SjTemplate, base: SjTemplateDetail): SjTemplateDetail {
  const profile = AISLE_PROFILES[tpl.aisle] || AISLE_PROFILES['life-personal'];
  const issueNum = base.issueNo || `VOL. ${String((hashIndex(tpl.id) % 88) + 11).padStart(2, '0')}`;

  const merged: SjTemplateDetail = {
    ...base,
    issueNo: issueNum,
    readTime: base.readTime || profile.readTime,
    pullQuote: base.pullQuote || profile.pullQuoteTemplate(tpl),
    designDetails: base.designDetails?.length ? base.designDetails : profile.designDetails,
    beyondPaper: base.beyondPaper?.length ? base.beyondPaper : profile.beyondPaper,
    pitfalls: base.pitfalls?.length ? base.pitfalls : profile.pitfalls,
    designDna: base.designDna || {
      paletteInspiration: profile.paletteInspiration,
      typographyRhythm: profile.typographyRhythm,
      mobileFriendliness: profile.mobileFriendliness,
    },
    interactiveWidget: base.interactiveWidget || buildFallbackWidget(tpl, profile),
  };

  return {
    ...merged,
    shareKit: base.shareKit || buildShareKit(tpl, merged, profile),
  };
}
