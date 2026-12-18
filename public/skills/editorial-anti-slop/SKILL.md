---
name: editorial-anti-slop
description: 一键清除「紫色渐变 + 胶囊三明治 + 伪代码前缀 + 状态绿点」典型 AI 模板味，重构为杂志编辑部级排版层级。
compatibility: Claude Code, Gemini CLI, Cline, Cursor
author: FreeLLM Lab (freellm.top)
---

# Editorial Anti-Slop Typography Skill

## 适用场景与触发时机
- 当 AI 生成页面出现大量刺眼渐变、圆角彩色小标签（胶囊三明治）、无意义状态闪烁圆点或假冒系统版本号时触发整改。

## 核心反模式封杀清单
1. **禁止静态胶囊三明治 (`Zero-Pill Discipline`)**：
   - 分类名、日期、阅读耗时、标签等静态元信息严禁套用 `rounded-full bg-*-100 border` 彩色胶囊；统一改用简洁的无框单行文本与 `·` / `/` 分隔。
   - 仅交互式筛选 Tab 保留可点击 `<button>` 状态样式。
2. **禁止伪代码前缀与假状态徽章**：
   - 严禁出现 `// 01_ULTIMATE_DASHBOARD`、`>_ DISCOVER`、`● ONLINE`、`✨ AI POWERED`、`v4.8 PRO` 等空洞装饰；改为清晰人类自然语言与编号（如 `01. 动态本体驱动的企业级语义检索架构`）。
3. **禁止粗左边框 Callout (`border-l-4`)**：
   - 用充足留白（2rem–3rem）与 1px 细分割线建立层次，不使用廉价彩色竖条左框。
4. **字号与 60-30-10 配色纪律**：
   - 60% 干净中性底色 + 30% 结构化卡片表面 + 10% 高意图品牌重点色；数字列使用 `tabular-nums` 等宽数字对齐。

## 验收清单
- [ ] 卡片顶部不再堆砌超过 1 个以上彩色胶囊标签。
- [ ] 所有不可点击的静态文本都不包含圆角边框气泡或装饰性绿点。
