import type { AgentPlaybook } from './agentPlaybooks';

export const AGENT_PLAYBOOKS_EXTRA_B: AgentPlaybook[] = [
  {
    id: 'opencode',
    name: 'OpenCode 开源终端 Agent',
    shortName: 'OpenCode',
    badge: '开源模型无关',
    category: 'cli',
    officialUrl: 'https://opencode.ai/',
    heroImg: 'https://opengraph.githubassets.com/1/sst/opencode',
    oneLiner: '完全开源的终端编程 Agent，不绑任何一家模型，免费 API、国产模型、本地模型都能接，配好就能在命令行里读项目改代码。',
    boundSeriesIds: ['open-agent-series'],
    wechatKeywords: ['opencode', '开源', '终端', '免费api', 'agents.md'],
    audience: '适合想用免费或国产模型跑终端 Agent、又不想被某一家订阅绑死的人。',
    strengths: [
      '开源且模型无关：OpenAI 兼容接口都能接，换模型只改一行配置。',
      '终端界面做得像个正经 IDE，有会话、Diff 预览和 LSP 诊断，改错了看得见。',
      '支持 AGENTS.md 项目规则和 MCP 工具，规范写一次、每次自动加载。',
    ],
    limits: [
      '本身不送模型额度，免费程度取决于你接的那家 API，限流了就得自己换。',
      '弱模型接进来工具调用容易翻车，选模型时要挑支持 Tool Call 的。',
      '纯终端操作，没有图形界面，零基础同学上手比 Trae 这类 IDE 慢一点。',
    ],
    pricingNote: 'OpenCode 本体开源免费，费用只来自你接入的模型 API；接免费层模型即可零成本起步，具体额度以官网为准。',
    chinaAccess: '本体可直连下载，接国内模型平台（如硅基流动、百炼）时全程不用出海网络。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '装好 Node.js 后一行 npm 命令全局安装，或者用官方安装脚本，装完在项目目录敲 opencode 就启动。',
      platformNote: '支持 macOS / Linux / Windows；Windows 建议在 PowerShell 或 WSL 里跑，体验更稳。',
      command: 'npm install -g opencode-ai',
      visualType: 'terminal',
      visualCaption: 'npm 全局安装 opencode-ai → cd 进入项目 → 输入 opencode 启动，首次运行选模型供应商',
      tips: [
        '不想用 npm 的话，官方脚本也可以：curl -fsSL https://opencode.ai/install | bash。',
        '首次启动先运行 /init，让它扫一遍项目自动生成 AGENTS.md 说明书。',
        'npm 下载慢时先切国内镜像源再装，别硬等。',
      ],
    },
    step2Plugins: {
      summary: 'OpenCode 的玩法是「AGENTS.md 管规则 + MCP 挂工具 + LSP 查错」，三件套配齐就很能打。',
      items: [
        {
          name: 'AGENTS.md 项目规则',
          purpose: '写清技术栈、目录结构和禁忌，每次启动自动加载，不用重复叮嘱。',
          required: true,
        },
        {
          name: 'LSP 语言服务',
          purpose: '改完代码自动报类型错误和未定义变量，AI 自己就能回头修。',
          required: true,
        },
        {
          name: 'Context7 MCP',
          purpose: '联网查最新框架文档，避免写出过时 API。',
        },
        {
          name: '自定义命令（.opencode/command）',
          purpose: '把「写测试」「审一遍 Diff」这类常用动作存成斜杠命令，一键复用。',
        },
      ],
      configLabel: 'opencode.json 挂 MCP 示例（放项目根目录）',
      configSnippet: `{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "context7": {
      "type": "local",
      "command": ["npx", "-y", "@upstash/context7-mcp"],
      "enabled": true
    }
  }
}`,
    },
    step3Models: {
      summary: '模型随便换是它最大的自由，按任务挑：日常用免费快模型，攻坚再切强的。',
      recommendations: [
        {
          scenario: '日常写页面 / 改组件',
          model: 'DeepSeek / Qwen3-Coder（免费层）',
          reason: '中文理解好、工具调用稳，免费额度足够高频使用。',
          badge: '首选日常',
        },
        {
          scenario: '复杂重构 / 疑难 Bug',
          model: 'Claude Sonnet / GPT 主力档',
          reason: '多文件改动更克制，一次改对率高，贵一点但省返工。',
          badge: '攻坚模式',
        },
        {
          scenario: '完全离线 / 数据不出本机',
          model: 'Ollama 本地模型',
          reason: 'OpenCode 支持接本地推理，内网项目也能用。',
          badge: '本地私密',
        },
      ],
    },
    step4FreeModel: {
      summary: '接任意 OpenAI 兼容免费 API 就能零成本跑，硅基流动、OpenRouter 的免费模型都可以。',
      route: 'opencode.json 自定义 provider → 硅基流动 / OpenRouter 免费模型',
      baseUrl: 'https://api.siliconflow.cn/v1',
      configSnippet: `{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "siliconflow": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "SiliconFlow",
      "options": {
        "baseURL": "https://api.siliconflow.cn/v1",
        "apiKey": "{env:SILICONFLOW_API_KEY}"
      },
      "models": {
        "deepseek-ai/DeepSeek-V3": {}
      }
    }
  }
}`,
      steps: [
        '先去硅基流动或 OpenRouter 免费注册，拿到一个 API Key。',
        '把 Key 写进系统环境变量（如 SILICONFLOW_API_KEY），不要明文写进配置文件提交到 Git。',
        '在项目根目录建 opencode.json，粘贴上面的 provider 配置，模型 ID 换成平台上标免费的那个。',
        '启动 opencode，输入 /models 选到刚配的免费模型，发一句「只回复 OK」测通再开干。',
      ],
      pitfall: '避坑：免费模型一定要选支持 Tool Call（工具调用）的，不支持的只能聊天、没法自动读写文件。',
    },
  },
  {
    id: 'aider',
    name: 'Aider 终端结对编程',
    shortName: 'Aider',
    badge: 'Git 原生结对',
    category: 'cli',
    officialUrl: 'https://aider.chat/',
    heroImg: 'https://opengraph.githubassets.com/1/Aider-AI/aider',
    oneLiner: '老牌开源终端结对编程工具，每改一处自动帮你 git 提交，repo map 让它先看懂整个老项目再下手。',
    boundSeriesIds: ['open-agent-series'],
    wechatKeywords: ['aider', '结对编程', 'git', '终端', '老项目'],
    audience: '适合维护老项目、喜欢小步快跑且每一步都有 git 记录兜底的开发者。',
    strengths: [
      '每次修改自动 git commit，改坏了随时回滚，安全感拉满。',
      'repo map 自动生成项目结构地图，大仓库里也能找到该改的文件。',
      '模型随便换，--model 一行切换免费模型、国产模型或本地模型。',
    ],
    limits: [
      '纯命令行对话，没有图形界面和实时预览，视觉型任务不顺手。',
      '需要手动 /add 把文件加进上下文，忘了加它就看不见。',
      '弱模型生成的编辑块容易对不上原文，改大文件时失败率明显上升。',
    ],
    pricingNote: 'Aider 本体开源免费，只花模型 API 的钱；接免费层模型即可零成本使用，额度以官网为准。',
    chinaAccess: '本体可直连安装，接国内 OpenAI 兼容平台时全程不用出海网络。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '用官方安装器装最省心，一条命令装好并自动配好独立环境，不污染系统 Python。',
      platformNote: '支持 macOS / Linux / Windows；需要先装好 Git 和 Python 3.8+。',
      command: 'python -m pip install aider-install && aider-install',
      visualType: 'terminal',
      visualCaption: 'pip 装 aider-install → 运行 aider-install 完成安装 → 进入 git 项目目录敲 aider 启动',
      tips: [
        '习惯用 pip 的也可以直接 pip install aider-chat，效果一样。',
        '一定在已经 git init 过的项目里启动，自动提交和回滚功能才生效。',
        '启动前先 git status 看一眼，工作区干净时它改起来最利索。',
      ],
    },
    step2Plugins: {
      summary: 'Aider 不靠插件生态，靠的是配置文件 + 约定文档 + 几个斜杠命令，用顺了非常顺手。',
      items: [
        {
          name: '.aider.conf.yml 配置文件',
          purpose: '把默认模型、自动提交等选项写死，省得每次敲一长串参数。',
          required: true,
        },
        {
          name: 'CONVENTIONS.md 约定文档',
          purpose: '用 --read 加载你的代码规范和配色要求，它改代码时会照着来。',
          required: true,
        },
        {
          name: '/add 与 /drop 命令',
          purpose: '手动控制哪些文件进上下文，精准喂料、省 Token。',
        },
        {
          name: '--architect 架构师模式',
          purpose: '强模型先出方案、快模型再动手改，复杂任务成功率更高。',
        },
      ],
      configLabel: '.aider.conf.yml 示例（放项目根目录）',
      configSnippet: `# 默认模型（换成你平台上的免费模型 ID）
model: openai/deepseek-ai/DeepSeek-V3
# 每次修改自动 git 提交
auto-commits: true
# 启动时自动加载约定文档
read: CONVENTIONS.md`,
    },
    step3Models: {
      summary: 'Aider 对模型的编辑格式要求高，优先选代码能力强、输出稳定的模型。',
      recommendations: [
        {
          scenario: '老项目小步修改 / 修 Bug',
          model: 'DeepSeek / Qwen3-Coder（免费层）',
          reason: '中文需求理解准，编辑块格式稳定，免费就能高频用。',
          badge: '首选日常',
        },
        {
          scenario: '跨文件重构 / 先想方案',
          model: 'Claude Sonnet（--architect）',
          reason: '架构师模式下先规划再改，不容易改 A 坏 B。',
          badge: '复杂任务',
        },
        {
          scenario: '补注释 / 写简单脚本',
          model: 'Flash 轻量免费模型',
          reason: '快且省，适合高频小活。',
          badge: '高速省费',
        },
      ],
    },
    step4FreeModel: {
      summary: '通过 OpenAI 兼容口接免费模型，两行环境变量加一个 --model 参数就搞定。',
      route: 'OPENAI_API_BASE 环境变量 → 硅基流动 / OpenRouter 免费模型',
      baseUrl: 'https://api.siliconflow.cn/v1',
      configSnippet: `export OPENAI_API_BASE="https://api.siliconflow.cn/v1"
export OPENAI_API_KEY="你的免费平台API_Key"
aider --model openai/deepseek-ai/DeepSeek-V3`,
      steps: [
        '去硅基流动或 OpenRouter 免费注册，拿到 API Key。',
        '在终端导出 OPENAI_API_BASE 和 OPENAI_API_KEY 两个环境变量。',
        '进入项目目录，用 aider --model openai/模型ID 启动（模型 ID 换成平台标免费的）。',
        '先 /add 一个小文件试改一处，确认能自动提交，再放开手用。',
      ],
      pitfall: '避坑：模型 ID 前面的 openai/ 前缀别漏，漏了 Aider 会去找错供应商直接报错。',
    },
  },
  {
    id: 'qwen-code',
    name: 'Qwen Code（通义千问终端 Agent）',
    shortName: 'Qwen Code',
    badge: '国产终端 Agent',
    category: 'cli',
    officialUrl: 'https://github.com/QwenLM/qwen-code',
    heroImg: 'https://opengraph.githubassets.com/1/QwenLM/qwen-code',
    oneLiner: '阿里通义千问团队开源的终端编程 Agent，基于 Gemini CLI 架构，主打 Qwen3-Coder，国内直连就能用。',
    boundSeriesIds: ['domestic-series'],
    wechatKeywords: ['qwen code', '通义千问', 'qwen3-coder', '终端', '国内'],
    audience: '适合想要 Gemini CLI 那种终端体验、但网络和账号都在国内的用户。',
    strengths: [
      '国内直连，不用出海网络也不用折腾海外账号验证。',
      'Qwen3-Coder 代码能力强，中文需求和中文注释理解都顺。',
      '沿用 Gemini CLI 的交互和 MCP 生态，会用 Gemini CLI 就零学习成本。',
    ],
    limits: [
      '生态和插件数量还在追赶 Claude Code / Gemini CLI，冷门工具不一定有。',
      '免费额度政策调整较频繁，长期重度使用要留意官方公告。',
      '超长上下文和多模态能力与 Gemini 原版仍有差距。',
    ],
    pricingNote: '本体开源免费；可用通义千问账号 OAuth 登录领免费额度，也可接阿里云百炼等平台的 Key，额度以官网为准。',
    chinaAccess: '国内直连可用，登录和模型调用都不需要出海网络。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '装好 Node.js 后一行 npm 命令全局安装，敲 qwen 启动，首次运行选登录方式。',
      platformNote: '支持 macOS / Linux / Windows；建议 Node.js 20 以上版本。',
      command: 'npm install -g @qwen-code/qwen-code',
      visualType: 'terminal',
      visualCaption: 'npm 全局安装 @qwen-code/qwen-code → 进入项目敲 qwen → 选通义千问账号登录或填 API Key',
      tips: [
        'npm 下载慢先切国内镜像源（npmmirror），安装速度差很多。',
        '首次在项目根目录运行，顺手让它生成 QWEN.md 项目说明书。',
        '没有通义账号也没关系，后面可以用百炼的 API Key 登录。',
      ],
    },
    step2Plugins: {
      summary: '玩法和 Gemini CLI 一脉相承：QWEN.md 管规则，MCP 挂工具，斜杠命令管会话。',
      items: [
        {
          name: 'QWEN.md 项目说明书',
          purpose: '写清技术栈和规范，启动自动加载，减少重复叮嘱。',
          required: true,
        },
        {
          name: 'MCP 服务器挂载',
          purpose: '在 settings.json 里挂 Context7、GitHub 等工具，查文档看仓库都方便。',
        },
        {
          name: '/compress 上下文压缩',
          purpose: '对话太长时压缩记忆，省额度又防失忆。',
        },
        {
          name: '子代理（Subagents）',
          purpose: '把搜代码、写测试拆给独立小代理，主窗口保持清爽。',
        },
      ],
      configLabel: '~/.qwen/settings.json 挂 MCP 示例',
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
      summary: '默认就用 Qwen3-Coder 系列，按任务在旗舰和轻量档之间切。',
      recommendations: [
        {
          scenario: '日常写代码 / 改页面',
          model: 'Qwen3-Coder-Plus',
          reason: '代码生成和工具调用都稳，中文需求一次到位率高。',
          badge: '首选日常',
        },
        {
          scenario: '整仓读代码 / 大重构',
          model: 'Qwen3-Coder 旗舰档',
          reason: '长上下文把握更好，跨文件改动不容易漏。',
          badge: '复杂任务',
        },
        {
          scenario: '高频小任务 / 省额度',
          model: 'Qwen 轻量 Flash 档',
          reason: '响应快、消耗低，改文案补注释足够。',
          badge: '高速省费',
        },
      ],
    },
    step4FreeModel: {
      summary: '两条免费路线：通义千问账号 OAuth 登录领额度，或接百炼等平台的 OpenAI 兼容 Key。',
      route: '通义千问 OAuth 免费额度 或 阿里云百炼 API Key',
      configSnippet: `# 方式二：用百炼等平台的 OpenAI 兼容 Key
export OPENAI_BASE_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"
export OPENAI_API_KEY="你的百炼API_Key"
export OPENAI_MODEL="qwen3-coder-plus"
qwen`,
      steps: [
        '方式一（最省事）：运行 qwen，选通义千问账号 OAuth 登录，按页面提示授权即可用免费额度。',
        '方式二：去阿里云百炼开通并创建 API Key，把上面三个环境变量导出后再启动 qwen。',
        '启动后发一句「只回复 OK」测通，再让它读项目目录确认工具调用正常。',
      ],
      pitfall: '避坑：OAuth 免费额度不是无限的，跑大任务前先小步试，别一口气让它重构整个仓库。',
    },
  },
  {
    id: 'codebuddy',
    name: '腾讯 CodeBuddy',
    shortName: 'CodeBuddy',
    badge: '腾讯出品 IDE',
    category: 'ide',
    officialUrl: 'https://www.codebuddy.ai/',
    heroImg: '/assets/agents/codebuddy.webp',
    oneLiner: '腾讯出品的 AI 编程助手，VS Code / JetBrains 插件和独立 IDE 都有，国内直连、中文理解好，Craft 模式能自己拆任务干活。',
    boundSeriesIds: ['domestic-series'],
    wechatKeywords: ['codebuddy', '腾讯', 'craft', '国内', 'ide'],
    audience: '适合已经在用 VS Code 或 JetBrains、想加一个国内直连 AI 助手的开发者。',
    strengths: [
      '插件形态不换编辑器，VS Code / JetBrains 装上就能用，零迁移成本。',
      '国内直连、中文理解好，需求用中文说就行，不用翻译腔。',
      'Craft 智能体模式能自己拆任务、多文件改代码，不只是补全。',
    ],
    limits: [
      '独立 IDE 的生态和插件丰富度不如 Cursor / VS Code 本体。',
      '海外顶级模型可选范围有限，攻坚任务上限比 Claude Code 低。',
      '免费额度和功能分层调整较频繁，重度使用前先看清当前套餐。',
    ],
    pricingNote: '有免费层可用，Craft 等高级能力与更高额度在付费套餐里，具体以官网为准。',
    chinaAccess: '国内直连，下载、登录和模型调用都不需要出海网络。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '两条路任选：去官网下独立 IDE，或者在现有 VS Code / JetBrains 里搜 CodeBuddy 插件装上。',
      platformNote: '独立 IDE 支持 macOS / Windows；插件支持 VS Code 与 JetBrains 系列（IntelliJ、WebStorm 等）。',
      visualType: 'desktop',
      visualCaption: '官网下载独立 IDE 或编辑器插件市场搜 CodeBuddy → 安装后登录腾讯账号 → 打开项目文件夹',
      tips: [
        '已经有顺手的 VS Code 配置就装插件版，不用搬家。',
        '登录用微信或腾讯账号即可，不用注册海外邮箱。',
        '打开项目后先切到 Craft 模式试一句完整需求，别只把它当补全用。',
      ],
    },
    step2Plugins: {
      summary: 'CodeBuddy 自带对话、Craft 智能体和代码补全，再补上规则文件和 MCP 就完整了。',
      items: [
        {
          name: 'Craft 智能体模式',
          purpose: '一句话交代完整需求，它自己拆步骤、改多文件、跑命令。',
          required: true,
        },
        {
          name: '项目规则文件',
          purpose: '把技术栈、配色和目录约定写下来，每次对话自动遵守。',
          required: true,
        },
        {
          name: 'MCP 工具挂载',
          purpose: '接文档检索、数据库查询等外部工具，减少瞎编接口。',
        },
        {
          name: '代码补全与内联对话',
          purpose: '写代码时实时补全，选中一段就能就地让它改。',
        },
      ],
      configLabel: 'MCP 配置示例（在 CodeBuddy 设置里粘贴）',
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
      summary: '内置多款模型可切换，日常用国产主力档，复杂任务切更强的档位。',
      recommendations: [
        {
          scenario: '日常写页面 / 改组件',
          model: '内置国产主力模型（混元 / DeepSeek 等）',
          reason: '中文理解好、响应快，日常开发足够，模型列表以产品内为准。',
          badge: '首选日常',
        },
        {
          scenario: 'Craft 模式做完整功能',
          model: '内置旗舰编程模型',
          reason: '拆任务和多文件改动更稳，返工少。',
          badge: '复杂任务',
        },
        {
          scenario: '补全 / 改文案小修小补',
          model: '内置轻量快速模型',
          reason: '秒回不卡顿，不浪费高级额度。',
          badge: '高速省费',
        },
      ],
    },
    step4FreeModel: {
      summary: '先用免费层把 Craft 模式跑顺，额度不够再考虑升级套餐，不用自己接第三方 Key。',
      route: 'CodeBuddy 内置免费层 → 按需升级套餐',
      steps: [
        '登录后直接在对话里选内置模型，免费层即可开始写代码。',
        '把大需求拆成几个小任务分批交给 Craft，单次消耗更可控。',
        '额度见底时先切轻量模型做小修小补，把高级额度留给完整功能。',
      ],
      pitfall: '避坑：Craft 模式跑大任务消耗明显比普通对话快，先用小项目试出自己的消耗节奏再放开用。',
    },
  },
  {
    id: 'manus',
    name: 'Manus 通用 Agent',
    shortName: 'Manus',
    badge: '云端任务 Agent',
    category: 'agent',
    officialUrl: 'https://manus.im/',
    heroImg: 'https://files.manuscdn.com/webapp/media/ogBanner.png',
    oneLiner: '云端通用 Agent，交代一句任务它自己开沙箱、查资料、写代码，最后把调研报告、PPT 或网站成品交回来。',
    boundSeriesIds: ['multi-agent-series'],
    wechatKeywords: ['manus', '通用agent', '调研', 'ppt', '建站'],
    audience: '适合想把调研、做 PPT、搭个小网站这类整包任务甩出去、只看成品的人。',
    strengths: [
      '云端沙箱自主执行：自己浏览网页、跑代码、生成文件，不占你的电脑。',
      '交付物完整，调研报告、演示文稿、网页应用都能直接拿来用。',
      '任务过程可回放，卡在哪一步、查了什么资料都看得见。',
    ],
    limits: [
      '积分消耗快，长任务一次能烧掉不少免费额度，要精打细算。',
      '它是任务型选手，不像 Muse 那样是长期陪伴、记住你偏好的个人助手。',
      '深度改本地大型代码仓库不是它的主场，成品仍需人工核对事实和数据。',
    ],
    pricingNote: '积分制计费，注册有免费积分可体验，更多积分和高级功能在付费套餐里，以官网为准。',
    chinaAccess: '官网和任务执行都在云端，国内访问稳定性以实际网络为准，重要任务建议预留重试时间。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '零安装，浏览器打开 manus.im 注册登录，在输入框交代任务即可。',
      platformNote: '纯 Web 应用，电脑手机都能用；任务在云端跑，关掉页面也不会中断。',
      visualType: 'browser',
      visualCaption: '打开 manus.im → 登录 → 输入完整任务描述 → 看它拆计划并在沙箱里执行',
      tips: [
        '第一次先给个小任务试水，比如「调研三个竞品并做成表格」，摸清积分消耗。',
        '任务描述写清交付格式：要 PPT、要网页还是要表格，越具体成品越对味。',
        '涉及公司内部资料时先想清楚再上传，云端工具别乱塞敏感文件。',
      ],
    },
    step2Plugins: {
      summary: 'Manus 不用装插件，用好它的沙箱、浏览器和文件生成能力，关键在任务描述写得好。',
      items: [
        {
          name: '云端沙箱',
          purpose: '自带电脑环境，能装包、跑脚本、处理文件，像个远程实习生。',
          required: true,
        },
        {
          name: '浏览器联网操作',
          purpose: '自己打开网页查资料、对比信息，调研类任务的主力。',
          required: true,
        },
        {
          name: '文件与网站生成',
          purpose: '直接产出 PPT、文档、数据表或可访问的网页应用。',
        },
        {
          name: '任务回放',
          purpose: '复盘它每一步做了什么，方便纠偏和二次下单。',
        },
      ],
      configLabel: '任务提示词模板（照着填）',
      configSnippet: `任务：调研国内三家免费 AI 编程工具的价格与额度
交付：一份对比表格 + 一页结论 PPT
要求：数据注明来源链接；不确定的写「待核实」，不要编造
风格：中文、简洁、面向零基础读者`,
    },
    step3Models: {
      summary: 'Manus 是多模型自动调度，你不用选模型，要选的是任务粒度和交付标准。',
      recommendations: [
        {
          scenario: '调研 / 竞品分析',
          model: 'Manus 内置调度（自动）',
          reason: '联网检索加归纳一条龙，记得要求注明来源。',
          badge: '主力场景',
        },
        {
          scenario: '做 PPT / 建站成品',
          model: 'Manus 内置调度（自动）',
          reason: '沙箱里直接生成文件和页面，拿回来微调即可。',
          badge: '成品交付',
        },
        {
          scenario: '长期陪伴 / 记住偏好',
          model: '改用 Muse 等个人助手',
          reason: 'Manus 强在一次性任务，长期记忆和日常陪伴不是它的定位。',
          badge: '选对工具',
        },
      ],
    },
    step4FreeModel: {
      summary: '靠注册免费积分体验，先小任务摸清消耗，再决定要不要付费。',
      route: '注册免费积分 → 小任务试水 → 按需订阅',
      steps: [
        '注册登录后先看一眼账户里的免费积分余额。',
        '用一个边界清晰的小任务试跑，观察一次消耗多少积分。',
        '把大任务拆开分批下单，中途能及时纠偏，也避免一次烧光额度。',
      ],
      pitfall: '避坑：别一上来就下「帮我做个完整产品」这种大单，积分烧完还可能方向跑偏，先小步验证。',
    },
  },
  {
    id: 'v0',
    name: 'v0 by Vercel（AI 建站）',
    shortName: 'v0',
    badge: '一句话建站',
    category: 'web',
    officialUrl: 'https://v0.dev/',
    heroImg: 'https://v0.app/chat/api/og',
    oneLiner: 'Vercel 出品的 AI 建站工具，一句话生成 React / Next.js 页面，带 shadcn/ui 组件，改满意一键部署上线。',
    boundSeriesIds: ['builder-series'],
    wechatKeywords: ['v0', 'vercel', '建站', 'nextjs', 'shadcn'],
    audience: '适合想快速做出好看的落地页、产品官网或后台界面原型的人。',
    strengths: [
      '生成的就是标准 React / Next.js 代码，不是图片，拉回本地能继续开发。',
      '默认 shadcn/ui + Tailwind，审美在线，组件质量比手写提示词稳。',
      '和 Vercel 部署打通，预览满意一键发布，拿到可访问链接。',
    ],
    limits: [
      '强在前端界面，复杂后端和数据库要自己接，不如 Lovable 那样全栈打包。',
      '和 Bolt 相比，v0 更偏组件与页面生成，浏览器里跑完整工程不是它的重点。',
      '免费额度按生成次数消耗，反复大改版烧得很快。',
    ],
    pricingNote: '有免费额度可体验生成与部署，更高额度和团队功能在付费套餐里，以官网为准。',
    chinaAccess: '需要稳定的出海网络访问 v0.dev，部署出的站点访问速度取决于托管区域。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '零安装，浏览器打开 v0.dev 登录，在输入框描述你想要的页面即可生成。',
      platformNote: '纯 Web 应用；想把代码拉回本地继续改，需要电脑装好 Node.js 和 Git。',
      visualType: 'browser',
      visualCaption: '打开 v0.dev → 输入页面需求 → 右侧实时预览 → 不满意继续对话微调',
      tips: [
        '需求写清页面类型、目标用户和风格参考，生成质量差很多。',
        '可以上传参考截图让它照着版式还原。',
        '每一版生成都有版本记录，改坏了能退回上一版。',
      ],
    },
    step2Plugins: {
      summary: 'v0 的生态就是 Vercel 全家桶：shadcn/ui 组件、GitHub 同步、一键部署。',
      items: [
        {
          name: 'shadcn/ui 组件库',
          purpose: '生成的按钮、表单、弹窗都是成熟组件，风格统一好维护。',
          required: true,
        },
        {
          name: 'GitHub 同步',
          purpose: '把生成代码同步到你的仓库，本地用 Cursor / Trae 继续改。',
          required: true,
        },
        {
          name: 'Vercel 一键部署',
          purpose: '预览满意直接发布，自动拿到线上链接和域名配置入口。',
        },
        {
          name: '设计模式微调',
          purpose: '点选页面元素直接改文案、颜色和间距，不用整页重生成。',
        },
      ],
      configLabel: '把生成代码拉回本地继续改',
      configSnippet: `git clone https://github.com/你的账号/你的v0项目.git
cd 你的v0项目
pnpm install
pnpm dev`,
    },
    step3Models: {
      summary: 'v0 内置模型自动调度，你要做的是把需求说清；本地接力时再选编程模型。',
      recommendations: [
        {
          scenario: '落地页 / 官网第一稿',
          model: 'v0 内置模型（自动）',
          reason: '版式和组件搭配审美稳定，出稿快。',
          badge: '首选日常',
        },
        {
          scenario: '拉回本地加复杂逻辑',
          model: 'Claude Sonnet / DeepSeek（本地 IDE 里）',
          reason: '接接口、加状态管理这类活，本地 Agent 更顺手。',
          badge: '本地接力',
        },
        {
          scenario: '文案润色 / 改配色',
          model: 'v0 对话微调即可',
          reason: '小改动直接对话或设计模式点选，别整页重生成浪费额度。',
          badge: '省额度',
        },
      ],
    },
    step4FreeModel: {
      summary: '先用免费额度把第一稿生成并部署出来，验证想法后再决定要不要付费。',
      route: 'v0 免费额度生成 → 部署预览 → 代码拉回本地免费接力',
      steps: [
        '注册登录后用一句话需求生成第一版页面，先看版式对不对味。',
        '小改动用设计模式点选微调，省生成额度。',
        '满意后一键部署拿到链接，同时把代码同步到 GitHub。',
        '后续迭代拉回本地，用免费模型在 IDE 里继续改，不再消耗 v0 额度。',
      ],
      pitfall: '避坑：别在 v0 里反复整页重生成试风格，额度烧得飞快；先定风格关键词再生成。',
    },
  },
  {
    id: 'dify',
    name: 'Dify 可视化 Agent 工作流',
    shortName: 'Dify',
    badge: '可视化工作流',
    category: 'agent',
    officialUrl: 'https://dify.ai/',
    heroImg: 'https://dify.ai/assets/og/default.png',
    oneLiner: '开源可视化 AI 应用平台，拖拽画布搭工作流、挂知识库做 RAG，做好一键发布成 API 或网页应用。',
    boundSeriesIds: ['multi-agent-series'],
    wechatKeywords: ['dify', '工作流', 'rag', '知识库', '自部署'],
    audience: '适合想搭客服机器人、知识库问答或自动化流程，又不想从零写后端的人。',
    strengths: [
      '工作流画布拖拽编排，分支、循环、工具调用都看得见，调试直观。',
      '知识库 RAG 开箱即用，上传文档就能做带出处的问答。',
      '云端免费层能直接用，也能 Docker 自部署，数据留在自己手里。',
    ],
    limits: [
      '自部署要自己维护服务器和升级，云端免费层则有功能与额度限制。',
      '复杂工作流节点多了调试成本上升，需要耐心看运行日志。',
      '效果上限取决于接的模型，免费小模型做 Agent 推理容易掉链子。',
    ],
    pricingNote: '云端有免费层可体验，更多额度和团队功能在付费套餐里；开源版自部署免费，以官网为准。',
    chinaAccess: '云端版国内访问以实际网络为准；自部署在国内服务器上则完全直连。',
    lastVerifiedAt: '2026-12-20',
    step1Install: {
      summary: '新手先用云端版零安装体验；想自部署的用 Docker 一条命令拉起来。',
      platformNote: '云端版浏览器打开 dify.ai 即可；自部署需要一台装好 Docker 的服务器或电脑。',
      command: 'git clone https://github.com/langgenius/dify.git && cd dify/docker && cp .env.example .env && docker compose up -d',
      visualType: 'browser',
      visualCaption: '打开 dify.ai 注册 → 创建应用 → 选聊天助手或工作流模板开始搭',
      tips: [
        '先在云端版把流程跑通，再决定要不要自部署，少走弯路。',
        '自部署前先看官方对内存的要求，小服务器别硬上。',
        '第一次建应用先选官方模板改，比空白画布快很多。',
      ],
    },
    step2Plugins: {
      summary: 'Dify 的核心是「模型供应商插件 + 知识库 + 工作流节点」，三样配齐就能交付。',
      items: [
        {
          name: '模型供应商插件',
          purpose: '在插件市场装 OpenAI 兼容、硅基流动等供应商，填 Key 就能选模型。',
          required: true,
        },
        {
          name: '知识库（RAG）',
          purpose: '上传 PDF、Word、网页，自动切分向量化，回答时带引用出处。',
          required: true,
        },
        {
          name: '工作流画布节点',
          purpose: '条件分支、HTTP 请求、代码执行拖拽编排，复杂流程一目了然。',
        },
        {
          name: '发布为 API / 网页应用',
          purpose: '做好一键发布，前端或公众号后端直接调 API 接入。',
        },
      ],
      configLabel: '发布后调用聊天 API 示例',
      configSnippet: `curl -X POST "https://api.dify.ai/v1/chat-messages" \\
  -H "Authorization: Bearer app-你的应用Key" \\
  -H "Content-Type: application/json" \\
  -d '{"inputs": {}, "query": "你好，介绍一下你自己", "response_mode": "blocking", "user": "user-001"}'`,
    },
    step3Models: {
      summary: '对话模型、向量模型、重排模型分开选，RAG 效果一半看这组搭配。',
      recommendations: [
        {
          scenario: '知识库问答 / 客服',
          model: 'DeepSeek / Qwen 主力档',
          reason: '中文理解和引用遵循都稳，免费层就能跑。',
          badge: '首选日常',
        },
        {
          scenario: '知识库向量化',
          model: 'bge-m3 等开源向量模型',
          reason: '中英混合文档检索效果好，可走免费平台接入。',
          badge: 'RAG 必备',
        },
        {
          scenario: 'Agent 工具调用 / 复杂流程',
          model: 'Qwen3 / DeepSeek 旗舰档',
          reason: '推理和函数调用更可靠，节点不容易走错分支。',
          badge: '复杂任务',
        },
      ],
    },
    step4FreeModel: {
      summary: '云端免费层加免费模型插件，零成本就能把第一个知识库应用跑起来。',
      route: 'Dify 云端免费层 + 硅基流动等免费模型插件',
      baseUrl: 'https://api.siliconflow.cn/v1',
      configSnippet: `插件：OpenAI-API-compatible（插件市场安装）
API Key：填硅基流动等平台的免费 Key
API 地址：https://api.siliconflow.cn/v1
模型名称：deepseek-ai/DeepSeek-V3（或平台标免费的模型 ID）`,
      steps: [
        '注册 Dify 云端版，在插件市场安装模型供应商插件。',
        '去硅基流动等平台免费申请 API Key，填进插件配置。',
        '建一个聊天助手应用，选刚配的免费模型，挂上你的知识库。',
        '预览里问几个问题验证引用出处，没问题就发布成网页应用分享。',
      ],
      pitfall: '避坑：知识库文档切分太碎或太粗都会让回答变差，先用默认设置跑通，再慢慢调参数。',
    },
  },
];
