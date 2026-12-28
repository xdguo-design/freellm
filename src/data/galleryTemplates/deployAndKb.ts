import imgHomeVpsGateway from '../../assets/images/home_vps_gateway_1797573634820.jpg';
import imgCoverVpsGateway from '../../assets/images/cover_vps_gateway_1797399023237.jpg';
import imgAlpineDock from '../../assets/images/skill_alpine_twilight_dock_1797580584361.jpg';
import imgBiolumLiquid from '../../assets/images/skill_bioluminescent_liquid_1797580546035.jpg';
import imgWinterFrost from '../../assets/images/skill_winter_ice_frost_1797580582273.jpg';
import imgObsidianTitanium from '../../assets/images/skill_obsidian_titanium_1797580546563.jpg';
import imgCoverOntologyBridge from '../../assets/images/cover_ontology_bridge_1797399018106.jpg';
import imgCoverRagHybrid from '../../assets/images/cover_rag_hybrid_1797399022912.jpg';
import imgCoverSkillRipple from '../../assets/images/cover_skill_ripple_1797399020754.jpg';

export interface SjDeployHost {
  id: string;
  name: string;
  short: string;
  region: 'global' | 'cn';
  badge: string;
  quota: string;
  img: string;
  steps: string[];
  link: string;
}

export const SJ_DEPLOY_HOSTS: SjDeployHost[] = [
  {
    id: 'cf-pages',
    name: 'Cloudflare Pages',
    short: 'CF',
    region: 'global',
    badge: '境外出海首选 · 无限流量',
    quota: '不限带宽 · 无需绑卡',
    img: imgHomeVpsGateway,
    steps: [
      '注册 Cloudflare 免费账号（无需信用卡），进入 Workers & Pages。',
      '拖拽包含 index.html 的文件夹上传，或绑定 GitHub 仓库自动部署。',
      '绑定独立域名，免费开启自动 HTTPS、WAF 防刷与全球 Anycast 加速。',
    ],
    link: 'https://developers.cloudflare.com/pages/',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    short: 'VC',
    region: 'global',
    badge: '境外独立站 · 极速预览',
    quota: '100GB/月 · 免费 Hobby',
    img: imgCoverVpsGateway,
    steps: [
      '用 GitHub 账号登录 Vercel，一键导入前端仓库。',
      '每次提交代码自动生成独立预览链接，方便团队或客户验收。',
      '支持绑定独立域名，适合面向欧美与日韩的独立站与产品页。',
    ],
    link: 'https://vercel.com/docs',
  },
  {
    id: 'netlify',
    name: 'Netlify',
    short: 'NL',
    region: 'global',
    badge: '境外独立站 · 自带表单',
    quota: '100GB/月 · 含 100 条免费表单',
    img: imgAlpineDock,
    steps: [
      '打开 Netlify Drop，把打包目录拖进浏览器即可上线。',
      '在 form 标签加 data-netlify="true"，零后端代码收客户询盘。',
      '绑定自定义域名并开启免费 SSL 证书。',
    ],
    link: 'https://docs.netlify.com/',
  },
  {
    id: 'edgeone',
    name: 'EdgeOne Pages',
    short: 'EO',
    region: 'cn',
    badge: '中国大陆直连 · 极速',
    quota: '免费个人版 · 0 元',
    img: imgBiolumLiquid,
    steps: [
      '登录腾讯云 EdgeOne Pages 控制台，选择静态页面部署。',
      '上传单文件 HTML 或静态目录，国内访问延迟极低。',
      '正式商业独立站绑定已备案域名后，微信与国内浏览器打开极稳。',
    ],
    link: 'https://edgeone.ai/',
  },
  {
    id: 'gh-pages',
    name: 'GitHub Pages',
    short: 'GH',
    region: 'global',
    badge: '永久免费 · 老牌稳定',
    quota: '100GB/月 · 0 元',
    img: imgWinterFrost,
    steps: [
      '在 GitHub 新建公开仓库，推送源码与构建产物。',
      '进入 Settings → Pages，把 Source 切为 GitHub Actions。',
      '支持绑定独立域名并勾选 Enforce HTTPS。',
    ],
    link: 'https://docs.github.com/en/pages',
  },
  {
    id: 'solare-vps',
    name: 'Solare 免费 VPS',
    short: 'SOL',
    region: 'global',
    badge: '免费 KVM 服务器 · 无需绑卡手机号',
    quota: '1 核 · 5GB 内存 · 25GB 硬盘',
    img: imgHomeVpsGateway,
    steps: [
      '点下方链接用邮箱注册（这是本站邀请链接：你得 5 Sun，本站得 10 Sun），不用手机号、不用绑卡；每天签到攒 Sun，可换端口、备份、内存等配额。',
      '在创建页选 KVM VPS 节点装 Ubuntu，有 root 能 SSH，适合跑演示站、Docker 小服务和练手；节点满员时先排免费队列等空位。',
      '先看清限制：共享 IP + 分配端口，不能做代理 / VPN 出口；14 天不登录且没活动会被暂停、再过 7 天删除，重要数据自己备份，别只放这一份。',
    ],
    link: 'https://me.solare.cc/r/jd68ecqz',
  },
  {
    id: 'nas-local',
    name: '本地直开 / 家庭 NAS',
    short: 'NAS',
    region: 'cn',
    badge: '100% 私密 · 零外泄',
    quota: '无限制 · 纯本地',
    img: imgObsidianTitanium,
    steps: [
      '家庭相册或私密账本直接把 dist 存进电脑或群晖/飞牛 NAS。',
      '局域网内通过 Web Station 或浏览器直接打开，照片不上传第三方。',
      '如需外出访问，搭配 WireGuard / Tailscale 私人组网。',
    ],
    link: '',
  },
];

