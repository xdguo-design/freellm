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
    label: '首页精选',
    shortLabel: '首页',
    icon: 'home',
    subMenus: [
      {
        id: 'wechat-pool',
        label: '公众号内容池',
        desc: '每日新增公众号文章、图片、视频链接聚合',
        anchor: 'section-wechat-pool',
        icon: 'rss_feed',
      },
      {
        id: 'wechat-daily',
        label: '每日 AI 日报',
        desc: '同步自 freellm.top 的公众号精选资讯',
        anchor: 'section-wechat-daily',
        icon: 'newspaper',
      },
      {
        id: 'free-board',
        label: '免费模型速览',
        desc: '81 条核验免费额度与高分榜',
        anchor: 'section-free-board',
        icon: 'neurology',
      },
      {
        id: 'github-radar',
        label: 'GitHub 每日雷达',
        desc: '每日高潜开源 Agent 与 Skill 雷达',
        anchor: 'section-github-radar',
        icon: 'radar',
      },
    ],
  },
  {
    id: 'models',
    label: '模型与免费',
    shortLabel: '模型',
    icon: 'neurology',
    subMenus: [
      {
        id: 'all-offers',
        label: '全部免费优惠 (81+)',
        desc: '按新鲜度与免费价值综合排序的核验资源',
        anchor: 'section-offers-table',
        icon: 'apps',
      },
      {
        id: 'free-api',
        label: '免费 API 额度',
        desc: 'Google AI Studio / Groq / OpenRouter 等',
        anchor: 'section-offers-table',
        icon: 'api',
      },
      {
        id: 'china-api',
        label: '国内直连免费 API',
        desc: '书生 / 智谱 / 百炼 / 硅基流动免梯直连',
        anchor: 'section-curated-models',
        icon: 'public',
      },
      {
        id: 'open-weights',
        label: '开源权重与编程模型',
        desc: 'DeepSeek / Qwen3 / Llama 4 本地与云端',
        anchor: 'section-offers-table',
        icon: 'code',
      },
      {
        id: 'curated-models',
        label: '官方核验参数库',
        desc: '29 款核验模型上下文、速率与官方端点',
        anchor: 'section-curated-models',
        icon: 'verified',
      },
    ],
  },
  {
    id: 'agents',
    label: 'Agent 中心',
    shortLabel: 'Agent',
    icon: 'smart_toy',
    subMenus: [
      {
        id: 'featured-agents',
        label: '精选免费 Agent (16)',
        desc: 'Manus / MiMo / CNB 等免费 Agent 目录',
        anchor: 'section-featured-agents',
        icon: 'auto_awesome',
      },
      {
        id: 'cli-agents',
        label: '主流 CLI Agent',
        desc: 'Codex / Claude Code / Gemini CLI / Pi / Orca',
        anchor: 'section-cli-agents',
        icon: 'terminal',
      },
      {
        id: 'workflow-lab',
        label: '工作流编排与模板',
        desc: '有向状态图 DAG 演示与 YAML 导出',
        anchor: 'section-workflow-lab',
        icon: 'schema',
      },
      {
        id: 'sandbox-deals',
        label: '云端沙箱与算力对比',
        desc: 'OpenHands / E2B / 自部署成本评测',
        anchor: 'section-sandbox-deals',
        icon: 'deployed_code',
      },
    ],
  },
  {
    id: 'vps',
    label: 'VPS 网络',
    shortLabel: 'VPS',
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
    label: 'Skill · MCP · Git',
    shortLabel: 'MCP',
    icon: 'extension',
    subMenus: [
      {
        id: 'verified-skills',
        label: '已核验 Skills 库 (98)',
        desc: '含 GitHub Stars、兼容工具与一键克隆',
        anchor: 'section-verified-skills',
        icon: 'checklist',
      },
      {
        id: 'mcp-radar',
        label: 'GitHub 雷达与 MCP 精选',
        desc: '每日新收录 MCP Server 与编码插件',
        anchor: 'section-mcp-radar',
        icon: 'bolt',
      },
      {
        id: 'mcp-config',
        label: 'MCP 协议配置模板',
        desc: 'Claude Desktop / Cursor / Cline 通用 JSON',
        anchor: 'section-mcp-config',
        icon: 'data_object',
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
        id: 'wechat-archive',
        label: '公众号文章 / 图 / 视频库',
        desc: '以公众号作为存储池的分类链接档案',
        anchor: 'section-wechat-archive',
        icon: 'folder_special',
      },
      {
        id: 'dynamic-graph',
        label: '动态本体图谱与推理',
        desc: 'RDF / RDFS / OWL 2 交互实验与公理模拟',
        anchor: 'section-dynamic-graph',
        icon: 'hub',
      },
      {
        id: 'semantic-stack',
        label: 'W3C 语义网技术栈',
        desc: 'RDF 1.2 / RDFS / OWL 2 / SHACL 详解',
        anchor: 'section-semantic-stack',
        icon: 'layers',
      },
      {
        id: 'prompt-library',
        label: '中文 Prompt 模板库',
        desc: '12 套源自 FreeLLM 的精选实战提示词',
        anchor: 'section-prompt-library',
        icon: 'description',
      },
    ],
  },
];

export function getNavConfig(page: PageId): NavItemConfig {
  return NAV_TREE.find((n) => n.id === page) || NAV_TREE[0];
}
