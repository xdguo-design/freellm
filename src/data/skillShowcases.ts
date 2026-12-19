export type SkillFuncCat = 'all' | 'shader' | 'material' | 'motion' | 'scroll' | 'wechat-svg' | 'ops';

export type SkillDemoKind =
  | 'constellation'
  | 'meteors'
  | 'confetti'
  | 'matrix-rain'
  | 'sonar-radar'
  | 'wave-dots'
  | 'audio-eq-ring'
  | 'starfield-warp'
  | 'repulsion-dust'
  | 'hologram'
  | 'glass'
  | 'aurora'
  | 'beam'
  | 'orbiting'
  | 'lamp'
  | '3d-depth'
  | 'conic-border'
  | 'shine-button'
  | 'moving-border'
  | 'retro-grid'
  | 'radial-dot-fade'
  | 'grid-pulse'
  | 'film-grain'
  | 'dock'
  | 'scramble'
  | 'ticker'
  | 'editorial'
  | 'flip-words'
  | 'blur-text'
  | 'shiny-text'
  | 'gradient-text-flow'
  | 'typewriter-stream'
  | 'split-char-wave'
  | 'marquee'
  | 'split-compare'
  | 'magnetic-btn'
  | 'glitch-text'
  | 'liquid-button'
  | 'shared-tab-pill'
  | 'button-ripple'
  | 'morph-icon'
  | 'spring-tooltip'
  | 'copy-morph'
  | 'elastic-accordion'
  | 'scroll-progress'
  | 'parallax-layers'
  | 'sticky-stack'
  | 'velocity-skew'
  | 'curtain-reveal'
  | 'winter-frost'
  | 'wx-accordion'
  | 'wx-carousel'
  | 'wx-envelope'
  | 'wx-shutter'
  | 'wx-hotspot'
  | 'wx-scratch'
  | 'wx-flip-lot'
  | 'wx-danmaku'
  | 'context'
  | 'security'
  | 'docx'
  | 'bento-grid'
  | 'skeleton-blur';

export interface TestedSkillShowcase {
  id: string;
  slug: string;
  category: Exclude<SkillFuncCat, 'all'>;
  categoryLabel: string;
  engineLabel: string;
  sourceRef: string;
  name: string;
  tagline: string;
  testedScenario: string;
  measuredOutcome: string;
  pitfallTip: string;
  installCmd: string;
  skillMdUrl?: string;
  compatibility: string[];
  demoKind: SkillDemoKind;
  briefPoints: string[];
}

export const WATER_RIPPLE_SHOWCASE: Omit<TestedSkillShowcase, 'demoKind'> = {
  id: 'skill-water-ripple',
  slug: 'ui-water-ripple',
  category: 'shader',
  categoryLabel: '物理与粒子画布',
  engineLabel: 'Canvas 2D · 60 FPS',
  sourceRef: 'FreeLLM 自研 · Canvas 水面物理',
  name: 'UI Water Ripple & Caustic Motion Skill',
  tagline: '为着陆页、Hero 焦点与交互卡片注入 60fps 物理水波纹扩散与焦散光效',
  testedScenario: '在 React + Tailwind 门户首页与专题展馆卡片中实测交互点击水波纹与性能开销。',
  measuredOutcome: '纯 Canvas 2D 合成渲染，零外部 WebGL 依赖，点击即刻触发多层谐波扩散，移动端保持 60fps。',
  pitfallTip: '务必开启 prefers-reduced-motion 降级并限制同屏并发波纹数 <= 18，避免低端设备掉帧。',
  installCmd:
    'mkdir -p .claude/skills/ui-water-ripple && curl -fsSL https://freellm.top/skills/ui-water-ripple/SKILL.md -o .claude/skills/ui-water-ripple/SKILL.md',
  skillMdUrl: '/skills/ui-water-ripple/SKILL.md',
  compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
  briefPoints: [
    '核心原理：利用阻尼半径递增 + 三层谐波透明度衰减模拟真实水面张力扩散。',
    '为什么值得装：相比静态渐变背景，点击反馈让技术演示页与产品首屏一眼产生记忆点。',
    '实测提示词：要求 Agent 把波纹画布与业务文本解耦在 pointer-events-none 图层上，不阻塞按钮点击。',
  ],
};

