import { AGENT_PLAYBOOKS_EXTRA_A } from './agentPlaybooksExtraA';
import { AGENT_PLAYBOOKS_EXTRA_B } from './agentPlaybooksExtraB';
import { PLAYBOOK_DEPTH } from './agentPlaybookDepth';

export type PlaybookCategory = 'ide' | 'cli' | 'web' | 'agent';

export interface PlaybookInstallStep {
  summary: string;
  platformNote: string;
  command?: string;
  visualType: 'desktop' | 'terminal' | 'browser';
  visualCaption: string;
  tips: string[];
}

export interface PlaybookPluginItem {
  name: string;
  purpose: string;
  required?: boolean;
}

export interface PlaybookPluginStep {
  summary: string;
  items: PlaybookPluginItem[];
  configSnippet?: string;
  configLabel?: string;
}

export interface PlaybookModelRec {
  scenario: string;
  model: string;
  reason: string;
  badge: string;
}

export interface PlaybookModelStep {
  summary: string;
  recommendations: PlaybookModelRec[];
}

export interface PlaybookFreeModelStep {
  summary: string;
  route: string;
  baseUrl?: string;
  configSnippet?: string;
  steps: string[];
  pitfall: string;
}

export interface AgentPlaybook {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  category: PlaybookCategory;
  officialUrl: string;
  heroImg: string;
  oneLiner: string;
  boundSeriesIds: string[];
  wechatKeywords: string[];
  /** 选型速览（深度字段）：适合谁 / 强项 / 短板 / 免费机制 / 国内可用性 / 核验日期 */
  audience?: string;
  strengths?: string[];
  limits?: string[];
  pricingNote?: string;
  chinaAccess?: string;
  lastVerifiedAt?: string;
  step1Install: PlaybookInstallStep;
  step2Plugins: PlaybookPluginStep;
  step3Models: PlaybookModelStep;
  step4FreeModel: PlaybookFreeModelStep;
}

