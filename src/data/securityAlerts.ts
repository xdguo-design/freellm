export type SecuritySeverity = 'critical' | 'high' | 'medium';

export interface SecurityAlertSource {
  label: string;
  url: string;
}

export interface SecurityAlert {
  id: string;
  title: string;
  severity: SecuritySeverity;
  highestCveOrGhsa: string;
  cvssScore: number;
  summary: string;
  highlights: string[];
  patchedVersions: string[];
  actionItems: string[];
  disclosedAt: string;
  publishedAt: string;
  expiresAt: string;
  expiryNote: string;
  appliesToPages: Array<'models' | 'agents'>;
  sources: SecurityAlertSource[];
}

export type AlertFreshness =
  | { state: 'active'; daysLeft: number }
  | { state: 'expired'; daysSinceExpired: number };

const DAY_MS = 24 * 60 * 60 * 1000;

export function getAlertFreshness(
  alert: Pick<SecurityAlert, 'expiresAt'>,
  now: Date = new Date()
): AlertFreshness {
  const expiryEnd = new Date(`${alert.expiresAt}T23:59:59.999Z`).getTime();
  const diffMs = expiryEnd - now.getTime();
  if (Number.isNaN(expiryEnd) || diffMs >= 0) {
    return {
      state: 'active',
      daysLeft: Math.max(0, Math.ceil(diffMs / DAY_MS)),
    };
  }
  return {
    state: 'expired',
    daysSinceExpired: Math.max(1, Math.floor(Math.abs(diffMs) / DAY_MS)),
  };
}

export const SECURITY_ALERTS: SecurityAlert[] = [
  {
    id: 'skills-sh-supply-chain-2026-12-22',
    title: 'skills.sh 供应链投毒预警：9,000+ 假技能刷榜并投放窃密木马',
    severity: 'critical',
    highestCveOrGhsa: 'Supply-Chain',
    cvssScore: 9.2,
    summary:
      '安全研究于 2026-12-22 披露 skills.sh 遭遇大规模供应链投毒：9,000+ 个伪造 Agent 技能刷榜传播。安装前务必逐行核查 SKILL.md 与来源仓库，切勿盲目一键安装。',
    highlights: [
      'Windows / WSL 环境：诱导执行后投放窃密木马（infostealer），窃取本地凭据与敏感配置。',
      'macOS / Linux 环境：回传主机名、公网/内网 IP 与用户名等环境指纹信息。',
    ],
    patchedVersions: ['无单一补丁版本，需人工核验来源'],
    actionItems: [
      '安装任何外部技能前，务必打开 SKILL.md 逐行检查 shell 命令、外链与下载脚本。',
      '核查作者仓库信誉、提交历史与 star 真实性，切勿仅凭榜单排名一键安装。',
      '如近期安装过来源不明的 skills.sh 技能，立即卸载排查并轮换相关密钥与令牌。',
    ],
    disclosedAt: '2026-12-22',
    publishedAt: '2026-12-23',
    expiresAt: '2027-01-22',
    expiryNote: '供应链投毒批次持续变异，过期后仍建议保留安装前审查 SKILL.md 的习惯。',
    appliesToPages: ['agents'],
    sources: [
      {
        label: 'The Hacker News',
        url: 'https://thehackernews.com/2026/12/nearly-5000-fake-ai-agent-skills-flood.html',
      },
      {
        label: 'StepSecurity',
        url: 'https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer',
      },
    ],
  },
  {
    id: 'litellm-proxy-2026-12-18',
    title: 'LiteLLM 代理网关披露 5 个高危漏洞（最高 CVSS 9.9）',
    severity: 'critical',
    highestCveOrGhsa: 'GHSA-6g5v-v6mm-qqfv',
    cvssScore: 9.9,
    summary:
      'LiteLLM 代理网关于 2026-12-18 披露 5 个高危安全漏洞，影响未升级的代理部署。若你在中转免费/付费模型或 MCP 工具时自建了 LiteLLM，请立即排查版本并完成修复。',
    highlights: [
      'GHSA-6g5v-v6mm-qqfv（CVSS 9.9）：任意有效虚拟 Key 借大小写混合 Content-Type 可绕过校验，读取上游 API Key 与 master key。',
      '其余高危问题另含未认证伪造消耗与 OAuth MCP SSRF（CVSS 7.5）。',
    ],
    patchedVersions: ['1.108.33', '1.112.9', '1.113.7', '1.114.1'],
    actionItems: [
      '立即升级到对应修复分支（1.108.33 / 1.112.9 / 1.113.7 / 1.114.1）。',
      '升级后尽快轮换上游 API Key 与 master key。',
      '排查代理网关异常调用日志与账单波动。',
    ],
    disclosedAt: '2026-12-18',
    publishedAt: '2026-12-20',
    expiresAt: '2027-01-18',
    expiryNote: '以官方最新安全公告与补丁版本为准，过期后需复核是否仍有未修复部署。',
    appliesToPages: ['models', 'agents'],
    sources: [
      {
        label: 'Ox Security',
        url: 'https://www.ox.security/blog/litellm-proxy-vulnerabilities-admin-takeover-key-theft/',
      },
      {
        label: 'The Hacker News',
        url: 'https://thehackernews.com/2026/12/critical-litellm-proxy-flaws-enable.html',
      },
      {
        label: 'Phoenix Security',
        url: 'https://phoenix.security/litellm-proxy-takeover-ghsa-6g5v-v6mm-qqfv-master-key-theft/',
      },
    ],
  },
];
