---
name: research-figures
description: 科研绘图与图件融合技能：用真实数据渲染出版级单图与统计图族，拼多面板主图，画四要素机制图与流程图，处理医学影像与去标识化，统一配色样式，交付终检报告与可复跑脚本包。
whenToUse: 用户要画论文配图、期刊图件、机制图、信号通路图、流程图、示意图、多面板组图、病理或影像图，或要核验 DPI、字号、字体、配色、图注、数据来源是否达标时使用。
---

# 科研绘图与图件：融合 SOP

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-figures.md")`。

## 一、任务判定树

### 1.1 四类图先分清

| 图类 | 数据来源 | 主用卡 | 典型产物 |
|---|---|---|---|
| 数据图（单图） | 真实实验数据表 | `figures.render` | 柱状、折线、散点、箱线 |
| 统计图族 | 统计结果表（来自 R） | `figures.statplot` | 生存曲线、森林图、ROC、热图、火山图 |
| 机制图 | 文献机制 + 本课题证据 | `figures.mechanism` | 通路机制总图 |
| 示意图与流程 | 流程节点、检索计数 | `figures.flow`／`figures.schematic` | PRISMA、技术路线、细胞结构 |
| 影像与切片 | DICOM、WSI、显微照片 | `figures.imaging` | 影像对照、病理切片 |
| 拼版总图 | 上面几类产出 | `figures.panel` | 多面板主图 |
| 可编辑交付 | 参考图或草稿 | `figures.vector` | `.drawio`／`.svg` 源文件 |

### 1.2 判定步骤（按顺序问，问到一个就停）

1. 有没有数字要呈现？有 → 数据图或统计图族；没有 → 走第 3 步。
2. 图上是「量」还是「关系」？量 → `figures.statplot`（生存、森林、ROC、热图、火山图各用对应图型）；关系 → `figures.mechanism` 或 `figures.flow`。
3. 要表达的是「因果级联」还是「先后步骤」？因果级联 → `figures.mechanism`（四要素硬门）；先后步骤 → `figures.flow`。
4. 要画的是细胞、亚细胞器、组织切片这类**结构**？是 → `figures.schematic`（构件层），再回 `figures.mechanism` 拼整图。
5. 图里有患者影像、病理片、显微镜照片？是 → 先进 `figures.imaging` 去标识与取块，再进拼版。
6. 最终要交给别人改字改框？是 → `figures.vector` 出源文件，不要只交 PDF。
7. 无论哪条路径，收尾都要过 `figures.audit`，并复用 `figures.style` 的样式文件。

### 1.3 三条硬边界（越界即返工）

- **数据图不等于示意图。** 数据图必须由真实数据渲染，Python 或 R 均可；禁止用文生图、插画类技能顶替数据图。哪张图是「画的」哪张是「算的」，必须在数据清单里标出来。
- **机制图不等于流程图。** 机制图必须同时承载四类信息：分子机制、受累器官、实验动物与操作、胞内外信号分层，缺一类即不合格；流程图只讲先后与计数，别硬塞分子。
- **患者数据不出机。** 涉患者影像、病理、基因数据的图，全程本地处理，禁用任何需要上传数据的在线接口（`xiantao-plot-api`、`scientific-schematics`、`generate-image` 一类一律不用）。

### 1.4 触发词到卡的映射

「画一张图／按期刊要求出图／分辨率不够」→ `figures.render`；「生存曲线／森林图／ROC／热图聚类／火山图」→ `figures.statplot`；「多张图拼成一张／加 ABC／面板对齐」→ `figures.panel`；「机制图／通路图／机制示意」→ `figures.mechanism`；「细胞结构／亚细胞器／组织切片示意」→ `figures.schematic`；「流程图／PRISMA／技术路线」→ `figures.flow`；「可编辑的图／drawio／照这张重画」→ `figures.vector`；「DICOM／去标识／比例尺／切片切图」→ `figures.imaging`；「配色／期刊风格／统一字体」→ `figures.style`；「终检／投稿前检查／图注写什么」→ `figures.audit`。

## 二、能力卡索引（10 张）

`figures.render`、`figures.statplot`、`figures.panel`、`figures.mechanism`、`figures.schematic`、`figures.flow`、`figures.vector`、`figures.imaging`、`figures.style`、`figures.audit`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_output_check`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
