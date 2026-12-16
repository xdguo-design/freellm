export type PageId = 'home' | 'models' | 'agents' | 'vps' | 'skills' | 'ontology';

export interface BriefItem {
  id: string;
  code: string;
  cat: string;
  meta: string;
  title: string;
  summary: string;
  cmd?: string;
  url?: string;
  points: string[];
}

export const IMAGES = {
  agentHub:
    'https://lh3.googleusercontent.com/aida/ALJJyrCy5Ivehmy-7zVcVGKjsmPRpXF0UF5XhHxZpWV9eDf6z3JBXQqS4zXpf8aUQ5b2fdckcFKap2VexBYPlP851SlG6DTbz7gSkb63fSlBXg0uTr0qTUs_sZcvaPndlopEh0bwQcpIBrDyJ2W2-P6mXuNl16ylXEKoZj8oz3PleMZCl1PzPN5wLH-ciOpM4JV5SBCyb2-ctdFk6NiagUhNdkFatUGSX1AVrJCuYp8NZljzicYO9iL4-MI6oA',
  heroOntology:
    'https://lh3.googleusercontent.com/aida/ALJJyrAMsi1lBLb19Zzi8xQ8il83En21W45SxuvXWC7ygvnX02rWsdkNCEIETJivHPbKl9X0UyZn9Aw8HE_QZ9n6B8eL092IIG_HbaHdKoaSJGvNlGsWG0274NmuTO1IE6tg4rg1m0JfcFdZlqgLhkOGpie4hHA52-7UIDo2TuMyXBrdhB0MJ13KdMM0yU1K6P2xmy5XxLr5qWzS6SVIwGNWk5Em2WzH6WRKbl12LgjeJzhyyueF2PeWHd4qgRUxOzVMPzQa',
  mcpGit:
    'https://lh3.googleusercontent.com/aida/ALJJyrDqlgjT6JqFceTBPvlEmU91B5V9he3RoEJCY_Fdkn85zw_TnMB1xtOd2bO2AGSiB9jynniOdcefhMaBa0ROHqXXSjaPt8SEd2DKgbCHQIkw79hMnS0My0WbgqfpCTywJdOFTs0jgoe6DUsu1rJGA7mSXUob4fhath7TFl_WZDFtTpeNlPun6qB-rvwP_qdg6zl4U9mbUj9xkcTHTGJw29x8QN2sfICkwz2cc_DoSS6z7yXuzUcMsT3s',
  ontologyRdf:
    'https://lh3.googleusercontent.com/aida/ALJJyrDmEao7vxTRgObK8TCZprrsPwVNzcyuyp-77yT24OEhBf4vCzbPw1sjDs3HKUXEvV4Xhyonpu9h7WkJ9kABpi8QkQhlay1RIle6vPW8y90Nt0zFJKdEYNzt7EkzbkVIPgGHcKDWCltDPCS-Ptcv9X0hxba6PJGeA4GWfzvkApkH1reAtmuxa6qrSJNu4d2DnlEftnQBaGuiWVIVF_r9HfEqEy9dOHe2mdqrsWGnRuBShHm-BebPy-QMThqO4R8',
  vpsNetwork:
    'https://lh3.googleusercontent.com/aida/ALJJyrAUemh0BWgtreqQXJ_IF-dhOb_31QpD0mMI0-NwkDp8KvyadomroCbSsEwOxlU3oTHT3uILTTxOiny0T_cgSm42Ly_ch86CBEucVoMCNK70TT3D3svQmweyph-eCN5lygnbKYkA_xuv4uDtBTtLk957QlAqBrvXCBxAhdzyEXSeM-RAZyBMV-3VIbKziCVMD0rFyKTqvzHAlU6bHCyZTuk1t4oIH9sN-4RDzfVbKkeaEXCMVA2YWpkx3oPm',
};

