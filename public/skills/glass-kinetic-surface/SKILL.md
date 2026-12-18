---
name: glass-kinetic-surface
description: 实现随鼠标坐标追踪的高光玻璃折射与微幅 3D 视差倾角卡片，保持前景对比度并限制单屏数量。
compatibility: Claude Code, Codex, Cursor, Gemini CLI
author: FreeLLM Lab (freellm.top)
---

# Kinetic Specular Glass Surface Skill

## 适用场景与触发时机
- 用于关键会员卡、核心模型焦点推荐卡、作品集展柜主卡的微交互质感升级。

## 核心实现规范
1. **局部高光 + 轻度 3D 倾角**：
   - 外层容器设定 `perspective: 700px`，监听鼠标相对坐标 `(px, py)` ∈ `[0, 1]`。
   - 计算 `rotateX = (0.5 - py) * 16` 度、`rotateY = (px - 0.5) * 18` 度，并将径向渐变高光锚点跟随 `(px*100%, py*100%)`。
   - 鼠标离开时平滑复原至默认静态倾角。
2. **克制毛玻璃与对比度红线**：
   - 默认叠加暗调背景渐变兜底（如 `#0D1B2A -> #16304B -> #004E49`），确保高光掠过时白色文字对比度始终 **>= 4.5:1**。
   - 每屏仅建议对 **1–2 个焦点卡片**启用 `backdropFilter: blur(12px)`；信息流列表与密集表格禁用毛玻璃。
3. **仅合成层更新**：
   - 卡片内文字与尺寸不参与重排，倾斜完全由 CSS `transform` 承载。
