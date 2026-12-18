---
name: decrypted-text-scramble
description: 实现 React Bits 风格的等宽字符矩阵解码文字动效，支持悬停/点击重播、等宽防折行锁定与 prefers-reduced-motion 自动直出。
compatibility: Claude Code, Gemini CLI, Cursor, OpenCode
author: FreeLLM Lab (freellm.top)
---

# Decrypted Matrix Text Scramble Skill

## 适用场景与触发时机
- 用于技术型产品 Hero 副标题亮相、AI Agent 状态切换揭示、终端参数标签或关键数字指标过场效果。

## 核心实现规范
1. **等宽锁定防抖动**：
   - 动画容器必须使用等宽字体 (`font-mono`) 与单行约束（或固定字符长度），防止随机替换字符与目标字符宽度不一致导致文字左右跳行。
2. **保留结构标点**：
   - 空格、分隔点 (`·`)、连字符 (`-`) 在随机乱码阶段保持原位不动，只替换字母与数字位 (`ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%*+-/`)。
3. **从左至右渐进收敛**：
   - 每 `24ms` 推进 `resolvedCount`，已超过收敛进度的左侧字符立即固定为真实字符，避免无限闪烁无法阅读。
4. **篇幅与克制限制**：
   - 仅用于短标签、单行标题或 KPI 数值（**<= 45 个字符**）。
   - **严禁**对多行长段落正文使用乱码动画。
5. **降级与清理**：
   - 检测到 `prefers-reduced-motion: reduce` 时跳过定时器直接渲染完整原文；`useEffect` 清理阶段务必执行 `window.clearInterval`。

## 验收清单
- [ ] 连续切换不同预设文案或触发「重新解码」时不会产生多个重叠定时器。
- [ ] 解码结束后 100% 精准定格为原始字符串。