const BASE_PLAYBOOKS: AgentPlaybook[] = [
  {
    id: 'trae',
    name: 'Trae（国内版 / 国际版）',
    shortName: 'Trae',
    badge: '国内免费 IDE',
    category: 'ide',
    officialUrl: 'https://www.trae.ai/',
    heroImg:
      'https://lf-static.traecdn.us/obj/trae-ai-tx/trae_website/static/image/value-01.628378d474.png',
    oneLiner: '字节出品的零门槛 AI IDE，界面像 VS Code、自带中文和免费内置模型，拖进文件夹就能直接建站预览。',
    boundSeriesIds: ['multi-agent-series'],
    wechatKeywords: ['trae', '国内', '零门槛', 'ide'],
    step1Install: {
      summary: '去官网按电脑系统下载安装包，一路下一步完成安装，登录账号即可直接开写。',
      platformNote: '支持 macOS（Apple Silicon / Intel）与 Windows 10/11；国内网络推荐下载 Trae CN 国内版，国际版可直连更多海外模型。',
      visualType: 'desktop',
      visualCaption: '官网下载安装包 → 双击安装 → 首次启动可一键导入 VS Code 配置与快捷键',
      tips: [
        '新手不要装在带中文或空格的系统目录里，避免命令行工具找不到路径。',
        '首次打开点击「Open Folder」，直接选中你放好 PRD.md 和 DESIGN.md 的空文件夹。',
        '国内版用手机号即可登录，不用折腾海外代理。',
      ],
    },
    step2Plugins: {
      summary: 'Trae 内置了 Builder 对话和实时预览，只需要补齐 3 个顺手的小插件就能大幅减少排版翻车。',
      items: [
        {
          name: 'Chinese (Simplified) Language Pack',
          purpose: '把菜单、设置和报错提示全切中文，新手看选项不再猜英文。',
          required: true,
        },
        {
          name: 'Live Server / 内置 Webview 预览',
          purpose: '改完 HTML / React 页面右侧秒刷新，一边聊需求一边看效果。',
          required: true,
        },
        {
          name: 'Tailwind CSS IntelliSense',
          purpose: '让 AI 写的样式类名自动高亮检查，减少色号和间距拼错。',
        },
        {
          name: 'MCP 工具（可选进阶）',
          purpose: '在设置 → MCP 里挂载文档检索或截图工具，减少 AI 瞎编接口。',
        },
      ],
      configLabel: 'Trae MCP 配置示例（mcp.json）',
      configSnippet: `{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}`,
    },
    step3Models: {
      summary: '不用盲目追最贵模型，按当前干的活选模型，速度和成稿质量会稳很多。',
      recommendations: [
        {
          scenario: '快速搭页面骨架 / 改配色',
          model: 'DeepSeek-V4.1-Flash / 豆包编程版',
          reason: '中文理解好、响应快，写 HTML / Tailwind 布局很少偏题。',
          badge: '首选日常',
        },
        {
          scenario: '复杂交互 / 多文件重构',
          model: 'Claude Sonnet / DeepSeek-V3 / Qwen3-Coder-Plus',
          reason: '能稳稳跟住多组件状态，不容易改 A 坏 B。',
          badge: '复杂任务',
        },
        {
          scenario: '看截图还原设计稿',
          model: 'Gemini Flash（国际版）/ 多模态视觉模型',
          reason: '直接上传页面截图，对照间距和字号微调更准。',
          badge: '看图改版',
        },
      ],
    },
    step4FreeModel: {
      summary: '先用自带免费额度跑通第一版；额度不够时，再切自定义 OpenAI 兼容免费 API 接力。',
      route: 'Trae 内置免费池 → 硅基流动 / OpenRouter 免费模型兜底',
      baseUrl: 'https://api.siliconflow.cn/v1',
      configSnippet: `名称：SiliconFlow Free
Base URL：https://api.siliconflow.cn/v1
Model：deepseek-ai/DeepSeek-V3（或对应平台 ¥0 模型 ID）
API Key：填入你在控制台申请的 sk-xxxx`,
      steps: [
        '打开 Trae 右上角「设置」→「模型（Models）」。',
        '新手先直接勾选内置免费模型使用，零配置即可开跑。',
        '需要接入自有免费 Key 时，点击「添加模型 → OpenAI 兼容」，填入 Base URL 和模型 ID。',
        '发送一条“只回复 OK”测试连通性，通过后再切回 Builder 对话。',
      ],
      pitfall: '避坑：添加自定义模型时千万别把 Key 写进前端代码或公开 Git 仓库，只填在 IDE 本地的设置框里。',
    },
  },
  {
    id: 'cursor',
    name: 'Cursor',
    shortName: 'Cursor',
    badge: '精细开发 IDE',
    category: 'ide',
    officialUrl: 'https://cursor.com/',
    heroImg:
      'https://ptht05hbb1ssoooe.public.blob.vercel-storage.com/assets/og/opengraph-default.png',
    oneLiner: '工程化最成熟的 AI 编辑器之一，擅长 @引用规则文档、局部精确改代码与长项目持续迭代（Windsurf 已拆为独立专栏）。',
    boundSeriesIds: ['codex-oss-series'],
    wechatKeywords: ['cursor', 'windsurf', 'rules', 'composer'],
    step1Install: {
      summary: '去 Cursor 或 Windsurf 官网下载桌面版，安装后用邮箱登录即可获得免费试用额度。',
      platformNote: '支持 macOS / Windows / Linux；首次启动可直接同步 VS Code 的全部主题、字体和扩展。',
      visualType: 'desktop',
      visualCaption: '官网下载桌面版 → 导入 VS Code 配置 → 根目录下放 .cursorrules 或 DESIGN.md',
      tips: [
        '装好后建议立刻在项目根目录建一份 PRD.md 和 DESIGN.md，以后每次提问用 @ 引用它们。',
        '记住两个快捷键：Cmd/Ctrl + L 打开侧边对话，Cmd/Ctrl + K 就地微调选中代码。',
      ],
    },
    step2Plugins: {
      summary: '这两款编辑器的强项在「规则文件 + MCP 插件」，把规范固定下来，AI 就不会乱改配色。',
      items: [
        {
          name: 'Chinese Language Pack',
          purpose: '完整中文化编辑器界面，降低阅读门槛。',
          required: true,
        },
        {
          name: 'Prettier + ESLint',
          purpose: '每次 AI 改完代码自动格式化并提前抓出低级语法错误。',
          required: true,
        },
        {
          name: 'Context7 MCP',
          purpose: '联网查询最新 Tailwind / React 文档，避免 AI 写出过时写法。',
        },
        {
          name: '.cursor/rules 规则目录',
          purpose: '固定要求“先改局部、不乱改整页主题色”，团队复用超省心。',
        },
      ],
      configLabel: 'Cursor MCP 配置（.cursor/mcp.json）',
      configSnippet: `{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}`,
    },
    step3Models: {
      summary: '日常小修小补切轻量快模型，跨多文件重构再切主力编程模型，把免费额度花在刀刃上。',
      recommendations: [
        {
          scenario: '补全代码 / 改文案和样式',
          model: 'Auto / Flash 轻量快速模型',
          reason: '秒级响应，不消耗宝贵的高级请求次数。',
          badge: '省额度',
        },
        {
          scenario: '多页面架构 / Bug 定位',
          model: 'Claude Sonnet / DeepSeek-V4.1',
          reason: '全局上下文把握稳，修改步骤清晰可回滚。',
          badge: '主力推荐',
        },
        {
          scenario: '整仓读代码写方案',
          model: 'Gemini 3.8 Flash（1M 上下文）',
          reason: '一次塞进几十个文件都不容易忘前文。',
          badge: '长上下文',
        },
      ],
    },
    step4FreeModel: {
      summary: '官方免费次数用完后，通过 OpenAI API 兼容口接上免费层模型，继续无痛白嫖写代码。',
      route: 'Settings → Models → Override OpenAI Base URL',
      baseUrl: 'https://openrouter.ai/api/v1',
      configSnippet: `OpenAI API Key：填你的免费平台 Key（如 OpenRouter / 硅基流动）
Override OpenAI Base URL：https://openrouter.ai/api/v1
手动添加模型名：deepseek/deepseek-chat:free`,
      steps: [
        '按 Cmd/Ctrl + Shift + J 打开 Cursor Settings，切到「Models」。',
        '打开「Override OpenAI Base URL」开关，粘贴硅基流动或 OpenRouter 的地址。',
        '在下方填入自己的 API Key，并点「+ Add model」添加带 :free 后缀或平台免费模型 ID。',
        '点击 Verify 确认通过，聊天窗口左下角切到刚添加的免费模型即可。',
      ],
      pitfall: '避坑：部分免费第三方 Key 只能走 Chat 模式，不支持官方内置的 Agent 自动执行终端命令；纯写页面完全够用。',
    },
  },
  {
    id: 'claude',
    name: 'Claude Code',
    shortName: 'Claude Code',
    badge: '终端工程王牌',
    category: 'cli',
    officialUrl: 'https://www.anthropic.com/claude-code',
    heroImg:
      'https://assets.claude.com/d3d40f0a3076bfb9077e50f1caabe01103f2eb60.jpg?w=2400&h=1260&fit=crop',
    oneLiner: '在终端里直接读项目、改文件、跑构建测试的命令行编程 Agent，适合想要高自动化体验的同学。',
    boundSeriesIds: ['claude-series'],
    wechatKeywords: ['claude', 'subagent', 'compact', 'skill'],
    step1Install: {
      summary: '先装好 Node.js 20+，然后在终端敲一行 npm 命令即可全局安装，进入项目文件夹运行 claude。',
      platformNote: '支持 macOS / Linux / Windows（WSL 或 PowerShell 均可）；建议先准备 Node.js LTS 版本。',
      command: 'npm install -g @anthropic-ai/claude-code && claude',
      visualType: 'terminal',
      visualCaption: '终端执行 npm 全局安装 → cd 进入项目目录 → 输入 claude 启动交互对话',
      tips: [
        '安装前先用 node -v 检查版本，确认 ≥ 18（推荐 20 LTS）。',
        '首次运行在项目根目录执行 /init，让它自动生成一份 CLAUDE.md 项目说明书。',
        '养成习惯：上下文太长时输入 /compact 压缩记忆，省 Token 又防失忆。',
      ],
    },
    step2Plugins: {
      summary: 'Claude Code 最强玩法是给它装上 MCP 工具和可复用 SKILL.md，让它像老工程师一样干活。',
      items: [
        {
          name: 'CLAUDE.md 规则文件',
          purpose: '写在项目根目录，告诉它你的目录结构、测试命令和配色禁忌。',
          required: true,
        },
        {
          name: 'context-mode（省 Token 压缩）',
          purpose: '把又长又臭的终端报错日志本地压缩，大幅减少无效上下文消耗。',
        },
        {
          name: 'Context7 MCP',
          purpose: '实时查最新前端库文档，不再写出废弃 API。',
        },
        {
          name: 'Subagents 子代理分工',
          purpose: '把「搜资料 / 写页面 / 审代码」拆给独立小代理，主窗口保持清爽。',
        },
      ],
      configLabel: '挂载 MCP 服务命令',
      configSnippet: 'claude mcp add context7 -- npx -y @upstash/context7-mcp',
    },
    step3Models: {
      summary: '日常小任务用轻量模型省钱，架构规划和棘手 Bug 再切强推理模型。',
      recommendations: [
        {
          scenario: '写业务代码 / 改组件样式',
          model: 'Sonnet 系列 / 兼容国产编程旗舰',
          reason: '指令遵循度高、改动克制，一次改对率高。',
          badge: '主力推荐',
        },
        {
          scenario: '做方案拆解 / 审复杂逻辑',
          model: 'Opus 系列 / 深度思考模型',
          reason: '先规划后动手，不容易在半路跑偏。',
          badge: '架构规划',
        },
        {
          scenario: '写注释 / 跑简单脚本',
          model: 'Haiku / Flash 免费模型',
          reason: '极快极省，适合高频小任务。',
          badge: '高速省费',
        },
      ],
    },
    step4FreeModel: {
      summary: '没有官方订阅也没关系，通过 ANTHROPIC_BASE_URL 环境变量即可桥接到免费/国产兼容网关。',
      route: '环境变量桥接 → 兼容 Anthropic 协议的免费模型端点',
      configSnippet: `export ANTHROPIC_BASE_URL="https://你的兼容网关地址"
export ANTHROPIC_AUTH_TOKEN="你的免费平台API_Key"
export ANTHROPIC_MODEL="对应的免费模型ID"
claude`,
      steps: [
        '在免费平台（如智谱 / 硅基流动 / 本地聚合网关）申请一个支持 Anthropic 协议的 API Key。',
        '在终端导出 ANTHROPIC_BASE_URL 与 ANTHROPIC_AUTH_TOKEN 环境变量。',
        '启动 claude 后发送“检查当前目录结构”，确认正常返回即可开干。',
        '可把变量写进 shell 配置函数（例如 cc-free），平时随叫随用不污染官方配置。',
      ],
      pitfall: '避坑：切到第三方兼容模型后，记得提前看清该平台是否支持 Tool Call（工具调用），不支持的话无法自动读写文件。',
    },
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    shortName: 'Gemini CLI',
    badge: '1M 超大免费额度',
    category: 'cli',
    officialUrl: 'https://github.com/google-gemini/gemini-cli',
    heroImg:
      'https://google-gemini.github.io/gemini-cli/docs/assets/gemini-screenshot.png',
    oneLiner: 'Google 官方开源终端 Agent，自带 1M 超长上下文与慷慨个人免费额度，读整仓代码和做研究超爽。',
    boundSeriesIds: ['gemini-series'],
    wechatKeywords: ['gemini', '短信', '风控', 'quota', 'ai studio'],
    step1Install: {
      summary: '不用下载安装包，装好 Node.js 后直接用 npx 或 npm 全局安装即可跑起来。',
      platformNote: '需稳定出海网络环境；推荐使用已有长期正常使用记录的个人 Google 账号登录。',
      command: 'npm install -g @google/gemini-cli && gemini',
      visualType: 'terminal',
      visualCaption: '全局安装 @google/gemini-cli → 启动后选 Login with Google 或填入 AI Studio Key',
      tips: [
        '只想临时体验不装全局包？直接运行 npx https://github.com/google-gemini/gemini-cli 即可。',
        '首次登录如频繁遇短信验证，先去本专栏下方读「防海外电话短信验证风控」避坑篇！',
      ],
    },
    step2Plugins: {
      summary: '用 GEMINI.md 管规则，再配合 MCP 插件和内置 Google 搜索，调研加写码一条龙。',
      items: [
        {
          name: 'GEMINI.md 项目说明书',
          purpose: '自动加载你的技术栈、语言偏好与排版要求，避免每轮重复叮嘱。',
          required: true,
        },
        {
          name: '内置 Google Search 联网',
          purpose: '查最新开源库版本、官方文档和报错原因，减少过时代码。',
          required: true,
        },
        {
          name: 'MCP 服务器挂载（settings.json）',
          purpose: '挂载 GitHub、Context7 或本地数据库查询工具，直接分析真实数据。',
        },
      ],
      configLabel: '~/.gemini/settings.json 示例',
      configSnippet: `{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}`,
    },
    step3Models: {
      summary: 'Flash 速度快额度大，Pro 推理更深，日常开发 80% 的时间用 Flash 就够爽。',
      recommendations: [
        {
          scenario: '日常写页面 / 整仓搜代码',
          model: 'Gemini 3.8 Flash',
          reason: '1M 上下文 + 极快首字速度，免费额度非常耐造。',
          badge: '首选日常',
        },
        {
          scenario: '复杂架构设计 / 疑难 Debug',
          model: 'Gemini Pro / 深度推理档位',
          reason: '多步推导更稳，遇到 429 限流会自动或手动回退 Flash。',
          badge: '攻坚模式',
        },
        {
          scenario: '图文多模态 / 看截图调 UI',
          model: 'Gemini Flash / Live 1',
          reason: '直接理解界面截图、报错画面和音频流。',
          badge: '多模态强项',
        },
      ],
    },
    step4FreeModel: {
      summary: '两条官方免费路线二选一：个人 Google 账号直接 OAuth 登录，或用 AI Studio 免费 Key。',
      route: '个人 Google 账号 OAuth（高免费次数） 或 Google AI Studio API Key',
      configSnippet: `# 方式二：使用 AI Studio 免费 API Key
export GEMINI_API_KEY="AIzaSy-你的免费Key"
gemini`,
      steps: [
        '方式一（最推荐）：终端运行 gemini，选「Login with Google」，浏览器授权个人账号即享免费日额度。',
        '方式二：前往 aistudio.google.com 免费创建 API Key，写入环境变量 GEMINI_API_KEY。',
        '遇到高频限流（429）时，优先降低单次并发或切到 Flash 轻量档位。',
      ],
      pitfall: '避坑：切忌用高污染共享节点新注册一堆小号狂调 API，极易触发海外短信二次验证风控。',
    },
  },
  {
    id: 'orca',
    name: 'Orca AI 桌面助手',
    shortName: 'Orca',
    badge: '多代理舰队 IDE',
    category: 'ide',
    officialUrl: 'https://orca.dev/',
    heroImg: 'https://orca.dev/og-image.png',
    oneLiner: '开源桌面端 Agent 开发环境，用 Git Worktree 把多个 AI 代理隔离开来并行干活，不串台不覆盖。',
    boundSeriesIds: ['orca-series'],
    wechatKeywords: ['orca', 'worktree', '舰队', '飞书', 'telegram'],
    step1Install: {
      summary: '前往 orca.dev 下载桌面客户端或通过开源仓库启动，打开后直接关联本地 Git 项目目录。',
      platformNote: '支持 macOS / Windows / Linux；建议电脑先装好 Git，以便使用多任务 Worktree 隔离功能。',
      visualType: 'desktop',
      visualCaption: '安装 Orca 桌面端 → 导入本地 Git 仓库 → 一个窗口同时监控多路代理终端',
      tips: [
        'Orca 本身是「指挥中心」，适合同时开着 Claude Code、Gemini CLI 或 Codex 并行跑任务。',
        '先确保项目已经执行过 git init，这样 Orca 才能帮你为每个任务单独开隔离分支。',
      ],
    },
    step2Plugins: {
      summary: '给 Orca 接好终端 Agent 和通知桥接，出门用手机也能看到哪个代理干完了活。',
      items: [
        {
          name: '内置 WebGL 多终端面板',
          purpose: '同屏并排看多个 AI 代理的实时输出和代码 Diff。',
          required: true,
        },
        {
          name: 'Git Worktree 自动隔离',
          purpose: '让“改首页”和“写测试”两个 AI 各改各的文件夹，合并时零冲突。',
          required: true,
        },
        {
          name: '飞书 / Telegram 通知桥接',
          purpose: '长任务跑完或卡住时发消息提醒你回来点确认。',
        },
      ],
    },
    step3Models: {
      summary: 'Orca 的精髓是「异构分工」：贵模型做规划，免费快模型做执行和测试。',
      recommendations: [
        {
          scenario: '主控规划 / 审查 PR',
          model: 'Claude Sonnet / Gemini Pro',
          reason: '逻辑严密，负责拆解任务和最终把关。',
          badge: '指挥官',
        },
        {
          scenario: '批量写页面 / 跑单测',
          model: 'Gemini 3.8 Flash / DeepSeek-V4.1-Flash',
          reason: '并行开 3 个任务都不心疼额度。',
          badge: '主力工兵',
        },
      ],
    },
    step4FreeModel: {
      summary: '直接在各子终端面板挂载已经配好的免费 CLI（Gemini CLI / 免费 API 桥接版 Claude Code）。',
      route: '复用终端环境变量 · 一键启动免费舰队',
      configSnippet: `# 终端 1：用 Gemini 免费额度做整仓扫描
gemini

# 终端 2：用免费兼容网关做局部改版
ANTHROPIC_BASE_URL="你的免费网关" claude`,
      steps: [
        '在 Orca 里为同一项目新增 2 个并行 Worktree 工作区。',
        '左面板启动 Gemini CLI（免费额度），右面板启动接了免费模型的编程工具。',
        '完成后在 Orca 统一 Diff 视图里挑出更好的改动合并回主分支。',
      ],
      pitfall: '避坑：新手别一上来就同时开 5 个代理并发跑同一个免费 Key，容易瞬间打爆每分钟限流（RPM）。',
    },
  },
  {
    id: 'deepseek',
    name: 'DeepSeek 网页版',
    shortName: 'DeepSeek',
    badge: '国内零安装',
    category: 'web',
    officialUrl: 'https://www.deepseek.com/',
    heroImg: 'https://www.deepseek.com/images/deepseek-social.jpg',
    oneLiner: '完全不用装软件，打开浏览器就能用，国内直连免费，最适合零基础同学做出第一个单文件网页。',
    boundSeriesIds: ['multi-agent-series'],
    wechatKeywords: ['deepseek', 'kimi', '零安装', '免费'],
    step1Install: {
      summary: '零安装！直接用浏览器打开 DeepSeek 或 Kimi 官网，手机号登录即可开始。',
      platformNote: '手机、平板、电脑浏览器通吃，不需要科学上网，也不占硬盘空间。',
      visualType: 'browser',
      visualCaption: '打开官网 → 手机号登录 → 开启「深度思考」或直接粘贴需求生成代码',
      tips: [
        '拿到生成后的 HTML 代码，新建一个记事本粘贴进去，把文件名改成 index.html。',
        '双击 index.html 就能在浏览器直接看到你的作品，满意再上传到免费托管平台。',
      ],
    },
    step2Plugins: {
      summary: '网页端不需要装传统 IDE 插件，用对这 3 个内置开关效果立竿见影。',
      items: [
        {
          name: '「联网搜索」开关',
          purpose: '查最新配色趋势、免费素材链接或技术文档时顺手打开。',
        },
        {
          name: '「深度思考（R1 / 长推理）」开关',
          purpose: '第一次搭整页结构时打开，让它先理清排版再出代码，翻车少很多。',
          required: true,
        },
        {
          name: '文件上传附件',
          purpose: '直接上传从 FreeLLM 下载的 PRD.md、DESIGN.md 和参考文案。',
          required: true,
        },
      ],
    },
    step3Models: {
      summary: '第一版规划用深度思考模式，后面改字改色关掉深度思考切回高速模式更爽快。',
      recommendations: [
        {
          scenario: '从零搭完整网页',
          model: 'DeepSeek-R1 深度思考 / Kimi 长文模式',
          reason: '逻辑结构完整，很少漏掉页面模块。',
          badge: '开局必选',
        },
        {
          scenario: '改按钮颜色 / 改标题文案',
          model: 'DeepSeek-V3 常规对话',
          reason: '几秒就吐完结果，不用等漫长的思考过程。',
          badge: '快速微调',
        },
      ],
    },
    step4FreeModel: {
      summary: '官网网页端本身就长期免费使用；如果想在 IDE 里调用，也可去硅基流动或百炼领免费 API 额度。',
      route: '网页端开箱即免费 · API 端走硅基流动 / 阿里云百炼',
      baseUrl: 'https://api.siliconflow.cn/v1',
      steps: [
        '纯新手直接停留在 DeepSeek / Kimi 网页版即可，无需申请任何 API Key。',
        '注意明确区分：DeepSeek 官方开放平台是按量付费，第三方托管（如硅基流动 ¥0 池 / OpenRouter :free）才提供免费模型。',
      ],
      pitfall: '避坑：每次让网页版改局部时，务必强调“输出完整可运行 HTML，不要省略未改动的代码”，否则容易把原本写好的样式吞掉。',
    },
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT（Canvas / 网页版）',
    shortName: 'ChatGPT',
    badge: '分屏边看边改',
    category: 'web',
    officialUrl: 'https://chatgpt.com/',
    heroImg: 'https://cdn.openai.com/chatgpt/share-og.png',
    oneLiner: 'Canvas 分屏画布能直接预览渲染效果，哪里不好看就鼠标框选哪里让它局部改，直观好上手。',
    boundSeriesIds: ['codex-oss-series'],
    wechatKeywords: ['chatgpt', 'canvas', 'codex', 'openai'],
    step1Install: {
      summary: '浏览器直接打开 chatgpt.com 登录即可使用，电脑上也可按需安装官方桌面端。',
      platformNote: '需稳定出海网络环境；免费账号即可体验 Canvas 和日常代码生成。',
      visualType: 'browser',
      visualCaption: '打开 chatgpt.com → 输入建站指令并开启 Canvas → 右侧画布直接预览渲染结果',
      tips: [
        '在输入框明确加一句“请在 Canvas 中生成单文件可预览 HTML”，更容易直接唤起右侧画布。',
        '框选画布里某个段落或按钮，输入“把这里改成浅蓝色”即可精准局部修改。',
      ],
    },
    step2Plugins: {
      summary: '善用内置的 Canvas 预览、图片上传和自定义指令，比单纯打字效率高一倍。',
      items: [
        {
          name: 'Canvas 分屏画布与 Preview',
          purpose: '边对话边看实时渲染网页，改完一键导出或复制源码。',
          required: true,
        },
        {
          name: '自定义指令（Custom Instructions）',
          purpose: '提前填好“默认用 Tailwind CSS、中文界面、移动端自适应”。',
        },
        {
          name: '截图粘贴上传',
          purpose: '哪儿错位直接截图贴给它看，比打 100 字描述还管用。',
        },
      ],
    },
    step3Models: {
      summary: '快速原型和文案用默认自动档，复杂交互和布局算法再切推理档位。',
      recommendations: [
        {
          scenario: '日常网页原型 / 文案润色',
          model: 'GPT 常规主力档',
          reason: '排版审美在线，生成稳定、很少出现语法断层。',
          badge: '日常主力',
        },
        {
          scenario: '复杂状态逻辑 / 交互游戏',
          model: 'Reasoning 深度推理档 / Codex',
          reason: '边界条件考虑更周全，少出隐性 Bug。',
          badge: '复杂逻辑',
        },
      ],
    },
    step4FreeModel: {
      summary: '免费账号自带每日主力模型与 Canvas 额度，足够完成个人主页、相册和简单工具页。',
      route: '免费版官方账号额度 + 用完无缝切 Gemini / DeepSeek 接力',
      steps: [
        '先让 ChatGPT 在 Canvas 里搭出视觉第一稿并定好文案。',
        '如果当天免费额度达到上限，点击代码右上角复制全量源码。',
        '无缝粘贴到 DeepSeek / Trae 里继续微调细节，零中断完成上线。',
      ],
      pitfall: '避坑：别在同一个对话里连续改超过 20 轮，上下文太长会变慢且容易改乱旧样式，记得阶段性新开对话粘最新源码。',
    },
  },
  {
    id: 't3',
    name: 'T3 Chat',
    shortName: 'T3 Chat',
    badge: '多模型极速切换',
    category: 'web',
    officialUrl: 'https://t3.chat/',
    heroImg:
      'https://opengraph.githubassets.com/74b23f0cf1cf648c53660918e66dbc382d83890490289d94e85630b04121b0dd/pingdotgg/t3code',
    oneLiner: '极简高速的多模型对比工作台，同一套提示词一秒切换不同大模型重跑，专治“挑不到顺眼排版”。',
    boundSeriesIds: ['multi-agent-series'],
    wechatKeywords: ['t3', '多模型', '对比'],
    step1Install: {
      summary: '打开浏览器访问 t3.chat，登录即可开聊；极简轻量，老电脑也秒开。',
      platformNote: '纯 Web 应用，支持桌面和手机；适合当你的“第二对比台”使用。',
      visualType: 'browser',
      visualCaption: '访问 t3.chat → 粘贴同一套 FreeLLM 提示词 → 顶部下拉秒切不同模型出稿对比',
      tips: [
        '遇到 AI 写出来的页面审美不对胃口，别死磕同一个模型——换个模型重跑往往惊喜很多。',
        '喜欢命令行工作流也可关注同团队开源的 T3 Code 控制面板。',
      ],
    },
    step2Plugins: {
      summary: '轻量工作台主打零负担，配合好用的复制和分叉功能就足够顺手。',
      items: [
        {
          name: '多模型一键切换',
          purpose: '在同一条消息上分支尝试 Gemini、DeepSeek、Claude、Llama。',
          required: true,
        },
        {
          name: '分支对话（Branch）',
          purpose: '保留第一版好布局，另开分支大胆试新配色，随时切回。',
        },
      ],
    },
    step3Models: {
      summary: '建议按“写审美 → 补逻辑 → 做校对”的顺序切换模型接力。',
      recommendations: [
        {
          scenario: '出视觉第一稿',
          model: 'Claude Sonnet / Gemini Flash',
          reason: '现代留白与排版层次感通常更耐看。',
          badge: '审美第一稿',
        },
        {
          scenario: '中文文案 / 快速对比',
          model: 'DeepSeek / Qwen 系列',
          reason: '中文表达自然接地气，不像翻译腔。',
          badge: '中文润色',
        },
      ],
    },
    step4FreeModel: {
      summary: '先用免费额度横向盲测哪家模型最懂你的需求，再去对应平台的免费池里深度使用。',
      route: 'T3 Chat 快速盲测 → 锁定最顺手的免费模型主力出码',
      steps: [
        '把 FreeLLM 的建站首句提示词分别丢给 2~3 个不同模型。',
        '挑出界面最合眼缘的一版，复制源码带回 Trae 或 Cursor 落地上线。',
      ],
      pitfall: '避坑：对比模型时一定要用一模一样的提示词，每次只换模型不换需求，才能看出真实差距。',
    },
  },
];