export const BRIEFS: Record<string, BriefItem> = {
  'hero-ontology': {
    id: 'hero-ontology',
    code: '01',
    cat: '动态本体 × MCP',
    meta: '2026.12.15 · 约 9 分钟阅读',
    title: '动态本体与 MCP 协议如何重塑多 Agent 长期记忆架构',
    summary:
      '结合 OWL 2 推理与动态 RDF 三元组演化的记忆层正在取代纯向量检索，成为长程开源 Agent 框架的确定性底座。',
    cmd: 'ollama run deepseek-v3.2 --mcp-rdf',
    points: [
      '纯向量相似度检索在多跳因果、时间演化与否定逻辑上容易漂移，显式本体约束可锚定实体边界。',
      '通过 MCP 协议暴露只读 SPARQL 查询与增量 SHACL 校验工具，Agent 写入业务系统前可先验证一致性。',
      '采用时间切片与版本图谱实现热更新，无需停机即可完成业务概念对齐。',
    ],
  },
  'agent-openhands': {
    id: 'agent-openhands',
    code: '02',
    cat: 'Agent 生态',
    meta: 'v2.4.1 · 约 7 分钟阅读',
    title: 'OpenHands 本地 Agent 沙箱包实测与多仓库编排指南',
    summary:
      '新版本地沙箱包集成浏览器可视化回放与多仓库协同创建向导，支持 Docker Desktop 一键拉起与离线配置导出。',
    cmd: 'docker pull ghcr.io/all-hands-ai/openhands:2.4.1',
    points: [
      '引入有向状态图检查点回滚机制，长程代码重构出错时可秒级退回至上一个干净提交。',
      '支持挂载本地免费量化模型端点，配合受限网络沙箱实现零数据出域。',
      '内置 12 套 YAML 工作流模板，覆盖自动 PR 审查、单元测试补全与文档同步。',
    ],
  },
  'agent-workflow': {
    id: 'agent-workflow',
    code: '03',
    cat: 'Agent 编排',
    meta: '限时 6 折 · 约 6 分钟阅读',
    title: 'Agent 编排平台算力包与 12 套生产级工作流模板拆解',
    summary:
      '将代码审查、自动提 PR 与定时情报抓取沉淀为声明式 YAML 节点，支持可视化调试与标准 JSON 导出。',
    cmd: 'npx @ainexus/agent-cli init --template pr-review',
    points: [
      '每个任务节点支持绑定独立免费模型路由，主推理与轻量摘要分流降低 65% Token 成本。',
      '高风险写入动作内置人工审批断点，防止自主代理误操作生产分支。',
      '年付算力包限时 6 折，折合 $7.9/月起并附赠 50GB 持久化向量缓存。',
    ],
  },
  'mcp-git': {
    id: 'mcp-git',
    code: '04',
    cat: 'MCP Server',
    meta: '★ 4.8k · 评测 9.4/10',
    title: 'mcp-git-graph-analyzer：跨文件依赖图谱与影响面分析',
    summary:
      '在 Claude Desktop 与 Cursor 中直接解析 Git 提交历史与符号依赖图谱，重构前自动输出高风险影响面清单。',
    cmd: 'npx -y @ainexus/mcp-git-graph-analyzer --repo .',
    points: [
      '单命令零配置启动，无需额外搭建 Python 虚拟环境即可分析 TypeScript / Python / Go 仓库。',
      '采用最小权限只读 Stdio 传输，杜绝 Agent 在未授权目录下执行写操作。',
      '实测在中大型单体仓库中可将上下文无关文件噪音减少 54%。',
    ],
  },
  'skill-rdf': {
    id: 'skill-rdf',
    code: '05',
    cat: 'Agent Skill',
    meta: '★ 2.1k · 评测 9.1/10',
    title: 'skill-rdf-sparql-builder：消除本体查询幻觉的工程技能包',
    summary:
      '为编码助手注入标准 SPARQL 1.1 查询校验与 Turtle 语法检查能力，实测将本体查询幻觉率降低 68%。',
    cmd: 'git clone https://github.com/ainexus-lab/skill-rdf-sparql',
    points: [
      '内置 W3C 标准命名空间校验与前缀自动补全，避免 AI 捏造不存在的 RDF 属性 URI。',
      '支持将自然语言多跳问题拆解为可验证的子图模式（Graph Pattern）。',
      '兼容 Claude Code、Cursor 与本地 CLI Agent，支持版本化目录管理。',
    ],
  },
  'awesome-skills': {
    id: 'awesome-skills',
    code: '03',
    cat: 'GitHub 精选',
    meta: '+1.4k Stars · 9.6/10',
    title: 'awesome-mcp-skills：可版本化管理的工程技能包合集',
    summary:
      '把团队代码审查、设计规范与发布检查单沉淀为 SKILL.md 目录，随仓库演进。',
    cmd: 'npx @ainexus/skill-sync pull awesome-mcp-skills',
    points: [
      '包含 180+ 经过真实项目验证的声明式 Skill 模板。',
      '支持按需加载参考文档的分层模式，避免上下文窗口膨胀。',
      '实测可显著降低团队 PR 返工率与代码风格偏差。',
    ],
  },
  'mcp-browser': {
    id: 'mcp-browser',
    code: '04',
    cat: 'MCP Server',
    meta: '★ 3.5k · 评测 9.2/10',
    title: 'mcp-headless-dom-snapshot：低开销无头浏览器代理',
    summary: '基于结构化无障碍树快照定位页面元素，大幅节省多模态 Token 成本。',
    cmd: 'npx -y @ainexus/mcp-headless-dom-snapshot',
    points: [
      '对比纯截图循环，Token 消耗降低 72%，操作延迟缩短一半。',
      '内置弹窗检测与确定性子任务封装，防止死循环。',
      '支持导出可复用的 Playwright 验证脚本。',
    ],
  },
  'vps-tokyo': {
    id: 'vps-tokyo',
    code: '06',
    cat: 'VPS 与网络',
    meta: '38ms · $29.9/年',
    title: '东京 CN2 GIA 2C4G 轻量节点实测：MCP 网关与知识库部署',
    summary:
      '晚高峰丢包率仅 0.1%，预装 Docker 与 WireGuard，适合个人开发者搭建低延迟模型聚合路由与私有检索节点。',
    cmd: 'docker compose up -d vps-ai-gateway',
    points: [
      '三网直连 CN2 GIA 路由，晚高峰至华东/华南平均 RTT 稳定在 35–42ms 之间。',
      '4GB 内存可同时常驻轻量化 API 聚合网关、SQLite-vec 向量库与单容器 MCP Server。',
      '提供 WireGuard 一键组网脚本，本地 IDE 可安全直连远端私有工具链。',
    ],
  },
  'vps-arm64': {
    id: 'vps-arm64',
    code: '07',
    cat: '边缘网络硬件',
    meta: '10Gbps · 满载 11W',
    title: 'ARM64 边缘推理路由与软路由方案对比：RK3588 vs N100',
    summary:
      '实测低功耗家用/工作室边缘节点运行本地向量检索、Tailscale 组网与轻量量化模型的能效比表现。',
    cmd: 'tailscale up --advertise-routes=10.10.0.0/24',
    points: [
      'RK3588 在 7×24 小时向量库常驻与网关转发下整机功耗仅 6–11W，静音无风扇。',
      'N100 凭借 x86 生态兼容性在 Docker 多架构镜像拉取与 OpenVINO 加速上更省心。',
      '配合 Tailscale 子网路由，外出笔记本可零配置访问家中本地模型与知识库。',
    ],
  },
  'vps-lax': {
    id: 'vps-lax',
    code: '04',
    cat: '北美计算节点',
    meta: '142ms · $39/年',
    title: '美西 AS9929 4C8G 节点：OpenHands 远端沙箱实战',
    summary: '8GB 大内存直接跑完整 Docker 沙箱，直连北美模型 API 零中转延迟。',
    cmd: 'docker compose up -d openhands-remote',
    points: [
      '联通/电信去程回程均走 9929 精品网，SSH 交互跟手不卡顿。',
      '8GB 内存可流畅编译大型 TypeScript / Rust 项目并运行无头浏览器。',
      '适合作为夜间定时异步编程 Agent 的执行宿主机。',
    ],
  },
  'gateway-guide': {
    id: 'gateway-guide',
    code: '01',
    cat: '组网方案',
    meta: 'Docker · WireGuard',
    title: '如何用 $29.9/年 VPS 搭建私人多模型聚合网关',
    summary: '将云端免费 API 密钥统一托管在私有网关容器中，本地 IDE 仅通过加密隧道调用。',
    cmd: 'docker compose up -d vps-ai-gateway',
    points: [
      '支持统一 OpenAI 兼容格式，自动在 DeepSeek / Qwen / Gemini 免费节点间故障切换。',
      '配合 WireGuard 或 Tailscale，无需将网关端口暴露到公网。',
      '开启本地请求日志与 Token 配额统计，避免超出免费速率限制。',
    ],
  },
  'onto-owl': {
    id: 'onto-owl',
    code: '08',
    cat: '本体基础精讲',
    meta: '2026.12.13 · 约 10 分钟阅读',
    title: '从 RDF 三元组到 OWL 2 DL 公理体系：图解语义网推理边界',
    summary:
      '用 10 分钟梳理主谓宾三元组、RDFS 继承约束与 HermiT 推理机在企业知识库中的实际应用边界。',
    cmd: 'riot --validate enterprise_schema.ttl',
    points: [
      'RDF 负责以图结构记录事实，RDFS 定义类与属性层级，OWL 2 DL 则提供可判定的逻辑公理。',
      '合理使用 owl:equivalentClass 与传递属性可自动补全隐含关系，减少人工规则维护。',
      '生产环境建议配合 SHACL 进行闭世界数据完整性校验，弥补 OWL 开世界假设的不足。',
    ],
  },
  'onto-dynamic': {
    id: 'onto-dynamic',
    code: '09',
    cat: '动态本体前沿',
    meta: '2026.12.14 · 约 12 分钟阅读',
    title: '动态本体 (Dynamic Ontology) 与时空版本控制实战',
    summary:
      '介绍如何结合 LLM 实体抽取与 SHACL 形状校验，在不中断线上 Agent 服务的前提下完成增量本体热更新。',
    cmd: 'sparql --query dynamic_ontology_v2.rq',
    points: [
      '区分静态核心词典与动态业务扩展层，避免每次需求变更都重构整套 OWL 公理。',
      '利用 owl:hasKey 与 validAt 时间戳属性记录概念演化轨迹，支持历史状态回溯查询。',
      '在医疗与研发知识库场景中，混合检索（向量 + 本体子图）召回准确率提升显著。',
    ],
  },
  openhands: {
    id: 'openhands',
    code: '01',
    cat: 'Agent 沙箱',
    meta: 'v2.4.1 · MIT 开源',
    title: 'OpenHands 本地 Agent 沙箱包实测与多仓库编排指南',
    summary: '集成浏览器回放、终端执行与多仓库协同向导，支持挂载免费本地量化模型。',
    cmd: 'docker pull ghcr.io/all-hands-ai/openhands:2.4.1',
    points: [
      '引入有向状态图检查点回滚机制，长程重构失败可秒级恢复。',
      '内置无头浏览器与文件系统沙箱，杜绝宿主机误删风险。',
      '可无缝对接 Ollama / vLLM / OpenRouter 免费节点。',
    ],
  },
  dify: {
    id: 'dify',
    code: '02',
    cat: '可视化编排',
    meta: 'v1.2.0 · Apache-2.0',
    title: 'Dify 工作流引擎 + MCP 插件市场上线评测',
    summary: '通过可视化连线快速构建知识库问答与多步 Agent，零代码接入 MCP 工具链。',
    cmd: 'git clone https://github.com/langgenius/dify',
    points: [
      '原生支持导入外部 MCP Server，扩展能力无需手写胶水代码。',
      '内置条件分支、迭代节点与模型故障自动切换策略。',
      '支持一键发布为 API 端点或嵌入现有 Web 应用。',
    ],
  },
  cline: {
    id: 'cline',
    code: '03',
    cat: 'IDE 编码代理',
    meta: 'v3.8 · VS Code / Cursor',
    title: 'Cline / Roo Code 配合免费模型的零成本编码工作流',
    summary: '在编辑器内直接读取仓库上下文、修改多文件并自动运行单测验证。',
    cmd: 'code --install-extension saoudrizwan.claude-dev',
    points: [
      '支持将规划（Plan）与执行（Act）拆分为不同模型，大幅节省额度。',
      '每条终端命令与文件写入均支持人工确认或白名单自动放行。',
      '原生兼容 MCP 协议，可直接查询本地数据库与 Git 历史。',
    ],
  },
  codex: {
    id: 'codex',
    code: '04',
    cat: '官方终端 CLI',
    meta: 'Apache-2.0 · OpenAI Codex CLI',
    title: 'Codex CLI：介绍、使用与实战优化指南',
    summary:
      'OpenAI 开源终端编码代理，默认在 macOS Seatbelt / Linux Docker 沙箱中执行命令，兼顾安全与极速响应。',
    cmd: 'npm i -g @openai/codex && codex',
    points: [
      '使用方式：全局安装 npm i -g @openai/codex 后，在项目目录直接运行 codex 即可交互式改码或传入自然语言指令。',
      '权限优化：提供 suggest（仅建议）、auto-edit（自动改文件）与 full-auto 三档模式，日常重构推荐 auto-edit。',
      '成本与规范：在仓库根目录维护 AGENTS.md 写明构建与单测命令，可显著减少无效探索回合，并支持配置兼容端点。',
    ],
  },
  claude: {
    id: 'claude',
    code: '05',
    cat: '官方终端 CLI',
    meta: 'Subagents · Claude Code',
    title: 'Claude Code：大型仓库上下文与子代理优化',
    summary: 'Anthropic 官方终端智能体，擅长跨多模块架构重构、自动化排错与 Hook 工作流闭环。',
    cmd: 'npm i -g @anthropic-ai/claude-code',
    points: [
      '使用方式：运行 npm i -g @anthropic-ai/claude-code 并登录，支持在终端直接 @文件名 或粘贴报错堆栈排查。',
      '上下文优化：长会话中及时执行 /compact 提炼阶段摘要，避免历史对话挤占缓存命中率与推理精度。',
      '高级进阶：在 CLAUDE.md 分层沉淀项目约定，配合只读子代理并发检索代码库，并挂载 MCP 连接数据库或 Git。',
    ],
  },
  gemini: {
    id: 'gemini',
    code: '06',
    cat: '官方终端 CLI',
    meta: '1M Context · 免费每日额度',
    title: 'Gemini CLI：百万上下文与零成本日常开发',
    summary: 'Google 开源终端代理，个人账号即可领取高额免费调用，适合全库审计、文档生成与联网查证。',
    cmd: 'npx https://github.com/google-gemini/gemini-cli',
    points: [
      '使用方式：无需预先全局安装，直接 npx https://github.com/google-gemini/gemini-cli 登录 Google 账号即可开用。',
      '全库吞吐优化：利用 1M 超长上下文与 @目录 语法一次性分析整个模块依赖，比切片 RAG 更不易漏掉边界条件。',
      '规则与联网：在根目录放置 GEMINI.md 约束代码风格与禁止修改的目录，遇到新库 API 可直接触发内置搜索核验。',
    ],
  },
  pi: {
    id: 'pi',
    code: '07',
    cat: '极简高扩展',
    meta: 'pi-coding-agent · 极低开销',
    title: 'Pi Agent：极简原语与本地模型低延迟调优',
    summary:
      '去除臃肿提示词与复杂框架束缚，仅保留 read / write / edit / bash 四项核心工具的高响应编码代理。',
    cmd: 'npm i -g @mariozechner/pi-coding-agent',
    points: [
      '使用方式：执行 npm i -g @mariozechner/pi-coding-agent，支持通过环境变量或配置文件秒切任意兼容模型。',
      '延迟优化：内置系统提示词极短，配合本地 Ollama / vLLM 或免费 API 时首字响应极快，几乎不浪费上下文窗口。',
      '扩展机制：可通过 TypeScript 轻量扩展自定义工具与会话钩子，非常适合单文件精修与高频终端脚本编写。',
    ],
  },
  orca: {
    id: 'orca',
    code: '08',
    cat: '多代理编排',
    meta: 'DAG 调度 · 异构模型路由',
    title: 'Orca：多 Agent 协同调度与算力成本优化',
    summary:
      '面向长程任务的轻量级编排与调度框架，把复杂需求拆解为有向无环图节点并按难度路由不同模型。',
    cmd: 'npx @ainexus/orca-cli run --graph workflow.yaml',
    points: [
      '使用方式：使用 workflow.yaml 定义规划、编码、测试节点及重试策略，通过 orca-cli 一键拉起并监控状态。',
      '成本优化：顶层规划节点绑定强推理模型，子任务代码生成与单测修复路由至免费或轻量模型，综合成本直降 75%。',
      '容错恢复：每个节点执行结果自动落盘为检查点，单步失败或限流时支持断点续跑，无需从头消耗额度。',
    ],
  },
  'guide-enterprise': {
    id: 'guide-enterprise',
    code: '01',
    cat: '公理体系',
    meta: '2026.12.13 · 约 10 分钟阅读',
    title: '重识本体：为什么企业级 AI 离不开显式语义层',
    summary: '大语言模型擅长在概率空间中联想，而企业本体回答的是实体边界、允许触发的动作与因果约束。',
    points: [
      '传统数仓只回答“字段在哪里”，企业本体定义“对象是什么、彼此关系为何、允许触发哪些动作”。',
      '当 Agent 拥有写入业务系统的权限时，形式化本体成为约束幻觉与审计决策的核心底座。',
      '推荐采用轻量渐进建模路径：从核心业务动词与状态机切入，避免陷入沉重的静态词典泥潭。',
    ],
  },
  'guide-dynamic': {
    id: 'guide-dynamic',
    code: '02',
    cat: '动态本体',
    meta: '2026.12.14 · 约 12 分钟阅读',
    title: '动态本体与时空版本控制：应对业务概念漂移',
    summary: '结合 LLM 增量实体抽取与 SHACL 形状校验，在不中断线上 Agent 服务的前提下完成本体热更新。',
    points: [
      '区分静态核心词典与动态业务扩展层，避免每次需求变更都重构整套 OWL 公理。',
      '利用 owl:hasKey 与 validAt 时间戳属性记录概念演化轨迹，支持历史状态回溯查询。',
      '在医疗与研发知识库场景中，混合检索（向量 + 本体子图）召回准确率提升显著。',
    ],
  },
  'guide-graphrag': {
    id: 'guide-graphrag',
    code: '03',
    cat: '神经符号',
    meta: '2026.12.15 · 约 9 分钟阅读',
    title: 'GraphRAG × 本体约束：多跳检索精度提升实践',
    summary: '当向量检索在否定逻辑与跨文档关系上频频失手，轻量级 Schema 抽取如何将维护成本降至 1/5。',
    points: [
      '拆解纯向量检索在否定逻辑、时间演化与实体消歧三类问题上的典型失效案例。',
      '展示如何用极简 RDFS/SHACL 约束驱动图谱构建，将维护成本控制在传统知识工程的五分之一。',
      '对比混合检索（BM25 + 向量 + 本体子图）在法律与技术文档基准上的多跳召回提升。',
    ],
  },
};

