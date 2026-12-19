---
name: nsfc-grant-workflow
license: MIT
author: xuzhecomeon
source_url: https://github.com/xuzhecomeon/dsh-research-suite
display_name: "国自然标书全流程"
description: "国自然基金标书（NSFC 申请书）撰写与审阅全流程技能：覆盖政策与申报范围核对、选题与科学问题凝练、证据台账与论证图、章节写作与修改、技术路线图/示意图/数据图制作、文献检索与引用、代表作与撞题核查、“本子把脉”式初稿诊断、模拟函评、修改复检与提交前检查。适用于青年 C、面上、地区、重点等项目，接受 PDF、DOCX、Markdown、纯文本与图片。Use when the user asks for NSFC/国自然 grant proposal help: 选题、题目、摘要、立项依据、研究内容、研究目标、关键科学问题、研究方案、技术路线、创新点、可行性、研究基础、申请书改写、本子诊断、本子体检、本子把脉、模拟评审、申请代码、代表作评估、撞题核查、标书修改，或要求从零完成整套国自然标书工作流。技能先执行政策门控：2026 NSFC 默认 EVIDENCE_AND_AUDIT_ONLY，产出证据与论证记录、章节任务书、诊断报告、修改任务与图表，不产出可直接粘贴提交的成稿正文；仅在核实当年基金委与本单位政策明确允许时才进入辅助起草模式。"
---

> **DSH 插件内使用说明（v4.3.0）**：本技能位于 `grant` 能力域，`modules/` 下的指南、参考、模板与脚本已作为随包资产收录。读取资产用 `research_kb_read name=nsfc-grant-workflow asset=modules/<路径>`；不要一次加载全部模块，按当前能力卡与阶段只读需要的 1–2 个文件。

# 国自然标书全流程

面向 NSFC（国家自然科学基金）申请书的一体化技能：把 **njzjz/nsfc-agent-skills** 的写作、图表、文献、政策模块，**jiankang1991/nsfc-benzi-audit** 的“本子把脉”诊断模块，以及 **gxCaesar/open-research-skills** 的 `writing-funding-proposals` 证据—论证—承诺系统，融合为一条从选题到提交前检查的完整工作流。

## 三条不可违背的规则

1. **政策门控先于一切产出。** 任何任务先做阶段 0，判定作者模式（`EVIDENCE_AND_AUDIT_ONLY` / `ASSISTED_DRAFTING_ALLOWED` / `UNVERIFIED`）。模块里的写作技巧、模板或“润色”建议都不能突破政策门控；冲突时以主文件本段为准。
2. **不编造。** 不虚构文献、DOI、数据、预试验、研究成果、项目编号、申请人贡献、预算或政策条款。未打开的来源、搜索结果、记忆中的引文都不算证据，标为 `未核实`。不确定就问用户或列为待核实项。
3. **路径规则。** `SKILL_DIR` = 本 `SKILL.md` 所在目录。所有模块在 `$SKILL_DIR/modules/<模块>/` 下；每个模块的 `references/`、`scripts/`、`assets/` 等相对路径以**该模块目录**为基准（各 `GUIDE.md` 顶部也有说明）。运行脚本用 `$SKILL_DIR/modules/...` 的完整路径。

---

## 阶段 0：政策门控与任务分诊（每次必做）

先确认并在回复中写明（未知项标注“待确认”，不要阻止非政策类内容工作）：

- 目标年度、项目类别（青年 A/B/C、面上、地区、重点、联合基金、重大研究计划等）、表单版本/来源、资金管理方式（包干制/预算制/待确认）、研究属性、申请代码、依托单位要求；
- 用户现有材料（选题想法、草稿 PDF/DOCX/MD、图、数据、往年本子、模板）与本次请求范围（全流程/单章节/审阅/图表/文献/政策）；
- 保密要求：未公开申请书与数据优先本地处理，不上传到未经授权的在线服务。

**先读：**
- `modules/nsfc-policy/GUIDE.md`（2026 年度政策速查）
- `modules/proposal-system/references/authority-and-policy.md`
- `modules/proposal-system/references/profiles/nsfc-2026.md`
- `modules/benzi-audit/references/current-rules.md`（按年度适用的规则基线）

