let currentLang = 'zh';
let currentSkillCat = 'all';
let currentSkillSort = 'clicks';
let activeDemoAnim = null;

// Load persisted click counts from localStorage
const CLICK_KEY = 'freellm_skill_clicks_v3';
function loadClicks() {
  try { return JSON.parse(localStorage.getItem(CLICK_KEY) || '{}'); } catch (e) { return {}; }
}
function saveClicks(map) {
  try { localStorage.setItem(CLICK_KEY, JSON.stringify(map)); } catch (e) {}
}
const savedClicks = loadClicks();

const skillsData = [
  {
    id: 'cad-3d-gear',
    cat: '3d',
    clicks: savedClicks['cad-3d-gear'] || 4820,
    date: '2026-12-12',
    zh: {
      title: '3D 精密机械齿轮与涡轮生成 Skill',
      kicker: '3D & MECHANICAL CAD',
      desc: '通过参数化几何与 WebGL/Canvas 渲染规范，让 Agent 直接生成可交互旋转、带齿数/线框切换的 3D 机械模型组件。',
      prompt: '使用 3d-mechanical-cad skill，生成一个双啮合精密行星齿轮组件，支持线框/实体切换和转速滑块。',
      highlights: ['参数化渐开线齿轮与轴心对齐，无穿模', '支持实时旋转动画与线框 CAD 检视模式', '纯前端轻量零依赖，可直接嵌入产品官网或工业孪生页']
    },
    en: {
      title: '3D Mechanical Gear & Turbine Generator Skill',
      kicker: '3D & MECHANICAL CAD',
      desc: 'Parametric geometry & WebGL/Canvas rules enabling Agents to build interactive rotating 3D mechanical assemblies with wireframe controls.',
      prompt: 'Use 3d-mechanical-cad skill to generate an interlocking dual-gear mechanical assembly with wireframe toggle and RPM slider.',
      highlights: ['Parametric gear teeth & shaft alignment without clipping', 'Real-time rotation with CAD wireframe inspection mode', 'Zero-dependency frontend output ready for product pages or Digital Twins']
    },
    cmd: 'npx skills add freellm/skills --skill 3d-mechanical-cad',
    demoType: '3d-gear'
  },
  {
    id: 'ui-taste-polish',
    cat: 'ui',
    clicks: savedClicks['ui-taste-polish'] || 6390,
    date: '2026-12-10',
    zh: {
      title: '页面美化 Skill（Linear / Precision Tech 审美改造）',
      kicker: 'UI POLISH · TASTE SKILL',
      desc: '一键消灭“AI 味廉价模板”，自动重构间距节奏、1px 微光边框、高对比排版与信息层级。点进二级页直接看改造前后对比。',
      prompt: '加载 design-taste-frontend skill，把当前拥挤的旧版卡片重构成 Linear 风格的深色精密科技排版。',
      highlights: ['严格禁止紫粉彩虹渐变与嵌套重阴影', '统一 8px 栅格节奏、等宽数据字体与微光顶边', '改造前后效果一目了然，转化率与专业感显著提升']
    },
    en: {
      title: 'UI Polish Skill (Linear / Precision Tech Upgrade)',
      kicker: 'UI POLISH · TASTE SKILL',
      desc: 'Eliminates generic AI-slop templates by enforcing spacing rhythm, 1px specular borders, and sharp visual hierarchy. Open L2 for live Before/After.',
      prompt: 'Load design-taste-frontend skill and refactor this cluttered legacy card into a Linear-grade precision dark UI.',
      highlights: ['Bans cheap neon gradients and nested heavy shadows', 'Enforces 8px spacing rhythm & tabular monospace metrics', 'Instant visual lift shown side-by-side in the L2 demo']
    },
    cmd: 'npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend',
    demoType: 'before-after'
  },
  {
    id: 'motion-telemetry',
    cat: 'motion',
    clicks: savedClicks['motion-telemetry'] || 3910,
    date: '2026-12-13',
    zh: {
      title: '动态交互数据大屏 Skill（实时遥测与微动效）',
      kicker: 'DYNAMIC INTERACTIVE PAGE',
      desc: '专为算力监控、Agent 运行日志与金融行情打造，让 AI 直接生成带实时波形、状态呼吸灯与平滑过渡的动态交互页面。',
      prompt: '使用 motion-telemetry-ui skill，生成一个实时 Agent Token 吞吐量与延迟监控面板，带动态波形图。',
      highlights: ['60fps 轻量 Canvas 实时波形，不卡顿不占内存', '内置平滑状态切换与异常阈值高亮告警', '完美适配深色模式与响应式移动终端']
    },
    en: {
      title: 'Dynamic Telemetry Dashboard Skill (Live Motion UI)',
      kicker: 'DYNAMIC INTERACTIVE PAGE',
      desc: 'Built for compute monitors and Agent logs: generates live animated waveforms, KPI tickers, and smooth micro-interactions.',
      prompt: 'Use motion-telemetry-ui skill to build a live Agent token throughput and latency monitor with streaming waveforms.',
      highlights: ['Smooth 60fps lightweight Canvas waveform rendering', 'Live threshold alerts and tabular numeric updates', 'Responsive dark-first layout out of the box']
    },
    cmd: 'npx skills add freellm/skills --skill motion-telemetry-ui',
    demoType: 'telemetry'
  },
  {
    id: '3d-twin-topology',
    cat: '3d',
    clicks: savedClicks['3d-twin-topology'] || 2740,
    date: '2026-12-11',
    zh: {
      title: '3D 空间拓扑与数字孪生节点 Skill',
      kicker: '3D TOPOLOGY & DIGITAL TWIN',
      desc: '自动生成等轴测 3D 机房/工厂节点拓扑与发光数据连线，把 OWL/RDF 实体关系与实时 IoT 状态直观呈现在网页中。',
      prompt: '使用 3d-twin-topology skill，绘制一个 3D 等轴测 Agent VPS 集群与数字孪生数据流拓扑图。',
      highlights: ['自动计算等轴测投影与动态数据包脉冲动画', '支持点击节点查看实时负载与 RDF 语义标签', '适合架构演示、工业孪生和 SaaS 官网首屏']
    },
    en: {
      title: '3D Isometric Topology & Digital Twin Skill',
      kicker: '3D TOPOLOGY & DIGITAL TWIN',
      desc: 'Generates isometric 3D server/factory node topologies with animated data packets, bridging OWL/RDF graphs and live IoT state.',
      prompt: 'Use 3d-twin-topology skill to render an isometric 3D Agent VPS cluster and Digital Twin dataflow graph.',
      highlights: ['Isometric projection with animated packet pulses', 'Connects visual nodes to live metrics & RDF semantics', 'Ideal for architecture showcases and SaaS hero sections']
    },
    cmd: 'npx skills add freellm/skills --skill 3d-twin-topology',
    demoType: '3d-topo'
  }
];

