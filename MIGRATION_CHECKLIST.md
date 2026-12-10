# freellm.top P0–P2 仓库迁移与 Google AdSense 二审执行指南

## 第 1 步（P0 止血：清理 139 个薄页与过时数据）
1. 将 `scripts/inject-noindex-legacy-tools.mjs` 放入仓库根目录的 `scripts/` 下并执行：
   ```bash
   node scripts/inject-noindex-legacy-tools.mjs
   ```
2. 用本包提供的 `robots.txt`、`sitemap.xml`、`sitemap-zh.xml`、`sitemap-en.xml` 替换根目录文件，并删除孤立旧子 sitemap（如未收录的 `sitemap-skills.xml`）。
3. 将 `scripts/verify-tier1-freshness.mjs` 与 `.github/workflows/freshness-audit.yml` 提交至仓库，确保任何数据源失败时 CI 返回非零退出码，超过 14 天未核验的条目自动降级为 `needs_review`。

## 第 2 步（P0/P1 样式统一与双语内容上线）
1. 归档/删除 `css/` 下 33 份历史冲突样式（`aurora-*`、`freellm-pastel-ui.css`、`prototype-pages.css`、`reference-ui.css`），切换至新版单套设计系统构建产物（直接部署当前工作区 `npm run build` 输出的 `dist/` 至 Vercel / Cloudflare Pages 即可）。
2. 确保中英文双语 6 篇深度实测指南、5 个纯 AI 开发者工具、核验方法论以及 `about / privacy / terms / contact` 页面均可 200 正常访问。

## 第 3 步（P1/P2 GEO 提升与 Google AdSense 二审）
1. 部署本包生成的纯净 `llms.txt`（已去除 139 个通用工具噪音）与 `ads.txt`（保留 `pub-2461062743308239`）。
2. 在 Google Search Console 提交新的 `https://freellm.top/sitemap.xml`，等待 3–7 天确认旧 `/tools/tools/*` 页面逐步移出索引、无大量 404/软 404 告警。
3. 在 Google AdSense 后台提交二审；过审后将页面中预埋的 `ca-pub-2461062743308239` 合规安全位填入实际 `data-ad-slot` 即可稳定变现。
