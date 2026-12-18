---
name: border-beam-spotlight
description: 实现指针移动局部点亮坐标网格（Cursor Spotlight Grid）与焦点卡片高亮边框效果，离开容器即休眠不空耗 CPU。
compatibility: Claude Code, Codex, Cursor
author: FreeLLM Lab (freellm.top)
---

# Border Beam & Cursor Spotlight Grid Skill

## 适用场景与触发时机
- 适用于精密工程仪表面板、开发工具焦点特性卡与架构对比区块。

## 核心实现规范
1. **按需局部点亮**：
   - 默认只绘制极浅 `24px × 24px` 工程坐标网格；仅当指针进入容器 (`spot.active === true`) 时才在 `backgroundImage` 顶层叠加以鼠标坐标为中心的 `180px` 径向高光圈。
   - `onMouseLeave` 立即关闭高光层 (`active: false`)，不跑空转定时器。
2. **视觉克制纪律**：
   - 同屏仅允许 **1–2 个主推容器**开启流光聚光效果，禁止整页十余张卡片同时闪烁。
3. **禁止布局属性动画**：
   - 严禁通过修改 `border-width` 或 `margin` 实现边框动画。
