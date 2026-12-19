---
name: research-suite
description: 科研任务总入口（dsh-research-suite v4.3.1）。识别到科研诉求（论文/标书/综述/润色/统计/绘图/文献/取数/选题/审稿/幻灯/国自然）先加载本技能：先识别需求，再用 research_playbook 按当前步骤选能力卡，按融合协议执行，下一步按【步骤导航】再选卡，不预读整包。
whenToUse: 识别到科研诉求时第一步加载；需要判断走哪套流程、当前步骤用哪张能力卡、交付什么文件、过哪些闸门时。
---

# 科研任务总入口（dsh-research-suite v4.3.1）

本插件把 577 个源技能按场景归并为 **117 张能力卡**（11 个能力域 + toolbox 索引桶），每张卡写清成员技能的擅长与短板，并给出一条融合协议。本文件只含路由规则；执行细节用 `research_capability(id)` 或 `research_kb_read(file="sop/research-<域>.md")` 按需展开，**不要从头读到尾**。

## 一、运行逻辑：先识别需求，再按步骤选卡

1. 调 `research_playbook(task=用户原话, domain=可选, stage=可选)`；`task` 尽量原样传，国自然/NSFC 任务自动落 `grant` 域；已知阶段可传 `stage="流程id 阶段N 阶段名"`（如“nsfc-grant 阶段4 技术路线图”；重号会列候选）。
2. 默认返回最匹配的 1 张能力卡（`limit` 可展开；含协议/分歧点/判据/交付物）+ `【步骤导航】`（只给下一步，不展开整包；W 为按需入口）。
3. **只执行当前卡**：按 protocol 逐步做、按 gates 逐条验；需要原文最多读该卡 `kb` 里的 2 个源技能/资产；完成后再按导航调 `research_playbook` 取下一张卡，不提前加载后续技能。
4. 不先宣布“我将使用 XX 技能”；对外讲能力与流程，技能名是能力卡的实现细节。

| 域 | 覆盖 |
| --- | --- |
| writing | 论文、综述、病例报告、学位论文、报告 |
| polish | 去 AI 味、语体、英文润色、改写 |
| figures | 数据图、机制图、示意图、配色版式 |
| stats | 设计、统计执行、预测、PSM、生存、MR、Meta |
| literature | 检索、精读、查证、引用格式 |
| format | 期刊格式、GB/T 7714、三线表、投稿材料 |
| ideation | 选题、假说、研究设计、标书逻辑、伦理、专利 |
| grant | 国自然标书全流程：政策、选题、台账、章节、路线图、文献、诊断、复检、终检、工作区 |
| review | 投稿前自审、模拟审稿、修回与回复信 |
| slides | 组会/答辩/会议幻灯、讲稿 |
| data | 数据库检索、GEO/TCGA/UKB 取数、组学生信 |

`toolbox` 是索引桶（181 条工具类技能，不建卡）：用 `research_catalog domain=toolbox` 检索。全貌总览在 `knowledge/ROUTING.md`，只在核对全貌时用 `research_kb_read file=ROUTING.md` 分段查。

## 二、工具面（16 个）

查询：`research_playbook`（原话/阶段→能力卡+步骤导航）｜`research_capability`（展开卡/列域）｜`research_catalog`（577 源技能检索）｜`research_kb_read`（原文/索引/资产/长协议，可分段）｜`research_standard`｜`research_suite_status`。
核验：`research_gate`（闸门/自检/硬规则）｜`research_data_check`｜`research_output_check`｜`research_doi_check`｜`research_ref_audit`｜`research_litsearch`。
生成/记忆：`research_run`（两段式跑 R/Python，出厂关闭）｜`research_docx`（期刊体例）｜`research_project`（项目记忆）｜`research_paper`（论文工坊，六道证据门禁）。

## 三、纪律与铁律

1. **按序执行，不跳步**；分歧点按条件判据选；交付前逐条对 gates 并用 `research_gate` 复核；统计先过 `section: data`。
2. **中文语境全角标点**；引用编号上标、按出现顺序；参考文献按 GB/T 7714-2015 且逐篇真实可查，**严禁编造**（正文 `[n]`、文献序号、代码/公式/URL 用半角）。
3. **推断统计用 R**（Rscript）；Python 用于预处理、绘图、文档排版。
4. **机制图四要素**：分子通路、受累器官、实验动物与操作、胞内外信号分层；不标引用编号，实线/虚线分级。
5. **交付**：文字 `.docx`；三线表；位图 ≥300 DPI 且留可编辑源；文件名用主题。
6. **禁 AI 套话与绝对化**：值得注意的是、综上所述、首次、唯一、完全、彻底——删或改。
7. 国自然首次/跨年度先过 `grant.policy-gate`（已核对可直接当前阶段卡）：2026 默认 EVIDENCE_AND_AUDIT_ONLY，不产出可直接粘贴提交的成稿正文，不承诺资助。

## 四、收尾与边界

- 交付时说明：用了哪张卡、过了哪些闸门、留下什么可复现材料。
- **不做**：纯编程/运维/闲聊；不代替临床判断；不伪造图像/数据；患者个体数据只在本机处理。
- 用户指定范文/期刊/模板时以其为准。
- `research_playbook` 判定不像科研任务、置信度低或领先太小、或遇“综述/数据”等歧义词时，照实说明并问候选，不硬套流程。
