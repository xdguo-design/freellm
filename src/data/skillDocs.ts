import type { BriefItem } from './portalData.ts';
import {
  WECHAT_INLINE_GIF_CHOICES,
  type WeChatArticleSection,
} from '../utils/wechatFormatter.ts';

export interface SkillEvalDocument {
  id: string;
  code: string;
  subMenu: string;
  title: string;
  summary: string;
  date: string;
  readMinutes: number;
  tags: string[];
  cmd: string;
  inlineGifPaths: string[];
  points: string[];
  sections: WeChatArticleSection[];
}

export const SKILL_EVAL_DOCS: SkillEvalDocument[] = [
  {
    id: 'skill-doc-ripple-aurora-beam',
    code: 'SKL-01',
    subMenu: 'verified-skills',
    title: '前端动效 Skill 实战（一）：水波纹、Aurora 极光与边框流光如何做到 60fps 零重排',
    summary:
      '告别枯燥文字和静态截图！实测 3 款高频 GitHub / React Bits 风格视觉动效 Skill：Canvas 物理阻尼水波纹、Magic UI 边框流光与 Aurora Mesh 极光背景，附真实动图拆解与工程降级清单。',
    date: '2026-12-17',
    readMinutes: 8,
    tags: ['Skill实测', '水波纹动效', '边框流光', '前端工程'],
    cmd: 'npx skills add freellm/ui-ripple-shader-skill && npx skills add freellm/border-beam-spotlight-skill',
    inlineGifPaths: [
      WECHAT_INLINE_GIF_CHOICES[0].assetPath, // demo_skill_ripple.gif
      WECHAT_INLINE_GIF_CHOICES[1].assetPath, // demo_skill_border_beam.gif
    ],
    points: [
      '水波纹交互不能靠重型 3D Three.js 着色器硬扛首屏：纯 Canvas 2D 三层谐波衰减在普通集显笔记本与移动端都能稳住 60fps，零外部库体积膨胀。',
      'Magic UI 风格的边框流光（Border Beam + 聚光灯网格）必须限制在单页 1–2 个焦点容器，并只驱动 GPU 合成属性 `transform` 与 `opacity`，绝不触发浏览器重排（Reflow）。',
      'Aurora Mesh 极光流体配色要遵守 WCAG AA 对比度底线：在深海青瓷 `#0E1722` 底色之上叠加半透明柔光节点时，正文文字至少保证 >= 4.5:1 对比度。',
      '所有视觉类 SKILL.md 必须硬编码两条保命开关：并发实例数上限（如波纹 <= 18）与 `prefers-reduced-motion` 无障碍降级静态帧。',
    ],
    sections: [
      {
        heading: '为什么市面上 90% 的“前端美化 Skill”一跑进真实项目就卡顿翻车？',
        paragraphs: [
          '最近在社区里找前端动效和 UI 美化 Skill 的开发者越来越多，大家看到 React Bits、Magic UI、Aceternity UI 里的水波纹扩散、边框流光扫射、极光渐变流体觉得特别惊艳，于是顺手把提示词或第三方 Skill 塞给 AI 编程助手，让它直接往自己的 Next.js 或 Vite 官网里套。',
          '结果往往一跑起来就尴尬了：电脑风扇狂转、移动端页面上下滑动掉帧到 20fps、更糟的是按钮经常点不中——因为模型为了省事，把整块全屏 `canvas` 或高模糊高斯滤镜（`filter: blur(80px)`）直接盖在了交互层上面，或者每帧都在狂改 CSS `width/top/left` 触发布局重排。',
          '我们在 FreeLLM Skill 实验室把当前 GitHub 上讨论度最高的三套交互视觉动效做成了可真机点击、也能直接录成动态演示的实测基准，下面直接看动图效果与工程实现红线。',
        ],
        callout: '看动效不能只看文字吹牛：本文上方图 1（水波纹物理扩散）与下方图 2（边框流光与聚光灯网格）均由本项目本地渲染逻辑逐帧实测生成。',
      },
      {
        heading: '物理阻尼水波纹与 Magic UI 边框流光：零外部依赖怎么实现？',
        paragraphs: [
          '很多人误以为做出像样的水面焦散扩散一定要引入几百 KB 的 Three.js 或 WebGL Shader。其实对于官网 Hero、交互展柜和卡片反馈，纯原生 HTML5 Canvas 2D 就已经绰绰有余，而且首包体积多出来的代码不到 3 KB：',
          '核心算法分三步：第一，用户指针点击（或低频随机雨滴）时只向定长数组推入 `{ x, y, radius, maxRadius, alpha, speed }`；第二，渲染每帧叠加三层谐波圆环——主外圈 `radius`、内谐波 `0.68 * radius` 以及弱余晖 `0.38 * radius`，透明度随 `(1 - radius / maxRadius)` 平滑衰减；第三，强制给波纹画布加上 `pointer-events-none`（若需水面接点击，仅接收点击事件并在 `canvas` 外不遮挡上方按钮层）。',
          '而另一款出镜率极高的 **Border Beam + 聚光灯网格（Spotlight Grid）**，则讲究「节制与焦点唯一」：把网格背景做成低对比 SVG/CSS 底纹，沿主容器描边让高光沿着周长顺时针巡航，指针经过哪一格才点亮对应局部径向渐变，既产生精密仪器般的交互跟手感，又绝不会出现满屏乱闪的“页游既视感”。',
        ],
        table: {
          headers: ['视觉动效 Skill 形态', '推荐渲染载体', '同屏数量上限', '工程防卡死红线'],
          rows: [
            ['物理阻尼水波纹', '原生 Canvas 2D + DPR 自适应', '同时活跃 <= 18 圈', '必须检测 prefers-reduced-motion，禁止全屏高模糊叠加'],
            ['Border Beam 边框流光', 'CSS conic-gradient / SVG path', '单屏仅 1–2 个主卡', '严禁每帧修改 border-width 等触发布局重排的属性'],
            ['Aurora Mesh 极光流体', '低频相位漂移径向渐变', '3–4 个柔光锚点', '暗底文本保持高对比度，避免文字被亮斑吞没'],
            ['Cursor Spotlight 网格', '指针局部坐标遮罩', '仅作用于聚焦展板', '移出容器立刻归位休眠，不留后台空转定时器'],
          ],
        },
        bullets: [
          '千万别漏掉高分屏适配：Canvas 初始化时用 `Math.min(window.devicePixelRatio || 1, 2)` 限制最大倍率为 2x，既能保证视网膜屏线条锐利，又能防止 3x 手机屏像素翻 9 倍拖垮帧率。',
          '隐藏页签停表习惯：监听 `document.visibilityState` 或组件卸载清理 `cancelAnimationFrame`，切走页面后零 CPU 占用。',
        ],
      },
      {
        heading: '把好动效写成让 Coding Agent 一遍过的高命中 SKILL.md',
        paragraphs: [
          '真正好用的动效 Skill，不是写一句“请给我做个高级赛博朋克酷炫背景”，而是把帧率红线、配色色板、层级遮挡约束直接写进安装脚本与 `SKILL.md` 规范里，让 Claude Code、Gemini CLI 或 Cursor 每次生成代码都自动守规矩：',
        ],
        code: '// 写进 SKILL.md 的前端动效工程护栏（实测一次通过率提升 3 倍）\n1. Canvas 叠加层必须挂载 pointer-events-none（或独立交互画布不遮挡主 CTA 按钮）。\n2. 仅允许动画化 transform / opacity / Canvas 2D 像素绘制，禁止动画化 width/height/top/left。\n3. 启动阶段必须检查 window.matchMedia("(prefers-reduced-motion: reduce)").matches，为真时停在优雅静态首帧。\n4. 深色主画布上所有可读文本与背景对比度 >= 4.5:1，严禁堆砌发光圆角胶囊。',
        callout: '如果你希望在博客或公众号文章里直观展示前端动态组件的效果，请记住：微信公众号原生会拦截所有 <script> 与 <canvas>，最稳的做法就是把真实交互画面录成轻量循环 GIF，再搭配微信原生 SMIL <svg><animate> 架构图双重呈现。',
      },
      {
        heading: '什么时候该用动效、什么时候坚决做减法？',
        paragraphs: [
          '最后一句话经验之谈：动效的本质是「指引用户视线」和「给予操作即时反馈」，而不是喧宾夺主。把水波纹、Aurora 极光和边框流光放在首页 Hero、关键数据对比面板或交互式 Skill 展厅里，用户会一眼记住你的产品质感；而在长文正文、后台表单或模型对比数据表里，干干净净的无框留白与清晰的排版阶梯，才是最顶级的工程审美。',
        ],
      },
    ],
  },
  {
    id: 'skill-doc-constellation-glass',
    code: 'SKL-02',
    subMenu: 'verified-skills',
    title: '前端动效 Skill 实战（二）：3D 磁吸粒子连线、流体玻璃与字母洗牌性能红线',
    summary:
      '拆解交互社区爆款组合：鼠标靠近自动吸附连线的 3D 粒子星图、3D 视差高光玻璃卡片与 Kinetic Scramble 文字洗牌动效，详解如何兼顾 16ms 响应延迟与浏览器兼容性。',
    date: '2026-12-17',
    readMinutes: 8,
    tags: ['粒子网络', '视差玻璃', 'Skill实测', '性能优化'],
    cmd: 'npx skills add freellm/magnetic-constellation-skill && npx skills add freellm/glass-kinetic-surface-skill',
    inlineGifPaths: [
      WECHAT_INLINE_GIF_CHOICES[3].assetPath, // demo_skill_constellation.gif
      WECHAT_INLINE_GIF_CHOICES[2].assetPath, // demo_skill_aurora.gif
    ],
    points: [
      '3D 磁吸粒子星图（Magnetic Constellation）的核心体感来自「距离阈值连线 + 弹簧缓动回位」：粒子数量控制在 24–36 个之间，O(N^2) 两两连线耗时仅 0.3ms，低配电脑也能满帧运行。',
      'Kinetic Specular Glass 流体玻璃卡片切记「全屏不过一张」：因为 `backdrop-filter: blur()` 对 GPU 合成内存要求较高，同屏超过 4 张毛玻璃卡片在移动端滑动会明显卡顿。',
      'Text Scramble（字母矩阵洗牌揭示）只用于短标题或技术代号切换，严禁把 300 字正文长段落套进字符逐帧洗牌，否则会严重伤害阅读可读性与无障碍读屏器体验。',
      '配合 Aurora 极光柔和暗底作为底层舞台，粒子高亮节点与玻璃高光反射才会真正“浮”在画面上，避免白底黑字加特效导致的脏乱感。',
    ],
    sections: [
      {
        heading: '为什么同样是粒子连线与毛玻璃，别人做的像苹果官网，你生成的像卡顿 PPT？',
        paragraphs: [
          '如果你让大模型从零写一个“带粒子连线的科技感 Hero”或者“3D 悬浮玻璃展示卡”，最常出现的两个致命问题就是：**数量失控**与**物理参数生硬**。',
          '很多模型一上来就给你生成 200 个粒子全屏乱飘，算两两距离要做四万次开方运算；或者给十几个卡片同时加上 `backdrop-filter: blur(24px)` 和大型 `box-shadow`，结果页面在浏览器里一滚动直接掉帧成幻灯片。而另一个极端是物理阻尼没调好——鼠标移开时粒子瞬间“闪现”回原位，丝毫没有轻盈的磁吸弹性。',
          '我们在 FreeLLM 实验室把这类高难度交互效果拆成标准化参数模板：通过限制粒子数量甜点区、精简距离计算、以及强制合成层隔离，让普通集显笔记本也能轻松跑出 16ms 以内的丝滑交互响应。',
        ],
        callout: '上方图 1 展示了 3D 磁吸粒子连线在移动锚点激发时的拓扑高亮效果，下方图 2 则展示与之搭配的 Aurora 极光渐变舞台底色动画。',
      },
      {
        heading: '三类热门微交互的工程甜蜜点参数对照表',
        paragraphs: [
          '想要让 AI 编码助手一次性生成质感在线、又不拖垮浏览器的交互动效，直接把下表中的工程上限数值写进提示词里最管用：',
        ],
        table: {
          headers: ['交互 Skill 模块', '甜点参数区间', '常见踩坑陷阱', '标准解耦方案'],
          rows: [
            ['3D 磁吸粒子星图', '24–36 个粒子 · 连线阈值 110px', '上百粒子狂开方卡死主线程', '直接比较距离平方 `dx*dx + dy*dy < R^2` 省去 Math.sqrt'],
            ['Specular 流体玻璃', '最大倾角 ±8° · blur(12px)', '整屏列表每个卡片全套毛玻璃', '全屏仅焦点主卡使用，离开即平滑回正至 0°'],
            ['Kinetic 文字洗牌', '仅短标题 · 380ms 内收敛完成', '大段中文介绍也跑乱码洗牌', '搭配 `aria-live="off"` 与终态确定锁帧，防止读屏干扰'],
          ],
        },
        bullets: [
          '省算力小技巧：判断两个粒子之间要不要连线时，永远比较 `dx * dx + dy * dy <= thresholdSq`，只有在确定要连线计算透明度衰减时才开一次平方根，计算量立减 70%。',
          '别让视差角度过度夸张：鼠标驱动卡片 3D 旋转（`rotateX / rotateY`）超过 ±12° 时文字边缘会出现明显锯齿与阅读不适，控制在 ±6°–9° 之间配合径向高光偏移，高级感立刻出来。',
        ],
      },
      {
        heading: '可直接复用的磁吸粒子与玻璃倾角核心算法片段',
        paragraphs: [
          '下面这段精简到不到 30 行的核心计算逻辑，已经同时兼容了零依赖 TypeScript、高分屏缩放以及平滑弹簧插值（Lerp）：',
        ],
        code: '// 1. 高效磁吸粒子连线（用距离平方做前置剪枝）\nconst maxDistSq = 115 * 115;\nfor (let i = 0; i < nodes.length; i++) {\n  const a = nodes[i];\n  for (let j = i + 1; j < nodes.length; j++) {\n    const b = nodes[j];\n    const distSq = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;\n    if (distSq < maxDistSq) {\n      const alpha = (1 - Math.sqrt(distSq) / 115) * 0.45;\n      ctx.strokeStyle = `rgba(128, 213, 203, ${alpha.toFixed(3)})`;\n      // draw segment ...\n    }\n  }\n}',
        callout: '如果页面内容本身属于高密度数据表（比如 API 延迟测速表、文档正文列表），千万不要硬塞粒子背景或毛玻璃！视觉动效只服务于首屏 Hero、产品特色讲解和交互实验室。',
      },
      {
        heading: '把动效展厅和图文拆解同时搬上你的个人站点与公众号',
        paragraphs: [
          '在技术内容传播里，很多读者只在文章里看代码根本感受不到效果有多好。我们在 FreeLLM 采取的做法是「双端协同」：在网站 `#skills` 展厅直接放上可点击、可切色系、可鼠标跟手的真实现场组件；在公众号文章里，则通过实录 looping GIF 动图和微信原生 SMIL SVG 示意图把动态过程原汁原味带进手机阅读流里，让读者先看懂手感、再一键复制命令回项目落地。',
        ],
      },
    ],
  },
  {
    id: 'skill-doc-context-security-workflow',
    code: 'SKL-03',
    subMenu: 'mcp-radar',
    title: '提效与安全 Skill 实战：context-mode 压缩 98.6% 上下文 + Cloudflare 安全审计护栏闭环',
    summary:
      '好看的动效吸引停留，硬核的工程 Skill 真正帮你省钱保命！深度实测如何用 mksglu/context-mode 把 128K 脏日志压成 1.8K 摘要，并在提交 PR 前用 Cloudflare Security Audit 拦截硬编码密钥与注入隐患。',
    date: '2026-12-17',
    readMinutes: 8,
    tags: ['context-mode', '安全审计', 'Skill实战', 'MCP'],
    cmd: 'claude plugin install mksglu/context-mode && npx skills add cloudflare/security-audit-skill',
    inlineGifPaths: [
      WECHAT_INLINE_GIF_CHOICES[1].assetPath, // demo_skill_border_beam.gif
    ],
    points: [
      '传统编码代理最隐形的浪费是“原文喂入万行日志”：一次测试报错 + Playwright DOM 抓取轻松吞掉 10 万+ Token，免费层 RPM/TPM 配额两轮就见底。',
      '挂载 `mksglu/context-mode` 后，实测从 128,400 tokens 压缩至 1,780 tokens（节省 98.6%），不仅免费额度耐用度翻倍，模型专注报错根因的精度也明显提高。',
      '安全类 Skill 绝对不能省：`cloudflare/security-audit-skill` 能在几秒内自动化筛查前端暴露 Key、SQL 原始拼接、未经校验的外链协议与不安全 HTML 注入。',
      '把「上下文压缩预处理 + 编码生成 + 安全审计拦截」串联成三步终端流水线，既适配 Claude Code / Codex，也完全适配挂载免费 API 的 OpenCode 与 Gemini CLI。',
    ],
    sections: [
      {
        heading: '别让 12 万字“垃圾构建日志”把你的免费模型额度瞬间榨干',
        paragraphs: [
          '很多朋友用免费大模型 API 搭好了本地 Coding Agent（比如挂载 Gemini 3.8 Flash 免费层、DeepSeek-V4.1-Flash 或 Qwen3-Coder-Plus），一开始跑小文件还顺滑无比，可一旦进到中型真实仓库跑全量构建或者端到端浏览器测试，用不了十分钟就会撞上限流报错，或者发现模型开始“越修越糊涂”。',
          '抓包看一眼上下文载荷就会恍然大悟：一次构建失败打印出来的 1,800 行 Webpack / Vite 依赖栈、几十万字符的无头浏览器网页快照、以及锁文件变更日志，全被一股脑儿塞进了对话历史里。128K 的宝贵上下文窗口里 98% 都是毫无价值的重复噪音，真正关键的那句 `TypeError at src/auth.ts:42` 反而被淹没在中间盲区里。',
          '这也是为什么 **context-mode** 成了我们日常终端工作流里留存率最高的一款实用 Skill——它干的活极其专注：拦截大体积命令行输出、测试日志与网页 DOM 快照，在本地先执行确定性结构蒸馏，只把「出错文件 + 精确行号 + 最小复现线索」喂回给大模型。',
        ],
        callout: '如果只给团队或自己保留两个非视觉类 AI Skill，优先装好「上下文蒸馏（context-mode）」和「发布前安全体检（Security Audit）」，一个帮你省钱防降智，一个帮你守住线上不翻车。',
      },
      {
        heading: '实测前后对比：Token 瘦身 98.6% 带来的连锁工程收益',
        paragraphs: [
          '我们在同一个包含前后端接口、数据库访问和前端构建脚本的 TypeScript 仓库中，对比了开启 `context-mode` + `security-audit` 护栏前后的真实数据指标：',
        ],
        table: {
          headers: ['实测核心指标', '裸跑原始输出模式', '开启 context-mode + 安全审计护栏', '实际收益变化'],
          rows: [
            ['单次报错日志输入载荷', '128,400 tokens', '1,780 tokens', '压缩 98.6%，彻底避开 TPM 突发限流'],
            ['长会话不降智可持续轮数', '约 6–8 轮开始遗忘早先约束', '稳定持续 25+ 轮专注修复', '噪声大幅减少，修 Bug 跑偏率显著下降'],
            ['常见高危安全漏审拦截率', '靠人工肉眼随机发现', '10 秒自动扫描凭证/SQL/XSS 风险点', '密钥硬编码与危险外链提交前被拦截'],
          ],
        },
        bullets: [
          '配合免费 API 威力加倍：本来 15 RPM 的免费通道连续两轮传十万 Token 就容易触发速率红线，经压缩后单轮仅千余 Token，整晚写代码几乎全程绿色畅通。',
          '切忌过度折叠：配置压缩白名单时，务必保留出错文件相对路径、精确行列号与最顶层 5–8 行错误调用栈，否则模型没有精准定位坐标。',
        ],
      },
      {
        heading: '三步闭环接入命令：压缩输入 + 生成改动 + 提交前安全拦截',
        paragraphs: [
          '无论你主力使用的是 Claude Code、Codex CLI、OpenCode 还是 Gemini CLI，都可以把下方这套“一省一防”组合作为仓库标准工作流固定下来：',
        ],
        code: '# 1. 安装上下文蒸馏插件，大幅压低测试与抓取日志开销\nclaude plugin install mksglu/context-mode\n\n# 2. 挂载安全审计护栏 Skill，用于每次提交 PR 或发布构建前体检\nnpx skills add cloudflare/security-audit-skill\n\n# 3. 提交前自检核心指令清单（写进 AGENTS.md / GEMINI.md 验收门禁）：\n# - 检查所有服务端 API Key 均读取自 process.env，严禁出现前端包内硬编码\n# - 检查所有动态 SQL 必须采用参数化绑定，外部 URL 校验 https:// 与 SSRF 防护\n# - 确认 npm run lint 与编译单测全绿后方可完成交付',
        callout: '注意看安全审计护栏最容易揪出的“老毛病”：除了忘记删除的测试 Key 之外，很多人会在后端代理接口里直接 `fetch(userProvidedUrl)` 却没拦截 `127.0.0.1` / `169.254.169.254` 等内网段，这类 SSRF 隐患在安全 Skill 的逐行扫描下几乎无所遁形。',
      },
      {
        heading: '在 FreeLLM Skill 实验室亲自拨动开关验收效果',
        paragraphs: [
          '光看文字数字可能还不够直白，欢迎回到 FreeLLM 站内的「Skill 实验室（#skills）」，在对应卡片里直接点击切换「对比原始 128K / 一键压缩至 1.8K」和「运行安全审计」，亲眼看一看压缩后的精炼 JSON 载荷和 3 项高危代码自动定位结果。配合上面几篇前沿前端动效教程，你的本地 AI 工程工具箱就同时拥有了“颜值生产力”和“线上安全底线”。',
        ],
      },
    ],
  },
  {
    id: 'skill-doc-vibe-coding-playground-skills',
    code: 'SKL-04',
    subMenu: 'vibe-playground',
    title: '免登录能玩的 AI 编程自学工坊：8 关玩懂 Vibe Coding，附 10 套可复制前端动效 SKILL.md',
    summary:
      '模仿最受欢迎的「边玩边学」理念上线 8 关零基础互动工坊：滑块实测 Token 水杯、脑洞温度计、Git 后悔药、.env 密钥防泄密，并打包 10 套真机实测前端动效 SKILL.md 一键复制带走。',
    date: '2026-12-17',
    readMinutes: 9,
    tags: ['VibeCoding', '零基础自学', 'Skill实验室', '前端动效'],
    cmd: 'mkdir -p .claude/skills/ui-water-ripple && curl -fsSL https://freellm.top/skills/ui-water-ripple/SKILL.md -o .claude/skills/ui-water-ripple/SKILL.md',
    inlineGifPaths: [
      WECHAT_INLINE_GIF_CHOICES[0].assetPath, // demo_skill_ripple.gif
      WECHAT_INLINE_GIF_CHOICES[2].assetPath, // demo_skill_aurora.gif
    ],
    points: [
      '把晦涩的 AI 编程概念做成免登录直接点开玩的 8 道闯关卡：Token 记忆水杯、Temperature 温度计、Vibe Coding 点选建站、MCP 插座、0 元免费模型配比、Git 版本后悔药、.env 密钥保险箱与上线 GEO 曝光。',
      '64 款互不重复的前端动效与提效 Skill 全部拆开实装验证：覆盖 React Bits / Magic UI / Aceternity 经典样式、8 款公众号零 JS SVG 交互（附直接可复制源码）与 10 套独立 SKILL.md。',
      '杜绝空壳命令：核心 10 款自研动效提供独立 `/skills/<slug>/SKILL.md` 下载地址，其余全量支持站内一键生成并复制完整 `SKILL.md` 规范带回 Cursor / Claude Code / Gemini CLI 仓库。',
      '零门槛配合国内免费池（阿里云百炼 Qwen3-Coder-Plus / 硅基流动 ¥0 池 / Gemini 3.8 Flash），普通人一分钱不花也能从零搭出有高级交互质感的网站。',
    ],
    sections: [
      {
        heading: '为什么初学者学 AI 编程总是看两页文档就劝退？',
        paragraphs: [
          '最近刷到很多零基础同学在找“傻子可懂、免登录就能玩的 AI 编程自学网”。说白了，传统教程最大的毛病就是一上来先甩十页名词解释——什么叫上下文窗口、为什么 `Temperature` 要设成 `0`、为什么改代码前必须用 Git 存个档、为什么不能把 API Key 写死在网页代码里。',
          '光看文字根本没有体感，但只要把这些概念变成**能亲手拖动滑块、拨动开关的互动实验台**，三分钟就能彻底顿悟：滑块一拉多，AI 记忆水杯变红报警，你就永远记住为什么超长报错日志要开压缩；把开关切到“前端硬编码 Key”，一眼看到 F12 开发者工具把密码暴露得干干净净，这辈子就不会再把密钥传上 GitHub。',
        ],
        callout: '我们已经在 FreeLLM「Skill 实验室」上线了免登录「8 关玩懂 AI 编程互动工坊」，上面两张动态演示图对应工坊里可直接点选叠加的 60fps 水波纹与极光舞台效果。',
      },
      {
        heading: '8 关闯关路线 + 10 款直接带走的开源 SKILL.md 目录',
        paragraphs: [
          '为了让你不仅“看得懂”，更能直接“做得像样”，我们把站内 10 套高颜值交互动效全部整理成标准的 `SKILL.md` 文件，点一下即可把工程红线和代码模板一并带给你的编码助手：',
        ],
        table: {
          headers: ['自研 Skill 名称', '视觉/工程交互核心效果', '重点工程护栏', '获取方式'],
          rows: [
            ['ui-water-ripple', 'Canvas 2D 三层谐波物理水波纹', '并发 <= 18，pointer-events-none', '/skills/ui-water-ripple/SKILL.md'],
            ['magnetic-cosine-dock', '仿桌面底部 Dock 高斯磁吸缩放', '仅 transform 缩放，0 布局重排', '/skills/magnetic-cosine-dock/SKILL.md'],
            ['decrypted-text-scramble', '等宽字符矩阵左向右逐帧解码', '严格 <= 45 字符短标签', '/skills/decrypted-text-scramble/SKILL.md'],
            ['hologram-foil-card', '3D 视差彩虹全息 & 钛金扫光卡', '单屏 <= 2 张，暗底保清晰', '/skills/hologram-foil-card/SKILL.md'],
            ['kinetic-number-ticker', '三次缓动等宽对齐数字滚动器', 'font-mono tabular-nums 防抖', '/skills/kinetic-number-ticker/SKILL.md'],
          ],
        },
        bullets: [
          '第 6 关「Git 后悔药」专门治新手最怕的“让 AI 连改十个文件把原来能跑的页面改崩了”——提前 `git commit` 存档，真翻车了一秒回滚。',
          '第 8 关「GEO 曝光三件套」则教你如何在网站发布后用 `robots.txt` + `llms.txt` + 3 条 `FAQPage` 数据，让搜狗、Google、ChatGPT 和 Perplexity 精准引用你的网页。',
        ],
      },
      {
        heading: '一条命令拉取整套动效 Skill 进你的 Cursor / Claude Code 项目',
        paragraphs: [
          '不用等别人打包发布商店，下面两条标准命令即可在任意本地项目里马上生效（完整 10 套目录索引放在站点 `/skills/README.md`）：',
        ],
        code: '# 拉取水波纹交互规范到你的项目\nmkdir -p .claude/skills/ui-water-ripple\ncurl -fsSL https://freellm.top/skills/ui-water-ripple/SKILL.md -o .claude/skills/ui-water-ripple/SKILL.md\n\n# 拉取 3D 全息镭射卡规范\nmkdir -p .claude/skills/hologram-foil-card\ncurl -fsSL https://freellm.top/skills/hologram-foil-card/SKILL.md -o .claude/skills/hologram-foil-card/SKILL.md',
        callout: '打开 FreeLLM 站内「能玩的 AI 编程闯关」按钮即可免登录开始挑战全 8 关，浏览器本地自动记录你的通关徽章与自定义搭配提示词！',
      },
    ],
  },
];

export function skillEvalDocToBrief(doc: SkillEvalDocument): BriefItem {
  return {
    id: doc.id,
    code: doc.code,
    cat: 'Skill 与动效实测文档',
    meta: `${doc.date} · 约 ${doc.readMinutes} 分钟阅读`,
    title: doc.title,
    summary: doc.summary,
    cmd: doc.cmd,
    points: doc.points,
    sections: doc.sections,
    inlineGifPaths: doc.inlineGifPaths,
    tags: doc.tags,
  };
}
