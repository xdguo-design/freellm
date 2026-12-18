---
name: magnetic-cosine-dock
description: 构建仿 macOS / Motion Primitives 流体磁吸缩放 Dock 工具栏，仅使用 GPU 合成属性 transform 实现邻近图标平滑放大与基线抬升，零布局重排。
compatibility: Claude Code, Cursor, Codex, Gemini CLI
author: FreeLLM Lab (freellm.top)
---

# Magnetic Cosine Dock & Spring Bar Skill

## 适用场景与触发时机
- 需要打造交互式快捷工具坞、产品功能切换 Dock、底部悬浮控制条或设计师作品导航条时触发。

## 核心实现规范
1. **Compositor-Only 合成红线**：
   - 仅动画化 `transform: translateY(...) scale(...)` 与过渡曲线 `transition-transform duration-150`。
   - **严禁**通过改变 `width`、`height`、`margin-left` 或 `padding` 来做放大效果，否则会整行抖动重排（Layout Thrashing）。
2. **基线锚点对齐**：
   - Dock 容器采用 `flex items-end`，每个按钮设定 `transformOrigin: 'bottom center'`，确保放大时向正上方轻盈抬升而不向下裁切。
3. **邻近距离衰减曲线**：
   - 鼠标或键盘焦点落入索引 `pointerIdx` 时，按距离 `dist = Math.abs(pointerIdx - idx)` 分级计算：
     - `dist === 0`：`scale(1.38)`，`translateY(-8px)`
     - `dist === 1`：`scale(1.18)`，`translateY(-3px)`
     - `dist === 2`：`scale(1.06)`，`translateY(0)`
     - 其余：恢复 `scale(1)`。
4. **数量与交互收敛**：
   - 建议控制在 **5–7 个**核心图标以内；同时支持 `onMouseEnter` 与 `onFocus` 键盘导航，鼠标离开容器 (`onMouseLeave`) 立即重置为 `null`。

## 验收清单
- [ ] 横向快速滑过所有图标时，外框高度保持固定，上下边框不发生任何抖动。
- [ ] 每个按钮具备清晰 `aria-label` 与选中态标识。
