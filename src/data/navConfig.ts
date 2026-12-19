import type { PageId } from './portalData';

export interface SubMenuItem {
  id: string;
  label: string;
  desc: string;
  anchor: string;
  icon: string;
}

export interface NavItemConfig {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: string;
  subMenus: SubMenuItem[];
}

export const NAV_TREE: NavItemConfig[] = [
  {
    id: 'home',
    label: '建站工坊',
    shortLabel: '首页',
    icon: 'home',
    subMenus: [
      {
        id: 'site-builder',
        label: '4 步零基础建站选配台',
        desc: '选风格 · 挑特效 · 选模型 · 上线，一键生成 Prompt 与 PRD',
        anchor: 'section-site-builder',
        icon: 'tune',
      },
      {
        id: 'wechat-pool',
        label: '我的公众号与灵感专题',
        desc: '做站顺便读：自有公众号与 FreeLLM 原创扩展文章',
        anchor: 'section-wechat-pool',
        icon: 'rss_feed',
      },
      {
        id: 'free-board',
        label: '2026-12 模型实测 Top 5',
        desc: '剔除过期优惠后的最新可用免费模型速览',
        anchor: 'section-free-board',
        icon: 'neurology',
      },
      {
        id: 'github-radar',
        label: '高潜开源雷达',
        desc: '经手实测的开源 Skill 与工具追踪',
        anchor: 'section-github-radar',
        icon: 'radar',
      },
    ],
  },
  {
    id: 'models',
    label: '免费模型',
    shortLabel: '模型',
    icon: 'neurology',
    subMenus: [
      {
        id: 'benchmark-lab',
        label: '五维加权评测实验室',
        desc: '场景权重滑块 + 自定义实测榜单与个人记录',
        anchor: 'section-benchmark-lab',
        icon: 'tune',
      },
      {
        id: 'model-arena',
        label: '双模型盲测对比台',
        desc: '编码 / 中文长文 / 工具调用 / 逻辑推理直面 PK',
        anchor: 'section-model-arena',
        icon: 'compare',
      },
      {
        id: 'china-api',
        label: '国内免梯直连 API',
        desc: 'Intern-S2 / GLM-4.7-Flash / Qwen3 免梯核验',
        anchor: 'section-curated-models',
        icon: 'public',
      },
      {
        id: 'all-offers',
        label: '最新有效免费渠道',
        desc: '已自动过滤过期促销与需高价订阅的条目',
        anchor: 'section-offers-table',
        icon: 'apps',
      },
      {
        id: 'model-docs',
        label: '评测深度文档库',
        desc: '11 篇单模型深测、Gemini 4 与五维方法论文档',
        anchor: 'section-model-docs',
        icon: 'menu_book',
      },
    ],
  },
  {
    id: 'agents',
    label: 'AI 助手教程',
    shortLabel: 'Agent',
    icon: 'smart_toy',
    subMenus: [
      {
        id: 'cli-agents',
        label: 'Agent 专题系列库',
        desc: 'Gemini 防短信风控 / Claude Code / Codex / 沙箱多篇系列',
        anchor: 'section-cli-agents',
        icon: 'library_books',
      },
      {
        id: 'workflow-lab',
        label: '多智能体 DAG 编排',
        desc: '可视化工作流状态图与 YAML 导出',
        anchor: 'section-workflow-lab',
        icon: 'schema',
      },
      {
        id: 'featured-agents',
        label: '16 款免费 Agent 目录',
        desc: '按类型速查的免费 Agent 平台索引',
        anchor: 'section-featured-agents',
        icon: 'auto_awesome',
      },
    ],
  },
  {
    id: 'vps',
    label: '上线部署',
    shortLabel: '部署',
    icon: 'dns',
    subMenus: [
      {
        id: 'endpoint-latency',
        label: 'API 网关延迟实测',
        desc: '20 家模型服务商大陆直连 RTT 实测表',
        anchor: 'section-endpoint-latency',
        icon: 'speed',
      },
      {
        id: 'route-lab',
        label: '全球路由拓扑与脚本',
        desc: '东京 CN2 / 新加坡 / 美西 9929 网关部署',
        anchor: 'section-route-lab',
        icon: 'hub',
      },
      {
        id: 'vps-hardware',
        label: 'VPS 节点与边缘硬件',
        desc: '高性价比节点与 RK3588 / N100 软路由',
        anchor: 'section-vps-hardware',
        icon: 'router',
      },
    ],
  },
  {
    id: 'skills',
    label: '风格与特效',
    shortLabel: '特效',
    icon: 'extension',
    subMenus: [
      {
        id: 'verified-skills',
        label: '交互动效与特效展厅',
        desc: '六大视觉/滚动/SVG/提效分类，按需懒加载动态效果（64 款）',
        anchor: 'section-verified-skills',
        icon: 'auto_awesome',
      },
      {
        id: 'vibe-playground',
        label: '能玩的 AI 编程自学工坊',
        desc: '免登录 8 关沙盒玩懂 Token、Prompt、Vibe Coding、Git 与 GEO',
        anchor: 'section-vibe-playground',
        icon: 'sports_esports',
      },
      {
        id: 'mcp-config',
        label: 'MCP 协议配置模板',
        desc: 'Claude Code / Cursor / Gemini CLI 通用 JSON',
        anchor: 'section-mcp-config',
        icon: 'data_object',
      },
      {
        id: 'mcp-radar',
        label: '扩展 Skill 索引库',
        desc: '按需展开的已核验开源 Skills 补充目录',
        anchor: 'section-mcp-radar',
        icon: 'checklist',
      },
    ],
  },
  {
    id: 'ontology',
    label: 'AI 知识库',
    shortLabel: '知识库',
    icon: 'account_tree',
    subMenus: [
      {
        id: 'dynamic-graph',
        label: '跨本体映射与图谱',
        desc: '本体之间等价映射、时间切片推理与 SHACL 校验',
        anchor: 'section-dynamic-graph',
        icon: 'hub',
      },
      {
        id: 'rag-graphrag',
        label: 'RAG 与 GraphRAG 实战',
        desc: 'Hybrid 检索、本体约束问答与 Rerank 评测',
        anchor: 'section-rag-graphrag',
        icon: 'search_insights',
      },
      {
        id: 'semantic-stack',
        label: 'Agent 记忆与语义栈',
        desc: 'RDF 1.2 / OWL 2 / SHACL 与长期记忆分层',
        anchor: 'section-semantic-stack',
        icon: 'layers',
      },
      {
        id: 'kepu-series',
        label: '住院医嘱语义工程科普',
        desc: '静态 RDF → 运行态本体 → Agent 闭环 4 篇互动图解',
        anchor: 'section-medical-semantics',
        icon: 'school',
      },
      {
        id: 'wechat-archive',
        label: '公众号归档与 Prompt 库',
        desc: '自有公众号多媒资存储池与 12 套中文实战提示词',
        anchor: 'section-wechat-archive',
        icon: 'folder_special',
      },
    ],
  },
];

export function getNavConfig(page: PageId): NavItemConfig {
  return NAV_TREE.find((n) => n.id === page) || NAV_TREE[0];
}
