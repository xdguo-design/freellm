---
name: kinetic-number-ticker
description: 实现基于 requestAnimationFrame 缓动曲线与 tabular-nums 等宽对齐的丝滑数字滚动计数器，避免布局左右跳动并尊重 prefers-reduced-motion。
compatibility: Claude Code, Cursor, Codex, Gemini CLI
author: FreeLLM Lab (freellm.top)
---

# Kinetic Tabular Number Ticker Skill

## 适用场景与触发时机
- 用于模型实测降本收益展示、Token 压缩比例对比、首字延迟对比卡与核心数据里程碑亮相。

## 核心实现规范
1. **等宽数字对齐铁律 (`tabular-nums`)**：
   - 所有动态滚动数字容器必须绑定 `font-mono tabular-nums`，确保 `1` 与 `8` 占宽完全一致，数字跳动时整行文字绝不左右抖动或折行。
2. **三次方缓动曲线 (`easeOutCubic`)**：
   - 使用 `1 - Math.pow(1 - progress, 3)` 在 `450ms–650ms` 内快速收敛到目标数值，切忌使用长达 3 秒的慢吞吞线性滚动拖累阅读。
3. **内存安全与降级**：
   - 切换目标值或组件卸载时务必执行 `cancelAnimationFrame`。
   - 检测到 `prefers-reduced-motion: reduce` 时跳过插值，瞬间展示最终精准数字。
