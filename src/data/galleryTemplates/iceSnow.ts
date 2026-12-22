import type { SjTemplate } from './types';
import imgHarbinPalace from '../../assets/images/tpl_ice_harbin_palace.webp';
import imgXuexiangHomestay from '../../assets/images/tpl_ice_xuexiang_homestay.webp';

export const TPL_ICE_SNOW: SjTemplate[] = [
  {
    id: 'ice-harbin-palace',
    recipeThemeId: 'ip-swiss-advisor',
    shortTitle: '哈尔滨冰雕盛会',
    title: '哈尔滨大型冰雕城堡 · 冰雪夜游导览志',
    cat: 'northeast-agri',
    aisle: 'northeast-agri',
    featured: true,
    style: '冰蓝杂志',
    img: imgHarbinPalace,
    secondaryImgs: [],
    tags: ['冰雪文旅', '哈尔滨冰雕', '动态舞台'],
    featuredBadge: '编辑精选',
    publishedAt: '2026-12-22',
    privacy: '访客姓名与联系电话仅用于景区客服回电确认购票时段与团队接待，不作他用',
    deploy: 'Cloudflare 免费',
    effectsCount: 4,
    sceneLabel: '哈尔滨及东北冰雪大世界周边景区、城市冰雕艺术展、冬季夜间光影盛会与研学团接待方',
    featureLabel: '双人滑冰动态舞台 + 冰蓝夜宫呼吸光影 + 亮灯票档指南 + 一键拨号',
    prompt:
      '做一个极具视觉震撼与高端画册质感的「哈尔滨大型冰雕城堡 · 冰雪夜游导览志」单页网页，并自带可交互的实时画布动态舞台。视觉定位高端冰雪文旅官网：深邃极夜蓝底（#0B1628）配冰晶透光青蓝（#62B8F0）、冰雕内透暖琥珀（#E2A856）与霜白文字（#F1F5F9），大片留白与克制细线分隔，标题采用优雅中文衬线体、正文采用清晰高对比无衬线体（默认 16px 起），所有按钮触控高度不小于 44px。手机 390px 宽度下严格单列排版、零横向溢出。页面核心包含：1) 首屏动态舞台画布：以冰雕城堡与拱形回廊夜景实拍图为底景，叠加错峰呼吸的冰蓝与暖琥珀灯光晕染、水平缓缓漂移的冰面薄雾、双层速度差飘雪，并在前景冰面广场绘制两名优雅滑冰的人物剪影沿流畅曲线来回滑行（带垂直淡出冰面倒影、脚下渐隐的冰刀划痕轨迹、以及转弯时飞溅出的冰蓝与暖金细碎冰屑尾迹）；舞台下方提供「暂停动效」「切换大雪光影」按钮；2) 冰城夜游看点手记：分三卡介绍主塔城堡光影秀、冰面雾凇倒影广场、冰滑梯与室内暖歇驿站，标明开园季年份与每日亮灯时刻占位，绝不虚构实时客流；3) 门票档位与入园须知清单（成人票、学生/优待票、夜间专场、免票说明），票价以「¥[填票价]」留白；4) 零下二十度保暖与防滑穿搭指南（加厚防风羽绒、触屏手套、暖贴贴法与手机低温护电）；5) 醒目的一键拨打景区咨询电话按钮（必须使用 href="tel:13800000000"）；6) 底部团队预约与游览留言条，诚实提示「本页为纯展示静态页，未接后台票务系统，点击提交不会真实出票或扣费，购票与团队接待请优先拨打电话或前往官方窗口核实」，并标注电话仅用于接待沟通。',
    recommendedSkills: ['focus-blur-text-reveal', 'sticky-card-stack'],
    defaultColors: { bg: '#0B1628', surface: '#12223B', accent: '#62B8F0', label: '冰蓝夜宫' },
  },
  {
    id: 'ice-xuexiang-homestay',
    recipeThemeId: 'cnt-warm-magazine',
    shortTitle: '雪乡蘑菇木屋民宿',
    title: '雪乡奶油雪蘑菇木屋 · 暖灯火炕民宿志',
    cat: 'northeast-agri',
    aisle: 'northeast-agri',
    featured: true,
    style: '蓝调暖灯',
    img: imgXuexiangHomestay,
    secondaryImgs: [],
    tags: ['冰雪文旅', '雪乡民宿', '泼水成冰'],
    featuredBadge: '编辑精选',
    publishedAt: '2026-12-22',
    privacy: '姓名与电话仅用于房东回电确认入住日期、房型与接站安排，不作他用',
    deploy: 'Cloudflare 免费',
    effectsCount: 4,
    sceneLabel: '雪乡、雪谷、二浪河与长白山林场木屋民宿、家庭火炕农家院及冬季亲子康养客栈',
    featureLabel: '泼水成冰动态舞台 + 炊烟灯笼呼吸 + 适老大字房型价目 + 一键拨号',
    prompt:
      '做一个既有蓝调雪景高级感、又兼具长辈友好清晰度的「雪乡奶油雪蘑菇木屋 · 暖灯火炕民宿志」单页网页，并自带可交互的「泼水成冰」实时动态舞台。视觉定位高端雪乡精品木屋民宿：采用清冽霜雪浅底（#F4F6FA）配深松烟蓝文字（#1E2B3A）与灯笼朱砂暖红强调色（#C8442E），留白充裕、气质温润克制。全面兼顾适老与手机易读：正文默认 18px 起、高对比度、行距宽松，所有可点击按钮与链接触控高度不小于 48px。手机 390px 宽度下严格单列排版、零横向滚动。页面核心包含：1) 首屏「泼水成冰」动态舞台画布：以蓝调暮色奶油雪蘑菇木屋实拍图为底景，叠加烟囱袅袅升起并随风飘散的柔白炊烟、屋檐与栅栏红灯笼温暖呼吸光晕、静谧缓落的雪花；庭院中央绘制一位戴暖红围巾的人物剪影，每约 6 秒自动（或点击下方大号「再泼一次」按钮立即触发）向空中扬起热水弧线，瞬间炸开并扩散成晶莹透亮的冰晶白雾弧拱；舞台下方提供高度不小于 48px 的「再泼一次」主按钮与「暂停动效」按钮；2) 三档真实房型与淡旺季参考价卡片（双人暖炕静谧间、家庭连炕亲子屋、独院雪景木屋），床型、独立卫浴与每晚参考价以「¥[填房价]」留白；3) 院里热乎家常菜单与接站说明（铁锅炖、小鸡炖蘑菇、冻梨冻柿子、哈尔滨/亚布力拼车接站提示），绝不写虚假满房倒计时；4) 进山防寒与长辈安心入住清单（防滑冰爪借用、室内地暖恒温、热水供应时段）；5) 大号醒目的一键拨打房东电话按钮（必须使用 href="tel:13800000000"）；6) 底部入住咨询留言条，诚实提示「本页未接后台订房系统，点击提交不会真实锁房或扣款，请直接拨打电话或复制留言发微信确认空房」，并注明电话仅用于回电沟通。',
    recommendedSkills: ['focus-blur-text-reveal', 'sticky-card-stack'],
    defaultColors: { bg: '#F4F6FA', surface: '#FFFFFF', accent: '#C8442E', label: '蓝调红灯' },
  },
];
