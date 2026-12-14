> ⚠ **历史档案，禁止按此路由。**
> 本文件是 v2/v3 时期的旧规程，已被能力卡（`research_capability` / `research_playbook`）取代。
> 其中「任务原型 A1–A17」「按技能名直接调用」等做法与当前「选能力不选技能」的路线冲突。
> 仅作演进记录保留，任何执行决策都不应以它为依据。

# 科研技能自动调用工作流（v2.0 历史版 · v3 起以能力卡为准）

> **本文件是 v2.0（2026-10-28）的任务原型版工作流，已由 v3 的能力卡体系取代**：v3 覆盖用户打包的 **592 条源技能记录（586 个目录）**，融合为 10 个能力域 **103 张能力卡**，逐条判定见 `data/ledger/`。
> **现行动线**：`research_playbook`（选能力）→ 按卡内 `protocol` 执行 → `research_gate` 自检。本文件保留作历史参考（"任务要串哪些环节、在哪里停下来自查"这一层思路仍有效），不再作为唯一依据。
> v1.0 解决"单个环节用哪个技能"；**v2.0 解决"一项任务要串哪些技能、按什么顺序、交接什么产物、在哪个点必须停下来自查"**。
> 配套：`08_科研技能索引.md` = 全量目录（229 条 A–S 类 + 附录 B 145 条）。两者冲突以本文件为准。

---

## §0 五条铁律与自检八问

### 铁律零：任务一到就开工，不等确认、不等点名

任何落在科研范畴的请求，**第一动作不是回答，而是执行下面四步**：

1. **定原型**：按 §1 的识别信号判定任务原型（A1–A17）。判不出时用"最接近的原型 + 说明偏离点"。
2. **声明链**：在回答开头写一行 `【任务原型 A1 Meta 分析】执行链：ars-sr-screener → …`（用户可见，便于纠偏，但**不需要他批准**）。
3. **按链装载**：逐个用 Skill 工具加载，**先加载再干活**；链上技能不契合时按 §2 的"分叉"换，不硬撑。
4. **阶段门禁**：§2 每条链的"门禁"列是不可跳过的检查点，未过门禁不得进入下一阶段。

> 判断失误由我承担并修正，**不把监督责任推给用户**。用户指出问题时应改进 §2 的判据，而不是只改这一次。

### 铁律一：先定任务原型，再定技能
单环节任务（如"润色这段"）用 §4；完整科研任务用 §2 的链。**链是默认，单技能是例外。**

### 铁律二：数据未过闸门，不得出任何统计数字
`r-medical-research-master` 的**六道闸门**（列类型／不可能值／缺失模式／事件数与 EPV／参数与性能合理性／方向核对）必须先跑。跳过它得出的任何 P 值都是不可信产物。

### 铁律三：每个阶段必须留下可交接的产物
技能之间靠**文件**交接，不靠对话记忆。§3 列出 8 类关键交接物及其责任技能。没有产物 = 该阶段没做。

### 铁律四：用户点名优先
用户明确指定某技能时，无条件执行其指定；其余环节仍按链补齐。

### 交付自检八问（每次交付前逐条过，不过则返工）

| # | 自检项 | 不过时的补救 |
|---|---|---|
| 1 | 数据是否过了六道闸门？统计方法与研究设计是否匹配？ | 回 `r-medical-research-master` 重跑 |
| 2 | 每个数字、每张图能否在结果文件中溯源？ | `scholar-verify` / `aris-paper-claim-audit` |
| 3 | 参考文献是否逐条核验过真伪？正文上标数 = 引用总数？ | `reference-verification` → `format-references-endnote` |
| 4 | 图是否 300 DPI、字号/线宽/配色符合目标期刊？ | `nature-figure` 审计 / `science-figures` 重出 |
| 5 | 是否已去 AI 味（中文）或 AI tells（英文）？ | `humanizer-zh` / `stop-slop` |
| 6 | 有没有无证据的强断言（根本性、首次、显著优于…）？ | 逐句降级 + 补引文 |
| 7 | 术语英译是否查过指南/文献既有译法？ | 回查知识库，禁自造拼音 |
| 8 | 交付物格式与目标期刊/基金模板一致？ | `docx`/`xlsx` + `venue-templates` |

---

## §1 任务原型索引（先判型）