export interface FreeModelRow {
  id: string;
  name: string;
  badge: string;
  badgeVariant: 'secondary' | 'neutral';
  provider: string;
  context: string;
  quota: string;
  latency: string;
  capability: string;
  endpoint: string;
  cats: ('api' | 'open' | 'coding')[];
}

export const FREE_MODELS: FreeModelRow[] = [
  {
    id: 'deepseek-v3',
    name: 'DeepSeek-V3.2-Chat',
    badge: 'MIT',
    badgeVariant: 'secondary',
    provider: 'OpenRouter / 硅基流动免费通道',
    context: '128K',
    quota: '¥0 / 1M tokens',
    latency: '380ms',
    capability: '原生 Tool Call',
    endpoint: 'https://api.ainexus.dev/v1/deepseek-v3.2',
    cats: ['api', 'open', 'coding'],
  },
  {
    id: 'qwen3-coder',
    name: 'Qwen3-Coder-Plus',
    badge: 'Apache 2.0',
    badgeVariant: 'secondary',
    provider: '阿里云百炼 / OpenRouter 限时免费',
    context: '256K',
    quota: '200万 / 日',
    latency: '410ms',
    capability: 'MCP + 仓库级补全',
    endpoint: 'https://api.ainexus.dev/v1/qwen3-coder',
    cats: ['api', 'coding'],
  },
  {
    id: 'gemini-25-flash',
    name: 'Gemini 2.5 Flash',
    badge: 'API 免费层',
    badgeVariant: 'neutral',
    provider: 'Google AI Studio 原生多模态',
    context: '1M',
    quota: '15 RPM',
    latency: '290ms',
    capability: '多模态 Tool Call',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta',
    cats: ['api'],
  },
  {
    id: 'llama-4-scout',
    name: 'Llama-4-Scout-17B',
    badge: 'Llama 4',
    badgeVariant: 'secondary',
    provider: 'Groq / Cloudflare Workers AI',
    context: '512K',
    quota: '14.4K / 日',
    latency: '165ms',
    capability: '极速路由 / 摘要',
    endpoint: 'https://api.groq.com/openai/v1',
    cats: ['api', 'open'],
  },
  {
    id: 'glm-45-flash',
    name: 'GLM-4.5-Flash',
    badge: '永久免费',
    badgeVariant: 'secondary',
    provider: '智谱开放平台标准免费节点',
    context: '128K',
    quota: '不限量并发 5',
    latency: '340ms',
    capability: '中文本体抽取',
    endpoint: 'https://open.bigmodel.cn/api/paas/v4/',
    cats: ['api', 'open', 'coding'],
  },
];