const sevenToolsData = {
  amp: {
    kicker: 'TOOL 01 / SOURCEGRAPH · DETACHED TEAM AGENT',
    arch: 'Team Threads · CLI & VS Code',
    zh: {
      name: 'Amp（Sourcegraph 出品）',
      summary: '主打“合上笔记本也能继续后台跑”与“团队可共享 Thread 链接”的工程级编程 Agent。用 Dial 档位（low / medium / high / ultra）替代繁琐选模型，支持 AGENTS.md 项目规范与 MCP 扩展。',
      steps: [
        '运行安装脚本后，执行 <code>amp login</code> 完成认证（支持 Hobby 免费档或绑定自有订阅）。',
        '进入项目目录执行 <code>amp</code>，首条消息前按 <code>Ctrl+S</code> 在 Dial 上选档位（low/medium/high/ultra）。',
        '在仓库根目录创建 <code>AGENTS.md</code> 写入构建命令与代码规范，MCP 配置写入 <code>~/.config/amp/settings.json</code>。',
        'CI/脚本自动化可用非交互模式 <code>amp --execute "任务描述"</code>。'
      ],
      pilot: '在模型提供商设置中选 Google AI Ultra 浏览器登录，推荐用 Gemini 4 Hydrogen 跑日常开发，Carbon 跑疑难排查。'
    },
    en: {
      name: 'Amp (by Sourcegraph)',
      summary: 'Built around detached server-side execution ("send prompt, close laptop") and shareable team threads. Uses a Dial (low/medium/high/ultra) plus AGENTS.md and MCP servers.',
      steps: [
        'Install CLI and run <code>amp login</code> to authenticate.',
        'Run <code>amp</code> inside your repo; press <code>Ctrl+S</code> before your first message to choose a Dial mode.',
        'Add project rules in <code>AGENTS.md</code> and configure MCP servers in <code>~/.config/amp/settings.json</code>.',
        'Use <code>amp --execute "prompt"</code> for one-shot CI/CD automation.'
      ],
      pilot: 'Select Google AI Ultra in provider settings via browser OAuth; pick Gemini 4 Hydrogen for daily coding or Carbon for deep debugging.'
    },
    install: 'curl -fsSL https://ampcode.com/install.sh | bash\n# 或: npm install -g @sourcegraph/amp',
    usage: 'amp login\namp\namp --execute "Add error handling to API routes"'
  },
  fx: {
    kicker: 'TOOL 02 / VERCEL LABS · ZIG NATIVE 6.3 MiB CLI',
    arch: 'Zig Native · Embeddable · 10µs Start',
    zh: {
      name: 'fx（Vercel Labs 出品）',
      summary: '用 Zig 编写的极速原生 Coding Agent（仅 6.3 MiB、10 微秒冷启动）。不抢占全屏 TUI，直接写入普通终端滚动历史，专为脚本编排、CI 管道与嵌入式 libfx 库设计，原生对接 Vercel AI Gateway 与懒加载 MCP。',
      steps: [
        '一行脚本安装后执行 <code>fx login</code>（或直接配置 <code>AI_GATEWAY_API_KEY</code>）。',
        '在脚本或 CI 中用 <code>fx ask --json</code> 获取结构化 JSON 输出，便于流水线解析。',
        '在交互壳中执行 <code>/mcp add --transport http exa https://mcp.exa.ai/mcp</code>，自动写入 <code>~/.fx/mcp.json</code> 且按需懒加载工具。',
        '支持通过 <code>fx acp</code>（Agent Client Protocol）挂载到任意编辑器。'
      ],
      pilot: '支持 Google AI Ultra 试点直连，同时免费 Vercel 账号即可配合 AI Gateway 体验零门槛免费模型。'
    },
    en: {
      name: 'fx (by Vercel Labs)',
      summary: 'Open-source Zig native coding agent (6.3 MiB binary, 10µs cold start). Writes to normal terminal scrollback instead of hijacking the screen; built for scripting, CI, ACP, and lazy MCP discovery.',
      steps: [
        'Install and run <code>fx login</code> (or export <code>AI_GATEWAY_API_KEY</code>).',
        'Use <code>fx ask --json "summarise failing tests"</code> for structured CI/script pipelines.',
        'Add MCP servers via <code>/mcp add</code> (saved to <code>~/.fx/mcp.json</code> with lazy tool discovery).',
        'Connect editors over Agent Client Protocol using <code>fx acp</code>.'
      ],
      pilot: 'Connect your Google AI Ultra plan directly in provider settings, or route through Vercel AI Gateway / Ollama.'
    },
    install: 'curl -fsSL https://fx.sh/setup.sh | bash',
    usage: 'fx login\nfx ask --json "summarise the failing tests"\n/mcp add --transport http exa https://mcp.exa.ai/mcp'
  },
  hermes: {
    kicker: 'TOOL 03 / NOUS RESEARCH · SELF-IMPROVING AGENT',
    arch: 'Autonomous · CLI / TUI / Desktop',
    zh: {
      name: 'Hermes Agent（Nous Research 开源）',
      summary: 'Nous Research 打造的开源自进化自主 Agent 框架，支持按需自我修改工具与工作流。原生支持 Windows（无需 WSL）、macOS Apple Silicon 桌面应用与 Android/Termux，兼容本地模型与云端多提供商。',
      steps: [
        'macOS/Linux 用一行 bash 安装；Windows 原生 PowerShell 直接跑 <code>install.ps1</code>。',
        '可从 Microsoft Store 或 macOS DMG 安装自包含桌面版 Hermes Desktop。',
        '在内置 Dashboard 终端或 CLI 中绑定推理提供商、本地模型或 Google AI Ultra 试点账号。',
        '支持自带 Gateway 模式，适合需要长期运行并持续沉淀个人工具链的进阶玩家。'
      ],
      pilot: '首批支持 Google AI Ultra 浏览器直连，无需手动拷贝 API Key 即可跑 Gemini 4 系列模型。'
    },
    en: {
      name: 'Hermes Agent (by Nous Research)',
      summary: 'Open-source self-improving autonomous agent framework with native CLI, TUI, Gateway, and Desktop apps on macOS, native Windows (no WSL required), and Android/Termux.',
      steps: [
        'Run the one-line installer on macOS/Linux or native PowerShell on Windows.',
        'Optionally install the self-contained Hermes Desktop app (macOS arm64 DMG / Windows MSIX).',
        'Connect local models, Nous Portal, or your Google AI Ultra plan in settings.',
        'Let Hermes build, test, review code, and extend its own tools.'
      ],
      pilot: 'Eligible in the Google AI Ultra pilot for dedicated Gemini 4 monthly allowance.'
    },
    install: 'curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash\n# Windows PowerShell:\niex (irm https://hermes-agent.nousresearch.com/install.ps1)',
    usage: 'hermes\nhermes gateway start'
  },
  omp: {
    kicker: 'TOOL 04 / STENCIL LABS · OH-MY-PI (RUST + TS)',
    arch: 'Full IDE-in-CLI · LSP + DAP',
    zh: {
      name: 'omp（oh-my-pi · 全副武装 IDE 级终端 Agent）',
      summary: '基于 Pi 衍生的「满配版」终端 Agent（5.5 万行 Rust 内核 + TypeScript 扩展），内置 32 个工具、14 个 LSP 语义操作和 28 个 DAP 调试器操作，支持 40+ 模型商。改名重构自动更新全项目引用，崩溃还能自动挂 lldb / dlv 调试。',
      steps: [
        '安装 omp 后，在项目目录直接启动 TUI，自动激活 TypeScript / Biome / Go 等 LSP 语言服务器。',
        'Skills 放在 <code>~/.omp/agent/skills/</code>（同时也兼容读取 <code>~/.agents/skills/</code>）。',
        '支持用 <code>omp --print "提示词" --thinking high --mode json</code> 跑自动化流水线。',
        '内置持久 Python / Bun 内核，代码执行时可反向回调 Agent 的 read / search 工具。'
      ],
      pilot: '针对不同模型深度调优了 diff 编辑格式，减少重试浪费 Token，接入 Gemini 4 表现稳定。'
    },
    en: {
      name: 'omp (oh-my-pi · IDE-Wired Terminal Agent)',
      summary: 'Batteries-included Pi fork on a 55k-line Rust core + TS extensions: 32 built-in tools, 14 LSP ops, 28 DAP debugger ops (lldb/dlv), persistent Python/Bun kernels, and 40+ providers.',
      steps: [
        'Install omp and run it in your repo with live LSP rename/diagnostics wired into every write.',
        'Store user skills in <code>~/.omp/agent/skills/</code> (also reads <code>~/.agents/skills/</code>).',
        'Use <code>omp --print "<prompt>" --thinking high --mode json</code> for one-shot workflows.',
        'Install Pi plugins seamlessly via <code>omp-pi-install</code>.'
      ],
      pilot: 'Benchmaxxed edit formats cut wasted diff retries when paired with Gemini 4.'
    },
    install: 'bun add -g @oh-my-pi/pi-coding-agent',
    usage: 'omp\nomp --print "Refactor auth module and run unit tests" --thinking high --mode json'
  },
  openclaw: {
    kicker: 'TOOL 05 / 7×24 PERSONAL AUTOMATION AGENT',
    arch: 'Always-On · Pi Core · IM Bot',
    zh: {
      name: 'OpenClaw（7×24 个人自动化「养龙虾」）',
      summary: '底层采用 Pi 作为 Agent 内核，主打 7×24 小时后台常驻并接入飞书、微信等聊天软件，定时帮你抓热点、跑脚本、整理日报、监控 VPS 与执行自动化任务。',
      steps: [
        '本地或 1GB 海外 VPS 上安装后运行 <code>openclaw onboard --install-daemon</code> 完成守护进程初始化。',
        '在 1GB 内存 VPS 上务必先加 2GB Swap，并将管理网关锁死在 <code>127.0.0.1</code> 通过 SSH 隧道访问。',
        '配置 Skills 技能包与定时任务，把低频琐事交给闲时免费模型，复杂任务路由给旗舰模型。',
        '现已纳入 Google AI Ultra 首批试点，可直接白嫖独立 Gemini 4 月度额度跑高难度任务。'
      ],
      pilot: '把 OpenClaw 绑定 Google AI Ultra 后，复杂推理用 Gemini 4 Neon/Carbon，轻量后台任务用 Gemini 3.5 Flash-Lite。'
    },
    en: {
      name: 'OpenClaw (24/7 Personal Automation Agent)',
      summary: 'Powered by the Pi agent core, built for always-on 24/7 personal automation connected to Feishu/WeChat/IM with scheduled tasks, Skills, and MCP.',
      steps: [
        'Install and run <code>openclaw onboard --install-daemon</code> on your Mac or low-cost VPS.',
        'On 1GB VPS, add 2GB Swap and bind gateway strictly to <code>127.0.0.1</code> behind an SSH tunnel.',
        'Attach Skills and route background jobs to low-cost/free models.',
        'Connect Google AI Ultra in provider settings for dedicated Gemini 4 monthly allowance.'
      ],
      pilot: 'Use Gemini 3.5 Flash-Lite for background cron jobs and Gemini 4 Carbon for hard tasks.'
    },
    install: 'brew install openclaw\n# Linux / VPS:\ncurl -fsSL https://openclaw.ai/install.sh | bash',
    usage: 'openclaw onboard --install-daemon\nssh -N -L 18789:127.0.0.1:18789 user@your-vps-ip'
  },
  opencode: {
    kicker: 'TOOL 06 / OPEN-SOURCE TERMINAL CODING AGENT',
    arch: 'Multi-Provider · Stealth Models · MCP',
    zh: {
      name: 'OpenCode（高口碑开源终端 Coding Agent）',
      summary: '目前社区体验最丝滑的开源终端编程 Agent 之一。v2.5+ 优化了多目录共享远程 MCP 单连接，不仅支持免费/匿名测试模型（Stealth），还原生支持 Google AI Ultra 浏览器登录直连 Gemini 4。',
      steps: [
        '安装启动后，在 Model Provider 设置里即可选择 Google AI Ultra、免费匿名模型或自建 agent2api 端点。',
        'v2.5+ 多个项目窗口同时打开时自动复用单个远程 MCP 连接，内存与延迟更稳。',
        '日常先用免费/匿名模型跑原型，遇到硬骨头一键切 Gemini 4 Carbon / Hydrogen 复盘 Diff。'
      ],
      pilot: '在 Provider 设置选 Google AI Ultra → 浏览器授权个人账号 → 选中 Gemini 4 Hydrogen 即可开跑。'
    },
    en: {
      name: 'OpenCode (Open-Source Terminal Coding Agent)',
      summary: 'Polished open-source terminal coding agent. v2.5+ shares one connection per remote MCP server across directories, tracks stealth free models, and supports Google AI Ultra OAuth.',
      steps: [
        'Launch OpenCode and open Model Provider settings to link Google AI Ultra, stealth free models, or your agent2api gateway.',
        'Share remote MCP servers across multiple open workspaces without connection bloat (v2.5+).',
        'Prototype on free/stealth models and switch to Gemini 4 Hydrogen/Carbon for heavy refactors.'
      ],
      pilot: 'Provider Settings → Google AI Ultra → Connect in browser → Select Gemini 4 Hydrogen.'
    },
    install: 'curl -fsSL https://opencode.ai/install | bash\n# 或: npm install -g opencode-ai',
    usage: 'opencode\nopencode models --free'
  },
  pi: {
    kicker: 'TOOL 07 / EARENDIL (MARIO ZECHNER) · MINIMAL HARNESS',
    arch: '4 Core Tools · 2.1× Lower Token Cost',
    zh: {
      name: 'Pi（极简 MIT 开源 Agent Harness 内核）',
      summary: '由 Mario Zechner 发起（现由 Earendil 维护，11.5 万+ Star），也是 OpenClaw 的底层核心。仅内置 4 个工具（read / write / edit / bash）和不足 1000 Token 的系统提示词；HarnessTax 实测在同等成功率下比 Claude Code 省 2.1 倍 Token。',
      steps: [
        '注意避坑：旧 npm 包 <code>@mariozechner/pi-coding-agent</code> 已废弃，请用官方脚本或新包 <code>@earendil-works/pi-coding-agent</code>（需 Node 22.19+）。',
        '在项目目录运行 <code>pi</code>，输入 <code>/login</code> 绑定 Google AI Ultra、API Key 或本地 <code>llama.cpp</code>。',
        '按需通过 <code>~/.agents/skills/</code> 与 <code>pi install</code> 自行拼装扩展能力。',
        '离线隐私党可设 <code>PI_OFFLINE=1 PI_TELEMETRY=0</code> 彻底静音零外联。'
      ],
      pilot: 'Pi 极短的系统提示词 + Google AI Ultra 独立 Gemini 4 额度，是目前性价比与 Token 利用率最高的天花板组合。'
    },
    en: {
      name: 'Pi (Minimalist MIT Coding Agent Harness)',
      summary: 'Created by Mario Zechner / Earendil (115k+ stars) and powering OpenClaw. Ships just 4 core tools (read, write, edit, bash) and a <1,000-token system prompt—benchmarking 2.1× cheaper than Claude Code at equal success.',
      steps: [
        'Install via <code>pi.dev/install.sh</code> or <code>@earendil-works/pi-coding-agent</code> (old @mariozechner package is deprecated).',
        'Run <code>pi</code> in your repo and type <code>/login</code> to connect Google AI Ultra, API keys, or local <code>llama.cpp</code>.',
        'Extend on demand via Agent Skills (<code>~/.agents/skills/</code>), TS extensions, or MCP.',
        'Use <code>PI_OFFLINE=1 PI_TELEMETRY=0</code> for zero-telemetry offline workflows.'
      ],
      pilot: 'Minimal system-prompt overhead stretches your Google AI Ultra Gemini 4 monthly allowance further than any heavy harness.'
    },
    install: 'curl -fsSL https://pi.dev/install.sh | sh\n# npm (Node 22.19+):\nnpm install -g --ignore-scripts @earendil-works/pi-coding-agent',
    usage: 'cd your-project && pi\n# 进入后输入 /login 选择 Google AI Ultra 或 llama.cpp\npi update'
  }
};

