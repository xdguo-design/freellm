// Build-time prerender: generate real-path static pages from src data so
// crawlers/AdSense see indexable HTML instead of a single hash-routed SPA.
// Runs after `vite build` (see package.json "build"). Output goes to dist/;
// nothing generated here is committed to the repo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AGENT_SERIES } from '../src/data/originalContent.ts';
import { AGENT_PLAYBOOKS } from '../src/data/agentPlaybooks.ts';
import { TESTED_SKILL_SHOWCASES, WATER_RIPPLE_SHOWCASE } from '../src/data/skillShowcases.ts';
import { MODEL_EVAL_DOCS } from '../src/data/modelDocs.ts';
import { MEDICAL_SEMANTIC_ARTICLES } from '../src/data/medicalSeries.ts';
import { DETAILS_OWN_AND_MEDICAL } from '../src/data/templateDetails/ownAndMedical.ts';
import { DETAILS_CREATIVE_AND_EVENTS } from '../src/data/templateDetails/creativeAndEvents.ts';
import { DETAILS_FOOD_AND_DINING } from '../src/data/templateDetails/foodAndDining.ts';
import { DETAILS_PERSONAL_RESUMES } from '../src/data/templateDetails/personalResumes.ts';
import { DETAILS_FAMILY_AND_EDU } from '../src/data/templateDetails/familyAndEdu.ts';
import { DETAILS_ECOMMERCE_AND_LAUNCH } from '../src/data/templateDetails/ecommerceAndLaunch.ts';
import { DETAILS_INDUSTRIAL_AND_IOT } from '../src/data/templateDetails/industrialAndIot.ts';
import { DETAILS_LOCAL_AND_SMB } from '../src/data/templateDetails/localAndSmb.ts';
import { DETAILS_MAKER_WORKSHOPS } from '../src/data/templateDetails/makerWorkshops.ts';
import { DETAILS_NORTHEAST_AGRI } from '../src/data/templateDetails/northeastAgri.ts';
import { DETAILS_NORTHEAST_AGRI_EXTRA } from '../src/data/templateDetails/northeastAgriExtra.ts';
import { DETAILS_LOCAL_LIVELIHOOD } from '../src/data/templateDetails/localLivelihood.ts';
import { DETAILS_LOCAL_LIVELIHOOD_EXTRA } from '../src/data/templateDetails/localLivelihoodExtra.ts';
import { DETAILS_PREMIUM_LIFE } from '../src/data/templateDetails/premiumLife.ts';
import { DETAILS_STUDENT_CAREER } from '../src/data/templateDetails/studentCareer.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://freellm.top';
const ADSENSE = 'ca-pub-2461062743308239';
const TODAY = new Date().toISOString().slice(0, 10);

const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/synced/meta.json'), 'utf8'));
const offersPart1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/synced/offersPart1.json'), 'utf8'));
const offersPart2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/synced/offersPart2.json'), 'utf8'));
const wechatNews = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/synced/wechatNews.json'), 'utf8'));
const synced = { ...meta, offers: [...offersPart1, ...offersPart2] };
const offers: any[] = synced.offers;
const skills: any[] = [WATER_RIPPLE_SHOWCASE, ...TESTED_SKILL_SHOWCASES];
const articles = AGENT_SERIES.flatMap((s) => s.articles.map((a) => ({ ...a, seriesName: s.name })));

const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const trunc = (s: string, n = 150) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

const NAV = [
  ['/', '首页'],
  ['/templates/', '模板画廊'],
  ['/personal-site/', '个人主页'],
  ['/shop-page/', '小店宣传页'],
  ['/student-resume/', '大学生求职'],
  ['/offers/', '免费资源'],
  ['/models/', '模型评测'],
  ['/agents/', 'Agent 教程'],
  ['/skills/', 'Skill 特效'],
  ['/ontology/', 'AI 知识库'],
  ['/deploy/', '上线部署'],
] as const;

interface Page { url: string; title: string; desc: string; body: string; type?: string; date?: string; extraLd?: Record<string, unknown>[] }
const pages: Page[] = [];
const add = (p: Page) => pages.push(p);