| 原型 | 识别信号（用户怎么说） | 核心交付 | 链条长度 |
|---|---|---|---|
| **A1 Meta 分析** | "Meta 分析""系统评价+合并""forest plot""异质性" | 中文/英文 Meta 论文 + PRISMA + 森林图 | 12 阶段 |
| **A2 系统评价（定性）** | "系统综述""scoping review""不合并" | 系统评价论文 + PRISMA | 11 阶段 |
| **A3 中文回顾性论著** | "写篇论著""单中心回顾""中华牌" | 中文期刊论文 | 9 阶段 |
| **A4 英文 SCI 论著** | "SCI""投稿英文""IF 3 分" | 英文 manuscript | 10 阶段 |
| **A5 预测模型** | "预测模型""列线图""ROC/校准/DCA""TRIPOD" | 预测模型论文 + 模型包 | 10 阶段 |
| **A6 真实世界/PSM 队列** | "PSM""倾向评分""回顾性队列""RWE" | 队列研究论文 | 9 阶段 |
| **A7 公共数据库挖掘** | "NHANES""CHARLS""SEER""公共数据" | 数据挖掘论文 | 9 阶段 |
| **A8 孟德尔随机化** | "MR""两样本""工具变量""GWAS" | MR 论文 + STROBE-MR | 8 阶段 |
| **A9 病例报告** | "病例报告""个案""CARE" | 病例报告 | 7 阶段 |
| **A10 综述** | "写篇综述""narrative review""前沿进展" | 综述论文 | 8 阶段 |
| **A11 标书** | "国自然""标书""课题申请书""开题" | 标书正文 + 路线图 | 9 阶段 |
| **A12 学位论文** | "毕业论文""硕博论文""盲审" | 学位论文 + 答辩稿 | 10 阶段 |
| **A13 汇报 PPT** | "组会""汇报""答辩 PPT""科室讲课" | PPTX + 讲稿 | 5 阶段 |
| **A14 修回与申诉** | "审稿意见""大修""回复审稿人""被拒" | 回复信 + 修改稿 | 6 阶段 |
| **A15 文献→科研思路** | "给我个思路""这个方向还能做什么""读这批文献" | 研究方案/假说清单 | 6 阶段 |
| **A16 组学/生信分析** | "单细胞""转录组""富集""GEO 挖掘" | 生信论文 | 8 阶段 |
| **A17 专利** | "专利""交底书""查新" | 专利草案 + 三性评估 | 5 阶段 |

---

## §2 任务原型详解（阶段链）

> 表列含义：**阶段 → 技能 → 产出 → 门禁**。门禁不通过不得推进。

### A1 Meta 分析（最高频、链条最长，以此为标准范式）