export interface SjDeployArticle {
  id: string;
  type: 'original' | 'external';
  tag: string;
  title: string;
  summary: string;
  content?: string[];
  url?: string;
}

export const SJ_DEPLOY_ARTICLES: SjDeployArticle[] = [
  {
    id: 'art-overseas',
    type: 'original',
    tag: 'FreeLLM 原创 · 出海实战',
    title: '境外独立站零成本出海：域名 + Cloudflare + 防刷全流程',
    summary: '拆解如何买批发价域名、配置全球 Anycast 节点、开启 WAF 与 Turnstile 防机器人。',
    content: [
      '域名选址：在 Cloudflare Registrar 或 Porkbun 购买 .com / .top 域名，按成本价续费。',
      '全球节点：将静态网页传到 Cloudflare Pages 或 Vercel，海外访客走最近边缘节点。',
      '安全护栏：开启 Always Use HTTPS、基础 WAF，表单挂载 Turnstile 免费验证码。',
      '收款方式：静态站直接外链 Stripe Payment Link 或 LemonSqueezy 结账页。',
    ],
  },
  {
    id: 'art-egress',
    type: 'original',
    tag: 'FreeLLM 原创 · 多国出口',
    title: '不同国家访客怎么选出口？国内直连 vs 欧美亚太分流指南',
    summary: '讲透中国大陆备案差异、东南亚新加坡节点选择，以及全球双线智能 DNS 解析。',
    content: [
      '只服务国内用户：优先 EdgeOne Pages，配合已备案域名保证微信与运营商秒开。',
      '主打欧美与东南亚：使用 Cloudflare Pages / Vercel，开启 Brotli 压缩与 HTTP/3。',
      '国内外兼顾：使用分区智能 DNS，境内走国内 CDN，境外走全球边缘节点。',
    ],
  },
  {
    id: 'art-security',
    type: 'original',
    tag: 'FreeLLM 原创 · 安全策略',
    title: '纯静态网站安全红线：API Key 隔离、CSP 与零信任密码锁',
    summary: '为什么不能把 Key 写进前端 HTML？如何用 Workers 中转和 Access 给家庭相册加锁。',
    content: [
      '前端源码全公开，任何写在页面里的密钥都会被查看源代码发现，务必放服务端环境变量中转。',
      '在托管平台响应头配置 Content-Security-Policy，限制未授权外部脚本执行。',
      '家庭纪念页或内部工具可用 Cloudflare Access 设置指定邮箱验证码登录。',
    ],
  },
  {
    id: 'ext-cf-pages',
    type: 'external',
    tag: '官方外链 · Cloudflare',
    title: 'Cloudflare Pages 官方文档：自定义域名与 WAF 安全配置',
    summary: '覆盖 Git 自动部署、拖拽上传、自定义域名绑定与 Turnstile 接入。',
    url: 'https://developers.cloudflare.com/pages/',
  },
  {
    id: 'ext-vercel',
    type: 'external',
    tag: '官方外链 · Vercel',
    title: 'Vercel 部署手册：预览分支、环境变量与全球加速',
    summary: '了解如何从 GitHub 一键部署前端与全栈应用并管理域名证书。',
    url: 'https://vercel.com/docs',
  },
  {
    id: 'ext-edgeone',
    type: 'external',
    tag: '官方外链 · EdgeOne',
    title: '腾讯云 EdgeOne Pages 静态托管与国内加速指引',
    summary: '适合国内访问场景的免费托管与域名解析接入指南。',
    url: 'https://edgeone.ai/',
  },
];