**判定作者模式：**

| 模式 | 触发条件 | 允许产出 |
| --- | --- | --- |
| `EVIDENCE_AND_AUDIT_ONLY` | 2026 年度 NSFC（已核实基线）；或年度/单位规则尚未核实（`UNVERIFIED` 一律按本模式） | 政策与来源核对、证据台账、候选选题比较、论证图、章节任务书（section brief）、对**申请人已写文本**的结构与证据审阅、修改任务、带占位符的事实条件化改写骨架、图表方案与绘图、文献核查 |
| `ASSISTED_DRAFTING_ALLOWED` | **仅当**已直接核对当年基金委正式文件与本单位规定，明确允许相应辅助，并记录来源、条款、核查日期 | 可在用户自己的材料与判断之上辅助起草或修改；仍不得编造，须提示用户人工核实、如实声明与标识 |
| `UNVERIFIED` | 未能核实 | 按 `EVIDENCE_AND_AUDIT_ONLY` 执行，并告知用户需先核实 |

**2026 NSFC 已核实基线：** 2026 年度通知禁止使用生成式 AI 直接生成申请书、禁止使用未经核实的生成内容；允许在人工核实、如实声明并按要求的标识下用于跟踪研究动态、收集整理参考文献等辅助。因此 2026 年默认 `EVIDENCE_AND_AUDIT_ONLY`。不得把生成正文改称“模板”“改写”“翻译”或“润色定稿”来绕过限制。

**本阶段输出（可写在对话或工作文件中）：**《范围与政策核对卡》——年度/类别/表单、资金管理方式、研究属性、申请代码、作者模式与理由、已核查来源及日期、待确认项。政策会变，正式提交前以当年指南、项目指南与系统内最新模板为准。

---

## 快速路由表

| 用户意图 | 进入阶段 | 首先阅读 |
| --- | --- | --- |
| 从零做整套标书 / 全流程 | 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 | 本阶段 0；严格建档则加 `modules/proposal-system/GUIDE.md` |
| 选题、题目、科学问题凝练、申请代码 | 0 → 1 | `modules/proposal-system/references/evidence-topic-and-route.md`、`modules/benzi-audit/references/question-distillation.md` |
| 写或改某一章节（摘要、立项依据、研究内容、方案、创新等） | 0 → 2（快速论证）→ 3 | `modules/nsfc-write/GUIDE.md` 及本文件阶段 3 |
| 技术路线图、概念图、研究内容关系图、数据图 | 0 → 4 | `modules/nsfc-figure/GUIDE.md`、`modules/proposal-system/references/figures-review-and-delivery.md` |
| 文献检索、引用生成、代表作评估、撞题核查 | 0 → 5 | `modules/nsfc-literature/GUIDE.md`、`modules/benzi-audit/references/representative-works.md`、`kd-lookup.md` |
| 看本子 / 本子体检 / 本子把脉 / 模拟评审 / 复审 | 0 → 6（→ 7） | `modules/benzi-audit/GUIDE.md`、`benzi-logic.md`、`current-rules.md`、`assets/report-template.md` |
| 改完后的复检、提交前检查、定稿 | 0 → 7 → 8 | `modules/benzi-audit` 复审流程；`modules/proposal-system/references/full-project-workflow.md` 的 S9–S12 |

只读完成任务所需的最少模块；不要一次把所有 `references/` 都加载进上下文。

---

## 全流程八阶段

### 阶段 1 · 选题、题目与科学问题

**先读：**
- `modules/proposal-system/references/evidence-topic-and-route.md`（候选组合、数据可行性、新颖性判定、路线与申请代码）
- `modules/benzi-audit/references/question-distillation.md`（问题来源、凝练链、质量检验、属性强形式）
- `modules/nsfc-write/GUIDE.md` 的“前置部分”“关键科学问题”“青年C类特别建议”
- 需要撞题/代码/资助格局：`modules/benzi-audit/references/kd-lookup.md`；需要基金号线索时运行 `modules/benzi-audit/scripts/nsfc_ack_grants.py`（只做批准号短名单，不自动登录或绕过验证码）

