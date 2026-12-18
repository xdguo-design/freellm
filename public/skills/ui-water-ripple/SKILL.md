---
name: ui-water-ripple
description: 为 React/Web 页面添加 60fps Canvas 2D 物理水波纹扩散、三层谐波透明衰减与暗底工程网格背景，严格解耦交互点击层并内置 prefers-reduced-motion 降级。
compatibility: Claude Code, Cursor, Gemini CLI, Codex, Cline
author: FreeLLM Lab (freellm.top)
---

# UI Water Ripple & Caustic Motion Skill

## 适用场景与触发时机
- 当用户需要为产品首屏 Hero 背景、交互展示舞台或卡片注入「水面点击扩散波纹 / 焦散光晕」动态效果时触发。
- 目标是在 **零第三方 WebGL/Three.js 包体积** 的前提下维持桌面端与移动端稳定 60 FPS。

## 非谈判工程约束
1. **Canvas 2D 分层渲染**：使用 `<canvas>` 处理高 DPR (`Math.min(window.devicePixelRatio || 1, 2)`) 缩放，禁止用大量 DOM `div` 动画替代同心圆。
2. **并发上限锁定**：同屏活跃波纹队列 `wavesRef.current.length <= 18`，超出即丢弃最早波纹 (`shift()`)，防止高频连击掉帧。
3. **三层谐波物理衰减**：
   - 外环焦散：`radius` 线性/微阻尼递增，`alpha = Math.max(0, (1 - radius / maxRadius) * 0.9)`。
   - 次级内环：`radius > 16` 时绘制 `0.68 * radius`，透明度 `0.65 * alpha`。
   - 回声尾环：`radius > 34` 时绘制 `0.38 * radius`，透明度 `0.35 * alpha`。
4. **指针与文字层解耦**：Canvas 之上叠加标题或指标标签时，文字容器必须设置 `pointer-events-none`，确保点击画布任意位置都能立即触发波纹。
5. **无障碍降级**：检测 `window.matchMedia('(prefers-reduced-motion: reduce)').matches`；若开启减弱动态效果，仅渲染 3 个静止优雅初始同心波纹并停止 `requestAnimationFrame` 循环。

## 推荐配色预设（暗底对比度优化）
- **深海青瓷 (`sapphire`)**：背景 `#0E1722`，外环 `128, 213, 203`，内环 `183, 196, 255`
- **靛蓝墨韵 (`cobalt`)**：背景 `#0F1426`，外环 `183, 196, 255`，内环 `99, 179, 237`
- **暖铜微光 (`terracotta`)**：背景 `#1B1412`，外环 `255, 181, 156`，内环 `245, 208, 150`

## 验收清单
- [ ] 组件卸载时取消 `requestAnimationFrame` 并移除 `resize` 监听，无内存泄漏。
- [ ] 切换色系或点击「激起波纹」按钮时反馈延迟 < 16ms。
- [ ] 全页仅在 1 个主舞台或焦点卡片中启用，避免同屏多个水波纹互相抢夺视觉焦点。