let radarItems = [
  {
    id: 'mksglu-context-mode', date: '2026-12-14', name: 'mksglu / context-mode',
    repo: 'https://github.com/mksglu/context-mode', license: 'ELv2',
    install_cmd: 'claude plugin marketplace add mksglu/context-mode && claude plugin install context-mode@context-mode',
    wechat_url: '', tags: ['99% 省上下文', 'Pi / omp / OpenCode'],
    zh: { summary: '通过本地沙箱 + SQLite FTS5 过滤工具原始输出，零遥测，兼容 Claude Code、Pi、omp、OpenCode、Gemini CLI 与 OpenClaw。' },
    en: { summary: 'Keeps raw tool output out of context using a local sandbox + SQLite FTS5. Zero telemetry; works with Claude Code, Pi, omp, OpenCode, and OpenClaw.' }
  },
  {
    id: 'cloudflare-security-audit-skill', date: '2026-12-14', name: 'cloudflare / security-audit-skill',
    repo: 'https://github.com/cloudflare/security-audit-skill', license: 'MIT',
    install_cmd: 'npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit',
    wechat_url: '', tags: ['Cloudflare 官方', '6 阶段安全审计'],
    zh: { summary: '将漏洞挖掘与独立证伪拆给不同子智能体执行，输出经 JSON Schema 校验的机器可读安全报告，显著压低 AI 误报。' },
    en: { summary: 'Splits vulnerability hunting and disproving across isolated subagents to produce schema-validated, machine-readable audit reports.' }
  },
  {
    id: 'koala73-worldmonitor', date: '2026-12-14', name: 'koala73 / worldmonitor',
    repo: 'https://github.com/koala73/worldmonitor', license: 'AGPL-3.0',
    install_cmd: 'MCP Endpoint: https://worldmonitor.app/mcp (Streamable HTTP)',
    wechat_url: '', tags: ['Streamable MCP', '全球态势孪生'],
    zh: { summary: '聚合地缘、航运咽喉、能源与市场风险的开源态势系统，提供标准 MCP 端点，让 Agent 实时接入全球宏观动态。' },
    en: { summary: 'Open-source situational awareness platform tracking geopolitics, shipping chokepoints, and markets via REST API and Streamable HTTP MCP.' }
  },
  {
    id: 'keygraphhq-shannon', date: '2026-12-14', name: 'KeygraphHQ / shannon',
    repo: 'https://github.com/KeygraphHQ/shannon', license: 'AGPL-3.0',
    install_cmd: 'npx @keygraph/shannon@latest setup',
    wechat_url: '', tags: ['AI 渗透测试', 'Proof-of-Exploit'],
    zh: { summary: '结合源码分析与真实漏洞利用验证，BYOK 自带密钥不经中转，支持 GitHub Actions / GitLab CI 持续扫描预发环境。' },
    en: { summary: 'Analyzes source code and executes real exploits against authorized staging targets; BYOK with GitHub Actions and GitLab CI support.' }
  }
];