**做法：**
1. 给出 2–3 个可信候选（可少于 3 个，不凑数）：科学问题、贡献主线、数据可行性、可关联变量、独立单元、最近邻工作、最便宜基线、判别性验证、失败标准、申请人匹配度、项目类别匹配度。
2. 做**带日期**的新颖性核查：把最近邻工作分为 `IDENTICAL` / `ADJACENT` / `UNCERTAIN`，区分 `FRAMING` / `DATA` / `TASK` 差异；不要凭记忆断言“无人研究”或“首创”。
3. 凝练科学问题：六种途径（好奇心、追问、反常、范式、交流、需求抽象）+“剥洋葱”聚焦（精细学科→精确尺度→精准范围）；用问题质量检验把“任务/技术问题”改写成“知识缺口问题”。关键科学问题通常 2 条左右，每条能对应研究内容与验证。
4. 题目建议 ≤25 字，聚焦、具体、可检查；题目中的限制性定语必须在立项依据、研究内容、创新点中被兑现。
5. 申请代码按研究对象、科学贡献、评审社区、验证终点比较候选；不确定时列备选并提醒用户在 kd.nsfc.cn 核对当年代码目录。

**输出：** 候选组合比较表 + 推荐贡献主线 + 题目备选（2–3 个）+ 科学问题表述（含每条问题对应内容/验证）+ 申请代码/关键词建议 + 待核实清单。

**门控：** 用户未确认贡献主线前，不扩写正文、不定研究内容数量。

### 阶段 2 · 证据台账与论证蓝图

**先读：** `modules/proposal-system/references/evidence-topic-and-route.md`、`argument-and-sections.md`、`commitment-calibration.md`、`full-project-workflow.md`（S1–S6）。

**做法：**
1. 建**主张台账（claim ledger）**：每条承载科学、可行性、申请人基础、合规的陈述给稳定 `CL*` 编号，记录数值、不确定性、人群/范围、引用来源、申请人角色；来源未打开则标 `未核实`。
2. 建 **Q/C/V/O/CL/F 论证图**：每个 `Q*`（问题）有内容与判别性验证；每个 `C*`（研究内容）有对象/数据、机制或方法、`V*`（验证）、`O*`（产出）、支撑 `CL*` 与必要 `F*`（可行性 gate）；每个 `V*` 写清比较、独立单元、评价边界、失败判据与失败后动作。
3. 为每一章（立项依据、研究内容、研究基础、其他说明）写清 **rhetorical job**（这一章替评审解决什么判断），不要把研究内容写成研究目的。
4. 写**章节任务书（section brief）**：每节含 `section_id`、`rhetorical_job`、`controlled_argument_ids`、`source_evidence_ids`、`paragraph_dependencies`、`figure_slots`、`strongest_falsifier`、`applicant_drafting_task`、`status`。模板：`modules/proposal-system/assets/templates/section-brief.md`。
5. 做**承诺校准**：每个工作包只归一类——`deliverable mainline`（有依赖、有验收证据的交付主线）、`cautious exploration`（有廉价证伪点与止损点的探索）、`boundary confirmation`（下游依赖前必须通过的可行性门）。不要把一切都说成“重大突破”，也不要把必需的可行性 gate 藏起来。
6. 分配页数预算（2026 面上/青年 C 正文原则上 ≤30 页），明确哪些内容必须保留、哪些可删。

**输出：** 主张台账、论证图、章节任务书、页数预算与图表清单草案。

**严格建档（可选）：** 需要可校验的完整工作区时，读 `modules/proposal-system/GUIDE.md`，运行：
```bash
python3 "$SKILL_DIR/modules/proposal-system/scripts/init_proposal_workspace.py" <工作区目录> \
  --project-id <id> --program nsfc --year <年份> --project-type <类别>
python3 "$SKILL_DIR/modules/proposal-system/scripts/validate_proposal_workspace.py" <工作区目录> --mode working
```

### 阶段 3 · 章节写作与修改

**先读：** `modules/nsfc-write/GUIDE.md`（全文；按所写章节查阅）、`modules/nsfc-write/references/writing-guide.md`、`review-criteria.md`；`modules/proposal-system/references/argument-and-sections.md`、`plain-chinese-prose.md`、`commitment-calibration.md`。

