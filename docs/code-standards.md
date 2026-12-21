# 代码与数据文件规范（FreeLLM）

本文件是 `xdguo-design/freellm`（freellm.top）仓库的权威代码规范。所有新增提交、PR 与数据同步改动均应遵守以下要求。

## 1. 单文件体积上限：≤ 100 KB（硬性标准）

- **硬性上限**：仓库内任何单个源码文件（`.ts` / `.tsx` / `.js` / `.css`）或结构化数据文件（`.json` / `.ts`）**不允许超过 100 KB**（`102,400` 字节）。
- **豁免范围**：仅自动生成的依赖锁文件（如 `bun.lock`）与静态二进制媒体资源除外。
- **推荐目标**：新增模块建议控制在 **10–30 KB** 左右，单文件保持单一职责，便于代码审查、增量同步与 AI 辅助维护。

## 2. 拆分与组织规范

当现有文件接近（如 ≥ 70 KB）或超过 100 KB 时，必须按以下方式拆分：

1. **按领域 / 分类 / 月份拆分为独立小模块**：例如将大模型文档按主题或月份拆分（`modelsDec2026Updates.ts`），将视图组件按子区块或抽屉拆分。
2. **使用 barrel 文件统一 `re-export`**：在原入口文件中保持既有导出签名不变，避免破坏全站调用方。
3. **参考现有范式**：仓库中已完成模块化的目录可作为标准模板：
   - `src/data/galleryTemplates/`（画廊模板数据拆分，由 `src/data/sjGalleryData.ts` 统一 re-export）
   - `src/data/templateDetails/`（模板详情数据拆分，由 `src/data/sjTemplateDetails.ts` 统一 re-export）

## 3. 当前待拆清单（仅标注，不随本文档强拆）

以下为当前 `main` 分支（`7d5bc90a`）排查出的超限及预警文件，后续迭代触及时优先拆分：

### 已超过 100 KB（优先拆分）

| 文件路径 | 当前大小 | 备注 |
| --- | --- | --- |
| `src/data/freellmSyncedData.json` | 126,600 B（123.6 KB） | 同步汇总数据，优先按 `offers` / `curatedModels` / `agents` / `skills` / `radar` 拆分 |
| `src/components/LiveTemplateStage.tsx` | 119,133 B（116.3 KB） | 模板实时演示舞台，建议按模板类型拆分为子组件 |
| `sj.html` | 1,860,951 B（1.86 MB） | 历史单页原型/存档 HTML，如仍需保留建议评估归档或拆分 |

### 接近 100 KB 预警区（70–100 KB）

| 文件路径 | 当前大小 |
| --- | --- |
| `src/data/originalContent.ts` | 84,465 B（82.5 KB） |
| `src/data/skillShowcases.ts` | 84,083 B（82.1 KB） |
| `src/components/SkillExtraDemos.tsx` | 78,194 B（76.4 KB） |
| `src/data/modelDocs.ts` | 77,667 B（75.8 KB） |
| `src/views/ModelsView.tsx` | 76,525 B（74.7 KB） |

*(注：`server.ts` 68.1 KB、`src/data/agentSeriesExtra.ts` 68.1 KB、`src/views/OntologyView.tsx` 66.5 KB 也接近 70 KB，后续新增内容时请提前规划拆分。)*

## 4. 提交前自检

```bash
# 快速扫描 src/ 下超过 100 KB 的源码与数据文件
find src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.css' -o -name '*.json' \) -size +100k -exec ls -lh {} +
```