export const TESTED_SKILL_SHOWCASES: TestedSkillShowcase[] = [
  // === 1. Shader & Physics Canvases (6) ===
  {
    id: 'skill-constellation',
    slug: 'magnetic-constellation',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'O(N²) Canvas 2D',
    sourceRef: 'React Bits · 粒子星图',
    name: 'Magnetic Constellation Particle Graph Skill',
    tagline: '26 节点距离平方剪枝星图：鼠标靠近温和磁吸并动态计算连线权重',
    testedScenario: '在笔记本集显与桌面浏览器测试低开销节点网络与指针磁吸手感。',
    measuredOutcome: '26 节点实时连线单帧计算耗时 < 0.3ms，离屏自动休眠零后台功耗。',
    pitfallTip: '先用 dx*dx + dy*dy < R² 剪枝再按需开方，节点数严格锁死 <= 36。',
    installCmd:
      'mkdir -p .claude/skills/magnetic-constellation && curl -fsSL https://freellm.top/skills/magnetic-constellation/SKILL.md -o .claude/skills/magnetic-constellation/SKILL.md',
    skillMdUrl: '/skills/magnetic-constellation/SKILL.md',
    compatibility: ['Claude Code', 'Gemini CLI', 'OpenCode'],
    demoKind: 'constellation',
    briefPoints: [
      '只有当两节点间距低于阈值才计算 sqrt 透明度，计算量立减 70%。',
      '仅用于概念拓扑演示与 Hero 背景，不要放在高密度数据表格背后。',
    ],
  },
  {
    id: 'skill-winter-frost-skaters',
    slug: 'winter-frost-skaters-bar',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Frost Glass + Pixel SVG',
    sourceRef: 'FreeLLM 自研 · 冬日霜花滑冰条',
    name: 'Winter Frost Ice Cracks & Pixel Skaters Bar',
    tagline: '冰雪磨砂输入框 + 发丝级冰裂纹霜晶 + 像素拉雪橇滑冰小人沿边缘匀速巡航',
    testedScenario: '用于节气限定 AI 对话框、创意工坊节日彩蛋主题与高识别度氛围输入栏。',
    measuredOutcome: '背景霜花与冰裂纹全部挂载在 pointer-events-none SVG 图层，绝不遮挡输入焦点，滑冰动画纯 GPU translate3d。',
    pitfallTip: '冰裂纹描边线宽严控 1px–1.2px 半透明白色，前景文字保持深海蓝灰保证 WCAG AA 可读性。',
    installCmd: 'claude "按冬日霜晶磨砂质感 + SVG 冰裂纹 + 右上角像素滑冰小人动画规范改造 AI 对话输入框"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'winter-frost',
    briefPoints: [
      '把节日彩蛋做在输入框顶部边缘 16px 空间内，既有灵动像素叙事感又绝不干扰日常打字工作流。',
      '支持一键切换下雪飘落态，并强制适配 prefers-reduced-motion 静态停驻。',
    ],
  },
  {
    id: 'skill-meteors',
    slug: 'meteor-shower-streaks',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Canvas Streaks',
    sourceRef: 'Magic UI · Meteors',
    name: 'Meteor Shower Diagonal Streaks Skill',
    tagline: '14 条斜向微光流星拖尾：暗色科技首屏与等待页低频氛围装饰',
    testedScenario: '用于模型发布会暗色 Banner 与等待生成阶段的轻氛围流光。',
    measuredOutcome: '14 条线性渐变拖尾在集显上 CPU 占用 < 1%，支持一键调速或静止。',
    pitfallTip: '单容器拖尾严格 <= 18 条，避免满屏流星干扰主标题扫视。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/meteors"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'meteors',
    briefPoints: [
      '用线性渐变尾迹代替 shadowBlur 高斯模糊，帧率稳定度提升 4 倍。',
      '搭配 IntersectionObserver，滑出可视区立即停帧。',
    ],
  },
  {
    id: 'skill-confetti',
    slug: 'interactive-confetti-burst',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Gravity Physics',
    sourceRef: 'Magic UI · Confetti',
    name: 'Interactive Gravity Confetti Burst Skill',
    tagline: '点击瞬间爆裂的带重力衰减礼花粒子：用于关卡通关与表单提交正向反馈',
    testedScenario: '接入 8 关 AI 编程沙盒通关彩蛋与提交成功反馈弹窗。',
    measuredOutcome: '单次上限 34 粒子且生命周期自动回收至 0，绝不常驻占用主线程。',
    pitfallTip: '仅在明确用户动作（通关、提交、解锁）时触发，严禁页面首次打开自动炸屏。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/confetti"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'confetti',
    briefPoints: [
      '加入空气阻力系数 (0.985) 与重力加速度 (0.11)，抛物线手感更自然。',
      '全局限制并发粒子总数 <= 140，连续狂点依然丝滑。',
    ],
  },
  {
    id: 'skill-matrix-rain',
    slug: 'digital-matrix-rain',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Monospace Rain',
    sourceRef: 'js-effects · Matrix Rain',
    name: 'Digital Matrix Character Rain Skill',
    tagline: '28 列终端半透明拖影字符雨：轻量复古极客终端气氛画布',
    testedScenario: '用于 CLI 文档头部背景、Agent 终端展示卡片的底层氛围渲染。',
    measuredOutcome: '通过 rgba(11,17,26,0.22) 逐帧半透明叠擦实现拖影，代码仅 40 行。',
    pitfallTip: '严禁把高亮度绿字叠在正文卡片底部；如需盖字必须加 >= 0.78 暗色遮罩。',
    installCmd: 'claude "按 Matrix Rain 28列半透明叠擦规范生成可停帧 Canvas 背景组件"',
    compatibility: ['Claude Code', 'Gemini CLI', 'OpenCode'],
    demoKind: 'matrix-rain',
    briefPoints: [
      '支持青瓷终端与深空钴蓝双色调切换，契合 FreeLLM 配色克制原则。',
      '移动端缩小至 16 列，防止密集字符显得杂乱。',
    ],
  },
  {
    id: 'skill-sonar-radar',
    slug: 'sonar-latency-radar',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'CSS Pulse Rings',
    sourceRef: 'FreeLLM 自研 · 网关探针',
    name: 'Sonar Pulse Latency Radar Skill',
    tagline: '同心声呐脉冲探针雷达：零 Canvas 纯 CSS 展示网关延迟与节点定位',
    testedScenario: '用于东京 CN2 GIA / 新加坡 / 美西网关多节点延迟监控面板。',
    measuredOutcome: '纯 CSS border + animate-ping 合成层，0ms JavaScript 运行开销。',
    pitfallTip: '禁止用实色绿色圆点当装饰徽章，仅作为真实延迟节点坐标点位提示。',
    installCmd: 'claude "按 Sonar Pulse Radar 规范制作零 JS 纯 CSS 多区域 RTT 定位卡"',
    compatibility: ['Claude Code', 'Cursor', 'Cline'],
    demoKind: 'sonar-radar',
    briefPoints: [
      '切换目标地域时通过 transform 平滑过渡圆点位置并同步显示真实 RTT。',
      '无障碍模式下静态显示坐标点位，关闭 ping 脉冲循环。',
    ],
  },
  {
    id: 'skill-wave-dots',
    slug: 'wave-dot-matrix',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Euclidean Field',
    sourceRef: 'React Bits · Dot Grid',
    name: 'Euclidean Interactive Wave Dot Matrix Skill',
    tagline: '40 节点欧氏距离波纹点阵：鼠标划过引发周边点位级联放大与变色',
    testedScenario: '用于轻量交互小组件与英雄区副标题下方的互动纹理。',
    measuredOutcome: '纯按钮网格 + transform scale 缩放，不触发父容器重排。',
    pitfallTip: '点阵节点总数建议 <= 60 个，再大请切回 Canvas 2D 绘制。',
    installCmd: 'claude "生成 40 节点欧氏距离场波纹点阵组件，仅动画化 transform scale"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'wave-dots',
    briefPoints: [
      '支持键盘 Tab 焦点与点击高亮固定，兼顾触屏设备交互。',
      '点位间留足呼吸间距，避免密恐视觉压迫感。',
    ],
  },
  {
    id: 'skill-audio-eq-ring',
    slug: 'canvas-audio-spectrum-bars',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Canvas 24-Band',
    sourceRef: 'Web Audio · 频谱 Canvas',
    name: 'Canvas 24-Band Audio Spectrum Visualizer Skill',
    tagline: '24 段零外部包频谱动态柱状图：支持环境声波 / 重低音双预设与静音挂起',
    testedScenario: '用于播客摘要卡、语音 Agent 实时回复反馈与音频演示展窗。',
    measuredOutcome: '无 WebAudio 强依赖也可谐波驱动，离屏自动暂停 RAF 帧循环。',
    pitfallTip: '静音或离屏时务必清零波幅或停止循环，切勿让后台标签空转耗电。',
    installCmd: 'claude "实现 24 频段 Canvas 2D 频谱柱状图并挂载 IntersectionObserver 离屏休眠"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'audio-eq-ring',
    briefPoints: [
      '柱宽自适应容器宽度并保留 4px 间距，适配手机与桌面双视口。',
      '支持一键切换 Mute 态与 prefers-reduced-motion 静态采样帧。',
    ],
  },
  {
    id: 'skill-starfield-warp',
    slug: 'starfield-warp-scroll',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Z-Depth Canvas',
    sourceRef: 'Aceternity · Starfield',
    name: 'Starfield Warp Scroll Depth Skill',
    tagline: '随滚动或跃迁速度产生纵深拉伸的星空穿梭背景，静止时自动降频省电',
    testedScenario: '用于新版本发布会暗色 Hero 主题区、模型推理等待背景与视差穿屏过场。',
    measuredOutcome: '64 星点单层 Canvas 2D 绘制，集显帧时间 < 0.4ms，切换跃迁档位无卡顿。',
    pitfallTip: '严禁生成 > 120 颗高光星点遮挡前景标题；文字区域需加背景深色渐隐遮罩。',
    installCmd: 'claude "按 64 节点单层 Canvas 2D Starfield Warp 规范生成带降频守卫的星空穿梭画布"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'starfield-warp',
    briefPoints: [
      '直接利用 z 轴投影步长差绘制尾迹线段，不用复杂径向模糊。',
      '页面滚动停止或离屏时立即降低步长并休眠 RAF。',
    ],
  },
  {
    id: 'skill-repulsion-dust',
    slug: 'magnetic-repulsion-dust',
    category: 'shader',
    categoryLabel: '物理与粒子画布',
    engineLabel: 'Spring Repel Field',
    sourceRef: 'React Bits · Particles',
    name: 'Magnetic Repulsion Dust Particles Skill',
    tagline: '鼠标靠近时被温和斥力推开、离开后按弹簧阻尼回弹归位的微尘粒子',
    testedScenario: '用于个人技术作品集头图、AI 实验空间交互点阵背景。',
    measuredOutcome: '48 个微尘节点采用简化弹簧阻尼 (vx *= 0.86)，高刷屏同样稳定不抖。',
    pitfallTip: '斥力半径建议锁死 70px–90px，并确保粒子偏移后柔和归位而不跑出视窗。',
    installCmd: 'claude "实现带 vx *= 0.86 弹簧阻尼回弹的 React Bits 鼠标斥力微尘粒子画布"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'repulsion-dust',
    briefPoints: [
      '与“粒子连线星图”互补：斥力微尘不画长连线，视觉更轻量通透。',
      '触发位移时的节点高亮主色，静止态自动褪回低对比冷蓝。',
    ],
  },

  // === 2. Surface Material & 3D Light ===
  {
    id: 'skill-hologram-foil',
    slug: 'hologram-foil-card',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: 'GPU Transform',
    sourceRef: 'FreeLLM 自研 · 全息镭射箔',
    name: '3D Holographic Foil & Glint Card Skill',
    tagline: '指针追踪全息彩虹高光折射卡：支持极光全息与拉丝钛金双膜切换',
    testedScenario: '用于会员认证卡、限量评测推荐卡与主视觉展柜徽章的微交互折射体验测试。',
    measuredOutcome: '仅使用 GPU transform 倾角 + 径向光泽偏移，无模糊滤镜开销，60fps 流畅。',
    pitfallTip: '箔面透明度务必限制在 0.22–0.36，且单屏不超过 2 张全息卡片。',
    installCmd:
      'mkdir -p .claude/skills/hologram-foil-card && curl -fsSL https://freellm.top/skills/hologram-foil-card/SKILL.md -o .claude/skills/hologram-foil-card/SKILL.md',
    skillMdUrl: '/skills/hologram-foil-card/SKILL.md',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'hologram',
    briefPoints: [
      '区别于流体毛玻璃：不触发高成本 backdrop-filter 像素卷积，更适合轻薄本。',
      '规范内含极光全息与拉丝金属两套配色渐变公式，直接复用即可。',
    ],
  },
  {
    id: 'skill-glass-kinetic',
    slug: 'glass-kinetic-surface',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: 'Specular Parallax',
    sourceRef: 'FreeLLM 自研 · 玻璃拟态',
    name: 'Kinetic Specular Glass Surface Skill',
    tagline: '跟随鼠标轨迹实时折射高光与微幅 3D 视差的流体玻璃交互组件',
    testedScenario: '实测用于会员卡、核心模型主推卡与作品集展柜的微交互质感升级。',
    measuredOutcome: '仅驱动 GPU 合成属性 transform 与径向高光，交互延迟 < 16ms。',
    pitfallTip: '每屏仅用于 1 个主焦点容器，并保证文字对比度 >= 4.5:1。',
    installCmd:
      'mkdir -p .claude/skills/glass-kinetic-surface && curl -fsSL https://freellm.top/skills/glass-kinetic-surface/SKILL.md -o .claude/skills/glass-kinetic-surface/SKILL.md',
    skillMdUrl: '/skills/glass-kinetic-surface/SKILL.md',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'glass',
    briefPoints: [
      '动态计算局部百分比坐标，同步驱动微幅 X/Y 倾角与径向高光。',
      '暗色画布或摄影背景之上质感最佳；白底密集表格不建议使用。',
    ],
  },
  {
    id: 'skill-aurora-mesh',
    slug: 'aurora-mesh-stage',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: '3-Anchor Mesh',
    sourceRef: 'Aceternity · Aurora',
    name: 'Aurora Mesh Stage Gradient Skill',
    tagline: '3 锚点低频漂移极光舞台：严守 WCAG AA ≥ 4.5:1 对比度的柔光底色方案',
    testedScenario: '用于模型发布会卡片与暗色交互 Hero 底层舞台氛围渲染。',
    measuredOutcome: '零全屏高斯模糊卡顿，离屏自动休眠，兼容无障碍静态降级。',
    pitfallTip: '严禁超过 4 个高频漂移色块，确保浅色前景文字始终清晰锐利。',
    installCmd:
      'mkdir -p .claude/skills/aurora-mesh-stage && curl -fsSL https://freellm.top/skills/aurora-mesh-stage/SKILL.md -o .claude/skills/aurora-mesh-stage/SKILL.md',
    skillMdUrl: '/skills/aurora-mesh-stage/SKILL.md',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'aurora',
    briefPoints: [
      '比硬写大面积 box-shadow 更轻量，且无障碍对比度稳定达标。',
      '配合深海青瓷或靛蓝暗底舞台，白字卡片可读性最佳。',
    ],
  },
  {
    id: 'skill-border-beam',
    slug: 'border-beam-spotlight',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: 'Cursor Spotlight',
    sourceRef: 'Magic UI · Spotlight Grid',
    name: 'Magic UI Border Beam & Cursor Spotlight Grid',
    tagline: '指针移动局部点亮精密坐标网格 + 单焦点边框高光巡航特效',
    testedScenario: '用于产品特性焦点框与对比卡交互跟手反馈测试。',
    measuredOutcome: '移出容器自动休眠归位，鼠标跟手坐标仅触发背景层径向重绘。',
    pitfallTip: '同屏仅允许 1–2 个主卡开启边框流光，全屏套用会产生视觉噪声。',
    installCmd:
      'mkdir -p .claude/skills/border-beam-spotlight && curl -fsSL https://freellm.top/skills/border-beam-spotlight/SKILL.md -o .claude/skills/border-beam-spotlight/SKILL.md',
    skillMdUrl: '/skills/border-beam-spotlight/SKILL.md',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'beam',
    briefPoints: [
      '把“网页平铺格子”变成有精密仪器感的指针聚光舞台。',
      '绝不动画化 border-width / margin 等引发 Reflow 的布局属性。',
    ],
  },
  {
    id: 'skill-orbiting-rings',
    slug: 'orbiting-tech-rings',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: 'CSS Keyframes',
    sourceRef: 'Magic UI · Orbiting Circles',
    name: 'Orbiting Tech Stack Circles Skill',
    tagline: '正反双环行星轨道公转图：直观展现 Agent × MCP × RAG 多生态环绕中心',
    testedScenario: '用于首页架构集成区、技术栈生态连接可视化展板。',
    measuredOutcome: '纯 CSS rotate transform 双轨反向公转，支持点击暂停对比。',
    pitfallTip: '轨道标签不超过 3–5 字短词，公转速度保持 16–24s 一周以免眩晕。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/orbiting-circles"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'orbiting',
    briefPoints: [
      '外环顺时针 16s + 内环逆时针 22s 产生自然视觉错落感。',
      'prefers-reduced-motion 下自动静止排布所有生态节点。',
    ],
  },
  {
    id: 'skill-lamp-cone',
    slug: 'architectural-lamp-cone',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: 'Stage Lamp CSS',
    sourceRef: 'Aceternity · Lamp Effect',
    name: 'Architectural Stage Lamp Spotlight Skill',
    tagline: '舞台顶灯柔和向下漫射光锥：零 Canvas 打造 Apple 式发布会标题聚焦',
    testedScenario: '用于定价页顶栏、大型功能发布页主标题剧场聚焦。',
    measuredOutcome: '纯 CSS box-shadow 与透明度渐变，过渡平顺且对屏幕阅读器透明。',
    pitfallTip: '整页只允许放 1 盏顶灯在最上方 Hero，连续放多个会显得廉价。',
    installCmd: 'claude "按 Aceternity Lamp 顶灯光锥规范实现暗色发布会 Hero 标题舞台"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'lamp',
    briefPoints: [
      '开关切换采用 500ms 缓动，像真实戏剧舞台调光台推杆一样自然。',
      '光束色调务必紧扣页面主视觉色（如深海青瓷），禁用霓虹紫粉。',
    ],
  },
  {
    id: 'skill-3d-depth',
    slug: 'multi-layer-3d-depth-card',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: '3D Z-Parallax',
    sourceRef: 'Aceternity · 3D Card',
    name: 'Multi-Layer 3D Z-Depth Parallax Card Skill',
    tagline: '卡片内部标牌、标题与正文按不同 Z 轴深度分层浮起的立体交互卡',
    testedScenario: '用于核心作品展示、VIP 特性卡片与硬件产品透视介绍。',
    measuredOutcome: '通过 perspective + translateZ 分层速率差营造明显景深，0ms 重排。',
    pitfallTip: 'Z 轴浮出位移控制在 +12px~+30px，过大容易导致卡片边缘文字被裁切。',
    installCmd: 'claude "实现多层 Z-Depth 3D 视差悬浮卡片，内部元素分档 translateZ"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: '3d-depth',
    briefPoints: [
      '移出容器时自动平滑回正至 rotateX(0) rotateY(0)。',
      '搭配极细 1px 半透明高光描边效果最佳。',
    ],
  },
  {
    id: 'skill-conic-border',
    slug: 'conic-glowing-border',
    category: 'material',
    categoryLabel: '光影质感与玻璃',
    engineLabel: 'Conic Gradient',
    sourceRef: '公众号 CSS 热榜 · 流光边框',
    name: 'Rotating Conic Gradient Glowing Border Skill',
    tagline: '仅靠旋转锥形渐变 + 1.5px 遮罩露出的巡航流光边框，零 JS 高性能',
    testedScenario: '用于主要行动按钮（CTA）、推荐定价方案高亮边框与核心通知栏。',
    measuredOutcome: '完全脱离 JS 主线程，GPU transform rotate(360deg) 耗电近乎为零。',
    pitfallTip: '全屏仅高光 1–2 个最核心按钮或卡片，否则到处流光会分散注意力。',
    installCmd: 'claude "用 conic-gradient 旋转 + p-[1.5px] 遮罩实现纯 CSS 巡航流光边框"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'conic-border',
    briefPoints: [
      '支持深海青瓷极光与暖铜流光双色切换，随时对齐不同品牌调性。',
      '内部容器圆角遵守 r_inner = r_outer - padding 数学一致性。',
    ],
  },
  {
    id: 'skill-shine-button',
    slug: 'shine-button-sweep',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'CSS Skew Sweep',
    sourceRef: 'Magic UI · Shimmer Button',
    name: 'Diagonal Shine Sweep CTA Button Skill',
    tagline: '悬停或定时从按钮左下角斜向扫过的高光带，纯 CSS transform 零 JS 耗时',
    testedScenario: '用于官网首屏核心转化按钮、免费 API 开通卡片 CTA 与购买入口。',
    measuredOutcome: 'skewX(-20deg) 半透明光条仅通过 translateX 平移，完全走 GPU 合成层。',
    pitfallTip: '低频扫光间隔 >= 2.5s，且整页只建议给 1 个最核心主按钮使用。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/shimmer-button"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'shine-button',
    briefPoints: [
      '绝不用 animation 修改 background-position 或 width 造成主线程重绘。',
      '光带元素加 pointer-events-none 并设置 skewX(-20deg) 斜角切光感。',
    ],
  },
  {
    id: 'skill-moving-border',
    slug: 'animated-gradient-border',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'GPU Spin Mask',
    sourceRef: 'Aceternity · Moving Border',
    name: 'Animated Rotating Gradient Breathing Border Skill',
    tagline: '多色低饱和度渐变沿圆角边缘缓慢旋转的呼吸边框，纯 GPU 外框裁切合成',
    testedScenario: '用于核心推荐版本卡片、订阅主推档位框与会员特权面板。',
    measuredOutcome: '外层 p-[1.5px] + overflow-hidden 裁切内部旋转伪层，无任何 JS 计算。',
    pitfallTip: '外框圆角减内框圆角严格等于 padding (1.5px)，保持四边包角绝对均匀。',
    installCmd: 'claude "用放大旋转圆锥渐变 + overflow-hidden 1.5px 裁切实现 Aceternity Moving Border"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'moving-border',
    briefPoints: [
      '支持青蓝科技调与琥珀暖铜双色切换，旋转周长建议 3.5s–5s 慢呼吸。',
      '内部容器背景设为高不透明度深色底，确保正文对比度不打折。',
    ],
  },
  {
    id: 'skill-retro-grid',
    slug: 'perspective-retro-grid',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: '3D CSS Perspective',
    sourceRef: 'Magic UI · Retro Grid',
    name: '3D Perspective Flowing Horizon Retro Grid Skill',
    tagline: '向地平线延伸并缓缓向前流动的 3D 透视赛博网格，远端 mask-image 自然消隐',
    testedScenario: '用于开发者发布页、算力基础设施主题页或夜间极客 Hero 背景层。',
    measuredOutcome: '纯 CSS linear-gradient 网格 + rotateX(56deg)，不引入 Three.js 体积即可出纵深感。',
    pitfallTip: '远端必须用 linear-gradient mask 渐隐融入背景色，防止地平线锯齿截断。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/retro-grid"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'retro-grid',
    briefPoints: [
      '网格线条透明度压低在 0.20–0.32，保持科技纵深而不抢夺前景字迹。',
      '支持一键暂停流动切换静态空间透视背景。',
    ],
  },
  {
    id: 'skill-radial-dot-fade',
    slug: 'radial-dot-fade-bg',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'Static Radial Mask',
    sourceRef: 'Magic UI · Dot Pattern',
    name: 'Radial Dot Matrix Center Fade Backdrop Skill',
    tagline: '从中心向四周自然渐隐的精致暗色/浅色点阵画布，零 JS 静态纹理解析度高',
    testedScenario: '用于产品首屏背景纹理、技术架构图展示容器与极简卡片打底。',
    measuredOutcome: '纯 CSS background-image radial-gradient + 径向 mask，CPU 占用恒为 0%。',
    pitfallTip: '点直径严控 1.2px–1.5px、步距 16px–20px，过粗会导致正文阅读底噪过重。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/dot-pattern"',
    compatibility: ['Claude Code', 'Cursor', 'Cline'],
    demoKind: 'radial-dot-fade',
    briefPoints: [
      '内置暗黑画布与纸白主题一键切换，实测双色对比度俱佳。',
      '通过 radial-gradient mask 自然褪出边缘，无硬框边界感。',
    ],
  },
  {
    id: 'skill-grid-pulse',
    slug: 'floating-grid-lines-pulse',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'Opacity Grid Pulse',
    sourceRef: 'Magic UI · Animated Grid Pattern',
    name: 'Animated Grid Heartbeat Pulse Squares Skill',
    tagline: '网格背景中随机方块低频呼吸高亮（模拟数据心跳），纯 opacity 过渡',
    testedScenario: '用于集群算力监控装饰带、AI 模型路由实时节点氛围画布。',
    measuredOutcome: '全画布仅同时点亮 <= 12 块方格，动画时长 700ms 柔缓淡入淡出。',
    pitfallTip: '严禁高频率爆闪，脉冲更新间隔应保持在 850ms–1400ms 之间。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/animated-grid-pattern"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'grid-pulse',
    briefPoints: [
      '仅过渡 opacity 属性，不改变格子圆角或边框宽度避免引发浏览器重绘。',
      '可作为侧边栏与技术 Hero 底纹传达系统存活质感。',
    ],
  },
  {
    id: 'skill-film-grain',
    slug: 'subtle-film-grain-overlay',
    category: 'material',
    categoryLabel: '光影材质与玻璃',
    engineLabel: 'SVG feTurbulence',
    sourceRef: 'Linear / Raycast · Film Grain',
    name: 'Subtle Film Grain Anti-Banding Overlay Skill',
    tagline: '覆盖全屏 3%–6% 胶片微噪点纹理：彻底消除大面积暗色渐变色带断层',
    testedScenario: '用于渐变 Hero、高端深色主题着陆页与玻璃卡片底色细腻度提升。',
    measuredOutcome: '内联静态 SVG feTurbulence 数据图平铺，zero-network 零额外图床请求。',
    pitfallTip: '噪点层务必加 pointer-events: none 且透明度压在 3%–8% 之间以免屏幕显脏。',
    installCmd: 'claude "实现 pointer-events-none SVG feTurbulence 3%-6% 胶片微噪点防色带蒙层"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'film-grain',
    briefPoints: [
      '实测自带 2%–12% 实时透明度调节滑杆，方便按显示屏幕伽马值精细校准。',
      '特别适合解决 Mac / Windows 大屏浏览暗蓝渐变时的条纹断层。',
    ],
  },

  // === 3. Micro-Interactions, Typography & Scroll ===
  {
    id: 'skill-magnetic-dock',
    slug: 'magnetic-cosine-dock',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Zero Reflow CSS',
    sourceRef: 'Motion Primitives · Dock',
    name: 'Magnetic Cosine Dock & Spring Bar Skill',
    tagline: '仿桌面 Dock 流体高斯磁吸缩放：滑过工具栏平滑放大并轻盈抬升基线',
    testedScenario: '用于开发者工具导航栏、快捷 Skill 切换器与多媒体控制坞微交互测试。',
    measuredOutcome: '纯 transform translateY + scale 合成，0ms 布局重排，触控焦点同步响应。',
    pitfallTip: '固定外框高度并设定 transform-origin: bottom center，禁止改邻近元素宽高。',
    installCmd:
      'mkdir -p .claude/skills/magnetic-cosine-dock && curl -fsSL https://freellm.top/skills/magnetic-cosine-dock/SKILL.md -o .claude/skills/magnetic-cosine-dock/SKILL.md',
    skillMdUrl: '/skills/magnetic-cosine-dock/SKILL.md',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'dock',
    briefPoints: [
      '去掉笨重第三方 Physics 包，纯 CSS + 距离权重计算即可丝滑。',
      '放 5–7 个核心工具入口体验最佳，过多图标会让横向视野分散。',
    ],
  },
  {
    id: 'skill-text-scramble',
    slug: 'decrypted-text-scramble',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Monospace Lock',
    sourceRef: 'React Bits · Decrypted Text',
    name: 'Decrypted Matrix Text Scramble Skill',
    tagline: 'React Bits 风格字符矩阵解码：等宽锁定零抖动，由左向右逐帧解密显现',
    testedScenario: '用于 Hero 副标题首屏亮相、技术参数切换与 AI 终端结果揭示过渡。',
    measuredOutcome: '等宽字符替换严防折行跳动，支持 prefers-reduced-motion 静止呈现。',
    pitfallTip: '仅用于短句标题或 KPI 标签（<= 45 字符），严禁给正文加乱码动画。',
    installCmd:
      'mkdir -p .claude/skills/decrypted-text-scramble && curl -fsSL https://freellm.top/skills/decrypted-text-scramble/SKILL.md -o .claude/skills/decrypted-text-scramble/SKILL.md',
    skillMdUrl: '/skills/decrypted-text-scramble/SKILL.md',
    compatibility: ['Claude Code', 'Gemini CLI', 'Cursor'],
    demoKind: 'scramble',
    briefPoints: [
      '等宽字距配合随机字符收束，高度契合代码与终端调性。',
      '定时器卸载清理必须严谨，切勿在重渲染时泄漏 interval。',
    ],
  },
  {
    id: 'skill-kinetic-ticker',
    slug: 'kinetic-number-ticker',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Tabular Numerals',
    sourceRef: 'Magic UI · Number Ticker',
    name: 'Kinetic Tabular Number Ticker Skill',
    tagline: '等宽防抖动三次方缓动数字滚动：520ms 内丝滑跳变压缩率与网关 RTT',
    testedScenario: '在数据 KPI 横幅、Token 对比卡片与压测指标切换面板中验证滚动跟手性。',
    measuredOutcome: '搭配 font-mono tabular-nums，数字跳动时整行文字 0px 左右抖动。',
    pitfallTip: '缓动时长控制在 450–650ms，切勿做 3 秒慢线性滚动让读者干等。',
    installCmd:
      'mkdir -p .claude/skills/kinetic-number-ticker && curl -fsSL https://freellm.top/skills/kinetic-number-ticker/SKILL.md -o .claude/skills/kinetic-number-ticker/SKILL.md',
    skillMdUrl: '/skills/kinetic-number-ticker/SKILL.md',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'ticker',
    briefPoints: [
      '必须使用 easeOutCubic 曲线（先快后稳），数字对比质感立升一档。',
      '检测到 prefers-reduced-motion 立即跳过动画直出终值。',
    ],
  },
  {
    id: 'skill-editorial-craft',
    slug: 'editorial-anti-slop',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Typography Rules',
    sourceRef: 'FreeLLM 自研 · 反 AI 味规范',
    name: 'Editorial Anti-Slop Typography Skill',
    tagline: '一键去除「紫色渐变 + 胶囊三明治」AI 味，自动重构为杂志级排版层级',
    testedScenario: '把一段典型的 AI 生成 SaaS 卡片交给加载该 Skill 的编码代理做视觉大改。',
    measuredOutcome: '清除冗余装饰胶囊与伪代码前缀，信息扫视密度均衡，可读性显升。',
    pitfallTip: '把字体层级、留白比例与反模式清单分三段写入 SKILL.md 命中率最高。',
    installCmd:
      'mkdir -p .claude/skills/editorial-anti-slop && curl -fsSL https://freellm.top/skills/editorial-anti-slop/SKILL.md -o .claude/skills/editorial-anti-slop/SKILL.md',
    skillMdUrl: '/skills/editorial-anti-slop/SKILL.md',
    compatibility: ['Claude Code', 'Gemini CLI', 'Cline'],
    demoKind: 'editorial',
    briefPoints: [
      '大模型默认爱画圆角彩条和无意义圆点，本规则从源头封杀。',
      '搭配「美化前 / 美化后」对照验真，确保字体与留白落地。',
    ],
  },
  {
    id: 'skill-flip-words',
    slug: 'dynamic-flip-words',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Word Slot Swap',
    sourceRef: 'Aceternity · Flip Words',
    name: 'Dynamic Sentence Flip Words Skill',
    tagline: '句中语义词槽平滑轮换：用 1 句话动态展现 4 个核心卖点而不挤压行宽',
    testedScenario: '用于着陆页首屏一句话宣言与多语言产品价值切换。',
    measuredOutcome: '关键词槽自带微高亮底色与 200ms 过渡，零文本换行晃动。',
    pitfallTip: '轮换词长短尽量保持接近（2–5 汉字），避免左右文字猛烈跳行。',
    installCmd: 'claude "实现不改变周围正文排版的句中语义词槽 Flip Words 轮换组件"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'flip-words',
    briefPoints: [
      '间隔 >= 2000ms 才跳一次，给足读者阅读确认时间。',
      '无障碍模式固定停留首词。',
    ],
  },
  {
    id: 'skill-blur-text',
    slug: 'focus-blur-text-reveal',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Filter + Opacity',
    sourceRef: 'React Bits · Blur Text',
    name: 'Focus Blur-to-Sharp Text Reveal Skill',
    tagline: '电影感文字由模糊失焦渐变对焦清晰显现：替代生硬突兀的淡入动画',
    testedScenario: '用于长篇深度文章开篇金句、模型版本发布大标题入场。',
    measuredOutcome: '同时组合 filter blur(6px->0) + translateY + opacity，过渡耗时仅 450ms。',
    pitfallTip: '仅限主标题使用，严禁把模糊动效加在正文字段或交互按钮上。',
    installCmd: 'claude "用 filter blur + opacity + translateY 实现 React Bits BlurText 入场效果"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'blur-text',
    briefPoints: [
      '在暗底白色大字上对焦质感极强。',
      '必须立刻释放 blur 状态以免影响字体锐度渲染。',
    ],
  },
  {
    id: 'skill-shiny-text',
    slug: 'metallic-shimmer-text',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Background Clip',
    sourceRef: 'React Bits · Shiny Text',
    name: 'Metallic Shimmer Sweep Typography Skill',
    tagline: '钛银 / 青瓷高光扫过标题文字：纯 CSS background-clip 零 JS 消耗',
    testedScenario: '用于活动横幅核心标题、年度精选徽章大字与暗色模块眉题。',
    measuredOutcome: '纯 CSS background-position 平移循环，对比度柔和无刺眼霓虹色。',
    pitfallTip: '禁止用高饱和彩虹七彩跑马文字，务必使用同色系高光扫光（银/白或青瓷/冰白）。',
    installCmd: 'claude "用 background-clip: text + background-position 线性 sweep 实现钛银扫光文字"',
    compatibility: ['Claude Code', 'Cursor', 'Cline'],
    demoKind: 'shiny-text',
    briefPoints: [
      '扫光斜角采用 110deg，符合自然光从左上方斜射的视觉习惯。',
      '降级模式保持纯高对比静态前景字。',
    ],
  },
  {
    id: 'skill-dual-marquee',
    slug: 'horizontal-marquee-infinite',
    category: 'scroll',
    categoryLabel: '滚动叙事与视差',
    engineLabel: 'GPU Track Loop',
    sourceRef: 'Magic UI · Marquee',
    name: 'Infinite Dual-Track Ecosystem Marquee Skill',
    tagline: '正反双轨无缝横向跑马灯：鼠标悬停立即暂停，优雅陈列十余个模型与生态标志',
    testedScenario: '用于模型支持矩阵墙、开源兼容客户端列表与评价滚动展示带。',
    measuredOutcome: '通过双倍克隆节点 + translateX(-50%) 实现物理无缝衔接，hover 即停。',
    pitfallTip: '必须实现悬停暂停（animation-play-state: paused），方便读者看清文字或点击链接。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/marquee"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'marquee',
    briefPoints: [
      '双轨方向相反可降低整面墙同向高速滑动带来的视觉疲劳。',
      '速度建议设为 18s–26s 慢速均匀漂移，边缘可叠加 mask-image 渐隐。',
    ],
  },
  {
    id: 'skill-split-compare',
    slug: 'before-after-split-curtain',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Clip Curtain',
    sourceRef: 'Aceternity · Compare',
    name: 'Before / After Interactive Split Curtain Skill',
    tagline: '可拖动卷帘滑块对照：一帧之内同时对比重构前与重构后的界面及评测指标',
    testedScenario: '用于前端视觉改版对照、图片超分对比与本体护栏拦截效果演示。',
    measuredOutcome: '零第三方库依赖，原生 range 滑杆 + 绝对定位百分比遮罩丝滑跟手。',
    pitfallTip: '记得给左侧裁切层内文字加上 whitespace-nowrap，防止拖动时文字折行跳动。',
    installCmd: 'claude "实现支持键盘与滑块的 Before/After 卷帘对比卡组件"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'split-compare',
    briefPoints: [
      '比左右并排双图更直观，尤其适合像素级改版与画质前后对比。',
      '天然兼容键盘左右方向键微调对比比例。',
    ],
  },
  {
    id: 'skill-magnetic-btn',
    slug: 'magnetic-cta-button',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Pointer Attract',
    sourceRef: 'React Bits · Magnet',
    name: 'Magnetic Pointer Attract CTA Button Skill',
    tagline: '主要行动按钮随鼠标产生柔和磁吸牵引位移：赋予关键按钮触手可及的实体阻尼',
    testedScenario: '用于作品集预约按钮、关键下载 CTA 与交互展厅核心触发按钮。',
    measuredOutcome: '最大牵引半径死锁 ±14px，离开热区 150ms 弹性回正，绝不偏离点击区域。',
    pitfallTip: '严禁把所有次要链接都做成磁吸，每屏最多仅限 1–2 个主 CTA。',
    installCmd: 'claude "实现牵引半径限制在 ±14px 内的 Magnetic CTA Button 微交互组件"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'magnetic-btn',
    briefPoints: [
      '阻尼系数建议 0.12–0.16，太高会“乱跑”让人点不到按钮。',
      '触屏设备上跳过悬停磁吸直接响应标准点击态。',
    ],
  },
  {
    id: 'skill-glitch-text',
    slug: 'cyber-glitch-rgb-text',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'RGB Slice Offset',
    sourceRef: '前端Wiki合集 · 故障 Glitch',
    name: 'Cyber RGB Slice Glitch Text Skill',
    tagline: '双色 RGB 错位瞬态故障文字：赋予黑客专题与版本突破声明强烈记忆点',
    testedScenario: '用于黑客松活动标题、安全漏洞警示横幅与深夜极客专题头图。',
    measuredOutcome: '仅使用两层 aria-hidden 错位伪影与 steps(2) 合成位移，零重排。',
    pitfallTip: '只可用于 <= 24 字符的强态度短标语，严禁叠加在长段落说明正文上。',
    installCmd: 'claude "实现双色 RGB 错位切片 Glitch 标题并强制支持 prefers-reduced-motion"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'glitch-text',
    briefPoints: [
      '错位位移控制在 ±2px，既保留科幻张力又保证中文或英文绝对可辨识。',
      '副伪影图层必须加 aria-hidden="true" 防止读屏器连读三次标题。',
    ],
  },
  {
    id: 'skill-liquid-button',
    slug: 'liquid-blob-jelly-buttons',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Scale & Clip Fill',
    sourceRef: '前端Wiki / 图鉴 · 液态果冻按钮',
    name: 'Liquid Blob Fill & Jelly Spring CTA Buttons',
    tagline: '滑过注水式色彩漫灌填充 + 按下瞬间横向拉宽纵向回弹的果冻按钮组合',
    testedScenario: '用于独立工具官网主 CTA 预约、版本下载与实验室闯关触发钮。',
    measuredOutcome: '仅驱动 transform translateY/scaleX/scaleY，点击反馈脆爽且 0 布局重排。',
    pitfallTip: '按钮外框必须 overflow-hidden 并锁死内文 z-10，禁止让内部跨层遮挡文字。',
    installCmd: 'claude "编写液态注水填充 + active 果冻形变回弹按钮组件"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'liquid-button',
    briefPoints: [
      '点按态 scale-x-110 + scale-y-90 仅持续 150ms，既有物理弹性又不显拖沓。',
      '悬停填充色务必保证浅深文字对比度均 >= 4.5:1。',
    ],
  },
  {
    id: 'skill-gradient-text-flow',
    slug: 'gradient-text-flow',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Gradient Text Clip',
    sourceRef: 'Magic UI · Animated Gradient Text',
    name: 'Animated Multi-Stop Gradient Flow Text Skill',
    tagline: '核心关键词内慢速流动的双色/三色微光渐变：帧率极稳且避免低俗七彩跑马灯',
    testedScenario: '用于开源工具发布宣言核心词、品牌 Slogan 高亮短语点缀。',
    measuredOutcome: 'background-clip: text + background-size: 200% auto，纯 CSS 线性平移零脚本开销。',
    pitfallTip: '仅高亮 2–4 个关键词，千万不要把整段介绍文全部渲染成流动渐变字。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/animated-gradient-text"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'gradient-text-flow',
    briefPoints: [
      '支持青瓷极光与琥珀暖铜双色系切换，克制而具有金属丝绸光泽。',
      '无障碍模式降级为纯高对比度单色实字。',
    ],
  },
  {
    id: 'skill-typewriter-stream',
    slug: 'typewriter-caret-stream',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Streaming Caret',
    sourceRef: 'Aceternity · Typewriter Effect',
    name: 'Typewriter Caret Streaming Text Effect Skill',
    tagline: '带柔和闪烁光标与自然节奏的打字机流式文本输出：专为 AI 对话与终端副标设计',
    testedScenario: '用于模型推理流式反馈展示框、CLI 执行输出日志与着陆页终端引导。',
    measuredOutcome: '光标仅做纯 opacity 脉冲闪烁，字符切片定时清理严格零内存泄漏。',
    pitfallTip: '切勿阻塞主交互表单；重要指令需配合一键「跳过并立即显示全文」或直接渲染核心值。',
    installCmd: 'claude "实现带柔和脉冲光标与无障碍直出降级的 AI 流式打字机组件"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'typewriter-stream',
    briefPoints: [
      '每字间隔 30ms–45ms 最接近真实 LLM 流式吐字观感。',
      '搭配等宽字体 tabular-nums 时命令行对齐整洁度最高。',
    ],
  },
  {
    id: 'skill-split-char-wave',
    slug: 'split-char-hover-wave',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Per-Char Stagger',
    sourceRef: 'React Bits · Split Text',
    name: 'Split-Char Hover Wave Typography Skill',
    tagline: '鼠标划过标题时单个字符按延迟级联做波浪式上浮回落：轻量极客字效',
    testedScenario: '用于个人独立站展示标题、创意工坊模块页眉与卡片触发词强调。',
    measuredOutcome: '绑定内联 --i * 22ms transition-delay 错峰偏移，无第三方 GSAP SplitText 重依赖。',
    pitfallTip: '仅限 <= 24 字符短标题逐字拆分，严禁把百字段落拆成上百个 span 节点。',
    installCmd: 'claude "用 inline-block span + 22ms 错峰延迟实现 React Bits 字符波浪上浮特效"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'split-char-wave',
    briefPoints: [
      '注意空格字符使用 \\u00A0 保留正常字距防止合并塌陷。',
      '仅变换 transform translateY 与文本色，0 布局跳动。',
    ],
  },
  {
    id: 'skill-shared-tab-pill',
    slug: 'shared-layout-tab-pill',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'FLIP Indicator',
    sourceRef: 'Framer Motion · layoutId Tab',
    name: 'FLIP Shared Layout Sliding Tab Indicator Skill',
    tagline: '导航或分段控件切换时高亮背景丝滑滑向目标项：响应 <= 250ms 的空间连贯感',
    testedScenario: '用于月度/年度切换栏、模型分类筛选器与工具栏模式开关。',
    measuredOutcome: '固定列宽容器 + translateX(idx * 100%)，在零第三方动画库下照样达到 FLIP 手感。',
    pitfallTip: '单页签文字务必加 whitespace-nowrap，确保滑块过渡期间文字不会两行换行。',
    installCmd: 'claude "用纯 GPU translateX 滑块实现 <= 220ms 丝滑分段控制切换条"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'shared-tab-pill',
    briefPoints: [
      '相比硬生生切换 bg-color，滑动底框让用户一眼看出状态从何而来、去向何方。',
      '移动端确保最小点击热区高度 >= 40px。',
    ],
  },
  {
    id: 'skill-button-ripple',
    slug: 'ripple-click-feedback',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'DOM Auto-GC',
    sourceRef: 'Material Design · Button Ripple',
    name: 'Point-Origin Click Ripple Wave Button Skill',
    tagline: '点击按钮或列表项时从指针落点向外扩散出的低透明度圆形水波纹',
    testedScenario: '用于表单提交、长列表动作按钮与无延时点按触感强化。',
    measuredOutcome: '基于指针相对坐标定位波纹圆心，620ms 动画结束立即从状态队列销毁节点。',
    pitfallTip: '限制同时残留水波纹 <= 4 个，避免连续高速点击造成节点堆积。',
    installCmd: 'claude "实现点击坐标扩散并自动清理 DOM 节点的水波纹按钮反馈组件"',
    compatibility: ['Claude Code', 'Cursor', 'Cline'],
    demoKind: 'button-ripple',
    briefPoints: [
      '与背景水面 Canvas 不同，此组件专门服务高密度功能按钮点击触觉。',
      '按钮本体加 overflow-hidden，文字稳居 z-10 之上。',
    ],
  },
  {
    id: 'skill-morph-icon',
    slug: 'morphing-icon-toggle',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'SVG Vector Morph',
    sourceRef: 'Lucide / Motion Icons',
    name: 'SVG Vector Morphing Icon State Toggle Skill',
    tagline: '菜单/关闭、播放/暂停、日/夜等 SVG 图标线条平滑形变过渡（180ms–260ms）',
    testedScenario: '用于抽屉开关按钮、媒体控制条与主题日夜切换触发钮。',
    measuredOutcome: '统一 24×24 viewBox 与等量路径节点，状态切换无需生硬闪烁替换。',
    pitfallTip: '图标按钮必须提供准确 aria-label 说明当前或目标语义，保障无障碍访问。',
    installCmd: 'claude "按 24x24 viewBox 统一坐标制作 菜单/关闭 与 播放/暂停 形变切换图标"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'morph-icon',
    briefPoints: [
      '汉堡菜单三横线直接 rotate(±45deg) 交叉变形，线条连贯性极高。',
      '支持深海蓝与暖琥珀状态色协同过渡。',
    ],
  },
  {
    id: 'skill-spring-tooltip',
    slug: 'floating-tooltip-spring',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'Origin Scale Spring',
    sourceRef: 'Radix UI / Motion Primitives',
    name: 'Damped Spring Floating Tooltip Bubble Skill',
    tagline: '悬停或聚焦时带微弱缩放与上浮阻尼弹性的信息提示气泡，对齐触发方向生长',
    testedScenario: '用于表单字段说明、校验状态徽标详解与缩略按钮操作提醒。',
    measuredOutcome: '锁定 transform-origin: bottom 并同时合成 opacity/scale/translateY，丝滑无闪现。',
    pitfallTip: '重要警告不能只藏在悬停 Tooltip 里，关键指引必须保证键盘 Focus 可达。',
    installCmd: 'claude "实现带 transform-origin 对齐与键盘可达性的阻尼弹性 Tooltip 组件"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'spring-tooltip',
    briefPoints: [
      '气泡带 200ms 轻柔阻尼浮起，移走后瞬间退场不滞留遮挡视线。',
      '移动端支持点击直接切换展示。',
    ],
  },
  {
    id: 'skill-copy-morph',
    slug: 'copy-success-morph',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: '1.5s State Lock',
    sourceRef: 'Vercel / Shadcn UI · Copy Morph',
    name: 'Clipboard-to-Checkmark Soft Glow Morph Skill',
    tagline: '点击复制代码或命令后图标平滑变为对勾并短暂呈现柔光确认，1.5s 防连点锁定',
    testedScenario: '用于命令行安装块、Prompt 模板卡片与代码段右上角复制操作。',
    measuredOutcome: '内置 1.5s 状态锁定机制防止用户狂点导致闪烁，视觉反馈明确且克制。',
    pitfallTip: '同时改图标与文字标签（「复制」→「已复制」），切勿只靠绿色颜色传递状态。',
    installCmd: 'claude "编写带 1.5s 防抖锁定与图标文字协同形变的 Vercel 风格 Copy Button"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'copy-morph',
    briefPoints: [
      '高对比翠绿柔光边框仅持续 1.5s，随后温和回落到中性线框态。',
      '内置 clipboard 异常兜底不抛未捕获错误。',
    ],
  },
  {
    id: 'skill-elastic-accordion',
    slug: 'elastic-accordion-expand',
    category: 'motion',
    categoryLabel: '微交互与文字动效',
    engineLabel: 'CSS Grid 0fr -> 1fr',
    sourceRef: 'Radix UI · CSS Grid 折叠',
    name: 'CSS Grid 0fr-to-1fr Elastic Accordion Skill',
    tagline: '用 grid-template-rows: 0fr -> 1fr 彻底告别 max-height 估算黑魔法，收放零跳帧',
    testedScenario: '用于网页端 FAQ 文档、API 参数折叠详情与多级说明手风琴。',
    measuredOutcome: '自适应任意段落字数真实高度展开，收回瞬间紧贴内容无空白等待延迟。',
    pitfallTip: '内部内容必须套一层 overflow-hidden 子 div；若要发公众号请转用 0-JS SVG 模板。',
    installCmd: 'claude "用 CSS grid-template-rows: 0fr -> 1fr 实现零跳帧弹性 FAQ 手风琴组件"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'elastic-accordion',
    briefPoints: [
      '完整绑定 aria-expanded 无障碍属性，支持任意屏幕尺寸内容自动折行自适应。',
      '动画时长 280ms ease-out，干脆不拖沓。',
    ],
  },

  // === 4. Scroll Storytelling & Parallax ===
  {
    id: 'skill-scroll-progress',
    slug: 'scroll-progress-hairline',
    category: 'scroll',
    categoryLabel: '滚动叙事与视差',
    engineLabel: 'scaleX Hairline',
    sourceRef: 'Motion Primitives · Scroll Progress',
    name: '2px Hairline Gradient Scroll Progress Bar Skill',
    tagline: '顶部 2px 极细渐变滚动阅读进度条：scaleX(0→1) 硬件合成绝不触发重排',
    testedScenario: '用于长篇深度评测文章、开发者文档阅读页与连载专栏顶部导览。',
    measuredOutcome: 'transform-origin 锁定 left 仅变更 scaleX，滚动全过程主线程 0 重排开销。',
    pitfallTip: '高度严格压在 2px–3px 极细线以内，禁止做成厚重彩条遮挡顶栏按钮。',
    installCmd: 'claude "用 transform scaleX + origin-left 实现顶部 2px 极细滚动进度条"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'scroll-progress',
    briefPoints: [
      '支持在站内模拟长文滚动并直接同步百分比进度或拖动测试条查看。',
      '可优先使用现代浏览器 CSS animation-timeline: scroll() 零 JS 方案。',
    ],
  },
  {
    id: 'skill-parallax-layers',
    slug: 'parallax-depth-layers',
    category: 'scroll',
    categoryLabel: '滚动叙事与视差',
    engineLabel: '3-Plane TranslateY',
    sourceRef: 'Aceternity · Parallax Scroll',
    name: 'Multi-Plane Scroll Depth Parallax Layers Skill',
    tagline: '前景、中景、背景按不同速率差垂直位移的轻量级视差叙事空间',
    testedScenario: '用于硬件/架构剖析专题、年度报告视觉引子与产品功能分层介绍。',
    measuredOutcome: '位移速率差严格控制在 20px–80px，绑定 passive 监听或 view() 时间线极轻快。',
    pitfallTip: '幅度过大会引发前庭眩晕且遮挡文本，前景正文字块位移比应接近 1.0。',
    installCmd: 'claude "实现前中背景三层速率差在 20px-80px 内的轻量视差滚动组件"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'parallax-layers',
    briefPoints: [
      '仅驱动 translateY 避免触发 layout，并随时兼容 prefers-reduced-motion 归零对齐。',
      '实测提供滚动滑竿即刻体验三层景深速率差对比。',
    ],
  },
  {
    id: 'skill-sticky-stack',
    slug: 'sticky-card-stack',
    category: 'scroll',
    categoryLabel: '滚动叙事与视差',
    engineLabel: 'Sticky Scale Dim',
    sourceRef: 'Apple / Framer · 叙事堆叠卡片',
    name: 'Apple-Style Sticky Card Stack Narrative Skill',
    tagline: '向下推进时后一张卡片平滑覆盖前一张，前一张同步微缩并变暗的层级叙事卡',
    testedScenario: '用于三步/四步核心工作流拆解、产品优势阶梯与病例防线闭环阐述。',
    measuredOutcome: '利用 position: sticky 配合 scale(1→0.90) 与 opacity 衰减，零高度重排。',
    pitfallTip: '堆叠张数建议 3–5 张为宜，且每张保留 16px–20px 顶部错落边距展示标题层次。',
    installCmd: 'claude "按 Apple 叙事堆叠卡规范编写带 scale 微缩变暗插值的 Sticky Deck"',
    compatibility: ['Claude Code', 'Cursor', 'Codex'],
    demoKind: 'sticky-stack',
    briefPoints: [
      '点按层级标签即可实时观察各阶卡片如何错层压低、聚焦最新主步骤。',
      '极其适合在长文中间替代单调的一二三无序列表。',
    ],
  },
  {
    id: 'skill-velocity-skew',
    slug: 'velocity-skew-gallery',
    category: 'scroll',
    categoryLabel: '滚动叙事与视差',
    engineLabel: '±4deg Skew Clamp',
    sourceRef: 'Hover.dev / Lenis · 速度倾斜',
    name: 'Scroll-Velocity Skew & Spring Snap Gallery Skill',
    tagline: '图片墙与展卡随滚动/滑动速度产生轻微倾斜（钳制 ±4deg）并在停滚后弹性回正',
    testedScenario: '用于作品集画廊长列表、模型实战案例横滑陈列墙的动态阻尼感加强。',
    measuredOutcome: '最大斜角死锁 ±4deg 内避免文字变形，停滑 150ms–220ms 内丝滑归零回正。',
    pitfallTip: '千万别用 ±15deg 夸张倾斜，文字会难以辨认；保持在 ±4deg 最显高级克制。',
    installCmd: 'claude "实现倾角钳制在 ±4deg 且停滑 200ms 自动归零的 Velocity Skew 画廊"',
    compatibility: ['Claude Code', 'Cursor', 'Cline'],
    demoKind: 'velocity-skew',
    briefPoints: [
      '支持直接点击模拟左划/右划速度冲量，观察卡片倾角生成与弹性回正全过程。',
      '仅驱动 skewX/skewY GPU 矩阵变化，不改变卡片实际宽高布局。',
    ],
  },
  {
    id: 'skill-curtain-reveal',
    slug: 'section-curtain-reveal',
    category: 'scroll',
    categoryLabel: '滚动叙事与视差',
    engineLabel: 'GPU clip-path',
    sourceRef: 'Motion Primitives · In View',
    name: 'Hardware-Accelerated Clip-Path Curtain Reveal Skill',
    tagline: '模块进入视口时遮罩层按 clip-path: inset(...) 干净利落向上揭开的极简入场',
    testedScenario: '用于页面核心引言区、年度报告数据模块入场与专题画册揭示。',
    measuredOutcome: '使用硬件加速 clip-path 裁切替代调整容器 height，过渡期间内部字体零重排。',
    pitfallTip: '首次渲染在首屏内的组件应直接处于揭开状态，不要让首屏读者干等动画播放。',
    installCmd: 'claude "用 clip-path: inset + IntersectionObserver 实现干净的模块遮罩揭开入场"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'curtain-reveal',
    briefPoints: [
      '点击按钮可反复收起/揭开观察底部裁切线顺滑展开效果。',
      '相比普通 opacity 淡入更具有“印刷品翻页揭幕”质感。',
    ],
  },

  // === 4. WeChat SVG Zero-JS Interactive Formats (8) ===
  {
    id: 'skill-wx-accordion',
    slug: 'wechat-svg-accordion-drawer',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: '0-JS SVG Animate',
    sourceRef: '135 / 96 编辑器 · 点击展开',
    name: '微信公众号 SVG 点击展开长图/解析抽屉',
    tagline: '零脚本原生 `<animate>` 交互：读者点一下标题或按钮，顺滑撑开隐藏解答与长文',
    testedScenario: '用于微信公众号技术文章的「点击看代码 Diff / 隐藏解析 / 拓展阅读」。',
    measuredOutcome: '完全绕过微信对 script 标签的拦截，iOS/Android 微信端实测点击即刻展开。',
    pitfallTip: '务必开启手机微信扫码预览真机实测，PC 后台编辑器有时不触发点击动画。',
    installCmd: 'claude "按微信公众号零 JS SVG 规范生成点击展开 height 变化的兼容 HTML 片段"',
    compatibility: ['微信公众号', '135/96编辑器', 'FreeLLM'],
    demoKind: 'wx-accordion',
    briefPoints: [
      '外层容器用 overflow:hidden 包裹，内部 svg animate height 从 0 撑开到目标高度。',
      '可用于放置隐藏 Prompt 模板，提升公众号文章完读率与点赞互动。',
    ],
  },
  {
    id: 'skill-wx-carousel',
    slug: 'wechat-svg-swipe-carousel',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: 'SVG Slide / Tap',
    sourceRef: '壹伴 / 96 微信 · 多图画廊',
    name: '微信公众号 SVG 多图点切 / 横滑画廊组件',
    tagline: '把多张步骤截图收进同一视窗左右切换：大幅压缩推文纵深、避免读者滑到手酸',
    testedScenario: '用于多模型对比榜单截图、Agent 4 步流程多屏分步展示。',
    measuredOutcome: '在微信公众号正文中实现“单屏多页”浏览体验，阅读跳出率明显降低。',
    pitfallTip: '多张图宽高比必须完全一致（如 16:9），否则切屏时上下高度会剧烈跳动。',
    installCmd: 'claude "生成微信公众号原生 SVG 左右点切多图画廊，保持严格 16:9 尺寸统一"',
    compatibility: ['微信公众号', '小墨鹰', 'FreeLLM'],
    demoKind: 'wx-carousel',
    briefPoints: [
      '每张图上传前先压缩到 300KB 以内，保证弱网手机秒开全部画廊帧。',
      '配合下方小圆点或箭头视觉指引，清晰暗示“可点击/可滑动”。',
    ],
  },
  {
    id: 'skill-wx-envelope',
    slug: 'wechat-svg-envelope-reveal',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: 'SVG Tap Mask',
    sourceRef: '135 互动 SVG · 拆封信函',
    name: '微信公众号 SVG 拆信封 / 翻页邀请函动效',
    tagline: '轻触火漆印或封口触发渐进拆封遮罩动画：为福利派发与专栏上线增加仪式感',
    testedScenario: '用于公众号文章末尾福利领取、AI 工具开源资料包兑换卡片。',
    measuredOutcome: '纯矢量路径平移 + 透明度渐变，零卡顿完成“合上 -> 开启”状态切换。',
    pitfallTip: '设定 restart="never" 防止重复狂点造成状态错乱。',
    installCmd: 'claude "编写微信公众号原生 SVG 点击拆开信封弹出邀请卡组件 (restart=never)"',
    compatibility: ['微信公众号', '135编辑器', 'FreeLLM'],
    demoKind: 'wx-envelope',
    briefPoints: [
      '封面层设为全透明点击热区，提高手指触控命中率。',
      '文字信息同样做可识别排版，不失真且加载快。',
    ],
  },
  {
    id: 'skill-wx-shutter',
    slug: 'wechat-svg-shutter-blinds',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: 'Stagger Blinds',
    sourceRef: '96 SVG 互动 · 百叶窗切图',
    name: '微信公众号 SVG 百叶窗错峰切图模板',
    tagline: '点击触发 5 条分栏错峰翻转切换 A/B 画面：直观对比「重构前 vs 重构后」大片感',
    testedScenario: '用于公众号视觉美化对比推送、Before/After 改造案例封面。',
    measuredOutcome: '每条叶片错开 35ms 依次翻转，产生极强的专业排版机构质感。',
    pitfallTip: '单图分条建议 4–6 条即可，分条过细在低分辨率微信缩略图里会显得碎。',
    installCmd: 'claude "按 5 列错峰延迟规范设计公众号百叶窗 A/B 翻牌切图对比组件"',
    compatibility: ['微信公众号', '96编辑器', 'FreeLLM'],
    demoKind: 'wx-shutter',
    briefPoints: [
      '适合搭配高对比度的深浅配色方案，翻面前后反差鲜明。',
      '可同步导出 GIF 作为外站图文配图，实现一稿双平台复用。',
    ],
  },
  {
    id: 'skill-wx-hotspot',
    slug: 'wechat-svg-architecture-hotspot',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: '0-JS Hotspot SMIL',
    sourceRef: '秀米 / 数英 · 局部热区标注',
    name: '微信公众号 SVG 架构图局部热区点击标注',
    tagline: '技术长文最实用第 1 名：点击系统架构图的不同节点，局部弹出对应参数与原理解释',
    testedScenario: '用于讲解医疗本体拦截链路、RAG 流程或模型网关拓扑时减少大段啰嗦文字。',
    measuredOutcome: '一套 SVG 架构图收纳 3–5 组节点详注，读者按需点看，完美契合极简技术排版。',
    pitfallTip: '热区按钮半径至少留足 44×44px 等效触控面积，避免手机端指尖误触。',
    installCmd: 'claude "生成微信公众号零 JS 架构图三节点局部热区 SVG SMIL 源码"',
    compatibility: ['微信公众号', '秀米SVG', 'FreeLLM'],
    demoKind: 'wx-hotspot',
    briefPoints: [
      '技术文选型首选：不喧宾夺主，又能让外行看主干、内行点细节。',
      '可直接点击下方「复制公众号 SVG」拿去草稿箱测试点击切换效果。',
    ],
  },
  {
    id: 'skill-wx-scratch',
    slug: 'wechat-svg-hold-scratch-reveal',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: 'Hold / Reveal SMIL',
    sourceRef: '小墨鹰 / 秀米 · 长按渐显',
    name: '微信公众号 SVG 长按渐显 / 刮卡答案揭晓',
    tagline: '手指长按指纹区或刮开涂层：模糊答案/福利码逐步显影，松手保留或复原',
    testedScenario: '用于先抛技术悬念问题、模型盲测猜猜乐或结尾福利暗号解锁。',
    measuredOutcome: '通过 SVG blur 滤镜过渡或遮罩 opacity 关键帧实现，无需一丁点 JS 代码。',
    pitfallTip: '长按交互在微信极少数旧安卓内核灵敏度不一，建议附带点击兜底路径。',
    installCmd: 'claude "编写微信公众号零 JS 长按渐显/刮开遮罩 SVG 交互模板"',
    compatibility: ['微信公众号', '秀米SVG', '135编辑器'],
    demoKind: 'wx-scratch',
    briefPoints: [
      '极简技术文里比花哨特效更克制：用一层黑白磨砂遮住关键结论即可。',
      '支持直接复制零 JS SVG 代码进草稿箱微调文案。',
    ],
  },
  {
    id: 'skill-wx-flip-lot',
    slug: 'wechat-svg-flip-quiz-lot',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: 'Tap Flip Card',
    sourceRef: '小墨鹰第7组 / 数英 · 翻牌抽签',
    name: '微信公众号 SVG 点击翻牌问答与抽签揭示',
    tagline: '先抛出直觉误区或测试题，读者点击卡片翻转揭示真实基准结论（先问后答）',
    testedScenario: '用于科普“DeepSeek 官方是不是永久免费”“为什么不能直接让 LLM 写库”等反常识对比。',
    measuredOutcome: '显著提高读者停留与互动好奇心，特别适合双面概念辨析。',
    pitfallTip: '正反面文字长度务必接近，避免翻转前后卡片高度塌陷跳动。',
    installCmd: 'claude "按零 JS SVG 规则生成先问后答双面点击翻牌交互模板"',
    compatibility: ['微信公众号', 'iPaiban Pro', 'FreeLLM'],
    demoKind: 'wx-flip-lot',
    briefPoints: [
      '在技术专栏替代枯燥小标题：把「问答 QA」直接做成可翻开的小纸牌。',
      '搭配极简黑白线条框，与「吃饭不刷郭同学」黑白极简版式零冲突。',
    ],
  },
  {
    id: 'skill-wx-danmaku',
    slug: 'wechat-svg-danmaku-stamp',
    category: 'wechat-svg',
    categoryLabel: '公众号 SVG 交互',
    engineLabel: 'Auto Track + Stamp',
    sourceRef: '小墨鹰第6/8组 · 弹幕与签章',
    name: '微信公众号 SVG 弹幕飘屏 + 实测认证签章',
    tagline: '自动横飘读者短评轨道 + 落章确认动画（技术文慎用装饰，专题彩蛋适用）',
    testedScenario: '用于季度盘点、年度模型榜结语彩蛋与读者互动话题精选墙。',
    measuredOutcome: '零 JS animateTransform 平移轨 + scale 落章动画，全端自动播放无需点。',
    pitfallTip: '选型红线：日常硬核技术长文慎用弹幕与雪花水滴，仅在专题或收尾彩蛋点缀。',
    installCmd: 'claude "生成含弹幕轨道与静态/落章认证印章的微信公众号原生 SVG 组件"',
    compatibility: ['微信公众号', '135/小墨鹰', 'FreeLLM'],
    demoKind: 'wx-danmaku',
    briefPoints: [
      '印章样式本身克制且有可信感，适合作为模型/架构「LAB VERIFIED」结语章。',
      '弹幕条数严格控制在 2–3 条以内，绝不遮挡正文核心文字。',
    ],
  },

  // === 5. Agent Efficiency, Security & Modular Architecture (5) ===
  {
    id: 'skill-context-mode',
    slug: 'mksglu-context-mode',
    category: 'ops',
    categoryLabel: '提效网格与安全',
    engineLabel: 'Token Distill',
    sourceRef: 'GitHub · mksglu/context-mode',
    name: 'mksglu/context-mode 上下文压缩插件',
    tagline: '将动辄 10 万 Token 的测试日志与网页 DOM 蒸馏为 1.8K 高密度摘要',
    testedScenario: '在大型 TypeScript 仓库跑完整单测与 Playwright 调试日志时接入实测。',
    measuredOutcome: 'Token 体积从 128,400 降至 1,780（节省 98.6%），免费额度翻倍耐用。',
    pitfallTip: '保留关键行号与报错栈顶 5 行，切勿把错误文件名一起折叠掉。',
    installCmd: 'claude plugin install mksglu/context-mode',
    compatibility: ['Claude Code', 'OpenCode', 'Codex'],
    demoKind: 'context',
    briefPoints: [
      '防止冗余日志冲散模型注意力，显著减少「越修越乱」。',
      '挂载 Gemini / DeepSeek 免费层时可大幅降低触发 TPM 限流概率。',
    ],
  },
  {
    id: 'skill-security-audit',
    slug: 'cloudflare-security-audit',
    category: 'ops',
    categoryLabel: '提效网格与安全',
    engineLabel: 'SAST Guardrail',
    sourceRef: 'Cloudflare · Security Audit Skill',
    name: 'Cloudflare Security Audit Guardrail Skill',
    tagline: '在提交 PR 前自动扫描密钥泄露、SQL 拼接与不安全链接并给出修复 Diff',
    testedScenario: '对含表单提交、外部链接渲染与数据库查询的全栈项目做发布前体检。',
    measuredOutcome: '10 秒内定位硬编码凭证与 XSS 风险点，并自动产出参数化修复方案。',
    pitfallTip: '将该 Skill 绑定到发布前必检清单，搭配本地 lint 形成双保险。',
    installCmd: 'npx skills add cloudflare/security-audit-skill',
    compatibility: ['Claude Code', 'Codex', 'Cursor'],
    demoKind: 'security',
    briefPoints: [
      '重点覆盖 API Key 泄露、未校验外部 URL 协议、越权读写与危险 HTML 注入。',
      '比纯人工肉眼 Review 更稳定，适合个人独立开发者自查。',
    ],
  },
  {
    id: 'skill-docx-craft',
    slug: 'anthropic-docx-craft',
    category: 'ops',
    categoryLabel: '提效网格与安全',
    engineLabel: 'Doc Pipeline',
    sourceRef: 'Anthropic · Official DOCX Skill',
    name: 'Anthropic DOCX / Executive Report Craft Skill',
    tagline: '把零散会议纪要与评测数据一键排版成高质感 Word / 汇报文档',
    testedScenario: '输入 Q4 免费模型评测草稿与零散数字，测试生成管理层汇报文档。',
    measuredOutcome: '自动构建 KPI 摘要卡、对比表格与目录层级，省去 45 分钟手工排版。',
    pitfallTip: '提前固定字体族、纸张边距与数字对齐规则，避免中英混排错位。',
    installCmd: 'npx skills add anthropics/skills --skill docx',
    compatibility: ['Claude Code', 'Codex', 'OpenCode'],
    demoKind: 'docx',
    briefPoints: [
      '技术负责人写架构评审、周报与模型选型汇报时的效率倍增器。',
      '可与本页免费模型基准 CSV 导出联动，自动生成月度评测报告。',
    ],
  },
  {
    id: 'skill-bento-grid',
    slug: 'bento-modular-telemetry',
    category: 'ops',
    categoryLabel: '提效网格与安全',
    engineLabel: 'Asymmetric Grid',
    sourceRef: 'Magic UI · Bento Grid',
    name: 'Bento Asymmetric Modular Showcase Grid Skill',
    tagline: '非对称 2/3 主卡 + 1/3 辅卡的 Bento 模块布局规范，告别呆板等宽四宫格',
    testedScenario: '用于产品特性总览页、个人作品集首屏核心卖点编排。',
    measuredOutcome: '主次权重一目了然，扫视聚焦效率明显优于平铺等高卡片墙。',
    pitfallTip: '单屏 Bento 模块不超过 4–5 块，且每块必须有清晰单一主题。',
    installCmd: 'npx shadcn@latest add "https://magicui.design/r/bento-grid"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'bento-grid',
    briefPoints: [
      '严控嵌套圆角一致性（外框 12px 则内层 8px），拒绝卡片套多级卡片。',
      '适合混合展示 1 个可交互模块 + 2–3 个量化指标。',
    ],
  },
  {
    id: 'skill-skeleton-blur',
    slug: 'skeleton-shimmer-blur-up',
    category: 'ops',
    categoryLabel: '提效网格与安全',
    engineLabel: 'Zero CLS Loader',
    sourceRef: '前端Wiki / 图鉴 · 骨架屏显影',
    name: 'Skeleton Shimmer & Progressive Blur-Up Loader',
    tagline: '骨架屏流光扫过 → 低清缩略图模糊上采样 → 锐利成图的三段式零 CLS 加载规范',
    testedScenario: '用于图文封面网格、模型评测长表异步首屏渲染时的防抖加载体验。',
    measuredOutcome: '严格锁定占位盒宽高比（aspect-video），累积布局偏移 CLS 降为 0.00。',
    pitfallTip: '骨架块数量不超过真实元素 1:1 映射，禁止在首屏堆几十行伪闪烁骨架条。',
    installCmd: 'claude "实现零 CLS 骨架屏微光 + Blur-Up 渐进加载占位组件"',
    compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
    demoKind: 'skeleton-blur',
    briefPoints: [
      '用 transform translateX 驱动高光条，绝不修改 background-position 触发重绘。',
      '与本展厅 ViewportLazyStage 搭配，长列表首屏感官速度极佳。',
    ],
  },
];

