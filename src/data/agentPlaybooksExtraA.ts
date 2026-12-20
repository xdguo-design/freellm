import type { AgentPlaybook} from './agentPlaybooks';

/**
* Agents 专栏扩充组 A：个人 Agent / 编程 Agent / 网页 Agent 深度条目。
* 与 agentPlaybooks.ts 的 AGENT_PLAYBOOKS 合并展示；字段与四步结构完全对齐。
*/
export const AGENT_PLAYBOOKS_EXTRA_A: AgentPlaybook[] = [
{
id: 'muse',
name: 'Muse（Meta 个人 Agent）',
shortName: 'Muse',
badge: '个人 Agent · 有自己的电脑',
category: 'agent',
officialUrl: 'https://muse.ai/',
heroImg: '/assets/agents/muse.webp',
oneLiner:
'Meta 的个人 AI Agent，不是聊天框而是一个能干活的助理：有自己的云端电脑和浏览器，能记事、连账号、定时跑任务，最后把成品交到你手里。',
boundSeriesIds: ['muse-series'],
wechatKeywords: ['muse', '个人agent', 'meta'],
audience: '想把查资料、写文档、盯进度、做网页这些杂活整包交出去，又不想自己装软件配环境的人。',
strengths: [
'有自己的云端电脑、浏览器和文件系统，能真正打开网页、跑文件、生成文档和网站，而不是只回一段文字。',
'跨对话记忆 + 定时任务：交代过的事它记得住，每天几点帮你查什么、汇总什么，可以提前排好。',
'能连接邮箱、日历等账号，还能派后台子代理并行干活，几件事同时推进不排队。',
],
limits: [
'关键操作要你点头：发消息、付款、删除这类动作会先弹确认，想完全撒手不管还不行。',
'国内网络和账号开通有门槛，连接海外账号时偶尔要你亲自过验证码或扫码。',
'它强在整包交付，不擅长陪你逐行改代码——写代码的主力还是 IDE / CLI 类工具。',
],
pricingNote:
'按套餐订阅使用，免费与付费档位的功能和用量上限不同，不存在「无限免费」；具体价格和额度以官网为准。',
chinaAccess: '国内直连不稳定，通常需要稳定的出海网络环境才能顺畅使用。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary:
'它不是装在你电脑上的软件：开通账号、连上你要用的账号（邮箱/日历等），然后直接给它第一个具体任务就行。',
platformNote:
'网页和手机端都能用，干活在云端完成，你的电脑关机也不影响它跑定时任务；首次开通按官网流程走。',
visualType: 'browser',
visualCaption: '官网开通账号 → 连接邮箱/日历等账号 → 用一句话下第一个任务，等它交成品',
tips: [
'第一个任务别下「帮我搞定一切」，要具体到成品：比如「查这三家公司的资料，整理成一页对比表发我」。',
'连接账号时只连真正要用的，权限给得越准，它干活越利索，你也越安心。',
'把你的偏好一次说清：用什么语言回复、文件放哪、什么事必须先问你，它会记住。',
],
},
step2Plugins: {
summary:
'Muse 的「插件」是连接器、技能、记忆和定时任务：连得越多、交代得越清，它越像一个熟手助理。',
items: [
{
name: '连接器（邮箱 / 日历 / 网盘等账号）',
purpose: '让它能读你的邮件看日程、把成品存进你的文件里，而不是在真空里干活。',
required: true,
},
{
name: '技能（Skills）',
purpose: '把固定套路沉淀下来，比如「按我的格式写周报」，下次一句话就能复用。',
},
{
name: '记忆',
purpose: '跨对话记住你的偏好、项目背景和交代过的事，不用每次从头解释。',
required: true,
},
{
name: '定时任务 + 后台子代理',
purpose: '每天定时查资料汇总；大任务拆给多个子代理并行跑，主线不堵车。',
},
],
configLabel: '给 Muse 的任务交代模板（直接照抄改）',
configSnippet: `任务：帮我调研，对比
成品：一页对比表 + 结论建议，存成文档发我
边界：只查公开资料；要发消息/花钱/删东西先问我
节奏：每天早上汇总一次新进展，没变化就别打扰`,
},
step3Models: {
summary: 'Muse 不用你挑模型，按任务类型分工下单就行：说清要什么成品，它自己安排怎么干。',
recommendations: [
{
scenario: '调研 / 比价 / 整理资料',
model: '直接下任务（它自己联网查证）',
reason: '它会开浏览器逐个核对来源，最后交对比表而不是一堆链接。',
badge: '整包交付',
},
{
scenario: '建站 / 做文档 / 做表格',
model: '直接下任务（云端电脑出成品）',
reason: '文件在它自己的电脑上生成好，你拿到的是能打开能用的成品。',
badge: '成品导向',
},
{
scenario: '盯盘 / 盯进度 / 定时汇总',
model: '定时任务 + 只报变化',
reason: '排好节奏它自己跑，有变化才提醒你，不用你天天去刷。',
badge: '省心盯守',
},
],
},
step4FreeModel: {
summary:
'Muse 本身按套餐走，没有薅不完的免费池；聪明用法是让它当指挥官，免费额度活儿交给 Gemini / DeepSeek 等免费池互补。',
route: 'Muse 统筹交付 → Gemini / DeepSeek 免费池承接批量生成与草稿',
steps: [
'先看官网套餐，选够用的档位，别为用不上的额度多花钱。',
'批量出草稿、长文初稿这类烧量的活，先在 DeepSeek / Gemini 网页版免费跑一遍。',
'把草稿和资料交给 Muse 做核对、整理、排版和最终交付，贵额度花在把关上。',
'重复性任务设成定时或技能，一次交代长期复用，减少来回对话的消耗。',
],
pitfall:
'避坑：别信「Muse 无限免费破解版」之类的说法，账号和数据安全都搭进去；额度与价格以官网套餐为准。',
},
},
{
id: 'codex',
name: 'Muse（CLI + 云端）',
shortName: 'Codex',
badge: '终端 + 云端双栖',
category: 'cli',
officialUrl: 'https://openai.com/codex/',
heroImg: 'https://opengraph.githubassets.com/1/openai/codex',
oneLiner:
'OpenAI 的编程 Agent：本地终端里陪你改代码，也能把任务丢到云端沙箱里自己跑完交 PR，两种形态一个账号打通。',
boundSeriesIds: ['codex-oss-series'],
wechatKeywords: ['codex', 'agents.md', 'openai'],
audience: '已经在用 ChatGPT 套餐、想把修 Bug 和写功能整包派出去的开发者。',
strengths: [
'本地 CLI 与云端任务双形态：小改动本地即时聊，大任务丢云端并行跑，互不耽误。',
'AGENTS.md 规则文件写一次全项目生效，构建命令、代码风格、禁忌都交代得清清楚楚。',
'审批与沙箱分档明确：能读什么、能改什么、能不能联网，都由你划线。',
],
limits: [
'没有免费无限档：要么绑 ChatGPT 套餐额度，要么走 API Key 按量付费。',
'云端任务跑在隔离沙箱里，依赖私有内网或本机特殊环境的活儿干不了。',
'国内使用需要出海网络，账号与支付环节对新手不算友好。',
],
pricingNote:
'两种登录二选一：用 ChatGPT 账号登录走套餐内额度，或用 API Key 按量计费；具体额度和价格以官网为准。',
chinaAccess: '需稳定出海网络环境，国内无法直连。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary: '装好 Node.js 后一行命令装 CLI，运行 codex 按提示登录；云端形态在网页里连上 GitHub 仓库即可派活。',
platformNote: 'CLI 支持 macOS / Linux / Windows；云端任务不需要本地装任何东西，浏览器里就能派。',
command: 'npm install -g @openai/codex && codex',
visualType: 'terminal',
visualCaption: 'npm 全局安装 → 运行 codex 登录 → 在项目目录里直接下任务',
tips: [
'登录时想清楚走哪条：ChatGPT 账号走套餐额度省心，API Key 按量付费适合精确控成本。',
'第一次进项目先让它读一遍仓库结构并生成 AGENTS.md 草稿，你改两笔就能长期用。',
'本地小改用 CLI，耗时长的大任务丢云端，回来直接看它交的改动。',
],
},
step2Plugins: {
summary: 'Codex 的「插件」核心是 AGENTS.md 规则 + 审批/沙箱档位 + MCP 工具，把边界划清它才敢放手干。',
items: [
{
name: 'AGENTS.md 项目规则',
purpose: '写清构建/测试命令、目录约定和不能碰的东西，本地与云端共用同一份。',
required: true,
},
{
name: '三档审批 / 沙箱',
purpose: '从「只读建议」到「自动改文件跑命令」分档放权，新手先从要确认的档位起步。',
required: true,
},
{
name: 'MCP 工具挂载',
purpose: '接文档检索、浏览器或内部工具，减少它凭记忆瞎编接口。',
},
{
name: '云端任务（连 GitHub 仓库）',
purpose: '把任务派到云端沙箱并行执行，完成后以改动/PR 形式交回你审。',
},
],
configLabel: 'AGENTS.md 起步模板（放项目根目录）',
configSnippet: `# 项目规则
- 构建：npm run build；测试：npm test，改完必须跑通再汇报
- 风格：沿用现有目录结构，不新增依赖，除非先说明理由
- 禁忌：不要改.env 和部署配置；不要顺手重构无关文件
- 汇报：先说改了什么、为什么，再贴测试结果`,
},
step3Models: {
summary: '模型档位按任务难度切：日常改动用快档省额度，跨文件攻坚再上强推理档。',
recommendations: [
{
scenario: '改组件 / 补测试 / 修小 Bug',
model: 'Codex 快速档位',
reason: '响应快、额度省，日常八成活儿够用。',
badge: '日常主力',
},
{
scenario: '跨多文件重构 / 疑难定位',
model: 'Codex 强推理档位',
reason: '先规划再动手，改 A 不容易坏 B。',
badge: '攻坚模式',
},
{
scenario: '批量派活 / 长任务',
model: '云端任务并行派发',
reason: '几个任务同时在云端跑，你只负责最后审改动。',
badge: '并行派活',
},
],
},
step4FreeModel: {
summary:
'Codex 没有官方免费池，省钱路线是套餐额度优先、API 按量兜底，再把草稿活分流给免费模型。',
route: 'ChatGPT 套餐额度 → API Key 按量 → 免费池分流草稿活',
baseUrl: 'https://api.openai.com/v1',
configSnippet: `# 走 API Key 登录（按量计费）时
export OPENAI_API_KEY="sk-你的Key"
codex`,
steps: [
'先用 ChatGPT 账号登录，确认套餐里包含的 Codex 用量够不够日常。',
'额度紧张时，把出草稿、写注释这类活先丢给 DeepSeek / Gemini 免费池。',
'需要精确控成本或套餐外扩量时，再切 API Key 按量计费。',
'云端长任务派发前写清验收标准，避免它跑偏白烧额度。',
],
pitfall:
'避坑：API Key 模式下长任务和大上下文烧钱很快，先设好预算提醒；额度和价格以官网为准。',
},
},
{
id: 'antigravity',
name: 'Google Antigravity',
shortName: 'Antigravity',
badge: '多代理并行 IDE',
category: 'ide',
officialUrl: 'https://antigravity.google/',
heroImg: 'https://antigravity.google/og/index.jpg?v=692e696dc5',
oneLiner:
'Google 的 Agent 优先 IDE：一个指挥台同时派多个代理并行干活，每步产出都有可视化 Artifacts 供你验收。',
boundSeriesIds: ['gemini-series', 'ide-series'],
wechatKeywords: ['antigravity', 'gemini', 'agent manager'],
audience: '想同时推进几个任务、又希望每一步都看得见摸得着的开发者和进阶玩家。',
strengths: [
'Agent Manager 指挥台：多个代理并行跑不同任务，进度一屏看全，不用开一堆窗口。',
'Artifacts 验收机制：计划、截图、录屏、改动说明都摆出来，你点头它才继续。',
'自带浏览器子代理，能自己打开页面点一点、截个图，验证改完的页面到底长什么样。',
],
limits: [
'账号与地区限制是最大门槛：部分地区和账号类型开通受限，验证环节容易卡住。',
'Gemini 模型额度按账号和套餐走，热门时段可能排队或降速，别指望无限畅用。',
'多代理并行对电脑配置和任务拆分能力都有要求，新手容易派活派乱。',
],
pricingNote:
'以 Google 账号套餐与公测政策为准，模型额度随账号类型和地区变化，不编造具体数字；以官网为准。',
chinaAccess: '国内无法直连，且账号地区/验证限制较多，开通前先确认自己的账号条件。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary: '官网下载桌面版，安装后用 Google 账号登录；能不能开通先看账号地区与资格，别装完才发现进不去。',
platformNote: '支持 macOS / Windows / Linux；需稳定出海网络，且账号地区需在支持范围内。',
visualType: 'desktop',
visualCaption: '官网下载安装 → Google 账号登录 → 打开项目，在 Agent Manager 里派第一个任务',
tips: [
'开通前先确认账号地区和验证状态，卡在短信/身份验证时不要反复重试，容易触发更长等待。',
'固定一个稳定的网络出口使用，频繁换地区登录对账号风控不友好。',
'第一个任务先派一个小而明确的活，熟悉 Artifacts 验收流程再上大任务。',
],
},
step2Plugins: {
summary: 'Antigravity 的玩法核心是 Agent Manager 派活 + 规则文件 + Artifacts 验收，把代理当小团队管。',
items: [
{
name: 'Agent Manager 指挥台',
purpose: '同时派多个代理跑不同任务，统一看进度、批计划、收成果。',
required: true,
},
{
name: 'Artifacts（计划 / 截图 / 录屏）',
purpose: '代理每一步的产出都可视化，你确认了它再往下走，跑偏早发现。',
required: true,
},
{
name: '浏览器子代理',
purpose: '自动打开本地页面点击验证并截图，改完 UI 不用你手动刷。',
},
{
name: '规则文件（Rules）',
purpose: '把项目规范、语言偏好、禁忌写成规则，所有代理共同遵守。',
},
],
configLabel: '项目规则起步模板（写进 Rules）',
configSnippet: `- 回复和注释一律用中文
- 改 UI 后必须用浏览器子代理打开页面截图验收再汇报
- 不新增依赖、不改部署配置，除非先在计划里说明
- 每个任务先出计划 Artifacts，我批准后再执行`,
},
step3Models: {
summary: '以 Gemini 系列模型为主力：快档跑日常并行任务，强档留给规划和攻坚。',
recommendations: [
{
scenario: '并行派活 / 日常改页面',
model: 'Gemini Flash 档位',
reason: '速度快、额度耐造，多个代理同时跑也不心疼。',
badge: '并行主力',
},
{
scenario: '架构规划 / 疑难 Debug',
model: 'Gemini Pro 档位',
reason: '推理更深，先出计划再动手，返工少。',
badge: '攻坚模式',
},
{
scenario: '看截图验 UI / 多模态',
model: 'Gemini 多模态能力',
reason: '配合浏览器子代理截图对照，间距配色问题一眼看出。',
badge: '看图验收',
},
],
},
step4FreeModel: {
summary:
'免费与否取决于账号套餐和公测政策，额度不够时用 Gemini CLI / AI Studio 免费池在旁边接力。',
route: 'Antigravity 套餐额度 → Gemini CLI / AI Studio 免费池接力',
steps: [
'先确认自己账号的套餐与可用模型档位，别按网传数字做预算。',
'额度紧张时，把整仓扫描、批量草稿这类活挪到 Gemini CLI 免费额度上跑。',
'并行代理数量量力而行，开太多同时烧额度还容易互相冲突。',
'重要任务错开热门时段派发，减少排队和降速。',
],
pitfall:
'避坑：地区和账号限制是硬门槛，验证失败别硬闯、别买来路不明的账号；额度政策以官网为准。',
},
},
{
id: 'copilot',
name: 'GitHub Copilot（VS Code）',
shortName: 'Copilot',
badge: 'VS Code 官方搭档',
category: 'ide',
officialUrl: 'https://github.com/features/copilot',
heroImg:
'https://images.ctfassets.net/8aevphvgewt8/4KxWJH8PVVXdqBLs1V3UJ8/7b7f6e8405daa24565374f993c0fca68/github-copilot-open-graph-img.jpg',
oneLiner:
'装在 VS Code 里的官方 AI 搭档：补全、对话、Agent Mode 一应俱全，还有免费层可以先上车。',
boundSeriesIds: ['ide-series'],
wechatKeywords: ['copilot', 'vs code', 'agent mode'],
audience: '主力编辑器就是 VS Code、不想换工具又想用上 Agent 的开发者。',
strengths: [
'和 VS Code、GitHub 深度打通：补全、聊天、改代码、看 PR 都在一个窗口里完成。',
'有免费层可以先体验，Agent Mode 能自己多步改文件、跑命令、修报错。',
'模型可切换，还能通过 MCP 挂外部工具，扩展性不输独立 IDE。',
],
limits: [
'免费层有用量上限，Agent Mode 和高级模型消耗更快，重度使用得升级套餐。',
'国内访问 GitHub 服务不稳定，补全和对话偶尔延迟或中断。',
'多文件大改的规划能力偏保守，复杂重构不如终端类 Agent 放得开。',
],
pricingNote:
'提供免费层（用量有限），付费套餐解锁更高用量和更多模型；具体额度和价格以官网为准。',
chinaAccess: '国内访问不稳定，通常需要出海网络才能流畅使用补全与对话。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary: 'VS Code 扩展商店搜 GitHub Copilot 安装，登录 GitHub 账号即可；没有付费套餐也能先用免费层。',
platformNote: '只要 VS Code 能跑的系统都能用；建议 VS Code 更新到较新版本，Agent Mode 等新功能才齐全。',
visualType: 'desktop',
visualCaption: 'VS Code 装 Copilot 扩展 → 登录 GitHub → 侧边栏打开聊天或直接开始写代码看补全',
tips: [
'先确认账号开通的是免费层还是付费套餐，心里有数再决定用多狠。',
'补全太吵可以在设置里调触发方式，新手建议保留手动接受，别让它替你乱写。',
'把常用快捷键记牢：打开聊天、行内提问、接受/拒绝建议，效率差很多。',
],
},
step2Plugins: {
summary: 'Copilot 的「插件」是仓库指令文件 + MCP + 模型切换：规则写进仓库，团队所有人共享同一套脾气。',
items: [
{
name: '.github/muse-instructions.md',
purpose: '仓库级指令文件，写清技术栈、风格和禁忌，Copilot 每次对话自动遵守。',
required: true,
},
{
name: 'Agent Mode',
purpose: '让它多步自主改文件、跑终端命令、根据报错自我修复，你只负责审。',
required: true,
},
{
name: 'MCP 工具挂载',
purpose: '接文档检索、数据库、浏览器等外部工具，补齐它看不见的信息。',
},
{
name: '模型切换',
purpose: '聊天窗口里按任务换模型，快档省额度、强档攻坚。',
},
],
configLabel: '.github/muse-instructions.md 起步模板',
configSnippet: `# 项目指令
- 回复用中文，代码注释用中文
- 沿用现有目录与组件写法，不新增依赖除非先说明
- 改完运行 npm test，失败先修再汇报
- 不要改.env、CI 与部署配置`,
},
step3Models: {
summary: '补全用默认快档，聊天和 Agent 按难度切模型，免费层用户更要省着用高级档。',
recommendations: [
{
scenario: '日常补全 / 改小段代码',
model: '默认快速模型',
reason: '响应即时，免费层用量也最耐用。',
badge: '省额度',
},
{
scenario: 'Agent Mode 多步改功能',
model: '主力编程模型档位',
reason: '多步规划和自我纠错更稳，少返工。',
badge: '主力推荐',
},
{
scenario: '整仓理解 / 写方案',
model: '长上下文模型档位',
reason: '一次看进更多文件，结论不容易断章取义。',
badge: '长上下文',
},
],
},
step4FreeModel: {
summary:
'先把免费层用满：补全和日常对话走免费额度，高级活儿分流给其他免费池，实在不够再升级。',
route: 'Copilot 免费层 → DeepSeek / Gemini 免费池分流 → 按需升级套餐',
steps: [
'开通免费层后先用一周，摸清自己的真实用量再决定要不要付费。',
'长文草稿、整仓扫描这类烧量活，先在免费网页模型里跑完再贴回来。',
'Agent Mode 派活前写清范围和验收标准，避免它漫游式消耗额度。',
'用量长期不够再看付费套餐，别一上来就买最贵的档。',
],
pitfall:
'避坑：免费层额度和可用模型会随政策调整，别把工作流押死在某个数字上；以官网为准。',
},
},
{
id: 'windsurf',
name: 'Windsurf（原 Codeium）',
shortName: 'Windsurf',
badge: 'Cascade 流式编程',
category: 'ide',
officialUrl: 'https://windsurf.com/',
heroImg: 'https://devin.ai/assets/images/desktop/og-desktop.png',
oneLiner:
'原 Codeium 出品的 AI IDE，招牌是 Cascade 流式协作和自动记忆：你改它懂、它改你审，节奏很顺。',
boundSeriesIds: ['ide-series'],
wechatKeywords: ['windsurf', 'cascade', 'codeium'],
audience: '想要 Cursor 同类体验、又看重自动记忆和流式协作手感的开发者。',
strengths: [
'Cascade 把对话、改文件、跑命令串成一条流，上下文不断档，改到哪跟到哪。',
'Memories 自动记住项目约定和你的偏好，聊得越久越懂你的代码库。',
'基于 VS Code 体验，上手成本低，扩展和快捷键习惯都能迁移。',
],
limits: [
'免费层用量有限，高级模型和 Cascade 重度使用要升级套餐。',
'生态和社区体量不如 Cursor，遇到冷门问题可查的经验帖较少。',
'国内访问不稳定，登录和模型请求通常需要出海网络。',
],
pricingNote:
'提供免费层（用量有限），付费套餐解锁更高用量与高级模型；具体额度和价格以官网为准。',
chinaAccess: '国内无法稳定直连，通常需要出海网络环境。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary: '官网下载桌面版安装，登录账号后可一键导入 VS Code 配置，打开项目就能用 Cascade 开聊。',
platformNote: '支持 macOS / Windows / Linux；首次启动建议导入 VS Code 的主题、字体和扩展。',
visualType: 'desktop',
visualCaption: '官网下载安装 → 登录并导入 VS Code 配置 → 打开项目，用 Cascade 下第一个任务',
tips: [
'和 Cursor 的区别先想清：Windsurf 强在 Cascade 流式协作与自动记忆，Cursor 强在规则生态和社区。',
'第一个任务让它先通读项目结构并总结，Memories 会从这一步开始积累。',
'免费层先摸清用量节奏，别第一天就把高级模型额度烧光。',
],
},
step2Plugins: {
summary: 'Windsurf 的「插件」是 Cascade + Memories + 规则文件：记忆管长期偏好，规则管硬性约束。',
items: [
{
name: 'Cascade 流式协作',
purpose: '对话、改代码、跑命令一条流完成，上下文自动跟随你的编辑。',
required: true,
},
{
name: 'Memories 自动记忆',
purpose: '自动沉淀项目约定和你的习惯，下次打开不用重复交代。',
required: true,
},
{
name: '.windsurf/rules 规则文件',
purpose: '把风格、禁忌、测试命令写成硬规则，每次对话强制遵守。',
},
{
name: 'MCP 工具挂载',
purpose: '接文档检索等外部工具，减少凭记忆写过时 API。',
},
],
configLabel: '.windsurf/rules/project.md 起步模板',
configSnippet: `# 项目规则
- 回复与注释用中文
- 沿用现有组件写法，不新增依赖除非先说明
- 改完运行 npm test 并汇报结果
- 不动.env 与部署配置`,
},
step3Models: {
summary: '日常用快档保持流式手感，复杂任务切强档，免费层用户把高级额度留给攻坚。',
recommendations: [
{
scenario: '日常改页面 / 补功能',
model: '快速主力档位',
reason: 'Cascade 流式节奏不断，响应跟得上思路。',
badge: '日常主力',
},
{
scenario: '跨文件重构 / 疑难 Bug',
model: '强推理模型档位',
reason: '全局把握更稳，改动步骤更克制。',
badge: '攻坚模式',
},
{
scenario: '中文文案 / 注释润色',
model: 'DeepSeek / Qwen 系列（如可选）',
reason: '中文表达自然，不像翻译腔。',
badge: '中文润色',
},
],
},
step4FreeModel: {
summary:
'免费层先用起来，烧量活分流到免费池；支持自带 Key 的版本可接 OpenAI 兼容免费端点。',
route: 'Windsurf 免费层 → 免费池分流 → 自带 Key 接兼容端点（如支持）',
baseUrl: 'https://openrouter.ai/api/v1',
steps: [
'先用免费层跑日常，摸清用量上限再决定是否升级。',
'整仓扫描、批量草稿先在 Gemini / DeepSeek 免费池完成。',
'若当前版本支持自带 Key，在设置里填 OpenAI 兼容端点和免费模型 ID。',
'高级模型额度只留给跨文件攻坚，日常切快档。',
],
pitfall:
'避坑：自带 Key 的支持范围随版本变化，填之前先看设置里有没有对应入口；额度政策以官网为准。',
},
},
{
id: 'kimi',
name: 'Kimi（月之暗面）网页版',
shortName: 'Kimi',
badge: '长文档国内直连',
category: 'web',
officialUrl: 'https://www.kimi.com/',
heroImg: '/assets/agents/kimi.webp',
oneLiner:
'月之暗面的长上下文网页助手：整份长文档、PPT、财报丢进去就能问，国内直连零安装。',
boundSeriesIds: ['domestic-series'],
wechatKeywords: ['kimi', '长上下文', '月之暗面'],
audience: '经常要读长文档、整理 PPT 和资料，又不想折腾网络和安装的人。',
strengths: [
'长上下文是招牌：几十页文档、整套 PPT 一次丢进去，跨章节提问也不容易忘前文。',
'国内直连、手机号登录，手机电脑浏览器都能用，零安装零配置。',
'联网搜索 + 文件解析一体，查资料和读文件不用在几个工具间倒腾。',
],
limits: [
'编程 Agent 能力弱：不能直接改你电脑里的项目文件，写代码以出片段和方案为主。',
'高峰期可能排队或降速，超长文件解析也要等一会儿。',
'免费使用有功能与用量边界，重度长文档处理可能需要会员。',
],
pricingNote:
'网页版可免费使用，会员解锁更高用量与进阶功能；具体权益和价格以官网为准。',
chinaAccess: '国内直连，手机号即可登录，是这批工具里国内可用性最好的之一。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary: '零安装：浏览器打开 kimi.com，手机号登录，把文档拖进对话框就能开始问。',
platformNote: '电脑、手机浏览器和 App 都能用；国内网络直接访问，不需要任何代理。',
visualType: 'browser',
visualCaption: '打开官网登录 → 上传长文档/PPT 或开启联网搜索 → 直接提问要摘要、对比或提纲',
tips: [
'提问先给身份和成品格式：「你是分析师，把这份报告整理成一页表格 + 三条结论」。',
'超长文档分章节问细节、先问全貌再钻局部，答案更准。',
'重要数字让它标注出自哪一页，自己抽查一两个再采用。',
],
},
step2Plugins: {
summary: '网页端不用装插件，用对文件上传、联网搜索和提示词模板这三件套就够了。',
items: [
{
name: '文件上传（文档 / PPT / 表格）',
purpose: '整份资料丢进去跨章节提问，摘要、对比、找数据一句话搞定。',
required: true,
},
{
name: '联网搜索',
purpose: '查最新信息并给出处，和本地文档对照着看，不容易被旧资料误导。',
required: true,
},
{
name: '长对话接力',
purpose: '同一主题在一条对话里深挖，上下文不断，越问越细。',
},
],
configLabel: '长文档提问模板（直接照抄改）',
configSnippet: `我上传了一份，请你：
1. 先用 5 句话总结核心结论
2. 把关键数据整理成表格，标注页码
3. 列出文中没说清、需要我追问的 3 个问题
只依据文档内容，不要编造数字`,
},
step3Models: {
summary: 'Kimi 不用挑模型，按活分工：长文档和资料整理找它，深度推理和写代码与 DeepSeek 互补。',
recommendations: [
{
scenario: '读长文档 / PPT / 财报',
model: 'Kimi 长上下文模式',
reason: '整份塞进去跨章节问，比分段喂给别的工具省事得多。',
badge: '长文首选',
},
{
scenario: '联网查资料做汇总',
model: 'Kimi 联网搜索',
reason: '搜索加整理一条龙，国内信息覆盖好。',
badge: '查资料',
},
{
scenario: '深度推理 / 写代码片段',
model: '转 DeepSeek 深度思考接力',
reason: '推理和代码是 DeepSeek 的强项，两边分工不打架。',
badge: '分工接力',
},
],
},
step4FreeModel: {
summary:
'网页版免费就能用；想在自己程序或 IDE 里调用，走月之暗面开放平台 API，按量或活动额度使用。',
route: '网页版免费使用 → 开放平台 API 按需调用',
baseUrl: 'https://api.moonshot.cn/v1',
configSnippet: `Base URL：https://api.moonshot.cn/v1
API Key：在月之暗面开放平台控制台创建
Model：填控制台里可选的模型 ID`,
steps: [
'日常读文档查资料直接用网页版，不用申请任何 Key。',
'需要在工具里调用时，去开放平台注册并创建 API Key。',
'在支持 OpenAI 兼容的工具里填 Base URL、Key 和模型 ID，先发一条测试消息。',
'用量大时先估算长上下文的 Token 消耗，再决定充多少。',
],
pitfall:
'避坑：长上下文不等于可以无限塞，文件越大消耗越高、越容易抓不住重点；会员与 API 价格以官网为准。',
},
},
{
id: 'cline',
name: 'Cline / Roo Code（VS Code 开源插件）',
shortName: 'Cline',
badge: '开源 BYOK 插件',
category: 'ide',
officialUrl: 'https://cline.bot/',
heroImg: 'https://opengraph.githubassets.com/1/cline/cline',
oneLiner:
'VS Code 里的开源编程 Agent 插件，自己带 Key 想接哪家模型接哪家，Plan/Act 双模式先想清楚再动手。',
boundSeriesIds: ['open-agent-series'],
wechatKeywords: ['cline', 'roo code', 'byok', '开源'],
audience: '想自己掌控模型和成本、手里有免费 API 额度的 VS Code 用户。',
strengths: [
'开源免费、BYOK 自带 Key：OpenRouter、硅基流动等免费模型都能接，成本自己说了算。',
'Plan/Act 双模式：先在 Plan 里把方案聊透，切 Act 才真正改文件跑命令，不乱动手。',
'每一步改动和命令都要你批准（也可放宽），透明可控，MCP 工具也能挂。',
],
limits: [
'没有自带模型：不配 Key 就是个空壳，免费模型的稳定性和限流要自己扛。',
'弱模型接进来体验落差大，工具调用不稳时容易半路卡住要人工救场。',
'配置项多，新手第一次选服务商、填模型 ID 容易填错。',
],
pricingNote:
'插件本身开源免费，费用只来自你接入的模型服务；免费模型额度与限流以各平台官网为准。',
chinaAccess: '插件可正常安装；接国内平台（如硅基流动）可直连，接海外平台需出海网络。',
lastVerifiedAt: '2026-12-20',
step1Install: {
summary: 'VS Code 扩展商店搜 Cline（或 Roo Code）安装，打开侧边栏选服务商、填上你的 API Key 就能开聊。',
platformNote: '只要 VS Code 能跑就能用；建议先准备一个免费平台的 API Key，如 OpenRouter 或硅基流动。',
visualType: 'desktop',
visualCaption: 'VS Code 装 Cline 扩展 → 选服务商填 Key 和模型 ID → 先 Plan 聊方案再切 Act 执行',
tips: [
'第一次先接一个免费模型跑通流程，确认工具调用正常再考虑付费强模型。',
'模型 ID 必须和平台控制台里写的一字不差，填错是最常见的报错原因。',
'Roo Code 是同源分叉，模式更多；新手从 Cline 本体开始更简单。',
],
},
step2Plugins: {
summary: 'Cline 的「插件」是.muserules 规则 + MCP + 审批设置：规则管脾气，审批管手脚。',
items: [
{
name: '.muserules 规则文件',
purpose: '放项目根目录，写清技术栈、风格和禁忌，每次任务自动加载。',
required: true,
},
{
name: 'Plan / Act 双模式',
purpose: 'Plan 只聊方案不改文件，确认后切 Act 执行，大改不翻车。',
required: true,
},
{
name: 'MCP 工具挂载',
purpose: '接文档检索、浏览器、数据库等工具，补齐模型看不见的信息。',
},
{
name: '自动批准设置',
purpose: '读文件、跑安全命令可设自动批准，删改类操作保留人工确认。',
},
],
configLabel: '.muserules 起步模板（放项目根目录）',
configSnippet: `# 项目规则
- 回复与注释用中文
- 先 Plan 说明改动范围，我确认后再 Act
- 改完运行 npm test，失败先修再汇报
- 不动.env 与部署配置，不新增依赖除非先说明`,
},
step3Models: {
summary: '模型自己配：免费池跑日常，强模型攻坚，按任务在设置里切换服务商和模型 ID。',
recommendations: [
{
scenario: '日常改页面 / 写组件',
model: 'Qwen3-Coder / GLM Flash 等免费编程模型',
reason: '硅基流动、OpenRouter 免费池里就能接，日常够用。',
badge: '免费日常',
},
{
scenario: '复杂重构 / 疑难 Debug',
model: 'Claude Sonnet / DeepSeek 强推理档',
reason: '工具调用稳、规划克制，关键任务值得花钱。',
badge: '攻坚模式',
},
{
scenario: '长上下文读整仓',
model: 'Gemini Flash（经兼容端点接入）',
reason: '上下文大，先摸清全局再动手改。',
badge: '长上下文',
},
],
},
step4FreeModel: {
summary:
'这正是 Cline 的主场：接 OpenRouter / 硅基流动的免费模型，零订阅费把 Agent 跑起来。',
route: 'Cline BYOK → OpenRouter:free / 硅基流动 ¥0 模型',
baseUrl: 'https://openrouter.ai/api/v1',
configSnippet: `服务商：OpenAI Compatible（或直接选 OpenRouter）
Base URL：https://openrouter.ai/api/v1
API Key：填你在平台申请的 Key
Model：deepseek/deepseek-chat:free（以平台当前免费模型 ID 为准）`,
steps: [
'去 OpenRouter 或硅基流动注册，创建 API Key 并记下免费模型 ID。',
'在 Cline 设置里选对应服务商，填 Key 和模型 ID，保存后发一条测试消息。',
'先用 Plan 模式让它读项目出方案，确认工具调用正常再切 Act。',
'免费模型限流时换一个免费模型 ID 或错峰使用，别死磕同一个。',
],
pitfall:
'避坑：不是所有免费模型都支持工具调用，不支持的只能聊天不能改文件；接入前看清平台标注，额度以官网为准。',
},
},
];