function copyText(text, btn) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  const old = btn.textContent;
  btn.textContent = 'Copied ✓';
  setTimeout(() => { btn.textContent = old; }, 1300);
}
window.copyText = copyText;

function switchView(viewId, updateHash = true) {
  if (activeDemoAnim) { cancelAnimationFrame(activeDemoAnim); activeDemoAnim = null; }
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById('view-' + viewId);
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === viewId || (viewId === 'skill-detail' && b.dataset.view === 'skills'));
  });
  if (updateHash && viewId !== 'skill-detail') {
    try { history.replaceState(null, '', viewId === 'overview' ? '#' : '#' + viewId); } catch (e) {}
  }
  if (viewId === 'skills') renderSkills();
  if (viewId === 'peripherals') startTwinMini();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let activeSevenTool = 'amp';
function renderSevenTool(key) {
  activeSevenTool = key;
  const d = sevenToolsData[key];
  if (!d) return;
  const t = d[currentLang];
  document.querySelectorAll('#sevenToolTabs .chip').forEach(c => c.classList.toggle('active', c.dataset.tool === key));
  document.getElementById('stKicker').textContent = d.kicker;
  document.getElementById('stArch').textContent = d.arch;
  document.getElementById('stName').textContent = t.name;
  document.getElementById('stSummary').textContent = t.summary;
  document.getElementById('stInstall').textContent = d.install;
  document.getElementById('stUsage').textContent = d.usage;
  document.getElementById('stSteps').innerHTML = t.steps.map(s => `<li>${s}</li>`).join('');
  document.getElementById('stPilotTip').textContent = t.pilot;
  document.getElementById('stCopyInstall').onclick = function () { copyText(d.install, this); };
  document.getElementById('stCopyUsage').onclick = function () { copyText(d.usage, this); };
}