| # | 阶段 | 技能 | 产出 | 门禁 |
|---|---|---|---|---|
| 0 | 查新与立题 | `aris-novelty-check`（必要时 `qinyan-topic-analysis`） | 近三年同类研究清单 + 差异点 | 必须能说出"与最近 3 篇系统评价差在哪" |
| 1 | 方案与筛选规则 | `ars-sr-screener`（`protocol` 模式） | `screening_protocol.md` + `screening_config.json` | PICO/PECOS、纳排标准、结局定义写成文字；人工完成 PROSPERO 注册 |
| 2 | 检索 | `biomed-literature-pipeline`（多库摸底）+ `pubmed-database`（可复现检索式） | 文献清单 Excel（含 DOI）+ RIS | 检索式可复现；覆盖 PubMed/Embase/Cochrane/WoS 至少 3 库 |
| 3 | 题摘筛选 | `ars-sr-screener`（`pilot` → `ta-screen`） | 决策表 + Excel 日志 + RIS 分组 + PRISMA 题摘计数 | pilot 与团队标注一致率达标再全量 |
| 4 | 全文筛选 | `ars-sr-screener`（`ft-screen`） | 每条排除理由（含页码）+ 纳入清单 | 排除理由可逐条复核 |
| 5 | 数据提取 | `ima-lit-meta-ppt` 第 4 步（结构化提取）或 `scholar-annotate`（语料级编码） | 提取表（作者/年/设计/N/干预/结局/效应量） | 双人提取或 20% 抽查一致 |
| 6 | 偏倚评价 | `literature-review` Phase 4 的质量评价模板（RoB2 / NOS / JBI） | 偏倚评价表 | 工具与研究设计匹配（RCT→RoB2，观察性→NOS） |
| 7 | 定量合并 | `ima-lit-meta-ppt` 第 5–6 步（自实现 Meta，无 scipy 依赖）；无 IMA 库时改 `r-medical-research-master` → `r-medical-stats`（meta/metafor） | 合并效应量、I²、亚组、敏感性、Egger | I²>50% 必须做亚组或随机效应解释；发表偏倚必报 |
| 8 | 图 | `science-figures`（森林图/漏斗图）+ `scientific-drawing` 或 `markdown-mermaid-writing`（PRISMA 流程图） | 300 DPI PNG/SVG/PDF | 森林图须标权重与异质性来源 |
| 9 | 撰写 | 中文 `chinese-medical-paper-writer`（任务 A，Meta 类型）；英文 `SCI-Writing-Master` | 全文 Word + Markdown | 先过前置问答（篇幅/期刊/文献量） |
| 10 | 引文 | `bib-search-citation` 或 `find-paper-references` → `reference-verification` → `format-references-endnote` | GB/T 7714 或 Vancouver 文献表 | 逐条核验真伪；上标数=引用数 |
| 11 | 润色与自查 | `humanizer-zh`（中）/ `nature-polishing`（英）→ `academic-pre-review-committee`（方法+统计维度）→ `nature-statistics`（统计报告审计） | 定稿 | 八问全过 |
| 12 | 投稿包 | `cover-letter`（英文）/ `chinese-medical-paper-writer` 任务 E | 论文 + 投稿信 + 图注 | 与目标期刊格式逐项比对 |

**分叉**：不做定量合并 → 第 7 步改 `literature-review` Phase 5（叙事综合）+ `scholar-lit-review`，转 A2。只需判断"值不值得做" → 0–2 步即停，出可行性备忘。

### A2 系统评价（定性）
A1 的 0–6 步完全相同 → 第 7 步替换为 `literature-review` Phase 5 + `scholar-lit-review`（结构化证据地图）→ 8–12 步同 A1。**不要**为了"看起来像 Meta"硬做合并。

### A3 中文回顾性论著

| # | 阶段 | 技能 | 产出 | 门禁 |
|---|---|---|---|---|
| 1 | 设计回溯 | `clinical-research-design-extractor`（读 3–5 篇同型论文） | 设计要素表（暴露/结局/混杂/样本量） | 能画出研究流程图 |
| 2 | 数据闸门 | `r-medical-research-master`（六道闸门） | 数据核查报告 | 六闸全过；事件数与 EPV 达标 |
| 3 | 统计分析 | `local-r-clinical-stats`（真跑）或 `r-medical-stats`；需控混杂 → `r-propensity-score-methods` | 结果表 + 图 + 可复现脚本 | 方法-设计匹配；效应量与 95%CI 齐备 |
| 4 | 图表 | `science-figures`（数据图）+ `scientific-drawing`（流程图）+ `r-medical-stats` 出三线表 | 图表成稿 | 300 DPI；中文标签；表注完整 |
| 5 | 撰写 | `chinese-medical-paper-writer`（任务 A，**先前置问答**） | 全文 Word | 结构对齐目标期刊近三年范文 |
| 6 | 引文 | `find-paper-references` → `reference-verification` → `format-references-endnote` | 参考文献 | 中华系列优先，其余 CSCD/北大核心 |
| 7 | 润色 | `humanizer-zh`（不与 `sepia` 同用） | 定稿 | 无 AI 腔、无绝对化措辞 |
| 8 | 自查 | `academic-pre-review-committee`（指定"统计+方法"维度） | 预审意见 | 高危问题清零 |
| 9 | 投稿 | `chinese-medical-paper-writer` 任务 E（投稿包） | 投稿材料 | 作者信息/基金/伦理号齐全 |

### A4 英文 SCI 论著
1–4 步同 A3（图可用 `nature-figure` 做投稿级审计）→ 5 步 `SCI-Writing-Master`（15 种论文类型标准）→ 6 步同 A3 → 7 步 `nature-polishing` + `stop-slop` → 8 步 `arf-review-paper`（按目标期刊出 8 agent referee report）→ 9 步 `paper-audit`（gate 模式）→ 10 步 `cover-letter`。
**分叉**：非母语写作吃力 → 第 5 步前先 `writing-core` 出中文骨架再译写；LaTeX 投稿 → `latex-paper-en` / `typst-paper`。