**标准顺序：** 题目 → 摘要（约 400 字，中英文一致）→ 立项依据 → 研究目标 → 研究内容 → 关键科学问题 → 研究方案/技术路线 → 特色与创新 → 可行性分析 → 研究基础 → 年度计划与预期成果 → 其他说明。

**每个章节按“任务书 → 写作/检查 → 对照评审标准自检”推进：**

- **写作指导（任何模式都可做）**：解释该章节的功能、结构、常见扣分点、段落任务与逻辑衔接；用 `Q/C/V/O/CL/F` 编号约束每段只承担明确任务。
- **`EVIDENCE_AND_AUDIT_ONLY` 下**：不产出可直接粘贴提交的成段正文。对申请人已写草稿做逐段诊断，给“最小修改动作”和带占位符的**事实条件化改写骨架**（如“在[对象/模型]中，[机制/关系]尚不清楚…”），标注须由申请人核实与用自己的话完成。
- **`ASSISTED_DRAFTING_ALLOWED` 下**：只能用申请人提供的事实、数据、文献与判断辅助起草或修改；逐条标注未核实内容；提醒声明与标识要求。
- **硬性格式**：以当年系统下载的模板为准，**不修改或删除**提纲规定的一级、二级标题（系统生成，改了可能形式审查不过）；可在规定标题下加三级标题（1.1、1.2）。
- **摘要**：不写背景长篇；承诺的发现/内容必须在正文有落实；中英文摘要结论数量一致。
- **立项依据**：由宏观到微观——领域→对象→科学问题→问题剖析→解决思路；国内外现状分类归纳而非逐篇罗列；把自己的前期工作有机嵌入；指出未解决问题/争议/瓶颈；约 30 条参考文献，近 5 年为主，权威+当年文献，国际为主、国内为辅、自己的工作可标注。
- **研究内容/目标**：3–4 项为宜（青年 C 建议 1 个研究重点、2 个关键问题、3 个研究内容），相互支撑或递进；每项 200–300 字；目标有限、可检验。
- **研究方案**：与研究内容一一对应；总述 + 路线总图 + 各内容方案（文字 + 技术路线图）；关键步骤给出设计、对照、指标与判据，避免只堆方法名称或公式。
- **创新点**：2–3 条，必须必要且对应研究内容；禁止“首创/首次/国际领先/填补空白/目前研究很少”等空泛词；创新过多等于没有创新。
- **可行性**：学术思想、技术路线、研究条件、研究队伍四维；用论文/预试验/平台证据说话。
- **语气文风**：客观、自信、简洁，多用动宾结构（揭示…机理、阐明…机制、建立…模型、实现…调控）；避免口语、过度谦虚、过度自夸、空泛表述；全文统一用“本项目”、术语与编号一致。

**输出：** 各章节任务书/修改诊断、自检记录；模式允许时的辅助稿。修改建议要区分“已核实要求 / 逻辑与证据风险 / 表达润色”。

### 阶段 4 · 技术路线图与图表

**先读：** `modules/nsfc-figure/GUIDE.md`、`modules/nsfc-figure/references/drawio-authoring.md`；`modules/proposal-system/references/figures-review-and-delivery.md`、`standalone-figures.md`。

**选型（冲突时按本表）：**

| 图的类型 | 首选路线 | 工具/脚本 |
| --- | --- | --- |
| 技术路线图、研究内容关系图、概念图、闭环/反馈图、甘特图 | 可编辑的未压缩 Draw.io XML（`.drawio`），官方 Draw.io Desktop 导出 SVG/PDF/PNG | `generate_roadmap.py`（2–4 阶段分栏）；复杂图先生成再在 diagrams.net 编辑；`validate_drawio.py`；`check_export_metadata.py` |
| 定量数据图、统计图 | 由真实源数据生成，保留 source CSV/代码 | `modules/proposal-system/scripts/render_evidence_figure.py` 或 Python matplotlib |
| 政策允许的机制示意图/封面概念图 → 可编辑 PPTX | 按 `standalone-figures.md` 的“概念→可编辑 PPTX”路线；涉密/未公开材料仅本地工具 | 可编辑母版 + 渲染 QA；不得拿不可编辑截图冒充源图 |