export const AGENT_TEMPLATES = {
  review: {
    key: 'review' as const,
    label: '代码审查',
    badge: '代码审查模板',
    cmd: '$ npx @ainexus/agent-cli init --template pr-review',
    cost: '¥0.00 (免费节点)',
    guard: '只读沙箱 + 人工断点',
    yaml: `name: pr-security-reviewer
model: deepseek-v3.2 (free-tier)
sandbox: docker-rootless
steps:
  - fetch_git_diff
  - mcp_dependency_graph
  - shacl_policy_check
  - human_approval_gate`,
  },
  intel: {
    key: 'intel' as const,
    label: '情报抓取',
    badge: '定时情报模板',
    cmd: '$ npx @ainexus/agent-cli init --template tech-digest',
    cost: '¥0.00 (Gemini 免费层)',
    guard: '域名白名单 + 摘要去重',
    yaml: `name: daily-ai-intel-bot
model: gemini-2.5-flash (free-tier)
schedule: "0 8 * * *"
steps:
  - fetch_arxiv_and_github
  - ontology_entity_extract
  - push_markdown_digest`,
  },
  refactor: {
    key: 'refactor' as const,
    label: '多库重构',
    badge: '多库重构模板',
    cmd: '$ npx @ainexus/agent-cli init --template multi-repo',
    cost: '¥0.00 (Qwen3-Coder 免费)',
    guard: 'Git 检查点秒级回滚',
    yaml: `name: cross-repo-refactor
model: qwen3-coder-plus
sandbox: openhands-v2.4
steps:
  - build_ast_symbol_map
  - apply_patch_with_tests
  - auto_rollback_on_fail`,
  },
};

