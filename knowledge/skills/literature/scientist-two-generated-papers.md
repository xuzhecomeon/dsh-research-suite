---
name: scientist-two-generated-papers
description: |
  ScientistTwo（arXiv:2609.19644）项目网站随包发布的 86 篇 AI 生成论文的文本库，覆盖深度学习、应用、
  通用机器学习、概率方法、社会面向、理论、优化、强化学习八个方向。用于对照 AI 生成论文的结构、
  实验与写作模式，或作为审稿与完整性核验的练习材料；这些论文不是同行评审成果，不得当作领域证据引用。
license: Apache-2.0
author: ScientistTwo 团队（Google Cloud AI Research / University of Waterloo）
source: https://github.com/scientist-two/scientist-two.github.io
---

# ScientistTwo 生成的 86 篇论文（文本库）

## 一、这是什么

ScientistTwo 项目网站（https://scientist-two.github.io/ ）随仓库发布了该系统自主生成的 86 篇论文 PDF。本条技能收录它们的**提取文本**，按网站原始分类目录组织，文件名与清单 CSV 的「论文文件」列一一对应（`.pdf` 换成 `.md`）。

这些论文是**AI 生成的示例**，用途是展示一个自主科研流水线能产出什么形态的稿件，不是人类研究者的同行评审成果。

## 二、分类分布

| 分类 | 篇数 | 说明 |
| --- | --- | --- |
| deep_learning | 24 | 深度学习 |
| applications | 15 | 应用，含健康、神经科学等 |
| general_ml | 14 | 通用机器学习 |
| probabilistic | 10 | 概率方法 |
| social_aspects | 9 | 社会面向，含可解释性、对齐 |
| theory | 6 | 理论 |
| optimization | 5 | 优化 |
| rl | 3 | 强化学习 |
| **合计** | **86** | 逐篇信息见随包 `86篇生成论文清单.csv`（分类、方向、文件名、体积、在线地址） |

## 三、怎么用

1. **看 AI 生成论文长什么样**：需要判断「机器写的稿子与人类稿子的差距在哪」时，读一两篇同方向的样例，重点看实验章节的密度、图表与主张的对应方式。
2. **审稿与核验练习**：拿这些稿件当练习对象做机械核验（占位符、引用键、空章节、主张—证据对应），比拿自己的稿子练手更安全。
3. **找选题线索**：论文里列出的局限与未来工作可以当线索，但**必须回到真实文献核验**后再使用。
4. **明确不能做的事**：不要把这些论文当作某领域结论的证据引用，不要用它们的数字支撑自己的主张。

## 四、随包资产

| 路径 | 内容 |
| --- | --- |
| `86篇生成论文清单.csv` | 86 篇的分类、方向、PDF 文件名、体积与在线地址 |
| `放置说明.txt` | 原始资料包对「如何把 PDF 放回 `generated-papers/` 恢复网站预览」的说明 |
| `<分类>/<论文名>.md` | 86 篇论文的提取文本（共 86 个文件），每个文件头部带分类、方向、在线地址与许可说明 |

读取方式：`research_kb_read(name="scientist-two-generated-papers", asset="deep_learning/LLMs_CS-HLA.md")`；不给 `asset` 时会列出全部资产。

## 五、许可与出处

- 许可：Apache License 2.0（随项目网站仓库发布，https://github.com/scientist-two/scientist-two.github.io ）。
- 出处：ScientistTwo 项目网站「Read What ScientistTwo Wrote」板块；逐篇在线地址见 CSV。
- 文本由 PDF 提取，公式、表格与图注的排版信息在纯文本里会丢失，核对版式请用原始 PDF。
- 生成这些论文的系统与评测口径见技能 `scientist-two`（arXiv:2609.19644）。