**做法：**
1. 从正文/论证图提炼“对象或问题 → 研究阶段或内容 → 验证 → 预期认识”骨架；不虚构正文没有的内容、证据或因果。
2. 先写**图表清单**：rhetorical job、正文锚点、claim/source IDs、可编辑母版、导出文件、QA 结果；合并重复功能的图。
3. 生成后运行结构校验；能渲染则必须打开官方导出的文件按正文实际尺寸检查可读性、裁切、溢出、连接线、术语/编号与正文一致。
4. 无法在本机官方渲染时，明确写“XML 已验证、渲染导出未在本机执行，待视觉验收”，不得称为可直接使用。

**命令示例：**
```bash
python3 "$SKILL_DIR/modules/nsfc-figure/scripts/generate_roadmap.py" \
  --config "$SKILL_DIR/modules/nsfc-figure/assets/three-stage-roadmap.json" \
  --output roadmap.drawio
python3 "$SKILL_DIR/modules/nsfc-figure/scripts/validate_drawio.py" roadmap.drawio
python3 "$SKILL_DIR/modules/nsfc-figure/scripts/check_export_metadata.py" roadmap.svg
```

**输出：** 图表清单 + `.drawio`/源数据 + 导出件 + 验证记录。

### 阶段 5 · 文献检索、引用与代表作

**先读：** `modules/nsfc-literature/GUIDE.md`；需要代表作/撞题：`modules/benzi-audit/references/representative-works.md`、`kd-lookup.md`；完整体检加 `modules/benzi-audit/references/audit-surfaces.md` 的 Literature 部分。

**做法：**
1. 明确关键词（中英文都试）、时间窗与目标（领域经典/近年前沿/自己工作/国内团队）。用 OpenAlex 脚本检索，记录检索日期：
```bash
python3 "$SKILL_DIR/modules/nsfc-literature/scripts/search_literature.py" "keyword" --limit 20 --sort cited_by_count
python3 "$SKILL_DIR/modules/nsfc-literature/scripts/search_literature.py" "keyword" --year-from 2021 --sort publication_date
```
2. 筛选约 30 条最相关文献；核对 DOI、标题、作者、期刊、年份、卷期页；不要只信 AI 摘要；标 `已核实 / 仅书目 / 未核实`。
3. 生成标准引用（需要 `uv`/`uvx` 与 `wenxian`）：
```bash
python3 "$SKILL_DIR/modules/nsfc-literature/scripts/generate_references.py" refs.txt --format text --output refs.md
```
4. 检查格式统一（姓名顺序、期刊缩写、标点）、近 5 年占比、权威期刊、当年文献、是否遗漏关键工作或大牛工作；不得引用无法确认存在的文献。
5. **代表作**：不只看标题和影响因子；核对作者位次、本人贡献、与申请选题的相关性、支撑的是哪条研究基础；区分“书目核实 / 摘要核实 / 方法全文核实”，未核实要写明。

**输出：** 文献清单（含 DOI/年份/被引/用途）、引用草稿、代表作支撑度评估、未核实清单。

### 阶段 6 · 本子诊断（审阅）

**先读（按需）：**
- 必读：`modules/benzi-audit/GUIDE.md`、`modules/benzi-audit/references/benzi-logic.md`（信号→反查→分级表）、`modules/benzi-audit/references/current-rules.md`（年度/类别/表单合规）
- 完整体检加：`modules/benzi-audit/references/audit-surfaces.md`
- 按主题加：`question-distillation.md`（科学问题/凝练）、`representative-works.md`（代表作）、`exemplar-learning.md`（对照中标样本）、`kd-lookup.md`（撞题/代码/资助格局）、`medical-biomedical.md`（医学/生物医学，含样本队列、模型、伦理）、`information-communication.md`、`geospatial-remote-sensing.md`
- 报告模板：`modules/benzi-audit/assets/report-template.md`