function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;
  let list = skillsData.filter(s => currentSkillCat === 'all' || s.cat === currentSkillCat);
  list = currentSkillSort === 'clicks'
    ? [...list].sort((a, b) => b.clicks - a.clicks)
    : [...list].sort((a, b) => b.date.localeCompare(a.date));
  grid.innerHTML = list.map((s, idx) => {
    const t = s[currentLang];
    const thumbSvg = s.demoType === '3d-gear'
      ? `<svg width="180" height="90" viewBox="0 0 180 90"><circle cx="66" cy="45" r="24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4"/><circle cx="66" cy="45" r="8" fill="#38bdf8" opacity="0.3"/><circle cx="114" cy="45" r="18" fill="none" stroke="#818cf8" stroke-width="2" stroke-dasharray="5 3"/><circle cx="114" cy="45" r="6" fill="#818cf8" opacity="0.3"/></svg>`
      : s.demoType === 'before-after'
      ? `<div style="display:flex;gap:10px;align-items:center;"><div style="width:68px;height:52px;background:#cbd5e1;border-radius:4px;border:2px solid #94a3b8;"></div><span style="color:#38bdf8;font-family:var(--font-mono);font-size:14px;">→</span><div style="width:82px;height:52px;background:linear-gradient(135deg,#131a2c,#0b0f19);border-radius:10px;border:1px solid #38bdf8;box-shadow:0 0 14px rgba(56,189,248,0.25);"></div></div>`
      : s.demoType === 'telemetry'
      ? `<svg width="210" height="72" viewBox="0 0 210 72"><polyline fill="none" stroke="#34d399" stroke-width="2" points="4,56 30,44 55,50 85,22 115,34 148,14 178,28 206,12"/></svg>`
      : `<svg width="190" height="84" viewBox="0 0 190 84"><polygon points="95,10 145,32 95,54 45,32" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="1.5"/><circle cx="95" cy="10" r="4" fill="#34d399"/><circle cx="145" cy="32" r="4" fill="#818cf8"/><circle cx="45" cy="32" r="4" fill="#38bdf8"/></svg>`;
    const cta = currentLang === 'zh' ? '进入二级效果页 (+1 点击) →' : 'Open L2 Live Demo (+1 Click) →';
    return `
      <article class="card clickable span-6" onclick="openSkillL2('${s.id}')">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
            <span class="card-kicker">#${idx + 1} · ${t.kicker}</span>
            <span class="click-badge">👁 ${s.clicks.toLocaleString()}</span>
          </div>
          <div class="skill-thumb">${thumbSvg}</div>
          <h3 style="margin-top:14px;">${t.title}</h3>
          <p>${t.desc}</p>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;">
          <span style="color:var(--cyan);font-weight:600;">${cta}</span>
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);">${s.date}</span>
        </div>
      </article>`;
  }).join('');
}