export const WECHAT_TECH_GUIDE = {
  ruleTitle: '公众号文章 vs 网页前端 · 选型铁律（2026-12-18 整理）',
  wechatRule: '微信禁用 JavaScript，交互必须靠零 JS SVG SMIL + 内联 CSS；网页重特效（粒子/毛玻璃/WebGL）仅能转 GIF 或留给站内展示。',
  recommendedFour: [
    '点击展开/收回（折叠长参数与代码 Diff）',
    '左右点切/横滑看图（多张架构图省版面）',
    '架构图局部热区标注（点部位弹参数细节）',
    '点击翻牌/遮罩揭示（先抛问题再揭答案）',
  ],
  cautionNote: '水滴、雪花、花哨弹幕适合轻松或节日选题；硬核技术文坚持黑白极简为主，慎用多余装饰动效。',
};

export function buildWeChatSvgSnippet(skill: Omit<TestedSkillShowcase, 'demoKind'>): string {
  const safeTitle = skill.name.replace(/[<>&]/g, '');
  const safeTag = skill.tagline.replace(/[<>&]/g, '');

  switch (skill.slug) {
    case 'wechat-svg-architecture-hotspot':
      return `<!-- ${safeTitle} · 可直接粘贴至公众号 SVG 源码 / 135 / iPaiban / 秀米工具（零 JS） -->
<svg viewBox="0 0 680 260" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:8px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
  <text x="24" y="34" font-size="13" font-weight="700" fill="#0F172A">架构图局部热区交互（点击节点切换参数注记）</text>
  <rect x="24" y="54" width="190" height="68" rx="6" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
  <text x="38" y="84" font-size="13" font-weight="700" fill="#0F172A">01 · 静态字典层</text>
  <text x="38" y="104" font-size="11" fill="#475569">点击右侧节点查看详情 →</text>
  <g style="cursor:pointer;">
    <rect x="245" y="54" width="190" height="68" rx="6" fill="#0F1824" stroke="#14B8A6" stroke-width="1.5"/>
    <text x="260" y="84" font-size="13" font-weight="700" fill="#FFFFFF">02 · SHACL 校验闸门 ✦</text>
    <text x="260" y="104" font-size="11" fill="#99F6E4">点此唤醒详情气泡</text>
    <animate attributeName="opacity" from="0.92" to="1" dur="0.2s" begin="click" fill="freeze"/>
  </g>
  <rect x="466" y="54" width="190" height="68" rx="6" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5"/>
  <text x="480" y="84" font-size="13" font-weight="700" fill="#0F172A">03 · 事务落库与双签</text>
  <text x="480" y="104" font-size="11" fill="#475569">零直接改库硬拦截</text>
  <g opacity="0">
    <rect x="24" y="144" width="632" height="92" rx="6" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
    <text x="40" y="176" font-size="14" font-weight="700" fill="#0F766E">热区已解锁：SHACL 约束毫秒级校验</text>
    <text x="40" y="202" font-size="12" fill="#334155">根据实时 eGFR 与用药禁忌自动拦截高危参数，不依赖大模型概率猜测。</text>
    <animate attributeName="opacity" from="0" to="1" dur="0.3s" begin="click" fill="freeze"/>
  </g>
</svg>`;
    case 'wechat-svg-hold-scratch-reveal':
      return `<!-- ${safeTitle} · 长按 / 点击渐显答案模板（零 JS） -->
<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;background:#0F172A;border-radius:8px;font-family:-apple-system,sans-serif;">
  <text x="28" y="42" font-size="12" fill="#5EEAD4">SECRET BENCHMARK REVEAL · 零 JS 渐显揭晓</text>
  <rect x="28" y="64" width="624" height="92" rx="6" fill="#1E293B" stroke="#334155"/>
  <text x="48" y="104" font-size="16" font-weight="700" fill="#FFFFFF">实测答案：DeepSeek 官网按量付费，免费需走硅基流动 / NIM / OR</text>
  <text x="48" y="132" font-size="12" fill="#94A3B8">整理来源：FreeLLM 实验室 2026-12 实测</text>
  <g style="cursor:pointer;">
    <rect x="28" y="64" width="624" height="92" rx="6" fill="#0B111A" stroke="#5EEAD4" stroke-dasharray="6 4"/>
    <text x="340" y="116" text-anchor="middle" font-size="14" font-weight="700" fill="#5EEAD4">轻触 / 长按此处移开磨砂遮罩揭晓结论</text>
    <animate attributeName="opacity" from="1" to="0" dur="0.55s" begin="click" fill="freeze" restart="never"/>
  </g>
</svg>`;
    case 'wechat-svg-flip-quiz-lot':
      return `<!-- ${safeTitle} · 先问后答点击翻牌揭示模板（零 JS） -->
<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:8px;font-family:-apple-system,sans-serif;">
  <rect x="24" y="24" width="632" height="172" rx="8" fill="#0F1B29"/>
  <text x="48" y="72" font-size="12" fill="#5EEAD4">ANSWER REVEALED · 基准实测结论</text>
  <text x="48" y="108" font-size="16" font-weight="700" fill="#FFFFFF">微信禁运行任何 JS，必须由纯 SVG SMIL + 内联 CSS 驱动交互</text>
  <text x="48" y="142" font-size="12" fill="#CBD5E1">技术长文推荐：点击展开 / 滑动看图 / 局部热区 / 点击揭示</text>
  <g style="cursor:pointer;">
    <rect x="24" y="24" width="632" height="172" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
    <text x="48" y="72" font-size="12" fill="#2563EB">QUESTION · 点击卡片翻转查看结论</text>
    <text x="48" y="112" font-size="17" font-weight="700" fill="#0F172A">为什么网页里的 Three.js / Canvas 特效不能直接搬进公众号？</text>
    <text x="48" y="148" font-size="12" fill="#64748B">点击任意位置揭开技术原因 →</text>
    <animateTransform attributeName="transform" type="scale" from="1 1" to="1 0" dur="0.32s" begin="click" fill="freeze" restart="never"/>
    <animate attributeName="opacity" from="1" to="0" dur="0.32s" begin="click" fill="freeze" restart="never"/>
  </g>
</svg>`;
    case 'wechat-svg-danmaku-stamp':
      return `<!-- ${safeTitle} · 自动弹幕轨道 + 认证落章动画（零 JS） -->
<svg viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;background:#101620;border-radius:8px;font-family:-apple-system,sans-serif;">
  <text x="24" y="34" font-size="12" fill="#5EEAD4">WECHAT SMIL · 自动弹幕飘屏 + 审核落章</text>
  <g>
    <text x="0" y="84" font-size="13" fill="#E2E8F0">「架构图加局部热区太省空间了！」  ·  「零 JS 秒过微信预览！」</text>
    <animateTransform attributeName="transform" type="translate" from="680 0" to="-560 0" dur="9s" repeatCount="indefinite"/>
  </g>
  <g transform="translate(500 124) rotate(-6)">
    <rect x="0" y="0" width="144" height="36" rx="4" fill="none" stroke="#F28B82" stroke-width="2"/>
    <text x="72" y="23" text-anchor="middle" font-size="12" font-weight="700" fill="#F28B82">LAB VERIFIED</text>
    <animateTransform attributeName="transform" type="scale" from="1.25" to="1" dur="0.45s" begin="0s" fill="freeze"/>
  </g>
</svg>`;
    default:
      return `<!-- ${safeTitle}: ${safeTag}（公众号零 JS SVG SMIL 模板，可直接进草稿测试） -->
<svg viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:8px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
  <rect x="24" y="24" width="632" height="192" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="44" y="60" font-size="12" font-weight="700" fill="#0F766E">0-JS WECHAT SVG · ${safeTitle}</text>
  <text x="44" y="96" font-size="14" fill="#0F172A">下方隐藏内容已就绪：点击覆盖卡片触发 SMIL 原生展开/揭示</text>
  <text x="44" y="128" font-size="12" fill="#475569">${safeTag}</text>
  <g style="cursor:pointer;">
    <rect x="24" y="24" width="632" height="192" rx="8" fill="#0F172A"/>
    <text x="340" y="114" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF">点击此处触发「${safeTitle}」SVG 交互</text>
    <text x="340" y="142" text-anchor="middle" font-size="12" fill="#94A3B8">纯原生 SVG &lt;animate&gt; · 零 JavaScript 脚本</text>
    <animate attributeName="opacity" from="1" to="0" dur="0.4s" begin="click" fill="freeze" restart="never"/>
  </g>
</svg>`;
  }
}

export function buildSkillMdDocument(skill: Omit<TestedSkillShowcase, 'demoKind'>): string {
  return `---
name: ${skill.slug}
description: ${skill.tagline}
category: ${skill.categoryLabel}
source_ref: ${skill.sourceRef}
---

# ${skill.name}

## 1. Trigger & Purpose
${skill.testedScenario}

## 2. Engineering Rules & Guardrails
- **Measured Benchmark**: ${skill.measuredOutcome}
- **Safety / Performance Redline**: ${skill.pitfallTip}
- **Compatibility**: ${skill.compatibility.join(', ')}

## 3. Implementation Checklist
${skill.briefPoints.map((p) => `- ${p}`).join('\n')}
- Always respect \`@media (prefers-reduced-motion: reduce)\` and use GPU-composited properties (\`transform\`, \`opacity\`) or bounded Canvas 2D loops.
`;
}