/**
 * Full playbook list: original 8 (with depth fields merged in)
 * + 14 added 2026-12-20 (Muse / Codex / Antigravity / Copilot /
 * Windsurf / Kimi / Cline / OpenCode / Aider / Qwen Code /
 * CodeBuddy / Manus / v0 / Dify). Order is editorial, not alphabetical.
 */
const PLAYBOOK_ORDER = [
  'muse',
  'trae',
  'cursor',
  'windsurf',
  'claude',
  'codex',
  'gemini',
  'antigravity',
  'copilot',
  'orca',
  'cline',
  'opencode',
  'aider',
  'qwen-code',
  'codebuddy',
  'deepseek',
  'kimi',
  'chatgpt',
  't3',
  'manus',
  'v0',
  'dify',
];

export const AGENT_PLAYBOOKS: AgentPlaybook[] = [
  ...BASE_PLAYBOOKS.map((pb) => ({ ...pb, ...(PLAYBOOK_DEPTH[pb.id] ?? {}) })),
  ...AGENT_PLAYBOOKS_EXTRA_A,
  ...AGENT_PLAYBOOKS_EXTRA_B,
].sort((a, b) => {
  const ia = PLAYBOOK_ORDER.indexOf(a.id);
  const ib = PLAYBOOK_ORDER.indexOf(b.id);
  return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
});