export const CLI_AGENTS = [
  {
    id: 'codex',
    cat: 'cli' as const,
    badge: '官方终端 CLI',
    badgeStyle: 'bg-light-secondary-container text-light-on-secondary-container',
    meta: 'Apache-2.0',
    metaColor: 'text-light-secondary',
    title: 'Codex CLI (OpenAI)',
    desc: '轻量级开源终端编码代理，内置沙箱隔离执行、多模态截图输入与审批分级机制，适合快速改码与脚本调试。',
    cmd: 'npm i -g @openai/codex && codex',
    copyCmd: 'npm i -g @openai/codex',
    copyLabel: '复制安装',
    tipPrefix: '配置项目根目录 ',
    tipCode1: 'AGENTS.md',
    tipMid: ' 约束测试命令，搭配 ',
    tipCode2: '--approval-mode auto-edit',
    tipSuffix: ' 减少确认中断。',
  },
  {
    id: 'claude',
    cat: 'cli' as const,
    badge: '官方终端 CLI',
    badgeStyle: 'bg-light-secondary-container text-light-on-secondary-container',
    meta: 'Subagents · MCP',
    metaColor: 'text-light-primary',
    title: 'Claude Code',
    desc: '深度理解大型代码库的智能终端代理，原生支持子代理并发委派、Hook 拦截器与 MCP 工具链扩展。',
    cmd: 'npm i -g @anthropic-ai/claude-code',
    copyCmd: 'npm i -g @anthropic-ai/claude-code',
    copyLabel: '复制安装',
    tipPrefix: '善用 ',
    tipCode1: '/compact',
    tipMid: ' 压缩长对话并写入 ',
    tipCode2: 'CLAUDE.md',
    tipSuffix: '，将检索任务交给只读子代理大幅省 Token。',
  },
  {
    id: 'gemini',
    cat: 'cli' as const,
    badge: '免费额度高',
    badgeStyle: 'bg-light-secondary-container text-light-on-secondary-container',
    meta: '1M Context',
    metaColor: 'text-light-secondary',
    title: 'Gemini CLI',
    desc: 'Google 开源终端代理，个人账号登录即享高额免费调用，支持百万级上下文吞吐与内置网页搜索校验。',
    cmd: 'npx https://github.com/google-gemini/gemini-cli',
    copyCmd: 'npx https://github.com/google-gemini/gemini-cli',
    copyLabel: '复制启动',
    tipPrefix: '通过 ',
    tipCode1: 'GEMINI.md',
    tipMid: ' 固定输出规范，利用 ',
    tipCode2: '@目录',
    tipSuffix: ' 一次性喂入全库做架构级审计。',
  },
  {
    id: 'pi',
    cat: 'lean' as const,
    badge: '极简高扩展',
    badgeStyle: 'bg-light-surface-variant text-light-on-surface-variant',
    meta: '零冗余提示词',
    metaColor: 'text-light-on-surface-variant',
    title: 'Pi (pi-coding-agent)',
    desc: '极简主义终端编码代理，仅保留读写编辑与 Bash 四项核心原语，支持动态加载自定义扩展与多模型热切换。',
    cmd: 'npm i -g @mariozechner/pi-coding-agent',
    copyCmd: 'npm i -g @mariozechner/pi-coding-agent',
    copyLabel: '复制安装',
    tipPrefix: '系统提示词不足千字，搭配本地 Ollama / 免费 API 时首字延迟最低，适合高频迭代与单文件精修。',
    tipCode1: '',
    tipMid: '',
    tipCode2: '',
    tipSuffix: '',
  },
  {
    id: 'orca',
    cat: 'lean' as const,
    badge: '多代理编排',
    badgeStyle: 'bg-light-tertiary-container text-light-on-tertiary-container',
    meta: 'DAG · 异构路由',
    metaColor: 'text-light-primary',
    title: 'Orca 调度与编排框架',
    desc: '面向长程复杂任务的轻量级多 Agent 调度器，支持把规划、编码、测试拆给不同价位模型并自动重试恢复。',
    cmd: 'npx @ainexus/orca-cli run --graph workflow.yaml',
    copyCmd: 'npx @ainexus/orca-cli run --graph workflow.yaml',
    copyLabel: '复制命令',
    tipPrefix: '采用「强模型规划 + 免费小模型并发执行」混合路由策略，复杂任务成本可直降 75% 以上。',
    tipCode1: '',
    tipMid: '',
    tipCode2: '',
    tipSuffix: '',
  },
];

