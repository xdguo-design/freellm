import type { PageId } from '../data/portalData';
import { SJ_TEMPLATES } from '../data/sjGalleryData';
import { getTemplateDetail } from '../data/sjTemplateDetails';
import {
  TESTED_SKILL_SHOWCASES,
  WATER_RIPPLE_SHOWCASE,
  type TestedSkillShowcase,
} from '../data/skillShowcases';
import {
  CREATION_UNIVERSES,
  FEATURE_BLOCKS,
  getThemeById,
  THEME_UNIVERSE,
  type CreationUniverseId,
  type FontPersonalityId,
  type LayoutDensityId,
  type MotionLevelId,
} from '../data/themeUniverse';

export type RecipeAgentId =
  | 'gemini-cli'
  | 'cursor'
  | 'claude-code'
  | 'antigravity'
  | 'opencode';

export type RecipeStorageId =
  | 'local-browser'
  | 'github-json'
  | 'cloud-free'
  | 'self-hosted-nas';

export type PublishModeId = 'local-only' | 'public-web' | 'private-home';

export type RecipeDeployId =
  | 'github-pages'
  | 'cloudflare-pages'
  | 'vercel'
  | 'free-vps'
  | 'home-nas'
  | 'vps-caddy';

export interface SiteRecipeState {
  creationType: CreationUniverseId;
  siteName: string;
  siteGoal: string;
  themeId: string;
  paletteIndex: number;
  fontStyle: FontPersonalityId;
  density: LayoutDensityId;
  motionLevel: MotionLevelId;
  skillSlugs: string[];
  blockIds: string[];
  agentId: RecipeAgentId;
  storageId: RecipeStorageId;
  publishMode: PublishModeId;
  deployId: RecipeDeployId;
  completedWizardSteps: string[];
  selectedTemplateId?: string;
  selectedTemplateTitle?: string;
  /** Beginner quick-fill personalization fields */
  creatorName?: string;
  contactInfo?: string;
  keyHighlights?: string;
}

export interface RecipeAgentOption {
  id: RecipeAgentId;
  name: string;
  modelPair: string;
  tag: string;
  summary: string;
  installHint: string;
  guidePage: PageId;
  guideSubMenu: string;
}

export interface StorageOption {
  id: RecipeStorageId;
  name: string;
  badge: string;
  cost: string;
  summary: string;
  bestFor: string;
  pros: string;
  caveat: string;
  recommendedFor: CreationUniverseId[];
}

export interface RecipeDeployOption {
  id: RecipeDeployId;
  name: string;
  level: string;
  cost: string;
  summary: string;
  steps: string[];
  guideAnchor: string;
}

export interface FreeVpsProviderItem {
  id: string;
  name: string;
  tierType: '永久免费' | '限时试用';
  specs: string;
  costNote: string;
  cardReq: string;
  pros: string;
  pitfalls: string;
  officialUrl: string;
}

export interface WizardStepItem {
  id: string;
  title: string;
  desc: string;
  cmd?: string;
}

export interface CompanionArticleSuggestion {
  id: string;
  tag: string;
  title: string;
  reason: string;
  page: PageId;
  subMenu: string;
  anchor: string;
}

export interface RecipeWarning {
  level: 'info' | 'warn';
  message: string;
}

export const COMMUNITY_CONTACT = {
  wechatAccountName: 'FreeLLM 零基础 AI 造物社',
  wechatHint: '微信搜一搜关注公众号，回复「起飞包」领取最新模板与避坑指南',
  email: 'hello@freellm.top',
  groupTitle: '新手共创微信交流群',
  groupNote: '晒出你的第一个 AI 作品、互抄好主题、遇到 GitHub 或免费 VPS 报错直接群里问。',
  githubUrl: 'https://github.com',
};

export const RECIPE_STORAGE_KEY = 'freellm_site_recipe_v3_1';

export const FONT_LABELS: Record<FontPersonalityId, string> = {
  modern: '理性现代黑体',
  serif: '温润人文衬线',
  rounded: '圆润亲和圆体',
  mono: '极客等宽字符',
};

export const DENSITY_LABELS: Record<LayoutDensityId, string> = {
  airy: '留白呼吸型',
  balanced: '均衡标准型',
  compact: '信息丰富型',
};

export const MOTION_LABELS: Record<MotionLevelId, string> = {
  calm: '稳重克制',
  smooth: '丝滑灵动',
  lively: '活力炫酷',
};

export const STORAGE_OPTIONS: StorageOption[] = [
  {
    id: 'local-browser',
    name: '纯浏览器本地（localStorage）',
    badge: '零账号 · 打开即用',
    cost: '¥0 永久免费',
    summary: '数据存在用户自己手机/电脑浏览器里，不用注册任何数据库后台。',
    bestFor: '小工具、番茄钟、打卡清单、单机小游戏、草稿配置',
    pros: '隐私强、速度飞快、永远不会因为云端欠费挂掉',
    caveat: '换一台设备或清浏览器缓存后不会自动同步',
    recommendedFor: ['tool-game', 'kids-edu'],
  },
  {
    id: 'github-json',
    name: 'GitHub 仓库 JSON / Markdown 文件',
    badge: '免费托管 · 版本可控',
    cost: '¥0 永久免费',
    summary: '文章、照片清单、作品列表直接存成 GitHub 里的轻量文件，改完自动更新网页。',
    bestFor: '个人 IP 主页、博客/公众号合集、作品集展示',
    pros: '自带历史记录不怕误删，跟静态部署无缝衔接',
    caveat: '不适合高频多人实时留言或大量高清原图',
    recommendedFor: ['personal-ip', 'content-garden'],
  },
  {
    id: 'cloud-free',
    name: 'Firebase / Supabase 免费云端',
    badge: '多人同步 · 带登录',
    cost: '¥0 免费额度充足',
    summary: '几分钟开通真正的云数据库和账号登录，手机电脑实时同步。',
    bestFor: '聚会弹幕祝福、活动报名表单、商业官网留言、亲友共用相册',
    pros: '免自己运维服务器，支持实时更新和权限控制',
    caveat: '需要按向导配置一次安全规则，防止别人乱改数据',
    recommendedFor: ['business'],
  },
  {
    id: 'self-hosted-nas',
    name: '自有数据库 / 家庭 NAS 私有硬盘',
    badge: '隐私最高 · 完全自主',
    cost: '¥0（用家里设备）或 VPS 费用',
    summary: '照片和重要记忆只存自家硬盘或独立服务器，不上传公共云。',
    bestFor: '宝宝成长纪念馆、家族家谱、对数据主权要求高的项目',
    pros: '容量大、不怕平台改规则，家人内网访问飞快',
    caveat: '需要一点点本地配置或配合免费/付费 VPS 转发',
    recommendedFor: ['family-fun'],
  },
];

