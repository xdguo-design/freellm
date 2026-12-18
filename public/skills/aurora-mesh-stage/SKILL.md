---
name: aurora-mesh-stage
description: 构建 3 锚点低频正弦漂移极光舞台背景，避免大面积实时高斯模糊掉帧，确保浅色前景文字满足 WCAG AA 对比度。
compatibility: Claude Code, Cursor, Gemini CLI
author: FreeLLM Lab (freellm.top)
---

# Aurora Mesh Stage Gradient Skill

## 适用场景与触发时机
- 用于深色主题产品 Hero 背景、发布卡片舞台氛围与双主题切换展示。

## 核心实现规范
1. **双锚点/三锚点低频相位漂移**：
   - 使用三角函数正弦/余弦低速微调径向渐变位置（例如 `x1 = 28 + sin(phase) * 14`，`y1 = 35 + cos(phase * 0.8) * 14`），在暗底 (`#0E1722` / `#0F1426`) 上平缓游走。
2. **拒绝整屏重型模糊滤镜**：
   - 不对整屏大图叠加 `filter: blur(80px)`，直接通过多重 `radial-gradient(..., transparent 55%)` 叠加合成，降低 GPU 填充率压力。
3. **WCAG AA >= 4.5:1 对比度兜底**：
   - 前景透明色光斑透明度控制在 `0.36 ~ 0.45`，底色亮度保持低位，保障白色标题与辅助说明文字始终锐利易读。
4. **暂停与降级控制**：
   - 监听 `prefers-reduced-motion` 并保留显式「漂移：开 / 暂停」开关，满足无障碍与低功耗阅读需要。