export interface SjKbTerm {
  id: string;
  category: 'ontology' | 'rag' | 'build';
  tag: string;
  title: string;
  summary: string;
  detail: string[];
}

export const SJ_KB_TERMS: SjKbTerm[] = [
  {
    id: 'ontology',
    category: 'ontology',
    tag: 'Ontology · 本体建模',
    title: '本体 (Ontology)',
    summary: '给知识库画一张“概念、属性与关系”的骨架图，让 AI 分清谁是谁、谁管谁。',
    detail: [
      '如果普通知识库是一堆散落的书页，本体就是整座图书馆的分类法与人物关系图，明确定义“产品—属于—系列”“合同—关联—客户”。',
      '加上本体约束后，系统知道先按部门/实体过滤，再找对应条款，避免张冠李戴。',
      '实战中先梳理 10~20 个核心业务实体和 5 种高频关系就足够好用。',
    ],
  },
  {
    id: 'graphrag',
    category: 'ontology',
    tag: 'Knowledge Graph / GraphRAG',
    title: '知识图谱与 GraphRAG',
    summary: '把文档里的实体和关系连成网，专治“跨多份文件总结”和“多跳推理”问题。',
    detail: [
      '普通 RAG 像按页码翻书；GraphRAG 像侦探用红线把人名、公司、时间线连起来，一眼看穿全局脉络。',
      '适合法务合同审查、供应链影响分析、研发故障根因定位等跨文档串联场景。',
      '建议普通问答走混合检索，复杂多跳推理才上 GraphRAG 以控制 Token 成本。',
    ],
  },
  {
    id: 'hybrid-rag',
    category: 'rag',
    tag: 'Hybrid Search + Rerank',
    title: '混合检索与重排 (Rerank)',
    summary: '关键词精确匹配 + 向量语义召回 + 精排模型打分，企业 RAG 提准的黄金组合。',
    detail: [
      '搜产品型号或错误码时单靠向量容易漂移，叠加 BM25 关键词检索才能精准命中。',
      '双路召回捞出 30 条候选片段后，再用 Reranker 精读打分挑 Top-5 喂给大模型，准确率提升明显。',
    ],
  },
  {
    id: 'chunking',
    category: 'rag',
    tag: 'Parsing & Chunking',
    title: '文档解析与语义切片',
    summary: '把 PDF、Word 和复杂表格无损转成 Markdown 并按段落完整切分，决定 RAG 上限。',
    detail: [
      '优先用 MinerU 或 Docling 做版面还原，避免合并单元格表格列串行。',
      '切片时采用父子索引（Parent-Child）：小块负责精准命中，大块提供完整上下文。',
    ],
  },
  {
    id: 'ragas',
    category: 'rag',
    tag: 'RAGAs · 质量评测',
    title: '黄金测试集与 RAG 评测',
    summary: '上线前用 50~100 条真实问题量化检查“找没找对”和“有没有瞎编”。',
    detail: [
      '重点关注三大指标：上下文召回率、答案忠实度、答案相关性。',
      '每次调整切片大小、换 Embedding 模型或改提示词，都用黄金测试集回归。',
    ],
  },
  {
    id: 'prd-design',
    category: 'build',
    tag: 'PRD.md / DESIGN.md',
    title: '需求说明书 & 装修设计图',
    summary: 'PRD 写清“网站有什么功能”，DESIGN 写清“用什么颜色和字体”，AI 就不会写歪。',
    detail: [
      '在 FreeLLM 画廊选好模板与感觉调音台后，本质就是在自动生成结构化的产品与视觉规范。',
      '把规范交给 Trae、Cursor 或 DeepSeek，AI 就能严格按色板、字体和排版生成。',
    ],
  },
  {
    id: 'skill-prompt',
    category: 'build',
    tag: 'Skill 局部提示词',
    title: '可插拔的局部特效积木',
    summary: '只负责页面指定部位的动效（如水滴波纹、飞机镂空），不破坏整体布局。',
    detail: ['先用起飞包锁住页面结构，再套用锁定部位的 Skill 提示词，既精致又稳定。'],
  },
  {
    id: 'context-token',
    category: 'build',
    tag: 'Token & 上下文窗口',
    title: 'AI 一次能记住的字数',
    summary: '上下文越大，AI 一次能读完的文件越长；精简清晰的指令比塞一整本书更稳。',
    detail: ['文本过长时中间信息容易被忽略（Lost in the Middle），这正是需要 RAG 精准检索的原因。'],
  },
  {
    id: 'api-security',
    category: 'build',
    tag: 'API Key & 静态托管',
    title: '电子钥匙与零成本静态站',
    summary: 'API Key 绝不能写进公开 HTML；纯静态网页传到 Cloudflare Pages 即可免费全球访问。',
    detail: ['如需调用大模型 API，必须通过服务端路由或 Cloudflare Workers 环境变量中转。'],
  },
];