export const PUBLISH_MODES: Array<{
  id: PublishModeId;
  label: string;
  desc: string;
  recommendedDeploy: RecipeDeployId;
}> = [
  {
    id: 'public-web',
    label: '要发布到公网（生成网址）',
    desc: '发给朋友圈、客户或全网访问，推荐 GitHub + 免费托管或免费 VPS。',
    recommendedDeploy: 'cloudflare-pages',
  },
  {
    id: 'private-home',
    label: '仅家人内网 / 私密看',
    desc: '宝宝相册、家族故事不公开收录，推荐放家庭 NAS 或加访问密码。',
    recommendedDeploy: 'home-nas',
  },
  {
    id: 'local-only',
    label: '先只在自己电脑玩',
    desc: '练手或离线小工具，先跑通本地预览，随时再决定上线。',
    recommendedDeploy: 'github-pages',
  },
];

export const RECIPE_AGENTS: RecipeAgentOption[] = [
  {
    id: 'gemini-cli',
    name: 'Gemini CLI / AI Studio',
    modelPair: 'Gemini 4 Hydrogen / 3.8 Flash',
    tag: '免费额度高 · 上手最快',
    summary: '适合零基础第一次用 AI 开发：长上下文一次看懂全盘，直接出可运行作品。',
    installHint: 'npx https://github.com/google-gemini/gemini-cli',
    guidePage: 'agents',
    guideSubMenu: 'cli-agents',
  },
  {
    id: 'cursor',
    name: 'Cursor 编辑器',
    modelPair: 'Qwen3-Coder / DeepSeek-V4.1',
    tag: '所见即所得 · 改细节直观',
    summary: '可视化边看效果边用中文微调，适合不喜欢黑框命令行的创作者。',
    installHint: '下载 Cursor Desktop，按「分步 Prompt」逐段粘贴执行',
    guidePage: 'models',
    guideSubMenu: 'china-api',
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    modelPair: 'Claude / DeepSeek-V4.1 兼容',
    tag: '前端审美强 · 整站稳',
    summary: '对设计 Tokens、排版留白和动效红线遵守极严格，适合精品官网与作品集。',
    installHint: 'npm install -g @anthropic-ai/claude-code',
    guidePage: 'agents',
    guideSubMenu: 'cli-agents',
  },
  {
    id: 'antigravity',
    name: 'Antigravity / 托管代理',
    modelPair: '多步骤自动规划',
    tag: '自动执行 · 少折腾',
    summary: '直接贴入 PRD 与分步剧本，自动建文件、装依赖、跑通打包构建。',
    installHint: '新建空白项目，完整粘贴起飞包中的「01 PRD + 02 分步剧本」',
    guidePage: 'agents',
    guideSubMenu: 'workflow-lab',
  },
  {
    id: 'opencode',
    name: 'OpenCode / Cline + 开源模型',
    modelPair: 'GLM-4.7-Flash / Intern-S2',
    tag: '国内免梯直连 · 零预算',
    summary: '无需绑卡与翻墙，使用国内免费直连 API 就能稳定造出个人站与小工具。',
    installHint: '配置 OpenAI 兼容 Base URL 为国内免梯端点后粘贴启动',
    guidePage: 'models',
    guideSubMenu: 'china-api',
  },
];

export const RECIPE_DEPLOYS: RecipeDeployOption[] = [
  {
    id: 'cloudflare-pages',
    name: 'Cloudflare Pages',
    level: '新手首选 · 全球加速',
    cost: '¥0 免费额度充足',
    summary: '推上 GitHub 自动上线，免费 HTTPS、国内访问稳，绑自定义域名最省心。',
    steps: [
      '把项目代码推送到 GitHub 新建仓库（公开或私有均可）。',
      '打开 Cloudflare → Workers & Pages → 创建并连接该 GitHub 仓库。',
      '构建命令填 `npm run build`，输出目录填 `dist`，等待约 1 分钟上线。',
      '（可选）在 Custom Domains 绑定域名，自动签发 HTTPS 证书。',
    ],
    guideAnchor: 'section-route-lab',
  },
  {
    id: 'github-pages',
    name: 'GitHub Pages',
    level: '零额外账号 · 纯静态',
    cost: '¥0 永久免费',
    summary: '上传 GitHub 就能直接变成公开网址，最适合作品集、纪念页与小游戏。',
    steps: [
      '在 `vite.config.ts` 中配置 `base: "./"`，防止子路径资源 404。',
      '新建 `.github/workflows/deploy.yml` 自动打包并上传 `dist/`。',
      '打开仓库 Settings → Pages，把 Source 切为 GitHub Actions。',
      '等待绿灯完成后，用 `https://<用户名>.github.io/<仓库名>/` 访问。',
    ],
    guideAnchor: 'section-route-lab',
  },
  {
    id: 'vercel',
    name: 'Vercel 一键托管',
    level: '最省心 · 预览链接快',
    cost: '¥0 个人版免费',
    summary: '每次改动自动生成手机可打开的预览链接，适合边改边发给朋友看。',
    steps: [
      '用 GitHub 账号登录 Vercel，点击 Add New Project 导入仓库。',
      '系统自动识别 Vite / Next.js，保持默认配置直接点 Deploy。',
      '约 45 秒获得 `*.vercel.app` 在线网址，手机点开就能体验。',
      '国内访客建议随后在 Domains 绑定自定义域名提升稳定性。',
    ],
    guideAnchor: 'section-endpoint-latency',
  },
  {
    id: 'free-vps',
    name: '免费 VPS（Oracle / GCP）',
    level: '进阶白嫖 · 可挂后端',
    cost: '¥0（需信用卡验证）',
    summary: '利用 Oracle Cloud 或 Google Cloud 永久免费额度运行全栈网站与工具。',
    steps: [
      '优先申请 Oracle Cloud Always Free（Arm 2 OCPU / 12GB 内存 / 200GB 硬盘）。',
      '用干净网络与标准 Visa/Mastercard 注册，避开代理 IP 触发风控。',
      '连接 SSH 后一键安装 Caddy，把 `dist/` 传到 `/var/www/site` 自动签发 HTTPS。',
      '给实例保持合理轻负载并定期备份数据，防止闲置回收。',
    ],
    guideAnchor: 'section-vps-hardware',
  },
  {
    id: 'home-nas',
    name: '家庭局域网 / NAS 私有乐园',
    level: '隐私至上 · 家里专属',
    cost: '¥0 用家里旧电脑/NAS',
    summary: '专为宝宝相册、家族家谱、私人纪念馆设计，数据只留自家硬盘不公开上云。',
    steps: [
      '本地运行 `npm run build` 生成纯静态 `dist/` 文件夹。',
      '把 `dist/` 放进群晖 / 飞牛 / 软路由 Nginx 静态目录。',
      '在外地访问可配 Tailscale / ZeroTier 组私密内网，不暴露公网端口。',
      '给爸妈手机桌面添加快捷图标，点开就是专属家庭娱乐乐园。',
    ],
    guideAnchor: 'section-vps-hardware',
  },
  {
    id: 'vps-caddy',
    name: '付费优化 VPS（东京/美西）',
    level: '稳定直连 · 商业可控',
    cost: '约 $25–$45/年',
    summary: '适合需要独立后端、数据库或国内 CN2 / 9929 优化线路的正式项目。',
    steps: [
      '参考站内 RTT 实测选购东京 CN2 / 美西 AS9929 VPS。',
      '安装 Docker 与 Caddy，配置自动续期 SSL 证书。',
      '将构建好的 `dist/` 同步至 `/var/www/site` 并启用静态托管。',
      '绑定 DNS A 记录并配置备份与监控告警。',
    ],
    guideAnchor: 'section-vps-hardware',
  },
];

