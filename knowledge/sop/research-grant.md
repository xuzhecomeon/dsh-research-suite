<!-- v4.3.1：国自然 grant 域完整协议（research-grant 长协议）。薄入口见 skills/research-grant.md。 -->

---
name: research-grant
description: 国自然基金标书（NSFC 申请书）全流程完整协议：政策门控、选题与科学问题、证据台账与论证蓝图、章节写作、技术路线图与图表、文献与代表作、本子把脉诊断、修改复检、提交前检查、严格工作区与脚本资产使用。
whenToUse: 执行国自然/NSFC 标书撰写或审阅任务，或需要查 grant 域各能力卡完整步骤、输出格式与脚本用法时。
---

# 国自然基金标书全流程协议（v4.3.1）

本域融合 7 个源技能：`nsfc-grant-workflow`（阶段 0–8 主流程，含按需 W 入口）、`nsfc-write`、`nsfc-figure`、`nsfc-literature`、`nsfc-policy`、`nsfc-benzi-audit`、`writing-funding-proposals`。日常只需 `research_playbook(task, domain="grant")` 返回的当前能力卡；本文件仅在需要跨卡细节时按小节读取。

## 0. 运行逻辑与政策门控

1. 收到需求先调 `research_playbook(task=用户原话, domain="grant")`；若已知阶段，传 `stage`（推荐带流程 id，如“nsfc-grant 阶段4 技术路线图”；只写“阶段4”有跨流程歧义时会列候选请你补流程名）。
2. 首次进入某年度/项目类别、或跨年度/换类别/换模板时，先过 `grant.policy-gate`：确认年度、项目类别（青年 A/B/C、面上、地区、重点等）、表单版本与作者模式；未知项进《范围与政策核对卡》，不得猜。已核对确认后可直接按当前阶段卡执行，不强制每轮重复核对。
3. 2026 年度默认 **EVIDENCE_AND_AUDIT_ONLY**：产出证据与论证记录、章节任务书、诊断报告、修改任务、图表与文献核查，不产出可直接粘贴提交的成稿正文。只有直接核对当年基金委正式文件与本单位规定、记录来源条款和日期，才可进入 **ASSISTED_DRAFTING_ALLOWED**；无法核实时按审计模式并写明“政策未核实”。
4. 用户确认贡献主线前不扩写整份正文；每一步只执行当前能力卡 protocol，下一步用 playbook 的【步骤导航】再选卡，禁止预读全部模块/源技能。

## 1. 阶段 0–8 主流程（9 步）与十张能力卡（W 为按需并行入口）

| 阶段 | 能力卡 | 输入 | 核心动作 | 产出/确认门 |
| --- | --- | --- | --- | --- |
| 0 | `grant.policy-gate` | 年度、类别、单位要求 | 核政策、模板、资格、AI 边界，判作者模式 | 范围与政策核对卡 |
| 1 | `grant.topic-question` | 方向、前期数据 | 2～3 候选比较、带日期新颖性、问题凝练、题目/代码 | 候选表 + 推荐主线，用户确认门 |
| 2 | `grant.evidence-blueprint` | 已确认主线 | CL 主张台账、Q/C/V/O/CL/F 论证图、章节任务书、页数预算 | 台账 + 论证图 + 任务书 |
| 3 | `grant.section-writing` | 核对卡 + 任务书 | 按官方提纲写/诊断摘要、立项依据、内容、目标、方案、创新、可行性、基础 | 诊断/任务书/条件化骨架 |
| 4 | `grant.roadmap-figures` | 论证链/正文 | 图表清单、Draw.io 路线/关系/概念图、结构校验与视觉检查 | .drawio 源图 + 导出件 + 校验记录 |
| 5 | `grant.literature-refs` | 科学问题、关键词 | 检索日志、约 30 条核心文献、DOI 核对、格式引用、代表作/撞题 | 引用表 + 代表作评估 + 待核实 |
| 6 | `grant.benzi-audit` | 目标稿 + 年度类别 | 固定来源、映射表、F 编号分级、R1/R2/R3 三遍审阅 | 本子诊断报告（非正式评审） |
| 7 | `grant.revision-recheck` | 旧报告 + 改后稿 | 最小任务、旧编号复检、跨章节一致性、剩余风险 | 复检状态表 + 风险清单 |
| 8 | `grant.final-submission` | 复检通过稿、附件 | 模板/页数/摘要/图表/文献/伦理/预算/AI 声明核对 | 提交前检查表 + 未核实项 |
| 按需 W（并行入口，非阶段8之后必经） | `grant.workspace-full` | 项目信息、材料 | 初始化工作区、模板记录、working/final 校验 | proposal workspace + 校验记录 |