window.openSkillL2 = function (skillId) {
  const skill = skillsData.find(x => x.id === skillId);
  if (!skill) return;
  skill.clicks += 1;
  savedClicks[skill.id] = skill.clicks;
  saveClicks(savedClicks);
  const t = skill[currentLang];
  document.getElementById('l2Category').textContent = 'L2 LIVE SHOWCASE · ' + t.kicker;
  document.getElementById('l2Title').textContent = t.title;
  document.getElementById('l2Desc').textContent = t.desc;
  document.getElementById('l2Clicks').textContent = `👁 ${skill.clicks.toLocaleString()} clicks`;
  document.getElementById('l2Cmd').textContent = skill.cmd;
  document.getElementById('l2Prompt').textContent = t.prompt;
  document.getElementById('l2Highlights').innerHTML = t.highlights.map(h => `<li>${h}</li>`).join('');
  document.getElementById('l2CopyCmd').onclick = function () { copyText(skill.cmd, this); };
  switchView('skill-detail', false);
  mountL2Demo(skill.demoType);
};

function mountL2Demo(type) {
  const stage = document.getElementById('l2DemoStage');
  if (activeDemoAnim) { cancelAnimationFrame(activeDemoAnim); activeDemoAnim = null; }
  if (type === '3d-gear') {
    stage.innerHTML = `<canvas id="gearCanvas" width="680" height="250" style="max-width:100%;height:240px;"></canvas><div style="display:flex;gap:14px;align-items:center;margin-top:8px;font-family:var(--font-mono);font-size:12px;color:var(--ink-soft);"><label>RPM <input id="rpmRange" type="range" min="0" max="5" step="0.2" value="1.6" style="vertical-align:middle;accent-color:#38bdf8;" /></label><button type="button" class="ctrl-pill" id="wireToggle">Wireframe CAD</button></div>`;
    const cvs = document.getElementById('gearCanvas'), ctx = cvs.getContext('2d');
    let angle = 0, wire = false;
    document.getElementById('wireToggle').onclick = function () { wire = !wire; this.classList.toggle('active', wire); };
    function drawGear(cx, cy, r, teeth, rot, color) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i * Math.PI) / teeth, rad = i % 2 === 0 ? r + 10 : r - 4;
        ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.strokeStyle = color; ctx.lineWidth = 2;
      if (!wire) { ctx.fillStyle = color + '22'; ctx.fill(); }
      ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 4; k++) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * Math.PI / 2) * r * 0.72, Math.sin(k * Math.PI / 2) * r * 0.72); ctx.stroke();
      }
      ctx.restore();
    }
    function tick() {
      const speed = parseFloat(document.getElementById('rpmRange')?.value || '1.6');
      ctx.clearRect(0, 0, cvs.width, cvs.height); angle += 0.015 * speed;
      drawGear(235, 125, 64, 14, angle, '#38bdf8');
      drawGear(362, 125, 48, 10, -angle * 1.4 + 0.3, '#818cf8');
      drawGear(462, 125, 36, 8, angle * 1.75, '#34d399');
      ctx.fillStyle = '#9ca3b8'; ctx.font = '11px JetBrains Mono';
      ctx.fillText('PARAMETRIC 3-STAGE PLANETARY ASSEMBLY · LIVE WEB RENDER', 18, 22);
      activeDemoAnim = requestAnimationFrame(tick);
    }
    tick();
  } else if (type === 'before-after') {
    stage.innerHTML = `<div class="ba-wrap"><div class="ba-old"><div style="font-size:11px;font-weight:bold;color:#64748b;">BEFORE · 传统杂乱排版</div><h4 style="margin:6px 0;color:blue;text-decoration:underline;">超级AI免费模型导航站!!!</h4><p style="font-size:12px;margin:0 0 8px;">这里有很多模型免费用点击这里查看详情不要错过！！！</p><button style="background:red;color:yellow;border:2px outset #ccc;padding:4px 8px;">立即进入</button></div><div class="ba-new"><div style="font-family:var(--font-mono);font-size:10.5px;color:#38bdf8;letter-spacing:0.06em;">AFTER · TASTE PRECISION TECH SKILL</div><h4 style="margin:8px 0 6px;font-family:var(--font-display);font-size:18px;">Stealth Free Models · Live Radar</h4><p style="font-size:12.5px;color:#9ca3b8;margin:0 0 12px;">Real-time verified zero-cost endpoints with 1M context &amp; agent2api proxy commands.</p><span class="tag emerald">100% Free</span> <span class="tag cyan">OpenAI Compatible</span></div></div>`;
  } else if (type === 'telemetry') {
    stage.innerHTML = `<div style="width:100%;max-width:680px;"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px;"><div style="background:#0d1018;border:1px solid var(--border);padding:10px 12px;border-radius:10px;"><div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">TOKENS / SEC</div><div id="liveTps" style="font-family:var(--font-mono);font-size:20px;color:#34d399;font-weight:700;">142.8</div></div><div style="background:#0d1018;border:1px solid var(--border);padding:10px 12px;border-radius:10px;"><div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">AGENT2API LATENCY</div><div id="liveLat" style="font-family:var(--font-mono);font-size:20px;color:#38bdf8;font-weight:700;">218 ms</div></div><div style="background:#0d1018;border:1px solid var(--border);padding:10px 12px;border-radius:10px;"><div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">ACTIVE MCP TOOLS</div><div style="font-family:var(--font-mono);font-size:20px;color:#818cf8;font-weight:700;">6 / 6</div></div></div><canvas id="waveCanvas" width="680" height="160" style="width:100%;height:150px;display:block;"></canvas></div>`;
    const cvs = document.getElementById('waveCanvas'), ctx = cvs.getContext('2d');
    let t = 0;
    function drawWave() {
      t += 0.06; ctx.clearRect(0, 0, cvs.width, cvs.height); ctx.beginPath();
      for (let x = 0; x < cvs.width; x += 4) {
        const y = 80 + Math.sin(x * 0.025 + t) * 26 + Math.cos(x * 0.06 - t * 1.3) * 12;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2; ctx.stroke();
      if (Math.floor(t * 10) % 8 === 0) {
        const tps = document.getElementById('liveTps'), lat = document.getElementById('liveLat');
        if (tps) tps.textContent = (135 + Math.sin(t) * 18).toFixed(1);
        if (lat) lat.textContent = Math.round(210 + Math.cos(t) * 24) + ' ms';
      }
      activeDemoAnim = requestAnimationFrame(drawWave);
    }
    drawWave();
  } else {
    stage.innerHTML = `<canvas id="topoCanvas" width="680" height="240" style="max-width:100%;height:230px;"></canvas>`;
    const cvs = document.getElementById('topoCanvas'), ctx = cvs.getContext('2d');
    const nodes = [
      { x: 140, y: 120, label: 'IoT Sensor', c: '#34d399' },
      { x: 340, y: 65, label: 'OWL Ontology', c: '#38bdf8' },
      { x: 340, y: 175, label: 'RDF GraphRAG', c: '#818cf8' },
      { x: 540, y: 120, label: 'AI Agent Control', c: '#fbbf24' }
    ];
    let p = 0;
    function drawTopo() {
      p = (p + 0.015) % 1; ctx.clearRect(0, 0, cvs.width, cvs.height);
      [[0,1],[0,2],[1,3],[2,3]].forEach(([a, b]) => {
        const n1 = nodes[a], n2 = nodes[b];
        ctx.beginPath(); ctx.moveTo(n1.x, n1.y); ctx.lineTo(n2.x, n2.y);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(n1.x + (n2.x - n1.x) * p, n1.y + (n2.y - n1.y) * p, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8'; ctx.fill();
      });
      nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#0f1118'; ctx.fill(); ctx.strokeStyle = n.c; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#f3f5fa'; ctx.font = '12px JetBrains Mono'; ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + 34);
      });
      activeDemoAnim = requestAnimationFrame(drawTopo);
    }
    drawTopo();
  }
}