### A5 临床预测模型
`r-clinical-prediction-model`（TRIPOD/PROBAST 全流程：LASSO→Logistic/Cox→校准→DCA→NRI/IDI→C-index）→ `r-machine-learning-interpretability`（8+6 模型 + SHAP）→ `science-figures`（ROC/校准/DCA 三联图）→ 写作（中 `chinese-medical-paper-writer`／英 `SCI-Writing-Master`）→ `nature-statistics` 审统计报告 → 引文/润色/自查同 A3。
**门禁**：EPV≥10；训练/验证集划分先于建模；外部验证缺失须在局限性明写。

### A6 真实世界研究 / PSM 队列
`r-propensity-score-methods`（PSM/IPTW/分层/回归四法）→ `r-real-world-evidence`（重叠加权、时依治疗、E-value 敏感性）→ 图（Love plot/平衡诊断）用 `science-figures` → 写作同上。
**门禁**：匹配后标准化差异 <0.1 全表核验；E-value 必报。

### A7 公共数据库挖掘
`r-nhanes-analysis`（复杂抽样 svy 权重、检出限）或 `r-aging-cohort-databases`（CHARLS/HRS 家族）→ `r-medical-stats` → 图表 → 写作。
**门禁**：权重与分层变量使用正确；不得把复杂抽样当简单随机。

### A8 孟德尔随机化
`r-mendelian-randomization`（两样本/多变量/中介/药靶 + STROBE-MR）→ 图（散点/森林/留一法）`science-figures` → 写作同上。
**门禁**：工具变量三大假设逐条交代；MR-Egger 截距与 MR-PRESSO 必报。

### A9 病例报告
`clinical-reports`（CARE 清单）→ 中文成稿 `chinese-medical-paper-writer`（任务 A，病例报告类型）→ 影像/病理图用 `pdf` + `medical-illustration`（标注示意）→ 引文 → 润色。
**门禁**：知情同意与伦理声明齐备；CARE 26 条逐条落位。

### A10 综述
`literature-review-writing`（选题→检索→评估→结构→写作）或 `medical-review-writer` → 检索 `biomed-literature-pipeline` → 精读 `literature-close-read` → 机制图 `medical-illustration` / 概念图 `scholar-conceptual` → 引文 → 润色。
**门禁**：每个论点 ≥1 条近五年证据；必须有分类框架与争议点，避免文献堆砌。

### A11 国自然标书

| # | 阶段 | 技能 | 产出 |
|---|---|---|---|
| 1 | 查新与立项依据 | `aris-novelty-check` + `deep-research`（近五年证据综述） | 立项依据素材包 |
| 2 | 科学问题与假说 | `hypothesis-generation` → `idea-evaluator` | 科学问题 1 句 + 假说 3 条 |
| 3 | 研究内容与路线 | `researchwrite`（读 `05_标书硬性规则与AI痕迹.md`）+ `scientific-drawing`（技术路线图）+ `figures-diagram` | 正文 + 路线图 |
| 4 | 预审（资助方视角） | `arf-review-grant`（6 agent） | 评审意见清单 |
| 5 | 预审（学术视角） | `academic-pre-review-committee` | 学术硬伤清单 |
| 6 | 去 AI 味 | `humanizer-zh` | 定稿 |
| 7 | 交付 | `docx` | 提交版 |

**门禁**：创新点必须能用"别人没做过 + 我能做 + 有价值"三句话过关；预算/梯队人工确认，技能不代劳。

### A12 学位论文
`thesis-writing-companion`（全周期）或 `latex-thesis-zh`（LaTeX 工程）→ 各章按 `writing-chapters` 逐章确认 → 图表 `science-figures` → 格式核对 `thesis-format-zh`（解析学校模板 docx 出差异报告）→ 查重 `paper-checker` → 答辩 `latex-defense-zh`。
**门禁**：格式差异报告清零；查重率达标；盲审版去作者信息。