## 2. 各卡执行要点

### 2.1 `grant.policy-gate`

- 来源登记：文件名称、发布机构、年度、条款位置、核查日期。
- 三模式：`EVIDENCE_AND_AUDIT_ONLY`（2026 默认）/ `ASSISTED_DRAFTING_ALLOWED`（已核实允许）/ `UNVERIFIED`（按审计模式处理）。
- 常见 2026 要点：青年 A/B/C 分类与包干制、正文原则上不超过 30 页、提纲标题从系统下载后不改、不得删改不得自创、AI 使用规范与声明；所有规则以当年正式指南与本单位要求复核，不把往年条款当当年要求。

### 2.2 `grant.topic-question`

- 候选 2～3 个（不足 3 个不凑数）：每个写科学问题、贡献主线、数据可行性、独立单元、最近邻工作、最便宜基线、失败标准。
- 新颖性核查带日期与数据库，分类 `IDENTICAL / ADJACENT / UNCERTAIN`，差异类型 `FRAMING / DATA / TASK`；不得凭记忆说首创或填补空白。
- 科学问题用剥洋葱法收敛到精确尺度，把任务问题改写成知识缺口问题；每条问题必须对应研究内容与判别性验证。
- 题目建议 25 字内，限制性定语必须被正文兑现；申请代码给 2～3 个候选并提醒到官方目录与往年资助项目核对。

### 2.3 `grant.evidence-blueprint`

- CL 台账：编号、主张原文、来源、证据等级（已核实/仅摘要/未核实）、关联研究内容、潜在反驳。
- Q/C/V/O/CL/F 图：Q 问题 → C 研究内容 → V 判别验证 → O 预期产出 → CL 支撑主张 → F 可行性 gate；每个 V 写清比较、独立单元、评价边界、失败判据、失败后动作。
- 章节任务书：`section_id`、修辞任务、受控 CL 编号、来源证据、段落依赖、图表槽位、最强反驳、申请人任务。修辞任务是“这一章让评审承认什么判断”，不是目录复述。
- 承诺校准：交付主线 / 谨慎探索 / 边界确认三类，各自配验收证据、止损点或可行性门；承诺不得高于证据一级。
- 页数预算与图表槽位同步；不要等正文写完再堆图。

### 2.4 `grant.section-writing`

- 官方提纲标题一字不改；2026 常见顺序：题目 → 摘要 → 立项依据 → 研究目标 → 研究内容 → 关键科学问题 → 研究方案 → 创新点 → 可行性 → 研究基础 → 年度计划与预期成果（以当年系统模板为准）。
- 摘要：有限篇幅内讲清背景、问题、缺口、思路、内容、方法与预期结果；中英文结论数量一致，承诺与正文一致。
- 立项依据：领域重要性 → 对象聚焦 → 科学问题 → 前人问题剖析（分类归纳、评价而非罗列）→ 解决思路与前期工作；约 30 条文献、近五年为主、当年文献与国内工作兼顾；不得写“目前研究较少/首次/填补空白”。
- 研究内容通常 3～4 项、每项 200～300 字，相互独立又支撑总目标；研究目标有限可检验；关键科学问题约 2 条；方案与内容一一对应，含对象、干预/暴露、对照、主要终点、统计方法、失败处理。
- 创新点 2～3 条，写“已有工作到哪—本项目差异—可检验收益”，不写“国内首创”。
- 可行性四维：学术思想、技术路线、研究条件、研究队伍，每条有具体证据；研究基础只放与项目直接相关的数据、论文、平台与本人贡献。
- 在审计模式下输出诊断、任务书、条件化骨架与修改任务，不产出可直接提交正文。