function startTwinMini() {
  const cvs = document.getElementById('twinMiniCanvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  let t = 0;
  function loop() {
    t += 0.05; ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x < cvs.width; x += 5) {
      const y = 80 + Math.sin(x * 0.03 + t) * 28;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#9ca3b8'; ctx.font = '11px JetBrains Mono';
    ctx.fillText('TURBINE_07 · TEMP: ' + (88 + Math.sin(t) * 4).toFixed(1) + '°C · OWL CHECK: PASS', 12, 20);
    activeDemoAnim = requestAnimationFrame(loop);
  }
  loop();
}

const wechatModal = document.getElementById('wechatModal');
function renderRadar() {
  const grid = document.getElementById('githubRadarGrid');
  if (!grid) return;
  grid.innerHTML = radarItems.map(item => {
    const t = item[currentLang] || item.zh;
    const wechatLink = item.wechat_url
      ? `<a href="${item.wechat_url}" target="_blank" rel="noopener" style="color:var(--emerald);font-weight:600;">${currentLang === 'zh' ? '📖 公众号看完整实操 →' : '📖 Full Guide on WeChat →'}</a>`
      : `<a class="open-wechat" style="color:var(--emerald);font-weight:600;">${currentLang === 'zh' ? '📖 公众号看完整实操 →' : '📖 Full Guide on WeChat →'}</a>`;
    const safeCmd = (item.install_cmd || '').replace(/'/g, "\\'");
    return `
      <article class="card span-4" data-kw="${(item.name + ' ' + t.summary).toLowerCase()}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="card-kicker">${item.date} · ${item.license}</span>
            <a href="${item.repo}" target="_blank" rel="noopener" style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);">GitHub ↗</a>
          </div>
          <h3>${item.name}</h3>
          <p>${t.summary}</p>
          <div class="tags">${(item.tags || []).map(tg => `<span class="tag cyan">${tg}</span>`).join('')}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-top:4px;">
          ${wechatLink}
          <button type="button" class="ctrl-pill" style="padding:3px 8px;font-size:10.5px;" onclick="copyText('${safeCmd}', this)">${currentLang === 'zh' ? '复制命令' : 'Copy CLI'}</button>
        </div>
      </article>`;
  }).join('');
  grid.querySelectorAll('.open-wechat').forEach(a => a.addEventListener('click', () => wechatModal.classList.add('open')));
}

function applyLanguage() {
  document.querySelectorAll('[data-zh][data-en]').forEach(el => {
    el.innerHTML = currentLang === 'zh' ? el.dataset.zh : el.dataset.en;
  });
  const s = document.getElementById('homeSearch');
  if (s) s.placeholder = currentLang === 'zh'
    ? '快速定位：OpenCode 匿名模型 / 华为积分 agent2api / WorkBuddy / Pi / Harness / 3D Skill / Figma MCP / OWL...'
    : 'Quick search: OpenCode stealth / Huawei agent2api / WorkBuddy / Pi / Harness / 3D Skill / Figma MCP / OWL...';
  renderSkills();
  renderSevenTool(activeSevenTool);
  renderRadar();
}

// Wire events
document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => switchView(el.dataset.go)));
document.getElementById('langToggle').addEventListener('click', function () {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  this.classList.toggle('active', currentLang === 'en');
  applyLanguage();
});
document.getElementById('wechatBtn').addEventListener('click', () => wechatModal.classList.add('open'));
document.getElementById('closeWechat').addEventListener('click', () => wechatModal.classList.remove('open'));
wechatModal.addEventListener('click', e => { if (e.target === wechatModal) wechatModal.classList.remove('open'); });