export const GITHUB_UPLOAD_STEPS: WizardStepItem[] = [
  {
    id: 'gh-1',
    title: '第 1 步：在 GitHub 免费建一个新仓库',
    desc: '登录 github.com → 点右上角「+」→ New repository，取个英文短名（如 my-first-site），不要勾选初始化 README，点 Create。',
  },
  {
    id: 'gh-2',
    title: '第 2 步：在项目目录初始化并保存第一版',
    desc: '在你的项目文件夹打开终端，依次复制下面 3 行回车（先把全部代码打包进本地仓库）。',
    cmd: 'git init\ngit add .\ngit commit -m "first site launch"',
  },
  {
    id: 'gh-3',
    title: '第 3 步：一键上传到刚才建的 GitHub 仓库',
    desc: '把命令里的「你的用户名」和「my-first-site」换成自己的，回车完成上传。',
    cmd: 'git branch -M main\ngit remote add origin https://github.com/你的用户名/my-first-site.git\ngit push -u origin main',
  },
  {
    id: 'gh-4',
    title: '第 4 步：开启免费静态网站发布（GitHub Pages / Cloudflare）',
    desc: '最省心：去 Cloudflare Pages 或 Vercel 点「连接 GitHub 仓库」，构建命令填 npm run build、输出目录填 dist；想零额外账号就打开仓库 Settings → Pages → Source 选 GitHub Actions。',
    cmd: 'npm run build',
  },
];

export const FREE_VPS_GUIDE: FreeVpsProviderItem[] = [
  {
    id: 'oracle-free',
    name: 'Oracle Cloud Always Free',
    tierType: '永久免费',
    specs: 'Arm 2 OCPU · 12GB 内存 · 200GB 硬盘 · 10TB/月流量',
    costNote: '账户存续期内长期 $0（同类别配置最强）',
    cardReq: '需 Visa/Mastercard 信用卡做小额预授权校验',
    pros: '规格极大，跑个人官网 + Docker + 轻数据库 + 家庭工具绰绰有余。',
    pitfalls: '热门区域常报「Out of Capacity」缺货；风控极严，勿开代理 IP 注册；实例长期完全闲置可能被回收。',
    officialUrl: 'https://www.oracle.com/cloud/free/',
  },
  {
    id: 'gcp-free',
    name: 'Google Cloud e2-micro',
    tierType: '永久免费',
    specs: '2 共享 vCPU · 1GB 内存 · 30GB 磁盘（限美区）',
    costNote: '算力永久免费，但外部 IPv4 约 $3.6/月计费坑',
    cardReq: '需国际信用卡验证',
    pros: '大厂稳定，适合做轻量定时任务、纯静态或小接口练习。',
    pitfalls: '1GB 内存较紧张，跑重型项目易卡死；若要严格 $0 需注意 IPv4 地址计费规则。',
    officialUrl: 'https://cloud.google.com/free',
  },
  {
    id: 'aws-trial',
    name: 'AWS Free Tier',
    tierType: '限时试用',
    specs: '每月 750 小时 t2/t3.micro · 30GB 存储',
    costNote: '仅新号前 6–12 个月免费，到期恢复按量收费',
    cardReq: '必须绑定信用卡',
    pros: '文档丰富，适合练手企业级云架构或短期项目演示。',
    pitfalls: '不是永久免费！务必第一时间设置 $1 账单告警，到期前记得停机销毁防止误扣费。',
    officialUrl: 'https://aws.amazon.com/free/',
  },
  {
    id: 'azure-trial',
    name: 'Microsoft Azure',
    tierType: '限时试用',
    specs: '750 小时 B 系列小机 + $200 试用金（30 天）',
    costNote: '小机免费期 12 个月，到期停止免费',
    cardReq: '需信用卡与手机号验证',
    pros: '与 GitHub 生态集成顺滑，适合短期实验。',
    pitfalls: '同样属于限时试用，不建议长期放忘记关的家庭纪念站。',
    officialUrl: 'https://azure.microsoft.com/free/',
  },
];

export const FREE_VPS_DEPLOY_STEPS: WizardStepItem[] = [
  {
    id: 'vps-1',
    title: '第 1 步：登录免费 VPS 并安装 Caddy（自动 HTTPS）',
    desc: '在服务器控制台拿到公网 IP 后通过 SSH 连上，安装轻巧零配置的 Caddy 网页服务。',
    cmd: 'sudo apt update && sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl\nsudo apt install -y caddy',
  },
  {
    id: 'vps-2',
    title: '第 2 步：把本地打包好的 dist 传上服务器',
    desc: '先在本机运行 npm run build，再用 scp 一行命令传到服务器目录。',
    cmd: 'npm run build\nscp -r dist/* root@你的VPS公网IP:/var/www/site/',
  },
  {
    id: 'vps-3',
    title: '第 3 步：配置域名并自动开启 HTTPS 安全锁',
    desc: '把域名 DNS A 记录指向你的 VPS IP，写入下面配置并重载 Caddy，自动申请并续期证书。',
    cmd: 'echo "你的域名.com {\n  root * /var/www/site\n  try_files {path} /index.html\n  file_server\n}" | sudo tee /etc/caddy/Caddyfile\nsudo systemctl reload caddy',
  },
];