### A13 汇报 PPT
选文献 `literature-close-read` → 卡片 `nature-paper-card` → 出片 `论文汇报PPT制作`（组会）／`nature-paper2ppt`（论文驱动）／`ima-lit-meta-ppt`（知识库批量）→ 讲稿 `slidep-pptx-notes` 或 `aris-paper-slides` → 一致性 `sync-docs`。
**门禁**：每页一个论点；图中数字与正文一致。

### A14 修回与申诉
`peer-review`（拆解每条意见的诉求层级）→ 补分析 `local-r-clinical-stats` → 改稿 `paper-revision-sop`（含修改对照表）→ 回复 `nature-response`（英文）／`scholar-respond`（含转投规划）→ 过关 `paper-audit`（gate）。
**分叉**：不公正拒稿 → `rebuttal-guidance`；想先自我预演最狠的拒稿 → `aris-kill-argument`。

### A15 文献 → 科研思路
`literature-close-read`（批量精读 10–30 篇）→ 知识沉淀 `scholar-rag`（对 PDF 库建 RAG）或 `open-notebook` → 发散 `scientific-brainstorming` → 假说 `hypothesis-generation` → 评估 `idea-evaluator` → 查新 `aris-novelty-check` → 落成方案 `clinical-research-design-extractor` + `research-proposal`。
**门禁**：每条思路必须写清"数据可得性 + 样本量可行性 + 伦理风险"。

### A16 组学/生信
检索建库 `geo-database` / `cellxgene-census` → 分析 `scanpy`/`pydeseq2`/`scvi-tools` → 富集 `kegg-database`/`reactome-database` → 图 `science-figures`/`matplotlib` → 写作同上。

### A17 专利
`aris-prior-art-search` → `aris-patent-novelty-check` → `nature-paper-to-patent`（交底书）→ `aris-patent-review`（审查员视角）→ `aris-embodiment-description`（实施例）。

---

## §3 组合规则（技能之间怎么接）

### 3.1 八个关键交接物（谁产出、谁消费）

| 交接物 | 产出技能 | 消费技能 |
|---|---|---|
| ① 查新结论 | `aris-novelty-check` | 标书/论文引言 |
| ② 筛选协议 + 决策表 + PRISMA 计数 | `ars-sr-screener` | `ima-lit-meta-ppt`、`literature-review`、写作 |
| ③ 文献清单 Excel（含 DOI） | `biomed-literature-pipeline` | 筛选、提取、引文 |
| ④ 提取表 / 分析数据集 | `ima-lit-meta-ppt`、`scholar-annotate`、`local-r-clinical-stats` | 统计、绘图 |
| ⑤ 结果表 + 图（300 DPI） | `r-medical-stats`、`science-figures`、`scientific-drawing` | 写作、PPT、投稿 |
| ⑥ 正文草稿 | `chinese-medical-paper-writer`、`SCI-Writing-Master` | 润色、审稿、引文 |
| ⑦ 参考文献库 | `bib-search-citation`、`format-references-endnote` | 定稿、投稿包 |
| ⑧ 投稿包 | `cover-letter`、`paper-audit` | 投稿系统 |

### 3.2 可以并行
- 检索（阶段 2）∥ 背景精读（`literature-close-read`）。
- 正文写作 ∥ 图渲染：可先出图草稿，但**定稿前必须 `sync-docs` 对齐图号、数字、引用**。
- 统计 ∥ 机制图/示意图绘制。

### 3.3 必须串行
- 数据闸门 → 统计 → 图 → 表 → 正文：**顺序不可颠倒**。
- 筛选 → 提取 → 合并：提取字段依赖筛选结果。
- 引文核验 → 排版：先验真伪再排版。

### 3.4 互斥（同时用会互相抵消）
| 互斥对 | 原因 | 选法 |
|---|---|---|
| `humanizer-zh` ↔ `sepia` | 一个改词、一个改结构，叠加来回拉锯 | 先 humanizer-zh；句子仍僵再用 sepia |
| `chinese-medical-paper-writer` ↔ `writing-core` | 两套行文引擎改同一段会打架 | 投稿用前者；补写章节用后者 |
| `academic-pre-review-committee` ↔ `arf-review-paper` | 两套评分口径，同时跑出矛盾结论 | 选一为主，另一只在分歧点抽查 |
| `deep-research` ↔ `ps-deep-research` | 一个求可引用、一个求决策 | 按交付物选 |

