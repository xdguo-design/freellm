import type { AgentPlaybook } from './agentPlaybooks';

/**
 * 选型速览（深度字段） for the original 8 playbooks.
 * New playbooks in agentPlaybooksExtraA/B carry these fields inline.
 * Pricing/free-tier wording deliberately avoids hard quota numbers:
 * quotas change often, so every note ends with 以官网为准 and a verify date.
 */
export type PlaybookDepth = Pick<
  AgentPlaybook,
  'audience' | 'strengths' | 'limits' | 'pricingNote' | 'chinaAccess' | 'lastVerifiedAt'
>;

export const PLAYBOOK_DEPTH: Record<string, PlaybookDepth> = {
  trae: {
    audience: '零基础、想在国内网络环境里直接开写的个人与小团队',
    strengths: ['国内版手机号登录、中文界面，零折腾', 'Builder 对话 + 实时预览，建站反馈最快', '内置免费模型开箱即用，不用先申请 Key'],
    limits: ['国际版与国内版模型池不同，切换要重新适应', '深度工程化（大型仓库重构）不如 Cursor / Claude Code 稳', '插件生态小于 VS Code 原生'],
    pricingNote: '国内版与国际版均有免费层与内置模型额度，具体次数与模型以官网为准',
    chinaAccess: '国内版可直连；国际版需要稳定的出海网络',
    lastVerifiedAt: '2026-12-20',
  },
  cursor: {
    audience: '有一定编程基础、做中长期项目迭代的开发者',
    strengths: ['@引用与规则文件体系成熟，局部改码精准', 'Tab 补全与 Composer 多文件编辑体验领先', 'VS Code 扩展与快捷键无缝迁移'],
    limits: ['免费层请求次数有限，重度使用要付费', '需要出海网络，国内直连不稳定', '自定义免费模型只能走 Chat，Agent 能力受限'],
    pricingNote: '有免费层（新用户为 Free 档），高级模型请求次数有限，以官网为准',
    chinaAccess: '需稳定出海网络；国内用户常与 Trae / CodeBuddy 搭配使用',
    lastVerifiedAt: '2026-12-20',
  },
  claude: {
    audience: '愿意用终端、追求高自动化工程交付的开发者',
    strengths: ['读仓、改文件、跑构建测试一条龙，自动化程度最高一档', 'CLAUDE.md + Subagents + Skills 可沉淀团队规范', '改动克制、一次改对率高'],
    limits: ['官方订阅有成本且支付/地区有门槛', '终端形态对零基础不友好', '切第三方兼容模型后工具调用质量参差'],
    pricingNote: '官方为订阅制；也可通过兼容网关接国产/免费模型，额度与价格以官网及所接平台为准',
    chinaAccess: '官方服务需出海网络；兼容网关路线可在国内网络使用',
    lastVerifiedAt: '2026-12-20',
  },
  gemini: {
    audience: '需要超长上下文读整仓、又想用官方免费额度的开发者',
    strengths: ['1M 级长上下文，整仓审计不用切片', '个人账号免费额度慷慨（相对同类）', '内置 Google Search 联网调研'],
    limits: ['账号风控严，新号易触发短信验证', '高峰期 429 限流，需要降级预案', '终端形态需要 Node.js 基础'],
    pricingNote: '个人 Google 账号 OAuth 或 AI Studio Key 均有免费层，限流数值官方未完全公布，以官网为准',
    chinaAccess: '需稳定出海网络与固定出口，避免频繁切区触发风控',
    lastVerifiedAt: '2026-12-20',
  },
  orca: {
    audience: '同时指挥多个编码 Agent 并行干活的进阶用户',
    strengths: ['Git Worktree 隔离，多代理并行不串台', '异构混搭：贵模型规划、免费模型执行', '飞书 / Telegram 远程审批，长任务不用守屏'],
    limits: ['本身是指挥台，不自带模型，要先配好各 CLI', '新手同时开太多代理易打爆免费限流', '需要 Git 基础才能用好隔离与合并'],
    pricingNote: '桌面端本身免费开源，成本取决于所挂载的模型与 CLI 额度，以官网为准',
    chinaAccess: '本地运行可直连国内模型；挂海外 CLI 时取决于对应服务',
    lastVerifiedAt: '2026-12-20',
  },
  deepseek: {
    audience: '完全零安装、想先做出第一个网页的新手',
    strengths: ['国内直连、网页免费、中文表达自然', '深度思考模式搭整页结构翻车少', '手机浏览器也能用'],
    limits: ['网页端改局部容易吞掉未改代码，要强调输出完整文件', '没有项目文件管理，多文件工程吃力', '官方 API 为按量付费，免费要走第三方托管'],
    pricingNote: '网页端免费使用；API 免费额度来自硅基流动 / OpenRouter 等第三方托管，以各平台官网为准',
    chinaAccess: '国内可直连，无需出海网络',
    lastVerifiedAt: '2026-12-20',
  },
  chatgpt: {
    audience: '喜欢分屏预览、边看边改的原型与文案用户',
    strengths: ['Canvas 分屏渲染，框选局部修改直观', '排版审美与文案润色稳定', '截图粘贴定位问题快'],
    limits: ['免费账号每日额度有限，复杂任务易触顶', '长对话超过约 20 轮易变慢改乱', '需出海网络'],
    pricingNote: '免费账号含每日主力模型与 Canvas 额度，付费档额度更高，以官网为准',
    chinaAccess: '需稳定出海网络',
    lastVerifiedAt: '2026-12-20',
  },
  t3: {
    audience: '想用同一提示词横向盲测多模型的人',
    strengths: ['多模型一键切换对比，挑稿效率高', '极简轻量，老电脑也秒开', '分支对话保留好版本再试新方向'],
    limits: ['是对比台不是工程环境，落地还要回 IDE', '免费额度有限，重度使用需付费', '需出海网络'],
    pricingNote: '有免费额度，付费档解锁更多模型与次数，以官网为准',
    chinaAccess: '需稳定出海网络',
    lastVerifiedAt: '2026-12-20',
  },
};