export const CURATED_RECIPE_SKILL_SLUGS: string[] = [
  'ui-water-ripple',
  'border-beam-spotlight',
  'aurora-mesh-stage',
  'bento-modular-telemetry',
  'focus-blur-text-reveal',
  'dynamic-flip-words',
  'magnetic-constellation',
  'interactive-confetti-burst',
  'sticky-card-stack',
  'horizontal-marquee-infinite',
  'scroll-progress-hairline',
  'wechat-svg-envelope-reveal',
];

export const DEFAULT_SITE_RECIPE: SiteRecipeState = {
  creationType: 'personal-ip',
  siteName: '我的创意主页',
  siteGoal: '用清晰的排版与柔和动效，展示我的作品、想法与联系方式，手机与电脑打开都舒适流畅。',
  themeId: 'ip-swiss-advisor',
  paletteIndex: 0,
  fontStyle: 'modern',
  density: 'airy',
  motionLevel: 'smooth',
  skillSlugs: [],
  blockIds: ['dark-toggle', 'booking-form', 'faq-accordion'],
  agentId: 'gemini-cli',
  storageId: 'github-json',
  publishMode: 'public-web',
  deployId: 'cloudflare-pages',
  completedWizardSteps: [],
};

export type AnySkillMeta = Omit<TestedSkillShowcase, 'demoKind'>;

export function getAllSkillMetas(): AnySkillMeta[] {
  return [WATER_RIPPLE_SHOWCASE, ...TESTED_SKILL_SHOWCASES];
}

export function resolveRecipeSkills(slugs: string[]): AnySkillMeta[] {
  const all = getAllSkillMetas();
  const bySlug = new Map(all.map((s) => [s.slug, s]));
  const result: AnySkillMeta[] = [];
  for (const slug of slugs) {
    const found = bySlug.get(slug);
    if (found && !result.some((r) => r.slug === found.slug)) {
      result.push(found);
    }
  }
  return result;
}

export function resolveRecipeBlocks(blockIds: string[]) {
  const byId = new Map(FEATURE_BLOCKS.map((b) => [b.id, b]));
  return blockIds.map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
}

export function getRecommendedStorageForUniverse(universe: CreationUniverseId): RecipeStorageId {
  const match = STORAGE_OPTIONS.find((opt) => opt.recommendedFor.includes(universe));
  return match?.id || 'local-browser';
}

export function detectRecipeWarnings(recipe: SiteRecipeState): RecipeWarning[] {
  const warnings: RecipeWarning[] = [];
  const skills = resolveRecipeSkills(recipe.skillSlugs);
  const shaderCount = skills.filter((s) => s.category === 'shader').length;

  if (shaderCount >= 2) {
    warnings.push({
      level: 'warn',
      message: `当前同时选了 ${shaderCount} 个全屏/粒子画布类动效，建议首屏仅保留 1 个重型画布，防止低端手机掉帧或视觉打架。`,
    });
  }
  if (recipe.skillSlugs.length > 4) {
    warnings.push({
      level: 'warn',
      message: `已选 ${recipe.skillSlugs.length} 款特效，建议每页精选 2–4 个重点动效，更容易做出高级上线质感。`,
    });
  }
  if (recipe.creationType === 'family-fun' && recipe.publishMode === 'public-web' && recipe.deployId !== 'home-nas') {
    warnings.push({
      level: 'info',
      message: '家庭相册/私密回忆如果要发布到公网，建议加一层访问密码或切为「仅家人内网 / 私密看」。',
    });
  }
  if (recipe.deployId === 'free-vps') {
    warnings.push({
      level: 'info',
      message: '申请免费 VPS 请认准永久免费项（如 Oracle Always Free），AWS/Azure 仅限时试用记得设账单告警。',
    });
  }
  if (recipe.blockIds.length > 6) {
    warnings.push({
      level: 'info',
      message: `已选 ${recipe.blockIds.length} 个功能积木，AI 分步施工时请先完成前 3 个核心模块再逐步叠加。`,
    });
  }
  return warnings;
}

export function loadSavedRecipe(): SiteRecipeState {
  if (typeof window === 'undefined') return DEFAULT_SITE_RECIPE;

  try {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('recipe');
    if (shared) {
      const decoded = JSON.parse(decodeURIComponent(atob(shared))) as Partial<SiteRecipeState>;
      return normalizeRecipe(decoded);
    }
  } catch {
    // ignore malformed share param
  }

  try {
    const raw = window.localStorage.getItem(RECIPE_STORAGE_KEY);
    if (raw) {
      return normalizeRecipe(JSON.parse(raw) as Partial<SiteRecipeState>);
    }
  } catch {
    // ignore storage errors
  }

  return DEFAULT_SITE_RECIPE;
}

