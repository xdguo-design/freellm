import type { SjTemplateDetail } from './types';

export const DETAILS_MAKER_WORKSHOPS: Record<string, Partial<SjTemplateDetail>> = {
  'maker-3d-printer': {
    curator: '阿航',
    curatorInitial: '航',
    curatorColor: '#0891B2',
    categoryLabel: '创客 · 3D 打印控台',
    headline: 'CoreXY 桌面级 3D 打印机与参数监控台',
    tagline: '碳纤维黑底配电光青与安全橙，玻璃仓打印实景联动层数进度环与喷头热床温控。',
    creatorNotes: [
      '面向 Bambu、Voron 等年轻 3D 打印玩家打造的酷炫监控与作品展示页。把机器参数、当前打印进度和已完成手办模型整合在统一的高科暗底里。',
      '右侧直观排布层数进度圆环、喷头温度与热床温度变化曲线，既可当作个人创客主页，也适合改装工作室展示设备能力。',
    ],
    highlights: [
      {
        heading: '玻璃舱打印实景与层数进度环',
        body: '居中突出正在打印发光几何雕塑的 CoreXY 机型，搭配剩余时间与当前层数/总层数环形仪表。',
      },
      {
        heading: '喷头/热床温控曲线与耗材卡',
        body: '清晰呈现 PLA/PETG/ABS 温度状态、舱内湿度与近期模型打印队列，参数硬核但排版依然清爽。',
      },
    ],
    pageModules: ['玻璃舱打印主视觉', '层数环形进度仪表', '喷头/热床温控曲线', '耗材与机型参数卡', '打印图纸队列展示'],
    audience: '年轻创客、Bambu/Voron 玩家、模型手办与个人造物工坊',
    estimatedTime: '按实际资料与模块数而定',
  },
  'maker-desktop-cnc': {
    curator: '陆工',
    curatorInitial: '陆',
    curatorColor: '#D97706',
    categoryLabel: '创客 · 桌面 CNC 工坊',
    headline: '胡桃木铝型材家庭桌面微型 CNC 铣床工坊',
    tagline: '拉丝铝配胡桃木与琥珀橙点缀，精铣铝制耳机架实景联动 RPM 转速与 XYZ 坐标。',
    creatorNotes: [
      '桌面微型 CNC 不只是冰冷的工厂机器，放在胡桃木桌面上加工铝制耳机架、键帽和黄铜表盘，本身就是极致的极客美学。',
      '页面把温度感胡桃木与硬核精密坐标读数揉在一起，左侧展示铣削作品，右侧呈现 24500 RPM 转速、进给与 XYZ 三轴实时坐标。',
    ],
    highlights: [
      {
        heading: '铝木质感主视觉与精密坐标 HUD',
        body: '深灰拉丝铝底色配合暖胡桃木与琥珀橙高光，主轴转速、刀具直径与三轴坐标一目了然。',
      },
      {
        heading: '个人造物项目图纸队列',
        body: '底部整理键帽、耳机支架与黄铜表盘的刀路图纸、预计工时和材料清单，方便创客记录分享。',
      },
    ],
    pageModules: ['桌面 CNC 铣削主图', '主轴转速/负载读数', 'XYZ 实时坐标面板', '加工项目图纸队列', '材料与刀具参数表'],
    audience: '硬件极客、桌面金属加工、键帽耳机支架 DIY 玩家',
    estimatedTime: '按实际资料与模块数而定',
  },
  'maker-laser-engraver': {
    curator: '小乔',
    curatorInitial: '乔',
    curatorColor: '#EA580C',
    categoryLabel: '创客 · 桌面激光雕刻',
    headline: '封闭式桌面激光雕刻机与文创 DIY 图纸站',
    tagline: '炭灰底色配朱橙强调色，雕刻特写联动功率/速度仪表与现成 SVG 图纸库。',
    creatorNotes: [
      '做亚克力钥匙扣、木杯垫或皮具刻字的年轻手作人，最需要一套既能秀出成品暖光质感、又方便管理常用 SVG 图纸参数的小站。',
      '下方内置直观的功率与速度推荐仪表旋钮，新手换不同厚度的椴木板或亚克力时不用再反复翻备忘录查参数。',
    ],
    highlights: [
      {
        heading: '暖光雕刻特写 + 功率速度仪表',
        body: '炭灰工作台背景突出封闭舱内的橙光雕刻细节，旁边对应清晰标出激光功率百分比与雕刻速度参考。',
      },
      {
        heading: '现成 SVG 文创图纸库',
        body: '按钥匙扣、杯垫、桌面摆件分类收纳常用图案与耗时估算，方便接定制单或做社群分享。',
      },
    ],
    pageModules: ['桌面激光雕刻主图', '功率/速度仪表旋钮', '材质参数速查卡', 'SVG 文创图纸库', '定制接单与联系入口'],
    audience: '年轻手作人、文创钥匙扣/木杯垫定制与小型工作室',
    estimatedTime: '按实际资料与模块数而定',
  },
  'maker-robot-arm': {
    curator: '陈锐',
    curatorInitial: '锐',
    curatorColor: '#2563EB',
    categoryLabel: '创客 · 桌面六轴机械臂',
    headline: '年轻创客桌面六轴机械臂与编程控制工作台',
    tagline: '深银灰与电光钴蓝配色，左侧 J1–J6 关节滑块，右侧拖拽积木代码与轨迹预览。',
    creatorNotes: [
      '开源桌面机械臂与具身智能玩家需要一个直观的网页端调试界面。这套模板把枯燥的串口指令改造成了清爽未来感的六轴滑块工作台。',
      '中间展示黑白碳纤维机械臂抓取彩虹棱镜的主视觉，左侧微调 J1–J6 关节角度，右侧同步预览动作序列与轨迹代码。',
    ],
    highlights: [
      {
        heading: 'J1–J6 六轴关节滑块实时调节',
        body: '清晰标注每个关节的限位角度与当前度数，拖拽即直观感受机械臂末端姿态变化逻辑。',
      },
      {
        heading: '积木轨迹脚本与代码预览同屏',
        body: '将抓取、抬升、旋转、放置等动作拆成可读积木块并同步生成参考代码，非常适合教学与开源演示。',
      },
    ],
    pageModules: ['六轴机械臂中心主图', 'J1–J6 关节角度滑块', '积木动作序列面板', '运动轨迹代码预览', '急停与复位按钮'],
    audience: '机器人爱好者、开源具身智能玩家与创客桌面实验台',
    estimatedTime: '按实际资料与模块数而定',
  },
  'maker-garage-lab': {
    curator: '阿豹',
    curatorInitial: '豹',
    curatorColor: '#111827',
    categoryLabel: '创客 · 车库图纸社区',
    headline: '野性新野兽派家庭车库创客与 STL 图纸社区',
    tagline: '粗粝水泥灰配荧光黄与电光蓝粗边框，洞洞板工坊照片加难度贴纸与开源图纸流。',
    creatorNotes: [
      '家庭车库工坊和开源硬件社区天然带着一股「动手折腾、敢玩敢造」的反叛能量。这套新野兽派排版用粗黑边框和荧光黄贴纸把这种生命力拉满。',
      '每张开源 STL 项目卡片都贴上难易度、预计工时和下载量角标，右侧穿插创客更新动态流，社区氛围一眼鲜活。',
    ],
    highlights: [
      {
        heading: '洞洞板工具墙拼贴 + 难易度贴纸',
        body: '把 3D 打印机、迷你车床与开源改装件做成带粗黑边框的拼贴卡片，新手也能一眼判断哪件周末能做完。',
      },
      {
        heading: 'STL 图纸下载入口与创客动态流',
        body: '清晰标注打印支撑要求、耗材克重与授权协议，右侧动态流汇总最新上传的改件与评论。',
      },
    ],
    pageModules: ['水泥灰粗边框主视觉', '洞洞板工坊项目墙', '难度与工时贴纸', 'STL 图纸下载卡片', '右侧创客更新动态流'],
    audience: '个人车库工坊、洞洞板工具墙、迷你车床与开源图纸玩家',
    estimatedTime: '按实际资料与模块数而定',
  },
};