export const STACK_DATA = {
  rdf: {
    key: 'rdf' as const,
    shortLabel: 'RDF 1.2',
    label: 'RDF 1.2 数据模型',
    icon: 'share',
    badge: 'W3C 事实层',
    standard: 'Turtle / JSON-LD',
    title: 'RDF (Resource Description Framework)',
    desc: '用全球唯一的 URI 标识实体，通过 (主语 Subject, 谓语 Predicate, 宾语 Object) 三元组构成有向标记图。RDF 1.2（RDF-star）更允许直接为“边”附加置信度与来源时间戳，非常适合表达 AI 抽取的事实证据。',
    value: '消除跨文档实体歧义，保留可追溯的证据来源（Provenance）。',
    limit: '仅负责记录事实图谱，本身不包含类继承或互斥约束推理。',
    codeLabel: '示例：RDF 1.2 嵌入式三元组 (Turtle)',
    code: `@prefix ex: <https://ainexus.dev/onto#> .
@prefix prov: <http://www.w3.org/ns/prov#> .

<< ex:DeepSeekV3 ex:supports ex:ToolCall >>
  prov:wasDerivedFrom ex:Benchmark_2026_12 ;
  ex:confidence "0.98"^^xsd:decimal .`,
  },
  rdfs: {
    key: 'rdfs' as const,
    shortLabel: 'RDFS',
    label: 'RDFS 词汇继承',
    icon: 'account_tree',
    badge: '轻量词汇表',
    standard: 'RDFS Schema',
    title: 'RDFS (RDF Schema) 类层级与域值域约束',
    desc: '在 RDF 之上引入 Class、subClassOf、subPropertyOf、domain 与 range。只需声明轻量继承树，推理机即可在检索时自动将子类实体归并到父类查询结果中。',
    value: '以极低计算开销实现语义泛化，提升 GraphRAG 多跳召回率。',
    limit: '无法表达基数限制（如“最多 1 个主节点”）或互斥类声明。',
    codeLabel: '示例：RDFS 类继承与属性域声明',
    code: `:CodingAgent rdfs:subClassOf :AutonomousAgent .
:executesSkill rdfs:domain :AutonomousAgent ;
               rdfs:range :MCPCapability .`,
  },
  owl: {
    key: 'owl' as const,
    shortLabel: 'OWL 2',
    label: 'OWL 2 逻辑公理',
    icon: 'psychology',
    badge: '逻辑公理层',
    standard: 'OWL 2 DL / RL',
    title: 'OWL 2 (Web Ontology Language) 形式化公理',
    desc: '基于描述逻辑（Description Logics），支持等价类（equivalentClass）、传递属性、反向属性与基数约束，让 Agent 能够发现“未明说但逻辑必然成立”的知识。',
    value: '为企业级智能体提供可审计、可证明的确定性推理底座。',
    limit: '遵循开世界假设（OWA），数据缺失不会自动判错，需配合 SHACL。',
    codeLabel: '示例：OWL 2 等价类与传递属性公理',
    code: `:TrustedMCP a owl:Class ;
  owl:equivalentClass [ owl:intersectionOf ( :MCPServer :AuditedRepo ) ] .
:dependsOn a owl:TransitiveProperty .`,
  },
  dynamic: {
    key: 'dynamic' as const,
    shortLabel: '动态本体',
    label: '动态本体与时间切片',
    icon: 'update',
    badge: '前沿演化架构',
    standard: 'Temporal Ontology',
    title: '动态本体 (Dynamic Ontology) 与时空切片',
    desc: '针对业务概念随时间演化与大模型持续抽取的新实体，采用“核心静态词典 + 动态版本切片”模式，通过有效时间区间（validFrom/validTo）与增量对齐补丁实现零停机热更新。',
    value: '解决长程 Agent 记忆中的概念漂移与历史状态回溯难题。',
    limit: '需要建立候选概念人工/自动抽检闭环，防止噪声污染主干本体。',
    codeLabel: '示例：带时空键的动态本体切片',
    code: `:AgentMemory rdfs:subClassOf :DynamicGraph ;
  owl:hasKey ( :sessionId :validAt ) .
:Memory_v4 :validAt "2026-12-15T18:00:00Z"^^xsd:dateTime .`,
  },
  shacl: {
    key: 'shacl' as const,
    shortLabel: 'SHACL',
    label: 'SHACL 护栏校验',
    icon: 'verified_user',
    badge: '护栏校验层',
    standard: 'W3C SHACL',
    title: 'SHACL (Shapes Constraint Language) 闭世界护栏',
    desc: '弥补 OWL 开世界假设的不足，专门用于校验大模型或外部工具写入 RDF 图谱的数据是否符合必填字段、数据类型与正则格式，把幻觉挡在知识库门外。',
    value: '在 Agent 写入业务数据库前进行确定性拦截，保障生产可靠性。',
    limit: '侧重结构与数值合规校验，不承担复杂逻辑关系推导。',
    codeLabel: '示例：SHACL 形状校验规则',
    code: `:ModelEntryShape a sh:NodeShape ;
  sh:targetClass :FreeModel ;
  sh:property [
    sh:path :contextWindow ;
    sh:minInclusive 4096 ;
    sh:datatype xsd:integer
  ] .`,
  },
};