### 3.5 禁止搭配
- 未过六道闸门就跑 `r-*` 任何统计技能。
- 未做 `reference-verification` 就 `format-references-endnote`（会把假文献排得很漂亮）。
- 用文生图（`generate-image`/`scientific-schematics`）替代**数据图**。
- 在患者原始数据上使用 `caveman-compress`（全文发往模型服务商）。

---

## §4 单环节任务的技能映射

| 环节 | 首选 | 备选 |
|---|---|---|
| 检索 | `biomed-literature-pipeline` | `reference-retrieval-skill`、`pubmed-database`、`openalex-database` |
| 深度调研 | `deep-research`（学术） | `ps-deep-research`（决策）、`ars-deep-research`（长文）、`research` 链（有提纲） |
| 精读 | `literature-close-read` | `nature-reader`、`nature-paper-card`、`qinyan-paper-analysis` |
| 中文撰写 | `chinese-medical-paper-writer` | `writing-core`、`ars-academic-paper`、`paper-writing-studio` |
| 英文撰写 | `SCI-Writing-Master` | `nature-writing`、`scientific-writing`、`intro-drafter` |
| 润色 | `humanizer-zh`（中）/ `nature-polishing`（英） | `academic-polish`、`wb-academic-polish`、`stop-slop`、`no-ai-slop` |
| 综述 | `literature-review-writing` | `medical-review-writer`、`literature-review`、`scholar-lit-review` |
| 引文 | `reference-verification` | `nature-ref-verifier`、`bib-search-citation`、`find-paper-references` |
| 统计 | `r-medical-research-master` → `local-r-clinical-stats` | `r-medical-stats`、`scholar-causal`、`statistical-analysis` |
| 绘图 | `science-figures` / `scientific-drawing` | `nature-figure`、`medical-illustration`、`xiantao-plot-api` |
| 标书 | `researchwrite` | `research-proposal`、`aris-grant-proposal` |
| 审稿 | `academic-pre-review-committee` | `arf-review-paper`、`nature-reviewer`、`paper-audit` |
| PPT | `论文汇报PPT制作` / `nature-paper2ppt` | `ima-lit-meta-ppt`、`aris-paper-slides`、`dashi-ppt` |
| 选题 | `scientific-brainstorming` → `hypothesis-generation` → `idea-evaluator` | `qinyan-topic-analysis`、`aris-idea-creator` |

---

## §5 同类技能辨析（11 组）

### 5.1 深度调研四兄弟
`deep-research`（要可引用证据）｜`ps-deep-research`（要决策建议，四阶段递归）｜`ars-deep-research`（13 agent、8 模式，含 systematic-review 模式）｜`research`/`research-deep`/`research-report`（有提纲时逐条并行深挖）。
**注意**：做系统评价时，`ars-deep-research` 的 `systematic-review` 模式与 `ars-sr-screener` 有重叠——**筛文献用 sr-screener（有决策表与 PRISMA 计数），写综述用 deep-research**。

### 5.2 中文写作四选一
`chinese-medical-paper-writer`（中华体例，5 种任务类型：撰写/润色/补引文/格式修正/投稿包，**撰写前必做前置问答**）｜`writing-core`+`writing-chapters`（轻量逐章）｜`ars-academic-paper`（12 agent、11 模式）｜`paper-writing-studio`（Nature/IEEE/Elsevier 轮廓、中英互译）。

### 5.3 去 AI 味四选一
`humanizer-zh`｜`sepia`（结构级）｜`stop-slop`/`no-ai-slop`（英文）｜`scholar-polish`（保留个人微风格）。**互斥使用**。

### 5.4 检索三选一
`biomed-literature-pipeline`（要清单要全文）｜`reference-retrieval-skill`（只要检索式）｜`pubmed-database`（API 级可复现）。可串联。

### 5.5 统计入口三选一
`r-medical-research-master`（不会选方法时）→ `local-r-clinical-stats`（要真跑）→ `r-*` 子技能（已知方法）。

### 5.6 绘图五选一
数据图 `science-figures`/`figures-python`｜审改已有图 `nature-figure`｜示意图 `medical-illustration`/`scientific-schematics`｜流程图 `scientific-drawing`/`markdown-mermaid-writing`｜模板图 `xiantao-plot-api`。