document.querySelectorAll('#skillCatFilter .chip').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('#skillCatFilter .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active'); currentSkillCat = btn.dataset.scat; renderSkills();
}));
document.querySelectorAll('#skillSort .chip').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('#skillSort .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active'); currentSkillSort = btn.dataset.sort; renderSkills();
}));
document.querySelectorAll('#sevenToolTabs .chip').forEach(btn => btn.addEventListener('click', () => renderSevenTool(btn.dataset.tool)));

function wireFilter(containerId, gridId, attr) {
  document.querySelectorAll(`#${containerId} .chip`).forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll(`#${containerId} .chip`).forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const val = btn.dataset[attr];
    document.querySelectorAll(`#${gridId} .card`).forEach(card => {
      card.style.display = (val === 'all' || card.dataset[attr] === val) ? '' : 'none';
    });
  }));
}
wireFilter('modelFilter', 'modelGrid', 'mcat');
wireFilter('agentFilter', 'agentGrid', 'acat');

const homeSearch = document.getElementById('homeSearch');
function filterHome() {
  const q = (homeSearch.value || '').trim().toLowerCase();
  document.querySelectorAll('#overviewGrid .card, #githubRadarGrid .card').forEach(c => {
    const hay = ((c.dataset.kw || '') + ' ' + c.textContent).toLowerCase();
    c.style.display = !q || hay.includes(q) ? '' : 'none';
  });
}
homeSearch.addEventListener('input', filterHome);
document.getElementById('clearHomeSearch').addEventListener('click', () => { homeSearch.value = ''; filterHome(); });

const ipCheckBoxes = document.querySelectorAll('#ipChecks input');
ipCheckBoxes.forEach(cb => cb.addEventListener('change', () => {
  const n = Array.from(ipCheckBoxes).filter(x => x.checked).length;
  const st = document.getElementById('ipStatus');
  st.textContent = n === 4 ? '4 / 4 ✓ Ready' : `${n} / 4`;
  st.className = n === 4 ? 'tag emerald' : 'tag amber';
}));
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy, b)));

// Fetch live JSON feed + init
fetch('/data/github-daily-radar.json?v=20261214')
  .then(r => r.ok ? r.json() : null)
  .then(d => { if (Array.isArray(d) && d.length) { radarItems = d; renderRadar(); } })
  .catch(() => {});

renderSkills();
renderSevenTool('amp');
renderRadar();

const validViews = ['overview','models','agents','skills','mcp','infra','peripherals'];
function syncFromHash() {
  const h = (location.hash || '').replace('#', '').trim();
  if (validViews.includes(h)) switchView(h, false);
}
window.addEventListener('hashchange', syncFromHash);
syncFromHash();