**做法：**
1. **来源与范围**：只以用户明确的目标稿为准；区分目标稿、中标样本、旧报告、模板；PDF/DOCX 保留标题与表格；判断视觉逻辑时必须看原图，不能拿 OCR/Markdown 转写当原图；记录年度、项目类别（含青年 A/B/C）、表单版本/来源、资金管理方式、研究属性、申请代码、材料完整性。
2. **建立逻辑与证据映射**：抽取对象/场景、问题/目标、方法/路径、创新（题目限制性定语）、验证、预期意义，追踪其在题目、摘要、立项依据、内容、目标、科学问题、路线、基础中的一致性；建立“问题—内容—目标—验证”多对多映射，报告无科学问题支撑的任务或未被覆盖的问题，不数条目多少。
3. **复审旧报告（如有）**：逐条对旧编号给 `已解决 / 部分落实 / 仍存在 / 改动无效 / 原意见撤销或不再适用 / 材料不足无法判断`；保留旧编号、新问题用新编号，不悄悄丢项。
4. **分级**：每条根因问题给稳定编号（F1、F2…），按 `benzi-logic.md` 的“信号→反查→分级”评为 **必改 / 待核实 / 建议改 / 可润色**。必改：关键科学问题无回答、核心创新无支撑、覆盖断裂、关键步骤不可行、题目/摘要承诺正文没兑现、已核实的重大规则违规；建议改：评审大概率注意到的章节级论证/证据弱点；可润色：表达与呈现偏好。仅条目数量、标题样式、图数量从不构成必改。每条写：位置/短引 → 影响 → 最小可执行修改动作（必要时附改写骨架）。
5. **融合三遍审阅视角**（来自 proposal-system S10，映射到同一编号清单，不重复开项）：
   - `R1_FATAL`：资格、限项、诚信、保密、伦理、数据权限、跨章节矛盾；
   - `R2_SCIENCE`：科学问题、新颖性、替代解释、验证、可行性、申请人基础、年度产出与 fallback；
   - `R3_READABILITY`：跨领域可读性、直接中文表达、术语、引用、错别字与格式。
6. **文字表面检查（可选）**：对申请人已写正文运行：
```bash
python3 "$SKILL_DIR/modules/proposal-system/scripts/audit_chinese_prose.py" <正文文件...>
```
只把它当作待人工判断的线索，不当作质量或合规结论。

**输出：** `本子诊断报告.md`（默认放在目标稿同目录并保证原报告另存备份；若用户只要聊天答复则按用户长度要求）。报告按模板：诊断范围、总体判断、一页逻辑图、优先修改清单、上轮复核（如有）、对应关系缺口、补充诊断面与专项、可直接动笔的改写建议（只对必改项，通常 ≤4 条）、核查状态与限制。简化中文；每个编号除清单外最多再出现一次。

### 阶段 7 · 修改—复检闭环

1. 对每条**必改**给出最小修改任务与事实条件化骨架；对**待核实**写清需要申请人补充什么材料；对**建议改**批量给动作；**可润色**合并为短列表。
2. 用户改稿后，按阶段 6 复审流程逐条更新状态；保留编号；新增问题用未用过的编号；合并/拆分要交叉引用。
3. 改动可能牵动论证图、任务书、图表、摘要承诺与年度计划：同步检查跨章节一致性，必要时更新台账/论证图/任务书。
4. 复跑文字表面检查与关键格式检查；若仍有未解决必改项，不宣称“可以提交”。

**输出：** 更新后的诊断报告 + 复检状态表 + 剩余风险清单。

### 阶段 8 · 定稿整合与提交前检查

**先读：** `modules/proposal-system/references/full-project-workflow.md`（S9–S12）、`figures-review-and-delivery.md`、`modules/benzi-audit/references/audit-surfaces.md`（形式/结构/形式审查）、`modules/nsfc-policy/GUIDE.md`、`modules/benzi-audit/references/current-rules.md`。