### 5.7 审稿四选一
全面 `academic-pre-review-committee`｜按期刊出正式 report `arf-review-paper`｜多角色面板 `ars-academic-paper-reviewer`｜过/不过闸门 `paper-audit`。

### 5.8 PPT 三选一
论文驱动 `nature-paper2ppt`/`论文汇报PPT制作`｜知识库驱动 `ima-lit-meta-ppt`｜视觉驱动 `dashi-ppt`/`html-ppt`/`huashu-design`。科研汇报默认前两类。

### 5.9 标书三选一
写 `researchwrite`｜审 `arf-review-grant`（资助方）/ `academic-pre-review-committee`（学术）｜海外 `research-grants`/`aris-grant-proposal`。

### 5.10 文献管理三选一
`scholar-rag`（PDF 库向量+GraphRAG）｜`open-notebook`（NotebookLM 式笔记）｜`nature-experiment-log`（时间序列实验记录）。

### 5.11 一致性核验三选一
`sync-docs`（PPT/讲稿/正文三处数字）｜`scholar-verify`（分析输出 vs 正文）｜`aris-paper-claim-audit`（零上下文核每个数字与结论）。

---

## §6 触发即用清单

| 用户说 | 我立刻执行 |
|---|---|
| "写篇 Meta 分析" | **A1 全链**（12 阶段），从 `ars-sr-screener` protocol 模式起 |
| "这个方向帮我做个系统评价" | A2（前 6 步同 A1） |
| "把这批数据写成论著" | A3 或 A4（按语种） |
| "做个预测模型" | A5 |
| "PSM 分析一下" | A6 |
| "挖一下 NHANES" | A7 |
| "做个 MR" | A8 |
| "写个病例报告" | A9 |
| "写篇综述" | A10 |
| "写国自然标书" | A11 |
| "写毕业论文/盲审版" | A12 |
| "做个组会 PPT" | A13 |
| "审稿人这么问怎么回" | A14 |
| "读读这批文献，给我几个思路" | A15 |
| "帮我润色" | `humanizer-zh`（中）/ `nature-polishing`（英） |
| "查一下这些参考文献真假" | `reference-verification` |
| "这个图怎么改" | `nature-figure` |
| "统计方法选哪个" | `statistical-analysis` → `r-medical-research-master` |
| "帮我审一下这篇稿" | `academic-pre-review-committee` |

---

## §7 陷阱与硬约束

1. **调用名 ≠ 目录名**：`academic-figures`←`academic-figures__skillhub`、`medical-illustration`←`wnmc-figure__skillhub`、`researchwrite`←`nature-proposal-writer`、`论文搜索专业版`←`paper-search-pro-m7pa__skillhub`、`science-figures`←`science-figures__skillhub`、`reference-verification`←`reference-verification__skillhub`、`scientific-drawing`←`scientific-drawing__skillhub`。唯一只能用目录名的是 `scientific-graphical-abstract-skill__skillhub`（frontmatter 无 name）。
2. **`local-r-clinical-stats` 两条铁律**：调用前清除 locale 变量；`.R` 脚本必须用 Write 工具生成。
3. **`chinese-medical-paper-writer` 前置问答不可跳过**：篇幅/重点/参考文献量与级别/目标期刊/作者信息。
4. **参考文献**：正文 `[n]` 上标；GB/T 7714-2015 要素齐全；禁"转引自网络"类占位。
5. **中文期刊层级**：优先中华医学会系列，其余不低于 CSCD/北大核心。
6. **数据安全**：患者数据不传云端；`caveman-compress` 等外发型技能须先脱敏；`scholar-safety` 可作为传输前防护层。
7. **规则文件优先**：`01_中华医学会格式规范.md`、`02_中文语言风格与好句语料库.md`、`05_标书硬性规则与AI痕迹.md` 与技能冲突时，以标准文件为准。

---

## §8 维护

- 新增技能 → `skill-library-audit` 体检 → 补入 `08` 附录 B 与本文件 §2/§4。
- 任务后若发现"链序错了"或"某技能做不到它宣称的事"，在对应原型表格下加一行 **实测修正**。
- 版本：v1.0（环节映射）→ v2.0（任务原型 + 组合规则 + 自检八问），均建立于 2026-10-28。
