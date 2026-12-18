---
name: magnetic-constellation
description: 实现 26 节点 O(N²) 平方距离剪枝的 3D/2D 磁吸粒子连线星图 Canvas，单帧计算 < 0.3ms，防止大粒子数拖垮集显。
compatibility: Claude Code, Gemini CLI, OpenCode, Cursor
author: FreeLLM Lab (freellm.top)
---

# Magnetic Constellation Particle Graph Skill

## 适用场景与触发时机
- 适用于知识图谱入口展示、多节点调度拓扑示意图或开发者概念 Hero 画布。

## 核心实现规范
1. **节点总数封顶**：
   - 严格将粒子总数控制在 **20–36 个以内**（推荐 `26`），杜绝动辄 200+ 粒子的无效开销。
2. **距离平方剪枝**：
   - 在两两连线遍历中先计算 `dSq = dx * dx + dy * dy`，仅当 `dSq < maxSq`（如 `88 * 88`）时才执行 `Math.sqrt(dSq)` 计算渐变透明度并绘制线段，减少超过 70% 的开方运算。
3. **温和指针磁吸**：
   - 当鼠标进入画布且节点落入 `100 < dSq < 9000` 半径区间时，按 `0.018` 小阻尼系数向指针温柔靠拢，同时保留边界反弹 (`vx *= -1`)。
4. **帧内状态节流**：
   - 若上方需要显示实时连线数统计，每隔 `12` 帧调用一次 `setLinkedCount`，避免每帧 60 次触发 React 组件树重渲染。
5. **降级规则**：
   - 开启 `prefers-reduced-motion` 时仅绘制首帧静态拓扑，停止后续动画帧。