function layout(p: Page): string {
  const canonical = SITE + p.url;
  const segments = p.url.split('/').filter(Boolean);
  const breadcrumb = segments.length > 0 ? {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: SITE + '/' },
      ...segments.map((seg, idx) => ({
        '@type': 'ListItem',
        position: idx + 2,
        name: idx === segments.length - 1 ? p.title : seg,
        item: SITE + '/' + segments.slice(0, idx + 1).join('/') + '/',
      })),
    ],
  } : null;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': p.type || 'WebPage',
        name: p.title,
        description: p.desc,
        url: canonical,
        inLanguage: 'zh-CN',
        ...(p.date ? { dateModified: p.date } : {}),
        isPartOf: { '@type': 'WebSite', name: 'FreeLLM', url: SITE + '/' },
        publisher: { '@type': 'Organization', name: 'FreeLLM 实验室', alternateName: '吃饭不刷郭同学', url: SITE + '/' },
      },
      ...(breadcrumb ? [breadcrumb] : []),
      ...(p.extraLd || []),
    ],
  };
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(p.title)} · FreeLLM</title>
<meta name="description" content="${esc(trunc(p.desc))}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:type" content="${p.type === 'Article' ? 'article' : 'website'}" />
<meta property="og:site_name" content="FreeLLM" />
<meta property="og:locale" content="zh_CN" />
<meta property="og:url" content="${canonical}" />
<meta property="og:title" content="${esc(p.title)}" />
<meta property="og:description" content="${esc(trunc(p.desc))}" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JMK4R9519M"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-JMK4R9519M');
function copyPrompt(btn){var pre=btn.parentElement.querySelector('pre');var txt=pre?pre.innerText:'';function done(){btn.textContent='已复制，去发给 AI 吧';try{gtag('event','prompt_copy',{surface:btn.dataset.surface||'prerender',item_id:btn.dataset.item||''})}catch(e){}}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,function(){fallback()})}else{fallback()}
function fallback(){var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}}</script>
<style>body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;max-width:860px;margin:0 auto;padding:24px 20px 64px;line-height:1.8;color:#1e293b}nav a{margin-right:16px;color:#1d4ed8;text-decoration:none}h1{font-size:28px;line-height:1.4}table{border-collapse:collapse;width:100%;margin:16px 0}th,td{border:1px solid #e2e8f0;padding:8px 12px;text-align:left;vertical-align:top}th{background:#f8fafc;width:180px}pre{background:#0f172a;color:#e2e8f0;padding:16px;border-radius:8px;overflow-x:auto;font-size:13px}.meta{color:#64748b;font-size:14px}footer{margin-top:48px;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;padding-top:16px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin:20px 0}
.card{display:block;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;text-decoration:none;color:#1e293b;background:#fff}
.card:hover{border-color:#1d4ed8}
.card img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;background:#f1f5f9}
.card .noimg{aspect-ratio:16/10;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#eff6ff,#f0fdfa);color:#64748b;font-size:13px;padding:12px;text-align:center}
.card .pad{display:block;padding:12px 14px}
.card .ttl{font-weight:600;line-height:1.45}
.card .dsc{display:block;color:#64748b;font-size:13px;line-height:1.6;margin-top:4px}
.hero{background:linear-gradient(135deg,#eff6ff,#f0fdfa);border:1px solid #dbeafe;border-radius:16px;padding:24px;margin:16px 0}
.hero h1{margin:0 0 8px}.hero p{margin:0;color:#475569}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0;padding:0;list-style:none}
.steps li{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.6}
.steps b{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#1d4ed8;color:#fff;align-items:center;justify-content:center;font-size:12px;margin-right:6px}
.stepbox{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:18px 20px;margin:16px 0}
.stepbox h2{margin-top:0}.get{background:#f0fdfa;border-radius:10px;padding:10px 14px;color:#115e59}
.copybtn{background:#1d4ed8;color:#fff;border:0;border-radius:8px;padding:8px 16px;cursor:pointer;font-size:14px}
@media(max-width:640px){body{padding:16px 14px 48px}h1{font-size:24px}nav a{margin-right:10px;font-size:14px}}</style>
</head>
<body>
<nav>${NAV.map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}</nav>
<main>
${p.body}
</main>
<footer>FreeLLM（freellm.top）· 免费 AI 资源与 Agent 实战 · <a href="/">返回首页</a> · <a href="/sitemap.xml">站点地图</a></footer>
</body>
</html>
`;
}

const list = (items: { url: string; title: string; desc?: string }[]) =>
  `<ul>${items.map((i) => `<li><a href="${i.url}">${esc(i.title)}</a>${i.desc ? ` — ${esc(trunc(i.desc, 90))}` : ''}</li>`).join('\n')}</ul>`;

const sectionsHtml = (sections: any[] = []) =>
  sections
    .map(
      (s) => `<h2>${esc(s.heading)}</h2>${(s.paragraphs || []).map((t: string) => `<p>${esc(t)}</p>`).join('')}${
        s.bullets?.length ? `<ul>${s.bullets.map((b: string) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
      }${
        s.table
          ? `<table><tr>${s.table.headers.map((h: string) => `<th>${esc(h)}</th>`).join('')}</tr>${s.table.rows
              .map((r: string[]) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
              .join('')}</table>`
          : ''
      }${s.code ? `<pre>${esc(s.code)}</pre>` : ''}${s.callout ? `<p><strong>${esc(s.callout)}</strong></p>` : ''}`,
    )
    .join('\n');

// ---- Offers ----
add({
  url: '/offers/',
  title: '免费 AI API 与工具资源目录',
  desc: `共 ${offers.length} 条免费 AI 资源，标注免费额度、绑卡要求、国内可用性与核验日期。`,
  body: `<h1>免费 AI API 与工具资源目录</h1><p>共 ${offers.length} 条资源，数据同步于 ${esc(synced.syncedAt)}，每条标注免费机制、访问条件与最后核验日期，额度以官方页面为准。</p>${list(
    offers.map((o) => ({ url: `/offers/${o.id}/`, title: o.name, desc: o.freeSummary })),
  )}`,
});
for (const o of offers) {
  add({
    url: `/offers/${o.id}/`,
    title: o.name,
    desc: o.freeSummary || o.why || o.name,
    type: 'Article',
    date: o.lastVerifiedAt,
    body: `<p class="meta"><a href="/offers/">免费资源</a> / ${esc(o.provider)}</p><h1>${esc(o.name)}</h1>
<p>${esc(o.why || o.freeSummary || '')}</p>
<table>
<tr><th>提供方</th><td>${esc(o.provider)}</td></tr>
<tr><th>模型/产品</th><td>${esc(o.model)}</td></tr>
<tr><th>免费机制</th><td>${esc(o.freeSummary)}</td></tr>
<tr><th>有效期</th><td>${esc(o.validity)}</td></tr>
<tr><th>访问条件</th><td>${esc(o.access)}</td></tr>
<tr><th>可用地区</th><td>${esc(o.availability)}</td></tr>
${o.endpoint ? `<tr><th>接口地址</th><td>${esc(o.endpoint)}</td></tr>` : ''}
<tr><th>最后核验</th><td>${esc(o.lastVerifiedAt)}</td></tr>
</table>
${o.curlExample ? `<h2>调用示例</h2><pre>${esc(o.curlExample)}</pre>` : ''}
<p>官方入口：<a href="${esc(o.registerUrl)}" rel="noopener">${esc(o.registerUrl)}</a>（免费额度与限流以官方控制台为准）</p>
<h2>相关资源</h2>${list(offers.filter((x) => x.id !== o.id && x.productType === o.productType).slice(0, 5).map((x) => ({ url: `/offers/${x.id}/`, title: x.name })))}`,
  });
}

// ---- Model eval docs ----
add({
  url: '/models/',
  title: '免费大模型深度评测',
  desc: `${MODEL_EVAL_DOCS.length} 篇模型评测与选型文档，附实测数据与接入方法。`,
  body: `<h1>免费大模型深度评测</h1>${list(MODEL_EVAL_DOCS.map((d) => ({ url: `/models/${d.id}/`, title: d.title, desc: d.summary })))}<h2>免费资源目录</h2><p><a href="/offers/">查看全部 ${offers.length} 条免费 AI 资源</a></p>`,
});
for (const d of MODEL_EVAL_DOCS) {
  add({
    url: `/models/${d.id}/`,
    title: d.title,
    desc: d.summary,
    type: 'Article',
    date: d.date,
    body: `<p class="meta"><a href="/models/">模型评测</a> / ${esc(d.categoryLabel)} · ${esc(d.date)}</p><h1>${esc(d.title)}</h1><p>${esc(d.summary)}</p>${
      d.points?.length ? `<h2>要点</h2><ul>${d.points.map((t: string) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''
    }${sectionsHtml(d.sections)}${d.cmd ? `<h2>命令</h2><pre>${esc(d.cmd)}</pre>` : ''}`,
  });
}

// ---- Agent tool playbooks (one real page per tool) ----
const CATEGORY_LABEL: Record<string, string> = {
  agent: '通用 Agent',
  ide: 'IDE 桌面端',
  cli: '终端 CLI',
  web: '网页免安装',
};
for (const pb of AGENT_PLAYBOOKS) {
  const bound = articles.filter((a) => pb.boundSeriesIds.includes(a.seriesId));
  add({
    url: `/agents/tools/${pb.id}/`,
    title: `${pb.name} 开荒专栏：安装、插件、选模型与免费接力`,
    desc: pb.oneLiner,
    type: 'Article',
    date: pb.lastVerifiedAt,
    body: `<p class="meta"><a href="/agents/">Agent 教程</a> / 工具开荒专栏 / ${esc(CATEGORY_LABEL[pb.category] || pb.category)}${pb.lastVerifiedAt ? ` · 核验于 ${esc(pb.lastVerifiedAt)}` : ''}</p><h1>${esc(pb.name)}</h1><p>${esc(pb.oneLiner)}</p>
<table>
<tr><th>定位</th><td>${esc(pb.badge)}</td></tr>
${pb.audience ? `<tr><th>适合谁</th><td>${esc(pb.audience)}</td></tr>` : ''}
${pb.pricingNote ? `<tr><th>免费机制</th><td>${esc(pb.pricingNote)}</td></tr>` : ''}
${pb.chinaAccess ? `<tr><th>国内可用性</th><td>${esc(pb.chinaAccess)}</td></tr>` : ''}
<tr><th>官网</th><td><a href="${esc(pb.officialUrl)}" rel="noopener">${esc(pb.officialUrl)}</a></td></tr>
</table>
${pb.strengths?.length ? `<h2>强项</h2><ul>${pb.strengths.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
${pb.limits?.length ? `<h2>短板与避坑</h2><ul>${pb.limits.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
<h2>01 怎么安装</h2><p>${esc(pb.step1Install.summary)}</p><p>${esc(pb.step1Install.platformNote)}</p>${
      pb.step1Install.command ? `<pre>${esc(pb.step1Install.command)}</pre>` : ''
    }<ul>${pb.step1Install.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
<h2>02 怎么配置插件与规则</h2><p>${esc(pb.step2Plugins.summary)}</p><ul>${pb.step2Plugins.items
      .map((i) => `<li><strong>${esc(i.name)}</strong>${i.required ? '（必装）' : ''}：${esc(i.purpose)}</li>`)
      .join('')}</ul>${pb.step2Plugins.configSnippet ? `<pre>${esc(pb.step2Plugins.configSnippet)}</pre>` : ''}
<h2>03 怎么选模型</h2><p>${esc(pb.step3Models.summary)}</p><table><tr><th>场景</th><th>推荐</th><th>理由</th></tr>${pb.step3Models.recommendations
      .map((r) => `<tr><td>${esc(r.scenario)}</td><td>${esc(r.model)}</td><td>${esc(r.reason)}</td></tr>`)
      .join('')}</table>
<h2>04 如何配置上免费模型</h2><p>${esc(pb.step4FreeModel.summary)}</p><p>路线：${esc(pb.step4FreeModel.route)}</p>${
      pb.step4FreeModel.configSnippet ? `<pre>${esc(pb.step4FreeModel.configSnippet)}</pre>` : ''
    }<ol>${pb.step4FreeModel.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p><strong>${esc(pb.step4FreeModel.pitfall)}</strong></p>
${bound.length ? `<h2>相关实战文章</h2>${list(bound.map((a) => ({ url: `/agents/${a.id}/`, title: a.title, desc: a.summary })))}` : ''}
<h2>其他工具专栏</h2>${list(AGENT_PLAYBOOKS.filter((x) => x.id !== pb.id).slice(0, 8).map((x) => ({ url: `/agents/tools/${x.id}/`, title: x.name, desc: x.badge })))}`,
  });
}

// ---- Agent articles ----
add({
  url: '/agents/',
  title: 'Agent 教程与实战系列',
  desc: `${AGENT_PLAYBOOKS.length} 个工具开荒专栏，${AGENT_SERIES.length} 个系列共 ${articles.length} 篇 Agent 工具实战教程。`,
  body: `<h1>Agent 教程与实战系列</h1><p>收录 ${AGENT_PLAYBOOKS.length} 个 AI 编程与通用 Agent 工具（Muse、Trae、Cursor、Claude Code、Codex、Gemini CLI、Antigravity、Copilot、国产 CodeBuddy 等），每个工具一页开荒专栏：选型速览、安装、插件、选模型与免费接力；另有 ${AGENT_SERIES.length} 个系列共 ${articles.length} 篇实战文章。</p><h2>工具开荒专栏（${AGENT_PLAYBOOKS.length}）</h2>${list(
    AGENT_PLAYBOOKS.map((pb) => ({ url: `/agents/tools/${pb.id}/`, title: pb.name, desc: pb.oneLiner })),
  )}${AGENT_SERIES.map(
    (s) => `<h2>${esc(s.name)}</h2><p>${esc(s.description)}</p>${list(s.articles.map((a) => ({ url: `/agents/${a.id}/`, title: a.title, desc: a.summary })))}`,
  ).join('\n')}`,
});
for (const a of articles) {
  add({
    url: `/agents/${a.id}/`,
    title: a.title,
    desc: a.summary,
    type: 'Article',
    date: a.date,
    body: `<p class="meta"><a href="/agents/">Agent 教程</a> / ${esc(a.seriesName)} · ${esc(a.chapter)} · ${esc(a.date)}</p><h1>${esc(a.title)}</h1><p>${esc(a.summary)}</p>${
      a.points?.length ? `<h2>核心要点</h2><ul>${a.points.map((t: string) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''
    }${sectionsHtml(a.sections)}${
      a.checklist?.length ? `<h2>实操清单</h2><ul>${a.checklist.map((t: string) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''
    }${a.cmd ? `<h2>命令</h2><pre>${esc(a.cmd)}</pre>` : ''}${
      a.externalUrl ? `<p>原文：<a href="${esc(a.externalUrl)}" rel="noopener">${esc(a.externalUrl)}</a></p>` : ''
    }<h2>同系列文章</h2>${list(articles.filter((x) => x.seriesId === a.seriesId && x.id !== a.id).map((x) => ({ url: `/agents/${x.id}/`, title: x.title })))}`,
  });
}

// ---- Skills ----
add({
  url: '/skills/',
  title: 'Skill 特效与工具实验室',
  desc: `${skills.length} 款可交互 Skill 特效与工具，附实测场景、性能数据与安装命令。`,
  body: `<h1>Skill 特效与工具实验室</h1><p>共 ${skills.length} 款，每款标注实测场景、实测结果、避坑提示与安装方式。</p>${list(
    skills.map((s) => ({ url: `/skills/${s.slug}/`, title: s.name, desc: s.tagline })),
  )}`,
});
for (const s of skills) {
  add({
    url: `/skills/${s.slug}/`,
    title: s.name,
    desc: s.tagline,
    type: 'Article',
    body: `<p class="meta"><a href="/skills/">Skill 实验室</a> / ${esc(s.categoryLabel)} · ${esc(s.engineLabel)}</p><h1>${esc(s.name)}</h1><p>${esc(s.tagline)}</p>
<table>
<tr><th>来源</th><td>${esc(s.sourceRef)}</td></tr>
<tr><th>实测场景</th><td>${esc(s.testedScenario)}</td></tr>
<tr><th>实测结果</th><td>${esc(s.measuredOutcome)}</td></tr>
<tr><th>避坑提示</th><td>${esc(s.pitfallTip)}</td></tr>
<tr><th>兼容工具</th><td>${esc((s.compatibility || []).join('、'))}</td></tr>
</table>
${s.briefPoints?.length ? `<h2>要点</h2><ul>${s.briefPoints.map((t: string) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
<h2>安装</h2><pre>${esc(s.installCmd)}</pre>
${s.skillMdUrl ? `<p>SKILL.md：<a href="${esc(s.skillMdUrl)}">${esc(s.skillMdUrl)}</a></p>` : ''}`,
  });
}


// ---- Templates (gallery) ----
// Gallery cards previously lived only in a hash-routed SPA modal: no URL,
// nothing for crawlers to index or for articles to deep-link. Generate one
// real-path page per VISIBLE template (same quality gate as HomeView:
// PENDING_ARTWORK_IDS stay hidden until their bespoke covers land).
const TEMPLATE_DETAILS: Record<string, any> = {
  ...DETAILS_OWN_AND_MEDICAL, ...DETAILS_CREATIVE_AND_EVENTS, ...DETAILS_FOOD_AND_DINING,
  ...DETAILS_PERSONAL_RESUMES, ...DETAILS_FAMILY_AND_EDU, ...DETAILS_ECOMMERCE_AND_LAUNCH,
  ...DETAILS_INDUSTRIAL_AND_IOT, ...DETAILS_LOCAL_AND_SMB, ...DETAILS_MAKER_WORKSHOPS,
  ...DETAILS_NORTHEAST_AGRI, ...DETAILS_NORTHEAST_AGRI_EXTRA, ...DETAILS_LOCAL_LIVELIHOOD,
  ...DETAILS_LOCAL_LIVELIHOOD_EXTRA, ...DETAILS_PREMIUM_LIFE, ...DETAILS_STUDENT_CAREER,
};
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const quotedIds = (block: string) => [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]);
const orderBlock = readSrc('src/data/sjGalleryData.ts').match(/SJ_TEMPLATES_ORDER = \[([\s\S]*?)\];/)?.[1] || '';
const pendingBlock = readSrc('src/views/HomeView.tsx').match(/PENDING_ARTWORK_IDS = new Set<string>\(\[([\s\S]*?)\]\)/)?.[1] || '';
const pendingIds = new Set(quotedIds(pendingBlock.replace(/\/\/.*$/gm, '')));
// Basic card fields parsed from gallery sources (those modules import .jpg
// covers, so they cannot be imported by tsx directly).
const cardFields = new Map<string, Record<string, string>>();
const galleryFiles = [
  'src/data/ownProducts.ts',
  ...fs.readdirSync(path.join(ROOT, 'src/data/galleryTemplates'))
    .filter((f) => f.endsWith('.ts') && !['types.ts', 'heroImages.ts', 'stylesAndEffects.ts', 'radarAndTutorials.ts', 'deployAndKb.ts'].includes(f))
    .map((f) => `src/data/galleryTemplates/${f}`),
];
// Cover thumbnails: gallery modules import cover images (img: imgX), which
// vite emits to dist/assets/<stem>-<hash>.<ext>. Map import var -> source
// file stem, then resolve the hashed asset already present in dist.
const distAssets = fs.existsSync(path.join(DIST, 'assets')) ? fs.readdirSync(path.join(DIST, 'assets')) : [];
const resolveCover = (stem: string) => {
  if (!stem) return '';
  const hit = distAssets.find((f) => f.startsWith(stem + '-') && /\.(jpe?g|png|webp|avif|svg)$/i.test(f));
  return hit ? `/assets/${hit}` : '';
};
for (const rel of galleryFiles) {
  const src = readSrc(rel);
  const importStems = new Map<string, string>(
    [...src.matchAll(/import\s+(\w+)\s+from\s+'[^']*\/([^/'.]+)\.[a-z]+'/g)].map((m) => [m[1], m[2]]),
  );
  const starts = [...src.matchAll(/\bid: '([^']+)'/g)];
  starts.forEach((m, i) => {
    const chunk = src.slice(m.index, starts[i + 1]?.index ?? src.length);
    const field = (name: string) =>
      chunk.match(new RegExp(`\\b${name}:\\s*'((?:[^'\\\\]|\\\\.)*)'`))?.[1]?.replace(/\\'/g, "'") || '';
    const tags = chunk.match(/\btags: \[([^\]]*)\]/)?.[1] || '';
    cardFields.set(m[1], {
      title: field('title'), shortTitle: field('shortTitle'), style: field('style'),
      sceneLabel: field('sceneLabel'), featureLabel: field('featureLabel'),
      prompt: field('prompt'), deploy: field('deploy'), privacy: field('privacy'),
      tags: quotedIds(tags).join('、'),
      cover:
        chunk.match(/\bimg:\s*'(\/[^']+)'/)?.[1] ||
        resolveCover(importStems.get(chunk.match(/\bimg:\s*(\w+)/)?.[1] || '') || ''),
    });
  });
}
const ownIds = [...readSrc('src/data/ownProducts.ts').matchAll(/\bid: '([^']+)'/g)].map((m) => m[1]);
const visibleTemplateIds = [...ownIds, ...quotedIds(orderBlock)].filter((id) => !pendingIds.has(id) && cardFields.has(id));
const templatePages = visibleTemplateIds.map((id) => ({ id, card: cardFields.get(id)!, detail: TEMPLATE_DETAILS[id] }));
const templateFaq = [
  {
    q: '免费做个人网站、小公司官网或宣传站用什么模板？',
    a: `可在 FreeLLM 网站模板画廊（共 ${templatePages.length} 款）按场景挑选模板，复制页面内的建站提示词发给任意支持网页生成的 AI 工具，替换真实文字和联系方式后即可免费发布到 Cloudflare Pages、GitHub Pages 或 Vercel。`,
  },
  {
    q: '不会写代码，怎么给实体小店或助农摊位做宣传网页？',
    a: '优先选择带大字号排版、一键拨打电话（href="tel:"）和透明报价单的模板，如社区修鞋配钥匙手艺名片、社区食堂今日菜单、黑土新米直发产地店；纯静态页未接后台时须诚实提示直接电话联系。',
  },
];
add({
  url: '/templates/',
  title: '个人网站、小公司官网与宣传站免费 AI 模板画廊',
  desc: `${templatePages.length} 款免费中文网站模板：选样式、复制提示词给 AI 即可建站。覆盖个人主页、大学生求职简历、小公司企业官网、餐饮门店、社区手艺名片与东北助农等场景。`,
  type: 'CollectionPage',
  date: TODAY,
  extraLd: [
    {
      '@type': 'FAQPage',
      mainEntity: templateFaq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
  body: `<h1>个人网站、小公司官网与宣传站免费 AI 模板画廊</h1>
<p>共 ${templatePages.length} 款免费模板。不会写代码也能做出好用、好看的网页：① 按场景选样式 ② 复制页内建站提示词发给任意免费 AI ③ 替换为自己的真实内容，免费上线。</p>
<h2>高频场景快速入口</h2>
<ul>
  <li><strong>个人网站与求职简历</strong>：<a href="/personal-site/">个人主页/工作站方案</a>、<a href="/templates/personal-homepage/">独立创作者主页</a>、<a href="/templates/personal-resume/">极简在线简历</a>、<a href="/student-resume/">大学生求职简历专区</a></li>
  <li><strong>小公司与企业官网</strong>：<a href="/templates/smb-standard-corp/">中小企业标准官网</a>、<a href="/templates/smb-lead-landing/">高转化获客落地页</a>、<a href="/templates/local-booking-hub/">门店在线预约站</a>、<a href="/templates/arch-construction-corp/">建筑工程官网</a></li>
  <li><strong>餐饮门店与手艺名片</strong>：<a href="/shop-page/">小店宣传页方案</a>、<a href="/templates/food-breakfast-shop/">早点铺菜单</a>、<a href="/templates/food-bakery-cake/">手作烘焙坊</a>、<a href="/templates/live-repair-craft/">社区修鞋配钥匙名片</a>、<a href="/templates/live-community-canteen/">社区食堂今日菜单</a></li>
  <li><strong>东北助农产地直发</strong>：<a href="/templates/agri-northeast-rice/">黑土新米产地店</a>、<a href="/templates/agri-changbai-specialty/">长白山山珍礼盒</a>、<a href="/templates/agri-grain-coop/">杂粮合作社主页</a>、<a href="/templates/agri-chagan-fish/">冬捕鲜鱼预售站</a></li>
</ul>
<h2>常见问题</h2>
${templateFaq.map((f) => `<p><strong>${esc(f.q)}</strong> ${esc(f.a)}</p>`).join('\n')}
<h2>全部模板（${templatePages.length}）</h2>
<div class="cards">${templatePages
    .map((t) => {
      const ttl = t.card.title || t.card.shortTitle;
      const dsc = t.detail?.tagline || t.card.sceneLabel || '';
      const thumb = t.card.cover
        ? `<img src="${esc(t.card.cover)}" alt="${esc(ttl)}" loading="lazy" />`
        : `<span class="noimg">${esc(t.card.style || '模板预览')}</span>`;
      return `<a class="card" href="/templates/${t.id}/">${thumb}<span class="pad"><span class="ttl">${esc(ttl)}</span>${dsc ? `<span class="dsc">${esc(trunc(dsc, 70))}</span>` : ''}</span></a>`;
    })
    .join('\n')}</div>`,
});
for (const t of templatePages) {
  const d = t.detail || {};
  const title = t.card.title || d.headline || t.card.shortTitle;
  add({
    url: `/templates/${t.id}/`,
    title,
    desc: d.tagline || t.card.sceneLabel || title,
    type: 'Article',
    body: `<p class="meta"><a href="/templates/">模板画廊</a>${d.categoryLabel ? ` / ${esc(d.categoryLabel)}` : ''}${t.card.style ? ` · ${esc(t.card.style)}` : ''}</p><h1>${esc(title)}</h1>${d.headline && d.headline !== title ? `<p><strong>${esc(d.headline)}</strong></p>` : ''}${d.tagline ? `<p>${esc(d.tagline)}</p>` : ''}
<table>
${t.card.sceneLabel ? `<tr><th>适用场景</th><td>${esc(t.card.sceneLabel)}</td></tr>` : ''}
${d.audience ? `<tr><th>适合谁</th><td>${esc(d.audience)}</td></tr>` : ''}
${t.card.featureLabel ? `<tr><th>核心功能</th><td>${esc(t.card.featureLabel)}</td></tr>` : ''}
${t.card.tags ? `<tr><th>标签</th><td>${esc(t.card.tags)}</td></tr>` : ''}
${t.card.deploy ? `<tr><th>部署</th><td>${esc(t.card.deploy)}</td></tr>` : ''}
</table>
${(d.creatorNotes || []).map((n: string) => `<p>${esc(n)}</p>`).join('\n')}
${(d.highlights || []).map((h: any) => `<h2>${esc(h.heading)}</h2><p>${esc(h.body)}</p>`).join('\n')}
${d.pageModules?.length ? `<h2>页面模块</h2><ul>${d.pageModules.map((m: string) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
${t.card.prompt ? `<h2>建站提示词（复制给 AI 即可开工）</h2><pre>${esc(t.card.prompt)}</pre>` : ''}
<p>在 <a href="/">FreeLLM 模板画廊</a> 里可以看这款模板的动态效果；免费大模型与每日优惠见 <a href="/offers/">免费资源目录</a>。</p>`,
  });
}


// ---- Student career zone （大学生求职专区） ----
// 一条龙：选简历模板 → 复制提示词 → 免费 AI 生成 → 换真实经历 →
// 导出 PDF + 免费发布网页 → 面试递链接。免费工具条目直接取 offers 数据，
// 额度以官方页为准，不在文案里写死数字。
const STUDENT_TEMPLATE_IDS = [
  'student-graduate-resume', 'student-intern-resume', 'student-postgrad-interview',
  'personal-resume', 'personal-homepage', 'terminal-resume', 'editorial-bio',
  'zine-cv', 'swiss-arch-portfolio', 'hp-graffiti-resume',
];
const studentTemplates = STUDENT_TEMPLATE_IDS
  .map((id) => templatePages.find((t) => t.id === id))
  .filter(Boolean) as typeof templatePages;
const STUDENT_TOOL_IDS = [
  'kimi-k32-flash-product', 'claude-sonnet-5-6-free', 'trae', 'codebuddy',
  'zhipu-glm-4-7-flash-free-api', 'google-ai-studio-free',
];
const studentTools = STUDENT_TOOL_IDS
  .map((id) => offers.find((o) => o.id === id))
  .filter(Boolean);
add({
  url: '/student-resume/',
  title: '大学生求职简历专区：免费 AI + 简历模板提示词，做出漂亮简历并免费发布',
  desc: '应届求职、找实习、考研复试三套大学生简历模板，复制提示词丢给免费 AI 工具，换上自己的真实经历，导出 PDF 并免费发布成网页链接，面试递链接。',
  type: 'Article',
  date: TODAY,
  extraLd: [
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: '大学生用 FreeLLM 模板做求职简历网页真的全程免费吗？', acceptedAnswer: { '@type': 'Answer', text: '模板提示词免费，推荐的 AI 工具提供免费额度，GitHub Pages、Cloudflare Pages 和 Vercel 均提供免费静态托管档；具体额度规则以各官方页面为准。' } },
        { '@type': 'Question', name: '不会写代码能把简历做成网页并导出 PDF 吗？', acceptedAnswer: { '@type': 'Answer', text: '可以。只需复制模板提示词发给免费 AI 生成网页，把示例内容换成真实经历，用浏览器打印另存为 PDF 即可网申，也可免费发布成网页链接。' } },
      ],
    },
  ],
  body: `<p class="meta"><a href="/templates/">模板画廊</a> / 大学生求职</p>
<h1>大学生求职简历专区：不用花钱，做出一份漂亮简历</h1>
<p>找实习、校招、考研复试，简历都是第一关。这条路全程免费：选一套简历模板，复制它的提示词，丢给免费 AI 工具生成网页，把内容换成你自己的真实经历，再导出 PDF 投递、免费发布成链接面试时递过去。不用买简历会员，不用学代码。</p>
<h2>第一步：按你的阶段选模板</h2>
<p>大四找工作选应届简历，大二大三找实习选实习简历，考研复试选自我介绍页。想更有个性的，下面还有终端风、杂志风、拼贴风等已有模板可选——每套都带可直接复制的提示词。</p>
${list(studentTemplates.map((t) => ({ url: `/templates/${t.id}/`, title: t.card.title || t.card.shortTitle, desc: t.detail?.tagline || t.card.sceneLabel })))}
<h2>第二步：把提示词丢给免费 AI</h2>
<p>打开模板页，复制「建站提示词」，粘贴到下面任意一个免费 AI 工具里发送，它就会生成简历网页的代码或预览。额度与可用性以各官方页面为准，本站<a href="/offers/">免费资源目录</a>每日核查更新。</p>
${list(studentTools.map((o: any) => ({ url: `/offers/${o.id}/`, title: o.name, desc: o.freeSummary })))}
<h2>第三步：换成你自己的真实经历</h2>
<ul>
<li>把学校、专业、项目、成绩逐项换成你的真实信息；模板里的示例数字一个都不要留。</li>
<li>每段经历写清三件事：做了什么、用了什么工具、结果是多少。没有数字就写清交付了什么，千万别编——面试一追问就露馅。</li>
<li>技能只写真会用的。不会的删掉，会一点的如实标注水平。</li>
<li>让 AI 帮你改措辞可以，让它替你编经历不行；改完自己通读一遍，确认每句都经得起问。</li>
</ul>
<h2>第四步：导出 PDF + 免费发布成网页</h2>
<ul>
<li><strong>导出 PDF</strong>：用浏览器打开生成的简历页，打印（Ctrl/Cmd + P）选「另存为 PDF」，网申附件和纸质简历就有了。</li>
<li><strong>GitHub Pages（免费）</strong>：注册 GitHub，新建仓库，把 AI 生成的 index.html 上传，仓库 Settings → Pages 选 main 分支，几分钟后就有 username.github.io 链接。</li>
<li><strong>Cloudflare Pages（免费）</strong>：注册 Cloudflare，Pages 里直接上传文件夹或连 GitHub 仓库，自动给一个 pages.dev 链接。</li>
<li><strong>Vercel（免费）</strong>：用 GitHub 登录 Vercel，导入仓库一键部署，得到 vercel.app 链接。</li>
</ul>
<p>发布前检查：链接在手机上打开排版正常、电话邮箱没写错、没有留下模板示例内容。</p>
<h2>第五步：面试时这样用</h2>
<ul>
<li>招聘软件和邮件里附上链接，HR 点开就是排版好的简历页，比附件更容易被打开。</li>
<li>双选会、面试现场把链接做成二维码印在纸质简历角落，面试官扫码看项目细节。</li>
<li>考研复试提前联系导师，邮件里附自我介绍页链接，导师先认识你，复试时更有话聊。</li>
<li>面试前用免费 AI 模拟提问：把简历内容发给它，让它按岗位出题，你逐题练答，答不上来的就是要补的功课。</li>
</ul>
<h2>常见问题</h2>
<p><strong>真的全程免费吗？</strong>模板提示词免费，上面列的 AI 工具都有免费额度，GitHub Pages / Cloudflare Pages / Vercel 都有免费托管档。额度规则以各官方页面为准。</p>
<p><strong>不会代码能做吗？</strong>能。你要做的只有复制提示词、把经历发给 AI、按步骤上传文件。卡在哪一步，就把报错原样发给 AI 问它。</p>
<p><strong>简历能写得「好看一点」吗？</strong>排版和措辞可以优化，经历和数字必须真实。夸大到面试答不上来，等于自己挖坑。</p>
<p>更多免费模型与工具见 <a href="/offers/">免费资源目录</a>，全部模板见 <a href="/templates/">模板画廊</a>。</p>`,
});


// ---- Solution pages （打包方案：个人主页/工作站 + 小店宣传页） ----
// Same five-step path as the student zone, for the two other homepage goals:
// pick a real gallery template -> copy its prompt to a free AI -> swap in
// your own content -> launch free -> keep editing later. Template cards and
// free-tool entries come from the same data as the gallery/offers, so links,
// covers and quotas stay truthful; no invented numbers or sales claims.
const templateCards = (ids: string[]) =>
  `<div class="cards">${ids
    .map((id) => templatePages.find((t) => t.id === id))
    .filter(Boolean)
    .map((t: any) => {
      const ttl = t.card.title || t.card.shortTitle;
      const dsc = t.detail?.tagline || t.card.sceneLabel || '';
      const thumb = t.card.cover
        ? `<img src="${esc(t.card.cover)}" alt="${esc(ttl)}" loading="lazy" />`
        : `<span class="noimg">${esc(t.card.style || '模板预览')}</span>`;
      return `<a class="card" href="/templates/${t.id}/">${thumb}<span class="pad"><span class="ttl">${esc(ttl)}</span>${dsc ? `<span class="dsc">${esc(trunc(dsc, 70))}</span>` : ''}</span></a>`;
    })
    .join('\n')}</div>`;
const promptBox = (id: string, surface: string) => {
  const t = templatePages.find((x) => x.id === id);
  if (!t?.card.prompt) return '';
  return `<p>不想先挑？直接复制这一套的提示词开工（${esc(t.card.title || t.card.shortTitle)}）：</p><div><pre>${esc(t.card.prompt)}</pre><button class="copybtn" type="button" data-surface="${surface}" data-item="${id}" onclick="copyPrompt(this)">复制提示词</button></div>`;
};
const freeToolsList = () => list(studentTools.map((o: any) => ({ url: `/offers/${o.id}/`, title: o.name, desc: o.freeSummary })));
const launchSteps = `<ul>
<li><strong>Cloudflare Pages（免费）</strong>：注册 Cloudflare，进 Pages 直接上传装着 index.html 的文件夹，或连接 GitHub 仓库，自动给你一个 pages.dev 链接。</li>
<li><strong>GitHub Pages（免费）</strong>：注册 GitHub，新建仓库上传 index.html，仓库 Settings → Pages 选 main 分支，几分钟后就有 username.github.io 链接。</li>
<li><strong>Vercel（免费）</strong>：用 GitHub 登录 Vercel，导入仓库一键部署，得到 vercel.app 链接。</li>
</ul>
<p>三家都有免费档，不用买服务器、不用备案。额度与规则以各官方页面为准。发布前在手机上打开链接检查一遍：排版正常、电话和链接没写错、没有留下模板示例内容。</p>`;
const keepEditing = `<ul>
<li><strong>改文字和图片</strong>：把现在的页面文件发回给 AI，直接说「把标题改成……」「换上这张照片」「加一个作品栏目」，它改好你再上传覆盖。</li>
<li><strong>换风格</strong>：回到<a href="/templates/">模板画廊</a>挑一套新样子，复制提示词时加一句「内容用我现有的，只换设计」，AI 会保留你的内容重做版面。</li>
<li><strong>留好源文件</strong>：index.html 和图片在自己电脑和仓库里各存一份，任何时候都能继续改，不被某个平台绑住。</li>
<li><strong>卡住就问 AI</strong>：把报错或截图原样发给它，说明「我是新手，一步步教我」，照着做即可。</li>
</ul>`;

add({
  url: '/personal-site/',
  title: '个人主页/工作站方案：选模板、复制提示词，免费 AI 帮你做出自己的网站',
  desc: '新手五步做出个人主页或工作站：从画廊挑真实模板，复制提示词给免费 AI，换成自己的介绍和作品，免费上线，以后随时继续改。不用代码，不用买服务器。',
  type: 'Article',
  date: TODAY,
  body: `<p class="meta"><a href="/templates/">模板画廊</a> / 个人主页·工作站方案</p>
<div class="hero"><h1>个人主页 / 工作站：不会代码，也能拥有自己的网站</h1>
<p>介绍自己、放作品、整理常用工具——这是一整套带设计的方案：样子已经设计好，你复制提示词给免费 AI，它照着做出来，你换上自己的内容，免费发布成链接。以后想改，随时接着改。</p></div>
<ol class="steps">
<li><b>1</b>选一个喜欢的样子</li>
<li><b>2</b>复制提示词给免费 AI</li>
<li><b>3</b>换成你自己的内容</li>
<li><b>4</b>免费上线拿链接</li>
<li><b>5</b>以后随时继续改</li>
</ol>
<p>第二步先说清：选好模板后，复制模板页里的「建站提示词」，粘贴到任意一个免费 AI 工具（下方列出）发送，AI 会按这套设计生成你的网页初稿；你再把示例内容换成自己的，免费上线。</p>
<div class="stepbox"><h2>第一步：选模板——先喜欢上一个样子</h2>
<p>下面都是画廊里真实的个人主页与工作站模板，点开看适用场景、页面模块和提示词。想介绍自己、放作品选个人主页；想把待办、笔记、常用链接收进一个页面选工作站。</p>
${templateCards(['personal-homepage', 'creator-link-bio', 'editorial-bio', 'swiss-arch-portfolio', 'ws-office-daily-hub', 'ws-creator-brutalist-os', 'personal-reading', 'indie-seo-blog'])}
<p class="get">这一步得到：一套现成的设计（版面、配色、栏目都想好了），不用自己从空白页开始。</p></div>
<div class="stepbox"><h2>第二步：复制提示词，发给免费 AI</h2>
<p>打开选好的模板页，复制「建站提示词」，粘贴到下面任意一个免费 AI 工具里发送，它就会生成你的网页。额度与可用性以各官方页面为准，本站<a href="/offers/">免费资源目录</a>每日核查更新。</p>
${freeToolsList()}
${promptBox('personal-homepage', 'personal-site')}
<p class="get">这一步得到：一个能打开预览的网页初稿，样子和模板一致，内容还是示例。</p></div>
<div class="stepbox"><h2>第三步：换成你自己的内容</h2>
<ul>
<li>名字、一句话介绍、头像或代表图先换掉，这是别人第一眼看到的。</li>
<li>作品、经历、链接逐项换成你的真实内容；示例数字和示例人名一个都不要留。</li>
<li>不想露的删掉：电话、住址这类私人信息，没有必要就别放公开页面。</li>
<li>改法很简单：直接对 AI 说「把介绍改成……」「作品换成这三件」，不用自己改代码。</li>
</ul>
<p class="get">这一步得到：一个真正属于你的页面，内容经得起别人细看。</p></div>
<div class="stepbox"><h2>第四步：免费上线，拿到你的链接</h2>
${launchSteps}
<p class="get">这一步得到：一个能发朋友圈、放简历、印名片的网址。</p></div>
<div class="stepbox"><h2>第五步：以后想改，随时继续</h2>
${keepEditing}
<p class="get">这套方案不是一次性作业：内容和设计都能一直往下长。</p></div>
<h2>常见问题</h2>
<p><strong>真的不用花钱？</strong>模板提示词免费，上面列的 AI 工具都有免费额度，三家托管都有免费档。想用自己的域名是可选消费，不绑也不影响使用。</p>
<p><strong>工作站和个人主页有什么区别？</strong>个人主页是给别人看的门面；工作站是给自己用的桌面——待办、笔记、常用链接、AI 工具入口收在一个页面。两个可以各做一个，也可以先做一个。</p>
<p><strong>页面会被别人搜到吗？</strong>发布成公开链接后，搜索引擎可能收录。不想公开的内容不要放上去；只想自己看，可以只保存在本地或仓库设为私有。</p>
<p>找工作用的简历页见<a href="/student-resume/">大学生求职专区</a>；开店用的宣传页见<a href="/shop-page/">小店宣传页方案</a>；全部模板见<a href="/templates/">模板画廊</a>。</p>`,
});

add({
  url: '/shop-page/',
  title: '小店宣传页方案：菜单、招牌、电话地址一页说清，免费上线发二维码',
  desc: '餐饮小店和本地商家五步做出宣传页：从画廊挑早点铺、咖啡馆、维修等真实模板，复制提示词给免费 AI，换上自己的菜单价格、电话地址，免费上线，做成二维码贴店里、发朋友圈。',
  type: 'Article',
  date: TODAY,
  body: `<p class="meta"><a href="/templates/">模板画廊</a> / 小店宣传页方案</p>
<div class="hero"><h1>小店宣传页：菜单和招牌，一页说清</h1>
<p>顾客最想知道的就四件事：卖什么、多少钱、在哪、怎么联系。这套方案把它们做成一个好看的页面：样子已经设计好，你复制提示词给免费 AI，换上自己的菜单、价格、电话和地址，免费上线，再把链接做成二维码贴在店里、发到朋友圈。</p></div>
<ol class="steps">
<li><b>1</b>选一个像你店的样子</li>
<li><b>2</b>复制提示词给免费 AI</li>
<li><b>3</b>换菜单、价格、电话、地址</li>
<li><b>4</b>免费上线拿链接</li>
<li><b>5</b>做二维码分享，随时改价</li>
</ol>
<p>第二步先说清：选好模板后，复制模板页里的「建站提示词」，粘贴到任意一个免费 AI 工具（下方列出）发送，AI 会按这套设计生成你的宣传页初稿；你再把示例菜单、价格、电话、地址换成自己店的，免费上线做二维码。</p>
<div class="stepbox"><h2>第一步：选模板——挑最像你店的那套</h2>
<p>下面都是画廊里真实的小店与本地商家模板：早点铺、咖啡馆、烘焙、修鞋配钥匙、上门维修……点开看页面模块和提示词，选栏目最贴合你生意的一套。</p>
${templateCards(['food-breakfast-shop', 'pour-over-cafe', 'food-bakery-cake', 'food-wonton-noodle', 'popcorn-coffee-cafe', 'live-repair-craft', 'live-home-repair', 'live-fried-rice'])}
<p class="get">这一步得到：一套现成的店面设计——招牌、菜单、价格、联系方式的位置都排好了。</p></div>
<div class="stepbox"><h2>第二步：复制提示词，发给免费 AI</h2>
<p>打开选好的模板页，复制「建站提示词」，粘贴到下面任意一个免费 AI 工具里发送，它就会生成你的宣传页。额度与可用性以各官方页面为准，本站<a href="/offers/">免费资源目录</a>每日核查更新。</p>
${freeToolsList()}
${promptBox('food-breakfast-shop', 'shop-page')}
<p class="get">这一步得到：一个能打开预览的宣传页初稿，菜单和价格还是示例。</p></div>
<div class="stepbox"><h2>第三步：换成你店的真实信息</h2>
<ul>
<li><strong>招牌</strong>：店名、一句话特色、营业时间先换掉。</li>
<li><strong>菜单和价格</strong>：逐项换成你真实在卖的和真实价格；示例菜品和示例价一个都不要留，写错价最伤顾客信任。</li>
<li><strong>电话和地址</strong>：电话写能打通的，地址写顾客能找到的（带门牌或地标）；有微信就加微信号，方便老客下单。</li>
<li><strong>照片</strong>：换上自己拍的店面和招牌菜照片，真实比精修更招人。</li>
<li>改法很简单：直接对 AI 说「菜单换成这些，价格是……」「电话改成……」，不用自己改代码。</li>
</ul>
<p class="get">这一步得到：一页顾客扫一眼就懂、能直接打电话找上门的宣传页。</p></div>
<div class="stepbox"><h2>第四步：免费上线，拿到链接</h2>
${launchSteps}
<p class="get">这一步得到：一个属于你店的网址，不用买服务器，也不用交年费。</p></div>
<div class="stepbox"><h2>第五步：做成二维码分享，价格随时改</h2>
<ul>
<li><strong>二维码贴店里</strong>：把链接用任意免费二维码工具生成二维码，打印贴在收银台、桌角、门口，顾客扫码看菜单。</li>
<li><strong>发朋友圈和微信群</strong>：链接直接发，老客点开就是最新菜单；换季、上新、改营业时间，改完页面链接不变。</li>
<li><strong>改价改菜单</strong>：把页面文件发回给 AI，说清改哪几项，它改好你重新上传覆盖，几分钟生效。</li>
<li><strong>留好源文件</strong>：index.html 和照片在自己手机、电脑和仓库里各存一份，随时能继续改。</li>
</ul>
<p class="get">页面跟着生意一起长：上新、调价、换招牌，都不用重新做。</p></div>
<h2>常见问题</h2>
<p><strong>能在线下单收款吗？</strong>宣传页本身是展示页，没有后台和支付。顾客看完菜单打电话或加微信下单，这是小店最稳的接法；页面里把电话和微信放显眼处即可。</p>
<p><strong>真的不用花钱？</strong>模板提示词免费，上面列的 AI 工具都有免费额度，三家托管都有免费档。打印二维码贴纸是唯一可能的线下花费。</p>
<p><strong>不会打字怎么办？</strong>菜单拍张照片发给 AI，让它照着录入，你再逐项核对价格。核对这一步不能省。</p>
<p>个人主页和工作站见<a href="/personal-site/">个人主页方案</a>；简历页见<a href="/student-resume/">大学生求职专区</a>；全部模板见<a href="/templates/">模板画廊</a>。</p>`,
});

// ---- Ontology / medical ----
const kepu = [
  ['/kepu/semantic-engine-01-static-rdf.html', '语义工程 01：静态 RDF 三元组'],
  ['/kepu/semantic-engine-02-semantic-disambiguation.html', '语义工程 02：语义消歧'],
  ['/kepu/semantic-engine-03-runtime-ontology.html', '语义工程 03：运行态本体'],
  ['/kepu/semantic-engine-04-agent-safety-loop.html', '语义工程 04：Agent 安全闭环'],
] as const;
add({
  url: '/ontology/',
  title: 'AI 知识库：语义本体与医疗科普',
  desc: 'RDF/OWL/SHACL 语义工程与医疗信息化科普长文目录。',
  body: `<h1>AI 知识库：语义本体与医疗科普</h1><h2>医疗语义工程四部曲</h2>${list(
    MEDICAL_SEMANTIC_ARTICLES.map((m) => ({ url: m.htmlPath, title: m.title, desc: m.subtitle })),
  )}<h2>语义引擎科普</h2>${list(kepu.map(([url, title]) => ({ url, title })))}`,
});

// ---- Deploy / latency ----
const lat = synced.latency;
add({
  url: '/deploy/',
  title: '上线部署与 API 延迟实测',
  desc: `${lat.providers.length} 家大模型 API 端点延迟实测（${lat.checkedAt}，${lat.vantage}）。`,
  body: `<h1>上线部署与 API 延迟实测</h1><p>${esc(lat.note)}。测量日期 ${esc(lat.checkedAt)}，测量位置：${esc(lat.vantage)}。</p>
<table><tr><th>提供方</th><th>端点</th><th>状态码</th><th>延迟</th></tr>
${lat.providers.map((p: any) => `<tr><td>${esc(p.provider)}</td><td>${esc(p.endpoint)}</td><td>${esc(p.status)}</td><td>${esc(p.ms)} ms</td></tr>`).join('\n')}
</table>`,
});

// ---- Write pages ----
if (!fs.existsSync(DIST)) throw new Error('dist/ missing: run vite build first');
for (const p of pages) {
  const dir = path.join(DIST, p.url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), layout(p));
}

// ---- Sitemap (HTML pages only) ----
const sitemapUrls = [
  { url: '/', pri: '1.0' },
  ...pages.map((p) => ({ url: p.url, pri: p.url.split('/').filter(Boolean).length <= 1 ? '0.9' : '0.8' })),
  ...MEDICAL_SEMANTIC_ARTICLES.map((m) => ({ url: m.htmlPath, pri: '0.85' })),
  ...kepu.map(([url]) => ({ url, pri: '0.8' })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
  .map((u) => `  <url><loc>${SITE}${u.url}</loc><lastmod>${TODAY}</lastmod><priority>${u.pri}</priority></url>`)
  .join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);

// ---- llms.txt & llms-full.txt: preserve curated GEO sections and refresh live counts/dates ----
const llmsSrc = fs.readFileSync(path.join(ROOT, 'public/llms.txt'), 'utf8');
const llms = llmsSrc
  .replace(/截至 \d{4}-\d{2}-\d{2}/, `截至 ${TODAY}`)
  .replace(/核实更新时间: \d{4}-\d{2}-\d{2}/g, `核实更新时间: ${TODAY}`)
  .replace(/\d+ 款精选个人网站/, `${templatePages.length} 款精选个人网站`)
  .replace(/\d+ 款免费建站提示词模板/, `${templatePages.length} 款免费建站提示词模板`)
  .replace(/\d+ 条持续核验的免费大模型 API/, `${offers.length} 条持续核验的免费大模型 API`)
  .replace(/\d+ 篇免费大模型评测与选型文档/, `${MODEL_EVAL_DOCS.length} 篇免费大模型评测与选型文档`)
  .replace(/\d+ 个工具开荒专栏/, `${AGENT_PLAYBOOKS.length} 个工具开荒专栏`)
  .replace(/\d+ 个系列共 \d+ 篇实战教程/, `${AGENT_SERIES.length} 个系列共 ${articles.length} 篇实战教程`)
  .replace(/\d+ 款可交互前端特效与实用工具/, `${skills.length} 款可交互前端特效与实用工具`)
  .replace(/\d+ 家大模型 API 端点延迟实测/, `${lat.providers.length} 家大模型 API 端点延迟实测`);
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);

// ---- RSS feed (daily headline + news pool + latest offers) ----
const rfc822 = (d: string) => new Date(d).toUTCString();
const rssItems: Array<{title:string;link:string;desc:string;date:string;guid:string}> = [];
if (meta.dailyHeadline) rssItems.push({ title: meta.dailyHeadline.titleZh, link: `${SITE}/#models`, desc: meta.dailyHeadline.summaryZh || '', date: meta.dailyHeadline.date, guid: `headline-${meta.dailyHeadline.date}` });
for (const n of [...wechatNews].sort((a:any,b:any)=>String(b.publishedAt).localeCompare(String(a.publishedAt))).slice(0,20))
  rssItems.push({ title: n.title, link: n.url || `${SITE}/#models`, desc: n.summary || '', date: n.publishedAt, guid: n.id });
for (const o of [...offers].sort((a:any,b:any)=>String(b.lastVerifiedAt||'').localeCompare(String(a.lastVerifiedAt||''))).slice(0,20))
  rssItems.push({ title: `免费资源：${o.name}`, link: `${SITE}/offers/${o.id}/`, desc: o.freeSummary || o.why || '', date: o.lastVerifiedAt || TODAY, guid: `offer-${o.id}-${o.lastVerifiedAt||''}` });
const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>FreeLLM 每日免费模型与资讯</title>\n<link>${SITE}/</link>\n<description>每日核查官方页更新的免费大模型、限时优惠与 AI 资讯</description>\n<language>zh-CN</language>\n<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />\n<lastBuildDate>${rfc822(TODAY)}</lastBuildDate>\n${rssItems.map(i=>`  <item><title>${esc(i.title)}</title><link>${esc(i.link)}</link><guid isPermaLink="false">${esc(i.guid)}</guid><pubDate>${rfc822(i.date)}</pubDate><description>${esc(i.desc)}</description></item>`).join('\n')}\n</channel>\n</rss>\n`;
fs.writeFileSync(path.join(DIST, 'rss.xml'), rss);

// ---- llms-full.txt: refresh date & counts cleanly ----
const llmsFullSrc = fs.readFileSync(path.join(ROOT, 'public/llms-full.txt'), 'utf8');
const llmsFull = llmsFullSrc
  .replace(/更新日期：\d{4}-\d{2}-\d{2}/, `更新日期：${TODAY}`)
  .replace(/核实更新时间: \d{4}-\d{2}-\d{2}/g, `核实更新时间: ${TODAY}`)
  .replace(/截至 \d{4}-\d{2}-\d{2}，主站已上线 \*\*\d+ 款\*\*/, `截至 ${TODAY}，主站已上线 **${templatePages.length} 款**`)
  .replace(/共 \d+ 篇文档/, `共 ${MODEL_EVAL_DOCS.length} 篇文档`)
  .replace(/收录 \d+ 个工具开荒专栏/, `收录 ${AGENT_PLAYBOOKS.length} 个工具开荒专栏`)
  .replace(/\d+ 个系列共 \d+ 篇实战教程/, `${AGENT_SERIES.length} 个系列共 ${articles.length} 篇实战教程`)
  .replace(/\d+ 款可交互特效与工具/, `${skills.length} 款可交互特效与工具`);
fs.writeFileSync(path.join(DIST, 'llms-full.txt'), llmsFull);

console.log(
  `prerender: ${pages.length} pages (offers ${offers.length}+1, models ${MODEL_EVAL_DOCS.length}+1, agent-tools ${AGENT_PLAYBOOKS.length}, agents ${articles.length}+1, skills ${skills.length}+1, templates ${templatePages.length}+1, ontology 1, deploy 1), sitemap ${sitemapUrls.length} urls`,
);