export const SJ_KB_ARTICLES = [
  {
    id: 'art-ontology-kb',
    badge: 'FreeLLM 原创 · 本体与图谱',
    cover: imgCoverOntologyBridge,
    title: '本体 (Ontology) 与知识图谱：为什么企业知识库不能只靠切块？',
    desc: '拆解文档切片局限，教你用轻量级领域本体解决同名歧义、跨文档关联与权限口径混乱。',
    paragraphs: [
      '只把 PDF 扔进向量库切块，常把废止报价和最新条款混答。',
      '用一张轻量表定义核心实体、标准属性（生效日期/密级/部门）与关系，把标签写进向量 Metadata 先过滤再召回，准确率立刻跃升。',
    ],
  },
  {
    id: 'art-rag-choice',
    badge: 'FreeLLM 原创 · RAG 选型',
    cover: imgCoverRagHybrid,
    title: 'RAG 选型避坑指南：Dify、RAGFlow 还是自建 Qdrant + BGE-M3？',
    desc: '对比开源开箱即用平台与自研技术栈的维护成本、表格解析能力与适用团队规模。',
    paragraphs: [
      '快速验证与工作流编排选 Dify；复杂 PDF 表格与扫描件选 RAGFlow；高并发强权限定制选 Qdrant + BGE-M3 自研服务。',
    ],
  },
  {
    id: 'art-enterprise-rollout',
    badge: 'FreeLLM 原创 · 企业级落地',
    cover: imgCoverSkillRipple,
    title: '企业级知识库从 0 到 1 落地清单：数据治理、ACL 权限与 RAGAs 评测',
    desc: '从高频单场景切入，覆盖清洗、权限隔离、强制原文溯源到上线后持续评测的 SOP。',
    paragraphs: [
      '先挑高频有标准答案的场景切入（如 IT 报修 / HR 制度 / 售后工单）。',
      '强制每句带原文出处溯源，低于置信阈值直接拒答；用 50 条黄金测试集定期回归。',
    ],
  },
];