export const AXIOMS = {
  transitive: {
    key: 'transitive' as const,
    label: 'owl:TransitiveProperty',
    shortLabel: 'Transitive',
    input: `:AgentA :delegatesTo :AgentB .
:AgentB :delegatesTo :AgentC .
:delegatesTo a owl:TransitiveProperty .`,
    output: `[Inferred] :AgentA :delegatesTo :AgentC .
[Status]   1 条隐含传递关系已物化`,
    latency: '耗时 1.4ms',
    shortLatency: '1.4ms',
  },
  inverse: {
    key: 'inverse' as const,
    label: 'owl:inverseOf',
    shortLabel: 'inverseOf',
    input: `:DeepSeekV3 :poweredBy :OpenRouterNode .
:poweredBy owl:inverseOf :hostsModel .`,
    output: `[Inferred] :OpenRouterNode :hostsModel :DeepSeekV3 .
[Status]   反向属性自动补全完成`,
    latency: '耗时 0.9ms',
    shortLatency: '0.9ms',
  },
  shacl: {
    key: 'shacl' as const,
    label: 'sh:NodeShape',
    shortLabel: 'SHACL 校验',
    input: `:AgentWrite_09 :targetQuota "-500"^^xsd:integer .
# 触发 SHACL 最小非负整数校验`,
    output: `[Violation] sh:minInclusive 0 校验失败！
[Action]    已拦截幻觉写入，保护业务账本`,
    latency: '耗时 1.8ms',
    shortLatency: '1.8ms',
  },
};

