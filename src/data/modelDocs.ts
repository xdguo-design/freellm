import type { BriefItem } from './portalData.ts';
import type { WeChatArticleSection } from '../utils/wechatFormatter.ts';
import { MODEL_SELECTION_GUIDE_DOC } from './modelSelectionGuide.ts';

export type ModelDocCategory = 'deep-dive' | 'comparison' | 'methodology';

export interface ModelEvalDocument {
  id: string;
  code: string;
  category: ModelDocCategory;
  categoryLabel: string;
  subMenu: string;
  title: string;
  summary: string;
  date: string;
  readMinutes: number;
  tags: string[];
  cmd?: string;
  points: string[];
  sections: WeChatArticleSection[];
}

export const MODEL_EVAL_DOCS: ModelEvalDocument[] = [
  MODEL_SELECTION_GUIDE_DOC,
  {
    id: 'model-doc-deepseek-v41',
    code: 'DOC-01',
    category: 'deep-dive',
    categoryLabel: '单模型深测',
    subMenu: 'china-api',
    title: 'DeepSeek-V4.1-Flash 免费 API 深度评测：国内直连 112 tok/s 与中文重构实战',
    summary:
      '基于 FreeLLM 2026-12 四道工程真题实测 DeepSeek-V4.1-Flash 免费节点：TTFT 260ms、中文 TypeScript AST 重构 94 分、连续 4 步 MCP 规划零报错，附国内免梯接入与 128K 长文避坑方案。',
    date: '2026-12-16',
    readMinutes: 8,
    tags: ['DeepSeek', '免费API', '国内直连', '模型评测'],
    cmd: 'curl https://api.siliconflow.cn/v1/chat/completions -H "Authorization: Bearer $SILICONFLOW_KEY" -H "Content-Type: application/json" -d \'{"model":"deepseek-ai/DeepSeek-V4.1-Flash","messages":[{"role":"user","content":"用 TypeScript 实现带超时控制的指数退避重试"}]}\'',
    points: [
      '实测首字延迟（TTFT）260ms，持续生成速度 112 tokens/s，在免费开源权重模型里兼具高响应与高代码质量。',
      '四道同题盲测得分：TypeScript AST 跨文件重构 94 分、中文 OWL/RDF 三元组抽取 91 分、多步 MCP Tool Call 93 分、128K 规则冲突检索 86 分。',
      '通过硅基流动等国内兼容 OpenAI 协议的端点即可免梯直连、免绑定海外信用卡，适合作为个人编码 Agent 的主力免费后端。',
      '避坑提示：在接近 128K 上下文末尾 10% 区间时偶发细节遗漏，长仓库审计建议先做文件摘要或分片后再喂入。',
    ],
    sections: [
      {
        heading: '为什么 DeepSeek-V4.1-Flash 是 2026-12 最值得配进默认路由的免费模型？',
        paragraphs: [
          '对于国内个人开发者和独立项目维护者来说，挑选日常主力免费大模型 API 通常会陷入一个尴尬的「不可能三角」：国际顶尖旗舰能力强，但直连延迟高、海外信用卡和短信风控门槛让人头疼；部分国内极速小模型虽然免费又快，可一旦进入多文件 TypeScript 重构或严格 JSON Tool Call 场景，就会频繁出现括号漏闭合、擅自改写函数签名甚至凭空捏造第三方库 API 的翻车现象。',
          '为了找出真正能扛住日常研发强度的免费主力节点，我们在 FreeLLM 2026-12 五维评测实验室里，把当前所有可实测跑通的免费层模型放进了同一套闭卷工程题库。实测结果非常明确：DeepSeek-V4.1-Flash 在「综合均衡」和「国内免梯直连」两大场景预设下双双稳居前列，首字延迟（TTFT）压低至 260ms，连续流式输出稳定在 112 tokens/s，既满足终端 Coding Agent 的跟手体验，又保持了极高的工程一次通过率。',
          '更关键的是，借助硅基流动（SiliconFlow）等国内正规 OpenAI 兼容推理平台，个人开发者只需手机或邮箱注册即可直接拿到免费调用额度，全程免翻墙、免绑海外卡，对于需要每天高频跑脚本、改代码、写自动化工作流的人来说，省心程度远超到处找临时中转站。',
        ],
        callout: '如果你只想先选一款国内免梯直连、能兼顾日常编码、文档结构化抽取与 MCP 工具调用的免费主力模型，优先从 DeepSeek-V4.1-Flash 起步。',
      },
      {
        heading: '四道闭卷工程真题实测数据全拆解',
        paragraphs: [
          '公开学术榜单（如 MMLU、HumanEval）早已面临严重的数据集污染问题，很多模型背题分数极高，一接进真实业务项目却频频出错。我们在 FreeLLM 实验室自研了 4 道脱敏私有工程真题，全部采用机器编译校验 + Schema 强校验，拒绝主观印象分。DeepSeek-V4.1-Flash 的逐项实测成绩如下：',
        ],
        table: {
          headers: ['闭卷工程真题', '实测得分', '验收结论', '真实表现观察'],
          rows: [
            ['TypeScript AST 跨文件重构', '94 分', '一次通过', '准确修复复杂泛型推导错误，完整保留全部边界单测与注释'],
            ['中文 OWL/RDF 三元组抽取', '91 分', '一次通过', '命名空间前缀规范，未出现虚构 URI 或中英文实体割裂'],
            ['连续 4 步 MCP Tool Call 规划', '93 分', '一次通过', '工具参数严格命中 JSON Schema，遇报错能自我修正参数'],
            ['128K 长文档规则冲突检索', '86 分', '通过（有边界）', '前 90% 窗口召回极准，末尾 10% 极长区间偶发细节遗漏'],
          ],
        },
        bullets: [
          '编码克制度极佳：在修改多文件状态管理逻辑时，它只精准输出需要改动的增量函数，极少把无关代码顺手格式化或删掉关键注释。',
          '工具链协同稳定：在 Cline、OpenCode 和自定义 Node.js Agent 里连续执行“读文件 → 搜引用 → 改代码 → 跑单测”四步链路时，JSON 解析成功率接近 100%。',
          '长窗口短板透明：在 115K–128K 极限上下文区间，细微例外条款的召回率会明显下滑，因此整仓几十万字审计建议配合 Gemini 3.8 Flash 互补使用。',
        ],
      },
      {
        heading: 'OpenAI 兼容接口一键接入与防限流调优参数',
        paragraphs: [
          'DeepSeek-V4.1-Flash 在国内主流平台完整遵循标准 OpenAI Chat Completions 协议，意味着你现有的 Python、TypeScript SDK 以及 Cursor / Cline / OpenCode 客户端几乎零改造成本，只需要替换 Base URL、Model 名称和环境变量里的 API Key 即可跑通。',
          '在真实日常使用中，很多人觉得模型“时好时坏”，其实八成是因为直接套用了默认的 temperature=1.0 和未设超时的单次请求。针对代码重构、SQL 生成和结构化数据提取场景，强烈建议按下方参数模板固定配置：',
        ],
        code: 'curl https://api.siliconflow.cn/v1/chat/completions \\\n  -H "Authorization: Bearer $SILICONFLOW_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "model": "deepseek-ai/DeepSeek-V4.1-Flash",\n    "temperature": 0.15,\n    "max_tokens": 4096,\n    "messages": [\n      {"role": "system", "content": "你是严谨的资深全栈工程师，修改代码时仅输出最小必要改动，禁止省略已有逻辑。"},\n      {"role": "user", "content": "用 TypeScript 实现带 AbortController 超时控制的指数退避重试函数，并附 2 个单元测试"}\n    ]\n  }\'',
        callout: '代码重构、JSON 提取与 MCP 规划场景请务必将 temperature 压低至 0.1–0.2；只有在写技术科普长文或头脑风暴时才适当提高到 0.6–0.7。',
      },
      {
        heading: '生产级晚高峰防抖动与主备降级实战建议',
        paragraphs: [
          '任何免费层推理节点在工作日晚 20:00–22:30 都会遇到一定的并发排队压力，单押一个节点容易在关键时刻卡顿。我们在个人自动化脚本中长期跑通了一套“双保险”组合：主力走 DeepSeek-V4.1-Flash，客户端内置 15 秒首包超时与 HTTP 429/503 捕获；一旦连续 2 次触发限流，自动将同类请求无感降级到智谱长期免费层（官方未承诺永久）的 GLM-4.7-Flash 或阿里云百炼的 Qwen3-Coder-Plus。',
          '同时，针对接近 100K 上下文的大型项目任务，建议养成「先跑只读摘要再落盘修改」的习惯——不要把整个 node_modules、锁文件或几万行构建日志一股脑塞进请求体里。保持单次输入控制在 30K–60K Token 以内，DeepSeek-V4.1-Flash 不仅首字响应快到飞起，输出准确率也能一直稳在第一梯队。',
        ],
        bullets: [
          '密钥安全基线：API Key 统一放在服务端 `.env` 或本地终端环境变量中，绝不写入前端源码或提交到公开 Git 仓库。',
          '会话压缩习惯：单次 Agent 对话超过 15 轮或上下文超过 50% 时主动执行摘要归档，避免长对话后期注意力稀释。',
          '持续抽检机制：每月用自己的 3 条核心业务 Prompt 复测一次延迟和通过率，记录在 FreeLLM 本地评测账本中随时对比。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-gemini-38-flash',
    code: 'DOC-02',
    category: 'deep-dive',
    categoryLabel: '单模型深测',
    subMenu: 'free-api',
    title: 'Gemini 3.8 Flash 百万上下文实测：免费层限流策略、缓存提速与整仓审计技巧',
    summary:
      '实测 Google AI Studio 免费层 Gemini 3.8 Flash：1M 原生多模态窗口、TTFT 245ms、138 tok/s，在 128K 规则冲突大海捞针测试中拿下 98 分全场最高，附限流防抖与上下文缓存实操。',
    date: '2026-12-16',
    readMinutes: 9,
    tags: ['Gemini', '1M上下文', 'GoogleAIStudio', '模型评测'],
    cmd: 'curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent" -H "x-goog-api-key: $GEMINI_API_KEY" -H "Content-Type: application/json" -d \'{"contents":[{"parts":[{"text":"请审计以下仓库架构并列出 3 个高风险耦合点"}]}]}\'',
    points: [
      'Google AI Studio 免费层提供输入/输出/上下文缓存免费额度（具体 RPM/RPD 以 AI Studio 控制台实时限流为准），实测 TTFT 245ms、吞吐 138 tokens/s。',
      '百万（1M）原生上下文在 FreeLLM 128K 规则冲突检索真题中拿下 98 分，能精准揪出跨文件隐藏冲突条款。',
      '整仓代码审计、长篇 PDF 论文精读、中文 OWL 本体实体消歧（94 分）表现断层领先，尤其适合「一次吃进全部资料」的分析型任务。',
      '避坑提示：国内调用需搭配稳定低噪固定出口（如东京 CN2 GIA 网关），并在客户端做好 429 指数退避，防止并发突发撞上免费层实时限流上限（以 AI Studio 控制台显示为准）。',
    ],
    sections: [
      {
        heading: '百万上下文不只是纸面数字：Gemini 3.8 Flash 为什么无可替代？',
        paragraphs: [
          '当你需要接手一个包含 200 多个源代码文件的陌生工程仓库，或者要在一份 300 页的医疗/金融行业合规 PDF 规范里核查前后条款矛盾时，传统向量切片 RAG 往往会暴露致命缺陷：固定字数切块很容易把「第 12 页的总则适用范围」和「第 218 页的例外豁免条款」彻底拆散，结果检索只召回了其中一半，模型一本正经地给出完全相反的错误结论。',
          'Gemini 3.8 Flash 在 2026-12 免费大模型格局里最不可替代的价值，正是 Google AI Studio 免费层直接开放了原生 1M（一百万）Token 多模态超长窗口，而且没有因为窗口大就牺牲响应速度——实测首字延迟 245ms，连续吐字高达 138 tokens/s，直接吞下整本技术白皮书或整个中型 Git 仓库只需要几秒钟。',
          '更重要的是，它具备原生的文本、图片、PDF 页面版式和代码混合理解能力。面对带复杂表格、架构流程图和公式截图的技术文档，你不再需要折腾一堆 OCR 预处理管道，直接交给它做结构化梳理就能拿到极高精度的全局视图。',
        ],
      },
      {
        heading: 'FreeLLM 四道工程真题表现与能力边界透视',
        paragraphs: [
          '为了验证百万窗口是不是“能塞进去但读不准”，我们在 128K 规则冲突检索真题中故意在长达十余万字的业务规范里埋入了 3 处隐蔽且措辞完全不同的逻辑冲突条款，同时横向对比了代码重构、中文知识图谱抽取与 MCP 调用：',
        ],
        table: {
          headers: ['基准测试维度', '实测成绩', '全场定位', '实操适用建议'],
          rows: [
            ['128K 规则冲突检索', '98 分（通过）', '全场第一', '跨章节、跨文件找隐藏矛盾条款几乎零漏检'],
            ['中文 OWL/RDF 本体抽取', '94 分（通过）', '第一梯队', '超长文档跨段落实体消歧极稳，Turtle 语法零报错'],
            ['多步 MCP Tool Call', '91 分（通过）', '稳健可用', '原生 Function Calling 稳定，参数字段极少漂移'],
            ['TypeScript AST 精准改码', '90 分（通过）', '略逊于 Qwen3', '擅长全局架构审计，局部精细 Diff 建议交给专攻代码模型'],
          ],
        },
        bullets: [
          '最佳实践组合：先用 Gemini 3.8 Flash 一次性读完整个仓库输出架构依赖图、高风险耦合点与改造清单，再把具体文件交由 Qwen3-Coder-Plus 或 DeepSeek-V4.1-Flash 生成克制的最小 Diff 补丁。',
          '长文精读优势：把 5 篇相关论文或 10 份竞品接口文档打包喂入后，要求输出带原文页码/章节引用的对比矩阵，幻觉率远低于传统分块检索。',
        ],
      },
      {
        heading: '用好免费层限流配额的三条实战铁律（附一键调用示例）',
        paragraphs: [
          '不少个人开发者吐槽 Google AI Studio 免费层动不动报 HTTP 429 Too Many Requests，仔细一查日志才发现，他们把原本 1 次请求就能干完的活写成了 `Promise.all` 并发 20 次小请求，瞬间撞穿免费层每分钟请求数（RPM，以控制台实时配额为准）上限。',
          '只要把调用方式从「高频碎请求」改造成「合并批处理 + 上下文缓存 + 退避降级」，免费层实时配额足以支撑个人每天高强度研发和文档自动化流水线：',
        ],
        bullets: [
          '铁律一（请求合并）：审查 10 个模块或提取 20 段笔记时，合并成 1 次结构化 JSON 数组请求，把 10 次 RPM 消耗直接压缩成 1 次。',
          '铁律二（善用 Context Caching）：把固定的仓库骨架、项目规范或业务术语表放进上下文缓存，后续连续追问既提速又大幅节省 Token 额度。',
          '铁律三（固定低噪出口 + 指数退避）：国内调用务必经由固定独享 IP 的东京/新加坡低延迟网关，不要在公共机场频繁切换地区 IP 触发风控；客户端捕获 429 后等待 4s/8s/16s 重试或平滑切到国产免费节点。',
        ],
        code: 'curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent" \\\n  -H "x-goog-api-key: $GEMINI_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "contents": [{\n      "parts": [{\n        "text": "请通读以下 12 个核心模块源码，输出：1) 模块依赖关系图；2) 潜在循环依赖清单；3) 优先级最高的 3 个重构切入点（每条附精确文件名与行号）。"\n      }]\n    }],\n    "generationConfig": {\n      "temperature": 0.2,\n      "responseMimeType": "application/json"\n    }\n  }\'',
        callout: '如果遇到海外账号注册或 API 开通反复弹出短信验证，请参考 FreeLLM「Agent 系列」里的《Gemini 账号防短信风控指南》，保持设备指纹与固定出口一致。',
      },
      {
        heading: '个人工程落地验收清单与成本零元化路径',
        paragraphs: [
          '把 Gemini 3.8 Flash 纳入你的个人技术栈后，最容易立刻产生高回报的三个落地场景分别是：第一，每周拉取关注开源仓库的 Release Notes 与核心 Diff，1 次请求生成带破坏性变更预警的中文周报；第二，将手头零散的 Markdown 笔记、PDF 合同与接口文档打包做跨文档冲突体检；第三，结合 Gemini CLI 的 `GEMINI.md` 规范文件，在动手改代码前先做全仓影响面评估。',
          '记住一个核心心法：免费层给你的不是“无限并发”，而是“超高单次吞吐与百万级上下文”。顺着它的优势去设计批处理工作流，你就能用零成本享受到企业级长文档分析能力。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-qwen3-coder-plus',
    code: 'DOC-03',
    category: 'deep-dive',
    categoryLabel: '单模型深测',
    subMenu: 'open-weights',
    title: 'Qwen3-Coder-Plus 免费编码实测：256K 仓库级 Diff 补丁与代理接入指南',
    summary:
      '专为代码重构与工具链打造的 Qwen3-Coder-Plus 在 FreeLLM 编码维度拿下 96 分、MCP 规划 94 分双项第一。详解阿里云百炼与 ModelScope 免费额度接入方式及实测 Diff 表现。',
    date: '2026-12-15',
    readMinutes: 7,
    tags: ['Qwen3Coder', 'AI编程', 'MCP', '阿里云百炼'],
    cmd: 'curl https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions -H "Authorization: Bearer $DASHSCOPE_API_KEY" -H "Content-Type: application/json" -d \'{"model":"qwen3-coder-plus","messages":[{"role":"user","content":"仅输出 unified diff 修复以下 TypeScript 泛型推导错误"}]}\'',
    points: [
      '编码维度 96 分、Tool Call / MCP 维度 94 分，在「主力编程 Agent」预设权重下排名全站第一。',
      '最大亮点是「克制精准的 Diff 补丁」：修改复杂业务代码时极少擅自改动无关注释和格式，Code Review 负担大幅下降。',
      '在多步 MCP 工具调用测试中（95 分），当工具返回参数报错时，Qwen3-Coder-Plus 的自动纠错重试成功率最高。',
      '通过阿里云百炼（DashScope）或 ModelScope 免费推理额度国内直连，256K 上下文足够容纳中大型前后端工程。',
    ],
    sections: [
      {
        heading: '为什么真实项目写代码，最该看重「补丁克制度」而不是从零写 Demo？',
        paragraphs: [
          '刷短视频或看官方发布会时，大家很容易被“一句话从零生成贪吃蛇或炫酷官网”惊艳到。但任何在一线维护过真实存量代码库的工程师都深有体会：日常研发 85% 的时间并不是从零建新文件，而是在几万行已有业务代码里精准修一个边界 Bug、补一组复杂 TypeScript 泛型推导、或者在不破坏线上接口兼容性的前提下重构某个核心模块。',
          '很多通用对话大模型一进真实仓库就“手太欠”——你只让它改第 42 行的空指针判断，它顺手把你整个文件的注释删了、把原本正常的异步调用改写成陌生风格，甚至悄悄把某个没看懂的业务逻辑用 `// TODO: keep existing logic` 省略掉。这种代码哪怕表面看着整洁，Code Review 和回滚的隐性时间成本却高到让人崩溃。',
          '在 FreeLLM 2026-12 的编码专项盲测里，Qwen3-Coder-Plus 之所以能在「主力编程 Agent」预设权重下以绝对优势拿下第一（编码 96 分、MCP 工具链 94 分），靠的正是极高的「补丁克制度」和编译一次通过率。',
        ],
      },
      {
        heading: '仓库级重构与 MCP 工具自愈能力实测对比',
        paragraphs: [
          '我们把 Qwen3-Coder-Plus 接入真实的 TypeScript + Node.js 全栈仓库，连续跑了跨文件 AST 重构、4 步 MCP 自动化修复与 128K 长文核对等基准用例，核心实测表现如下：',
        ],
        table: {
          headers: ['核心工程能力', 'Qwen3-Coder-Plus', '同级通用免费模型均值', '差异化亮点'],
          rows: [
            ['TypeScript AST 跨文件重构', '97 分（第一）', '87 分', '严格输出最小 unified diff，零破坏性重写'],
            ['连续 4 步 MCP 工具链纠错', '95 分（第一）', '86 分', '遇到工具报错能精准定位缺漏字段并自我修正'],
            ['256K 仓库级上下文理解', '91 分', '85 分', '前后端类型定义与接口路由跨文件对齐精准'],
            ['中文本体与非编码文档抽取', '88 分', '92 分', '偏重工程逻辑，非代码语义任务略逊于 Intern-S2 / Gemini'],
          ],
        },
        bullets: [
          '闭环自愈能力突出：在“改码 → 运行 `tsc --noEmit` 报错 → 读取错误行号 → 二次修正 → 单测全绿”的无人值守闭环里，Qwen3-Coder-Plus 平均 1.2 轮就能收敛，极少陷入死循环反复改同一行。',
          '明确能力边界：它是一把极致锋利的“外科手术刀”，非常适合做代码修改、单测补齐和工具编排；但如果是做纯中文政策分析、合同审阅或 OWL 本体公理推理，把任务路由给 GLM-4.7-Flash 或 Intern-S2 会更合适。',
        ],
      },
      {
        heading: '阿里云百炼 & ModelScope 免费额度接入与 Cline / OpenCode 最佳配置',
        paragraphs: [
          '对于国内开发者，Qwen3-Coder-Plus 的另一大杀手锏是接入体验极度丝滑：通过阿里云百炼（DashScope）新老用户免费额度或魔搭社区（ModelScope）免费推理 API，即可国内毫秒级直连，完全兼容标准 OpenAI 协议。',
          '由于 Qwen3-Coder-Plus 的首字延迟约 310ms、输出速度约 94 tokens/s（略慢于极速 Flash 类模型），最聪明的用法是在终端 Agent 里做好「职责分工」——用快模型做只读文件检索和日志摘要，把真正需要动刀改代码的环节交给 Qwen3-Coder-Plus 执行：',
        ],
        code: '# 1. 阿里云百炼 OpenAI 兼容协议环境变量配置（国内免梯直连）\nexport OPENAI_BASE_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"\nexport OPENAI_API_KEY="$DASHSCOPE_API_KEY"\n\n# 2. 快速验证 unified diff 精准改码输出\ncurl "$OPENAI_BASE_URL/chat/completions" \\\n  -H "Authorization: Bearer $OPENAI_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "model": "qwen3-coder-plus",\n    "temperature": 0.1,\n    "messages": [\n      {"role": "system", "content": "只输出最小必要 unified diff，严禁删改无关注释与未涉及函数。"},\n      {"role": "user", "content": "修复 src/utils/parser.ts 中泛型约束丢失导致的编译错误"}\n    ]\n  }\'',
        callout: '在 Cline、Roo Code 或 OpenCode 中接入时，务必关闭无限制自动执行 Shell 命令，先开启「写入前差异确认 + 自动跑单测」，既能发挥其 95 分工具链自愈能力，又能守住本地仓库安全底线。',
      },
      {
        heading: '省额度不降质的 3 个日常编码提效技巧',
        paragraphs: [
          '哪怕免费额度充裕，养成克制喂上下文的习惯也能让你的编码 Agent 又快又准。我们在日常项目里总结了三条立竿见影的省 Token 习惯：第一，在仓库根目录维护一份不超过 80 行的架构约定文件，把目录结构、核心命令和禁止触碰路径写死，省去每轮重复解释；第二，遇到复杂 Bug 时先只喂「精确报错堆栈 + 涉及的 2–3 个文件」，不要上来就全仓扫描；第三，每次修完一个独立需求并提交 Git 后立刻开启新会话，彻底切断旧上下文干扰。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-glm47-intern-s2',
    code: 'DOC-04',
    category: 'comparison',
    categoryLabel: '横向对比',
    subMenu: 'china-api',
    title: '国内免梯免费双雄横评：GLM-4.7-Flash (202K) vs Intern-S2 (397B) 怎么选？',
    summary:
      '一边是智谱官方长期免费层（非永久承诺）的 GLM-4.7-Flash（202K、105 tok/s），一边是书生大模型 397B 开源旗舰 Intern-S2（256K、跨本体公理推理 95 分）。逐项对比中文知识库、推理深度与免费配额策略。',
    date: '2026-12-15',
    readMinutes: 8,
    tags: ['GLM47Flash', 'InternS2', '国内直连', '双模型对比'],
    cmd: 'curl https://open.bigmodel.cn/api/paas/v4/chat/completions -H "Authorization: Bearer $ZHIPU_API_KEY" -H "Content-Type: application/json" -d \'{"model":"glm-4.7-flash","messages":[{"role":"user","content":"提炼这份中文合同中的 5 项核心履约风险"}]}\'',
    points: [
      'GLM-4.7-Flash 免费额度充裕度 97 分（全站第一），官方长期免费层（未承诺永久）、202K 上下文、105 tok/s，是中文合同审阅、公文总结与常驻客服/知识库问答最省心的选择。',
      'Intern-S2 (397B) 拥有 397B 超大参数量，在中文 OWL/RDF 本体公理推导中拿下 95 分全场第一，擅长科研论文拆解、复杂逻辑证伪与深层架构评审。',
      '两者的速度与定位完全互补：GLM-4.7-Flash（TTFT 280ms）负责日常高频与批量清洗，Intern-S2（TTFT 390ms / 76 tok/s）负责高难度推理与终审把关。',
      '组合玩法：在多 Agent 工作流里用 GLM-4.7-Flash 做初筛和摘要，仅把高难争议项转交 Intern-S2 复核，零成本兼得速度与深度。',
    ],
    sections: [
      {
        heading: '为什么不该找「唯一最强」，而要用国产免费双雄打配合？',
        paragraphs: [
          '很多个人开发者和中小团队在做模型选型时，总习惯问一个问题：“国内免梯免费的 API 里到底哪一款综合最强？”但在真实的生产自动化与知识库工程里，试图用单一模型包打天下往往是最容易翻车的做法——要么为了追求极深推理忍受缓慢的首字响应和紧张的每日配额，要么为了追求永久无限免费而牺牲复杂逻辑题的严谨度。',
          '在 2026-12 国内免梯直连的免费生态中，智谱官方长期免费层（未承诺永久）的 GLM-4.7-Flash（202K 上下文）与书生大模型 397B 参数开源旗舰 Intern-S2（256K 上下文），恰好构成了一组定位高度互补的「黄金双雄」：前者把配额充裕度（97 分）和中文轻快响应（105 tok/s）做到极致，后者则把超大参数带来的硬核逻辑推理与本体知识推导（95 分）拉到第一梯队。',
        ],
      },
      {
        heading: '五维指标与四道工程真题正面硬刚（Arena 实测对比）',
        paragraphs: [
          '我们在 FreeLLM 双模型竞技场中，将 GLM-4.7-Flash 与 Intern-S2 (397B) 放在完全相同的中文提示词、相同温度（0.2）和相同测试集下逐项比拼，真实得分与延迟差异一目了然：',
        ],
        table: {
          headers: ['对比维度', 'GLM-4.7-Flash (智谱)', 'Intern-S2 397B (书生)', '选型胜出结论'],
          rows: [
            ['上下文窗口与协议', '202K · OpenAI 兼容', '256K · OpenAI 兼容', '均支持国内直连，免绑海外卡'],
            ['首字延迟 / 吞吐速度', '280ms / 105 tok/s', '390ms / 76 tok/s', 'GLM 体感更轻快，适合交互与批处理'],
            ['免费额度充裕度', '97 分（官方长期免费层）', '88 分（每日充裕免费层）', 'GLM 几乎零配额焦虑，极适合托底'],
            ['中文 OWL/RDF 公理推理', '92 分（业务术语自然）', '95 分（全场第一）', 'Intern-S2 传递推理与冲突证伪更深'],
            ['TypeScript AST 跨文件重构', '85 分（中小型脚本稳）', '91 分（复杂泛型更准）', '复杂逻辑与硬核架构评审选 Intern-S2'],
            ['128K 长文规则冲突检索', '91 分（稳健通过）', '92 分（稳健通过）', '双方长中文文档表现均非常扎实'],
          ],
        },
        bullets: [
          'GLM-4.7-Flash 的王牌场景：7×24 小时定时新闻/公众号内容清洗、中文合同与医疗/政务公文要点提炼、个人网站客服与常驻 FAQ 问答、全链路异常降级时的长期免费层托底节点。',
          'Intern-S2 (397B) 的王牌场景：硬核科研论文公式与方法论核验、复杂多表 SQL 与状态机逻辑审计、跨本体知识图谱冲突证伪、高价值长文深度审校把关。',
        ],
      },
      {
        heading: '「快筛 + 终审」双模型零成本流水线实战代码',
        paragraphs: [
          '把两者的长处串联起来，只需要不到 20 行路由逻辑就能搭出一套“既跑得飞快、关键结论又绝不翻车”的双阶段处理管道：所有海量文档先经过 GLM-4.7-Flash 免费做结构化抽取、打标签和低风险初审；只有当置信度低于阈值、或者检测到条款冲突与复杂架构决策时，才自动升级转交给 397B 参数的 Intern-S2 做终审裁决。',
        ],
        code: '# 1. 智谱 GLM-4.7-Flash 长期免费层节点快速验证（中文合同/知识库初筛）\ncurl https://open.bigmodel.cn/api/paas/v4/chat/completions \\\n  -H "Authorization: Bearer $ZHIPU_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "model": "glm-4.7-flash",\n    "temperature": 0.2,\n    "messages": [\n      {"role": "system", "content": "仅输出合法 JSON，包含 riskLevel(low/high) 与 findings 数组。"},\n      {"role": "user", "content": "提炼这份中文技术服务合同中的 5 项核心履约与验收风险"}\n    ]\n  }\'\n\n# 2. 当 riskLevel == "high" 时，自动交由 Intern-S2 (397B) 做深层条款冲突终审',
        callout: '两款模型在多步 MCP Tool Call（GLM 88 分 vs Intern-S2 87 分）时偶发在 JSON 前后附加中文解释，建议在 System Prompt 中强约束“仅输出纯 JSON，禁止 Markdown 代码块与额外说明”，并在服务端用正则提取 JSON 对象。',
      },
      {
        heading: '一句话选型口诀与热备配置建议',
        paragraphs: [
          '总结下来非常简单：高频批处理、中文摘要清洗和永不焦虑的兜底托底，无脑选智谱 GLM-4.7-Flash；硬核逻辑推理、复杂本体建模和深度代码/论文评审，果断交给 397B 的 Intern-S2。因为两家官方平台均支持中国大陆直连注册与标准 OpenAI SDK，最明智的做法是同时申请两个免费 Key 写进你的聚合配置中，互为热备、各司其职。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-llama4-groq-router',
    code: 'DOC-05',
    category: 'deep-dive',
    categoryLabel: '单模型深测',
    subMenu: 'free-api',
    title: '285 tok/s 极速免费路由：Groq LPU + Llama-4-Scout 每日 14.4K 请求实战',
    summary:
      '速度维度 99 分全场断层第一！实测 Groq LPU 免费层上的 Llama-4-Scout-17B（512K 上下文、145ms 首字延迟、285 tok/s、日均 14.4K 请求），拆解它在多 Agent 路由分流与日志摘要中的黄金用法。',
    date: '2026-12-14',
    readMinutes: 6,
    tags: ['Llama4Scout', 'Groq', '极速路由', '模型评测'],
    cmd: 'curl https://api.groq.com/openai/v1/chat/completions -H "Authorization: Bearer $GROQ_API_KEY" -H "Content-Type: application/json" -d \'{"model":"meta-llama/llama-4-scout-17b-16e-instruct","messages":[{"role":"user","content":"将以下 50 行构建日志压缩为 JSON 错误摘要"}]}\'',
    points: [
      '硬件级 LPU 推理将首字延迟压低至 145ms、输出速度飙升到 285 tokens/s，人眼几乎感觉不到等待。',
      'Groq 免费层每日提供高达 14.4K 次请求配额，搭配 512K 上下文，非常适合高并发轻量路由、意图识别与实时日志清洗。',
      '实测明确边界：它在 TypeScript 复杂多文件重构真题中仅得 78 分（未通过），切忌拿它当复杂业务重构主力。',
      '最佳架构位置：放在多 Agent 系统的「第 0 层守门员与分流器」，0.2 秒内判定意图、提取关键词或压缩万字日志，再把难题交给强编码模型。',
    ],
    sections: [
      {
        heading: '为什么多 Agent 系统一定需要一个 285 tok/s 的「极速前置守门员」？',
        paragraphs: [
          '当你的 AI 应用或自动化工作流从单轮对话演进为「用户意图分类 → 历史日志压缩 → 检索关键词改写 → 工具候选过滤 → 最终生成回答」五步串联链路时，最折磨人的往往不是最后一步，而是前面四步每一步都要白白苦等 3–5 秒。如果全部塞给一个 40 tok/s 的重型推理模型，整条流水线跑下来动辄卡顿二十多秒，用户体验直接崩盘，而且免费额度也烧得极快。',
          '在 FreeLLM「极速路由与摘要」场景预设下，跑在 Groq 专用硬件 LPU 免费层上的 Llama-4-Scout-17B-16E-Instruct 以绝对断层优势登顶：首字延迟低至 145ms，持续输出速度飙升到惊人的 285 tokens/s，同时还开放了 512K 超大上下文与高达每日 14,400 次请求的慷慨免费层配额。',
          '直观感受一下 285 tok/s 是什么概念：生成一段 300 词的结构化路由 JSON 或错误日志摘要，从发出请求到完整拿到结果全程不到 1 秒钟，几乎和调用普通后端微服务一样瞬时响应。',
        ],
      },
      {
        heading: '严守能力红蓝线：该用在哪、绝不能用在哪？',
        paragraphs: [
          '很多开发者踩坑的根源在于“拿极速轻量路由模型去硬啃复杂业务重构”，结果产出半成品代码反而骂模型不好用。我们通过四道同题盲测，给 Llama-4-Scout 划定了极其清晰的红蓝线：',
        ],
        table: {
          headers: ['任务类型', '实测表现', '推荐等级', '工程落地说明'],
          rows: [
            ['意图路由 / 复杂度分级', '145ms 瞬时响应', '强烈推荐', '0.2 秒决定走轻量模型还是强推理模型'],
            ['构建日志 / 抓包数据压缩', '512K 扫描极快（89 分）', '强烈推荐', '把 2000 行报错压缩为 10 行 JSON 喂给主模型'],
            ['网页正文清洗与标签提取', '日均 14.4K 免费调用', '强烈推荐', '批量信息采集、RSS 摘要流水线主力'],
            ['复杂多文件 TypeScript 重构', '78 分（未通过）', '严禁使用', '复杂跨文件类型推导易遗漏边界，交 Qwen3/DeepSeek'],
            ['高难度中文细微语义本体', '82 分（一般）', '谨慎使用', '中文专业术语细腻度不及国产主力模型'],
          ],
        },
        bullets: [
          '日志瘦身神器：在 CI/CD 或 Agent 调试报错时，先用 Groq 0.3 秒把几万字符的堆栈日志清洗成精炼的「报错文件 + 行号 + 根因假设」，再喂给主力编码模型，能直接省下 85% 的上下文 Token。',
          '防并发误伤：虽然每日 14.4K 请求非常大方，但单分钟 TPM（每分钟 Token 数）仍有免费上限，超大文本日志建议做简单按行截断后再发送。',
        ],
      },
      {
        heading: '多模型异构路由实战代码（0.2 秒智能分流）',
        paragraphs: [
          '下面这段不到 20 行的异构路由模式，是我们在个人 Agent 网关里实测降本提速效果最明显的架构：所有请求先经过 Groq LPU 在 200ms 内完成意图分类与输入瘦身，再按难度精准派发给最擅长的免费专家模型：',
        ],
        code: '// 第 0 层极速守门员：Groq + Llama-4-Scout（~180ms 完成分流与上下文瘦身）\ncurl https://api.groq.com/openai/v1/chat/completions \\\n  -H "Authorization: Bearer $GROQ_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "model": "meta-llama/llama-4-scout-17b-16e-instruct",\n    "temperature": 0,\n    "response_format": {"type": "json_object"},\n    "messages": [\n      {"role": "system", "content": "判断任务复杂度并输出 JSON: {\\"route\\": \\"coding|longdoc|fast\\", \\"summary\\": \\"50字内核心需求\\"}"},\n      {"role": "user", "content": "将以下 50 行 Vite 构建报错日志压缩为根因摘要并判定处理路由"}\n    ]\n  }\'',
        callout: '开启 `"response_format": {"type": "json_object"}` 并将 `temperature` 设为 0，可以让 Llama-4-Scout 的路由输出 100% 稳定可解析，杜绝路由层抛异常。',
      },
      {
        heading: '配合国内低延迟代理网关的稳定调用要点',
        paragraphs: [
          '由于 Groq API 服务器位于海外，国内个人开发者直连可能出现 TLS 握手超时或波动。配合一台年付轻量东京/美西优化线路 VPS 反代，并在客户端设置 5 秒快速超时降级（一旦海外节点超时直接回退到本地规则分流或 DeepSeek-V4.1-Flash），即可在享受 285 tok/s 硬件极速的同时确保主链路零阻塞。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-china-direct-matrix',
    code: 'DOC-06',
    category: 'comparison',
    categoryLabel: '横向对比',
    subMenu: 'china-api',
    title: '2026-12 国内免梯直连免费大模型 API 全清单：零海外卡组合与自动降级方案',
    summary:
      '剔除过期促销和付费捆绑项后，盘点 2026-12 仍实测可用的国内直连免费模型矩阵（DeepSeek-V4.1-Flash、Qwen3-Coder-Plus、GLM-4.7-Flash、Intern-S2），并给出三层自动容灾降级代码。',
    date: '2026-12-16',
    readMinutes: 8,
    tags: ['国内免梯', '免费API', '容灾降级', '模型选型'],
    cmd: 'cat << \'EOF\' > fallback-router.json\n{"primary":"deepseek-v4.1-flash","coding":"qwen3-coder-plus","permanentFallback":"glm-4.7-flash","deepReasoner":"intern-s2-397b"}\nEOF',
    points: [
      'FreeLLM 评测室每月自动清理历史过期活动（如 2025 旧优惠、限时结束活动与仅限付费订阅捆绑额度），只保留当月实测可跑通的免费层。',
      '国内免梯「黄金四角」组合：DeepSeek-V4.1-Flash（全能均衡）、Qwen3-Coder-Plus（仓库重构）、GLM-4.7-Flash（长期免费层高频）、Intern-S2 397B（深度推理与本体）。',
      '四家平台全部原生兼容 OpenAI Chat Completions 协议，无需海外代理与国际信用卡，手机或邮箱注册即可获得稳定 API Key。',
      '通过简单的 30 行客户端降级包装器，在主模型遇到瞬时 429 或超时时 500ms 内无感切到备用免费端点，实现个人开发 99.9% 可用率。',
    ],
    sections: [
      {
        heading: '为什么网上一半「免费大模型清单」点进去已经用不了？',
        paragraphs: [
          '如果你最近搜过“2026 免费大模型 API 汇总”，大概率会发现一个令人抓狂的现状：很多转载了十几次的导航清单里，依然挂着 2025 年早就结束的限时体验活动、已经下线的老一代模型型号，甚至把“必须先开通 $20/月或 $100/月 Pro/Max 会员才送的 API 额度”包装成“免费白嫖”。个人开发者兴冲冲把代码写好、SDK 配完，一跑直接报错 402 Quota Exhausted 或 404 Model Not Found。',
          '为了彻底终结这种信息噪音，我们在 FreeLLM「模型与评测」频道里内置了自动化过期过滤规则：凡是超过核验有效期、标明已结束促销、或强制捆绑高价付费订阅的条目都会被系统直接剔除，确保留在榜单上的每一条免费通道都在 2026-12 实测可用。',
        ],
      },
      {
        heading: '国内免梯直连「黄金四角」免费模型矩阵全对比',
        paragraphs: [
          '如果你不想折腾梯子、海外手机号接码和国际信用卡，直接按下面这套 2026-12 核验可用的国内直连「黄金四角」配置个人路由，已经足以覆盖 95% 以上的个人编程、知识库构建与内容自动化场景：',
        ],
        table: {
          headers: ['角色定位', '推荐主力模型', '免费直连平台', '上下文 / 速度', '最擅长任务'],
          rows: [
            ['日常全能主力', 'DeepSeek-V4.1-Flash', '硅基流动 SiliconFlow', '128K · 112 tok/s', '日常问答、中文编码、MCP 规划'],
            ['仓库重构专精', 'Qwen3-Coder-Plus', '阿里云百炼 / 魔搭', '256K · 94 tok/s', '多文件 Diff 补丁、Agent 自动改码'],
            ['长期免费层托底', 'GLM-4.7-Flash', '智谱 BigModel 官方', '202K · 105 tok/s', '7×24 批处理、合同摘要、容灾兜底'],
            ['硬核推理终审', 'Intern-S2 (397B)', '书生大模型官方 API', '256K · 76 tok/s', '跨本体推理、科研论文与复杂逻辑审计'],
          ],
        },
        bullets: [
          '零协议改造痛点：四家官方/正规推理平台全部原生兼容 OpenAI Chat Completions 协议，一份统一的 `fetch` 或 `openai` SDK 客户端代码即可无缝调度全部四款模型。',
          '按任务精细派单：把写代码的活派给 Qwen3-Coder-Plus，把日常高频清洗交给长期免费层的 GLM-4.7-Flash，把难啃的架构与知识图谱推理留给 Intern-S2，把综合主力交给 DeepSeek-V4.1-Flash。',
        ],
      },
      {
        heading: '30 行打造个人 99.9% 可用率的三层自动容灾降级代码',
        paragraphs: [
          '单押任何一家免费 API，都难免在晚高峰碰上偶发 429 限流或 502 网关抖动。真正优雅的工程解法是写一个极轻量的「顺序容灾包装器」：按优先级依次尝试主用节点、备选编码节点和长期免费层托底节点，只要捕获到 HTTP 429 / 502 / 503 或 12 秒首包超时，500ms 内自动切换下一个节点继续完成请求，上层业务完全无感知：',
        ],
        code: '// 个人零成本三层容灾路由配置（OpenAI 兼容协议通用）\nconst PROVIDERS = [\n  {\n    name: "deepseek-primary",\n    url: "https://api.siliconflow.cn/v1/chat/completions",\n    model: "deepseek-ai/DeepSeek-V4.1-Flash",\n    apiKey: process.env.SILICONFLOW_KEY,\n  },\n  {\n    name: "qwen-coding-backup",\n    url: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",\n    model: "qwen3-coder-plus",\n    apiKey: process.env.DASHSCOPE_API_KEY,\n  },\n  {\n    name: "glm-permanent-fallback",\n    url: "https://open.bigmodel.cn/api/paas/v4/chat/completions",\n    model: "glm-4.7-flash",\n    apiKey: process.env.ZHIPU_API_KEY,\n  },\n];\n\n// 请求失败(429/5xx/12s超时)自动按数组顺序切换下一节点，个人全天候几乎零中断',
        callout: '所有 API Key 务必仅保存在服务端环境变量（`.env` 或云端 Secrets）中，严禁直接暴露在前端浏览器打包代码或公开 GitHub 仓库里。',
      },
      {
        heading: '上线前 4 项安全与稳定性自检清单',
        paragraphs: [
          '在把这套免费矩阵正式接入你的个人博客、知识库或自动化脚本前，花两分钟核对以下 4 项基线检查，能帮你避免日后 90% 的深夜报警：',
        ],
        bullets: [
          '确认每个节点都设置了明确的 `AbortController` 超时（建议 12–20 秒），防止某个上游挂死拖垮整个异步任务队列。',
          '为每个 Key 做好调用日志脱敏，日志里只打印 `provider.name`、HTTP 状态码与耗时，绝不打印 `Authorization` 请求头。',
          '开启合理的客户端并发上限（例如免费层同时不超过 2–3 个并发），既保护免费配额不被瞬间打穿，也让响应延迟更平稳。',
          '每月去 FreeLLM「模型与评测」最新核验目录扫一眼状态变更，及时替换掉调整免费政策的老渠道。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-five-dim-methodology',
    code: 'DOC-07',
    category: 'methodology',
    categoryLabel: '评测方法论',
    subMenu: 'benchmark-lab',
    title: '别被刷榜跑分骗了：FreeLLM 五维场景加权评测法与 4 道工程真题全公开',
    summary:
      '公开数据集早已严重污染，同一模型在不同业务里的体感天差地别。完整公开 FreeLLM 评测室的 5 个加权维度、5 套业务预设与 4 道闭卷工程真题设计逻辑。',
    date: '2026-12-16',
    readMinutes: 9,
    tags: ['评测方法论', '五维加权', '工程真题', '大模型基准'],
    points: [
      '放弃「一刀切总榜」，拆解为 5 个可自由调权的工程维度：中文编码与重构、长上下文召回、Tool Call / MCP、TTFT 与吞吐速度、免费额度充裕度。',
      '内置 5 套典型业务权重预设（综合均衡、主力编程 Agent、长文与本体抽取、国内免梯直连、极速路由与摘要），切换场景即可看到榜单按真实需求动态重排。',
      '公开 4 道闭卷真题：TypeScript AST 跨文件重构、中文 OWL/RDF 三元组抽取、连续 4 步 MCP Tool Call 规划、128K 规则冲突检索。',
      '每项得分背后均记录真实通过状态（Pass/Fail）与观察笔记，拒绝黑箱打分。',
    ],
    sections: [
      {
        heading: '为什么很多跑分 95 的明星模型，一接进你的真实项目就翻车？',
        paragraphs: [
          '每次新模型发布，铺天盖地的宣传图里总少不了“某榜单超越 GPT / Claude、数学与代码跑分高达 95+”的炫目柱状图。但只要你真的拿这些模型接入过生产代码库、企业知识库或者多步 Agent 工具链，就会深刻感受到一个反差：榜单第一和实际好用之间，往往隔着一整条鸿沟。',
          '核心原因有两个：第一是公开学术基准集已被广泛纳入预训练语料，模型本质上是在“背原题”而非真正泛化推理；第二是传统榜单喜欢把所有能力揉成一个「一刀切总分」，却完全忽略了不同工程场景的真实权重——做实时日志分流的人最在乎 200ms 延迟和日均万次免费额度，而做整仓代码审计的人宁可多等半秒也要换 100% 的 128K 细节召回率。',
          '这正是我们在 FreeLLM 搭建「自研五维场景加权评测实验室」的初衷：彻底废除僵化的静态总榜，把权重滑块交回给每一位开发者自己手里。',
        ],
      },
      {
        heading: '五维加权模型与五大真实业务预设拆解',
        paragraphs: [
          '在 FreeLLM 模型评测室里，每款入榜的免费主力模型都必须在 5 个硬核工程维度接受独立打分，开发者可以在 0–50 之间自由拖动权重，或者一键套用我们总结的 5 套典型业务预设，榜单会按加权公式实时重排：',
        ],
        table: {
          headers: ['业务场景预设', '核心权重侧重', '实测登顶模型', '适用人群与典型任务'],
          rows: [
            ['主力编程 Agent', '编码 40 + Tool Call 30', 'Qwen3-Coder-Plus', '日常使用 Cline / OpenCode / Codex 改码重构'],
            ['长文与本体抽取', '长上下文 40 + Tool Call 25', 'Gemini 3.8 Flash', '整仓审计、300 页 PDF 精读、OWL 知识图谱'],
            ['极速路由与摘要', '速度 40 + 额度 20 + 工具 20', 'Llama-4-Scout (Groq)', '多 Agent 意图分流、万行日志瞬时压缩'],
            ['国内免梯直连', '仅限国内直连 + 综合均衡', 'DeepSeek-V4.1-Flash', '零海外卡、零代理环境下的全能主力后端'],
            ['7×24 批处理托底', '免费额度 40 + 速度 25', 'GLM-4.7-Flash', '定时清洗脚本、高频中文摘要与容灾兜底'],
          ],
        },
        bullets: [
          '透明公式、绝不黑箱：每一款模型的综合分都严格由 5 项实测分与当前权重加权求得，改变任意一项权重滑块，排名变化立刻可见、完全可复现。',
          '拒绝营销水分：我们把「免费额度充裕度」单独拉成一个一等维度，因为对个人开发者而言，一款只能调 5 次就限流的天才模型，工程价值远不如一款每天稳稳能跑几千次的实用主力。',
        ],
      },
      {
        heading: '4 道闭卷工程真题是如何防止模型「背题刷分」的？',
        paragraphs: [
          '为了让测试结果真正映射一线研发体感，我们没有照搬任何公开竞赛题，而是从真实全栈项目与中文知识图谱工程中脱敏提炼了 4 道闭卷综合真题，并引入了严格的自动化机器验收门槛：',
        ],
        bullets: [
          '真题 01（TypeScript AST 跨文件重构）：给定 4 个存在隐式类型冲突与边界单测的真实模块，要求只输出最小增量补丁，必须由 `tsc --noEmit` 与 `node:test` 全绿才算通过。',
          '真题 02（中文 OWL/RDF 三元组抽取）：输入一段包含同义别名、继承层级与时间生效区间的中文业务制度，校验输出 Turtle 语法零错误、命名空间完整且无虚构实体。',
          '真题 03（连续 4 步 MCP Tool Call 规划）：模拟真实文件检索、参数校验报错与重试修正全流程，强制要求每步参数严格命中 JSON Schema 且能在报错后自主纠偏。',
          '真题 04（128K 规则冲突大海捞针）：在十余万字真实技术与合规长文档中埋入 3 处措辞迥异的隐性冲突条款，考察模型是否能精准定位原文位置而不是糊弄概括。',
        ],
        callout: '你可以在 FreeLLM「模型与评测」页面直接打开双模型同题对比台（Arena），任意挑选两款免费主力模型，逐题查看它们的得分、通过状态和逐字观察笔记。',
      },
      {
        heading: '如何把这套评测方法论迁移到你自己的团队或项目？',
        paragraphs: [
          '不需要动辄搭建复杂的分布式评测平台，哪怕只有你一个人，也可以用「3–5 道私有高频真题 + 机器可校验标准（能否编译、JSON 是否合法、关键事实是否命中） + 延迟与配额记录」这三板斧，在半小时内淘汰掉 80% 华而不实的营销模型。记住：唯一对你负责的榜单，永远是跑在你自己真实业务数据上的那张表。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-personal-eval-ledger',
    code: 'DOC-08',
    category: 'methodology',
    categoryLabel: '评测方法论',
    subMenu: 'benchmark-lab',
    title: '个人开发者如何建立自己的模型实测账本：首字延迟、通过率与渠道巡检指南',
    summary:
      '别人的评测只能缩小候选范围，最终拍板要靠你自己的业务 Prompt。手把手教你用 FreeLLM 本地评测账本记录真实延迟、打分与观察结论，并高效筛选 32+ 核验免费渠道。',
    date: '2026-12-16',
    readMinutes: 7,
    tags: ['评测账本', 'Prompt测试', 'TTFT', '模型选型'],
    cmd: 'curl -w "TTFT_approx: %{time_starttransfer}s | Total: %{time_total}s\\n" -o /dev/null -s https://api.siliconflow.cn/v1/models',
    points: [
      '只需挑出自己日常最高频的 3–5 个真实 Prompt（如 SQL 转 Schema、周报提炼、单测补全），就能组成最精准的私有评测集。',
      '每次切换新免费模型时，重点记录 4 个核心字段：实测任务名、首字延迟（ms）、1–10 分质量评分、是否一次通过（Pass/Fail）以及简短踩坑备注。',
      '利用 FreeLLM 模型页内置的「记录我的模型实测笔记」与双模型 Arena，所有个人评测记录保存在本地浏览器，免登录、零隐私泄露。',
      '搭配「最新核验免费额度目录」按 API / 国内免梯 / 开源权重 / AI 编程 IDE 四类快速筛选，几分钟内即可锁定最匹配当前任务的免费工具。',
    ],
    sections: [
      {
        heading: '为什么每个重度 AI 开发者都需要一本「私有实测账本」？',
        paragraphs: [
          '大模型迭代速度早已按周计算：上个月还在用得顺手的免费节点，这个月可能因为流量暴涨悄悄收紧了并发或降低了晚高峰速度；同时每隔两三周又有新一代 Flash 或 Coder 权重冒出来。如果选型全靠大脑零碎印象，人脑天然会产生“近因偏差”——只记得某款模型昨天惊艳过你一次，却忘了它上周在你的真实项目里连续三次写错 SQL 语法。',
          '建立一本轻量级的「个人模型实测账本」，本质上是把感性的“我觉得这个好用”变成可对比、可回溯的工程数据。不需要写一行复杂评测框架，只要花 5 分钟把你在高频业务 Prompt 上的首字延迟、一次通过率和具体踩坑点记下来，两周后你对哪款模型适合写后端、哪款适合做中文摘要、哪款晚高峰最稳就会比任何测评博主都清楚。',
        ],
      },
      {
        heading: '四步搭建轻量化个人验收流程（10 分钟即可上手）',
        paragraphs: [
          '我们结合 FreeLLM「模型与评测」页面的四大核心模块，把个人模型选型沉淀成一套极简四步闭环，每次遇到新模型发布直接照表走一遍即可：',
        ],
        table: {
          headers: ['执行步骤', '核心动作', '重点观测指标', '输出产物'],
          rows: [
            ['第 1 步 · 缩小候选', '在五维评测室切对应场景预设', '加权总分与国内直连属性', '锁定前 2–3 款候选免费模型'],
            ['第 2 步 · 排雷避坑', '在双模型 Arena 逐题对比短板', 'Pass/Fail 与失败原因备注', '提前避开不适合当前任务的模型'],
            ['第 3 步 · 跑私有真题', '用自己 3 条真实 Prompt 实测', '首字延迟 ms / 评分 / 一次通过', '写入本地实测账本永久留档'],
            ['第 4 步 · 巡检热备', '在核验目录挑好兜底免费渠道', '晚高峰延迟与 429 降级切换', '定型个人“主力 + 托底”双路由'],
          ],
        },
        bullets: [
          '挑哪 3 条私有真题最有效？建议严格覆盖你的三类高频场景：① 1 道代表性代码/SQL 任务；② 1 道长文档或表格信息抽取任务；③ 1 道严格 JSON / Markdown 排版输出任务。',
          '本地隐私零担忧：在 FreeLLM 模型页右侧的「记录我的模型实测笔记」里填入任务名、首字延迟、1–10 分评价与观察备注，所有记录全部仅存在你的本地浏览器存储中，无需注册账号也不上传任何私有业务数据。',
        ],
      },
      {
        heading: '1 秒实测 API 首包延迟与渠道健康巡检脚本',
        paragraphs: [
          '很多同学分不清“模型推理慢”还是“自己本地到服务商的网络链路卡”。在把耗时记进账本之前，先用下面这条原生 `curl` 命令 1 秒测出建连时间（`time_connect`）与首包响应时间（`time_starttransfer`），立刻就能把网络问题和模型本身的性能问题拆得一清二楚：',
        ],
        code: '# 1 秒排查国内主流免费 API 端点建连与首包耗时（区分网络抖动与模型推理慢）\nfor url in \\\n  "https://api.siliconflow.cn/v1/models" \\\n  "https://dashscope.aliyuncs.com/compatible-mode/v1/models" \\\n  "https://open.bigmodel.cn/api/paas/v4/models"; do\n  echo ">>> Testing $url"\n  curl -w "  connect: %{time_connect}s | starttransfer: %{time_starttransfer}s | total: %{time_total}s\\n" \\\n    -o /dev/null -s --max-time 8 "$url"\ndone',
        callout: '如果 `time_connect` 本身就超过 1.5 秒，说明瓶颈在网络出口而非模型推理，优先排查本地 DNS 或切换更稳定的直连/网关线路，不要误判模型能力。',
      },
      {
        heading: '每月 5 分钟渠道巡检习惯，让个人 AI 工具箱永不过期',
        paragraphs: [
          '每月初花 5 分钟打开 FreeLLM 的「最新核验免费额度目录」，按「免费 API 额度 / 国内免梯直连 / 开源权重模型 / AI 编程与免费 IDE」四个分类扫一眼最新有效渠道，结合你账本里近 30 天的延迟与通过率曲线，淘汰掉开始频繁限速的老端点、补进新晋高性价比免费节点。长期坚持下来，你花在工具折腾上的时间会越来越少，而用 AI 产出真实项目的效率会指数级放大。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-gemini4-vs-38',
    code: 'DOC-09',
    category: 'comparison',
    categoryLabel: '横向对比',
    subMenu: 'free-api',
    title: 'Gemini 4 Hydrogen / Neon vs Gemini 3.8 Flash 实战横评：免费层与旗舰档怎么分层路由？',
    summary:
      '全面拆解 2026-12 Google Gemini 全系主力模型定位：Gemini 4 Hydrogen/Neon 深推理旗舰与 Gemini 3.8 Flash / 3.5 Flash-Lite 免费极速层在架构设计、多模态与成本间的黄金分流法则。',
    date: '2026-12-16',
    readMinutes: 9,
    tags: ['Gemini4', 'Gemini38Flash', '模型横评', 'AIStudio'],
    cmd: 'gemini-api generate "对比以下两套微服务事件总线方案的最终一致性边界" -m gemini-4-neon --dry-run',
    points: [
      'Gemini 4 Hydrogen 与 Neon 主打多步深推理、复杂跨模块系统设计与原生多模态长链路规划，适合作为高难任务的「顶层架构师」。',
      'Gemini 3.8 Flash 凭借 AI Studio 免费层（限流以控制台为准）、245ms 首字延迟与 1M 百万上下文，依旧是日常整仓审计、PDF 精读与高频批处理的绝对性价比之王。',
      'Gemini 3.5 Flash-Lite 专注超低成本结构化提取与海量日志归类，搭配 Context Caching 可把重复系统上下文开销压缩至极低水平。',
      '最佳工程分层：80% 日常读写、长文检索与单测补全跑 Gemini 3.8 Flash 免费层；仅在 20% 关键架构拍板、疑难死锁排查与深层方案评审时升级至 Gemini 4。',
    ],
    sections: [
      {
        heading: 'Gemini 4 已经来了，为什么不该把所有请求都切到旗舰模型？',
        paragraphs: [
          '随着 Google 在 2026 年相继推出 Gemini 4 系列旗舰（Hydrogen / Neon）以及高度优化的 Gemini 3.8 Flash、Gemini 3.7 Flash 和 Gemini 3.5 Flash-Lite，许多开发者在配置 Google AI Studio 和本地 Agent 网关时反而犯了选择困难症：到底是无脑全量切到最新最强的 Gemini 4，还是继续死守免费的 Gemini 3.8 Flash？',
          '我们在真实全栈研发、长文档合规审阅和多 Agent 自动化流水线中连续跑了两周对照实验，结论非常清晰：在 2026-12 的生产工程里，最强单模型思维早就过时了。Gemini 4 的强项在于“深思考链条下的复杂权衡与极低逻辑漏洞率”，但它的单次思考耗时和配额消耗显著高于 Flash 系列；而对于 80% 只需要读完十万行日志、抽取结构化 JSON 或执行常规模块重构的任务来说，Gemini 3.8 Flash 不仅免费层更慷慨，而且 138 tokens/s 的吞吐体感快出不止一个身位。',
          '真正高段的个人开发者和工程团队，从来不是在“旗舰”和“免费 Flash”之间二选一，而是用清晰的分层路由表让每一代 Gemini 模型只干自己最值钱的那段活。',
        ],
        callout: '核心原则：把 Gemini 4 当成“按次请教的首席架构师”，把 Gemini 3.8 Flash 当成“7×24 全勤的百万上下文主力工程师”。',
      },
      {
        heading: 'Gemini 4 vs Gemini 3.8 Flash vs 3.5 Flash-Lite 全维度实测对比',
        paragraphs: [
          '下面这张对照表综合了 Google AI Studio 免费层与开发者档的实测响应、上下文容量、推理深度与典型落地场景，方便你在配置 `GEMINI.md` 或路由器时一键拍板：',
        ],
        table: {
          headers: ['对比维度', 'Gemini 4 (Hydrogen / Neon)', 'Gemini 3.8 Flash', 'Gemini 3.5 Flash-Lite'],
          rows: [
            ['核心定位', '复杂系统设计、深推理旗舰', '百万上下文全能免费主力', '极速批处理、轻量结构化提取'],
            ['上下文与多模态', '超长原生多模态 + 深思考链', '1M 原生文本/图像/PDF/代码', '高吞吐轻量多模态与文本流'],
            ['免费层与成本策略', '限额更紧，适合关键节点精准调用', 'AI Studio 免费层（实时限流为准）+ 缓存', '单位 Token 成本最低，适合海量任务'],
            ['最佳落地场景', '架构拍板、疑难并发 Bug 根因定位', '整仓依赖审计、长 PDF 冲突检索', '日志清洗、标签分类、翻译与摘要'],
            ['典型避坑点', '简单任务开深思考会白白拖慢响应', '并发过高易撞免费层限流，需批处理合并', '复杂跨文件重构精度不及 3.8 / 4'],
          ],
        },
        bullets: [
          '何时必须升级 Gemini 4：涉及分布式事务一致性、复杂状态机死锁、跨 10+ 业务模块的架构演进方案、以及需要极低逻辑幻觉率的终审把关。',
          '何时坚决留在 Gemini 3.8 Flash：常规前后端页面迭代、整本 300 页白皮书/规范核对、代码库全局检索和结构化知识图谱三元组抽取。',
          '何时下沉到 Flash-Lite 或国产免费节点：高频 Commit Message 生成、批量网页正文清洗、多语言字段翻译和定时监控告警归类。',
        ],
      },
      {
        heading: '一套代码搞定 Gemini 分层自动路由与 Context Caching 提速',
        paragraphs: [
          '借助 Google 官方新推出的 `gemini-api` CLI 和统一 GenAI 接口，你可以用极简的路由配置按任务复杂度自动分流模型，并在多轮整仓分析中显式复用 Context Cache，既避免浪费 Gemini 4 珍贵配额，又让 Gemini 3.8 Flash 的免费层发挥出接近商业级的吞吐效率：',
        ],
        code: '# 1. 复杂架构评审与疑难根因排查 -> 精准调用 Gemini 4 旗舰\ngemini-api generate "审查这份支付状态机设计，列出所有并发重入与幂等性漏洞" \\\n  -m gemini-4-neon --dry-run\n\n# 2. 日常整仓扫描、PDF 长文冲突体检 -> 走 Gemini 3.8 Flash 免费层批处理\ngemini-api analyze -i ./docs/architecture-spec.pdf \\\n  -m gemini-3.8-flash \\\n  "提取全部接口鉴权规则，并标出前后章节相互矛盾的 3 处条款"',
        callout: '在自动化脚本和 CI 流水线中，先加 `--dry-run` 验证请求参数与模型路由，再放开真实调用，能彻底避免写错模型名或循环脚本意外打爆免费 RPM 额度。',
      },
      {
        heading: '个人开发者零成本双保险落地清单',
        paragraphs: [
          '如果你想把这套分层架构立刻落地到自己的日常工作流里，只需记住三条落地动作：第一，把项目全局规范写进根目录 `GEMINI.md`，减少每轮重复背景说明；第二，将批量文档与日志处理合并为单次结构化 JSON 请求，绕开免费层 RPM 碎请求限流陷阱；第三，在本地聚合网关里把国产免梯的 DeepSeek-V4.1-Flash 与智谱 GLM-4.7-Flash 配成 429 自动容灾备胎，让 Gemini 旗舰和免费层各展所长、永不断档。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-orca-gemini-hybrid',
    code: 'DOC-10',
    category: 'methodology',
    categoryLabel: '评测方法论',
    subMenu: 'benchmark-lab',
    title: 'Orca + Gemini 百万上下文协同实战：超大仓库「全局审计 → 并行拆单 → 自动合入」流水线',
    summary:
      '把当下最火的开源多代理舰队 Orca 与 Gemini 1M 超长上下文强强联手：拆解如何用 Gemini 先吃透整仓全局视图，再交由 Orca 调度多路并行 Coding Agent 在独立 Worktree 中零冲突交付。',
    date: '2026-12-16',
    readMinutes: 10,
    tags: ['Orca', 'Gemini', '多Agent协作', '工程流水线'],
    cmd: 'git worktree add ../wt-audit -b feat/gemini-audit && cd ../wt-audit && npx -y @google/gemini-cli',
    points: [
      '解决单一终端 Agent 两大死穴：单代理上下文容易撑爆（靠 Gemini 1M 全局吃透），串行改十个模块耗时太久（靠 Orca 舰队并行拆单）。',
      '四阶段黄金流水线：Gemini 全局架构扫描产出依赖 DAG → Orca 自动拉起独立 Git Worktree 沙箱 → 多路免费模型并发改码自测 → Gemini 4 / 3.8 终审 Diff 后合入。',
      '异构路由实测降本 75%+：全局规划和终审用 Gemini，中间子模块编码与单测补全并发派发给 Qwen3-Coder-Plus 与 DeepSeek-V4.1-Flash。',
      '支持飞书 / Telegram 远程移动审批节点，下班路上手机确认关键 Diff 即可安全合并，无需把私有代码上传到任何第三方云端 IDE。',
    ],
    sections: [
      {
        heading: '为什么「Orca + Gemini」成了 2026 下半年最火的个人研发王炸组合？',
        paragraphs: [
          '2026 年下半年开发者社区讨论热度最高的两大关键词，一边是拥有百万级原生多模态上下文与官方 CLI / Managed Agents 加持的 **Gemini 生态**，另一边则是以 MIT 开源免费、支持单屏并行编排多路编码代理舰队（Claude Code / Codex / Gemini CLI）而爆火的 **Orca**。',
          '很多人把它们当成两个互相竞争的独立工具来看，其实把它们组合在一起才是真正改变研发效率的降维打击。单独用一个终端 Agent 重构大型项目时，你会同时撞上两堵墙：第一堵墙是“视野太窄”，代理改了后端接口却忘了同步更新 6 个前端消费组件；第二堵墙是“串行太慢”，明明 4 个独立模块毫无耦合，却只能干等一个代理花 20 分钟挨个改完。',
          '当你把 **Gemini 的百万上下文全局审计能力** 放在流水线第 1 步，再把 **Orca 的多 Worktree 并行调度舰队** 放在第 2 步，整个研发节奏会瞬间从“单人串行敲砖”升级为“总架构师出蓝图 + 3 支专业施工队并行交付 + 自动化单测验收入库”。',
        ],
      },
      {
        heading: '四阶段零冲突协同架构与异构模型分工矩阵',
        paragraphs: [
          '为了既拿满吞吐效率又把 API 账单压到趋近于零，我们在 FreeLLM 真实全栈项目里反复打磨出了下面这套四阶段分工表，每个节点都精确匹配最适合的免费或高性价比模型：',
        ],
        table: {
          headers: ['流水线阶段', '执行载体', '推荐调度模型', '输入 / 输出契约', '安全门禁'],
          rows: [
            ['01. 全局整仓审计', 'Gemini CLI / API', 'Gemini 3.8 Flash (1M)', '整仓核心源码 → 结构化任务 DAG JSON', '纯只读，严禁修改任何文件'],
            ['02. 独立沙箱派发', 'Orca Fleet / Worktree', 'Orca 本地编排器', '按模块切分 3–4 个独立 Git Worktree', '每个子代理物理隔离分支目录'],
            ['03. 并行改码自测', 'Orca 多路 Worker', 'Qwen3-Coder / DeepSeek', '单模块需求 → 最小 Diff + 单测全绿', '必须跑通 tsc & node:test'],
            ['04. 跨模块终审合入', 'Orca Review Gate', 'Gemini 4 Neon / 3.8', '汇总多分支 Diff → 冲突检查与验收报告', '飞书 / 本地人工一键批准合并'],
          ],
        },
        bullets: [
          '彻底终结“并行改码互相覆盖”：Orca 为每个并行 Agent 自动创建独立的 Git Worktree 工作目录，Agent A 改 `src/views/`、Agent B 改 `src/utils/`、Agent C 补测试互不干扰。',
          '断点续跑不烧冤枉额度：每个阶段产出的任务清单、Diff 与测试日志都自动落盘为本地检查点，哪怕某个免费节点偶发 429 限流，重跑时只会重试失败的单个分支。',
        ],
      },
      {
        heading: '可直接复用的 Orca + Gemini 协同编排模板（YAML）',
        paragraphs: [
          '把下面这份轻量级编排配置放进项目根目录，配合 `GEMINI.md` 规范文件与各平台免费 API Key，几分钟就能跑通你的第一条多代理自动化流水线：',
        ],
        code: 'name: orca-gemini-repo-refactor\nconcurrency: 3\nisolation: git-worktree\n\nstages:\n  - id: global_audit\n    agent: gemini-cli\n    model: gemini-3.8-flash\n    mode: read-only\n    prompt: "通读 @src 架构，输出无文件冲突的 3 个并行重构子任务 JSON 列表"\n\n  - id: parallel_implement\n    depends_on: [global_audit]\n    fan_out_from: global_audit.tasks\n    agent_pool:\n      - qwen3-coder-plus\n      - deepseek-v4.1-flash\n    verify_cmd: "npm run lint && npx tsx --test src/utils/*.test.ts"\n\n  - id: final_review\n    depends_on: [parallel_implement]\n    agent: gemini-cli\n    model: gemini-4-neon\n    approval: local-or-feishu',
        callout: '并发度（`concurrency`）建议个人机器控制在 2–3 路：既能把整体交付时间缩短一半以上，又不会同时触发免费 API 的每分钟并发上限或拖慢本地构建编译速度。',
      },
      {
        heading: '从今天开始的 3 步最小化上手路径',
        paragraphs: [
          '不要一上来就试图让 5 个并行 Agent 重写整个老旧核心系统。最稳妥的上手节奏是：第一周先只用 Gemini CLI 跑通「只读整仓体检 + 输出重构清单」；第二周安装 Orca 开启双窗口并行（1 路写功能、1 路同步写单元测试）；第三周再接入飞书/Telegram 通知审批与自动容灾免费 API 路由。三周之后，你一个人就能稳稳管住一支高效、可控、几乎零边际成本的专属 AI 工程舰队。',
        ],
      },
    ],
  },
  {
    id: 'model-doc-gemini4-carbon-hydrogen-20261217',
    code: 'DOC-11',
    category: 'deep-dive',
    categoryLabel: '前沿动态解读',
    subMenu: 'free-api',
    title: '2026-12-17 模型观察：Gemini 4 Carbon/Hydrogen、Antigravity 蜂群省 24% 与 Titanium 安全专版怎么用？',
    summary:
      '系统梳理 2026 年 12 月中旬最新曝光与落地的 Google 模型及编排更新：Gemini 4 Carbon（高难规划）、Gemini 4 Hydrogen（四档思考执行）配合 Antigravity /swarm 蜂群实测省 24% 额度，以及防御型 Gemini Titanium 与 Gemini 3.8 长期免费层（官方未承诺永久）的正确分层路径。',
    date: '2026-12-17',
    readMinutes: 9,
    tags: ['Gemini4Carbon', 'Gemini4Hydrogen', 'Antigravity', 'GeminiTitanium'],
    cmd: 'gemini-api generate "对比 Carbon 规划层与 Hydrogen low/high 思考预算的成本收益边界" -m gemini-4-hydrogen --dry-run',
    points: [
      '明确层级分工：Gemini 4 Carbon 面向高难度规划与架构拍板（Preview / 限额档），Gemini 4 Hydrogen 提供 low/medium/high/xhigh 四档思考深度用于高频执行（非“全系永久无限白嫖”）。',
      'Antigravity 企业蜂群模式（`/swarm`）实测通过「Carbon 拆解全局 DAG + 多路 Hydrogen 并行干活」，在复杂重构任务中比单模型硬推节省约 24% 额度消耗。',
      '面向系统与安全研究的 Gemini Titanium 专版已在 48 小时内验证自动化零日缺陷定位能力，侧重内建安全审计与补丁验证，普通研发无需为高风险探测接口付费。',
      '个人开发者零成本最佳实践：日常 80% 整仓阅读与脚本生成依然锚定 Google AI Studio 长期免费层 Gemini 3.8 Flash（限流以控制台为准 · 1M 窗口）+ 国内免梯 DeepSeek-V4.1-Flash / GLM-4.7-Flash 兜底。',
    ],
    sections: [
      {
        heading: '12 月 17 日模型版图剧变：别被“全免费神话”带偏，先看清真实定位',
        paragraphs: [
          '截至 2026 年 12 月 17 日，围绕 Google AI Studio、Antigravity 编排平台和新一代 Gemini 4 家族的讨论几乎刷爆了各大开发者社群：一边是以高难系统推理著称的 **Gemini 4 Carbon** 与支持四档思考调节（`low / medium / high / xhigh`）的 **Gemini 4 Hydrogen**，另一边则是专门在安全领域内建漏洞挖掘护栏的 **Gemini Titanium**，再加上刚刚跑通商业化验证的 **Antigravity 蜂群协同（`/swarm`）**。',
          '但在很多自媒体的情绪化转发里，最容易把个人开发者带进沟里的误区就是“好像所有最顶配的 Gemini 4 Carbon / Titanium 都能当免费白菜随便无限调”。事实恰好相反：FreeLLM 在 2026-12-17 的最新核验里必须把边界划清楚——只有像 **Gemini 3.8 Flash**（限流以控制台为准 · 1M 上下文）以及硅基流动/智谱 BigModel 这类明确写入公开定价表免费层的节点才是真正长期零成本的主力；而 Gemini 4 Carbon 与 Titanium 目前仍属于严格限额、Preview 或面向企业/安全研究专项开放的高阶能力。',
          '只有把「前沿旗舰的真实优势」与「个人零成本可白嫖边界」拆开看清，你才能真正从这波更新里拿到省钱、提效的红利。',
        ],
        callout: 'FreeLLM 核验原则：不把 Preview 高阶限额或专项研究版本包装成“永久不限次免费模型”；先用 Gemini 3.8 Flash 免费层打底，再精准把 Carbon / Hydrogen 放到刀刃上。',
      },
      {
        heading: 'Antigravity 蜂群是怎么靠 Carbon + Hydrogen 省下 24% 额度的？',
        paragraphs: [
          '过去单模型跑长链路编码任务之所以极其烧钱、烧额度，核心在于它把“顶层架构判断”和“底层批量改十个组件、补八份单测”混在了同一个重型推理思考链里——哪怕只是写一段常规表单校验，它也在后台把最高思考预算拉满。',
          'Antigravity 最新落地的 **`/swarm` 蜂群架构** 给出了更聪明的异构拆解法：由 **Gemini 4 Carbon** 只在最开始跑 1 轮全局深度思考，切出一份零冲突的任务依赖图（DAG）并锁死每个接口的输入输出契约；随后的并行实施阶段，直接把拆好的纯子任务派发给多个运行在 `low` 或 `medium` 思考预算下的 **Gemini 4 Hydrogen**（或免费层的 Gemini 3.8 Flash / Qwen3-Coder）并发施工，实测总额度消耗不升反降、省下了大约 24%。',
        ],
        table: {
          headers: ['模型 / 模块代号', '2026-12-17 最新定位与可用层级', '核心参数 / 思考档位', '推荐个人/团队工程用法'],
          rows: [
            ['Gemini 4 Carbon', 'Preview / 限额高阶规划模型', '深度架构推导与跨仓决策', '仅用于任务拆解首轮、复杂状态机与死锁拍板'],
            ['Gemini 4 Hydrogen', '开发者核心执行模型（非无限免费）', 'low / medium / high / xhigh 四档思考', '按子任务复杂度调思考预算，拒绝一刀切高消耗'],
            ['Gemini Titanium', '防御型安全审计专版', '48 小时内验证自动化漏洞排查', '聚焦代码安全审计、依赖风险与护栏内建验证'],
            ['Gemini 3.8 Flash', 'AI Studio 官方长期免费层（非永久承诺）', '限流以控制台为准 · 1M 上下文 · 138 tok/s', '日常 80% 整仓阅读、PDF 解析与批处理绝对主力'],
          ],
        },
        bullets: [
          '把 `low / medium / high / xhigh` 用在对的地方：写普通单元测试、重命名类型或生成日志总结用 `low`（快且省）；改复杂异步队列、多表事务与核心路由才拉到 `high` 或交给 Carbon。',
          '记住安全审计专版的启示：不要幻想用“高智商通用对话模型”兼职上线守门员，无论是 Cloudflare Security Audit Skill 还是 Titanium 思路，安全检查必须作为提交前独立确定性环节嵌入流水线。',
        ],
      },
      {
        heading: '个人开发者 2026-12-17 最优零元复刻方案（无需昂贵订阅）',
        paragraphs: [
          '哪怕你手头还没有企业级 Carbon / Antigravity 全量商业席位，也完全可以用开源的 **Orca 多代理舰队 + Gemini CLI / AI Studio 长期免费层 + 国产免梯模型** 1:1 复刻这套省 24% 甚至省 75% 成本的分层思想：',
        ],
        code: '# 1. 第 1 层【架构规划官】：用 Gemini 3.8 Flash 免费层一次吃进整仓 @src\ngemini-api generate "输出 3 路无文件冲突的并行改造 DAG，附每个模块输入输出契约" \\\n  -m gemini-3.8-flash\n\n# 2. 第 2 层【并行施工队】：Orca Worktree 并发派单给国产免梯免费主力\n#    - 窗口 A: Qwen3-Coder-Plus（阿里云百炼免费层 · 核心 TypeScript Diff）\n#    - 窗口 B: DeepSeek-V4.1-Flash（硅基流动长期 ¥0 池 · API 与单测补全）\n\n# 3. 第 3 层【提交前安全护栏】：跑通安全体检 + 编译 lint 双重验收\nnpx skills add cloudflare/security-audit-skill && npm run lint',
        callout: '如果你想同时把这套“强模型出蓝图 + 轻量/免费模型并行交付”的模式可视化落地到桌面端，可以直接切到 FreeLLM「Agent 系列」查看 Orca 5 篇完整实战手册。',
      },
      {
        heading: '年底升级节奏建议：稳住底座，只接真省事的能力',
        paragraphs: [
          '2026 年底几乎每周都会冒出让人眼花缭乱的新模型代号和研究新闻，但对于真正在写项目、做产品的个人工程师来说，最稳的心态永远是「底座不动、局部尝鲜」：底座牢牢抓紧 Gemini 3.8 Flash 免费层与国内直连的 DeepSeek / Qwen3 / GLM-4.7 容灾网关；遇到需要深思或蜂群编排的硬骨头时，再按分层思路把 Gemini 4 Hydrogen/Carbon 或 Orca 并行舰队切进去，用最低边际成本稳稳拿满这一轮生产力红利。',
        ],
      },
    ],
  },
];

export function modelEvalDocToBrief(doc: ModelEvalDocument): BriefItem {
  return {
    id: doc.id,
    code: doc.code,
    cat: `模型评测文档 · ${doc.categoryLabel}`,
    meta: `${doc.date} · 约 ${doc.readMinutes} 分钟阅读`,
    title: doc.title,
    summary: doc.summary,
    cmd: doc.cmd,
    points: doc.points,
  };
}
