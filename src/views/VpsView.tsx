import React, { useMemo, useState } from 'react';
import { AppIcon } from '../components/AppIcon';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem } from '../data/portalData';
import { ORIGINAL_HOME_POSTS, originalPostToBrief } from '../data/originalContent';
import {
  SJ_DEPLOY_ARTICLES,
  SJ_DEPLOY_HOSTS,
  SJ_HERO_IMAGES,
  type SjDeployArticle,
  type SjDeployHost,
} from '../data/sjGalleryData';
import { VpsRouteCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { SectionNav } from '../components/SectionNav';
import { AdSenseSlot } from '../components/AdSenseSlot';
import {
  assignUniqueCovers,
  BESPOKE_IMAGES,
  COVER_LEGACY_IMAGES,
  SKILL_SHOWCASE_IMAGES,
} from '../utils/mediaRegistry';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';
import { useI18n } from '../contexts/I18nContext';

const ROUTE_TEXT: Record<'tokyo' | 'sg' | 'lax', string> = {
  tokyo: '当前选中：Tokyo CN2 GIA · 晚高峰 RTT 38ms · 丢包 0.1%',
  sg: '当前选中：Singapore BGP · 晚高峰 RTT 52ms · 丢包 0.3%',
  lax: '当前选中：US-West AS9929 · 晚高峰 RTT 142ms · 直连北美 API',
};

const EGRESS_REGIONS = [
  { region: '中国大陆访客', route: 'EdgeOne Pages / 备案域名', tip: '微信内与三网秒开，商业独立站建议完成 ICP 备案。' },
  { region: '欧美主流市场', route: 'Cloudflare Pages / Vercel', tip: '全球 Anycast + HTTP/3，静态站零带宽费用。' },
  { region: '东南亚与日韩', route: '新加坡 / 东京边缘节点', tip: '晚高峰 RTT 低，适合 SaaS 工具与多语言文档站。' },
  { region: '私密家庭 / 内网', route: '本地直开 / 群晖飞牛 NAS', tip: '照片与账本不上传公网，外访用 Tailscale 组网。' },
];

const SECURITY_CHECKS = [
  { id: 'sec-key', label: '前端源码与 HTML 中零明文 API Key（已走服务端代理 / Workers）' },
  { id: 'sec-https', label: '已开启强制 HTTPS 与基础 WAF / Turnstile 表单防刷' },
  { id: 'sec-csp', label: '已核验外链与图片域名安全，无未知第三方脚本注入' },
  { id: 'sec-access', label: '私密家庭相册或内部看板已配置访问密码或 Zero Trust 登录' },
];

const VPS_CARDS = [
  {
    id: 'vps-tokyo',
    badge: '亚太优化',
    spec: '38ms · 2C4G',
    title: '东京 CN2 GIA 轻量 AI 节点',
    desc: '三网直连 CN2 GIA，晚高峰丢包 0.1%，4GB 内存可常驻 API 聚合网关与 SQLite-vec。',
    price: '$29.9 / 年',
    btnText: '展开评测摘要',
  },
  {
    id: 'vps-arm64',
    badge: '边缘硬件',
    spec: '10Gbps · 11W',
    title: 'RK3588 / N100 边缘推理软路由',
    desc: '家用/工作室 7×24 小时本地向量库 + Tailscale 组网神器，静音无风扇满载仅 11W。',
    price: '¥380 整机',
    btnText: '展开硬件摘要',
  },
  {
    id: 'vps-lax',
    badge: '北美直连',
    spec: '142ms · 4C8G',
    title: '美西 AS9929 大内存计算节点',
    desc: '直连 OpenAI / Anthropic / Google 官方端点零中转，8GB 内存适合部署 OpenHands 沙箱。',
    price: '$39.0 / 年',
    btnText: '展开评测摘要',
  },
];

const VPS_ROWS = [
  { node: '东京轻量节点 A', line: '三网 CN2 GIA', lineColor: 'text-light-secondary', spec: '2 vCPU · 4GB · 500Mbps', rtt: '38ms (0.1% 丢包)', rttColor: 'text-light-secondary', price: '$29.9 / 年' },
  { node: '新加坡 BGP 节点', line: '直连 BGP 优化', lineColor: 'text-light-primary', spec: '2 vCPU · 4GB · 1Gbps', rtt: '52ms (0.3% 丢包)', rttColor: 'text-light-primary', price: '$34.0 / 年' },
  { node: '美西大内存节点', line: '联通 AS9929', lineColor: 'text-light-on-surface-variant', spec: '4 vCPU · 8GB · 1Gbps', rtt: '142ms (0.2% 丢包)', rttColor: 'text-light-on-surface-variant', price: '$39.0 / 年' },
  { node: 'ARM64 边缘软路由', line: 'RK3588 / 6TOPS NPU', lineColor: 'text-light-secondary', spec: '8 核 · 8GB · 双 2.5G 网口', rtt: '< 1ms (局域网)', rttColor: 'text-light-secondary', price: '¥380 整机' },
];

function verdictLabel(verdict: string): { label: string; colorClass: string } {
  if (verdict === 'reachable' || verdict === 'ok') return { label: '直连可用', colorClass: 'text-light-secondary' };
  if (verdict === 'needs_key') return { label: '接口可达 (需 Key)', colorClass: 'text-light-primary' };
  if (verdict === 'http_error') return { label: '响应异常 · 待复测', colorClass: 'text-amber-700' };
  if (verdict === 'alive') return { label: '端口存活 · 路径待核验', colorClass: 'text-amber-700' };
  return { label: verdict || '待复测', colorClass: 'text-light-on-surface-variant' };
}

export function VpsView({
  searchQuery,
  activeSubMenu,
  onOpenBrief,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief?: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
}) {
  const { t } = useI18n();
  const [regionFilter, setRegionFilter] = useState<'all' | 'global' | 'cn'>('all');
  const [activeHost, setActiveHost] = useState<SjDeployHost | null>(null);
  const [artFilter, setArtFilter] = useState<'all' | 'original' | 'external'>('all');
  const [activeArticle, setActiveArticle] = useState<SjDeployArticle | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  React.useEffect(() => {
    if (!activeHost && !activeArticle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveHost(null);
        setActiveArticle(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeHost, activeArticle]);

  const [activeRoute, setActiveRoute] = useState<'tokyo' | 'sg' | 'lax'>('tokyo');
  const [latencyFilter, setLatencyFilter] = useState<'all' | 'fast' | 'medium'>('all');

  const q = searchQuery.trim().toLowerCase();
  const matches = (txt: string) => !q || txt.toLowerCase().includes(q);

  const filteredHosts = SJ_DEPLOY_HOSTS.filter((h) => {
    const regionOk = regionFilter === 'all' || h.region === regionFilter;
    const searchOk = matches(`${h.name} ${h.badge} ${h.quota}`);
    return regionOk && searchOk;
  });

  const filteredArticles = SJ_DEPLOY_ARTICLES.filter((a) => {
    const typeOk = artFilter === 'all' || a.type === artFilter;
    const searchOk = matches(`${a.title} ${a.summary} ${a.tag}`);
    return typeOk && searchOk;
  });

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const sortedProviders = useMemo(() => {
    const list = [...(freellmData.latency?.providers || [])];
    return list.sort((a, b) => (a.ms ?? 99999) - (b.ms ?? 99999));
  }, []);

  const filteredProviders = sortedProviders.filter((p) => {
    const ms = typeof p.ms === 'number' ? p.ms : 99999;
    const speedOk = latencyFilter === 'all' || (latencyFilter === 'fast' && ms <= 250) || (latencyFilter === 'medium' && ms > 250);
    const searchOk = matches(`${p.provider} ${p.endpoint} ${p.verdict} ${p.status}`);
    return speedOk && searchOk;
  });

  const filteredCards = VPS_CARDS.filter((c) => matches(`${c.title} ${c.desc} ${c.badge} ${c.spec} ${c.price}`));
  const filteredRows = VPS_ROWS.filter((r) => matches(`${r.node} ${r.line} ${r.spec} ${r.rtt} ${r.price}`));

  const vpsCoverMap = useMemo(
    () =>
      assignUniqueCovers(
        VPS_CARDS.map((c) => ({ id: c.id, title: c.title, categoryLabel: c.badge })),
        {
          'vps-tokyo': BESPOKE_IMAGES.vpsGateway,
          'vps-arm64': COVER_LEGACY_IMAGES.vpsArm64,
          'vps-lax': SKILL_SHOWCASE_IMAGES.neonRackMatrix,
        }
      ),
    []
  );

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'vps');

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Beginner first: free launch in 3 steps, no server to buy */}
      <section
        aria-label={t('免费上线你的页面', 'Launch your page for free')}
        className="rounded-xl border border-sj-outline-variant bg-light-surface-container-lowest/95 p-5 md:p-6 shadow-sm flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl text-light-on-surface tracking-tight">
            {t('免费上线你的页面，不用买服务器', 'Launch your page free — no server to buy')}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {t(
              '个人主页、简历、宣传页都是静态页面，下面三家都有免费档，选一家就够。VPS 和延迟测速是进阶内容，在页面下方，不看也不影响上线。',
              'Personal sites, resumes and promo pages are static — any of these three free tiers is enough. VPS and latency tests are advanced material further down; skip them freely.'
            )}
          </p>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              title: t('① 选一家免费托管', '1. Pick a free host'),
              desc: t(
                'GitHub Pages、Cloudflare Pages、Vercel 三选一，注册免费账号。国内打开优先 Cloudflare Pages。',
                'GitHub Pages, Cloudflare Pages or Vercel — create a free account. Cloudflare Pages usually opens fastest in China.'
              ),
            },
            {
              title: t('② 上传或连接你的页面', '2. Upload or connect your page'),
              desc: t(
                '把 AI 生成的 index.html 上传，或把 GitHub 仓库连上，平台自动发布，不用写命令。',
                'Upload the index.html your AI made, or connect your GitHub repo — it publishes automatically, no commands.'
              ),
            },
            {
              title: t('③ 拿到链接，发给别人', '3. Get your link and share it'),
              desc: t(
                '平台会给一个免费链接（如 username.github.io），发朋友圈、印二维码都可以。改完重新上传，链接不变。',
                'You get a free link (e.g. username.github.io) to share or print as a QR code. Re-upload to update; the link stays.'
              ),
            },
          ].map((step) => (
            <li key={step.title} className="rounded-lg bg-sj-surface-low border border-sj-outline-variant/70 p-4 min-w-0">
              <p className="font-title text-[15px] font-semibold text-light-on-surface">{step.title}</p>
              <p className="mt-1 font-body text-xs leading-relaxed text-light-on-surface-variant">{step.desc}</p>
            </li>
          ))}
        </ol>
        <div>
          <button
            type="button"
            onClick={() => scrollTo('section-free-hosting')}
            className="px-4 py-2 rounded-lg bg-light-primary text-white font-label text-xs whitespace-nowrap"
          >
            {t('看三家免费托管怎么选 ↓', 'Compare the free hosts ↓')}
          </button>
        </div>
      </section>

      {/* SJ.HTML Deploy Dual-Column Hero */}
      <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-light-secondary">
              <span className="text-[11px] text-light-on-surface-variant">
                核验说明：延迟与价格随节点波动，部署前请以云厂商实时报价与本地实测为准
              </span>
              <span>上线部署 · 免费托管与全球出口</span>
              <span aria-hidden="true">·</span>
              <span>{sortedProviders.length} 家 API 端点实测</span>
            </div>
            <h1 className="font-headline text-3xl lg:text-[2.45rem] leading-tight text-light-on-surface tracking-tight text-balance">
              把作品免费稳稳放上网
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-xl">
              先按国内或出海选一家零成本托管平台，做好上线前安全自检；需要自建网关或对比 20 家 API 大陆直连延迟，继续往下看实测表与 VPS 节点。
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('section-deploy-security')}
                className="px-4 py-2 rounded-lg bg-light-primary text-white font-label text-xs whitespace-nowrap"
              >
                安全自检清单 ↓
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-endpoint-latency')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                20 家 API 延迟实测 ↓
              </button>
              <button
                type="button"
                onClick={() => scrollTo('section-vps-hardware')}
                className="px-4 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
              >
                VPS 与边缘硬件 ↓
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-sj-outline-variant/70">
            {(
              [
                { id: 'all', label: '全部平台 (6)' },
                { id: 'global', label: '境外出海' },
                { id: 'cn', label: '中国大陆 / 私密' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-label border whitespace-nowrap transition-colors ${
                  regionFilter === tab.id
                    ? 'bg-light-on-surface text-white border-light-on-surface'
                    : 'bg-white text-light-on-surface-variant border-sj-outline-variant hover:border-light-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-sj-surface-low">
          <img
            src={SJ_HERO_IMAGES.deploy}
            alt="全球边缘托管与免费上线部署"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 6 Free Hosting Platform Cards */}
      <div className="sticky top-[60px] md:top-[64px] z-40"><SectionNav ariaLabel="部署板块目录" items={[{id:'section-free-hosting',label:'免费托管方案',hot:true},{id:'section-deploy-security',label:'选出口与安全自检'},{id:'section-endpoint-latency',label:'延迟实测',hot:true},{id:'section-vps-hardware',label:'VPS 硬件评测'},{id:'section-route-lab',label:'路由实验室'}]} /></div>
      <section id="section-free-hosting" aria-label="6 大免费托管与本地部署方案" className="scroll-mt-32 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {filteredHosts.map((host) => (
          <article
            key={host.id}
            onClick={() => setActiveHost(host)}
            className="cursor-pointer group h-full rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant hover:border-light-primary overflow-hidden flex flex-col justify-between transition-all shadow-sm"
          >
            <div>
              <div className="aspect-[16/9] bg-sj-surface-low overflow-hidden border-b border-sj-outline-variant/60">
                <img
                  src={host.img}
                  alt={host.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-sj-primary-container text-sj-on-primary-container">
                    {host.short}
                  </span>
                  <span className="font-mono text-[10px] text-light-secondary truncate">{host.quota}</span>
                </div>
                <h2 className="font-title text-title-sm text-light-on-surface group-hover:text-light-primary transition-colors mt-0.5">
                  {host.name}
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">{host.badge}</p>
              </div>
            </div>
            <div className="px-4 py-2.5 border-t border-sj-outline-variant/60 bg-sj-surface-low/50 flex items-center justify-between text-xs font-label text-light-primary">
              <span>查看上线 3 步</span>
              <span aria-hidden="true">→</span>
            </div>
          </article>
        ))}
      </section>

      {/* Egress Routing + Security Self-Check + Deploy Articles */}
      <section
        id="section-deploy-security"
        aria-label="多国出口路由与上线安全清单"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
          <div className="border-b border-sj-outline-variant/70 pb-3">
            <h2 className="font-headline text-xl text-light-on-surface">按访客地区选出口</h2>
            <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
              不同区域网络差异显著，选对托管平台比盲目升级服务器更有效。
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EGRESS_REGIONS.map((item) => (
              <div key={item.region} className="p-3.5 rounded-lg bg-sj-surface-low border border-sj-outline-variant/70">
                <div className="font-title text-sm text-light-on-surface">{item.region}</div>
                <div className="font-mono text-[11px] text-light-primary mt-0.5">{item.route}</div>
                <p className="font-body text-xs text-light-on-surface-variant mt-1.5 leading-relaxed">{item.tip}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-sj-outline-variant/70 pb-3">
            <div>
              <h2 className="font-headline text-xl text-light-on-surface">上线前安全自检</h2>
              <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                勾完这 4 项再放心对外发链接（勾选状态仅保存在当前浏览器）。
              </p>
            </div>
            <span className="font-mono text-xs text-light-secondary tabular-nums">
              {checkedIds.length}/{SECURITY_CHECKS.length}
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            {SECURITY_CHECKS.map((chk) => {
              const checked = checkedIds.includes(chk.id);
              return (
                <label
                  key={chk.id}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-sj-secondary-container/35 border-light-secondary/60'
                      : 'bg-white border-sj-outline-variant hover:border-light-primary/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(chk.id)}
                    className="mt-0.5 rounded border-sj-outline-variant accent-light-secondary"
                  />
                  <span className="font-body text-xs text-light-on-surface leading-relaxed">{chk.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deploy Articles (Original + Official External) */}
      <section aria-label="出海部署实战与官方文档" className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sj-outline-variant/70 pb-3">
          <h2 className="font-headline text-xl text-light-on-surface">部署攻略与官方手册</h2>
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: '全部' },
                { id: 'original', label: '本站原创' },
                { id: 'external', label: '官方外链' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setArtFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-label border whitespace-nowrap ${
                  artFilter === tab.id
                    ? 'bg-light-on-surface text-white border-light-on-surface'
                    : 'bg-white text-light-on-surface-variant border-sj-outline-variant'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {filteredArticles.map((art) => (
            <article
              key={art.id}
              onClick={() => {
                if (art.type === 'original') setActiveArticle(art);
              }}
              className={`h-full p-4 rounded-xl bg-white border border-sj-outline-variant hover:border-light-primary transition-colors flex flex-col justify-between gap-3 ${
                art.type === 'original' ? 'cursor-pointer' : ''
              }`}
            >
              <div>
                <span className="font-mono text-[10px] text-light-secondary">{art.tag}</span>
                <h3 className="font-title text-sm text-light-on-surface mt-1 leading-snug">{art.title}</h3>
                <p className="font-body text-xs text-light-on-surface-variant mt-1.5 leading-relaxed">{art.summary}</p>
              </div>
              {art.type === 'original' ? (
                <span className="font-label text-xs text-light-primary">站内阅读 →</span>
              ) : (
                art.url &&
                isSafeExternalUrl(art.url) && (
                  <a
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-xs text-light-secondary hover:underline"
                  >
                    访问官方文档 ↗
                  </a>
                )
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Preserved Global Route & Latency Topology Lab */}
      <section
        id="section-route-lab"
        aria-label="全球 AI 网关路由与延迟拓扑"
        className="order-[2] grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-xl bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[380px]">
          <VpsRouteCanvas activeRoute={activeRoute} />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-mono-sm text-dark-secondary tabular-nums">
                <span>真实端点延迟实测</span>
                <span aria-hidden="true">·</span>
                <span className="text-dark-on-surface-variant">
                  {sortedProviders.length} 家官方 API · {freellmData.latency?.checkedAt}
                </span>
              </div>
              <div className="flex items-center gap-1.5 pointer-events-auto">
                {(
                  [
                    { id: 'tokyo', label: '东京 CN2' },
                    { id: 'sg', label: '新加坡' },
                    { id: 'lax', label: '美西 9929' },
                  ] as const
                ).map((route) => (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => setActiveRoute(route.id)}
                    className={`px-2.5 py-1 rounded font-label text-xs transition-colors ${
                      activeRoute === route.id
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {route.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 my-auto max-w-md">
              <span className="font-mono text-mono-sm text-dark-secondary">API RTT BENCHMARK · VPS · AI GATEWAY</span>
              <h2 className="font-headline text-headline-md text-dark-on-surface text-balance">
                VPS 与 AI 网络：全球路由拓扑与中转方案
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                稳定出口既决定 API 延迟，也直接影响国际账号风控概率。
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <span className="font-mono text-mono-sm text-dark-secondary tabular-nums">
                {ROUTE_TEXT[activeRoute]}
              </span>
              <CopyButton
                text="docker run -d --name new-api --restart unless-stopped -p 3000:3000 -e TZ=Asia/Shanghai -v new-api-data:/data calciumion/new-api:latest"
                label="复制一键网关命令"
                copiedLabel="已复制命令"
                icon="content_copy"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-xs hover:opacity-90"
              />
            </div>
          </div>
        </article>

        <aside
          aria-label="AI 网关一键部署脚本"
          className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-6 gap-4 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h3 className="font-headline text-headline-sm text-light-on-surface">自部署 AI 网关速查</h3>
            <span className="font-mono text-mono-sm text-light-secondary">Docker · WireGuard</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {(
              [
                { id: 'tokyo' as const, label: '1. 东京 CN2 GIA (华东/华南首选)', ms: '38ms' },
                { id: 'sg' as const, label: '2. 新加坡 BGP (东南亚/多模型中转)', ms: '52ms' },
                { id: 'lax' as const, label: '3. 美西 AS9929 (直连北美 API 零中转)', ms: '142ms' },
              ]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveRoute(item.id)}
                className={`p-3 rounded-lg border flex items-center justify-between text-left transition-colors ${
                  activeRoute === item.id
                    ? 'bg-sj-primary-container/40 border-light-primary'
                    : 'bg-white border-light-outline-variant hover:border-light-primary/60'
                }`}
              >
                <span className="font-title text-xs text-light-on-surface">{item.label}</span>
                <span className="font-mono text-xs text-light-secondary tabular-nums">{item.ms}</span>
              </button>
            ))}
          </div>

          <pre className="p-3.5 rounded-lg bg-terminal-bg text-on-terminal font-mono text-mono-sm overflow-x-auto leading-relaxed">
{`# 无需额外 docker-compose.yml，单容器直接启动 New API 聚合网关
docker run -d --name new-api --restart unless-stopped -p 3000:3000 -e TZ=Asia/Shanghai -v new-api-data:/data calciumion/new-api:latest
# 可选：通过 Tailscale 暴露内网子网路由，避免公网直连端口
tailscale up --advertise-routes=10.10.0.0/24`}
          </pre>

          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
            <span className="font-body text-xs text-light-on-surface-variant">
              当前焦点：{activeSubMenu === 'endpoint-latency' || !activeSubMenu ? '端点连通与延迟探测' : activeSubMenu}
            </span>
            <button
              type="button"
              onClick={() => onOpenBrief('gateway-guide')}
              className="font-label text-xs text-light-primary hover:underline"
            >
              查看组网要点 →
            </button>
          </div>
        </aside>
      </section>

      {/* Preserved Section 1: 20 Official API Endpoint RTT Benchmarks */}
      <section
        id="section-endpoint-latency"
        aria-label="20 家模型服务商 API 端点直连延迟实测"
        className="flex flex-col gap-4 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              模型 API 网关大陆直连延迟实测 ({filteredProviders.length}/{sortedProviders.length})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              测试环境：{freellmData.latency?.vantage} · {freellmData.latency?.note}
            </p>
            <p className="font-body text-[11px] text-light-on-surface-variant/85 mt-0.5">
              说明：HTTP <code className="font-mono">401/403</code> 仅代表接口需鉴权，说明端点本身网络可达（并非宕机）；延迟受测试时间、地区与运营商影响，仅供参考。
            </p>
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="延迟区间筛选">
            {(
              [
                { id: 'all', label: '全部端点' },
                { id: 'fast', label: '极速 ≤ 250ms' },
                { id: 'medium', label: '> 250ms' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={latencyFilter === tab.id}
                onClick={() => setLatencyFilter(tab.id)}
                className={`px-3 py-1 rounded font-label text-xs transition-colors ${
                  latencyFilter === tab.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-white text-light-on-surface-variant border border-light-outline-variant'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md bg-white border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">服务商</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">官方 API 探测端点</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">免费模型数</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">连通结论</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">往返延迟 (RTT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredProviders.map((item) => {
                const v = verdictLabel(item.verdict);
                const msVal = typeof item.ms === 'number' ? item.ms : null;
                const msColor =
                  msVal === null
                    ? 'text-light-error'
                    : msVal <= 150
                    ? 'text-light-secondary'
                    : msVal <= 350
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant';
                const endpointOrigin = isSafeExternalUrl(item.endpoint) ? item.endpoint : '';
                return (
                  <tr key={item.providerId} className="hover:bg-light-surface-container-low/60">
                    <td className="py-3 px-4">
                      <div className="font-title text-title-sm text-light-on-surface">{item.provider}</div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant">
                        HTTP {item.status ?? '—'} · {item.checkedAt}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 max-w-md">
                        <code className="font-mono text-mono-sm text-light-on-surface-variant truncate">{item.endpoint}</code>
                        {endpointOrigin && (
                          <CopyButton
                            text={endpointOrigin}
                            label="复制"
                            icon="content_copy"
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm shrink-0 hover:border-light-primary"
                          />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {item.modelCount} 款
                    </td>
                    <td className={`py-3 px-4 font-label text-label-sm ${v.colorClass}`}>{v.label}</td>
                    <td className={`py-3 px-4 text-right font-mono text-mono-md font-semibold tabular-nums ${msColor}`}>
                      {msVal !== null ? `${msVal} ms` : '超时/不可达'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <AdSenseSlot placement="feed" />

      {/* Preserved Section 2: VPS & Edge Hardware Cards */}
      <section
        id="section-vps-hardware"
        aria-label="精选 VPS 节点与边缘网络设备"
        className="flex flex-col gap-5 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
      >
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            高性价比 VPS 与边缘网络硬件评测
          </h2>
          <span className="hidden sm:inline font-mono text-label-sm text-light-secondary">
            含晚高峰丢包率与功耗实测
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {filteredCards.map((card) => (
            <article
              key={card.id}
              className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-white border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onOpenBrief(card.id)}
                  className="block w-full text-left overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group"
                >
                  <EditorialCover
                    cover={vpsCoverMap.get(card.id)!}
                    alt={card.title}
                    className="w-full h-48 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenBrief(card.id)}
                      className="text-left font-title text-sm text-light-on-surface hover:text-light-primary line-clamp-1 min-w-0"
                    >
                      {card.title}
                    </button>
                    <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap tabular-nums">
                      {card.spec}
                    </span>
                  </div>
                  <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">{card.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5 bg-light-surface-container-low/45 border-t border-light-outline-variant/75">
                <span className="font-mono text-sm text-light-primary tabular-nums">{card.price}</span>
                <button
                  type="button"
                  onClick={() => onOpenBrief(card.id)}
                  className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
                >
                  {card.btnText} →
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="rounded-md bg-white border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">节点 / 设备</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">线路 / 芯片</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">规格与带宽</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">晚高峰延迟</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">参考价格</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredRows.map((row) => (
                <tr key={row.node} className="hover:bg-light-surface-container-low/60">
                  <td className="py-3 px-4 font-title text-title-sm text-light-on-surface">{row.node}</td>
                  <td className={`py-3 px-4 font-mono text-mono-sm ${row.lineColor}`}>{row.line}</td>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{row.spec}</td>
                  <td className={`py-3 px-4 font-mono text-mono-sm tabular-nums ${row.rttColor}`}>{row.rtt}</td>
                  <td className="py-3 px-4 text-right font-mono text-mono-sm text-light-primary tabular-nums">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          title="我的公众号 · VPS 测评与网关配置"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      {(() => {
        const vpsOriginalPosts = ORIGINAL_HOME_POSTS.filter((p) => p.channel === 'vps');
        if (vpsOriginalPosts.length === 0) return null;
        return (
          <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-4 shadow-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              VPS 网关与网络实测专题
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vpsOriginalPosts.map((post, idx) => (
                <article
                  key={post.id}
                  className="rounded-lg bg-white border border-sj-outline-variant p-4 flex flex-col justify-between gap-2.5 hover:border-light-primary transition-colors"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-secondary">
                      {post.originLabel} · {post.readMinutes} 分钟阅读
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                      {post.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {post.summary}
                    </p>
                  </div>
                  {onOpenCustomBrief && (
                    <button
                      type="button"
                      onClick={() => onOpenCustomBrief(originalPostToBrief(post, idx))}
                      className="self-start font-label text-label-sm text-light-primary hover:underline"
                    >
                      展开全文摘要 →
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })()}


      {/* Host Steps Modal */}
      {activeHost && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeHost.name}
          onClick={() => setActiveHost(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-sj-outline-variant shadow-2xl overflow-hidden"
          >
            <div className="aspect-[16/9] bg-sj-surface-low overflow-hidden">
              <img
                src={activeHost.img}
                alt={activeHost.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-light-secondary">{activeHost.quota}</span>
                  <h3 className="font-headline text-xl text-light-on-surface mt-0.5">{activeHost.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHost(null)}
                  className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                  aria-label="关闭弹窗"
                >
                  <AppIcon name="close" className="text-[20px]" />
                </button>
              </div>
              <ol className="flex flex-col gap-2">
                {activeHost.steps.map((s, idx) => (
                  <li key={idx} className="flex gap-2.5 text-xs text-light-on-surface leading-relaxed">
                    <span className="font-mono font-semibold text-light-primary shrink-0">0{idx + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              {activeHost.link && isSafeExternalUrl(activeHost.link) && (
                <div className="flex justify-end pt-2 border-t border-sj-outline-variant">
                  <a
                    href={activeHost.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-light-primary text-white text-xs font-label"
                  >
                    前往官方控制台 ↗
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Deploy Original Article Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={() => setActiveArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-sj-outline-variant shadow-2xl p-6 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] text-light-secondary">{activeArticle.tag}</span>
                <h3 className="font-headline text-xl text-light-on-surface mt-1">{activeArticle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                aria-label="关闭弹窗"
              >
                <AppIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {(activeArticle.content || []).map((p, i) => (
                <p key={i} className="font-body text-sm text-light-on-surface leading-relaxed p-3 rounded-lg bg-sj-surface-low border border-sj-outline-variant/60">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