export const ONTO_TOOLS = [
  {
    id: 'jena',
    name: 'Apache Jena Fuseki',
    subtitle: '企业级 SPARQL 图数据库',
    mobileSub: 'RDF · SPARQL 1.1 图数据库',
    standard: 'RDF · RDFS · SPARQL 1.1',
    highlight: '内置推理引擎与 HTTP 端点，可直接作为 MCP 只读数据源',
    license: 'Apache-2.0',
    mobileBadge: 'Apache-2.0',
    cmd: 'docker run -p 3030:3030 stain/jena-fuseki',
    btnLabel: 'docker run',
  },
  {
    id: 'pyshacl',
    name: 'pySHACL + RDFLib',
    subtitle: 'Python 轻量本体校验库',
    mobileSub: 'Agent 写入闭世界校验',
    standard: 'RDF · SHACL',
    highlight: '在 Agent 写入知识库前执行闭世界 Schema 校验，拦截错误三元组',
    license: 'BSD-3 / Apache',
    mobileBadge: 'pip',
    cmd: 'pip install rdflib pyshacl',
    btnLabel: 'pip install',
  },
  {
    id: 'owlready2',
    name: 'owlready2',
    subtitle: 'Python 面向对象 OWL 引擎',
    mobileSub: 'Python 面向对象 OWL 引擎',
    standard: 'OWL 2 · HermiT',
    highlight: '将 OWL 类直接映射为 Python 对象，支持动态创建新类与实时推理',
    license: 'LGPL-3.0',
    mobileBadge: 'LGPL-3.0',
    cmd: 'pip install owlready2',
    btnLabel: 'pip install',
  },
  {
    id: 'owl-aligner',
    name: 'owl-llm-aligner',
    subtitle: '动态本体增量对齐工具',
    mobileSub: '动态本体增量对齐工具',
    standard: 'Dynamic OWL · MCP',
    highlight: '利用大模型自动提议新概念并生成等价类对齐补丁，支持时间切片回滚',
    license: 'MIT',
    mobileBadge: 'MIT',
    cmd: 'npx -y @ainexus/owl-llm-aligner --watch',
    btnLabel: 'npx run',
  },
];

export const SKILLS_MCP_ITEMS = [
  {
    id: 'mcp-git',
    cat: 'mcp' as const,
    badge: 'MCP Server',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    scoreText: '★ 4.8k · 评测 9.4/10',
    scoreColor: 'text-light-secondary',
    title: 'mcp-git-graph-analyzer',
    desc: '自动解析 Git 提交历史与跨文件符号依赖图谱，重构前直接输出高风险影响面清单。',
    cmd: 'npx -y @ainexus/mcp-git-graph-analyzer --repo .',
    image: IMAGES.mcpGit,
    alt: 'mcp-git-graph-analyzer 封面',
  },
  {
    id: 'skill-rdf',
    cat: 'skill' as const,
    badge: 'Agent Skill',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    scoreText: '★ 2.1k · 评测 9.1/10',
    scoreColor: 'text-light-secondary',
    title: 'skill-rdf-sparql-builder',
    desc: '为编码助手注入标准 SPARQL 1.1 查询校验与 Turtle 语法检查，实测将本体查询幻觉率降低 68%。',
    cmd: 'git clone https://github.com/ainexus-lab/skill-rdf-sparql',
    image: IMAGES.ontologyRdf,
    alt: 'skill-rdf-sparql-builder 封面',
  },
  {
    id: 'awesome-skills',
    cat: 'git' as const,
    badge: 'GitHub 精选',
    badgeClass: 'bg-light-surface-variant text-light-on-surface-variant',
    scoreText: '+1.4k Stars · 9.6/10',
    scoreColor: 'text-light-primary',
    title: 'awesome-mcp-skills',
    desc: '精选 180+ 可直接加载的声明式 SKILL.md 与跨 IDE 工作流模板，覆盖代码审查、测试与文档。',
    cmd: 'npx @ainexus/skill-sync pull awesome-mcp-skills',
    image: IMAGES.agentHub,
    alt: 'awesome-mcp-skills 开源合集封面',
  },
  {
    id: 'mcp-browser',
    cat: 'mcp' as const,
    badge: 'MCP Server',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    scoreText: '★ 3.5k · 评测 9.2/10',
    scoreColor: 'text-light-secondary',
    title: 'mcp-headless-dom-snapshot',
    desc: '基于无障碍树快照替代纯视觉截图循环，将浏览器自动化 Token 消耗降低 72%。',
    cmd: 'npx -y @ainexus/mcp-headless-dom-snapshot',
    image: IMAGES.heroOntology,
    alt: 'mcp-headless-browser 无头浏览器服务封面',
  },
];
