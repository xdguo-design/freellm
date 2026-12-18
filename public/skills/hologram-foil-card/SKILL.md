---
name: hologram-foil-card
description: 实现 3D 视差全息镭射反光卡（Holographic Foil Glint），跟随鼠标坐标驱动彩虹高光折射条与钛金拉丝切换，仅使用 transform 与渐变坐标零重排。
compatibility: Claude Code, Cursor, Gemini CLI, Codex
author: FreeLLM Lab (freellm.top)
---

# 3D Holographic Foil & Iridescent Sheen Card Skill

## 适用场景与触发时机
- 用于会员身份徽章、限量版 AI 工具推荐卡、作品集高亮封面或游戏卡牌收藏展示。

## 核心实现规范
1. **3D 视差与双层反光**：
   - 外层容器设定 `perspective: 780px`，跟随鼠标 `(px, py)` 算得轻度倾角 `rotateX = (0.5 - py) * 14`、`rotateY = (px - 0.5) * 16`。
   - 反光渐变叠层通过 `radial-gradient(circle at ${gx}% ${gy}%, ...)` + 斜向彩虹全息条纹随指针坐标偏移，产生真实的棱镜折射扫光体感。
2. **克制护栏与可读性**：
   - 全息流光透明度保持在 `0.22–0.36` 之间，底部叠加深色压暗底座 (`#101522`)，保证前景白色标题和参数对比度 **>= 4.5:1**。
   - 单屏仅允许 **1–2 张主推卡**启用全息扫光，禁止整排数十张列表同时反光闪烁。
3. **无障碍降级**：
   - 开启 `prefers-reduced-motion: reduce` 时禁止倾斜与扫光偏移，定格在静止高对比卡片态。