**检查清单（按当年适用规则取舍）：**
- 使用当年系统下载的最新模板；提纲标题一字不改、无遗漏、无自创一级/二级标题；
- 正文页数原则（2026 面上/青年 C 原则上 ≤30 页）；中英文摘要一致；题目/摘要/正文承诺一致；
- 图表清晰专业、术语/编号/顺序/产出与正文一致，导出件经视觉检查；
- 参考文献格式统一、无虚假/未核实引用、近 5 年与权威文献合理；
- 代表作说明个人贡献；限项与同年申请情况；合作单位；伦理/生物安全/数据/敏感信息要求；
- 资金管理方式对应的预算要求（如 2026 青年 A/B/C 为包干制、无需申请预算；预算制项目按当年要求）；
- AI 使用如实声明与标识；涉密/敏感内容已按要求处理；
- 用完整流程时：整合进官方模板 → 实际生成（build）→ 逐页检查 PDF/打印稿；无法在本机生成时明确说明限制；
- 严格工作区：对申请人确认的候选稿运行 `validate_proposal_workspace.py <工作区> --mode final`，报告只声明 `validation_scope: record_completeness`（记录完整性），不代表格式/渲染/质量/资格/政策合规或获资助；上传与提交只能由申请人本人授权并在官方系统完成。

**输出：** 提交前检查表（已核查/未核查/不适用 + 证据）、版本说明、剩余未核实项；不承诺资助结果。

---

## 模块地图

```
modules/
├── nsfc-write/             写作指南（njzjz）——各章节写法、结构、常见问题
│   ├── GUIDE.md            ← 主入口：写作指南全文
│   └── references/{writing-guide.md, review-criteria.md}
├── nsfc-figure/            技术路线图/概念图（njzjz）——Draw.io 生成与校验
│   ├── GUIDE.md
│   ├── references/drawio-authoring.md
│   ├── scripts/{generate_roadmap.py, validate_drawio.py, check_export_metadata.py}
│   ├── assets/three-stage-roadmap.{json,drawio}
│   └── examples/fictional-technical-roadmap.{json,drawio,png}
├── nsfc-literature/        文献检索与引用（njzjz）——OpenAlex + wenxian
│   ├── GUIDE.md
│   └── scripts/{search_literature.py, generate_references.py}
├── nsfc-policy/            2026 政策速查（njzjz）
│   └── GUIDE.md
├── benzi-audit/            本子把脉诊断（jiankang1991，MIT）
│   ├── GUIDE.md
│   ├── references/{benzi-logic.md, audit-surfaces.md, current-rules.md,
│   │   question-distillation.md, representative-works.md, exemplar-learning.md,
│   │   kd-lookup.md, medical-biomedical.md, information-communication.md,
│   │   geospatial-remote-sensing.md}
│   ├── assets/report-template.md
│   └── scripts/nsfc_ack_grants.py
└── proposal-system/        证据—论证—承诺系统（gxCaesar，Apache-2.0）
    ├── GUIDE.md            ← 完整工作区/严格流程入口
    ├── references/{full-project-workflow.md, authority-and-policy.md,
    │   evidence-topic-and-route.md, argument-and-sections.md,
    │   commitment-calibration.md, figures-review-and-delivery.md,
    │   plain-chinese-prose.md, standalone-figures.md,
    │   profiles/{nsfc-2026.md, guangdong-2026.md}}
    ├── assets/templates/   ← 工作区 CSV/JSON 模板、section-brief.md、START_HERE.md
    └── scripts/{init_proposal_workspace.py, validate_proposal_workspace.py,
        audit_chinese_prose.py, render_evidence_figure.py}
```

**融合模块的分工原则：**
- `nsfc-write` 回答“这一章怎么写、怎么自检”；`proposal-system` 回答“写之前论证是否成立、证据是否够、承诺是否可验收”；`benzi-audit` 回答“现在这份稿子哪里会失分、怎么改”；`nsfc-figure` / `nsfc-literature` / `nsfc-policy` 提供专项工具与基线。
- 当同一问题在多个模块都有说法时：合规以阶段 0 政策与 `current-rules.md` 为准；结构论证以 `benzi-audit` 的编号与分级为准；写作技巧取 `nsfc-write`；记录与承诺校准取 `proposal-system`。

## 来源与许可

本技能整合自三个开源仓库，原文与许可证见 `ATTRIBUTIONS.md`、`licenses/`：`njzjz/nsfc-agent-skills`（仓库未附明确 LICENSE 文件）、`jiankang1991/nsfc-benzi-audit`（MIT）、`gxCaesar/open-research-skills` 的 `writing-funding-proposals`（Apache-2.0）。本技能只做方法与流程辅助，不替代申请人本人的科学判断、依托单位审核和基金委官方指南。