export const SJ_STYLE_OPTIONS = [
  '涂鸦街头',
  '野性新野兽派',
  '赛博高科',
  '工业机能',
  '波普多巴胺',
  '国潮墨溅',
  '拍立得',
  '暗夜电影',
  '暖调杂志',
  '复古像素',
  '东方宋韵',
  '日系绘本',
  '瑞士极简',
  '极简清爽',
  '苹果 Bento',
];

export interface SjEffectItem {
  id: string;
  mappedSkillSlug: string;
  title: string;
  cat: 'liquid' | 'mask' | 'interact' | 'ambient';
  badge: string;
  spec: string;
  desc: string;
  stageClass: string;
  lockedPrompt: string;
}

export const SJ_EFFECTS: SjEffectItem[] = [
  {
    id: 'eff-ripple',
    mappedSkillSlug: 'ui-water-ripple',
    title: '水滴波纹扩散',
    cat: 'liquid',
    badge: '可点击交互',
    spec: '挂载位置：页面点击 / 按钮水波反馈 · CSS + JS',
    desc: '点击任意位置即可荡开真实水波同心圆，适合封面背景、点击反馈与禅意/科技感着陆页。',
    stageClass: 'bg-sj-primary-container/55',
    lockedPrompt:
      '[Skill: click-ripple-pond] 仅在指定容器内注入水滴下落与同心圆波纹扩散（仅动画 transform/opacity，pointer-events:none，不改动页面其余布局）。',
  },
  {
    id: 'eff-clouds',
    mappedSkillSlug: 'aurora-mesh-stage',
    title: '云彩流动变换',
    cat: 'ambient',
    badge: '局部氛围层',
    spec: '挂载位置：Hero 顶部 / 天空卡片 · 纯 SVG 60fps',
    desc: '多层柔光云朵错速漂移与呼吸变形，为旅游、亲子、户外或天气类页面注入轻盈空气感。',
    stageClass: 'bg-sj-secondary-container/45',
    lockedPrompt:
      '[Skill: layered-svg-clouds] 仅在指定区域背景层叠加两层柔光 SVG 云朵慢速漂移（支持 prefers-reduced-motion 静态降级）。',
  },
  {
    id: 'eff-plane-cutout',
    mappedSkillSlug: 'focus-blur-text-reveal',
    title: '飞机飞过镂空',
    cat: 'mask',
    badge: '镂空遮罩',
    spec: '挂载位置：主标题 / 品牌标语 · SVG + 遮罩路径',
    desc: '纸飞机划破巨型镂空大字并留下一道虚线航迹，极适合个人主页、旅行日记与新品发布头图。',
    stageClass: 'bg-sj-surface-low',
    lockedPrompt:
      '[Skill: plane-knockout-title] 仅在主标题层应用镂空描边文字 + 纸飞机虚线航迹飞过动画，不修改正文排版。',
  },
  {
    id: 'eff-metaball',
    mappedSkillSlug: 'liquid-blob-jelly-buttons',
    title: '液态融球气泡',
    cat: 'liquid',
    badge: 'Gooey 滤镜',
    spec: '挂载位置：加载态 / 悬浮气泡 · SVG 滤镜',
    desc: '两个光球靠近时像水银一样自然融合、分离时拉出粘连丝，自带高级实验感。',
    stageClass: 'bg-terminal-bg',
    lockedPrompt:
      '[Skill: gooey-metaball-orb] 仅在指定装饰位注入 SVG feGaussianBlur + feColorMatrix 液态融球动画。',
  },
  {
    id: 'eff-spotlight',
    mappedSkillSlug: 'border-beam-spotlight',
    title: '聚光灯镂空探照',
    cat: 'mask',
    badge: '随鼠标探照',
    spec: '挂载位置：暗色卡片 / 隐藏彩蛋 · CSS Mask',
    desc: '鼠标移上去像手电筒一样照亮底层暗藏的网格与几何图案，适合暗黑极客风与交互彩蛋。',
    stageClass: 'bg-terminal-bg',
    lockedPrompt:
      '[Skill: cursor-spotlight-mask] 仅在暗色卡片层启用随光标移动的聚光灯径向遮罩，默认居中照明。',
  },
  {
    id: 'eff-laser-border',
    mappedSkillSlug: 'conic-glowing-border',
    title: '激光流光描边',
    cat: 'ambient',
    badge: '流光边框',
    spec: '挂载位置：核心 CTA 按钮 / 会员卡片 · CSS Conic',
    desc: '一道高光沿组件边缘 360 度匀速巡航，不抢正文风头，却能一眼锁住用户注意力。',
    stageClass: 'bg-terminal-bg',
    lockedPrompt:
      '[Skill: conic-laser-border] 仅在指定按钮或卡片外框叠加 2px 旋转渐变流光描边，保持内部内容静止可读。',
  },
  {
    id: 'eff-holo-tilt',
    mappedSkillSlug: 'hologram-foil-card',
    title: '3D 炫彩全息卡',
    cat: 'interact',
    badge: '悬停 3D 倾角',
    spec: '挂载位置：作品集卡片 / 徽章 · 3D Perspective',
    desc: '随指针角度实时倾斜卡片并折射斜向高光，让普通卡片瞬间拥有实体收藏卡的质感。',
    stageClass: 'bg-sj-primary-container/40',
    lockedPrompt:
      '[Skill: 3d-holo-tilt-card] 仅在指定卡片启用 600px 透视悬停倾角反馈，离开后平滑回正。',
  },
  {
    id: 'eff-magnetic',
    mappedSkillSlug: 'magnetic-cta-button',
    title: '磁吸弹性按钮',
    cat: 'interact',
    badge: '悬停磁吸',
    spec: '挂载位置：主操作按钮 / 悬浮导航 · Transform',
    desc: '指针靠近时按钮会轻微被“吸”向光标，离开后弹性回位，手感极佳。',
    stageClass: 'bg-sj-surface-container',
    lockedPrompt:
      '[Skill: magnetic-pill-button] 仅对指定主操作按钮启用指针靠近磁吸微移与弹性回弹。',
  },
  {
    id: 'eff-confetti',
    mappedSkillSlug: 'interactive-confetti-burst',
    title: '彩带粒子爆破',
    cat: 'interact',
    badge: '点击爆破',
    spec: '挂载位置：提交成功 / 抽奖 / 打卡 · 轻量粒子',
    desc: '点击按钮瞬间炸出彩色几何纸屑并自然飘散，给用户满满的正向情绪回馈。',
    stageClass: 'bg-sj-secondary-container/40',
    lockedPrompt:
      '[Skill: click-confetti-burst] 仅在按钮点击瞬间在按钮中心触发 12 枚轻量几何彩带粒子散开并自动销毁。',
  },
  {
    id: 'eff-wave-type',
    mappedSkillSlug: 'split-char-hover-wave',
    title: '波浪文字扭曲',
    cat: 'mask',
    badge: '动态字效',
    spec: '挂载位置：品牌名 / 趣味标语 · Stagger CSS',
    desc: '每个字母按正弦相位错峰起伏，不用任何视频或 GIF 就能做出活泼的动态排版。',
    stageClass: 'bg-sj-primary-container/50',
    lockedPrompt:
      '[Skill: stagger-wave-text] 仅对指定短标题逐字施加错峰正弦上下波浪动画。',
  },
  {
    id: 'eff-glitch',
    mappedSkillSlug: 'cyber-glitch-rgb-text',
    title: '霓虹故障脉冲',
    cat: 'ambient',
    badge: '赛博微震',
    spec: '挂载位置：潮玩徽章 / AI 状态标 · Steps 动画',
    desc: '间歇性轻度像素错位与色差抖动，瞬间点亮 AI 工具、游戏或潮牌页面的街头科技感。',
    stageClass: 'bg-terminal-bg',
    lockedPrompt:
      '[Skill: subtle-rgb-glitch] 仅对指定徽章文字施加低频 2.8s 间歇性像素微震脉冲。',
  },
  {
    id: 'eff-constellation',
    mappedSkillSlug: 'magnetic-constellation',
    title: '星轨粒子连线',
    cat: 'liquid',
    badge: '拓扑连线',
    spec: '挂载位置：数据/知识库卡片背景 · SVG 节点',
    desc: '轻盈浮动的星点与虚线轨道彼此呼应，适合 AI 知识库、模型实验室与开发者工具。',
    stageClass: 'bg-sj-surface-low',
    lockedPrompt:
      '[Skill: svg-constellation-net] 仅在指定背景容器绘制轻盈浮动星点与虚线拓扑连线。',
  },
];

export const SJ_EFFECT_SLOTS = [
  'Hero 封面背景',
  '主标题动效层',
  '作品卡片悬停',
  '底部核心按钮',
  '数据看板装饰层',
];
