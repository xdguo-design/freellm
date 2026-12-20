import type { BriefItem, PageId } from './portalData';
import type { WeChatLinkEntry } from '../lib/firebase';
import type { WeChatArticleSection } from '../utils/wechatFormatter';
import { AGENT_SERIES_EXTRA } from './agentSeriesExtra';

export type ContentOriginType = 'wechat' | 'original' | 'curated';

export interface SeriesArticle {
  id: string;
  seriesId: string;
  chapter: string;
  originType: ContentOriginType;
  originLabel: string;
  title: string;
  summary: string;
  date: string;
  readMinutes: number;
  tags: string[];
  cmd?: string;
  externalUrl?: string;
  points: string[];
  checklist: string[];
  sections?: WeChatArticleSection[];
}

export interface AgentSeries {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  articles: SeriesArticle[];
}

const BASE_AGENT_SERIES: AgentSeries[] = [
  {
    id: 'gemini-series',
    name: 'Gemini 4 / 3.8 与 Gemini CLI 全栈实战系列',
    shortName: 'Gemini 系列',
    tagline: '防短信风控 · Gemini 4 选型 · 官方 API CLI · Live 音视频 · 托管代理',
    description:
      '围绕当下热度最高的 Google Gemini 生态，从账号防短信风控、1M 百万上下文整仓重构，到最新 Gemini 4 Hydrogen/Neon、官方 gemini-api CLI、Gemini Live 1 与 Deep Research 托管代理，一站讲透。',
    articles: [
      {
        id: 'gemini-no-sms',
        seriesId: 'gemini-series',
        chapter: '第 01 篇 · 账号与风控避坑',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展（待绑公众号）',
        title: 'Gemini 账号注册与 API 开通全攻略：如何避免触发海外电话短信验证',
        summary:
          '拆解 Google 账号触发短信验证的 5 大核心诱因（机房 IP 污染、浏览器指纹突变、频繁切区等），给出稳定开通 AI Studio 免费 Key 的低风控路径。',
        date: '2026-12-16',
        readMinutes: 9,
        tags: ['Gemini', '防短信风控', 'AI Studio', 'API Key'],
        cmd: 'curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent" -H "x-goog-api-key: $GEMINI_API_KEY" -H "Content-Type: application/json" -d \'{"contents":[{"parts":[{"text":"ping"}]}]}\'',
        points: [
          '优先复用已有 6 个月以上自然使用记录的个人 Google 账号，切忌在共享机场节点上新注册后立即高频访问 AI Studio。',
          '保持浏览器语言、时区与出口地区一致（推荐美西/日本固定低噪住宅或独享静态 VPS 出口），避免 10 分钟内跨国家切换登录。',
          '先通过手机端正规应用环境或绑定备用邮箱 + Passkey（通行密钥）提升账号信任分，再在桌面端开启 Google AI Studio API Key。',
          '日常开发通过自建 Docker 聚合网关复用同一固定出口 IP 调用 Gemini API，从根源避免 IDE 与终端直连触发异地风控复核。',
        ],
        checklist: [
          '检查出口 IP 欺诈分与 ASN 类型，避开高复用公共代理节点',
          '为账号启用备用恢复邮箱与 Passkey，降低短信二次校验概率',
          '使用独立 API Key 隔离个人测试与生产工具，避免异常并发封禁',
        ],
      },
      {
        id: 'gemini-cli-1m',
        seriesId: 'gemini-series',
        chapter: '第 02 篇 · 全仓库实战',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: 'Gemini CLI 百万上下文工程实战：用 GEMINI.md 规范整仓审计与重构',
        summary:
          '告别切片 RAG 丢失跨文件依赖！教你编写结构化 GEMINI.md 规则，并利用 @目录 语法让 Gemini CLI 一次性吞吐整仓架构。',
        date: '2026-12-15',
        readMinutes: 8,
        tags: ['Gemini CLI', '1M Context', 'GEMINI.md'],
        cmd: 'npx https://github.com/google-gemini/gemini-cli',
        points: [
          '在项目根目录维护 GEMINI.md，明确技术栈版本、目录禁止改写边界与每次修改后的验证命令。',
          '使用 @src/views 与 @src/utils 精准喂入核心目录，剔除 dist 与 lockfile 避免噪声稀释注意力。',
          '要求模型先输出「影响面清单 + 最小变更计划」，人工确认后再执行写入，一次通过率可提升 60%。',
        ],
        checklist: [
          '配置 .geminiignore 屏蔽构建产物与大体积静态资源',
          '大任务拆分为只读审计阶段与受控写码阶段',
        ],
      },
      {
        id: 'gemini-quota-pool',
        seriesId: 'gemini-series',
        chapter: '第 03 篇 · 限流与降级',
        originType: 'curated',
        originLabel: '精选实践整理',
        title: '突破 15 RPM 免费层瓶颈：Gemini 多路由降级与本地缓存策略',
        summary:
          '免费层高并发容易遇到 429 限流，通过本地聚合网关配置指数退避 + DeepSeek/GLM 免费节点自动兜底，实现全天候零中断开发。',
        date: '2026-12-14',
        readMinutes: 7,
        tags: ['429 限流', '故障切换', '免费层'],
        cmd: 'docker run -d --name new-api --restart unless-stopped -p 3000:3000 -e TZ=Asia/Shanghai -v new-api-data:/data calciumion/new-api:latest',
        points: [
          '将高频轻量任务（提交信息生成、代码注释）自动路由至 GLM-4.7-Flash 或 Groq Llama-4-Scout，把 Gemini 额度留给长上下文任务。',
          '开启 Context Caching 复用大型仓库系统提示词，既减少重复传输又降低触发每分钟 Token 上限的风险。',
          '在网关层配置 429 自动降级链路：Gemini 3.8 Flash → Qwen3-Coder-Plus → DeepSeek-V4.1-Flash。',
        ],
        checklist: [
          '为网关设置单次重试退避间隔（1s / 3s / 7s）',
          '开启本地 SQLite 请求计数，随时掌握各免费节点剩余额度',
        ],
      },
      {
        id: 'gemini-mcp-research',
        seriesId: 'gemini-series',
        chapter: '第 04 篇 · 自动化扩展',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: 'Gemini CLI 挂载 MCP Server：构建零成本每日技术雷达与知识入库流',
        summary:
          '将只读 GitHub/文档 MCP 挂载到 Gemini CLI，自动抓取变更日志、提取结构化结论并输出可直接发布的公众号草稿。',
        date: '2026-12-13',
        readMinutes: 8,
        tags: ['MCP', '自动化调研', '公众号草稿'],
        cmd: 'gemini --mcp-config ./mcp.json',
        points: [
          '只暴露最小权限只读 MCP 工具（抓取、摘要、本地 Markdown 写入），杜绝无意修改远程仓库。',
          '结合 SHACL / JSON Schema 模板约束输出字段，保证每次生成的对比数据格式统一。',
        ],
        checklist: [
          '验证 MCP 配置中的环境变量不写入 Git 历史',
          '为输出文档附带来源链接与核验日期',
        ],
      },
      {
        id: 'gemini-4-neon-hydrogen-guide',
        seriesId: 'gemini-series',
        chapter: '第 05 篇 · 旗舰代际选型',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 最新实测',
        title: 'Gemini 4 Hydrogen / Neon 深度实操指南：思考深度调节、多模态推理与免费层协同',
        summary:
          '全面拆解 2026-12 最火的 Gemini 4 Hydrogen 与 Neon 旗舰定位：如何在 AI Studio 精准调节思考预算、用好原生多模态推理，并与 Gemini 3.8 Flash 组成零浪费双层工作流。',
        date: '2026-12-16',
        readMinutes: 9,
        tags: ['Gemini 4', 'Hydrogen', 'Neon', 'AI Studio'],
        cmd: 'gemini-api generate "请审计该分布式任务队列的幂等与重试边界" -m gemini-4-neon --dry-run',
        points: [
          'Gemini 4 Hydrogen / Neon 专攻高复杂度多步推理、系统架构拍板与跨模态综合研判，在复杂状态机与架构纠偏上显著优于轻量模型。',
          '切忌对所有任务一刀切开启最高思考预算：常规问答和代码格式化用低思考或直接切 Gemini 3.8 Flash，首包延迟可缩短 60% 以上。',
          '借助 Google AI Studio 的可视化参数面板，先调稳系统提示词、结构化输出 Schema 与温度，再一键导出 Python / TypeScript / CLI 生产代码。',
          '推荐“20/80 黄金配比”：20% 架构设计与疑难根因排查走 Gemini 4，80% 日常编码、日志清洗与百万字资料检索走免费层 Gemini 3.8 Flash。',
        ],
        checklist: [
          '在 Google AI Studio 明确区分 v1 稳定端点与 v1beta 前沿实验特性',
          '为复杂输出强制开启 JSON Schema 约束，杜绝后处理解析报错',
          '将旗舰调用封装进带超时与限流统计的后端路由，严禁前端直露 Key',
        ],
        sections: [
          {
            heading: '2026-12 Gemini 家族全景：Hydrogen、Neon 与 3.8 Flash 怎么各司其职？',
            paragraphs: [
              '随着 Google 在 2026 年把模型矩阵推进到 Gemini 4 世代（包含主打复杂多步推理与多模态执行的 Gemini 4 Hydrogen / Neon），同时保留并深度打磨 Gemini 3.8 Flash 与 3.5 Flash-Lite 两条极速高性价比产线，Google AI Studio 已经从早期的“免费试玩沙盒”彻底进化成一套覆盖全研发周期的工程基础设施。',
              '但我们在社区答疑中发现，很多开发者第一次拿到 Gemini 4 权限后容易走入两个极端：要么把它当成普通聊天框去问“帮我写个正则”，觉得响应比 Flash 慢、额度掉得快；要么在面对几十个微服务模块耦合、并发死锁或复杂多表事务边界时，依然硬扛轻量小模型，结果反复改了五轮还是漏掉边界条件。',
              '真正用懂 Gemini 4 的核心，在于先看清整个 Gemini 家族的梯队分工：旗舰管“思考深度与零逻辑漏洞”，Flash 管“百万上下文吞吐与免费高并发”，而 Flash-Lite 管“海量轻量流式清洗”。',
            ],
            callout: '记住一句话选型铁律：凡是“答错一次返工半天”的架构拍板与疑难排障，直接上 Gemini 4；凡是“吃进大量资料快速出结构”的日常工作，放心交给 Gemini 3.8 Flash 免费层。',
          },
          {
            heading: 'Gemini 4 核心实战参数与场景对照矩阵',
            paragraphs: [
              '在 Google AI Studio 与 SDK 集成中，同样是调用 Gemini 4，是否控制好思考深度、输出格式与上下文结构，最终得到的工程质量与响应耗时差距极大：',
            ],
            table: {
              headers: ['工程场景', '推荐模型档位', '温度与输出约束', '典型提效收益'],
              rows: [
                ['系统架构设计与 RFC 评审', 'Gemini 4 Hydrogen / Neon', 'temperature 0.2 · Markdown 表格', '提前暴露单点故障、并发竞态与数据一致性缺口'],
                ['复杂多模态图文/图表审计', 'Gemini 4 Neon', '原生图像+文档混合输入', '精准核对架构图、监控截图与源码实现之间的偏差'],
                ['整仓 200+ 文件依赖扫描', 'Gemini 3.8 Flash (1M)', 'responseMimeType: json', '免费层 15 RPM + 138 tok/s，数秒扫完全仓'],
                ['海量日志归类与字段抽取', 'Gemini 3.5 Flash-Lite', 'temperature 0 · 严格 JSON', '极低延迟与极低成本，适合 7×24 批处理任务'],
              ],
            },
            bullets: [
              '善用 AI Studio 原型导出：先在 Google AI Studio 浏览器界面用 3 组真实边界样例把 Prompt 和 JSON Schema 跑通，再直接点 Export Code 导出 TypeScript / cURL，省掉反复调接口格式的盲试时间。',
              '明确区分 v1 与 v1beta：核心稳定业务优先走 `v1` 稳定接口，需要使用显式 Context Caching、实时音视频流或最新托管代理能力时再切 `v1beta`。',
            ],
          },
          {
            heading: '三步接入代码：同时兼容 Gemini 4 旗舰与 3.8 Flash 免费层',
            paragraphs: [
              '工程落地时切忌把模型名称写死在几十个业务文件里。把模型映射统一收敛到一个环境变量路由表，平时默认走 Gemini 3.8 Flash 免费层，关键评审命令通过参数一键切到 Gemini 4，是最省心也最安全的实践：',
            ],
            code: '# 1. 统一配置密钥到系统环境变量（严禁硬编码到前端代码）\nexport GEMINI_API_KEY="YOUR_AI_STUDIO_KEY"\n\n# 2. 日常代码与文档批处理走免费层 Gemini 3.8 Flash\ngemini-api generate "总结当前分支改动并列出回归测试清单" -m gemini-3.8-flash\n\n# 3. 疑难架构与并发一致性审计一键升级 Gemini 4 Neon\ngemini-api generate "审查订单扣减与异步回调状态机，找出所有潜在资金不一致路径" \\\n  -m gemini-4-neon --dry-run',
            callout: '如果你所在网络环境访问海外 API 存在偶发抖动，务必将出口固定在东京或新加坡低噪静态网关，并在后端封装超时回退逻辑，避免切换 IP 触发账号复核。',
          },
          {
            heading: '避免隐形浪费的 3 条日常习惯',
            paragraphs: [
              '无论你使用的是 AI Studio 免费层还是开发者额度，养成以下三个小习惯都能让 Gemini 生态的体验翻倍：第一，把项目固定的技术栈约定与禁忌浓缩到 100 行以内的系统指令并开启缓存；第二，输入报错信息时先去掉重复的编译噪音，只保留核心堆栈与关联源码；第三，每次跑完架构评审立刻把结论沉淀回仓库的 `GEMINI.md`，让下一次会话直接站在高起点上继续推进。',
            ],
          },
        ],
      },
      {
        id: 'gemini-api-cli-workflow',
        seriesId: 'gemini-series',
        chapter: '第 06 篇 · 官方 CLI 提效',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 最新实测',
        title: 'Google 官方 Gemini API CLI (`gemini-api`) 终端流水线实战：PDF 解析、图像生成与后台 Agent',
        summary:
          '深度实测 Google 官方单二进制工具 `gemini-api-cli`：免写胶水脚本，在 Shell 与 CI/CD 中一条命令完成文本生成、PDF 财报/规范解析、图像生成及后台 Deep Research 代理调度。',
        date: '2026-12-16',
        readMinutes: 8,
        tags: ['gemini-api-cli', '终端流水线', 'CI/CD', '多模态'],
        cmd: 'curl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash',
        points: [
          '单文件 Go 二进制零运行时依赖，支持 macOS / Linux 终端、Shell 管道、GitHub Actions CI 与其他 Coding Agent 直接调用。',
          '内建 `gemini-api configure` 系统钥匙串安全托管 API Key，支持 `--dry-run` 预检参数与估算调用形态，防止脚本跑飞。',
          '一条命令覆盖全模态：`generate` 文本推理、`analyze -i report.pdf` 文件深度解析、`image` 生成视觉配图、`agent run --background` 后台托管调研。',
          '与管道组合威力巨大：`git diff | gemini-api generate` 实现提交前自动化风险审计，零代码接入任意老项目。',
        ],
        checklist: [
          '安装后第一时间运行 gemini-api configure 将密钥写入 OS Keychain',
          '在 CI 定时脚本中先用 --dry-run 验证命令与目标模型名',
          '对批量文件解析任务加并发间隔（如 sleep 4）避开 15 RPM 限流',
        ],
        sections: [
          {
            heading: '为什么资深工程师都在把 `gemini-api-cli` 放进自己的 Shell 工具箱？',
            paragraphs: [
              '过去如果你想在本地终端或者 CI/CD 自动化脚本里调一次 Gemini 解析一份 PDF 规范、给周报生成一张架构配图、或者把 `git diff` 喂给大模型做代码审查，通常得专门新建一个 Python 虚拟环境或者写几十行 Node.js SDK 胶水代码，光处理依赖版本和环境变量就能折腾半小时。',
              'Google 官方推出的无状态命令行工具 `gemini-api-cli`（命令名 `gemini-api`）彻底终结了这种繁琐：它编译为单一 Go 二进制文件，没有任何 Python/Node 运行时负担，天生就是为终端开发者、Shell 管道、CI 流水线以及给其他 AI Agent（如 Orca / Claude Code）当底层多模态工具而生的。',
              '更妙的是，它把 Google AI Studio 里的几乎全部核心能力——包括 Gemini 4 / 3.8 文本生成、PDF 与多模态文件分析、图像生成、以及后台托管 Deep Research 代理——全部统一成干净利落的 Unix 风格子命令，真正做到“装完 30 秒就能写进你的日常自动化流”。',
            ],
          },
          {
            heading: '四大高频子命令与真实工程场景速查表',
            paragraphs: [
              '不需要死记硬背冗长文档，掌握下面这 4 个核心子命令，就已经覆盖了个人开发者 90% 以上的终端 AI 提效需求：',
            ],
            table: {
              headers: ['核心子命令', '典型调用场景', '核心优势', '配合技巧'],
              rows: [
                ['gemini-api generate', 'Diff 审查、报错定位、周报生成', '支持标准输入管道与 --dry-run 预检', '结合 git diff / tail 日志直接管道喂入'],
                ['gemini-api analyze -i', 'PDF 技术白皮书、合同、财报精读', '原生多模态解析，无需额外折腾 OCR', '明确要求输出带页码引用的 JSON / 表格'],
                ['gemini-api image', '博客头图、架构示意图、产品图标', '一条命令落盘本地图片文件', '直接写入站点 public/assets 目录复用'],
                ['gemini-api agent run', '长链路行业调研、架构方案对比', '支持 --background 后台异步执行', '下班前触发调研，次日直接收完整报告'],
              ],
            },
            bullets: [
              '密钥安全托管：通过 `gemini-api configure` 直接将 `GEMINI_API_KEY` 加密写入操作系统钥匙串（macOS Keychain / Linux Secret Service），无需在 `.bashrc` 里明文裸奔。',
              '天生适配多 Agent 协作：像 Orca、Codex CLI 这样的终端编码代理，可以直接在沙箱里调用 `gemini-api analyze -i design.pdf` 来读取人类给的设计文档，补齐纯文本编码代理的多模态短板。',
            ],
          },
          {
            heading: '从安装到 4 条即抄即用的生产级 Shell 流水线',
            paragraphs: [
              '下面这组脚本涵盖了一键安装、密钥托管、PDF 规范体检、配图生成和后台深度调研，复制进终端即可立刻跑通：',
            ],
            code: '# 1. 一键安装官方 Go 单二进制 CLI（macOS / Linux）\ncurl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash\n\n# 2. 安全托管 API Key 到系统钥匙串\ngemini-api configure\n\n# 3. 解析本地 PDF 架构规范并输出 3 条高风险项\ngemini-api analyze -i ./docs/system-spec.pdf \\\n  -m gemini-3.8-flash \\\n  "提炼文档中的全部安全边界与鉴权约束，并用 3 条要点标出潜在漏洞"\n\n# 4. 终端一键生成极简配图落盘\ngemini-api image "Minimalist architectural diagram of an AI routing gateway, crisp editorial style" --out ./gateway-cover.jpg\n\n# 5. 触发后台深度调研代理（不阻塞当前终端）\ngemini-api agent run "对比 2026 主流开源多代理编排框架的沙箱隔离方案" \\\n  --agent deep-research-preview-04-2026 --background',
            callout: '在编写批量循环脚本遍历几十份 PDF 或日志文件时，记得在循环内加 `sleep 4` 节流，这样哪怕完全使用 Google AI Studio 免费层的 15 RPM 额度，也能稳稳跑完一整批任务而不触发 429 报错。',
          },
          {
            heading: '写进 Git Hook 与每日定时任务的进阶玩法',
            paragraphs: [
              '当你熟悉这四个命令后，最能立刻解放双手的两个进阶动作是：把 `git diff --staged | gemini-api generate` 接进本地 `pre-push` 钩子，每次推送代码前 3 秒钟自动扫描一遍有没有漏删调试日志、硬编码密钥或空指针隐患；以及把每周关注的开源项目 Changelog 交给 `gemini-api agent run --background` 生成结构化中文研报，直接沉淀进你的个人知识库。',
            ],
          },
        ],
      },
      {
        id: 'gemini-live-multimodal',
        seriesId: 'gemini-series',
        chapter: '第 07 篇 · 实时音视频流',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 原创架构',
        title: 'Gemini Live 1 (`gemini-live-1`) 实时音视频 Agent 实战：低延迟打断、屏幕协同与网关安全设计',
        summary:
          '拆解已正式 GA 的 Gemini Live 1 多模态双向流协议：如何基于 WebSocket/WebRTC 实现可随时插话打断的语音结对编程与实时屏幕诊断，同时确保 API Key 绝不暴露在浏览器端。',
        date: '2026-12-16',
        readMinutes: 8,
        tags: ['Gemini Live', 'WebSocket', '实时语音', '多模态Agent'],
        cmd: 'node --env-file=.env server-live-relay.ts',
        points: [
          'Gemini Live 1 告别传统「ASR 语音转文字 → LLM 生成 → TTS 合成播报」三段拼接高延迟，端到端双向音频流延迟大幅压低且原生支持随时打断（Barge-in）。',
          '支持同步推送低帧率屏幕画面（1 FPS 关键帧）与双向语音流，特别适合实时结对排错、架构白板讲解与操作流程陪练。',
          '安全红线：绝不能在浏览器前端直连暴露 `GEMINI_API_KEY`，必须由自有 Node.js/Express 后端签发短期临时令牌或做 WebSocket 中继代理。',
          '在音视频会话中同样可挂载 Function Calling 工具：一边口述排查思路，一边让模型异步查询日志接口或数据库状态并实时播报结果。',
        ],
        checklist: [
          '前端音频采集统一重采样为 16kHz PCM 并开启浏览器回声消除 (echoCancellation)',
          '屏幕画面抓取限制在 1 FPS 且按需发送变化帧，避免无谓消耗上下文窗口',
          '所有 Live 会话密钥均通过服务端短期 Ephemeral Token 或安全中继下发',
        ],
        sections: [
          {
            heading: '为什么传统“语音转文字 + 对话模型 + 朗读”永远做不出真正的实时助手？',
            paragraphs: [
              '如果你以前尝试过自己组装实时语音 AI 助手，一定对那种令人窒息的交互节奏记忆犹新：说完一句话先等 1.2 秒语音识别，再等 1.5 秒大模型吐首字，最后等 1 秒语音合成——来回一轮动辄三四秒僵持，而且一旦模型开始长篇大论念错了方向，你喊破喉咙也打断不了它，只能干等它把整段废话念完。',
              '正式迈入可用阶段的 **Gemini Live 1 (`gemini-live-1`)** 从底层彻底重构了实时多模态交互：它通过单一双向流式会话同时吞吐原生音频帧、低频视频/屏幕画面以及结构化函数调用（Tool Calling）。因为省去了三段串联拼接，不仅响应延迟大幅压缩，更原生支持人类对话里最自然的“随时插话打断（Barge-in）”与语境无缝衔接。',
              '对于个人开发者而言，这意味着你完全可以用几百行 TypeScript 搭出一个能“看着你的 IDE 报错界面、听着你的口头提问、还能帮你顺手查接口文档”的实时结对排障搭档。',
            ],
          },
          {
            heading: '传统三段拼接 vs Gemini Live 1 实时流架构硬核对比',
            paragraphs: [
              '在决定是否把现有语音或屏幕助手升级到 Gemini Live 1 之前，先看清两套架构在延迟、打断体验、画面理解与后端安全上的本质差异：',
            ],
            table: {
              headers: ['架构维度', '传统三段拼接 (ASR+LLM+TTS)', 'Gemini Live 1 原生双向流'],
              rows: [
                ['端到端交互延迟', '2.5s – 5.0s（三段累加）', '亚秒级双向流式响应'],
                ['随时插话打断', '极难协调状态，容易音画错乱', '原生音频活动检测与瞬时中断清空缓冲'],
                ['屏幕/画面联动', '需手动截屏上传、割裂对话上下文', '1 FPS 画面帧与语音在同一会话实时对齐'],
                ['外部工具调用', '串行阻塞播报体验', '支持会话内原生 Function Calling 边查边答'],
                ['密钥安全基线', '服务端调用各独立接口', '必须使用短期临时令牌或服务端 WS 中继'],
              ],
            },
            bullets: [
              '1 FPS 黄金法则：实时屏幕协助并不需要 30 FPS 电影级视频流！实测每秒抓 1 帧（甚至只在画面像素发生明显变化时推帧），就能让 Gemini Live 1 清晰看懂终端报错与代码结构，同时把带宽与 Token 消耗压低 95% 以上。',
              '回声消除必开：浏览器端调用 `getUserMedia` 务必打开 `echoCancellation: true` 与 `noiseSuppression: true`，否则扬声器播放的 AI 声音会被麦克风二次拾取，导致模型自己打断自己。',
            ],
          },
          {
            heading: '零泄露安全中继架构参考（服务端签发 + 前端流式消费）',
            paragraphs: [
              '最容易踩的安全大坑，就是图省事直接在前端 React 代码里用 `VITE_GEMINI_API_KEY` 建立 WebSocket 连接——只要上线，几分钟就会被爬虫扒走密钥刷爆额度。正确架构一定是“后端签发短期令牌或托管中继，前端只持短期凭证”：',
            ],
            code: '// 服务端（server.ts）：严控鉴权与并发，绝不向前端暴露长期 API Key\napp.post("/api/live/session", requireUserAuth, async (req, res) => {\n  const apiKey = process.env.GEMINI_API_KEY;\n  if (!apiKey) return res.status(503).json({ error: "Missing GEMINI_API_KEY" });\n\n  // 仅允许当前登录用户建立单路 Live 会话，并限制单次时长上限\n  return res.json({\n    model: "gemini-live-1",\n    maxDurationSec: 600,\n    sampleRateHz: 16000,\n    videoFps: 1,\n  });\n});',
            callout: '切记给每条 Live 音视频会话设置明确的最大空闲超时（例如 90 秒无语音自动挂断）和单次最长会话时长，防止标签页挂在后台忘关导致持续计费或占满并发槽位。',
          },
          {
            heading: '三个最容易立刻出彩的个人落地场景',
            paragraphs: [
              '第一是「终端排错结对搭档」：共享浏览器和终端窗口，直接开口问“刚才那个 CORS 报错和 Nginx 配置哪一行冲突了”，不用再手动截图复制粘贴；第二是「外语技术面试与口语模拟官」：利用低延迟随时打断能力做高拟真技术深挖追问；第三是「架构图与白板实时评审」：一边在画板上拖节点一边口头讨论瓶颈，让 Gemini Live 1 当场指出单点风险。',
            ],
          },
        ],
      },
      {
        id: 'gemini-deep-research-antigravity',
        seriesId: 'gemini-series',
        chapter: '第 08 篇 · 托管代理实战',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 原创实战',
        title: 'Gemini 托管代理实战：Deep Research 自动调研与 Antigravity 工具编排落地手册',
        summary:
          '详解 Google Interactions 体系下最受关注的两大官方托管代理：`deep-research` 自主多步检索出报告与 `antigravity` 编码工具编排，附后台异步轮询与知识库入库范式。',
        date: '2026-12-16',
        readMinutes: 9,
        tags: ['Deep Research', 'Antigravity', 'Interactions API', '自动化'],
        cmd: 'gemini-api agent run "梳理 2026 免费大模型 API 限流策略与容灾架构" --agent deep-research-preview-04-2026 --background',
        points: [
          '与传统单轮 Generate 接口不同，Interactions 托管代理把「自主规划 → 多轮检索/调工具 → 交叉验证 → 产出长报告」全链路收口为标准异步任务。',
          'Deep Research (`deep-research-preview-04-2026`) 擅长耗时 3–8 分钟的跨来源行业调研、技术选型横评与竞品特性矩阵生成，附带完整引用出处。',
          'Antigravity (`antigravity-preview-09-2026`) 面向多步代码工具编排与工程执行，适合把结构化任务书交给托管代理做端到端方案拆解。',
          '最佳实践：用「Deep Research 产调研底稿 → 本地人工核验关键数据 → 自动转存站点文档与公众号草稿」形成高质量个人技术内容工厂。',
        ],
        checklist: [
          '给 Deep Research 明确时间范围（如 2026 年最新）与排除条件，避免混入过时资料',
          '使用 --background 异步提交并通过任务 ID 轮询结果，切忌长连接干等超时',
          '所有引用数据和价格政策在发布前做一次抽样人工复核',
        ],
        sections: [
          {
            heading: '从“单轮问答 API”迈向“托管代理 API”：为什么 Interactions 体系值得重点跟进？',
            paragraphs: [
              '过去两年里，开发者为了做一个靠谱的行业调研或竞品分析 Agent，往往得自己手写一整套规划器、搜索引擎封装、网页正文抓取、防反爬重试、分块摘要和引用去重逻辑——不仅代码动辄两三千行，而且只要上游网页结构一变整条链路就崩。',
              'Google 在新一代 **Interactions 托管代理体系** 中给出了截然不同的工程解法：把已经深度调教好的长链路代理直接做成标准云端端点——比如专攻自主多步文献与全网调研的 **Deep Research (`deep-research-preview-04-2026`)**，以及专攻复杂工具链与编码编排的 **Antigravity (`antigravity-preview-09-2026`)**。',
              '你不再需要手写 15 个胶水循环，而是把清晰的目标、边界约束和期望交付结构一次性交给托管代理，以异步后台方式运行，几分钟后直接收回一份结构严谨、附带可追溯来源链接的深度工程报告。',
            ],
          },
          {
            heading: 'Deep Research vs Antigravity vs 自建本地 Orca 舰队怎么选？',
            paragraphs: [
              '很多开发者纠结“既然有了官方托管代理，那本地的 Orca 或 Gemini CLI 还有必要用吗？”答案是它们负责完全不同的战场，组合起来才最香：',
            ],
            table: {
              headers: ['工具/代理形态', '最擅长战场', '数据隐私边界', '推荐协同角色'],
              rows: [
                ['Deep Research 托管代理', '全网公开技术调研、竞品横评、论文综述', '适合公开领域情报，不喂私有源码', '充当团队的“全天候高级行业研究员”'],
                ['Antigravity 托管代理', '多步任务拆解、工具编排与原型探索', '受控云端托管上下文', '充当“自动化方案原型工程师”'],
                ['本地 Orca + Gemini CLI', '私有业务仓库重构、Git Worktree 并发改码', '100% 源码留在本地机器，零外泄', '充当“私有代码库主力交付舰队”'],
              ],
            },
            bullets: [
              '写好调研任务书的 4 个要素：① 明确时间窗口（例如“仅限 2026 下半年最新核验信息”）；② 指定对比维度表格列；③ 列出必须排除的过时干扰项；④ 规定最终输出格式（Markdown 表格 + 核心结论 + 风险提示）。',
              '异步轮询防断连：深度调研通常需要数分钟完成，在命令行使用 `--background` 或在服务端记录 Interaction ID 定时轮询状态，切忌放在 HTTP 同步请求里等 30 秒触发网关 504 超时。',
            ],
          },
          {
            heading: '实战工作流：用 Deep Research 自动生成可核验的技术选型底稿',
            paragraphs: [
              '以我们 FreeLLM 每月更新“免费大模型 API 与 Agent 框架横评”为例，只需一条后台命令即可在几分钟内拉回结构化初稿，再经过本地脚本核验链接状态并归档：',
            ],
            code: '# 1. 异步启动 Deep Research 托管调研任务\ngemini-api agent run \\\n  "调研 2026-12 面向个人开发者的免费大模型 API 与多代理 IDE（重点覆盖 Orca、Gemini CLI、DashScope、Cloudflare Workers AI）：按免费额度、限流策略、国内可用性与已知坑点输出 Markdown 对比表，并附官方核验链接。" \\\n  --agent deep-research-preview-04-2026 \\\n  --background\n\n# 2. 完成后拉取报告并交由本地脚本做链接存活抽检，沉淀进知识库与公众号草稿',
            callout: '切记不要盲信任何 AI 调研报告里的冷门参数或具体配额数字！最稳妥的生产纪律是“Deep Research 帮你省去 80% 搜集整理时间，最后 20% 关键额度与链接由你抽检核验后发布”。',
          },
          {
            heading: '把调研能力接入个人内容与知识库闭环',
            paragraphs: [
              '如果你也在持续维护技术博客、个人知识库或技术公众号，这套「Gemini Deep Research 夜间异步调研 → 次日人工抽检润色 → 自动沉淀到网站文档并同步公众号草稿」的工作流，能让你在不增加熬夜成本的前提下，持续产出有数据、有表格、有实操代码的硬核原创长文。',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'orca-series',
    name: 'Orca 多代理舰队 IDE 与 DAG 异构编排系列',
    shortName: 'Orca 系列',
    tagline: 'MIT 开源并行舰队 · Git Worktree 隔离 · 飞书/Telegram 远控 · 零成本路由',
    description:
      '全面拆解 2026 下半年爆火的开源多代理开发环境（Orca ADE）与 DAG 异构调度架构：从单屏并行指挥 Claude Code / Codex / Gemini CLI，到 Git Worktree 零冲突改码、飞书/Telegram 手机远控审批与免费模型零元路由实战。',
    articles: [
      {
        id: 'orca-heterogeneous-routing',
        seriesId: 'orca-series',
        chapter: '第 01 篇 · DAG 异构降本',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: 'Orca DAG 多代理调度：强模型规划 + 免费模型并发执行降本 75%',
        summary:
          '不要把所有步骤都塞给最贵的旗舰模型！拆解如何用有向无环图将规划、编码、摘要分流给不同免费节点。',
        date: '2026-12-14',
        readMinutes: 8,
        tags: ['Orca', 'DAG 编排', '成本优化'],
        cmd: 'git worktree add ../wt-dag-task -b feat/dag-task && cd ../wt-dag-task && npx -y @google/gemini-cli',
        points: [
          '顶层拆解与最终验收使用强推理模型，中间资料清洗、单测补全与格式化全部并发交给免费 Flash 模型。',
          '节点结果自动落盘为检查点，遇到限流支持断点续跑，不浪费前面步骤的上下文。',
        ],
        checklist: [
          '为每个节点定义清晰的输入输出 JSON Schema',
        ],
      },
      {
        id: 'orca-ade-fleet-guide',
        seriesId: 'orca-series',
        chapter: '第 02 篇 · 并行舰队 IDE',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 最新实测',
        title: 'Orca ADE 开源多代理舰队实战：单屏并行调度 Claude Code、Codex 与 Gemini CLI',
        summary:
          '为什么越来越多开发者从单窗口 AI IDE 迁移到开源 MIT 协议的 Orca？深度实测 Orca v1.4 多窗口舰队管理、跨代理无缝切换与零云端强制登录架构。',
        date: '2026-12-16',
        readMinutes: 9,
        tags: ['Orca', 'Agent IDE', '多代理舰队', '开源'],
        cmd: 'git clone https://github.com/orca-dev/orca && orca --workspace ./my-project',
        points: [
          'MIT 开源免费、完全本地运行、无需强制绑定第三方云账号，把你的私有仓库和 API Key 100% 留在自己电脑上。',
          '核心突破是「Fleet 并行舰队视图」：同一个项目里同时拉起 3 个终端编码代理（如 Gemini CLI 审架构 + Codex 改后端 + Claude Code/OpenCode 调 UI），一屏实时监控全部进度。',
          '支持跨代理无缝接力：当某家模型撞上限流或陷入局部死循环时，直接保留当前工作区上下文切换到另一款 CLI 代理继续推进。',
          '内置统一 Diff 审阅面板与终端日志聚合器，不再需要在 8 个杂乱的 Terminal 标签页之间反复切换找报错。',
        ],
        checklist: [
          '提前在本地终端分别验证 gemini、codex 等底层 CLI 可独立运行',
          '按「1 路规划 + 2 路执行」配置初始多窗口布局，避免一次性开太多并发难以审阅',
          '为每个工作区绑定专属验证命令（lint / test），确保代理交付前自动自检',
        ],
        sections: [
          {
            heading: '从「单兵聊天写代码」到「指挥并行舰队」：Orca 为什么突然火遍开发者圈？',
            paragraphs: [
              '过去一年里，大多数人使用 AI 编程的方式非常单一：打开一个 IDE 侧边栏或者一个终端窗口，发一段需求，然后双手离开键盘干等模型思考、读文件、改代码、跑测试——整个过程短则两分钟，长则五六分钟，人只能傻傻盯着滚动条发呆，或者顺手刷手机彻底打断心流。',
              '2026 年下半年 **Orca**（开源 MIT 协议的 Agentic Development Environment，简称 ADE）之所以在极短时间内席卷开源社区，是因为它精准捅破了这一层效率天花板：既然你电脑里已经装了 Gemini CLI、Codex CLI、Claude Code 或开源的 OpenCode，为什么一次只让一个代理干活？',
              'Orca 并不试图重新发明又一个封闭收费的大模型编辑器，而是把自己定位成**本地多代理舰队的总指挥台**。它免云端登录、完全基于本地文件系统运行，把多个独立编码代理的终端流、文件 Diff、分支状态和审批请求收口到一个干净利落的多窗口网格里，让你一个人就能像带一支 3–5 人的敏捷小组一样并行交付。',
            ],
            callout: 'Orca 的核心哲学非常纯粹：不绑架模型供应商、不强制上传代码到云端、不替代你熟悉的终端 CLI，而是把所有优秀编码代理的并行战斗力成倍放大。',
          },
          {
            heading: '传统单窗口 AI IDE vs Orca 多代理舰队模式实测对比',
            paragraphs: [
              '我们在一个包含前后端与单元测试的中型 TypeScript 全栈仓库里，对比了传统单代理串行开发与 Orca 三路并行舰队的真实交付效率与心智负担：',
            ],
            table: {
              headers: ['对比维度', '传统单窗口 AI IDE', 'Orca 多代理舰队 (ADE)'],
              rows: [
                ['任务并发能力', '单线程串行，改完前端才能改后端', '多窗口并行：架构审计 / 编码 / 补单测同时跑'],
                ['模型与工具绑定', '强绑定单一平台套餐或专有代理', '自由混搭 Gemini CLI、Codex、Claude Code、OpenCode'],
                ['隐私与登录门槛', '普遍要求注册云账号与遥测上报', 'MIT 开源本地运行，零强制云登录'],
                ['防卡死切换体验', '某模型限流或降智时只能干等或重开', '工作区上下文原地保留，一键切换其他代理接手'],
                ['Diff 与验收效率', '改动散落难对比，易漏测', '集中式多分支 Diff 面板 + 自动测试门禁'],
              ],
            },
            bullets: [
              '最稳的 3 路舰队编组：窗口 1 放 Gemini CLI（只读模式，负责全局依赖检索与重构方案起草）；窗口 2 放主编码代理（实现核心业务模块）；窗口 3 放轻量极速代理（专门补写 `node:test` 单测与文档更新）。',
              '避坑提示：并发数绝不是越多越好！人的代码审阅带宽是有限的，个人开发者同时操控 2–3 个并行代理是效率甜点区，超过 4 个反而容易因为审不过来 Diff 而引入隐蔽 Bug。',
            ],
          },
          {
            heading: '10 分钟极速上手 Orca 本地舰队工作流',
            paragraphs: [
              '在正式拉起并行舰队前，只需确保你的仓库已初始化 Git、根目录有一份简明的架构规范文件（如 `AGENTS.md` / `GEMINI.md`），然后按下方标准节奏启动即可：',
            ],
            code: '# 1. 确保当前主分支干净，避免未提交改动与代理修改混杂\ngit status\n\n# 2. 在项目根目录准备共享规则（供 Orca 下所有代理统一遵循）\ncat << \'EOF\' > AGENTS.md\n- 每次代码改动后必须执行 npm run lint 与单元测试\n- 禁止修改 .env 与生产部署配置\n- 优先输出最小必要 Diff，不擅自重构无关文件\nEOF\n\n# 3. 启动 Orca 工作区，按模块创建独立并行会话\norca --workspace . --layout fleet-3',
            callout: '强烈建议在项目根目录同时放好精简的 `AGENTS.md` / `GEMINI.md`（控制在 80 行以内），这样你在 Orca 里无论切换哪一款底层 CLI 代理，它们都会立刻遵守同一套代码风格和验收命令。',
          },
          {
            heading: '为什么开源本地 ADE 是未来个人工程师的标配？',
            paragraphs: [
              '大模型本身会每个季度洗牌一次，今天最强的是 A，下个月免费最香的可能变成 B。把自己的研发工作流锁死在某一家封闭编辑器里，迟早要付出高昂的迁移成本；而站在 Orca 这类开源本地多代理编排层上，底层模型和 CLI 随时热插拔，你的规范、工作流和并行节奏却能一直沉淀复用。',
            ],
          },
        ],
      },
      {
        id: 'orca-feishu-telegram-bridge',
        seriesId: 'orca-series',
        chapter: '第 03 篇 · 移动远程控制',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 最新实测',
        title: 'Orca 免云端登录远程控制指南：接入飞书与 Telegram 随时审批本地编码代理',
        summary:
          '深度拆解 Orca v1.4 最受欢迎的移动端连接器能力：无需暴露公网 SSH、无需注册第三方云服务，直连飞书机器人或 Telegram Bot，在通勤和外出时远程下发任务、查看测试报告并一键审批高危命令。',
        date: '2026-12-16',
        readMinutes: 8,
        tags: ['Orca', '飞书机器人', 'Telegram', '远程审批'],
        cmd: 'orca connector add feishu --mode long-poll --approval-required',
        points: [
          '采用本地主动出站长连接（Long Polling / WebSocket）对接飞书或 Telegram，家庭宽带和公司内网无需公网 IP、无需端口映射。',
          '彻底释放异步生产力：出门前在 Orca 里启动长耗时重构或全量单测，任务卡在权限审批或测试跑完时，手机端立刻收到结构化摘要卡片。',
          '严格白名单鉴权：绑定唯一个人 OpenID / ChatID，并默认开启「高危 Shell 命令强审批」，防止群聊误触或未授权指令执行。',
          '全链路隐私可控：聊天消息仅传递精炼的任务指令、Diff 摘要与状态回执，核心业务源码文件依然 100% 留在你本地开发机硬盘上。',
        ],
        checklist: [
          '将飞书 AppSecret / Telegram Bot Token 仅写入本地环境变量，绝不提交 Git',
          '务必配置 allowedUserIds 白名单，仅放行自己的唯一账号 ID',
          '对 rm、git push --force、数据库迁移等命令强制设置移动端二次确认',
        ],
        sections: [
          {
            heading: '离开电脑屏幕后，如何让本地 AI 代理继续稳妥干活而不失控？',
            paragraphs: [
              '很多深度使用编码代理的开发者都有过这种体验：下班前给本地 Agent 派了一个“给整个数据层补齐边界单元测试 + 修复类型报错”的任务，你既不想干坐着等它跑 20 分钟，又不敢把权限直接开成全自动放任它乱删文件；可一旦你合上电脑去吃饭或通勤，Agent 往往在执行第 3 步需要确认 `npm test` 或 `git commit` 时就静静停在那里干等了一整晚。',
              'Orca v1.4 系列最击中一线开发者痛点的杀手级更新，正是内置了**免云端账号登录的飞书 / Telegram 移动端连接器**。你不需要买公网服务器做内网穿透，也不用把本地机器托管给任何陌生第三方 SaaS，只需配好自己专属的飞书应用或 Telegram Bot，手机就变成了本地编码舰队的随身对讲机和遥控审批台。',
            ],
          },
          {
            heading: '飞书连接器 vs Telegram Bot 选型与安全权限分级表',
            paragraphs: [
              '国内开发者可以根据日常习惯任选其一，两者都采用本地主动长连接模式，且同样支持精细的权限分级控制：',
            ],
            table: {
              headers: ['维度', '飞书连接器 (Feishu / Lark)', 'Telegram Bot 连接器'],
              rows: [
                ['国内网络可用性', '国内直连零代理，推送毫秒级送达', '需本地开发机具备稳定海外出口'],
                ['交互卡片体验', '支持富文本卡片与「批准 / 拒绝」快捷按钮', '支持 Inline Keyboard 按钮与极速斜杠命令'],
                ['接入前提', '飞书开放平台自建个人应用（事件长连接）', '通过 @BotFather 10 秒申请独立 Bot Token'],
                ['默认安全策略', '只读查询放行，写文件/执行高危命令强审批', '绑定唯一个人 Chat ID，拒绝任何陌生人消息'],
              ],
            },
            bullets: [
              '不要把机器人拉进多人公共群！个人编码代理控制通道应当只存在于你和机器人的 1 对 1 私聊会话中，从源头杜绝他人误发指令。',
              '只传摘要不传全库：在配置连接器回传模板时，限定回传“修改文件清单 + 增删行数 + 单测通过率 + 截断后的核心 Diff”，既保护敏感代码又不刷屏。',
            ],
          },
          {
            heading: '三步配置本地安全远程审批（飞书 / Telegram 通用范式）',
            paragraphs: [
              '下面的配置思路适用于所有免公网 IP 的本地连接器部署，核心是「环境变量存凭据 + 唯一用户白名单 + 敏感命令拦截表」：',
            ],
            code: '# 1. 在本地终端环境变量中保存机器人凭据（不写入仓库代码）\nexport ORCA_FEISHU_APP_ID="cli_xxxxxxxxxxxx"\nexport ORCA_FEISHU_APP_SECRET="xxxxxxxxxxxxxxxx"\nexport ORCA_ALLOWED_USER_ID="ou_your_personal_open_id"\n\n# 2. 以长连接 + 强审批模式挂载连接器（无需公网 IP 或内网穿透）\norca connector add feishu \\\n  --mode long-poll \\\n  --allow-user "$ORCA_ALLOWED_USER_ID" \\\n  --require-approval "shell,git-push,file-delete"\n\n# 3. 手机端常用远程指令示例：\n# /status              查看 3 路并行 Agent 当前进度与耗时\n# /diff worker-2       查看 2 号代理的精简改动摘要\n# /approve req-042     远程放行已核验的构建与单测执行',
            callout: '安全铁律：移动端审批永远只放行「运行测试、提交本地分支、写入普通源码」这类可逆操作；涉及生产数据库变更或线上发布，务必回到电脑前完整复核 Diff 后再执行。',
          },
          {
            heading: '真实通勤场景下的高效节奏建议',
            paragraphs: [
              '最舒服的用法并不是躺在地铁上用手机写复杂需求，而是“出门前在电脑上写好清晰的 3 条验收标准并启动 Orca 舰队，通勤路上收到飞书推送时看一眼测试是否全绿、偶尔点一次审批或补充一句纠偏提示”。等你回到家或到了工位，3 个已经跑通测试的独立分支正整整齐齐躺在本地等你做最后的 Code Review。',
            ],
          },
        ],
      },
      {
        id: 'orca-git-worktree-isolation',
        seriesId: 'orca-series',
        chapter: '第 04 篇 · 多工作区隔离',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 工程手册',
        title: 'Orca + Git Worktree 多分支并发改码手册：彻底杜绝并行 Agent 互相覆盖文件',
        summary:
          '同时跑 3 个编码代理最大的噩梦就是 A 刚改完的文件被 B 顺手回滚或引发锁文件冲突。手把手拆解 Orca 结合 Git Worktree 的物理隔离架构、依赖复用提速与无痛合入流程。',
        date: '2026-12-16',
        readMinutes: 8,
        tags: ['Orca', 'Git Worktree', '并行开发', '工程规范'],
        cmd: 'git worktree add ../wt-agent-ui -b feat/agent-ui && git worktree list',
        points: [
          'Git Worktree 允许同一份本地 Git 仓库同时检出多个独立分支目录，共享底层 `.git` 对象库，秒级创建且几乎不占额外磁盘空间。',
          '在 Orca 里为每个并行 Agent 绑定独立 Worktree 后，代理 A 跑 `npm test`、代理 B 改 API 路由、代理 C 调样式彻底互不干扰，告别文件锁与暂存区污染。',
          '实操关键技巧：拆分任务时按「文件所有权边界」切分（如 Agent 1 仅碰 `src/views/`，Agent 2 仅碰 `server.ts`），合入主干时冲突率直降 90%。',
          '交付完成后通过标准 `git merge --no-ff` 或 Squash PR 验收合入，并用 `git worktree remove` 一键回收沙箱目录，保持主仓洁净如新。',
        ],
        checklist: [
          '确保同一文件不会同时分配给两个并行 Worktree 中的 Agent',
          '为每个 Worktree 分配不同的本地测试端口（如 3001/3002）防止端口占用报错',
          '合入主分支后及时清理过期 Worktree 与临时分支',
        ],
        sections: [
          {
            heading: '为什么不开 Worktree 隔离，同时开 3 个 Coding Agent 一定会是一场灾难？',
            paragraphs: [
              '几乎每一个刚尝鲜多代理并行开发的工程师，都会在第一天撞上一模一样的惨案：你满怀期待地在同一个项目目录里同时开了两个终端 Agent，一个负责修后端接口，另一个负责美化前端列表。结果 5 分钟后，后端代理为了排查报错执行了 `git checkout` 或改写了共享类型文件，前端代理正好把半成品保存覆盖了回去，构建工具报错乱飞，最后花在收拾残局上的时间比自己手写还长。',
              '解决这个痛点不需要动辄起好几套笨重的虚拟机，Git 原生自带的 **Git Worktree** 机制配合 **Orca 多工作区调度** 就是天生绝配：它让同一个本地仓库瞬间派生出 3 个互相独立的真实物理目录，每个目录检出各自的临时开发分支，共享同一份 Git 历史，每个 Agent 只在自己的专属目录里折腾，想撞车都撞不上。',
            ],
          },
          {
            heading: '零冲突并行拆单的 4 条黄金边界规则',
            paragraphs: [
              '有了物理目录隔离之后，决定最终合并顺不顺滑的关键在于“拆单前花 2 分钟划清文件领地”。照着下面这张分工矩阵拆任务，合并几乎全程自动完成：',
            ],
            table: {
              headers: ['并行 Worktree 分支', '独占目录边界', '独立验证端口/命令', '合入主干顺序'],
              rows: [
                ['wt-data-logic', 'src/utils/ 与 src/data/', 'npx tsx --test src/utils/*.test.ts', '第 1 顺位（先合并纯逻辑与类型）'],
                ['wt-backend-api', 'server.ts 与 API 路由', 'PORT=3001 + curl 健康检查', '第 2 顺位（合入服务端接口）'],
                ['wt-frontend-ui', 'src/views/ 与 src/components/', 'npm run build + 视觉走查', '第 3 顺位（rebase 最新类型后合入）'],
              ],
            },
            bullets: [
              '优先共享 `pnpm` 或全局缓存：`git worktree add` 新建的目录默认不含 `node_modules`，搭配 `pnpm install --prefer-offline` 或硬链接缓存，3 秒内就能配齐依赖环境。',
              '锁定共享文件：像 `package.json`、`tsconfig.json` 或全局公共类型文件，明确指定只由第 1 路代理修改并率先合入，其他代理禁止擅动，能消灭 95% 的合并冲突。',
            ],
          },
          {
            heading: '完整可执行命令流：创建 Worktree → Orca 并发跑测 → 验收集成清理',
            paragraphs: [
              '即使你想手动复现 Orca 底层的多工作区隔离机制，核心也就下面这 4 步极简 Git 命令：',
            ],
            code: '# 1. 一键为 2 个并行 Agent 派生独立物理工作区与分支\ngit worktree add ../wt-agent-logic -b agent/logic-refactor\ngit worktree add ../wt-agent-docs  -b agent/docs-expansion\n\n# 2. 查看当前所有活跃工作区状态\ngit worktree list\n\n# 3. 验收测试全绿后，切回主仓库按顺序合入\ngit merge --no-ff agent/logic-refactor\ngit merge --no-ff agent/docs-expansion\n\n# 4. 回收已完成的工作区与临时分支，保持磁盘清爽\ngit worktree remove ../wt-agent-logic && git branch -d agent/logic-refactor\ngit worktree remove ../wt-agent-docs  && git branch -d agent/docs-expansion',
            callout: '切记在每个 Worktree 的系统指令里显式写明：“你只能修改自己负责的目录文件，完成修改后必须独立运行单测并汇报通过结果，严禁直接向 main 分支执行 push”。',
          },
          {
            heading: '养成“小步快合并”的舰队交付节奏',
            paragraphs: [
              '不要让某个 Worktree 分支在外面漂泊好几天不合并——分支存活越久，与主干分叉越大。把每个并发子任务控制在 15–30 分钟可验收的粒度，跑完单测立刻收口合入主干再开下一波，你的并行工程体验会丝滑得像流水线一样。',
            ],
          },
        ],
      },
      {
        id: 'orca-free-api-cost-blueprint',
        seriesId: 'orca-series',
        chapter: '第 05 篇 · 零成本路由',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 省钱实测',
        title: 'Orca 挂载 Gemini 3.8 + DeepSeek-V4.1 + Groq 零成本编排蓝图：月费压至 ¥0 实测',
        summary:
          '多代理并行最怕一晚上烧光几十美元 API 账单！手把手教你给 Orca 配置四层免费异构模型路由池，把 Gemini 3.8 Flash、Qwen3-Coder、DeepSeek-V4.1 与 Groq LPU 组合成个人零成本全天候开发舰队。',
        date: '2026-12-16',
        readMinutes: 9,
        tags: ['Orca', '免费API', 'Gemini 3.8', '降本实战'],
        cmd: 'export ORCA_ROUTER_CONFIG=./orca-free-providers.json && orca doctor',
        points: [
          '多代理并行时 Token 消耗呈倍数放大，如果所有窗口全部直连高价闭源旗舰 API，轻度开发一周也可能烧掉 $30–$50。',
          '四层免费模型黄金分工：规划与整仓审计走 Gemini 3.8 Flash（1M 上下文免费层）、核心改码走 Qwen3-Coder-Plus / DeepSeek-V4.1-Flash、日志压缩与意图路由走 Groq Llama-4-Scout（285 tok/s）、异常托底走智谱永久免费 GLM-4.7-Flash。',
          '开启本地代理池自动 429 容灾切换 + 每日 Token 熔断阈值，彻底杜绝某一个 Agent 陷入死循环把额度烧穿。',
          '结合 FreeLLM 核验的新增免费渠道（阿里云百炼 DashScope 90 天赠金、Cloudflare Workers AI、NVIDIA NIM），个人开发者完全可以做到月均成本趋近 ¥0。',
        ],
        checklist: [
          '为每个并行代理设置单任务最大迭代轮数上限（如 maxSteps: 12）防死循环',
          '把构建报错日志先过一层轻量模型压缩，再喂给主力编码代理节省 80% Token',
          '定期检查各家免费额度面板，主备节点随时热切换',
        ],
        sections: [
          {
            heading: '并发爽一时，账单火葬场？破解多代理开发的「Token 乘法陷阱」',
            paragraphs: [
              '单代理开发时，你可能觉得按量付费的旗舰 API 一天也就花个一两美元，完全无痛。但当你切进 Orca 并行舰队模式、同时让 3 个代理带着几万字仓库上下文连续跑 10 轮“改代码 → 跑报错 → 再修复”时，Token 消耗会瞬间呈现指数级放大——如果不做分层路由与上限熔断，一个下午烧掉十几美元毫不稀奇。',
              '好消息是，2026-12 的免费大模型生态已经强大到足以撑起绝大多数个人项目的全天候研发。只要把 Orca 里不同岗位的代理精确映射到各自最擅长的免费模型通道，你完全可以用 **¥0 月费** 跑出一套响应飞快、代码质量在线的多代理研发舰队。',
            ],
          },
          {
            heading: 'Orca 四层全免费异构路由蓝图（2026-12 实测核验）',
            paragraphs: [
              '下面这套四层免费架构全部采用我们在 FreeLLM 实验室 2026-12 实测可用的免费层额度，覆盖国际与国内免梯直连两套环境：',
            ],
            table: {
              headers: ['Orca 舰队岗位', '首选免费模型', '免费通道与优势', '429 自动降级备胎'],
              rows: [
                ['总览架构师（只读审计）', 'Gemini 3.8 Flash', 'Google AI Studio 1M 窗口 + 15 RPM', 'Intern-S2 (397B) 免费 API'],
                ['主力编码手（精准 Diff）', 'Qwen3-Coder-Plus', '阿里云百炼 DashScope / ModelScope 免费层', 'DeepSeek-V4.1-Flash (硅基流动)'],
                ['极速守门员（日志瘦身）', 'Llama-4-Scout-17B', 'Groq LPU 285 tok/s · 日均 14.4K 请求', 'Cloudflare Workers AI 免费层'],
                ['全天候托底（文档/注释）', 'GLM-4.7-Flash', '智谱官方永久免费 · 202K 上下文', 'NVIDIA NIM 免费开发者额度'],
              ],
            },
            bullets: [
              '省流第一杀招：在 Orca 工作流里开启“测试日志摘要中间件”，把动辄 1,500 行的终端构建输出先交由 Groq 0.2 秒压缩为 15 行核心报错定位，再喂给主编码代理，单次修 Bug 直接砍掉 80% 无效上下文。',
              '防死循环熔断器：给每个并行 Agent 强制配置 `maxIterations: 10`，只要同一报错连续修 3 次依然不过，立即暂停并推飞书通知人工介入，绝不任由代理空转烧完当天的免费配额。',
            ],
          },
          {
            heading: '可直接套用的 Orca 免费多节点路由配置模板',
            paragraphs: [
              '把各家免费平台的 OpenAI 兼容端点与环境变量 Key 收口进统一路由清单后，Orca 即可按角色自动派发请求并在触发 429 时无感降级：',
            ],
            code: '{\n  "roles": {\n    "architect": {\n      "primary": { "provider": "google-ai-studio", "model": "gemini-3.8-flash" },\n      "fallback": { "provider": "internlm", "model": "intern-s2-397b" }\n    },\n    "coder": {\n      "primary": { "provider": "dashscope", "model": "qwen3-coder-plus" },\n      "fallback": { "provider": "siliconflow", "model": "deepseek-ai/DeepSeek-V4.1-Flash" }\n    },\n    "fast_filter": {\n      "primary": { "provider": "groq", "model": "meta-llama/llama-4-scout-17b-16e-instruct" },\n      "fallback": { "provider": "zhipu", "model": "glm-4.7-flash" }\n    }\n  },\n  "guardrails": {\n    "maxIterationsPerTask": 10,\n    "retryOn429BackoffMs": [2000, 5000, 10000]\n  }\n}',
            callout: '所有 API Key 必须以环境变量形式保存在本地开发机，切勿将真实密钥明文写进 JSON 配置文件或上传至公开代码仓库。',
          },
          {
            heading: '长期稳跑的维护心得',
            paragraphs: [
              '免费的本质是用“一点点工程编排意识”去换掉高昂的订阅账单。只要把上面这套四层异构路由配通一次，你以后每次遇到新出的免费强模型，只需要改一行 `model` 字段就能让整支 Orca 舰队无缝升级，真正把成本控制在零元线附近。',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'claude-series',
    name: 'Claude Code 工程化与 Subagents 系列',
    shortName: 'Claude Code 系列',
    tagline: 'CLAUDE.md 分层规范 · /compact 省流 · 子代理并发 · 免费模型桥接',
    description:
      '系统梳理 Claude Code 在中大型仓库中的上下文纪律、只读子代理并发检索、Hook 门禁以及如何通过兼容网关低成本复刻同等体验。',
    articles: [
      {
        id: 'claude-compact-rules',
        seriesId: 'claude-series',
        chapter: '第 01 篇 · 上下文纪律',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: 'Claude Code 长会话防降智：CLAUDE.md 分层约定与 /compact 黄金时机',
        summary:
          '长对话越聊越蠢的根因是上下文污染。本文总结每完成一个独立子目标即执行 /compact 的实战节奏，并给出 CLAUDE.md 极简写法。',
        date: '2026-12-15',
        readMinutes: 7,
        tags: ['Claude Code', 'CLAUDE.md', '/compact'],
        cmd: 'npm i -g @anthropic-ai/claude-code',
        points: [
          '根目录 CLAUDE.md 控制在 120 行以内，只写架构约束、构建单测命令与反模式禁令，避免浪费首轮提示缓存。',
          '每个独立功能完成测试后立即执行 /compact 并指定保留决策要点，让下个任务在干净上下文中启动。',
          '把报错日志与长输出通过管道裁剪后再喂给代理，防止数万行堆栈冲垮有效指令。',
        ],
        checklist: [
          '建立目录级局部 CLAUDE.md 处理模块特殊规范',
          '为敏感操作（如 rm、git push --force）配置 PreToolUse Hook 拦截',
        ],
      },
      {
        id: 'claude-subagents',
        seriesId: 'claude-series',
        chapter: '第 02 篇 · 子代理并发',
        originType: 'curated',
        originLabel: '精选实践整理',
        title: '用只读 Subagents 并发探索陌生代码库：节省 70% 主会话上下文',
        summary:
          '主会话专注架构决策与代码修改，把跨目录符号检索与测试诊断委派给隔离子代理，主对话不再被上百个无关文件撑爆。',
        date: '2026-12-14',
        readMinutes: 6,
        tags: ['Subagents', '大仓库审计', '架构重构'],
        points: [
          '给探索型子代理仅授予只读工具权限，要求返回精炼的「文件路径 + 行号 + 核心符号」摘要。',
          '并发派发前端、后端与测试分析子代理，再由主代理统一合并重构计划。',
        ],
        checklist: [
          '限制子代理输出长度在 300 字以内，确保高信噪比',
        ],
      },
      {
        id: 'claude-free-bridge',
        seriesId: 'claude-series',
        chapter: '第 03 篇 · 零成本平替',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: '开源终端代理 + 国产免费 API：低成本复刻 Claude Code 研发体验',
        summary:
          '对比 OpenCode、Cline 与协议转换网关，实测挂载 DeepSeek-V4.1-Flash 与 Qwen3-Coder-Plus 后的真实改码成功率与速度。',
        date: '2026-12-12',
        readMinutes: 8,
        tags: ['OpenCode', 'DeepSeek', 'Qwen3-Coder'],
        cmd: 'export ANTHROPIC_BASE_URL=http://127.0.0.1:8787/anthropic',
        points: [
          '通过轻量协议转换层将 Anthropic Messages API 映射至 OpenAI 兼容免费端点，保留工具调用语义。',
          '复杂规划切高分推理模型，批量补单测与样式微调切国产免费 Flash 模型，月成本可压至接近 ¥0。',
        ],
        checklist: [
          '校验网关是否正确透传 tool_use 与 tool_result 字段',
        ],
      },
    ],
  },
  {
    id: 'codex-oss-series',
    name: 'Codex CLI、Pi 与 OpenHands 开源代理系列',
    shortName: 'Codex / 开源系列',
    tagline: '沙箱分级审批 · Pi 极简低延迟 · OpenHands 多仓回滚',
    description:
      '围绕开源可控的终端与沙箱编码代理，覆盖权限隔离、本地 Ollama 极速调优与 Docker 隔离运行环境。',
    articles: [
      {
        id: 'codex-sandbox-modes',
        seriesId: 'codex-oss-series',
        chapter: '第 01 篇 · 沙箱安全',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: 'Codex CLI 三档审批与沙箱隔离实战：如何放手改码又不怕误删文件',
        summary:
          '详解 suggest / auto-edit / full-auto 差异，结合 AGENTS.md 声明构建验证闭环，让编码代理既高效又可控。',
        date: '2026-12-15',
        readMinutes: 6,
        tags: ['Codex CLI', 'AGENTS.md', '沙箱隔离'],
        cmd: 'npm i -g @openai/codex && codex --approval-mode auto-edit',
        points: [
          '日常功能开发推荐 auto-edit：自动写入代码文件，但执行高风险 Shell 命令前仍弹出人工确认。',
          '在 AGENTS.md 固定写入单测与 Lint 命令，Codex 改完代码会自动跑测试自检并修复编译错误。',
        ],
        checklist: [
          '开启 Git 干净工作区检查后再运行全自动重构',
        ],
      },
      {
        id: 'pi-local-ollama',
        seriesId: 'codex-oss-series',
        chapter: '第 02 篇 · 极简低延迟',
        originType: 'curated',
        originLabel: '精选实践整理',
        title: 'Pi (pi-coding-agent) 四原语调优：搭配本地模型实现毫秒级响应',
        summary:
          '去掉臃肿万字系统提示词，只保留 read/write/edit/bash 四项核心工具，小参数本地模型也能稳准快。',
        date: '2026-12-13',
        readMinutes: 5,
        tags: ['Pi Agent', 'Ollama', '低延迟'],
        cmd: 'npm i -g @mariozechner/pi-coding-agent',
        points: [
          '精简系统提示词后，本地 14B–32B 量化模型的首字延迟和工具调用准确率显著高于重型框架。',
          '支持用 TypeScript 编写自定义钩子扩展，轻松接入私有知识库检索命令。',
        ],
        checklist: [
          '为本地模型开启 32K 以上上下文窗口避免工具返回截断',
        ],
      },
      {
        id: 'openhands-checkpoints',
        seriesId: 'codex-oss-series',
        chapter: '第 03 篇 · 容器沙箱',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: 'OpenHands 本地 Docker 沙箱部署：多仓库重构与检查点秒级回滚',
        summary:
          '把自主编程代理关进独立无根 Docker 容器中，支持浏览器回放与状态检查点，挂载免费 API 完成夜间异步修 Bug。',
        date: '2026-12-11',
        readMinutes: 7,
        tags: ['OpenHands', 'Docker', '异步编程'],
        cmd: 'docker pull ghcr.io/all-hands-ai/openhands:2.4.1',
        points: [
          '每个任务阶段自动打 Git 检查点，一旦重构跑偏可秒级回退而不污染主分支。',
          '搭配 4C8G 美西或本地主机运行，零宿主机文件误删风险。',
        ],
        checklist: [
          '限制容器出站网络白名单并挂载只读密钥文件',
        ],
      },
    ],
  },
  {
    id: 'multi-agent-series',
    name: '多 Agent 编排与免费平台选型系列',
    shortName: '编排与平台系列',
    tagline: 'Orca vs Dify vs LangGraph · Dify + MCP · 16 款免费平台横评',
    description:
      '面向团队和个人自动化场景，横向对比 Orca、Dify、LangGraph 等多代理编排体系，并汇总免费云端 Agent 平台实测入口。',
    articles: [
      {
        id: 'orca-dify-langgraph-matrix',
        seriesId: 'multi-agent-series',
        chapter: '第 01 篇 · 编排框架横评',
        originType: 'original',
        originLabel: 'FreeLLM 2026-12 深度对比',
        title: '多 Agent 编排工具横评：Orca vs Dify vs LangGraph 怎么选？附免费 API 接入对比',
        summary:
          '不要拿错工具干错活！从本地并行写代码（Orca）、可视化业务工作流（Dify）到代码级复杂状态机（LangGraph），一文讲清三者边界与免费模型接入方案。',
        date: '2026-12-16',
        readMinutes: 8,
        tags: ['Orca', 'Dify', 'LangGraph', '多Agent选型'],
        cmd: 'git clone https://github.com/langgenius/dify.git && cd dify/docker && cp .env.example .env && docker compose up -d',
        points: [
          'Orca 专精「本地软件工程与多路编码代理舰队」，优势在 Git Worktree 隔离、终端 CLI 混搭与飞书/Telegram 移动审批。',
          'Dify 专精「非编码业务工作流与企业知识库应用发布」，优势在可视化拖拉拽画布、开箱即用的 Web 对话入口与丰富 MCP 插件生态。',
          'LangGraph 专精「嵌入自有后端服务的确定性复杂状态机」，优势在细粒度状态持久化、循环重试控制与生产可观测性。',
          '三者均完美兼容 OpenAI 协议与 Gemini API，可直接挂载 DeepSeek-V4.1-Flash、Qwen3-Coder 与 Gemini 3.8 Flash 免费节点。',
        ],
        checklist: [
          '本地改仓库代码优先选 Orca，业务客服与知识库发布优先选 Dify',
          '需要深度嵌入生产微服务逻辑时再引入 LangGraph 代码编排',
          '统一在最底层网关做好免费 API 容灾，三套工具均可共用同一套免费模型池',
        ],
        sections: [
          {
            heading: '为什么选型老是踩坑？因为 Orca、Dify、LangGraph 根本不是一类工具！',
            paragraphs: [
              '最近很多读者在后台问：“现在 Orca 这么火，我之前搭的 Dify 工作流和 LangGraph 后端是不是要全部重写迁移过去？”——这其实是对多 Agent 生态最常见的一类误解。把这三款热度最高的工具放进同一个对比框里时，你会发现它们各自占据着完全不同的工程生态位。',
              '简单说：**Orca 是开发者桌面的“并行编码代理舰队指挥台”**，核心对象是你的本地 Git 仓库和终端 CLI；**Dify 是业务团队的“低代码可视化 AI 应用工坊”**，核心对象是文档知识库、表单审批和对外问答接口；而 **LangGraph 则是后端工程师的“代码级确定性状态图引擎”**，核心对象是嵌在生产微服务里的长周期业务逻辑。',
              '看清这一层定位差异，你就能立刻把精力花在刀刃上，既不盲目跟风迁移，也不会拿低代码画布去硬憋复杂的仓库代码重构。',
            ],
          },
          {
            heading: 'Orca vs Dify vs LangGraph 六大核心维度正面横评',
            paragraphs: [
              '我们在实际个人与中小团队项目里同时运行过这三套工具，下面这张选型决策表帮你 30 秒拍板：',
            ],
            table: {
              headers: ['对比维度', 'Orca (ADE 舰队)', 'Dify (可视化工作流)', 'LangGraph (状态图框架)'],
              rows: [
                ['核心目标用户', '个人全栈 / 研发工程师', '产品、运营与中小业务团队', '后端与 AI 平台架构师'],
                ['最擅长场景', '多分支并行改码、单测修复、本地 CLI 编排', '企业 FAQ 知识库、内容生产流、MCP 表单', '高可靠异步订单/风控/客服多步状态机'],
                ['上手与维护成本', '极低（装完即指挥本地 CLI）', '低（Docker Compose 一键启画布）', '中高（需编写 Python/TS 图节点代码）'],
                ['并发与隔离机制', '原生 Git Worktree 物理隔离', '工作流分支节点 + 队列并发', 'Checkpointer 数据库级状态持久化'],
                ['免费模型兼容性', '极佳（混搭 Gemini / Codex / 国产免费 API）', '极佳（内置硅基流动、百炼、智谱、Gemini 插件）', '极佳（任意标准 OpenAI/GenAI SDK）'],
              ],
            },
            bullets: [
              '组合使用最优雅：日常开发项目功能时，用 **Orca + Gemini CLI** 并行把代码和单测写完；项目上线后需要给内部同事提供知识库问答与定时简报时，用 **Dify** 15 分钟拖出一个网页应用；只有核心业务流需要强事务状态回溯时，才上 **LangGraph**。',
              '统一底层免费池：三套框架在底层全都能指向你自建的同一个免费模型聚合网关（Gemini 3.8 Flash + DeepSeek-V4.1-Flash + GLM-4.7-Flash），一次配置全栈复用。',
            ],
          },
          {
            heading: '一句话选型口诀与落地自检清单',
            paragraphs: [
              '如果你要指挥 AI 并行改你电脑里的真实代码库，直接用 **Orca**；如果你要快速给业务或自己搭一个带界面、带知识库和定时触发器的工作流应用，果断选 **Dify**；如果你要往线上核心微服务里塞一套严丝合缝、可审计回放的多步 Agent 状态机，请用 **LangGraph**。用对工具，效率立刻翻倍，且几乎不需要为多余的架构复杂度买单。',
            ],
            callout: '想深入看 Orca 的 Git Worktree 并发改码与飞书远控细节，可以直接切回上方「Orca 系列」查看完整 5 篇实操手册。',
          },
        ],
      },
      {
        id: 'dify-mcp-kb',
        seriesId: 'multi-agent-series',
        chapter: '第 02 篇 · 可视化工作流',
        originType: 'curated',
        originLabel: '精选实践整理',
        title: 'Dify 工作流引擎接入 MCP 工具链与私有本体知识库实战',
        summary:
          '无需手写复杂胶水代码，在 Dify 画布中直接串联免费 API 节点、条件分支与外部 MCP 查询工具。',
        date: '2026-12-12',
        readMinutes: 6,
        tags: ['Dify', 'MCP 插件', '工作流'],
        cmd: 'git clone https://github.com/langgenius/dify',
        points: [
          '利用 Dify 条件节点实现主备免费模型自动兜底切换。',
          '通过 HTTP / MCP 节点连接 Apache Jena Fuseki 或 SHACL 校验服务，提升业务问答确定性。',
        ],
        checklist: [
          '为工作流设置超时上限与失败兜底提示',
        ],
      },
      {
        id: 'free-agents-matrix',
        seriesId: 'multi-agent-series',
        chapter: '第 03 篇 · 免费平台盘点',
        originType: 'original',
        originLabel: 'FreeLLM 原创扩展',
        title: '16 款免费云端 Agent 平台横评：Manus、MiMo、CNB 等每日额度与适用场景',
        summary:
          '实测主流免费网页与云端沙箱 Agent 的每日额度、国内直连可用性与代码导出便利度，避免盲目注册踩坑。',
        date: '2026-12-15',
        readMinutes: 7,
        tags: ['免费 Agent', 'Manus', '平台横评'],
        points: [
          '通用调研与汇报类任务优先挑选带完整浏览器回放与文档导出的平台。',
          '涉及私有源码或敏感数据时，务必回到本地 CLI 或自建 OpenHands 沙箱执行。',
        ],
        checklist: [
          '下方目录可直接按标签筛选并直达 16 款核验免费 Agent 官网',
        ],
      },
    ],
  },
];

/**
 * All agent series: original 5 series / 22 articles
 * + 5 series / 15 articles added 2026-12-20
 * (Muse / AI IDE / open-source BYOK / domestic tools / AI builders).
 */
export const AGENT_SERIES: AgentSeries[] = [...BASE_AGENT_SERIES, ...AGENT_SERIES_EXTRA];

export interface OriginalEditorialPost {
  id: string;
  channel: PageId;
  subMenu: string;
  originType: ContentOriginType;
  originLabel: string;
  title: string;
  summary: string;
  date: string;
  readMinutes: number;
  tags: string[];
  preferredPhoto?: string;
  cmd?: string;
  points: string[];
}

export const ORIGINAL_HOME_POSTS: OriginalEditorialPost[] = [
  {
    id: 'orig-gemini-nosms',
    channel: 'agents',
    subMenu: 'cli-agents',
    originType: 'original',
    originLabel: 'FreeLLM 原创系列 · 待绑公众号',
    title: 'Gemini 账号与 CLI 避坑系列（一）：如何避免触发海外电话短信验证风控',
    summary:
      '系统复盘 Google 账号在开通 AI Studio 免费 Key 与使用 Gemini CLI 时的风控红线，给出干净出口、老号培育与本地网关复用方案。',
    date: '2026-12-16',
    readMinutes: 9,
    tags: ['Gemini', '防短信验证', 'Agent 系列'],
    cmd: 'npx https://github.com/google-gemini/gemini-cli',
    points: [
      '杜绝高污染共享代理池新注册即高频调用 API，优先使用已有长期活跃记录且开启 Passkey 的账号。',
      '通过固定低噪出口部署本地聚合网关，避免终端工具和网页端跨区跳变触发短信二次校验。',
      '在 Agent 中心可查看完整的 4 篇 Gemini 实战系列目录。',
    ],
  },
  {
    id: 'orig-model-eval-2026',
    channel: 'models',
    subMenu: 'all-offers',
    originType: 'original',
    originLabel: 'FreeLLM 实验室原创评测',
    title: '2026-12 最新免费大模型实测：剔除过期促销，6 款主力模型五维同题盲测',
    summary:
      '用 TypeScript AST 重构、中文 OWL 三元组抽取、多步 MCP 调用与 128K 冲突检索四道工程真题，实测 DeepSeek-V4.1-Flash、Gemini 3.8 Flash 等免费层真实水平。',
    date: '2026-12-16',
    readMinutes: 10,
    tags: ['免费模型评测', 'DeepSeek-V4.1', 'Gemini 3.8'],
    points: [
      '中文仓库编码首选 Qwen3-Coder-Plus 与 DeepSeek-V4.1-Flash（硅基流动等免费层），国内直连零阻力。',
      '百万上下文整仓审计与多模态理解首选 Gemini 3.8 Flash，极速路由摘要首选 Groq Llama-4-Scout。',
      '前往「模型与免费」可自由拖动五维权重滑块，生成适合自己业务场景的定制榜单。',
    ],
  },
  {
    id: 'orig-skill-ripple-lab',
    channel: 'skills',
    subMenu: 'verified-skills',
    originType: 'original',
    originLabel: 'FreeLLM 原创动效实测',
    title: '告别光秃秃的文字罗列：6 款亲测惊艳的交互动效与提效 Skill 实景拆解',
    summary:
      '我们亲手安装了水波纹物理扩散、流体微光玻璃、反 AI 味排版与 context-mode 压缩等高能 Skill，并在页面中直接做出可点击交互的真实动效演示。',
    date: '2026-12-15',
    readMinutes: 8,
    tags: ['Skill 实测', '水波纹动效', '前端美化'],
    cmd: 'npx skills add freellm/ui-ripple-shader-skill',
    points: [
      '视觉美化类 Skill 好不好用不能靠文字吹嘘，必须直接上手点击水波纹和拖动前后对比滑块验收。',
      'context-mode 上下文压缩 Skill 在真实报错日志与 DOM 抓取场景中实测减少 98.6% 无效 Token。',
    ],
  },
  {
    id: 'orig-inter-ontology',
    channel: 'ontology',
    subMenu: 'dynamic-graph',
    originType: 'original',
    originLabel: 'FreeLLM 知识库原创专题',
    title: '超越纯 RAG：多本体之间的跨领域映射（Inter-Ontology Alignment）实战',
    summary:
      '企业 AI 知识库不止是向量切片。本文拆解如何用 owl:equivalentClass、skos:exactMatch 与 SHACL 跨界约束打通模型能力本体、Agent 动作本体与业务实体本体。',
    date: '2026-12-15',
    readMinutes: 11,
    tags: ['跨本体映射', 'OWL 2', '知识库'],
    points: [
      '不同部门和系统往往维护独立的概念体系，直接硬合并会导致本体爆炸，应使用桥接映射层解耦。',
      '结合时空版本切片（validFrom / validTo），允许业务概念随版本演化而不破坏历史推理。',
    ],
  },
  {
    id: 'orig-hybrid-rag',
    channel: 'ontology',
    subMenu: 'semantic-stack',
    originType: 'original',
    originLabel: 'FreeLLM 知识库原创专题',
    title: 'Hybrid RAG + GraphRAG 工程手册：如何用轻量本体子图终结多跳检索幻觉',
    summary:
      '对比纯 Dense 向量、BM25 混合召回与「向量 + 语义子图」三套方案在否定条件、时间演进和跨文档关系题上的准确率差异。',
    date: '2026-12-14',
    readMinutes: 9,
    tags: ['GraphRAG', '混合检索', 'SHACL'],
    points: [
      '用 RDFS 轻量继承树替代重型人工词典，即可覆盖 80% 的多跳召回扩展需求。',
      '在回答生成前接入 SHACL 校验器，显著拦截数值越界和实体张冠李戴。',
    ],
  },
  {
    id: 'orig-vps-cn2-gateway',
    channel: 'vps',
    subMenu: 'route-lab',
    originType: 'original',
    originLabel: 'FreeLLM 网络实测原创',
    title: '年付 $29.9 VPS + RK3588 软路由：打造个人低延迟多模型聚合与 MCP 私有网关',
    summary:
      '实测 20 家官方模型 API 端点大陆直连往返 RTT，手把手演示东京 CN2 GIA 与 WireGuard / Tailscale 零公网暴露组网方案。',
    date: '2026-12-13',
    readMinutes: 7,
    tags: ['VPS 网关', 'CN2 GIA', 'RK3588'],
    cmd: 'docker run -d --name new-api --restart unless-stopped -p 3000:3000 -e TZ=Asia/Shanghai -v new-api-data:/data calciumion/new-api:latest',
    points: [
      '东京 CN2 GIA 晚高峰 RTT 稳定 38ms、丢包 0.1%，4GB 内存可同时常驻聚合网关与 SQLite-vec。',
      '通过 Tailscale 子网路由安全直连，无需将私有 API Key 或 MCP 端口暴露在公网上。',
    ],
  },
];

export function seriesArticleToBrief(article: SeriesArticle): BriefItem {
  return {
    id: article.id,
    code: article.chapter.slice(0, 6),
    cat: article.originLabel,
    meta: `${article.date} · 约 ${article.readMinutes} 分钟阅读`,
    title: article.title,
    summary: article.summary,
    cmd: article.cmd,
    url: article.externalUrl,
    points: [
      ...article.points,
      ...(article.checklist.length > 0
        ? [`实操自检清单：${article.checklist.join('；')}。`]
        : []),
    ],
  };
}

export function originalPostToBrief(post: OriginalEditorialPost, idx: number): BriefItem {
  return {
    id: post.id,
    code: String(idx + 1).padStart(2, '0'),
    cat: post.originLabel,
    meta: `${post.date} · 约 ${post.readMinutes} 分钟阅读`,
    title: post.title,
    summary: post.summary,
    cmd: post.cmd,
    points: post.points,
  };
}

export function filterUserOwnWeChatLinks(links: WeChatLinkEntry[]): WeChatLinkEntry[] {
  const THIRD_PARTY_ACCOUNTS = new Set(['Datawhale', '机器之心', '夕小瑶科技说', '新智元']);
  return links.filter((l) => !THIRD_PARTY_ACCOUNTS.has(l.sourceAccount.trim()));
}