### 2.5 `grant.roadmap-figures`

- 先写图表清单：图号、修辞任务、正文锚点、涉及 CL/来源、可编辑母版、导出目标。
- 图形选型：递进路线、并列分栏、闭环反馈、甘特时间线；技术路线/研究内容关系/概念图优先可编辑 Draw.io XML；数据图用真实源数据 Python/matplotlib；机制图按可编辑母版。
- 资产读取：`research_kb_read name=nsfc-grant-workflow asset=modules/nsfc-figure/scripts/generate_roadmap.py`（或 `name=nsfc-figure asset=scripts/generate_roadmap.py`）。生成未压缩 `.drawio` 后用 `validate_drawio.py` 校验结构，用 `check_export_metadata.py` 检查导出。
- 必须打开导出件按正文尺寸做视觉检查：字号、裁切、重叠、箭头、术语、编号；本机无法渲染时明确“待视觉验收”。图只画正文已有证据，不为美观编造机制。

### 2.6 `grant.literature-refs`

- 检索：3～6 组中英文关键词、年份窗、目标（经典/近年前沿/申请人工作/撞题），记录数据库、查询式、日期、命中与筛选。
- 脚本：`research_kb_read name=nsfc-literature asset=scripts/search_literature.py`（或 `nsfc-grant-workflow` 对应模块）；OpenAlex 限流或不可用时如实说明，换用户可访问数据库，不凭记忆补文献。
- 核对：DOI、标题、作者、期刊、年份、卷期页、文章类型；区分预印本/会议摘要/正式论文；摘要核实只用于背景存在性，不支撑方法阈值与效果细节。
- 引用格式按目标模板（常用 GB/T 7714）统一，正文编号与文献表顺序一致；约 30 条为量级目标，不硬凑。
- 代表作：看作者位次、本人贡献、与选题及研究基础关系，不只看期刊或影响因子；分级为书目核实/摘要核实/方法全文核实；撞题核查带日期。

### 2.7 `grant.benzi-audit`

- 先固定唯一目标稿及版本，区分目标稿、中标样本、旧报告与模板；记录年度、类别、表单、材料完整性。
- 抽取对象/场景、问题/目标、方法/路径、创新（题目限制性定语）、验证、预期意义，建立问题—内容—目标—验证多对多映射。
- 诊断表：信号 → 反查 → 分级。分级四档：必改（逻辑/证据/可行性/显著合规硬伤）、待核实、建议改、可润色；每条含位置/短引、影响、最小修改动作，必改必要处给事实条件化改写骨架。
- 三遍审阅查漏不重开项：R1_FATAL（资格、限项、诚信、保密、伦理、数据权限、跨章节矛盾）、R2_SCIENCE（科学问题、新颖性、替代解释、验证、可行性、基础）、R3_READABILITY（跨域可读、术语、引用、格式）。
- 输出本子诊断报告：范围、总体判断、一页逻辑图、优先修改清单、上轮复核、对应关系缺口、专项诊断、可直接动笔建议（必改通常不超过 4 条）；结尾声明“申请人向诊断，不构成正式评审意见或资助判断”。
- 资产：`nsfc-benzi-audit asset=assets/report-template.md`、`references/benzi-logic.md`、`references/audit-surfaces.md`、`references/current-rules.md` 等按需读取。

### 2.8 `grant.revision-recheck`