export function normalizeRecipe(input: Partial<SiteRecipeState>): SiteRecipeState {
  const validUniverse = CREATION_UNIVERSES.some((u) => u.id === input.creationType)
    ? (input.creationType as CreationUniverseId)
    : DEFAULT_SITE_RECIPE.creationType;
  const theme = THEME_UNIVERSE.some((t) => t.id === input.themeId)
    ? getThemeById(input.themeId as string)
    : getThemeById(DEFAULT_SITE_RECIPE.themeId);
  const validPaletteIdx =
    typeof input.paletteIndex === 'number' && input.paletteIndex >= 0 && input.paletteIndex < theme.palettes.length
      ? input.paletteIndex
      : 0;
  const validFont: FontPersonalityId =
    input.fontStyle && ['modern', 'serif', 'rounded', 'mono'].includes(input.fontStyle)
      ? input.fontStyle
      : theme.defaultFont;
  const validDensity: LayoutDensityId =
    input.density && ['airy', 'balanced', 'compact'].includes(input.density)
      ? input.density
      : theme.defaultDensity;
  const validMotion: MotionLevelId =
    input.motionLevel && ['calm', 'smooth', 'lively'].includes(input.motionLevel)
      ? input.motionLevel
      : theme.defaultMotion;
  const validAgent = RECIPE_AGENTS.some((a) => a.id === input.agentId)
    ? (input.agentId as RecipeAgentId)
    : DEFAULT_SITE_RECIPE.agentId;
  const validStorage = STORAGE_OPTIONS.some((s) => s.id === input.storageId)
    ? (input.storageId as RecipeStorageId)
    : getRecommendedStorageForUniverse(validUniverse);
  const validPublishMode = PUBLISH_MODES.some((p) => p.id === input.publishMode)
    ? (input.publishMode as PublishModeId)
    : DEFAULT_SITE_RECIPE.publishMode;
  const validDeploy = RECIPE_DEPLOYS.some((d) => d.id === input.deployId)
    ? (input.deployId as RecipeDeployId)
    : DEFAULT_SITE_RECIPE.deployId;
  const allSlugs = new Set(getAllSkillMetas().map((s) => s.slug));
  const cleanSlugs = Array.isArray(input.skillSlugs)
    ? input.skillSlugs.filter((s) => typeof s === 'string' && allSlugs.has(s)).slice(0, 8)
    : DEFAULT_SITE_RECIPE.skillSlugs;
  const allBlocks = new Set(FEATURE_BLOCKS.map((b) => b.id));
  const cleanBlocks = Array.isArray(input.blockIds)
    ? input.blockIds.filter((b) => typeof b === 'string' && allBlocks.has(b)).slice(0, 10)
    : DEFAULT_SITE_RECIPE.blockIds;
  const cleanWizardSteps = Array.isArray(input.completedWizardSteps)
    ? input.completedWizardSteps.filter((s): s is string => typeof s === 'string').slice(0, 20)
    : [];

  return {
    creationType: validUniverse,
    siteName: typeof input.siteName === 'string' ? input.siteName.slice(0, 48) : DEFAULT_SITE_RECIPE.siteName,
    siteGoal: typeof input.siteGoal === 'string' ? input.siteGoal.slice(0, 140) : DEFAULT_SITE_RECIPE.siteGoal,
    themeId: theme.id,
    paletteIndex: validPaletteIdx,
    fontStyle: validFont,
    density: validDensity,
    motionLevel: validMotion,
    skillSlugs: cleanSlugs,
    blockIds: cleanBlocks,
    agentId: validAgent,
    storageId: validStorage,
    publishMode: validPublishMode,
    deployId: validDeploy,
    completedWizardSteps: cleanWizardSteps,
    selectedTemplateId:
      typeof input.selectedTemplateId === 'string' && input.selectedTemplateId.trim()
        ? input.selectedTemplateId.slice(0, 64)
        : undefined,
    selectedTemplateTitle:
      typeof input.selectedTemplateTitle === 'string' && input.selectedTemplateTitle.trim()
        ? input.selectedTemplateTitle.slice(0, 48)
        : undefined,
    creatorName:
      typeof input.creatorName === 'string' && input.creatorName.trim()
        ? input.creatorName.slice(0, 48)
        : undefined,
    contactInfo:
      typeof input.contactInfo === 'string' && input.contactInfo.trim()
        ? input.contactInfo.slice(0, 120)
        : undefined,
    keyHighlights:
      typeof input.keyHighlights === 'string' && input.keyHighlights.trim()
        ? input.keyHighlights.slice(0, 240)
        : undefined,
  };
}

export function saveRecipeToStorage(recipe: SiteRecipeState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipe));
  } catch {
    // ignore quota errors
  }
}

export function buildShareRecipeUrl(recipe: SiteRecipeState): string {
  if (typeof window === 'undefined') return '';
  try {
    const sharePayload = { ...recipe, completedWizardSteps: [] };
    const encoded = btoa(encodeURIComponent(JSON.stringify(sharePayload)));
    return `${window.location.origin}${window.location.pathname}?recipe=${encodeURIComponent(encoded)}#home/site-builder`;
  } catch {
    return `${window.location.origin}${window.location.pathname}#home`;
  }
}

function getActiveContext(recipe: SiteRecipeState) {
  const universe = CREATION_UNIVERSES.find((u) => u.id === recipe.creationType) || CREATION_UNIVERSES[0];
  const theme = getThemeById(recipe.themeId);
  const palette = theme.palettes[recipe.paletteIndex] || theme.palettes[0];
  const agent = RECIPE_AGENTS.find((a) => a.id === recipe.agentId) || RECIPE_AGENTS[0];
  const storage = STORAGE_OPTIONS.find((s) => s.id === recipe.storageId) || STORAGE_OPTIONS[0];
  const publishMode = PUBLISH_MODES.find((p) => p.id === recipe.publishMode) || PUBLISH_MODES[0];
  const deploy = RECIPE_DEPLOYS.find((d) => d.id === recipe.deployId) || RECIPE_DEPLOYS[0];
  const skills = resolveRecipeSkills(recipe.skillSlugs);
  const blocks = resolveRecipeBlocks(recipe.blockIds);
  const warnings = detectRecipeWarnings(recipe);
  const selectedTemplate = recipe.selectedTemplateId
    ? SJ_TEMPLATES.find((t) => t.id === recipe.selectedTemplateId)
    : undefined;
  const selectedDetail = selectedTemplate ? getTemplateDetail(selectedTemplate) : undefined;
  const name = recipe.siteName.trim() || selectedTemplate?.shortTitle || universe.defaultSiteName;
  const goal = recipe.siteGoal.trim() || selectedTemplate?.prompt || universe.defaultGoal;
  return {
    universe,
    theme,
    palette,
    agent,
    storage,
    publishMode,
    deploy,
    skills,
    blocks,
    warnings,
    selectedTemplate,
    selectedDetail,
    name,
    goal,
  };
}

