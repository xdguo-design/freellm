# FreeLLM Open Frontend & Engineering Skills Catalog

> 自研即用型 Agent Skills 仓库目录（兼容 Claude Code / Cursor / Codex / Gemini CLI / Cline / OpenCode / 微信公众号零 JS SVG 排版）。
> 全站共上线 **42 款可交互前端动效与工程提效展品（5 大分类）**，其中 10 套核心自研特效提供独立静态 `SKILL.md` 下载地址，8 款公众号 SVG 交互提供零 JS `<svg>` 一键源码复制，全量 42 款均支持在 [FreeLLM Skill 可视化实验室](https://freellm.top/#skills) 内一键生成完整 `SKILL.md`。

## 静态托管目录结构（10 套独立下载包 + 展厅全量 42 款一键生成）

```text
skills/
├── README.md
├── ui-water-ripple/SKILL.md         # 60fps Canvas 物理水波纹扩散与焦散光效
├── magnetic-cosine-dock/SKILL.md    # 仿桌面 Dock 流体高斯磁吸缩放栏
├── decrypted-text-scramble/SKILL.md # React Bits 风格等宽矩阵字符解码动效
├── hologram-foil-card/SKILL.md      # 3D 视差全息镭射反光与钛金扫光卡
├── kinetic-number-ticker/SKILL.md   # rAF 三次缓动 + tabular-nums 零抖动数字滚动
├── glass-kinetic-surface/SKILL.md   # 鼠标追踪径向高光 + 3D 视差流体玻璃卡
├── aurora-mesh-stage/SKILL.md       # 3 锚点低频漂移极光舞台 (WCAG AA 达标)
├── border-beam-spotlight/SKILL.md   # 局部坐标网格聚光灯 + 单焦点流光边框
├── magnetic-constellation/SKILL.md  # 26 节点 O(N²) 剪枝 3D 磁吸粒子星图
└── editorial-anti-slop/SKILL.md     # 去 AI 味杂志级排版层级与反套路规范
```

## 快速安装到任意本地仓库

```bash
# 示例：安装水波纹 Skill 到 Claude Code / 通用 Agent 目录
mkdir -p .claude/skills/ui-water-ripple
curl -fsSL https://freellm.top/skills/ui-water-ripple/SKILL.md \
  -o .claude/skills/ui-water-ripple/SKILL.md
```

Cursor / Windsurf 用户可直接将对应 `SKILL.md` 内容保存为 `.cursor/rules/<slug>.mdc` 或直接粘贴到对话首条指令中触发。