- 将必改拆成最小修改任务（位置、消除的评审疑虑、完成判据、需谁提供材料）；禁止“加强论证”类不可验收任务。
- 复检状态保留旧编号：已解决 / 部分落实 / 仍存在 / 改动无效 / 原意见撤销或不再适用 / 材料不足无法判断；新问题用新编号。
- 改动牵动题目、摘要、科学问题、内容、创新、验证、年度计划时，重查承诺兑现并同步论证图/任务书/图表/文献。
- 未清必改项或关键待核实项时明确反对“可以提交”。

### 2.9 `grant.final-submission`

- 官方模板与提纲标题核对；页数、字号、图表数量、引用格式、附件清单逐项列“已核查/未核查/不适用 + 证据”。
- 内容一致性：题目、中英文摘要、正文、图表、年度计划承诺一致，上一轮阻断项清零或明确阻断。
- 附件与政策：伦理批件、合作意向、生物安全/数据权限、代表作说明、限项与同年申请；按资金管理方式核对预算（青年 A/B/C 包干制等）；AI 使用声明与标识按当年规定。
- 严格工作区用 `validate_proposal_workspace.py --mode final`；只声明 `validation_scope = record_completeness`，不宣称质量、格式、资格、政策合规或获资助。
- 最终上传与提交由申请人本人在官方系统授权完成；报告结尾不承诺资助、不替代官方形式审查或正式评审。

### 2.10 `grant.workspace-full`

- 初始化：`python init_proposal_workspace.py <工作区> --project-id <id> --program nsfc --year <年份> --project-type <类别>`；读 `START_HERE.md` 与 `profiles/nsfc-2026.md`，先完成政策门控再填 profile。
- 模板：`source-register.csv`、`claim-ledger.csv`、`argument-map.json`、`candidate-portfolio.json`、`section-brief.md`、`commitment-records.json`、`figure-plan.csv`、`review-findings.csv`、`final-format.json`、`financial-budget.json` 等；字段缺失写未核实/待确认，不填假数据。
- 每阶段运行 `validate_proposal_workspace.py --mode working`，申请人确认候选稿后运行 `--mode final`；报告仅说明记录完整性，交付附政策核对卡、诊断报告、复检状态与未核实清单。
- 非 NSFC/省基金项目按实际 funder 与当年规则适配 profile，不直接套用 `nsfc-2026` 或 `guangdong-2026` 预设。

## 3. 脚本与资产索引（按需读取，不要全量加载）

- 主融合资产：`research_kb_read name=nsfc-grant-workflow asset=<相对路径>`；`research_kb_read name=nsfc-grant-workflow asset=` 可列目录。
- 常用路径：
  - `modules/proposal-system/scripts/init_proposal_workspace.py`
  - `modules/proposal-system/scripts/validate_proposal_workspace.py`
  - `modules/proposal-system/scripts/audit_chinese_prose.py`
  - `modules/nsfc-figure/scripts/generate_roadmap.py`
  - `modules/nsfc-figure/scripts/validate_drawio.py`
  - `modules/nsfc-literature/scripts/search_literature.py`
  - `modules/benzi-audit/scripts/nsfc_ack_grants.py`
- 执行脚本走 `research_run`（kind=python，两段式预览确认）；本插件执行器出厂关闭，开启后仍不是沙箱，脚本以用户权限运行。
- 引用生成若依赖 `uv/uvx` 与 `wenxian`，先检查环境；不可用时给可复制标准条目与人工核对步骤，不编造输出。

## 4. 常见错误与门禁

- 绝不编造：文献、DOI、前期数据、政策条款、申请代码、预算数字、资助结果。
- 不写空洞绝对化：首创、首次、国际领先、填补空白、目前研究很少、重大突破。
- 不机械数数：科学问题与内容不必 1:1，但每个关键问题必须有内容与验证承接；创新点不按数量凑。
- 不越权：EVIDENCE_AND_AUDIT_ONLY 模式下不产出可直接粘贴提交的成稿正文；不声称可替申请人提交。
- 不假装验证：结构校验不等于质量/合规；未渲染、未视觉检查、未核实政策/附件必须明确标注。
- 交付前过 `research_gate`：检查结论是否有证据、限制是否说明、是否残留未核实阻断项与下一步。