export function buildSitePrd(recipe: SiteRecipeState): string {
  const {
    universe,
    theme,
    palette,
    agent,
    storage,
    publishMode,
    deploy,
    skills,
    blocks,
    warnings,
    selectedTemplate,
    selectedDetail,
    name,
    goal,
  } = getActiveContext(recipe);

  const skillRows =
    skills.length > 0
      ? skills.map((s) => `| \`${s.slug}\` | ${s.categoryLabel} | ${s.tagline} | ${s.pitfallTip} |`).join('\n')
      : '| 默认基础动效 | 排版过渡 | 克制的悬停与滚动切换 | 保持零重排与高可读性 |';

  const templateHeaderLine = selectedTemplate
    ? `\n> 00 选定模板：**${selectedTemplate.title}**（${selectedTemplate.style} · ${selectedTemplate.sceneLabel}）`
    : '';

  const templateModuleRows =
    selectedDetail && selectedDetail.pageModules.length > 0
      ? `### 选定模板核心页面模块（${selectedTemplate?.shortTitle}）\n${selectedDetail.pageModules
          .map((mod, idx) => `${idx + 1}. **${mod}**`)
          .join('\n')}\n\n### 附加功能积木\n`
      : '';

  const blockRows =
    blocks.length > 0
      ? blocks.map((b) => `- **${b.name}**（${b.groupLabel}）：${b.desc}`).join('\n')
      : '- 简洁导航、内容展示卡片与联系页脚';

  const warningSection =
    warnings.length > 0
      ? `\n## 7. 组合兼容与隐私提醒\n${warnings.map((w) => `- ${w.level === 'warn' ? '⚠️' : '💡'} ${w.message}`).join('\n')}\n`
      : '';

  const personalLines = [
    recipe.creatorName ? `- **我是谁 / 店名 / 品牌**：${recipe.creatorName}` : '',
    recipe.contactInfo ? `- **联系方式 / 行动入口**：${recipe.contactInfo}` : '',
    recipe.keyHighlights ? `- **核心板块 / 代表作**：${recipe.keyHighlights}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `# ${name} — 7 步上线级产品需求文档（PRD）

> 生成于：FreeLLM 7 步 AI 造物发射台（\`freellm.top\`）${templateHeaderLine}
> 01 作品与风格：**${universe.label}** · **${theme.name}**（${theme.styleLabel} · ${palette.label}）
> 04 AI 搭档：**${agent.name}**（${agent.modelPair}）
> 05 数据存储：**${storage.name}**（${storage.cost}）
> 06 发布策略：**${publishMode.label}** → **${deploy.name}**（${deploy.cost}）

## 1. 项目定位与目标
- **项目名称**：${name}
- **一句话定位**：${goal}${personalLines ? `\n${personalLines}` : ''}
- **成功标准**：打开 3 秒看懂主题、手机与电脑端都美观流畅、可直接发给朋友/家人/客户一起玩。

## 2. 视觉与设计系统
- **美学流派**：${theme.styleLabel}（${theme.tagline}）
- **版式骨架**：\`${theme.layout}\` · 密度：**${DENSITY_LABELS[recipe.density]}** · 字体性格：**${FONT_LABELS[recipe.fontStyle]}** · 动效强度：**${MOTION_LABELS[recipe.motionLevel]}**
- **配色板（${palette.label}）**：背景 \`${palette.bg}\` / 卡片 \`${palette.surface}\` / 强调色 \`${palette.accent}\` / 主文字 \`${palette.text}\` / 次文字 \`${palette.muted}\` / 边框 \`${palette.border}\`
- **防翻车审美硬规则**：主标题 / 副标题 / 正文字号至少保持 2.2 : 1.3 : 1 层级；中文正文行高 1.65–1.75；禁用廉价紫蓝渐变与过度霓虹发光；单屏卡片不超过 4 列且摘要最多 2 行（超出省略并支持点击展开）；390px 手机端自动单列并保证按钮不折行、正文对比度 >= 4.5:1。

## 3. 页面模块与功能积木清单
${templateModuleRows}${blockRows}

## 4. 选中动效清单（可上线 6 大标准）
| Skill 标识 | 分类 | 效果说明 | 防翻车红线 |
| :--- | :--- | :--- | :--- |
${skillRows}

## 5. 数据存储策略（第 5 步）
- **选定方案**：${storage.name}（${storage.badge}）
- **适用理由**：${storage.bestFor}
- **优点**：${storage.pros}
- **注意**：${storage.caveat}

## 6. GitHub 上传与上线清单（第 6 步）
${deploy.steps.map((st, i) => `${i + 1}. ${st}`).join('\n')}
- [ ] 390px 手机端无横向滚动、按钮不遮挡、图片不变形
- [ ] 已开启 \`prefers-reduced-motion\` 无障碍静态降级
- [ ] \`npm run build\` 零报错通过
- [ ] 已填写 \`<title>\`、\`<meta name="description">\` 与微信分享缩略图
${warningSection}`;
}

export function buildStepByStepPrompts(recipe: SiteRecipeState): string {
  const {
    universe,
    theme,
    palette,
    agent,
    storage,
    publishMode,
    deploy,
    skills,
    blocks,
    selectedTemplate,
    selectedDetail,
    name,
    goal,
  } = getActiveContext(recipe);
  const blockList = blocks.map((b) => `「${b.name}」`).join('、') || '基础导航与展示卡片';
  const templateModuleLine =
    selectedTemplate && selectedDetail && selectedDetail.pageModules.length > 0
      ? `\n- 参考样板：${selectedTemplate.title}（${selectedTemplate.featureLabel}）\n- 必须完整保留的页面模块：${selectedDetail.pageModules.map((m) => `「${m}」`).join('、')}`
      : '';
  const personalPromptLine = [
    recipe.creatorName ? `- 署名 / 品牌：${recipe.creatorName}` : '',
    recipe.contactInfo ? `- 联系方式 / CTA：${recipe.contactInfo}` : '',
    recipe.keyHighlights ? `- 优先展示的内容/代表作：${recipe.keyHighlights}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const skillList =
    skills.map((s) => `\`${s.slug}\`（${s.tagline}；红线：${s.pitfallTip}）`).join('\n  - ') || '仅使用柔和悬停过渡';

  return `使用说明：不要一次性让 AI 写完所有东西！按以下 5 步执行，逐段粘给 ${agent.name}，成品颜值和稳定度更可控。

=== 第 1 步 / 搭骨架与存储（先保证能跑）===
你是一位资深全栈前端工程师。我要用 React + TypeScript + Vite + Tailwind CSS 打造一个【${universe.label}】：
- 项目名称：${name}
- 目标定位：${goal}${personalPromptLine ? `\n${personalPromptLine}` : ''}${templateModuleLine}
- 数据存储方案：${storage.name}（${storage.summary}）
- 请先规划清晰目录并实现以上页面模块骨架与真实中文示例内容，确保 \`npm run build\` 通过。
- 表单诚信红线：未接真实后端或表单服务前，禁止伪造「提交成功 / 已发送」提示，需明确标注「仅本地预览」。

=== 第 2 步 / 注入主题皮肤与设计规范（定高级颜值）===
现在严格按「${theme.name} · ${theme.styleLabel}」给整个应用换装：
- 配色板（${palette.label}）：
  - 页面底色：${palette.bg} / 卡片底色：${palette.surface}
  - 主强调色：${palette.accent}（柔和底：${palette.accentSoft}）
  - 正文主色：${palette.text} / 辅助字色：${palette.muted} / 细边框：${palette.border}
- 字体性格：${FONT_LABELS[recipe.fontStyle]}；排版密度：${DENSITY_LABELS[recipe.density]}
- 防翻车审美硬规则：主视觉突出；主标题与正文拉开清晰字号层级，中文行高 1.65–1.75；禁止廉价紫蓝渐变；卡片摘要最多 2 行并支持点击弹窗/抽屉看详情；所有按钮与导航单行不换行；移动端 390px 自动单列。

=== 第 3 步 / 装配功能积木与可上线动效（赋予灵魂）===
在不破坏布局的前提下，实现以下功能积木：${blockList}。
并按以下 SKILL 规范加入动效（强度：${MOTION_LABELS[recipe.motionLevel]}）：
  - ${skillList}
性能护栏：仅动画化 \`transform\` / \`opacity\` 或轻量 Canvas 2D；装饰层加 \`pointer-events-none\`；支持 \`prefers-reduced-motion: reduce\`；离屏暂停帧循环。

=== 第 4 步 / 适配、GitHub 上传与上线检查（${publishMode.label} → ${deploy.name}）===
1. 检查 390px 手机端和 1440px 桌面端，确保无溢出、对比度 >= 4.5:1。
2. 同步 \`index.html\` 的 \`<title>\`、\`description\`，并补齐 \`og:image\` 与 \`twitter:image\` 分享元数据。
3. 确认构建零报错，并给我一份「GitHub 推送 + ${deploy.name} 发布」的傻瓜检查步骤（${deploy.cost}）。

=== 第 5 步 / 第 2~N 轮防改乱微调咒语（需要局部修改时直接复制）===
- 【只改字号/留白】：「请只调整首屏标题字号与模块上下留白，禁止改动配色、组件结构和已有文案，改完后说明改动了哪几行。」
- 【只换图片/文案】：「请只替换第 X 张卡片的配图路径和摘要文案，保持原有宽高比、圆角与响应式布局不变。」
- 【修手机端适配】：「请只针对 390px 宽度修复按钮折行或横向溢出，不要改动桌面端（lg 及以上）样式。」`;
}

export function buildDesignTokensOutput(recipe: SiteRecipeState): string {
  const { theme, palette, selectedTemplate } = getActiveContext(recipe);
  const fontStack =
    recipe.fontStyle === 'serif'
      ? '"Noto Serif SC", "Songti SC", Georgia, serif'
      : recipe.fontStyle === 'rounded'
        ? '"Nunito", "PingFang SC", "Hiragino Maru Gothic ProN", sans-serif'
        : recipe.fontStyle === 'mono'
          ? '"JetBrains Mono", "Fira Code", ui-monospace, monospace'
          : '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif';
  const radius =
    theme.style === 'neo-brutal' || theme.style === 'pixel-arcade'
      ? '4px'
      : theme.style === 'picture-book' || theme.style === 'bento'
        ? '14px'
        : '8px';
  const sectionPad = recipe.density === 'airy' ? '4.5rem' : recipe.density === 'compact' ? '2rem' : '3rem';
  const tplPrefix = selectedTemplate ? `${selectedTemplate.shortTitle} · ` : '';

  return `/* ${tplPrefix}${theme.name} · ${palette.label} — 设计 Tokens（可直接放进 src/index.css） */
:root {
  --site-bg: ${palette.bg};
  --site-surface: ${palette.surface};
  --site-accent: ${palette.accent};
  --site-accent-soft: ${palette.accentSoft};
  --site-text: ${palette.text};
  --site-muted: ${palette.muted};
  --site-border: ${palette.border};
  --site-radius: ${radius};
  --site-section-gap: ${sectionPad};
  --site-font-display: ${fontStack};
  --site-color-scheme: ${palette.dark ? 'dark' : 'light'};
}

/* 全局无障碍动效护栏（上线必带） */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}`;
}

export function buildSiteSkillPack(recipe: SiteRecipeState): string {
  const { skills, blocks } = getActiveContext(recipe);
  const blockSection =
    blocks.length > 0
      ? `# 选中的功能积木（${blocks.length} 个）\n${blocks.map((b, i) => `${i + 1}. **${b.name}**（${b.groupLabel}）— ${b.desc}`).join('\n')}`
      : '# 选中的功能积木\n暂未选择额外功能积木，默认保持极简浏览结构。';

  if (skills.length === 0) {
    return `${blockSection}\n\n---\n\n# 动效 SKILL 清单\n暂未添加额外特效。如需 64 款真机可交互效果，可前往「风格与特效」页点击「加入配方」。`;
  }

  const skillText = skills
    .map(
      (s, i) => `## ${i + 1}. ${s.name} (\`${s.slug}\`)
- **分类**：${s.categoryLabel} · ${s.engineLabel}
- **效果**：${s.tagline}
- **实测表现**：${s.measuredOutcome}
- **工程红线**：${s.pitfallTip}
- **安装命令**：
\`\`\`bash
${s.installCmd}
\`\`\`
- **单句触发 Prompt**：
> 请参考 \`${s.slug}\` 规范（${s.tagline}），在当前页面实现该效果，并严格遵循：${s.pitfallTip}`
    )
    .join('\n\n---\n\n');

  return `${blockSection}\n\n---\n\n${skillText}`;
}

export function buildLaunchChecklist(recipe: SiteRecipeState): string {
  const { deploy, storage, publishMode, name, universe } = getActiveContext(recipe);
  const privacyExtra =
    universe.id === 'family-fun' || universe.id === 'kids-edu'
      ? '\n- [ ] **家庭隐私保护**：如含真实家人/宝宝照片，建议加访问密码或部署在「家庭局域网 / NAS」，并禁止搜索引擎收录。'
      : '';

  const ghBlock = GITHUB_UPLOAD_STEPS.map(
    (s) => `${s.title}\n  ${s.desc}${s.cmd ? `\n  \`\`\`bash\n  ${s.cmd.replace(/\n/g, '\n  ')}\n  \`\`\`` : ''}`
  ).join('\n');

  const vpsNote =
    recipe.deployId === 'free-vps'
      ? `\n\n## 免费 VPS 选型提示\n${FREE_VPS_GUIDE.map((v) => `- **${v.name}**（${v.tierType}）：${v.specs} — ${v.pitfalls}`).join('\n')}`
      : '';

  return `# 「${name}」存储与发布清单

## 05 存储方式：${storage.name}（${storage.cost}）
- 适用：${storage.bestFor}
- 提醒：${storage.caveat}

## 06 发布路线：${publishMode.label} → ${deploy.name}（${deploy.cost}）
${deploy.steps.map((st, i) => `${i + 1}. ${st}`).join('\n')}

## GitHub 上传静态站 4 步命令
${ghBlock}${vpsNote}

## 上线前 5 分钟自检
- [ ] **首屏测试**：打开网址 3 秒内，陌生人能不能看懂这是做什么的？
- [ ] **手机真机测试**：用微信自带浏览器点开一次，检查文字大小、按钮点击与滚动流畅度。
- [ ] **分享卡片测试**：发到微信「文件传输助手」，检查标题、简介和封面图是否好看。
- [ ] **动效护栏测试**：系统开启「减弱动态效果」时，页面是否依然完整美观。${privacyExtra}

## 零帧起手必备素材包（除了提示词，提前备好这 5 样）
- [ ] **真实文案**：1 句抬头简介 + 3~5 条核心卖点/作品说明 + 联系方式（避免上线后还留着 AI 示例字）。
- [ ] **高清无水印图片**：头像 / 门头 / 产品图建议先用 TinyPNG 压缩到 300KB 以内，统一放在 \`images/\` 目录。
- [ ] **图标与分享图**：1 张方形头像/Logo 作为 \`favicon\`，1 张 \`1200×630\` 横图作为 \`og:image\` 微信分享卡片。
- [ ] **运行骨架二选一**：完全不想装环境 → 让 AI 输出「单文件 \`index.html\`」双击即可打开；准备长期迭代 → 用 Trae / Cursor 建 Vite 工程。
- [ ] **轻量免运维后端（如需收表单/预约/RSVP）**：纯静态页面存不了提交数据，推荐免费方案：Netlify Forms（\`data-netlify="true"\`）、Formspree、Cloudflare Workers 或直接贴飞书多维表格表单链接。

## 常见报错排障急救卡（直接复制发给 AI）
- **页面白屏**：「双击打开或部署后页面白屏，请检查相对路径、控制台报错与 \`base\` 配置，只修复导致白屏的最小改动。」
- **图片裂开**：「部分图片显示失败，请统一检查图片路径是否大小写一致，并给出本地 \`./images/\` 放置规范。」
- **手机端横向溢出**：「390px 宽度出现左右晃动/按钮换行，请找出超宽元素并加上响应式折行，不要改桌面端。」
- **以后只想改一句话/换图**：「请只替换指定文案或图片路径，禁止重新生成整页、禁止改动配色与布局结构。」

## 07 邀请朋友一起玩
- 欢迎关注公众号：**${COMMUNITY_CONTACT.wechatAccountName}**
- 联系与投稿邮箱：\`${COMMUNITY_CONTACT.email}\``;
}

export function buildFullLaunchBundle(recipe: SiteRecipeState): string {
  return [
    buildSitePrd(recipe),
    '---',
    buildStepByStepPrompts(recipe),
    '---',
    '```css\n' + buildDesignTokensOutput(recipe) + '\n```',
    '---',
    buildSiteSkillPack(recipe),
    '---',
    buildLaunchChecklist(recipe),
  ].join('\n\n');
}

export function matchCompanionArticles(recipe: SiteRecipeState): CompanionArticleSuggestion[] {
  const list: CompanionArticleSuggestion[] = [];

  if (recipe.agentId === 'gemini-cli') {
    list.push({
      id: 'read-gemini',
      tag: 'Agent 实操',
      title: 'Gemini 账号开通与 Gemini CLI 整仓重构避坑',
      reason: '你选了 Gemini CLI 作为搭档，这篇帮你避开短信风控并一次跑通。',
      page: 'agents',
      subMenu: 'cli-agents',
      anchor: 'section-cli-agents',
    });
  } else if (recipe.agentId === 'opencode' || recipe.agentId === 'cursor') {
    list.push({
      id: 'read-china-api',
      tag: '免费模型',
      title: '国内免梯直连 API 实测榜（Qwen3 / GLM / DeepSeek）',
      reason: '无需绑卡与翻墙，挑出响应最快、写前端最稳的免费编码模型。',
      page: 'models',
      subMenu: 'china-api',
      anchor: 'section-benchmark-lab',
    });
  } else {
    list.push({
      id: 'read-agent-series',
      tag: 'Agent 进阶',
      title: 'Claude Code / Codex 与多智能体工作流实战系列',
      reason: '学会给 AI 写规则文件，让生成页面一次性达到精品水准。',
      page: 'agents',
      subMenu: 'cli-agents',
      anchor: 'section-cli-agents',
    });
  }

  if (recipe.skillSlugs.length > 0) {
    list.push({
      id: 'read-skill-60fps',
      tag: '上线标准',
      title: '水波纹、极光与边框流光如何做到 60fps 零重排',
      reason: '避免复制酷炫动效后手机发烫掉帧，读懂 3 条前端防卡顿红线。',
      page: 'skills',
      subMenu: 'verified-skills',
      anchor: 'section-mcp-radar',
    });
  } else {
    list.push({
      id: 'read-vibe-playground',
      tag: '新手热身',
      title: '能玩的 8 关 AI 编程自学工坊',
      reason: '免登录 5 分钟玩懂 Token、Prompt、Vibe Coding 与 Git 上线概念。',
      page: 'skills',
      subMenu: 'vibe-playground',
      anchor: 'section-vibe-playground',
    });
  }

  if (recipe.deployId === 'free-vps' || recipe.deployId === 'vps-caddy' || recipe.deployId === 'home-nas') {
    list.push({
      id: 'read-vps',
      tag: '部署与私有化',
      title: '20 家模型端点 RTT 实测与 VPS / 家庭硬件指南',
      reason: '无论是免费 VPS、付费优化线路还是家里 NAS，这里都有现成路线。',
      page: 'vps',
      subMenu: 'vps-hardware',
      anchor: 'section-vps-hardware',
    });
  } else {
    list.push({
      id: 'read-ontology',
      tag: '丰富思想',
      title: '做完第一个作品后：RAG、本体与数字分身科普',
      reason: '以后想给个人 IP 加「懂你的 AI 分身」或给家庭站做「老故事记忆库」看这里。',
      page: 'ontology',
      subMenu: 'kepu-series',
      anchor: 'section-medical-semantics',
    });
  }

  return list.slice(0, 3);
}
