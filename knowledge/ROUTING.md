# dsh-research-suite v4.3.1 · 技能与场景路由总览

> 本文件由 `scripts/build-routing.mjs` 生成。**不要默认通读**：先用 `research_playbook(task, domain, stage)` 取当前步骤的能力卡；需要核对全貌或找某类技能时，再用 `research_kb_read file=ROUTING.md` 按 offset/limit 查相关段。

## 0. 运行逻辑（先识别需求，再按步骤选卡）

1. **识别需求**：读用户原话，判断这属于哪个科研场景；国自然/NSFC/标书/本子任务自动落 `grant` 域。
2. **按步骤选卡**：`research_playbook(task=用户原话, domain=可选, stage=可选)` 默认返回当前最匹配的 1 张能力卡（`limit` 可展开候选）+ `【步骤导航】`（只带当前卡所在流程的下一步；W 是按需并行入口，不混入线性阶段）；按阶段定位推荐 `stage="流程id 阶段N 阶段名"`，重号歧义时会列候选。
3. **只执行当前卡**：按卡里的 `protocol` 与 `gates` 交付；需要原文细节时只读该卡 `kb` 里的 1～2 个源技能/资产，不预读整包、全部 SOP 或全部源技能。
4. **下一步再选卡**：完成当前步后，按导航再调 `research_playbook(task=下一步诉求, domain=..., stage=...)`；跨域交接时再换域，不提前加载后续卡。

**读取预算**：当前能力卡协议（默认已返回）→ 最多 2 个源技能节选或资产 → 必要时 `ROUTING.md` 对应小节。不要因为“先了解插件有什么”而通读 `knowledge/` 或 `skills/`。

## 1. 运行时技能总览（Skills）

本插件共注册 **12 个运行时技能**（1 个入口 + 11 个域 SOP），入口为 `research-suite`；域 SOP 是薄路由入口，完整长协议在 `knowledge/sop/<name>.md`。

| 运行时技能 | 域 | 什么时候用 | 什么时候不要用/先转别处 | 能力卡数 |
| --- | --- | --- | --- | --- |
| `research-data` | data | 用户说要下载／检索／整合一批科研数据（公共数据库取数、GEO 数据集复用、变异注释、表达矩阵整理、批量 ID 转换、通路与互作网络取数、结构与化合物检索、代谢组数据合并、外部数据集对齐变量），或者要一份能复跑的取数记录与数据字典时使用。只做统计建模、只画图、只写文献综述时不要用本技能。 | 已有数据做统计分析转 stats；图件制作转 figures | 10 |
| `research-figures` | figures | 用户要画论文配图、期刊图件、机制图、信号通路图、流程图、示意图、多面板组图、病理或影像图，或要核验 DPI、字号、字体、配色、图注、数据来源是否达标时使用。 | 统计计算先走 stats；技术路线图/标书图表走 grant.roadmap-figures | 10 |
| `research-format` | format | 用户要排参考文献表、改正文引用编号与上标、把 PMID 标记变成可刷新域代码、核查三线表与图件分辨率、准备投稿材料与 cover letter、查期刊字数与格式要求、把定稿导出成 docx 或 pdf 时使用。要检索文献、判断文献真假、做 PRISMA 与证据表请转 research-literature；要重新分析数据请转 research-stats。 | 内容逻辑问题转对应内容域；只做格式/引用/投稿包时用本域 | 11 |
| `research-grant` | grant | 用户提到国自然、NSFC、基金标书、本子、申请书、青年 A/B/C、面上、地区、重点、科学问题、技术路线图、本子把脉/体检、模拟评审、代表作、申请代码、标书修改/复检/提交前检查时。只查通用基金写作理念时先用 `ideation.grant`。 | 只做通用基金写作理念且不涉及国自然时先用 ideation.grant；纯形式字体页数检查转 format.doc-audit | 10 |
| `research-ideation` | ideation | 用户说「想不出选题」「这个想法新不新／有人做过吗」「帮我把研究问题拆开／写假说」「出技术路线／实验方案」「写标书／国自然／NIH aims」「伦理怎么过／知情同意怎么写」「要不要预注册」时。 | 已确定要做完整国自然标书时转 grant 域；纯论文结构转 writing | 8 |
| `research-literature` | literature | 用户要检索文献、定检索式、做纳入排除与 PRISMA 流程图、取全文、精读单篇、做偏倚风险与证据分级、整理证据表、搭综述骨架、补漏查全、整理文献库或核查引用真伪时使用。只排参考文献格式、标正文上标、查期刊要求、组投稿包请转 research-format；效应量合并与森林图请转 research-stats。 | 论文写作转 writing；综述写作可转 writing.review；国自然文献引用走 grant.literature-refs | 12 |
| `research-polish` | polish | 用户说「这段太像 AI」「帮我润色」「改得像人写的」「降重」「改成 XX 期刊的风格」「英文润色 / 中译英」「改完审一遍」「出个精修报告」时；稿件投稿前、查重后、AI 检测后、返修前处理时。 | 数据/统计方法改写转 stats 或 writing，不靠润色修逻辑硬伤 | 5 |
| `research-review` | review | 用户说「投之前帮我看一遍」「会不会被拒」「模拟审稿人挑刺」「帮我找漏洞」「我要写审稿意见」「这个数字对不上」「大修怎么改」「帮我写回复信」「被拒了怎么办」时。 | 国自然本子诊断走 grant.benzi-audit；幻灯汇报转 slides | 9 |
| `research-slides` | slides | 用户说「做个组会 PPT」「文献汇报」「答辩幻灯」「统一一下字号配色」「论文图放进去看不清」「写讲稿／备注」「每页讲多久」「批量出片」「网页版演示」「幻灯和讲稿数字对不上」时。 | 论文正文/投稿材料不走幻灯域；标书路线图走 grant.roadmap-figures | 8 |
| `research-stats` | stats | 用户提出统计与数据分析需求时使用，包括做基线表、选检验、拟合回归、画生存曲线、建预测模型、跑 PSM 或 IPTW、做诊断试验、合并 Meta、做孟德尔随机化、处理 NHANES 加权数据、做多重插补、算样本量、算 ICC 与 Kappa、清洗数据或审查统计报告。 | 数据获取/组学预处理先走 data；结果写作转 writing | 18 |
| `research-suite` | 总入口 | 识别到科研诉求时第一步加载；需要判断走哪套流程、当前步骤用哪张能力卡、交付什么文件、过哪些闸门时。 | 任何单点任务也先走 research_playbook，不直接读本入口后就通读全部 SOP | 117 |
| `research-writing` | writing | 需要写或改论文的任一节、按目标刊迁移体例、写摘要与图表题注、排参考文献、组投稿包时使用；纯统计建模转 research-stats，正式绘图与机制图转 research-figures，润色成篇转 research-polish，审稿回复转 research-review。 | 国自然标书全流程转 grant；纯语言润色转 polish；纯排版转 format | 16 |

## 2. 流程步骤导航（按步骤选卡）

`research_playbook` 命中某张卡后会自动附带其所在流程的下一步；也可以直接传 `stage="流程id 阶段号 阶段名"` 定位（只写重号阶段会列候选）。以下为全部内置流程：

### 2.1 国自然基金标书全流程（`nsfc-grant`）

用户要做国自然/NSFC 申请书的选题、写作、图表、文献、诊断、复检或提交前检查。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 政策门控与范围核对 | `grant.policy-gate` | 先确认年度、项目类别、模板、资金管理方式、申请代码与 AI 使用边界，再决定作者模式。 | 政策未核实或跨年度时，不进入后续写作阶段。 |
| 1 | 选题、题目与科学问题凝练 | `grant.topic-question` | 需要从多个候选主线收敛选题、起题目、凝练关键科学问题或选申请代码。 | 需要系统查新与文献清单时转 literature.search-plan / literature.federated-search。 |
| 2 | 证据台账、论证图与章节任务书 | `grant.evidence-blueprint` | 已确认主线但还没建 CL 台账、Q/C/V/O/CL/F 论证图或章节任务书时。 | 台账里的数值分析需要统计支持时转 stats.*；图表槽位需要图件时下一步进阶段4。 |
| 3 | 章节写作与修改 | `grant.section-writing` | 要写或改摘要、立项依据、研究内容、目标、科学问题、方案、创新点、可行性、研究基础、年度计划。 | 作者模式不允许辅助起草时只交诊断、任务书与条件化骨架；语言润色需求可追加 polish.audit。 |
| 4 | 技术路线图与图表 | `grant.roadmap-figures` | 要画技术路线图、研究内容关系图、概念图，或规划标书图表清单与导出检查。 | 定量数据图需要真实数据时转 figures.statplot 或 stats.*；纯 PPT 汇报图转 slides.figure-refit。 |
| 5 | 文献检索、引用与代表作 | `grant.literature-refs` | 要围绕科学问题检索核心文献、核对 DOI、生成引用、评估代表作或做撞题查漏。 | 需要系统综述/文献矩阵时转 literature.screen-prisma / literature.evidence-matrix。 |
| 6 | 本子把脉与模拟评审诊断 | `grant.benzi-audit` | 已有申请书稿，要诊断逻辑断点、证据缺口、跨章节矛盾并输出 F 编号报告。 | 只看形式字体页数时用 format.doc-audit；诊断完成后进入阶段7。 |
| 7 | 修改—复检闭环 | `grant.revision-recheck` | 申请人已按诊断报告改稿，需要逐条复检旧编号并检查是否引入新的跨章节矛盾。 | 仍有必改/材料不足时不得进入阶段8；需补数据/图时回到对应阶段。 |
| 8 | 定稿整合与提交前检查 | `grant.final-submission` | 必改项已闭环，需要核对官方模板、页数、摘要一致、附件、伦理、预算与 AI 声明。 | 最终排版/导出/提交包可追加 format.submission-package；上传提交由申请人本人完成。 |
| W | 严格工作区全流程建档（按需并行，非必经） | `grant.workspace-full` | 按需全流程入口：要初始化 proposal workspace、维护证据/任务书/图表/审阅记录并跑 working/final 校验时使用；不是阶段8之后的必经步骤。 | 单章节或单次诊断可裁剪，不必强行走完整工作区。 |

### 2.2 论文从构思到投稿（`paper-writing`）

用户要从蓝图、文献定位、统计图件到写作润色、投稿前审阅与格式交付完成一篇论文。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 论文蓝图与主张 | `writing.blueprint` | 先定核心主张、证据链、章节结构与目标期刊/读者。 | 证据是否够支撑主张，需接文献与统计步骤。 |
| 1 | 文献定位与检索 | `literature.search-plan` | 围绕论文问题定检索词、数据库与筛选标准，避免漏掉最近邻工作。 | 需要全文或引用核验时用 literature.fulltext-acquire / literature.doi-validate。 |
| 2 | 数据与统计 | `stats.baseline` | 按研究设计做基线表、组间比较、回归或生存分析并形成可复现结果。 | 复杂设计/缺失/预测模型分别切 stats.multigroup / stats.missing / stats.prediction。 |
| 3 | 图件制作 | `figures.statplot` | 把统计结果做成可复核的数据图与多面板主图。 | 机制图/流程图用 figures.mechanism / figures.flow；最后用 figures.audit 验收。 |
| 4 | 正文写作 | `writing.zh-imrad` | 按 IMRaD 或目标期刊结构写摘要、引言、方法、结果、讨论与结论。 | 需要病例报告/综述/学位论文/投稿信时切 writing.case-report / writing.review / writing.thesis / writing.submission。 |
| 5 | 语言润色与去 AI 味 | `polish.rewrite` | 结构重写、降重、语体回正或英文润色，同时锁住事实与数值。 | 改后必过 polish.audit 做越界检查。 |
| 6 | 投稿前审阅 | `review.presubmit` | 投稿前按审稿人视角检查创新、证据、逻辑、图表与格式并给修改优先级。 | 收到审稿意见后转 review.referee → review.revise → review.rebuttal。 |
| 7 | 排版与投稿包 | `format.final-delivery` | 按目标期刊排版、整理图表与附件、生成投稿检查表与最终文件。 | 引用格式用 format.ref-style；形式体检用 format.doc-audit。 |

### 2.3 系统综述 / Meta 分析（`systematic-review`）

用户要做系统综述、范围综述或 Meta 分析，从检索到筛选、提取、合并与成文。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 检索方案与纳入标准 | `literature.search-plan` | 先定 PICO、数据库、检索式、时间窗与纳排标准并注册。 | 检索方案定稿后再执行检索。 |
| 1 | 多库检索与去重 | `literature.federated-search` | 执行多数据库检索、导出记录、去重并记录每库命中数。 | 检索记录进入 PRISMA 筛选。 |
| 2 | 筛选与 PRISMA | `literature.screen-prisma` | 双人标题摘要/全文筛选、解决分歧并生成 PRISMA 流程图数字。 | 纳入文献进入证据矩阵与偏倚评估。 |
| 3 | 证据矩阵与提取 | `literature.evidence-matrix` | 提取研究特征、效应量、偏倚风险并形成可核对矩阵。 | 可合并时进入 Meta 分析。 |
| 4 | 效应量合并 | `stats.meta` | 选择固定/随机效应模型，做异质性、亚组、敏感性与发表偏倚分析。 | 不能合并时做叙述性综合，转 literature.synthesis。 |
| 5 | 综述成文 | `writing.review` | 按 PRISMA 2020 与目标期刊结构写摘要、方法、结果、讨论与局限。 | 语言润色转 polish.*；投稿格式化转 format.final-delivery。 |
| 6 | 交付与核查 | `format.final-delivery` | 检查 PRISMA 流程图、检索日期、注册号、引用与附件一致性。 | 引用核验用 literature.doi-validate。 |

### 2.4 数据统计分析（`stats-analysis`）

用户拿到临床/实验数据要做清洗、基线、组间比较、建模、诊断或统计报告。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 数据清洗与变量映射 | `stats.clean` | 先检查缺失、异常、重复、编码与变量类型，建立分析数据集。 | 清洗规则与排除标准要记录。 |
| 1 | 基线表与描述 | `stats.baseline` | 生成 Table 1，按设计选连续/分类变量描述与组间检验。 | 根据设计进入具体推断统计。 |
| 2 | 主分析检验/建模 | `stats.twogroup` | 两组比较、多组、相关性、回归、生存或预测模型按设计选择。 | 观察性因果需转 stats.psm / stats.mr；诊断试验转 stats.diagnostic。 |
| 3 | 缺失与稳健性 | `stats.missing` | 处理缺失机制、插补与敏感性分析，判断结果是否稳健。 | 主分析结果需回写报告。 |
| 4 | 统计报告验收 | `stats.reportaudit` | 核对效应量、置信区间、P 值、多重比较、模型假设与可复现报告。 | 图件制作转 figures.statplot；方法写作转 writing.zh-imrad / writing.en-sci。 |

### 2.5 科研图件制作与验收（`figures-production`）

用户要制作、重绘、拼版或验收科研图件（数据图、机制图、流程图、矢量图）。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 图件选型与制作 | `figures.statplot` | 数据统计图、机制图、流程图、示意图或矢量图按用途选对类型。 | 单图完成后进入拼版与风格统一。 |
| 1 | 多面板组图 | `figures.panel` | 将多张子图排成符合期刊规格的 Figure，统一标号、字号与留白。 | 组图后统一风格。 |
| 2 | 统一视觉风格 | `figures.style` | 统一色板、字体、线宽、图例与导出规格，匹配目标期刊或品牌。 | 最后做图件验收。 |
| 3 | 图件验收与审计 | `figures.audit` | 检查图号、术语、数据一致性、分辨率、可读性与可复现源文件。 | 正文写作里引用图件时保持编号同步。 |

### 2.6 审稿意见回复与返修（`review-rebuttal`）

用户收到审稿意见，需要拆解意见、修改稿件、写回复信并复检。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 拆解审稿意见 | `review.referee` | 区分必须修改、可解释边界与不合理要求，给逐条应对策略。 | 修改涉及统计/图件时转对应域。 |
| 1 | 修改稿件 | `review.revise` | 按意见做最小必要修改，保留修改痕迹与对应证据。 | 语言润色用 polish.rewrite，改后做 review.selfcheck。 |
| 2 | 撰写回复信 | `review.rebuttal` | 逐条回应审稿人，写明改了什么、在哪、为何不改或不能做。 | 回复中的承诺必须与修改稿一致。 |
| 3 | 返修后自检 | `review.selfcheck` | 核对回复信、修改稿、补充材料与审稿意见逐条闭环。 | 交付前用 format.final-delivery 排版并生成投稿包。 |

### 2.7 学术汇报幻灯片（`slides-talk`）

用户要做组会、文献汇报、开题/答辩或会议报告幻灯片。

| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |
| --- | --- | --- | --- | --- |
| 0 | 汇报叙事与页面结构 | `slides.deck-system` | 按听众与时长确定主线、每页只承担一个信息点与叙事顺序。 | 内容确定后进入生成与图件重排。 |
| 1 | 自动搭建初稿 | `slides.auto-build` | 将提纲/讲稿生成可编辑幻灯片初稿与统一版式。 | 图件不适合投影时用 slides.figure-refit。 |
| 2 | 重排图件与讲稿 | `slides.figure-refit` | 把论文图重排为可读的幻灯片版本，并补演讲者备注。 | 最后核对页数、术语、图表与讲稿一致。 |
| 3 | 一致性与演练检查 | `slides.consistency` | 检查页面顺序、图号、术语、引用、时间分配与备份页。 | 需要网页幻灯片转 slides.web-deck；答辩问答准备转 slides.conference-defense。 |

## 3. 能力域与能力卡场景总览（117 张）

### 3.1 科研数据获取、注释与取数留痕（`data`，10 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `data.gene-idmap` 基因主记录检索与跨库标识符对齐 | 把一串基因符号或一份基因清单变成可查询、可进入下游富集的注释表：正式符号、别名、Gene ID、染色体定位、RefSeq、GO 注释来自 NCBI Gene，蛋白层记录与 ID mapping 由 UniProt 补齐，基因组坐标与转录本由 Ensembl 补齐，物种内映射可借 R 侧 bitr 一次完成。交付一张带来源与取数日期的 ID 对照表加未命中与歧义清单。 | 基因符号校验、批量基因注释、SYMBOL 转 ENTREZID、基因别名对不上、基因 ID 对照表、基因清单去重、Gene ID 反查符号 | gene-database(主用)、uniprot-database(补强)、ensembl-database(补强)、r-pharmacology-singlecell-mr(兜底) | — |
| `data.variant-annot` 变异注释与临床意义判读 | 把一份变异清单（rsID、chr-pos-ref-alt 或 HGVS）注释成可解释的表：临床分级与审核星级来自 ClinVar，群体频率与约束指标来自 gnomAD，药物基因组学证据与 CPIC 指南来自 ClinPGx，调控区变异对转录因子结合的影响可借 JASPAR 矩阵扫描。交付分级表、冲突清单与不可判读（VUS）清单，任何一条都不写成「致病」或「良性」之外的三态结论。 | 变异注释、临床意义判读、VUS 怎么处理、gnomAD 频率、药物基因组、CPIC 指南、变异分级冲突 | clinvar-database(主用)、gnomad-database(补强)、clinpgx-database(补强)、jaspar-database(兜底) | — |
| `data.gwas-eqtl` GWAS 汇总统计取数与工具变量准备 | 从 GWAS Catalog 拿到研究编号、表型与关联结果，从汇总统计接口或 FTP 拿全量效应值，再在本地用 PLINK 与参考面板做 LD 独立化，产出一份可交给孟德尔随机化或共定位分析的工具变量表。关键约定是凭据不入脚本、表型与编号可追溯、效应等位基因方向逐行核对。 | GWAS 汇总统计、工具变量筛选、LD clump、eQTL 取数、孟德尔随机化数据、GCST 编号、等位基因方向 | gwas-database(主用)、r-pharmacology-singlecell-mr(补强)、gnomad-database(兜底) | — |
| `data.omics-download` 组学数据集检索、下载与样本表整理 | 从 GEO 与 ENA 把一份公共组学数据集完整拿到本地：先用检索语法定位 Series，再取 Series 矩阵或补充文件，需要原始测序数据时转 ENA 取直链，最后把样本元数据（characteristics 与 source 字段）拆成规整的样本表，并与表达矩阵的列一一对齐。交付数据目录、样本表、元数据快照与下载清单。 | 下载 GSE、GEO 数据整理、样本表怎么做、补充文件下载、原始测序数据下载、数据集可复现、表达矩阵对齐 | geo-database(主用)、ena-database(补强) | — |
| `data.expression-reuse` 公共表达与靶点证据复用 | 不新做实验，用公共资源回答「这个基因在什么组织表达、在肿瘤里怎么变、敲掉会不会影响细胞存活、有没有遗传学证据支持它作为靶点」：组织表达取自 GTEx，肿瘤表达与临床生存取自 cBioPortal 的打包数据，细胞系依赖性与选择性取自 DepMap，靶点与疾病的证据分层取自 Open Targets。交付一张带版本与数据来源的证据表，并写明每条证据能支持到哪一层结论。 | GTEx 组织表达、TCGA 表达与生存、DepMap 依赖性、靶点可成药性、公共数据复用、不补实验找证据、细胞系筛选 | gtex-database(主用)、cbioportal-database(补强)、depmap(补强)、opentargets-database(补强) | — |
| `data.pathway-ppi` 通路集合与蛋白互作网络取数 | 为富集分析与网络图准备「集合」与「边」：通路集合取自 KEGG 与 Reactome，蛋白互作边取自 STRING，标识符统一到 ENTREZID 或 UniProt 后再交出。本卡只管取集合、定阈值、写版本，不跑富集检验本身（交给 stats 域），也不画网络图（交给 figures 域）。交付通路集合表、互作边表与一份阈值与版本说明。 | KEGG 通路集合、Reactome 通路、STRING 互作网络、富集分析输入、PPI 网络数据、通路层级关系、互作阈值怎么定 | string-database(主用)、reactome-database(补强)、kegg-database(补强) | — |
| `data.protein-structure` 蛋白结构获取与结构域注释 | 按序列或 UniProt accession 拿到能用的结构数据：有实验结构时从 PDB 检索并下载，只有序列时用 AlphaFold 的预测模型与置信度文件，功能位点与家族归属由 InterPro 条目补齐。交付结构文件、结构域表与一份置信度判读说明，预测与实验证据严格分栏。 | 下载 PDB 结构、AlphaFold 预测结构、结构域注释、pLDDT 怎么读、蛋白家族归属、结构文件格式、结合位点位置 | pdb-database(主用)、alphafold-database(补强)、interpro-database(补强) | — |
| `data.chem-target` 小分子、靶点与结合亲和力取数 | 从化合物到靶点走通一条可核对的路：分子标识与理化性质取自 PubChem，生物活性与药物信息取自 ChEMBL，按靶点取实测亲和力走 BindingDB，需要可对接的三维结构或可购样品走 ZINC。交付化合物主表、活性表与跨库标识对照，亲和类型与单位逐列标注，不把 Ki 与 IC50 混在一列做比较。 | 化合物信息查询、靶点活性数据、Ki 与 IC50 区别、可购化合物筛选、对接库准备、药物重定位、SMILES 转换 | pubchem-database(主用)、chembl-database(补强)、bindingdb-database(补强)、zinc-database(兜底) | — |
| `data.metab-omics` 代谢物注释与代谢组研究数据复用 | 把代谢组结果里的峰或命名落到化学身份上：理化性质、谱图与通路归属取自 HMDB，研究级数据与跨研究命名标准化走 Metabolomics Workbench 的 RefMet。交付代谢物注释表、研究元数据快照与命名对齐表，浓度单位与样本类型逐列标注，商用许可单独说明。 | 代谢物鉴定、HMDB 注释、代谢组公共数据、RefMet 标准化、谱图比对、代谢物名称统一、代谢组研究复用 | hmdb-database(主用)、metabolomics-workbench-database(补强) | — |
| `data.provenance` 取数留痕、版本固定与隐私合规闸门 | 贯穿全部数据来源的一条硬规矩：任何进入分析的数据集都要留下「从哪来、什么时候取、哪个版本、用什么参数、谁在本地处理过」。本卡给出留痕的最小字段集、快照与缓存策略、版本固定手段，以及涉及个体级数据时不许上传的闸门。没有留痕的数据一律不进入下游分析。 | 数据可复现、取数记录怎么写、数据库版本、数据合规、能不能上传、审稿人要原始数据、数据集快照 | geo-database(主用)、gwas-database(补强)、string-database(补强)、clinvar-database(兜底) | — |

### 3.2 科研绘图与图件（`figures`，10 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `figures.render` 出版级单图渲染 | 把清洗后的数据渲染成一张能直接排进稿子的图：先按目标栏宽与最终尺寸锁画布和字号，再定色板与坐标轴，最后同时导出矢量与 ≥300 dpi 位图，并留下可复跑脚本与数据来源。 | 画一张图、按期刊要求出图、这张图分辨率不够、图里的字太小、出个柱状图、画图、作图 | matplotlib(主用)、seaborn(补强)、figures-python(补强)、plotly(兜底) | — |
| `figures.statplot` 统计图族 | 生存曲线、森林图、ROC、列线图、热图、火山图这类有固定统计含义的图，先确认图型与统计方法匹配，再核数字自洽，最后一键出图并过重叠与字号门禁。 | 画生存曲线、森林图怎么做、ROC 曲线、火山图、热图要不要聚类 | academic-figures(主用)、science-figures(补强)、seaborn(补强) | 论文从构思到投稿 步骤3 → `writing.zh-imrad` 正文写作；科研图件制作与验收 步骤0 → `figures.panel` 多面板组图 |
| `figures.panel` 多面板拼版 | 把多张子图拼成一张主图：先确认整图只回答一个 Result 级问题，再对齐坐标与间距、统一图例与 A／B／C 标注，最后做 PDF 几何碰撞审计，对齐差超过 1.5 pt 就返工。 | 多张图拼成一张、加 ABC 标注、面板对齐、子图间距太大、拼版总图 | scientific-visualization(主用)、nature-figure(补强)、academic-figures(补强)、matplotlib(兜底) | 科研图件制作与验收 步骤1 → `figures.style` 统一视觉风格 |
| `figures.mechanism` 机制图（四要素硬门） | 机制图不是流程图：一张图里必须同时出现分子级联、受累器官、实验动物与操作参数、胞内胞外信号分层四类信息，缺任一类即退回重画；证据分级用实线已报道、虚线本课题推断，图内不标文献编号。 | 画机制图、信号通路图、机制示意图、通路图怎么画、把结果画成机制图 | medical-illustration(主用)、scientific-thinking-biology(补强)、figure-designer(补强)、ai-figure-studio(弃用)、scientific-schematics(弃用) | — |
| `figures.schematic` 细胞与分子元件示意 | 机制图一次画不成时先做构件层：用矢量组件库拼出细胞、亚细胞器、受体、通路元件与组织切片，导出可再编辑的 SVG，供整图复用与跨图统一风格。 | 画个细胞结构图、亚细胞器示意图、组织切片示意、通路元件图、矢量组件重画 | medical-illustration(主用)、drawio-reconstruction(补强)、figure-designer(兜底)、document-illustrator(弃用) | — |
| `figures.flow` 流程与方法示意 | 实验流程、PRISMA 筛选、技术路线、算法框架这类有严格先后与计数的图，先用文本定拓扑再出图；PRISMA 各阶段计数必须与检索记录自洽，对不上就不出图。 | 画实验流程图、PRISMA 流程图、技术路线图、方法框架图、流程图怎么画 | markdown-mermaid-writing(主用)、academic-figures(补强)、fireworks-tech-graph(补强)、scientific-drawing(兜底) | — |
| `figures.vector` 可编辑矢量与参考图重建 | 交付要能被别人打开改字改框：用 .drawio 或语义化 SVG 出图，节点与文字都是对象不是像素；重建他人插图先建可见元素清单，再逐块复刻并交出 audit。 | 要可编辑的图、导出 drawio、照这张图重画、SVG 能改字吗、矢量源文件 | drawio-reconstruction(主用)、fireworks-tech-graph(补强)、medical-illustration(兜底)、Illustrator(弃用) | — |
| `figures.imaging` 医学影像与病理切片处理 | 影像、病理、显微镜照片进图前必做三件事：解码与去标识化、按需裁剪加比例尺、染色归一化后出图；患者数据全程留在本机，不走任何外部上传接口。 | 处理 DICOM、影像图去标识、病理切片切图、加比例尺、显微镜照片调色 | pydicom(主用)、histolab(补强)、imaging-data-commons(兜底) | — |
| `figures.style` 配色与期刊风格 | 全组图统一视觉：先定一套色盲友好且灰度可辨的色板与字体回退链，再按目标期刊锁栏宽、字号与线宽，最后产出一份可复用的样式文件，让所有图同一副长相。 | 配色方案、色盲友好配色、期刊风格模板、统一字体、图太花 | figures-python(主用)、scientific-visualization(补强)、science-figures(补强)、scientific-drawing(兜底) | 科研图件制作与验收 步骤2 → `figures.audit` 图件验收与审计 |
| `figures.audit` 图表终检与交付 | 交图前跑一遍机械核对：文件格式与实测 dpi、PDF 内最小字号、字体与缺字、配色可辨性、图注四要素、图上数字与源数据对账，逐项给读数并按严重度排修复顺序。 | 图件终检、投稿前检查图、图注要写什么、图分辨率够吗、交付前自查 | nature-figure(主用)、scientific-visualization(补强)、academic-figures(补强)、figure-designer(兜底) | 科研图件制作与验收 步骤3 → 流程终点 |

### 3.3 投稿格式、参考文献排版与交付（`format`，11 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `format.ref-style` 参考文献表按样式成型 | 把一批已验证存在的题录排成目标样式的参考文献表：GB/T 7714-2015 全要素或期刊自定义样式，作者截断规则、文献类型标识、DOI 位置逐项对齐；缺字段显式标出而不猜，交付可直接粘贴的表与待核清单。 | 参考文献格式怎么排、帮我改成 GB/T 7714、参考文献自动排版、期刊要求 Vancouver 格式、这批文献按国标排、参考文献缺卷期怎么办、参考文献作者超过三个怎么列 | paper-reference-formatter(主用)、qinyan-citation(补强)、citation-manager(补强)、nature-ref-verifier(补强)、reference-verification(补强)、academi… | — |
| `format.intext-cite` 正文引用与编号体系 | 把正文里的引用标记理成一套自洽体系：顺序编码制用上标方括号、著者出版年制用括号作者年份，多篇合并与范围写法统一，中文语境一律上标且参考文献表编号不上标，最后按出现顺序重编号并把正文与表对齐。 | 正文引用怎么标、上标怎么弄、引用编号顺序乱了、多篇文献一起引怎么写、著者出版年怎么标、引文编号和文末对不上、参考文献表要不要上标 | scholar-citation(主用)、chinese-medical-paper-writer(补强)、find-paper-references(补强)、nature-citation(兜底) | — |
| `format.ref-bridge` 文献管理软件桥接 | 把稿件里的引用标记桥接到文献管理软件：有 Zotero 就注入原生域代码、有 EndNote 就写未格式化占位符，都没有就交可直接粘贴的格式文本；不假定用户装了任何软件，也不假装域代码能在没装软件的机器上刷新。 | 怎么把引用导进 Zotero、EndNote 怎么批量插引用、Word 里引用刷新不了、标了 PMID 怎么变成参考文献、文献库和稿件怎么对上、有没有不用装软件的办法 | format-references-zotero(主用)、format-references-endnote(补强)、pyzotero(补强)、bib-search-citation(兜底) | — |
| `format.cite-bind` 题录抓取与书目绑定 | 从标识符或检索结果把题录抓准并绑到正文论点：按标识符取权威元数据，把每条引用落到具体主张上，同一主张不堆砌无关文献，最后给可核查的引用对照表。 | 这些引用对应哪句话、帮我把文献和正文对上、题录元数据不全、怎么从 PMID 取完整信息、参考文献和正文不匹配、引用的文献支撑不了这句话 | citation-management(主用)、pubmed-database(补强)、aris-citation-crosscheck(补强)、aris-overleaf-sync(兜底) | — |
| `format.figtable` 图表与题注规范核查 | 按目标刊约核查图表：三线表、表题在上图题在下、缩写与单位在题注或表脚定义、图件分辨率与格式达标、图表在正文首次提及后出现、编号连续且正文都提到了，逐项给通过或修改。 | 表格要改成三线表、图的题注怎么写、图表格式不符合要求、图片分辨率不够、表里的缩写要不要解释、图表编号乱了、图注要写哪些要素 | venue-templates(主用)、chinese-medical-paper-writer(补强)、scientific-visualization(补强)、xlsx(兜底) | — |
| `format.typeset` 正文排版与成稿 | 把内容排成合刊约的正文：先按刊约定版心、字号、行距与标题层级，用语义分节控制分页与页码，走 HTML 到 docx 的稳定转换链，转换失败要报错而不是交出空文档或缺页的稿子。 | 帮我排一下格式、正文格式要调成期刊要求、怎么加页码和页眉、排版后分页乱了、转成 Word 排版就散了、字号字体行距怎么设、帮我做成投稿用的 docx | nature-paper2word(主用)、docx(补强)、latex-output(补强)、thesis-format-zh(补强)、typst-paper(兜底) | — |
| `format.pdf-pipeline` PDF 摄取与页面核对 | 把 PDF 当输入而不是成品：按用途选读取模式（正文、结构、表格、页面图像），扫不出文字就明确说需要 OCR 而不是当空白页，页眉页脚与页码起点先校准再引用，核对表格数值要回原页看。 | 把这个 PDF 的内容提取出来、PDF 里的表格怎么导出来、扫描件读不出来、PDF 页码怎么对、帮我看这份 PDF 的版面、PDF 转成文字或表格 | pdf(主用)、pdfkit-py(补强)、liteparse(补强)、pdf-to-markdown(兜底) | — |
| `format.doc-audit` 参考文档比对与投稿前体检 | 拿目标模板或参考稿当尺子量自己的稿：抽取参考文档的版式特征逐项比对，查拼写与交叉引用与无支撑主张，查图表复用与统计异常这类硬问题，最后出一张按严重度排序的待修表，只诊断不代改。 | 和模板比一下差在哪、投稿前帮我检查一遍、格式和参考稿不一致、帮我做个终稿体检、有没有明显的形式错误、图表数据看起来不对 | liteparse(主用)、review-paper-checks(补强)、paper-ct-scan(补强)、geng-academic-fraud-detector(补强)、markitdown(兜底)、reference-verification(兜底) | — |
| `format.submission-package` 投稿包组装 | 按目标刊的要求把投稿材料凑齐：正文、图表分文件、补充材料、伦理与利益冲突声明、作者贡献、数据可得性、封面信，逐项打通过或缺失，盲审版与含作者信息版分开出，缺什么明说而不是留空占位。 | 投稿要准备哪些材料、帮我组投稿包、投稿清单怎么列、补充材料放什么、利益冲突声明怎么写、要不要准备 cover letter、盲审版怎么出 | scholar-journal(主用)、cover-letter(补强)、chinese-medical-paper-writer(补强)、paper-ct-scan(兜底) | — |
| `format.journal-fit` 期刊要求解析与选刊 | 把目标刊的硬要求解析成可执行的参数表（字数、摘要结构、参考文献上限、图表数量、格式细节），并给出三到五家候选刊的匹配理由与拒稿后的下一站；只给候选与理由，不给影响因子、审稿周期与录用率数字。 | 投哪家期刊合适、这家刊的字数要求是什么、帮我选期刊、参考文献有上限吗、被拒了转投哪里、摘要要多长、这几家刊怎么比较 | scholar-journal(主用)、venue-templates(补强)、cover-letter(补强)、论文搜索专业版(兜底) | — |
| `format.final-delivery` 终稿交付形态 | 按刊方与协作需要交最终文件：以 docx 为主以便编辑与盲审，需要固定版式时另出 pdf，LaTeX 稿按引擎编译到页数达标，文件名与目录按投稿系统要求组织，交付前回读确认内容完整。 | 终稿要交什么格式、要 docx 还是 pdf、LaTeX 编译报错、文件名怎么起、帮我出最终版、编译出来页数超了 | docx(主用)、latex-output(补强)、aris-paper-compile(补强)、nature-paper2word(兜底)、iso-standards-readiness(补强) | 论文从构思到投稿 步骤7 → 流程终点；系统综述 / Meta 分析 步骤6 → 流程终点 |

### 3.4 国自然基金标书全流程（`grant`，10 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `grant.policy-gate` 政策门控与申报范围核对 | 首次进入某年度/项目类别（或跨年度、换类别、换模板）时先做政策门控：核对年度、项目类别、表单/模板、资金管理方式、研究属性、申请代码与 AI 使用边界，判定作者模式并输出《范围与政策核对卡》，避免在错误年度或错误权限下产出；已核对确认后可直接进入当前阶段卡。 | 国自然政策、NSFC 2026 政策、申报资格、限项规定、申请书结构改革、AI 使用规范、申请代码怎么选、青年C 面上 地区、经费包干制、NSFC policy | nsfc-policy(主用)、nsfc-grant-workflow(主用)、writing-funding-proposals(补强) | 国自然基金标书全流程 步骤0 → `grant.topic-question` 选题、题目与科学问题凝练 |
| `grant.topic-question` 选题、题目与科学问题凝练 | 把宽泛方向收敛为可评审的贡献主线：给出 2～3 个候选组合做数据可行性/新颖性比较，用带日期文献核查区分最近邻工作，把任务问题改写成知识缺口问题，并落到题目、科学问题与申请代码建议。 | 国自然选题、NSFC 选题、标书题目怎么起、科学问题怎么凝练、关键科学问题、申请代码选择、国自然 创新点 方向、青年C 立项、碰题 撞题 核查、NSFC topic | nsfc-grant-workflow(主用)、nsfc-benzi-audit(补强)、writing-funding-proposals(补强) | 国自然基金标书全流程 步骤1 → `grant.evidence-blueprint` 证据台账、论证图与章节任务书 |
| `grant.evidence-blueprint` 证据台账、论证图与章节任务书 | 在写正文前先把论证做实：建立 CL 主张台账与 Q/C/V/O/CL/F 论证图，给每章写清修辞任务、证据来源、段落依赖与最强反驳，并用承诺校准区分交付主线、探索与边界确认。 | 标书论证图、证据台账、章节任务书、section brief、承诺校准、QCVOCLF、国自然 论证 逻辑链、标书 证据 映射、研究内容 对应 目标、proposal argument map | writing-funding-proposals(主用)、nsfc-grant-workflow(补强)、nsfc-benzi-audit(补强) | 国自然基金标书全流程 步骤2 → `grant.section-writing` 章节写作与修改 |
| `grant.section-writing` NSFC 各章节写作与修改 | 按《范围与政策核对卡》和章节任务书推进题目、摘要、立项依据、研究内容、研究目标、关键科学问题、研究方案、创新点、可行性、研究基础、年度计划等章节；在 EVIDENCE_AND_AUDIT_ONLY 下只做诊断、任务书与条件化改写骨架，不产出可直接粘贴提交的成稿正文。 | 国自然 摘要 怎么写、NSFC 立项依据、标书 研究内容 怎么写、国自然 研究目标、标书 研究方案、国自然 创新点、可行性分析 标书、研究基础 标书、年度计划 预期成果、NSFC section writing | nsfc-write(主用)、writing-funding-proposals(补强)、nsfc-grant-workflow(补强)、nsfc-benzi-audit(兜底) | 国自然基金标书全流程 步骤3 → `grant.roadmap-figures` 技术路线图与图表 |
| `grant.roadmap-figures` 国自然技术路线图与图表 | 把正文的“问题/对象 → 研究阶段或内容 → 验证 → 预期认识”画成可编辑、可验证的技术路线图、研究内容关系图或概念图，并规划数据图与图表清单；交付 Draw.io 源文件、校验记录和导出件。 | 国自然 技术路线图、NSFC 技术路线图、标书 路线图 怎么画、研究内容关系图、申请书 概念图、Draw.io 路线图、标书 插图 排版、技术路线图 可编辑、NSFC roadmap、标书 图表清单 | nsfc-figure(主用)、nsfc-grant-workflow(补强)、writing-funding-proposals(补强) | 国自然基金标书全流程 步骤4 → `grant.literature-refs` 文献检索、引用与代表作 |
| `grant.literature-refs` 国自然文献检索、引用与代表作 | 围绕标书科学问题检索并筛选约 30 条核心文献，核对 DOI/书目信息，生成统一格式引用，评估代表作对研究基础的支撑，并做带日期的撞题/关键文献查漏。 | 国自然 参考文献、NSFC 文献检索、标书 文献 怎么引、代表作 怎么选、标书 引用格式、国自然 撞题 核查、OpenAlex 标书、参考文献 近五年、NSFC references、标书 关键文献 | nsfc-literature(主用)、nsfc-grant-workflow(补强)、nsfc-benzi-audit(补强) | 国自然基金标书全流程 步骤5 → `grant.benzi-audit` 本子把脉与模拟评审诊断 |
| `grant.benzi-audit` 本子把脉与模拟评审诊断 | 对已写好的国自然申请书做申请人向诊断：固定来源与范围，抽取问题—内容—目标—验证映射，按信号→反查→分级给出 F 编号问题（必改/待核实/建议改/可润色），融合 R1_FATAL/R2_SCIENCE/R3_READABILITY 三遍审阅并输出可执行的修改报告。 | 本子把脉、本子体检、国自然 本子 诊断、标书 诊断、申请书 审阅 修改建议、模拟评审 国自然、标书 逻辑 问题、本子 复审、NSFC grant review、申请书 把脉 | nsfc-benzi-audit(主用)、nsfc-grant-workflow(补强)、nsfc-policy(补强) | 国自然基金标书全流程 步骤6 → `grant.revision-recheck` 修改—复检闭环 |
| `grant.revision-recheck` 修改—复检闭环 | 把诊断报告转成可执行修改任务，并在申请人改稿后逐条复检：保留旧编号、记录已解决/部分落实/仍存在/改动无效/不再适用/材料不足，检查跨章节一致性，未清必改项前不宣称可提交。 | 标书 修改 复检、本子 改完 再看、国自然 修改任务、复审 本子、标书 问题 落实、旧报告 复核、修改 后 再检查、NSFC revision recheck、本子 二轮 诊断、标书 返工 清单 | nsfc-benzi-audit(主用)、nsfc-grant-workflow(补强)、writing-funding-proposals(补强) | 国自然基金标书全流程 步骤7 → `grant.final-submission` 定稿整合与提交前检查 |
| `grant.final-submission` 定稿整合与提交前检查 | 在作者政策允许与申请人确认的前提下做最后核查：官方模板与提纲标题、正文页数与摘要一致、图表与文献格式、伦理/合作/预算/AI 标识、严格工作区记录完整性与人工最终确认；只交检查表和剩余未核实项，不承诺资助或替代官方审查。 | 国自然 提交前 检查、标书 定稿 检查、NSFC 形式审查、申请书 终检、标书 附件 清单、国自然 预算 包干制、AI 使用 声明 标书、申请 提交 前 核对、NSFC final checklist、标书 终稿 | writing-funding-proposals(主用)、nsfc-grant-workflow(补强)、nsfc-policy(补强)、nsfc-benzi-audit(补强) | 国自然基金标书全流程 步骤8 → 流程终点（另有按需模式：`grant.workspace-full` 严格工作区全流程建档） |
| `grant.workspace-full` 严格工作区全流程建档 | 需要可校验、可交接的整套标书项目时：初始化 proposal workspace，按模板维护证据台账、论证图、章节任务书、图表/文献/审阅/预算记录，运行 working/final 校验并保留完整版本与限制声明。 | 标书 工作区、国自然 项目 建档、proposal workspace、完整 标书 工作流、严格 流程 标书、初始化 标书 项目、NSFC workspace、证据台账 模板、从零 国自然 标书、标书 全流程 建档 | nsfc-grant-workflow(主用)、writing-funding-proposals(主用)、nsfc-benzi-audit(补强)、nsfc-policy(补强) | 国自然基金标书全流程 按需 W → 流程终点 |

### 3.5 选题、查新、假说、研究设计、标书与伦理：把「想做什么」推到「能不能立项」（`ideation`，8 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `ideation.topic` 选题发现与创新点提炼 | 从一个方向或一堆材料出发，先发散出 10～20 个候选，再用前置写死的五道 kill criterion 收敛到 1～5 个能说清「谁的问题、为何至今没解、为何现在能做」的选题，交付三句 pitch、最强反对意见与淘汰留痕。本卡只标注「新颖性待验」，不在选题阶段裁决新旧。 | 想不出选题、选题没新意、帮我找研究方向、头脑风暴、这个方向还有坑吗、idea 太安全、怎么提炼创新点、开题报告选题 | airs-brainstorming-research-ideas(主用)、aris-idea-creator(补强)、scholar-brainstorm(补强)、scientific-brainstorming(补强)、aris-idea-discove… | — |
| `ideation.novelty` 查新与差异化定位 | 把「我觉得新」变成「可点名对比的新」：抽一条可核 claim，到可核库用可复跑检索式找最近工作，逐条给出差异轴，最后只给 PROCEED／CAUTION／ABANDON 三档裁决与一句可核查的定位句。点不出具体已发表论文时不许判 ABANDON。 | 这个想法有人做过吗、查新、novelty check、创新点够不够、和已有工作比新在哪、开题查重、专利有没有被占 | aris-novelty-check(主用)、aris-prior-art-search(补强)、openalex-database(补强) | — |
| `ideation.question` 研究问题与竞争假说构建 | 把选题变成可检验的问题与竞争假说：先分清现象、机制与预测三层，再由 FINER 与 PICO 判定问题是否立得住，产出至少三条互斥假说、每条配一条判决性预测与证伪条件，交付一份能一次实验杀死一批假说的问题卡。 | 怎么提研究问题、研究问题太大、PICO 怎么拆、假说怎么写、帮我写 hypothesis、机制假设、假说之间怎么互斥 | hypothesis-generation(主用)、scholar-idea(补强)、scholar-lit-review-hypothesis(补强) | — |
| `ideation.design` 研究设计与技术路线 | 把选题拆成「claim 到证据到执行顺序」：冻结主 claim 与反 claim，按研究类型选定设计范式，写变量字典与因果图，主结果表先行再排 run order 与里程碑，交付可直接开工的技术路线。样本量只写「待 stats 计算」，不在本卡填数字。 | 研究设计怎么写、技术路线、实验方案、这个设计能不能支撑结论、对照组怎么设、怎么排实验顺序、临床研究设计、基础实验怎么设计 | aris-experiment-plan(主用)、scholar-design(补强)、clinical-research-design-extractor(补强)、basic-research-design-extractor(兜底)、experiment… | — |
| `ideation.feasibility` 立项前的可行性与致命缺陷审计 | 在投入三个月之前先问「会不会被一条致命缺陷一枪打死」：跑八类致命缺陷审计、按生命周期匹配能力、五维打分只认证据、再用一段 200 词的拒稿 memo 做对抗压测，最后给 GO／GO WITH FIXES／NO-GO 三档裁决。NO-GO 是本域唯一可否决的结论。 | 这个题能不能做、值不值得做、立项前评估、有什么致命问题、idea 评估、风险太大怎么办、要不要换题 | idea-evaluator(主用)、tech-paper-template(补强)、aris-kill-argument(补强) | — |
| `ideation.grant` 标书撰写与评审视角自检 | 按目标资助方的评审表反推写法：把科学问题、假说、可测的总目标与具体目标、一一对应的方法串成链条，再补预期结果、可核查创新点、可行性、风险备选、工作基础与经费进度，最后用六席预审从评审人角度打一遍。标书论证的是未来工作，不是已完成结果。 | 写标书、基金申请、国自然申请书、NSFC 面上、青年基金、NIH specific aims、NSF proposal、立项依据怎么写、创新点怎么写 | aris-grant-proposal(主用)、research-grants(补强)、review-grant(补强)、researchwrite(补强)、research-proposal(兜底)、venue-templates(兜底) | — |
| `ideation.ethics` 伦理审查、知情同意与预注册 | 在收第一个样本之前把合规做实：判伦理审查类型（涉及人／动物／豁免）、写知情同意与脱敏方案、定预注册或注册报告策略、备齐稿件用声明段。交付可直接提交伦理委员会的材料包，批号与注册号一律占位，绝不编造。 | 伦理审查怎么申请、知情同意书、IRB、动物实验伦理、3R 原则、需要预注册吗、OSF 预注册、数据脱敏怎么做 | scholar-ethics(主用)、scholar-open(补强)、scholar-safety(补强)、scholar-data(兜底) | — |
| `ideation.patent-draft` 专利撰写与审查视角自检 | 专利保护的是法律范围，不是学术贡献，所以整条链以权利要求为纲：先检索现有技术，再按专利标准（而非论文新颖性）评估可专利性，把发明拆成问题—方案—效果三层，写成独立权项加从属权项，让说明书每一段都为权项提供支撑，最后过一遍审查员视角、再编译成目标法域的申请文件。检索日志、权项引用基础、附图编号三处最容易出硬伤。 | 写专利、专利申请、权利要求书、专利交底书、专利查新、可专利性评估、实用新型、CNIPA 申请、PCT 或 USPTO 或 EPO 申请、专利审查意见 | aris-patent-pipeline(主用)、aris-invention-structuring(补强)、aris-claims-drafting(补强)、aris-specification-writing(补强)、aris-patent-revie… | — |

### 3.6 文献检索与精读（`literature`，12 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `literature.search-plan` 检索式构建与概念拆解 | 把一句中文诉求拆成概念组，落成带主题词、自由词、截词与字段限定的可执行检索式，并按 PubMed、Web of Science、中文库的语法差异分别改写。查全与查准分开交代。 | 帮我写个检索式、这个题目该用哪些关键词、PubMed 怎么检索才不遗漏、MeSH 主题词和自由词怎么配、我要在 Web of Science 上检索、检索式怎么写才查得全、检索、文献检索、查文献 | reference-retrieval-skill(主用)、pubmed-database(补强)、openalex-database(补强)、paper-lookup(补强)、论文搜索专业版(兜底) | 论文从构思到投稿 步骤1 → `stats.baseline` 数据与统计；系统综述 / Meta 分析 步骤0 → `literature.federated-search` 多库检索与去重 |
| `literature.federated-search` 多源检索执行与检索日志 | 按既定检索式在多个库真跑一遍：开跑前先把检索式与配置哈希写进日志，跑完记命中数与页数，导出全记录后按去重键合并，源失败单独报告而不记为零，最后给出可复现的检索记录表。 | 帮我在几个数据库里都检索一遍、检索记录怎么写才可复现、我要导出 PubMed 和 WoS 的结果、这个库连不上怎么办、命中数比预期少很多、把检索结果合并去重给我 | paper-lookup(主用)、openalex-database(补强)、qinyan-paper-search(补强)、论文搜索专业版(补强)、biomed-literature-pipeline(兜底) | 系统综述 / Meta 分析 步骤1 → `literature.screen-prisma` 筛选与 PRISMA |
| `literature.doi-validate` DOI 可解析性与四态分流 | 在花时间下载全文之前先做最便宜的一步：把每条文献的 DOI 拿去解析，分出有效、无效、空、出错四态，无效的要保留并报告而不是删掉，出错的重试而不是判死，最后给可审计的核验报告。 | 这些 DOI 是不是真的、帮我核一下这批文献的 DOI、有的文献点进去打不开、CrossRef 查不到是不是就是假的、导出结果里有的条目没有 DOI、先验 DOI 再下载全文 | reference-verification(主用)、nature-ref-verifier(补强)、paper-lookup(补强)、openalex-database(兜底) | — |
| `literature.fulltext-acquire` 全文获取与授权边界 | 把「有这条文献」变成「手上有这份全文」：先走开放获取，所有下载文件校验文件头，拿不到的按阶段分流成浏览器可读、需授权会话、交用户决定三档，全程不碰凭据、不绕付费墙，并留下访问日志。 | 帮我下载这些文献的全文、没有权限怎么拿到 PDF、用学校账号下几篇、开放获取的链接下载打不开、下载下来的 PDF 是坏的、全文下不到怎么办 | nature-downloader(主用)、paper-lookup(补强)、liteparse(兜底) | — |
| `literature.screen-prisma` 双人筛选与 PRISMA 数字 | 先用协议把纳入排除标准定死，再按标题摘要与全文两轮筛，双人独立判定、分歧仲裁，排除码唯一且按协议顺序取第一个失败项，最后让 PRISMA 各环节数字能加总自洽，待定项未清零前不报最终纳入数。 | 怎么筛文献、两个人口径不一致怎么办、PRISMA 流程图数字对不上、排除理由怎么归类、标题摘要筛完还要全文筛吗、纳入排除标准怎么写、筛文献 | ars-sr-screener(主用)、ars-deep-research(补强)、biomed-literature-pipeline(补强)、literature-review(兜底) | 系统综述 / Meta 分析 步骤2 → `literature.evidence-matrix` 证据矩阵与提取 |
| `literature.close-read` 精读与结构化笔记 | 把一份全文读成可回溯的结构化笔记：先确认材料够不够（只有摘要就不能给方法级判断），再按方法、结果、讨论顺序抄准数据与设置，每条结论都指回原文位置，文中没写的一律标未说明而不是猜。 | 帮我精读这篇论文、这篇的方法部分讲了什么、给我一份阅读笔记、这篇的数据和样本量是多少、它到底做了什么实验、读一下这篇 PDF | literature-close-read(主用)、liteparse(补强)、pdf-to-markdown(补强)、aris-alphaxiv(兜底)、deeppapernote(补强)、paper-glossary(补强) | — |
| `literature.critique` 批判性评价与偏倚风险 | 按研究设计选对偏倚工具（随机试验、非随机干预、观察性、系统综述各有各的量表），逐项判定并给出依据，弱点要具体到某个设计或分析选择会怎样扭曲结果，只有摘要时不给方法级评价，更不把弱点直接升级成改进建议。 | 帮我评一下这篇文章的质量、偏倚风险怎么评、该用哪个偏倚工具、这篇文章有什么硬伤、这个结论能信吗、帮我做个批判性评价 | ars-deep-research(主用)、ars-sr-screener(补强)、scientific-critical-thinking(补强)、review-paper-checks(兜底) | — |
| `literature.evidence-matrix` 证据矩阵与数据提取 | 把纳入研究摊成一张能横向比的表：每行一项研究，列固定为人群、干预、对照、结局、结果数值、设计、质量等级，缺数据写未报告而不是空着或填零，行数与纳入数对齐，为综述与 Meta 直接供料。 | 帮我做证据表、文献怎么横向对比、综述里的表格怎么设计、每篇的效应量怎么摘、纳入的研究怎么汇总、给我一张证据矩阵 | ars-deep-research(主用)、minimax-xlsx(补强)、ars-sr-screener(补强)、xlsx(兜底) | 系统综述 / Meta 分析 步骤3 → `stats.meta` 效应量合并 |
| `literature.synthesis` 主题归纳与综述骨架 | 把一堆笔记合成有论点的骨架：按三到五个主题归并观点而不是逐篇罗列，写清哪些是共识、哪些有争议、证据强弱差在哪，再把空白点落成可检验的研究问题与假说，输出可直接展开写的各级标题与要点。 | 综述怎么写、这些文献怎么归纳、帮我列个综述提纲、文献之间的分歧在哪、研究空白怎么找、帮我把文献串起来、写综述 | scholar-lit-review(主用)、scholar-lit-review-hypothesis(补强)、deep-research(补强)、ars-deep-research(兜底) | — |
| `literature.citation-chase` 引文追踪与查全补漏 | 用已找到的关键文献当钩子，往前追参考文献、往后追被引，再用相关文献与预印本监测补边角，每轮记下新增数量与是否进表，直到新增趋零，最后说明这次补漏覆盖了哪些方向、没覆盖什么。 | 还漏了什么文献、引文追溯怎么追、这篇被谁引用了、怎么找相关文献、帮我追一下参考文献、预印本要不要看 | openalex-database(主用)、aris-semantic-scholar(补强)、scholar-monitor(补强)、biorxiv-database(兜底) | — |
| `literature.library` 文献库管理与去重 | 把散落的题录收进一个库：按 DOI 优先题名兜底去重，补齐作者、刊名、年卷期页与标识符，标注标签与阅读状态，本地库与云端库二选一或单向对齐，所有批量改动先备份再执行。 | 帮我管一下文献库、这些题录怎么合并去重、Zotero 里怎么批量改、把文献存进知识库、文献太多找不到、参考文献去重怎么做 | pyzotero(主用)、open-notebook(补强)、aris-research-wiki(补强)、paperzilla(兜底)、organize-wiki(补强)、research-memory(补强) | — |
| `literature.fact-check` 引用真伪核验 | 交付前逐条核参考文献是否真实：先看 DOI 能不能解析，再比题名、作者顺序、刊名、年卷期页，给出已核实、建议核对、需修改、无法核实四档，查不到的一律不算通过，灰区宁可拦住也不放行。 | 这些参考文献是真的吗、帮我核一下引用、有没有编造的文献、引用的作者和年份对不上、投稿前核一遍参考文献、这条文献查不到 | nature-ref-verifier(主用)、reference-verification(补强)、aris-citation-crosscheck(补强)、academic-reference-enhancer(兜底) | — |

### 3.7 润色与语体（`polish`，5 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `polish.deai` 中文去 AI 味与痕迹清除 | 接一篇读起来像模型写的中文稿，交回同一件事但更像人写的版本：删空话套话、破对称排比、改句长节奏、补具体信息，事实与主张强度零改动，字数默认守在 ±5% 内，并附逐处改动说明。 | 去AI味、去AI痕迹、降AIGC、这段太像AI写的、模板化表达、空话套话、写得像人写的、去 AI 味 | paper-deweight(主用)、humanizer-zh(补强)、no-ai-slop(补强)、stop-slop(兜底)、academic-humanizer(补强) | — |
| `polish.en` 英文润色与中译英 | 接中文稿或英文初稿，交投稿级英文：修语法与搭配、统一术语、把主张强度校准到证据能撑住的位置，并逐条标出任何可能改变科学含义的改动，交作者确认。 | 英文润色、中译英、翻译成英文、语病、表达不地道、投稿级英文、native 表达 | paper-polish(主用)、nature-polishing(补强)、wb-academic-polish(补强)、humanizer(兜底)、academic-humanizer(补强) | — |
| `polish.voice` 语体指纹与期刊文风迁移 | 接一篇内容已经定稿但读起来不像这个刊物、或者不像作者本人的稿子，交回语体对齐后的版本：先量出目标文风的六维指纹，再逐维改写，并给出改前改后的数值对照。 | 模仿这篇范文、文风迁移、改成这个刊物的风格、语体不像、读起来不像作者、对标文献风格 | scholar-polish(主用)、nature-polishing(补强)、academic-polish(补强)、sepia(弃用)、dhdna-profiler(补强) | — |
| `polish.rewrite` 降重改写与结构重排 | 接一段重复率高或结构松散的稿子，交回同义但不同形的版本：先拆结构再换句式，术语与数值锁死，输出逐段改动块让作者能一条条核对，最后附字数与重复单元统计。 | 降重、重复率太高、改写这段、改写文献综述、结构重排、换个说法 | paper-deweight(主用)、paper-polisher(补强)、qinyan-paper-polish(补强)、academic-polish(兜底) | 论文从构思到投稿 步骤5 → `review.presubmit` 投稿前审阅 |
| `polish.audit` 改后审校与精修交付 | 接一份已经改过一遍的稿子，交回一份能提交的版本与一份审校报告：逐项核对改动是否越界、体例是否一致、格式是否合规，并明确说出哪些问题本插件查不了、必须作者自己确认。 | 审校一遍、改完检查、精修报告、改稿有没有改坏、交付前检查、格式核对 | paper-revision-sop(主用)、paper-polisher(补强)、scholar-polish(补强)、paper-checker(弃用) | — |

### 3.8 自审、模拟审稿、证据核验、修回与回复信：把「投出去」推到「改到中」（`review`，9 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `review.presubmit` 投稿前自审：主编预筛与五维自查 | 在点「提交」之前用主编的眼光过一遍：先做范围契合、贡献可信、致命缺陷三筛，再走宏观逻辑、写作细节、语言、排版格式、图件质量五维，最后用 CRITICAL／MAJOR／MINOR 分级出一张必改清单。目标是拦下会被 desk reject 的硬伤，不是把稿子改成另一篇。 | 投稿前自审、投稿前检查、会不会被秒拒、desk reject 风险、预投稿审查、自己先审一遍、格式合规自查、主编会怎么看 | pre-submission-reviewer(主用)、review-paper-light(补强)、nature-reviewer(补强)、paper-audit(补强)、academic-pre-review-committee(补强) | 论文从构思到投稿 步骤6 → `format.final-delivery` 排版与投稿包 |
| `review.referee` 审稿人视角深度质疑 | 扮演多席审稿人把稿子往死里挑：先按领域与范式生成评审人配置卡，再把审稿三问逐段落成证据——这个结论的数据支持得住吗、和已有工作相比新在哪、目标期刊读者能否读懂并复现。最后用对抗席写出两百字最强拒稿备忘录，并裁定哪些质疑真的能杀死这篇稿。 | 模拟审稿、审稿人视角、帮我找漏洞、挑刺、帮我把把关、审稿三问、预演审稿意见、对抗式评审、kill argument | ars-academic-paper-reviewer(主用)、review-paper(补强)、aris-kill-argument(补强)、scientific-critical-thinking(补强)、review-pap(兜底) | 审稿意见回复与返修 步骤0 → `review.revise` 修改稿件 |
| `review.report` 受邀审稿：正式意见撰写 | 轮到自己当审稿人时用：先给一句话判断与推荐等级，再按主要与次要两级编号写可执行的修改要求，最后补保密评语给编辑。主要问题每条必须回答「问题是什么、为何重要、希望作者怎么做、是否发表必需」，推荐等级必须与所列问题一致。 | 写审稿意见、受邀审稿、审稿报告怎么写、给编辑部回意见、评审意见模板、推荐等级怎么给、保密评语 | peer-review(主用)、nature-reviewer(补强)、scientific-critical-thinking(补强)、ars-academic-paper-reviewer(兜底) | — |
| `review.audit` 证据与数字核验：主张对原始结果 | 把稿子里每个数字、每处比较、每条范围主张拆成清单，逐条回到原始结果文件核验，判通过、存疑或失败；再做统计报告审查、图像与完整性取证、代码与数据可复现检查。零上下文是硬要求：只看论文与原始数据，不看作者的叙述性总结，避免被叙事带偏。 | 核对数据、验证论文数字、主张审查、数字对不上、原始结果核对、完整性取证、图像重复检测、复现检查 | aris-paper-claim-audit(主用)、aris-integrity-forensics(补强)、nature-paper-card(补强)、paper-audit(补强)、scientist-two(补强) | — |
| `review.revise` 修回策略：大修与小修的应对路径 | 拿到决定信先定性质：接收、小修、大修、拒稿重投、拒稿五类，决定类型必须从编辑信原文提取，不得按意见条数或语气反推。然后逐条分诊、处理审稿人之间的冲突要求、排改稿优先级、控范围与字数，最后做标红稿、干净稿与回复信三者的一致性复核。 | 修回策略、大修怎么改、小修怎么回、返修计划、审稿意见太多、先改哪条、改稿范围控制、返修时间不够 | scholar-respond(主用)、nature-response(补强)、aris-rebuttal(补强)、ars-academic-paper-reviewer(兜底) | 审稿意见回复与返修 步骤1 → `review.rebuttal` 撰写回复信 |
| `review.rebuttal` 逐条回复信撰写 | 把审稿意见逐条变成可核对的回复：每条写「意见原文、我们的理解、修改内容、修改位置」，无法照办时给理由与替代方案。写之前先过三道硬门：覆盖率（每条都有回应）、来源（每个事实有依据）、承诺（每个承诺有状态），再过语气与字数两关。 | 写回复信、逐条回复、回复信怎么写、回复审稿人、返修信、承诺怎么说、回复信字数超了、rebuttal | aris-rebuttal(主用)、scholar-respond(补强)、rebuttal-guidance(补强)、nature-response(兜底)、scientist-two(补强) | 审稿意见回复与返修 步骤2 → `review.selfcheck` 返修后自检 |
| `review.appeal` 申诉与被拒后的转投策略 | 被拒之后先判性质：编辑直接拒、外审后拒、附修改邀请的拒、返修超期被拒四类，路径完全不同。申诉只在有程序性或事实性错误时用，绝大多数情况应该转投。转投的关键是改框不改分析：同一套数据换个贡献叙述与期刊定位，而不是重做研究。 | 申诉怎么写、被拒了怎么办、转投策略、改投哪家、拒稿申诉、编辑直接拒、拒稿重投、转投信 | scholar-respond(主用)、nature-response(补强)、aris-rebuttal(补强) | — |
| `review.selfcheck` 审稿质量自查：自己的意见能不能执行 | 写完审稿意见或自审报告后回头查自己：每条意见作者能不能照着做、有没有把个人偏好当领域标准、要求是否超出研究范围、推荐等级与意见是否自洽、有没有泄露身份或审稿人隐私。自查不通过就先改自己的意见，再交出去。 | 审稿意见自查、意见是否可执行、审稿越界了吗、推荐与意见一致吗、审稿质量检查、双盲泄露、意见太主观 | peer-review(主用)、paper-audit(补强)、nature-reviewer(补强)、review-paper-light(兜底) | 审稿意见回复与返修 步骤3 → 流程终点 |
| `review.convergence` 多轮审稿收敛：评分与阻断项双阈值 | 用独立评审（换模型或换新会话）按同一 rubric 打分，循环「评审→只修阻断项→复评」，直到总分≥6、verdict 为 ready/almost 且阻断项清零。轮次有上限，避免无限改稿与分数虚高；报告交 research_paper action=review 判分。 | 审稿收敛、改到能投、审稿评分、独立评审、阻断项清零、反复修改没进展、模拟审稿 | aris-auto-review-loop(主用)、aris-research-review(补强)、review-paper-light(补强) | — |

### 3.9 科研幻灯与汇报（`slides`，8 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `slides.journal-club` 组会与文献汇报幻灯（中文讲给别人听） | 接一篇论文的 PDF 或读后笔记，交一份 17～20 页、按「主文献引入→背景知识→前沿扩展」讲给同门听的中文 .pptx，以及一张术语与数字对账表。 | 组会汇报、文献汇报PPT、讲一篇论文、journal club、读书报告幻灯、开题报告PPT | 论文汇报PPT制作(主用)、nature-paper2ppt(补强)、aris-paper-talk(补强) | — |
| `slides.conference-defense` 会议报告与学位答辩（逻辑链＋结论前置） | 接已成型的研究材料与 talk 类型时长，交一份页数受时长约束、每页标题即结论、附逐页时间轴讲稿的会议 oral／spotlight／学位答辩 .pptx。 | 学术会议报告、oral 汇报、学位答辩PPT、预答辩、课题组 seminar、conference talk | aris-paper-slides(主用)、latex-defense-zh(补强)、arf-explorable-pptx(补强)、scientific-slides(兜底) | — |
| `slides.deck-system` 母版、版式与视觉统一 | 接一份内容已定但各页排版不一的幻灯，交一份字号、色板、栅格、页脚四层统一的 .pptx，附一页版式说明写清每类页型用哪个版式。 | 统一PPT风格、套母版、字号不统一、配色太乱、版式对齐、实验室模板 | pptx(主用)、elegant-ppt-builder(补强)、论文汇报PPT制作(补强)、ppt-design-skill(兜底)、huashu-design(补强) | 学术汇报幻灯片 步骤0 → `slides.auto-build` 自动搭建初稿 |
| `slides.figure-refit` 论文图与表改成幻灯图 | 接论文 PDF 里的原始图与表，交一组按幻灯版心重出、图内字号 ≥18pt、一页只讲一句结论的图页与表页，附 DPI 与图号清单。 | 论文图放进去看不清、图字号太小、重新出图、表格怎么放、图太多拆页、多面板图拆开 | scientific-slides(主用)、paper-slide-deck(补强)、pptx(补强)、nature-image2ppt(兜底) | 学术汇报幻灯片 步骤2 → `slides.consistency` 一致性与演练检查 |
| `slides.speaker-notes` 演讲备注与讲稿（口播节奏） | 接已定稿的 .pptx 与总时长，交一份备注栏写满台词、按 200～210 字/分钟配速、每页有时长与过渡句的 .pptx，加一份逐页时间轴讲稿。 | 写讲稿、备注栏、每页讲多久、口播节奏、演讲者视图、讲稿字数 | slidep-pptx-notes(主用)、aris-paper-slides(补强)、arf-explorable-pptx(补强)、html-ppt(补强)、pptx(兜底) | — |
| `slides.auto-build` 脚本化批量出片（真交 .pptx） | 接结构化内容（JSON、数据表或 md 设计单），交一份脚本可复跑、页数受控、字号与备注可机械核对的可编辑 .pptx，加复跑说明。 | 批量出片、自动生成PPT、脚本做PPT、每月更新幻灯、可复现出片、JSON 转 PPT | pptx-generator(主用)、aris-slides-polish(补强)、elegant-ppt-builder(补强)、ppt-design-skill(补强)、ppt-master(兜底) | 学术汇报幻灯片 步骤1 → `slides.figure-refit` 重排图件与讲稿 |
| `slides.web-deck` 网页型演示与图像页 deck（先问清格式） | 接需要网页放映或视觉定制的诉求，先确认交付格式，再交 HTML 演示（附 PNG 或可编辑 pptx），并在交付说明里写清哪些内容不可逐元素编辑。 | 网页版PPT、HTML 演示、浏览器放映、图像风格幻灯、翻页网页、视觉定制 deck | html-ppt(主用)、dashi-ppt(补强)、paper-slide-deck(补强)、frontend-slides(补强) | — |
| `slides.consistency` 幻灯、讲稿与摘要三方对账 | 接同一研究的幻灯、讲稿与摘要（或投稿稿），交一份五类要素对账表、改后的 .pptx 与讲稿，以及标出 STALE 的差异清单。 | 幻灯和讲稿对不上、数字不一致、版本号不同步、术语前后不一、摘要和PPT矛盾、改稿后对账 | pptx(主用)、nature-paper2ppt(补强)、aris-paper-slides(补强)、论文汇报PPT制作(兜底) | 学术汇报幻灯片 步骤3 → 流程终点 |

### 3.10 科研统计（`stats`，18 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `stats.baseline` 描述统计与基线表 | 把清洗后的分析数据集变成期刊可用的 Table 1：先过闸门判分布，再选描述方式与组间检验，交付三线表、缺失列、SMD 与分布图，并把每一步判断依据留痕，供方法段直接引用。 | 帮我做基线表、Table 1 怎么做、基线资料表加 P 值、描述性统计与组间比较、基线特征表要 SMD | r-medical-stats(主用)、scholar-eda(补强)、r-aging-cohort-databases(补强)、exploratory-data-analysis(兜底) | 论文从构思到投稿 步骤2 → `figures.statplot` 图件制作；数据统计分析 步骤1 → `stats.twogroup` 主分析检验/建模 |
| `stats.twogroup` 两组比较 | 接两组或配对数据，先查前提再选检验，交付统计量、自由度、效应量与 95%CI、精确 P 与配套图，并把假设检查结果写进结果段，避免只报一个 P 值。 | 两组差异怎么检验、t 检验还是秩和检验、配对数据怎么比较、两组比较要效应量、P 值怎么报才完整 | r-medical-stats(主用)、statistical-analysis(补强)、nature-statistics(补强) | 数据统计分析 步骤2 → `stats.missing` 缺失与稳健性 |
| `stats.multigroup` 多组与重复测量 | 接三组以上或纵向重复测量数据，先判断相关结构再选 ANOVA、混合模型或 GEE，交付组间与交互效应、事后比较与校正、ICC 与趋势图，并说明为何不用简单的多组 t 检验。 | 三组以上怎么比较、重复测量方差分析、混合模型还是 GEE、组间交互效应怎么做、事后比较怎么校正 | r-medical-stats(主用)、r-trajectory-models(补强)、statistical-analysis(补强)、statsmodels(兜底) | — |
| `stats.trajectory` 纵向轨迹分组 | 把多时点测量归成若干条轨迹：整形宽表、按阶次统一比较组数、以四项指标选模型、按均值高低重编号，交付轨迹图、分组归属表与后续多项 logistic 分析，并写明外推的不确定性。 | 轨迹分析怎么做、GBTM 和 LCGM 区别、潜类别增长模型选几组、纵向数据分组轨迹、轨迹分组后做回归 | r-trajectory-models(主用)、r-medical-stats(补强)、scholar-eda(补强) | — |
| `stats.regression` 线性与 logistic 回归 | 接单因素到多因素递进建模：先筛变量再查共线性与线性假定，交付未调整、部分调整、完全调整三套模型、OR 或 β 与 95%CI、VIF 诊断与剂量反应曲线，并写清调整了哪些混杂、为什么保留该变量。 | 多因素回归怎么做、Logistic 回归 OR 怎么报、变量怎么筛进模型、共线性怎么查、剂量反应关系怎么画、回归 | r-medical-stats(主用)、r-aging-cohort-databases(补强)、r-nhanes-analysis(补强)、statsmodels(兜底) | — |
| `stats.survival` 生存分析 | 接带随访时间与结局状态的数据：先核时间单位与删失规则，再出 KM 与 log-rank、Cox 的 HR 与 95%CI、PH 假定检验与竞争风险，最后给风险表与分层森林图，避免把 1 减 KM 当累积发生率。 | 生存分析怎么做、KM 曲线和 log-rank、Cox 回归 HR 怎么报、比例风险假定怎么验、竞争风险怎么处理、生存分析 | r-medical-stats(主用)、r-clinical-prediction-model(补强)、r-aging-cohort-databases(补强)、scikit-survival(兜底) | — |
| `stats.prediction` 预测模型开发 | 从变量到可用的预测工具：先按结局分层拆分数据再建模，交付列线图、ROC 与校准曲线、DCA、内部验证的乐观度校正与 TRIPOD 清单，缺外部验证时必须在局限性中写明，而不是用训练集 AUC 自证。 | 预测模型怎么做、列线图怎么画、ROC 和校准曲线一起报、DCA 决策曲线、模型内部验证怎么做 | r-clinical-prediction-model(主用)、r-medical-stats(补强)、r-machine-learning-interpretability(补强)、scikit-survival(弃用) | — |
| `stats.interpret` 模型可解释性 | 回答模型为什么这样判：在验证集上算 SHAP 与变量重要性、画蜂群与依赖图、与 Logistic 的 OR 排序互校，交付可解释性报告并说明哪些解释是模型内生的、哪些只是相关，避免把重要性当因果。 | SHAP 怎么解释模型、变量重要性怎么算、黑箱模型怎么让医生信、特征贡献图怎么做、模型可解释性报告怎么写 | r-machine-learning-interpretability(主用)、shap(补强)、r-medical-stats(补强)、scikit-learn(弃用) | — |
| `stats.psm` 倾向评分与真实世界证据 | 接观察性比较数据：先定因果问题与估计量，再建 PS 做匹配或加权，交付 \|SMD\|<0.1 的全表平衡核验、Love plot、ESS 与加权效应、E-value 与多方案敏感性，避免匹配后还用 P 值判平衡。 | 倾向评分匹配怎么做、PSM 后怎么查平衡、IPTW 权重怎么算、真实世界研究怎么控混杂、E-value 怎么报 | r-real-world-evidence(主用)、r-propensity-score-methods(补强)、r-medical-stats(补强) | — |
| `stats.diagnostic` 诊断试验与一致性 | 接金标准对照数据：先做 2×2 再报敏感度、特异度、似然比与预测值，用 ROC 选切点并给 AUC 的 95%CI，比较两个诊断指标时用 DeLong 与 NRI、IDI，交付三线表与 ROC 图，不把阳性预测值脱离患病率单独吹。 | 诊断试验怎么分析、ROC 曲线和 AUC、敏感度特异度怎么报、诊断切点怎么定、两个指标哪个诊断价值高 | r-medical-stats(主用)、r-clinical-prediction-model(补强)、statistical-analysis(补强)、scikit-learn(弃用) | — |
| `stats.meta` Meta 分析 | 把多项研究的效应量合并成一张森林图：先定效应量类型与随机效应模型，用 DerSimonian-Laird 或 HKSJ 校正算合并值与 I²，再查异质性来源与发表偏倚，交付森林图、漏斗图与敏感性分析，并在方法段如实写明无专职 Meta 包、公式为自实现。 | Meta 分析怎么做、森林图怎么画、异质性 I² 怎么解释、发表偏倚怎么查、多个研究怎么合并 | ima-lit-meta-ppt(主用)、r-medical-stats(补强)、statistical-analysis(补强) | 系统综述 / Meta 分析 步骤4 → `writing.review` 综述成文 |
| `stats.mr` 孟德尔随机化 | 用遗传工具变量推因果：先按 p<5e-8 与 LD 独立筛工具，协调等位基因方向后跑 IVW、Egger、加权中位数与众数，逐条交代三大假设并报 Egger 截距、MR-PRESSO 与 Steiger，交付散点、森林与留一法三图。 | 孟德尔随机化怎么做、两样本 MR 流程、工具变量怎么选、多效性怎么检验、MR 结果怎么写 | r-mendelian-randomization(主用)、r-medical-research-master(补强)、r-medical-stats(补强) | — |
| `stats.survey` 复杂抽样与加权 | 接 NHANES 等复杂抽样数据：先对齐权重来源与周期数，建设计对象后所有描述与回归都走 svy 系列，交付加权比例、加权回归与设计效应说明，避免裸用 mean 与 lm 得到偏窄 CI。 | NHANES 数据怎么分析、复杂抽样权重怎么用、加权回归怎么做、多周期数据怎么合并、抽样设计对象怎么建 | r-nhanes-analysis(主用)、r-aging-cohort-databases(补强)、r-real-world-evidence(补强)、statsmodels(弃用) | — |
| `stats.missing` 缺失值与多重插补 | 先诊断缺失机制与比例，再决定完整病例、多重插补还是敏感性分析：用 m 至少 20 的 MICE 按变量类型设方法，逐插补集建模后 Rubin 合并，交付缺失模式图、插补诊断与完整病例对比，并写明插补假设。 | 缺失值怎么处理、多重插补怎么做、MCAR 和 MAR 怎么判断、缺失太多还能分析吗、插补后结果怎么合并 | r-aging-cohort-databases(主用)、scholar-eda(补强)、r-clinical-prediction-model(补强)、r-medical-stats(补强) | 数据统计分析 步骤3 → `stats.reportaudit` 统计报告验收 |
| `stats.power` 样本量与效能计算 | 在研究开始前算出需要多少例、能检出多大效应：按设计类型选公式与参数，交付样本量计算表、参数来源与敏感性曲线，并对已发表研究做回顾性效能评估，避免把事后效能当作结论辩护。 | 样本量怎么算、需要多少例、效能分析怎么做、研究做完了能不能补算样本量、最小可检出效应 | r-medical-stats(主用)、statistical-analysis(补强)、r-clinical-prediction-model(补强) | — |
| `stats.corr` 相关与一致性 | 回答两变量是否同向变化、两个测量是否可互换：按分布选 Pearson 或 Spearman 并给 CI，用 ICC 与 Bland-Altman 评估一致性并说明系统偏移与界限，交付散点、Bland-Altman 图与一致性结论，不把相关系数当一致性证据。 | 相关分析怎么做、Pearson 还是 Spearman、ICC 怎么算、Bland-Altman 图怎么画、两个测量方法能不能互换 | r-medical-stats(主用)、statistical-analysis(补强)、r-medical-research-master(补强) | — |
| `stats.clean` 数据清洗与衍生变量 | 把原始导出变成可分析数据集：统一编码与单位、修千分位与日期、生成衍生变量并留清洗日志，交付清洗后数据、变量字典与可复跑脚本，涉及患者隐私时先本地扫描再决定是否外传。 | 数据怎么清洗、变量怎么派生、日期格式乱了怎么办、缺失码怎么处理、清洗脚本要可复现 | r-medical-stats(主用)、local-r-clinical-stats(补强)、scholar-safety(补强)、exploratory-data-analysis(补强)、scholar-code-review(兜底) | 数据统计分析 步骤0 → `stats.baseline` 基线表与描述 |
| `stats.reportaudit` 统计报告审查 | 以审稿人视角核一段统计表述是否站得住：先问测量了什么、分析单位是什么、推断有多强，再按 P0、P1、P2 分级列问题并给可直接粘贴的修改句，缺信息处标作者补充，绝不替作者编数字。 | 帮我审统计部分、这段统计描述有问题吗、审稿人说 P 值有问题、表格图注统计规范吗、统计报告怎么自查 | nature-statistics(主用)、r-medical-stats(补强)、r-medical-research-master(补强) | 数据统计分析 步骤4 → 流程终点 |

### 3.11 论文写作与成稿（`writing`，16 张）

| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |
| --- | --- | --- | --- | --- |
| `writing.zh-imrad` 中文医学论著 IMRaD 分节起草 | 接一份中文医学研究材料（设计、stats 域结果、图表），按中华医学会系列期刊论著体例交 IMRaD 分节稿：各节只做自己的事，结论不越界，字数配额先定。 | 写论著、中文医学论文、引言怎么写、方法怎么写、结果怎么写、讨论怎么写、把研究写成论文、投中华医学会 | chinese-medical-paper-writer(主用)、writing-chapters(补强)、paper-writer(补强)、writing-medical(补强) | 论文从构思到投稿 步骤4 → `polish.rewrite` 语言润色与去 AI 味 |
| `writing.zh-voice` 中文学术语体与 AI 腔清洗 | 把已成型的中文稿改成中文学术语体：第三人称、实体主语、全角标点、去 AI 套话与绝对化措辞，字数变动控制在 ±5% 以内。 | 语体改成学术腔、去 AI 味、像 AI 写的、润色中文、太口语了、改得像人写的、投稿前语言过一遍 | writing-core(主用)、chinese-medical-paper-writer(补强)、prompts-collection(补强)、paper-revision-sop(补强) | — |
| `writing.en-sci` 英文 SCI 论文起草与语言校准 | 按英文期刊规范起草或改造正文：时态分层、hedging 强度随证据定级、结构式摘要、报告规范对齐，语言按母语审稿人可读性校准。 | 写 SCI、英文论文、投稿英文刊、英文摘要怎么写、讨论段怎么写、中译英、润色英文稿、时态怎么用 | scientific-writing(主用)、SCI-Writing-Master(补强)、paper-writer(补强)、nature-writing(兜底)、nature-rockmech(补强) | — |
| `writing.journal-profile` 选刊与目标期刊文风迁移 | 给定稿件与候选期刊，输出可解释的选刊排序，并把稿件按目标刊结构调整为一致文风；规则必须有出处，不伪造期刊规定。 | 投哪家期刊、选刊、期刊匹配、按期刊格式改、换刊重投、符合投稿要求、期刊字数超了 | style-journal-rewrite(主用)、scholar-journal(补强)、paper-writing-studio(补强)、nature-writing(兜底)、nature-rockmech(补强) | — |
| `writing.review` 综述与系统综述/Meta 写作 | 区分叙述性综述与系统综述、Meta 的报告要求，按主题综合而非逐篇罗列，正文给可追溯的检索与筛选记录。 | 写综述、文献综述怎么写、系统综述、Meta 分析写作、综述结构、综述引用太多、PRISMA 怎么写 | literature-review(主用)、medical-review-writer(补强)、chinese-medical-paper-writer(补强)、SCI-Writing-Master(兜底) | 系统综述 / Meta 分析 步骤5 → `format.final-delivery` 交付与核查 |
| `writing.case-report` 病例报告与短篇（CARE） | 按 CARE 清单写病例报告：时间线、诊断推理、干预与随访齐全，去标识与知情同意前置，篇幅按刊压缩。 | 写病例报告、case report、罕见病例投稿、CARE 清单、临床病例怎么写、病案报道格式 | clinical-reports(主用)、writing-medical(补强)、chinese-medical-paper-writer(补强)、SCI-Writing-Master(兜底) | — |
| `writing.thesis` 学位论文与开题报告 | 面向硕博学位论文与开题：锁章节架构与字数配额，逐章起草并保持摘要-创新点-结论三方对齐，处理模板与盲审隐匿。 | 写学位论文、毕业论文、开题报告、论文查重、盲审版、章节怎么排、创新点怎么写、答辩稿 | latex-thesis-zh(主用)、thesis-writing-companion(补强)、writing-chapters(补强)、brainstorming-research(兜底) | — |
| `writing.abstract` 标题、摘要与关键词 | 按目标刊模板写标题与结构式摘要：四要素齐全、结果段带统计量、字数卡在上限内，关键词对齐 MeSH 或刊方词表。 | 写摘要、摘要怎么写、关键词怎么选、标题怎么起、英文摘要、摘要超字数、structured abstract | SCI-Writing-Master(主用)、chinese-medical-paper-writer(补强)、scientific-writing(补强)、prompts-collection(兜底) | — |
| `writing.figure-table` 图表题注与正文呼应 | 定图表选型（表给精确值、图给趋势）、写自明题注与脚注，保证正文首提、编号、数据三方一致，三线表与 ≥300 DPI。 | 图表怎么做、表题怎么写、图注怎么写、图表和正文对不上、三线表、图分辨率、图表太多 | scientific-writing(主用)、chinese-medical-paper-writer(补强)、prompts-collection(补强)、paper-writing-studio(兜底) | — |
| `writing.discussion` 讨论、局限与结论 | 把结果转成有边界的解释：主要发现-与既往对比-机制-局限-结论五段，结论只答引言问题，局限写实际项而非套话。 | 讨论怎么写、局限性怎么写、结论怎么写、讨论写不长、讨论像综述、过度解读、审稿说结论过强 | chinese-medical-paper-writer(主用)、scientific-writing(补强)、SCI-Writing-Master(补强)、nature-writing(兜底) | — |
| `writing.evidence` 引言与相关工作的证据链 | 写引言前先建证据台账与段落蓝图：每条主张有来源与证据等级，段落按方法族与瓶颈组织，不逐篇罗列。 | 引言怎么写、相关工作怎么写、文献综述段、背景部分写不长、引文不够、研究缺口怎么找、贡献怎么写 | evidence-driven-writing(主用)、intro-drafter(补强)、paper-writer(补强)、scholar-verify(兜底) | — |
| `writing.citation` 引文与参考文献编排 | 统一引文编排：中文刊 GB/T 7714-2015、英文刊 AMA 或 Vancouver，正文上标与文末条目双向对齐，逐条可查、禁编造。 | 参考文献格式、上标怎么弄、引文编号乱了、GB/T 7714、Vancouver、文献对不上、DOI 怎么给 | chinese-medical-paper-writer(主用)、SCI-Writing-Master(补强)、writing-humanities(补强)、literature-review(兜底) | — |
| `writing.blueprint` 写前蓝图与多章编排 | 长文任务先出蓝图再写：项目概览、章节架构、字数配额、任务包与验收检查，避免边写边改结构。 | 整篇论文怎么安排、先写哪部分、章节字数怎么分、多章一起写、写作计划、进度怎么管、大纲 | paper-orchestration(主用)、paper-writer(补强)、benchmark-paper-template(补强)、ars-academic-paper(兜底) | 论文从构思到投稿 步骤0 → `literature.search-plan` 文献定位与检索 |
| `writing.submission` 投稿包：附信、声明与数据可用性 | 把成稿变成可投的包：附信主张逐条对得上稿件证据，声明与数据可用性齐全，按刊命名归档。 | 写 cover letter、投稿要准备什么、data availability、作者贡献怎么写、利益冲突声明、投稿包 | cover-letter(主用)、scholar-journal(补强)、nature-data(补强)、clinical-reports(兜底) | — |
| `writing.paper-workshop` 论文全流程工坊：十阶段推进到投稿 | 接一份研究材料（结果、图表、笔记或已有草稿），按 intake→submission 十阶段推进：先冻结计划与主张—证据矩阵，再出图、分节写、机械核验、独立审稿收敛，最后组投稿包。每步有状态与门禁，可中断续跑。配套 research_paper 工具落盘。 | 写一篇论文、从材料到投稿、论文全流程、论文进度、paper pipeline、十阶段、论文工坊、从实验到论文 | aris-paper-plan(主用)、aris-paper-writing(主用)、aris-paper-write(补强)、aris-auto-paper-improvement-loop(补强) | — |
| `writing.claim-ledger` 主张—证据账本：每个论断有出处 | 把结果、图表与正文论断逐条对账：每条主张标 verified／partial／no-evidence／contradicted，写明证据锚点（表号、图号、统计量）；无证据的降调或删除，矛盾的退回分析。开写前与投稿前各跑一次，用 research_paper action=ledger 判读。 | 主张证据对账、数字核对、claim ledger、证据链、图表与正文不一致、审稿人质疑数据、结果到结论 | aris-result-to-claim(主用)、aris-paper-writing(补强)、paper-writer(补强) | — |

## 4. 源技能归纳总览（577 条）

每条源技能都来自 `knowledge/catalog.json` 与 `data/ledger/<域>.json`：这里给一行场景归纳 + 判定 + 被哪些能力卡取用；需要原文时按名称用 `research_kb_read name=<name>` 或按资产路径读取。

### 4.1 data（50 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `adaptyv` | deprecated | — | Uses the Adaptyv Bio Foundry API and Python SDK to design protein characterization experiments, estimate costs, submit sequences, monitor laboratory … |
| `alphafold-database` | fused | `data.protein-structure` | Access AlphaFold 200M+ AI-predicted protein structures. Retrieve structures by UniProt ID, download PDB/mmCIF files, analyze confidence metrics (pLDD… |
| `alphagenome` | index-only | — | Looks up precomputed AlphaGenome Atlas effects for any GRCh38 single-nucleotide variant (AVI score with Phred and 18 SHAP feature attributions, plus … |
| `bindingdb-database` | fused | `data.chem-target` | Query BindingDB for measured drug-target binding affinities (Ki, Kd, IC50, EC50). Search by target (UniProt ID), compound (SMILES/name), or pathogen.… |
| `brenda-database` | deprecated | — | Access BRENDA enzyme database via SOAP API. Retrieve kinetic parameters (Km, kcat), reaction equations, organism data, and substrate-specific enzyme … |
| `cbioportal-database` | fused | `data.expression-reuse` | Query cBioPortal for cancer genomics data including somatic mutations, copy number alterations, gene expression, and survival data across hundreds of… |
| `chembl-database` | fused | `data.chem-target` | Query ChEMBL bioactive molecules and drug discovery data. Search compounds by structure/properties, retrieve bioactivity data (IC50, Ki), find inhibi… |
| `clinpgx-database` | fused | `data.variant-annot` | Access ClinPGx pharmacogenomics data (successor to PharmGKB). Query gene-drug interactions, CPIC guidelines, allele functions, for precision medicine… |
| `clinvar-database` | fused | `data.variant-annot`、`data.provenance` | Query NCBI ClinVar for variant clinical significance. Search by gene/position, interpret pathogenicity classifications, access via E-utilities API or… |
| `cobrapy` | out-of-scope | — | Performs constraint-based metabolic modeling with COBRApy, including FBA, pFBA, FVA, gene knockouts, flux sampling, growth media, production envelope… |
| `cosmic-database` | deprecated | — | Access COSMIC cancer mutation database. Query somatic mutations, Cancer Gene Census, mutational signatures, gene fusions, for cancer research and pre… |
| `database-lookup` | index-only | — | Queries documented public database APIs with explicit endpoints, filters, pagination, and provenance. Used when a scientific, regulatory, financial, … |
| `datacommons-client` | index-only | — | Work with Data Commons, a platform providing programmatic access to public statistical data from global sources. Use this skill when working with dem… |
| `depmap` | fused | `data.expression-reuse` | Retrieves and analyzes Cancer Dependency Map (DepMap) release data, including CRISPR Chronos gene effects, cancer model annotations, omics biomarkers… |
| `dnanexus-integration` | deprecated | — | Builds and operates reproducible genomics workloads on DNAnexus with the dx CLI, dxpy, apps/applets, native workflows, dxCompiler, and Nextflow. Supp… |
| `drugbank-database` | deprecated | — | Access and analyze comprehensive drug information from the DrugBank database including drug properties, interactions, targets, pathways, chemical str… |
| `ena-database` | fused | `data.omics-download` | Access European Nucleotide Archive via API/FTP. Retrieve DNA/RNA sequences, raw reads (FASTQ), genome assemblies by accession, for genomics and bioin… |
| `ensembl-database` | fused | `data.gene-idmap` | Query Ensembl genome database REST API for 250+ species. Gene lookups, sequence retrieval, variant analysis, comparative genomics, orthologs, VEP pre… |
| `explain-diff` | out-of-scope | — | Explain a code change as a standalone offline HTML page with a five-question quiz. Reads the diff and the surrounding code from scratch, states the c… |
| `folklore-variant-evidence` | index-only | — | Retrieves ClinGen gene-disease validity assertions for a public gene or disease, and reviews source-linked public evidence and literature for one sup… |
| `gene-database` | fused | `data.gene-idmap` | Query NCBI Gene via E-utilities/Datasets API. Search by symbol/ID, retrieve gene info (RefSeqs, GO, locations, phenotypes), batch lookups, for gene a… |
| `genomic-coordinates` | index-only | — | Converts genomic intervals between coordinate conventions, normalises and compares variant representations, and detects assembly or contig-naming mis… |
| `genomic-intelligence` | index-only | — | Predicts regulatory features, gene structure, and expression directly from DNA sequence using Genomic Intelligence's hosted transformer DNA language … |
| `geo-database` | fused | `data.omics-download`、`data.provenance` | Access NCBI GEO for gene expression/genomics data. Search/download microarray and RNA-seq datasets (GSE, GSM, GPL), retrieve SOFT/Matrix files, for t… |
| `ginkgo-cloud-lab` | deprecated | — | Guides protocol selection, input preparation, pricing checks, and browser ordering on Ginkgo Bioworks Cloud Lab (cloud.ginkgo.bio). Applies to cell-f… |
| `glycoengineering` | index-only | — | Analyzes and engineers protein glycosylation by scanning canonical N-glycosylation sequons, describing S/T-rich regions, checking curated glycan evid… |
| `gnomad-database` | fused | `data.variant-annot`、`data.gwas-eqtl` | Query gnomAD (Genome Aggregation Database) for population allele frequencies, variant constraint scores (pLI, LOEUF), and loss-of-function intoleranc… |
| `gtex-database` | fused | `data.expression-reuse` | Query GTEx (Genotype-Tissue Expression) portal for tissue-specific gene expression, eQTLs (expression quantitative trait loci), and sQTLs. Essential … |
| `gwas-database` | fused | `data.gwas-eqtl`、`data.provenance` | Query NHGRI-EBI GWAS Catalog for SNP-trait associations. Search variants by rs ID, disease/trait, gene, retrieve p-values and summary statistics, for… |
| `hmdb-database` | fused | `data.metab-omics` | Access Human Metabolome Database (220K+ metabolites). Search by name/ID/structure, retrieve chemical properties, biomarker data, NMR/MS spectra, path… |
| `interpro-database` | fused | `data.protein-structure` | Query InterPro for protein family, domain, and functional site annotations. Integrates Pfam, PANTHER, PRINTS, SMART, SUPERFAMILY, and 11 other member… |
| `jaspar-database` | fused | `data.variant-annot` | Query JASPAR for transcription factor binding site (TFBS) profiles (PWMs/PFMs). Search by TF name, species, or class; scan DNA sequences for TF bindi… |
| `kegg-database` | fused | `data.pathway-ppi` | Direct REST API access to KEGG (academic use only). Pathway analysis, gene-pathway mapping, metabolic pathways, drug interactions, ID conversion. For… |
| `latchbio-integration` | deprecated | — | Builds, registers, debugs, and operates bioinformatics workflows on Latch using the Python SDK, CLI, Latch Data and Registry, Nextflow, Snakemake, pr… |
| `metabolomics-workbench-database` | fused | `data.metab-omics` | Access NIH Metabolomics Workbench via REST API (4,200+ studies). Query metabolites, RefMet nomenclature, MS/NMR data, m/z searches, study metadata, f… |
| `ncats-arax` | index-only | — | Queries the NCATS Translator ARAX production API for bounded, typed, provenance-rich one-hop and endpoint-pinned two-hop biomedical knowledge-graph r… |
| `onekgpd` | index-only | — | Query the 1000 Genomes Project dataset for population allele frequencies, variant genotypes and sample ancestry, and relate them to gnomAD-style popu… |
| `ontology-term-resolution` | index-only | — | Resolves free-text scientific labels to ontology term IDs and validates existing CURIEs against the EBI Ontology Lookup Service (OLS4). Also looks up… |
| `opentargets-database` | fused | `data.expression-reuse` | Query Open Targets Platform for target-disease associations, drug target discovery, tractability/safety data, genetics/omics evidence, known drugs, f… |
| `paper-version` | out-of-scope | — | Convert a LaTeX research paper into a policy brief, 1-page summary, or 5-page summary for a general audience, with factual review and a standalone HT… |
| `pathogen-variant-surveillance` | index-only | — | Queries public GenSpectrum LAPIS data for pathogen genomic surveillance, current lineage nomenclature, weekly sequence proportions, reporting delays,… |
| `pdb-database` | fused | `data.protein-structure` | Access RCSB PDB for 3D protein/nucleic acid structures. Search by text/sequence/structure, download coordinates (PDB/mmCIF), retrieve metadata, for s… |
| `primekg` | index-only | — | Queries a pinned Precision Medicine Knowledge Graph (PrimeKG) CSV for typed gene, drug, disease, and phenotype nodes, direct associations, disease co… |
| `pubchem-database` | fused | `data.chem-target` | Query PubChem via PUG-REST API/PubChemPy (110M+ compounds). Search by name/CID/SMILES, retrieve properties, similarity/substructure searches, bioacti… |
| `r-pharmacology-singlecell-mr` | fused | `data.gene-idmap`、`data.gwas-eqtl` | 网络药理学与单细胞测序 R 语言实战技能。覆盖中药/药物成分-靶点网络构建与通路富集（KEGG/GO，clusterProfiler + org.Hs.eg.db + bitr 映射 + 气泡图/Facet 条形图 + 基因-通路表构建）、STRING 蛋白互作与交集、药靶孟德尔随机化（IL6 等… |
| `reactome-database` | fused | `data.pathway-ppi` | Query Reactome REST API for pathway analysis, enrichment, gene-pathway mapping, disease pathways, molecular interactions, expression analysis, for sy… |
| `scientific-thinking-biology` | index-only | — | Use when interpreting biological research findings, evaluating life science evidence, analyzing molecular or cellular mechanisms, comparing competing… |
| `string-database` | fused | `data.pathway-ppi`、`data.provenance` | Query STRING API for protein-protein interactions (59M proteins, 20B interactions). Network analysis, GO/KEGG enrichment, interaction discovery, 5000… |
| `uniprot-database` | fused | `data.gene-idmap` | Direct REST API access to UniProt. Protein searches, FASTA retrieval, ID mapping, Swiss-Prot/TrEMBL. For Python workflows with multiple databases, pr… |
| `zinc-database` | fused | `data.chem-target` | Access ZINC (230M+ purchasable compounds). Search by ZINC ID/SMILES, similarity searches, 3D-ready structures for docking, analog discovery, for virt… |

### 4.2 figures（37 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `academic-figures` | fused | `figures.statplot`、`figures.panel`、`figures.flow`、`figures.audit` | 论文配图一键生成：一条命令从 JSON/CSV/Excel 生成顶刊级学术图表，科研绘图 与期刊配图全场景覆盖。41 种图表（森林图/KM 生存曲线（自动风险表）/竞争风险累计发生率/ROC/校准 曲线/决策曲线 DCA/列线图/RCS 非线性剂量反应/亚组分析森林图/RMST 限制平均生存时间/… |
| `ai-figure-studio` | fused | `figures.mechanism` | 论文插图 AI 绘制工作室 —— 从论文 PDF 提取机制图/流程图/实验示意图，逐张临摹为可编辑矢量（活字文字 + 语义分组 + 全英文），并通读全文后重绘原创机制图，最终在 Adobe Illustrator 中输出 .ai 文件。当用户提到「临摹论文图」「重绘机制图」「AI 绘图」「生成 .… |
| `aris-auto-review-loop-llm` | out-of-scope | — | Autonomous research review loop using any OpenAI-compatible LLM API. Configure via llm-chat MCP server or environment variables. Trigger with "auto r… |
| `aris-figure-description` | index-only | — | Process user-provided patent figures and generate formal drawing descriptions. Use when user says "附图处理", "figure description", "附图说明", "drawings des… |
| `aris-figure-spec` | index-only | — | Generate deterministic publication-quality architecture, workflow, and pipeline diagrams from structured JSON (FigureSpec) into editable SVG. Use whe… |
| `aris-mermaid-diagram` | index-only | — | Generate Mermaid diagrams from user requirements. Supports flowcharts, sequence diagrams, class diagrams, ER diagrams, Gantt charts, and 18 more diag… |
| `aris-paper-figure` | index-only | — | Generate publication-quality figures and tables from experiment results. Use when user says "画图", "作图", "generate figures", "paper figures", or needs… |
| `aris-paper-illustration` | index-only | — | Generate publication-quality AI illustrations for academic papers using Gemini image generation. Creates architecture diagrams, method illustrations … |
| `aris-paper-illustration-image2` | deprecated | — | Generate publication-quality academic illustrations through a local Codex app-server bridge that uses Codex native image generation. This is a separa… |
| `aris-pixel-art` | index-only | — | Generate pixel art SVG illustrations for READMEs, docs, or slides. Use when user says "画像素图", "pixel art", "make an SVG illustration", "README hero i… |
| `csv-data-summarizer` | index-only | — | Analyzes CSV files, generates summary stats, and plots quick visualizations using Python and pandas. |
| `document-illustrator` | fused | `figures.schematic` | 基于文档内容自动生成配图。AI 智能分析文档结构，归纳核心要点， 为每个主题生成符合特定风格的配图。支持封面图生成和自定义图片比例。 使用场景：当用户需要为文档、文章、笔记生成配图时。 关键词：配图、插图、illustration、generate images、document images |
| `drawio-reconstruction` | fused | `figures.schematic`、`figures.vector` | Reconstructs reference images into high-fidelity, editable Draw.io files with rendered previews: native Draw.io elements carry text and structure, SV… |
| `figure-designer` | fused | `figures.mechanism`、`figures.schematic`、`figures.audit` | Advises on the design of the three core figures in a technical paper: the Motivated Example (Figure 1), the Solution Overview (Methodology), and the … |
| `figures-diagram` | deprecated | — | Use when creating flowcharts, architecture diagrams, or conceptual diagrams - generates prompts for image AI |
| `figures-python` | fused | `figures.render`、`figures.style` | Use when creating data visualizations for papers - generates publication-quality plots with top-journal color schemes |
| `fireworks-tech-graph` | fused | `figures.flow`、`figures.vector` | Create precise SVG technical diagrams, export PNG or offline HTML, and animate supported semantic SVGs to GIF. Use for architecture, UML, agent, clou… |
| `generate-image` | index-only | — | Generates or edits images with AI models through the OpenRouter Image API (Gemini, Seedream, Recraft, GPT-Image, Riverflow). Use for photos, illustra… |
| `Illustrator` | fused | `figures.vector` | Control Adobe Illustrator from the shell via Flue - ExtendScript bridges without an MCP server. |
| `imaging-data-commons` | fused | `figures.imaging` | Queries and downloads public cancer imaging data from NCI Imaging Data Commons. Supports IDC collection discovery, DICOM access, radiology (CT, MR, P… |
| `infographics` | deprecated | — | Creates and reviews infographics with Nano Banana 2 via OpenRouter. Use for statistical summaries, timelines, comparisons, processes, and visual expl… |
| `markdown-mermaid-writing` | fused | `figures.flow` | Writes scientific Markdown documentation and Mermaid diagrams for workflows, relationships, timelines, and schemas. Provides syntax references, docum… |
| `matplotlib` | fused | `figures.render`、`figures.panel` | Creates and customizes scientific plots with Matplotlib. Used for fine-grained control over plot elements, novel plot types, and scientific workflows… |
| `medical-illustration` | fused | `figures.mechanism`、`figures.schematic`、`figures.vector` | 生成期刊级医学生物学示意图（信号通路图、细胞结构图、组织胚胎学示意、实验流程图、机制图等）。当用户需要绘制医学/生物学插图、科研配图、SCI 论文 Figure、机制图、教学示意图，或提到绘图/插图/figure/示意图/通路图时使用。所有图形为代码生成的原创矢量 SVG，可导出 300DPI P… |
| `nature-figure` | fused | `figures.panel`、`figures.audit` | Create, revise, audit, and export manuscript scientific figures in Python or R. Use for 论文配图、科研绘图、多面板图 and submission-ready plots, or explicitly requ… |
| `nature-reader` | out-of-scope | — | Create source-grounded Chinese-English paper readers with aligned text, figures, tables, and equations. Use for 全文翻译、中英文对照、论文精读 or source-linked ques… |
| `plotly` | fused | `figures.render` | Interactive visualization library. Use when you need hover info, zoom, pan, or web-embeddable charts. Best for dashboards, exploratory analysis, and … |
| `scholar-conceptual` | out-of-scope | — | Build original theoretical frameworks and produce publication-quality conceptual diagrams for social science research. Two modes: (1) THEORIZE — cons… |
| `science-figures` | fused | `figures.statplot`、`figures.style` | 基于 scienceplots 库的出版级学术论文配图生成器。支持 bar/grouped_bar/heatmap/scatter/line/box/violin/forest/ histogram/density/pie/donut/radar/surface/contour/scatter3d… |
| `scientific-drawing` | fused | `figures.flow`、`figures.style` | 科研绘图工具 - 支持技术路线图、流程图、原理图、架构图等科研图形绘制。基于 Python matplotlib/pillow，支持 SVG/PNG 高清输出。 |
| `scientific-figure-making` | index-only | — | Plan and produce publication-quality scientific figures: choose the right chart type for the data, set axis/legend/annotation conventions, and export… |
| `scientific-illustrator-agent` | index-only | — | Create editable scientific diagrams in desktop Adobe Illustrator through Python and Windows COM. Includes a default 5-phase hybrid replication pipeli… |
| `scientific-schematics` | fused | `figures.mechanism` | Generates scientific diagram drafts using Nano Banana 2 AI with smart iterative refinement. Uses Gemini 3.7 Flash for quality review. Refines when th… |
| `scientific-visualization` | fused | `figures.panel`、`figures.style`、`figures.audit` | Creates and audits truthful, accessible, publication-ready scientific figures with Matplotlib, Seaborn, or Plotly. Use it for figure design, multi-pa… |
| `scientific-visualization-v2` | fused | `figures.panel`、`figures.style`、`figures.audit` | Meta-skill for publication-ready figures. Use when creating journal submission figures requiring multi-panel layouts, significance annotations, error… |
| `seaborn` | fused | `figures.render`、`figures.statplot` | Creates Seaborn statistical visualizations with pandas integration for distributions, relationships, categorical comparisons, regression displays, pa… |
| `xiantao-plot-api` | deprecated | — | 仙桃学术图表生成工具，通过指定绘图模块名调用对应Python脚本生成火山图、热图、KM生存曲线、森林图、分组比较图、点线图、qPCR分析图、饼图、雷达图、韦恩图、一维柱状图、叠加柱状图、豆荚图、相关性散点图、折线图、配对图、限制性立方样条、山峦图、ROC曲线、词云图、GOKEGG分析、相关性热图、… |

### 4.3 format（43 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `academic-reference-enhancer` | fused | `format.ref-style` | Add, verify, format, and insert academic references for papers, thesis chapters, technical reports, stage reports, Markdown, Word, LaTeX, PDF-derived… |
| `aris-citation-audit` | index-only | — | Zero-context verification that every bibliographic entry in the paper is real, correctly attributed, and used in a context the cited paper actually s… |
| `aris-citation-crosscheck` | fused | `format.cite-bind` | Conditionally double-blind bibliographic cross-check (double-blind only when the host can isolate the web agent; a flag-only heuristic when isolation… |
| `aris-formula-derivation` | out-of-scope | — | Structures and derives research formulas when the user wants to 推导公式, build a theory line, organize assumptions, turn scattered equations into a cohe… |
| `aris-overleaf-sync` | fused | `format.cite-bind` | Two-way sync between a local paper directory and an Overleaf project, so ARIS audit/edit workflows stay on the local copy while collaborators edit in… |
| `aris-paper-compile` | fused | `format.final-delivery` | Compile LaTeX paper to PDF, fix errors, and verify output. Use when user says "编译论文", "compile paper", "build PDF", "生成PDF", or wants to compile LaTe… |
| `bib-search-citation` | fused | `format.ref-bridge` | Search and cite from local BibTeX/BibLaTeX .bib libraries, including Zotero exports. Use to find, filter, preview, export, or generate LaTeX/Typst ci… |
| `citation-management` | fused | `format.cite-bind` | Comprehensive citation management for academic research. Search OpenAlex, PubMed, and Google Scholar for papers, extract accurate metadata, validate … |
| `citation-manager` | fused | `format.ref-style` | Add real references and standardize citations for research papers and theses. Supports CrossRef integration, multiple citation formats (APA/MLA/Chica… |
| `docx` | fused | `format.typeset`、`format.final-delivery` | Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files). Triggers include: any mention of 'Word doc'… |
| `docx-v2` | fused | `format.typeset`、`format.final-delivery` | 当用户想要创建、读取、编辑或操作 Word 文档（.docx 文件）时，始终使用本技能。触发情形包括：任何提及 'Word doc'、'word document'、'.docx'，或请求生成带目录、标题、页码或信头等格式的专业文档。也用于从 .docx 文件中提取或重组内容、在文档中插入或替换图… |
| `find-paper-references` | fused | `format.intext-cite` | 自动为学术论文 Markdown 文件查找参考文献。读取论文全文，识别每个需要引用的知识点（流行病学数据、机制描述、已有研究结论等），为每个知识点通过 PubMed 检索 3-5 篇最相关文献，在原文句末插入 [PMID:XXXXXXXX] 标记，并生成独立的候选参考文献列表文件。 本 skill… |
| `format-references-endnote` | fused | `format.ref-bridge` | EndNote 版文献排版工作流 — 将 Markdown 手稿中的 [PMID: xxxx] 标记转换为 Word (.docx)，使用 EndNote CWYW 识别的 {Author, Year, Title} 占位符，同时生成 .ris 文件自动导入本地 EndNote 库，用户在 Wor… |
| `format-references-zotero` | fused | `format.ref-bridge` | Zotero 版文献排版工作流。将 Markdown 手稿中的 [PMID: xxxx] 标记转换为 Word (.docx)，直接写入原生 Zotero 域代码（ADDIN ZOTERO_ITEM / ADDIN ZOTERO_BIBL），用户在 Word 中点一次「Refresh」即可完成排版… |
| `geng-academic-fraud-detector` | fused | `format.doc-audit` | 学术论文打假检测器，致敬耿同学。分析学术论文 PDF，检测数据造假、图片复用/拼接、Western blot 操纵、统计异常等学术不端行为。当用户提供论文 PDF 要求"查重"、"打假"、"检测造假"、"论文分析"、"学术打假"时使用。 |
| `huggingface-paper-publisher` | index-only | — | Publish and manage research papers on Hugging Face Hub. Supports creating paper pages, linking papers to models/datasets, claiming authorship, and ge… |
| `iso-standards-readiness` | fused | `format.final-delivery` | Prepares and structurally reviews readiness evidence for ISO management-system and laboratory-competence standards - ISO 13485 medical device QMS, IS… |
| `latex-output` | fused | `format.typeset`、`format.final-delivery` | Use when user requests LaTeX format output or has provided school/journal LaTeX templates |
| `liteparse` | fused | `format.pdf-pipeline`、`format.doc-audit` | Local document and PDF parsing that returns spatial text with bounding boxes. Use for extracting text from PDFs, DOCX, Office files, and images; runn… |
| `markitdown` | fused | `format.doc-audit` | Converts heterogeneous documents and selected URIs to Markdown with Microsoft MarkItDown for text analysis, search, and LLM/RAG ingestion. Covers saf… |
| `nature-citation` | fused | `format.intext-cite` | Find and verify Nature/CNS-family literature supporting manuscript claims, with claim-to-source mapping and reference-manager export. Use for Nature系… |
| `nature-literature-pipeline` | index-only | — | Complete automated literature discovery pipeline: multi-source search → six-dimension scoring → fine reading → formatted delivery → archival. Combine… |
| `nature-paper2word` | fused | `format.typeset`、`format.final-delivery` | Compile an academic Markdown manuscript into a journal- or school-compliant Word (.docx): declared typography, native OMML equations, three-line tabl… |
| `nature-ref-verifier` | fused | `format.ref-style` | 对学术文献逐条执行多源交叉验证，逐字段对比作者、标题、年份、卷期、页码， 标记卷年/DOI年冲突、作者顺序异常、页码偏差等问题，输出结构化验证报告。 可批量处理整篇论文/开题报告的参考文献列表，也可单条校验，支持与 Zotero 同步修正。 |
| `openalex-database` | index-only | — | Query and analyze scholarly literature using the OpenAlex database. This skill should be used when searching for academic papers, analyzing research … |
| `paper-ct-scan` | fused | `format.doc-audit`、`format.submission-package` | 论文CT、论文检测、论文漏洞扫描、论文审校、论文体检、学术鉴真、论文真实性检测、论文可行性分析、 论文AI检测、论文排版检查、论文格式审查、学术论文质检、期刊论文审核、论文内容真伪鉴别、 论文参考文献核查、论文数据验证、国家级刊物论文检测、省级论文审核、论文发表前自检、 论文查重预检、论文学术规范… |
| `paper-reference-formatter` | fused | `format.ref-style` | Format academic reference entries from user-provided journal article, thesis/dissertation, conference paper, book, report, preprint, or web literatur… |
| `paper-website` | index-only | — | Build a digital edition of an academic paper, a simple static website for an academic audience made from the paper's LaTeX source. The paper's text i… |
| `pdf` | fused | `format.pdf-pipeline` | Use this skill whenever the user wants to do anything with PDF files. This includes reading or extracting text/tables from PDFs, combining or merging… |
| `pdf-to-markdown` | fused | `format.pdf-pipeline` | Split a PDF into chunks and convert it to readable markdown text. Use when the user wants to read, extract, or convert a PDF document. |
| `pdfkit-py` | fused | `format.pdf-pipeline` | 仅用于对已存在的 .pdf 文件进行处理（读取/提取/编辑/合并/拆分/转换/水印/加密/OCR/表单/签名）。当且仅当用户输入或工作区中存在 .pdf 文件，且操作对象是该 PDF 时使用。不处理 docx/xlsx/pptx/html/md/txt/图片等非 PDF 文件，不承担论文写作、文本… |
| `pubmed-database` | fused | `format.cite-bind` | Direct REST API access to PubMed. Advanced Boolean/MeSH queries, E-utilities API, batch processing, citation management. For Python workflows, prefer… |
| `pyzotero` | fused | `format.ref-bridge` | Manages Zotero reference libraries using the pyzotero Python client: retrieves, creates, updates, and deletes items, collections, tags, and attachmen… |
| `qinyan-citation` | fused | `format.ref-style` | 沁言学术文献引用 - 先通过沁言学术OpenAPI检索文献，然后按照GB/T 7714、IEEE、APA、MLA、Chicago、Harvard等标准格式输出引用参考文献。严格遵循学术规范，未获取的信息保留省略号。触发词：文献引用、参考文献、引用格式、citation、reference form… |
| `reference-verification` | fused | `format.ref-style`、`format.doc-audit` | 参考文献真伪核验技能。针对论文、研究报告、课题资料等学术文件，系统性地识别并核验全部参考文献条目的真实性。适用于：用户上传/提供论文/报告需要验证参考文献、怀疑文献存在编造或信息错误、毕业论文查重附带文献核查、课题结题验收前文献核实等场景。当用户提出"核验参考文献"、"验证文献真实性"、"查一下这… |
| `review-paper-checks` | fused | `format.doc-audit` | Run a fast 3-agent mechanical check of an economics paper — spelling and grammar, internal consistency and cross-references, and unsupported claims. … |
| `review-paper-code` | index-only | — | Review research code for reproducibility and quality, extract the paper's main empirical claims, compare paper to code, and write a constructive mark… |
| `scholar-analyze` | out-of-scope | — | Run data analytics and produce publication-quality tables and visualizations for social science research. Saves regression tables (HTML/TeX/docx), fi… |
| `scholar-auto-research` | index-only | — | Stable, deterministic social-science research-paper pipeline from idea or data to verified manuscript, citations, replication package, and final md/d… |
| `scholar-citation` | fused | `format.intext-cite` | Full citation management for social science manuscripts. Eight modes: (1) INSERT — add in-text citations to uncited claims; (2) AUDIT — find orphans,… |
| `scholar-lit-review` | index-only | — | Conduct a systematic literature review that maps the current landscape of a research question. Produces a structured literature landscape map (field … |
| `thesis-format-zh` | fused | `format.typeset` | 中文论文格式检查工具。解析学校模板docx，提取格式规则，对比论文生成差异报告。支持页边距/标题/正文/页眉/页码/三线表/引用格式检查。触发词：论文排版、格式检查、Word格式、毕业论文。 |
| `xlsx` | fused | `format.figtable` | Full lifecycle for Excel files: create workbooks with formulas and formatting, build charts and pivot tables, read and clean data, batch-edit cells, … |

### 4.4 grant（7 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `nsfc-grant-workflow` | fused | `grant.policy-gate`、`grant.topic-question`、`grant.evidence-blueprint`、`grant.section-writing`、`grant.roadmap-figures`、`grant.literature-refs`、`grant.benzi-audit`、`grant.… | 国自然基金标书全流程：政策门控、选题与科学问题、证据台账与论证图、章节写作、技术路线图、文献引用、本子把脉诊断、修改复检、提交前检查。 |
| `nsfc-write` | fused | `grant.section-writing` | NSFC 申请书写作指南：摘要、立项依据、研究内容、研究方案、创新点、可行性、研究基础等章节写法与常见扣分点。 |
| `nsfc-figure` | fused | `grant.roadmap-figures` | NSFC 申请书图示：技术路线图、研究内容关系图、概念图的可编辑 Draw.io XML 生成、校验与导出检查。 |
| `nsfc-literature` | fused | `grant.literature-refs` | NSFC 申请书文献检索与引用：OpenAlex 检索、筛选约 30 条文献、生成标准引用并核对书目信息。 |
| `nsfc-policy` | fused | `grant.policy-gate`、`grant.benzi-audit`、`grant.final-submission`、`grant.workspace-full` | NSFC 2026 年度申报政策速查：申请书结构改革、限项、AI 使用规范、申请代码、项目类型与资金管理方式。 |
| `nsfc-benzi-audit` | fused | `grant.topic-question`、`grant.evidence-blueprint`、`grant.section-writing`、`grant.literature-refs`、`grant.benzi-audit`、`grant.revision-recheck`、`grant.final-submission`、`… | 国自然本子把脉/体检/复审：按问题—内容—目标—验证映射诊断逻辑断点、证据缺口与跨章节不一致，输出分级修改报告。 |
| `writing-funding-proposals` | fused | `grant.policy-gate`、`grant.topic-question`、`grant.evidence-blueprint`、`grant.section-writing`、`grant.roadmap-figures`、`grant.revision-recheck`、`grant.final-submission`、`… | 基金申请书证据—论证—承诺系统：政策与权限核对、证据台账、Q/C/V/O/CL/F 论证图、章节任务书、承诺校准、严格工作区与验证。 |

### 4.5 ideation（45 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `aris-ablation-planner` | index-only | — | Use when main results pass result-to-claim (claim_supported=yes or partial) and ablation studies are needed for paper submission. |
| `aris-claims-drafting` | fused | `ideation.patent-draft` | Draft patent claims for an invention. Use when user says "撰写权利要求", "draft claims", "写权利要求书", "claim drafting", or wants to create patent claims. The … |
| `aris-embodiment-description` | out-of-scope | — | Write detailed embodiment descriptions for patent specifications. Use when user says "撰写实施例", "write embodiment", "实施例描述", "detailed description", or… |
| `aris-experiment-plan` | fused | `ideation.design` | Turn a refined research proposal or method idea into a detailed, claim-driven experiment roadmap. Use after `research-refine`, or when the user asks … |
| `aris-grant-proposal` | fused | `ideation.grant` | Draft a structured grant proposal from research ideas and literature. Supports KAKENHI (Japan), NSF (US), NSFC (China, including 面上/青年/优青/杰青/海外优青/重点)… |
| `aris-idea-creator` | fused | `ideation.topic` | Generate and rank research ideas given a broad direction. Use when user says "找idea", "brainstorm ideas", "generate research ideas", "what can we wor… |
| `aris-idea-discovery` | fused | `ideation.topic` | Workflow 1: Full idea discovery pipeline to go from a broad research direction to validated, pilot-tested ideas. Use when user says "找idea全流程", "idea… |
| `aris-idea-discovery-robot` | index-only | — | Workflow 1 adaptation for robotics and embodied AI. Orchestrates robotics-aware literature survey, idea generation, novelty check, and critical revie… |
| `aris-invention-structuring` | fused | `ideation.patent-draft` | Structure a raw invention idea into a formal invention disclosure. Use when user says "构建发明", "structure invention", "发明构建", "invention disclosure", … |
| `aris-jurisdiction-format` | fused | `ideation.patent-draft` | Compile patent application into jurisdiction-specific filing format. Use when user says "格式转换", "jurisdiction format", "国家格式", "compile patent", or w… |
| `aris-meta-apply` | out-of-scope | — | Privileged applier that LANDS meta-optimize / corpus-audit patches the user approved — the ONLY skill permitted to mutate the skill corpus from a sel… |
| `aris-novelty-check` | fused | `ideation.novelty` | Verify research idea novelty against recent literature. Use when user says "查新", "novelty check", "有没有人做过", "check novelty", or wants to verify a res… |
| `aris-patent-novelty-check` | out-of-scope | — | Assess patent novelty and non-obviousness against prior art. Use when user says "专利查新", "patent novelty", "可专利性评估", "patentability check", or wants t… |
| `aris-patent-pipeline` | fused | `ideation.patent-draft` | Full patent drafting pipeline from invention description to jurisdiction-formatted filing documents. Supports CN (CNIPA), US (USPTO), EP (EPO). Suppo… |
| `aris-patent-review` | fused | `ideation.patent-draft` | Get an external patent examiner review of a patent application. Use when user says "专利审查", "patent review", "审查意见", "examiner review", or wants criti… |
| `aris-prior-art-search` | fused | `ideation.novelty` | Search patent databases and academic literature for prior art relevant to an invention. Use when user says "现有技术检索", "prior art search", "专利检索", "che… |
| `aris-research-refine` | index-only | — | Turn a vague research direction into a problem-anchored, elegant, frontier-aware, implementation-oriented method plan via iterative GPT-6-Astra revie… |
| `aris-research-refine-pipeline` | deprecated | — | Run an end-to-end workflow that chains `research-refine` and `experiment-plan`. Use when the user wants a one-shot pipeline from vague research direc… |
| `aris-specification-writing` | fused | `ideation.patent-draft` | Write the full patent specification from claims and invention disclosure. Use when user says "撰写说明书", "write specification", "写说明书", "patent descript… |
| `basic-research-design-extractor` | fused | `ideation.design` | Extract a basic biomedical research design from one article and quickly produce a detailed Markdown-document experimental plan. Use when the user pro… |
| `benchling-integration` | out-of-scope | — | Benchling Python SDK and REST API integration for registry entities, inventory, ELN entries, workflows, Benchling Apps, and Data Warehouse queries. U… |
| `clinical-research-design-extractor` | fused | `ideation.design` | Extract a clinical research design from one clinical article and quickly produce a formatted Chinese project-application-style clinical study proposa… |
| `experimental-design` | index-only | — | Designs experiments and studies BEFORE data is collected — choosing a design, randomizing, blocking, and laying out treatment combinations so results… |
| `hypogenic` | deprecated | — | Plans and audits use of ChicagoHAI HypoGeniC/HypoRefine for LLM-assisted hypothesis generation from labeled text datasets. Use for the `hypogenic` pa… |
| `hypothesis-generation` | fused | `ideation.question` | Formulates evidence-bounded scientific questions, candidate hypotheses, rival explanations, causal or associational claims, discriminating prediction… |
| `idea-evaluator` | fused | `ideation.feasibility` | Evaluates a preliminary research idea against a five-dimension framework (Higher, Faster, Stronger, Cheaper, Broader) plus idea-lifecycle and student… |
| `labarchive-integration` | out-of-scope | — | Integrates with the official LabArchives ELN REST-like API and Inventory API v1. Supports regional endpoint selection, signed-request construction, u… |
| `nature-experiment-log` | out-of-scope | — | 标准化实验日志记录——直接上传或读取本地图片、语音和文字，产出带 YAML frontmatter 的 Markdown；可选集成飞书 CLI 与 Obsidian。 |
| `opentrons-integration` | out-of-scope | — | Authors, reviews, migrates, simulates, and troubleshoots official Opentrons Python Protocol API v2 protocols for Flex and OT-2 robots. Use for robot-… |
| `pylabrobot` | out-of-scope | — | Develops and reviews PyLabRobot lab-automation resources, liquid-handling plans, offline simulations, and supported-device integrations. Supports PyL… |
| `qinyan-topic-analysis` | deprecated | — | 沁言学术AI选题分析 - 基于大量文献检索结果，为科研人员提供智能选题建议，包括选题方向、研究价值、研究内容概述、研究难点分析和相关文献推荐。使用沁言学术OpenAPI进行文献检索。触发词：选题分析、选题建议、研究选题、topic analysis、research topic、帮我选题、选题推荐 |
| `research-grants` | fused | `ideation.grant` | Supports research proposal preparation and review for NSF, NIH, DOE, DARPA, and Taiwan NSTC, including opportunity-specific requirements, aims, revie… |
| `researchwrite` | fused | `ideation.grant` | Compose, revise, or audit research proposals, opening reports, and research plans from supporting evidence. Use for 研究计划、开题报告、科研项目申请书. Invoked as res… |
| `review-grant` | fused | `ideation.grant` | Run a 6-agent pre-submission panel review for a grant proposal targeting a specified funder or program |
| `scholar-brainstorm` | fused | `ideation.topic` | Generate research questions from existing materials — codebooks, survey questionnaires, datasets, or published papers/abstracts. Three modes: DATA (d… |
| `scholar-causal` | out-of-scope | — | Comprehensive causal inference toolkit for social science research. Covers DAG construction, method selection, and thirteen identification strategies… |
| `scholar-data` | fused | `ideation.ethics` | Comprehensive open data directory (100+ datasets across 14 categories) with auto-fetch capability, plus data collection instrument design, variable d… |
| `scholar-design` | fused | `ideation.design` | Plan a rigorous research design, run power analysis, specify variables, select an analytic strategy, design computational studies (NLP/ML/networks/AB… |
| `scholar-idea` | fused | `ideation.question` | Explore broad social science ideas and convert them into formal, researchable questions. Use when the user has an early-stage topic, puzzle, or rough… |
| `scholar-simulate` | out-of-scope | — | Run LLM-powered social simulations at scale: silicon sampling, generative ABM, survey/vignette/conjoint experiments, opinion dynamics. Multi-provider… |
| `scientific-brainstorming` | fused | `ideation.topic` | Facilitates evidence-aware scientific ideation with independent generation, structured discussion, explicit assumptions, transparent evaluation, adve… |
| `tech-paper-template` | fused | `ideation.feasibility` | Structures a technical paper's full logical skeleton using a thinking-template table (research background, limitations, key idea or goal, challenges,… |
| `uspto-database` | out-of-scope | — | Access USPTO APIs for patent/trademark searches, examination history (PEDS), assignments, citations, office actions, TSDR, for IP analysis and prior … |
| `venue-templates` | fused | `ideation.grant` | Prepares journal manuscripts, conference papers, research posters, and grant documents using venue-specific formatting guidance and bundled LaTeX sca… |
| `scientist-two` | fused | `ideation.topic`、`ideation.design` | Google Cloud AI Research 与滑铁卢大学的自主科研多智能体框架（arXiv:2609.19644）的方法与结果速查： |

### 4.6 literature（39 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `论文搜索专业版` | fused | `literature.search-plan`、`literature.federated-search` | Find academic papers across up to 7 sources (OpenAlex / Semantic Scholar / CrossRef / PubMed / arXiv for English, plus native-Chinese retrieval via N… |
| `aris-alphaxiv` | fused | `literature.close-read` | Quick single-paper lookup via AlphaXiv LLM-optimized summaries with tiered source fallback. Use when user says "explain this paper", "summarize paper… |
| `aris-arxiv` | index-only | — | Search, download, and summarize academic papers from arXiv. Use when user says "search arxiv", "download paper", "fetch arxiv", "arxiv search", "get … |
| `aris-comm-lit-review` | index-only | — | Communications-domain literature review with Claude-style knowledge-base-first retrieval. Use when the task is about communications, wireless, networ… |
| `aris-exa-search` | index-only | — | AI-powered web search via Exa with content extraction. Use when user says "exa search", "web search with content", "find similar pages", or needs bro… |
| `aris-firecrawl-search` | index-only | — | Web search and page scraping via Firecrawl, returning full-page markdown. Use when user says "firecrawl search", "firecrawl scrape" or "/firecrawl-se… |
| `aris-gemini-search` | index-only | — | Search research papers via Gemini for broad literature discovery. Use when user says "gemini search", "gemini papers", "search with gemini", or wants… |
| `aris-keenable-search` | index-only | — | Keyless web search and page fetch via Keenable. Use when user says "keenable search", "web search without an API key", "fetch this page as markdown",… |
| `aris-openalex` | index-only | — | Search academic papers via OpenAlex API for open citation data, institutional affiliations, and funding information. Use when user says "openalex sea… |
| `aris-research-lit` | index-only | — | Search and analyze research papers, find related work, summarize key ideas. Use when user says "find papers", "related work", "literature review", "w… |
| `aris-semantic-scholar` | fused | `literature.citation-chase` | Search published venue papers (IEEE, ACM, Springer, etc.) via Semantic Scholar API. Complements /arxiv (preprints) with citation counts, venue metada… |
| `ars-deep-research` | fused | `literature.screen-prisma`、`literature.critique`、`literature.evidence-matrix`、`literature.synthesis` | Universal deep research agent team. 13-agent pipeline for rigorous academic research on any topic. 8 modes: full research, quick brief, paper review,… |
| `ars-sr-screener` | fused | `literature.screen-prisma`、`literature.critique`、`literature.evidence-matrix` | Protocol-driven study screening for systematic, scoping and rapid reviews. Turns a proposal or PROSPERO protocol into confirmed eligibility rules, th… |
| `biomed-literature-pipeline` | fused | `literature.federated-search`、`literature.screen-prisma` | 全生物医学领域文献调研流水线（不限专业）。当用户需要「检索某专业/某方向近几年的文献」「系统梳理某疾病/某技术的研究前沿」「批量下载文献全文」「生成带标题与 DOI 的 Excel 文献清单」「找未来研究方向」时使用。支持：① 引导式确认检索方向（任意临床/基础医学专业，中英文均可）；② 英文通道… |
| `biorxiv-database` | fused | `literature.citation-chase` | Efficient database search tool for bioRxiv preprint server. Use this skill when searching for life sciences preprints by keywords, authors, date rang… |
| `deep-research` | fused | `literature.synthesis` | Runs a deep, survey-grade literature investigation on a research topic: freezes research questions, searches from multiple adversarial perspectives, … |
| `deeppapernote` | fused | `literature.close-read` | Generate a high-quality deep-reading note for a single paper and write it into an Obsidian-style vault. Use when the user gives a paper title, DOI, U… |
| `exa-search` | index-only | — | Searches scientific and technical web content with Exa and extracts page or PDF text from URLs in batches. Supports scholarly discovery with the publ… |
| `huggingface-papers` | index-only | — | Look up and read Hugging Face paper pages in markdown, and use the papers API for structured metadata such as authors, linked models/datasets/spaces,… |
| `last30days` | index-only | — | Research what people actually say about any topic in the last 30 days. Pulls posts and engagement from Reddit, X, YouTube, TikTok, Hacker News, Polym… |
| `literature-close-read` | fused | `literature.close-read` | Produce a structured close-reading report from a paper's full PDF-to-Markdown text (with `## Page XX` pagination and image references) when you need … |
| `literature-review-writing` | index-only | — | 帮助用户撰写高质量的文献综述类论文。提供从选题、文献检索、评估筛选、结构规划到最终写作的全流程指导。适用于需要撰写独立文献综述论文或学术论文中文献综述部分的用户。 |
| `medical-imaging-review` | index-only | — | Write comprehensive literature reviews for medical imaging AI research. Use when writing survey papers, systematic reviews, or literature analyses on… |
| `minimax-xlsx` | fused | `literature.evidence-matrix` | Open, create, read, analyze, edit, or validate Excel/spreadsheet files (.xlsx, .xlsm, .csv, .tsv). Use when the user asks to create, build, modify, a… |
| `nature-downloader` | fused | `literature.fulltext-acquire` | Use when a user needs lawful academic full text, CNKI institutional access, English OA retrieval, publisher API access, institutional browser fallbac… |
| `nature-paper-xray` | index-only | — | X-ray a paper PDF into its structural skeleton: section map, figure/table inventory, claim-evidence pairs and citation hotspots, so a reader can audi… |
| `organize-wiki` | fused | `literature.library` | Use when the user wants to organize their paper library (整理知识库): review or change its domain folders, write the domain convention DeepPaperNote follo… |
| `paper-glossary` | fused | `literature.close-read` | Use when building reusable Obsidian glossary notes from an existing paper source manifest, optionally with a raw-sections override, especially when a… |
| `paper-lookup` | fused | `literature.search-plan`、`literature.federated-search`、`literature.doi-validate`、`literature.fulltext-acquire` | Searches 18 scholarly APIs for papers, preprints, citations, open-access full text, repository records, and journal OA status, and returns results wi… |
| `paperclip` | index-only | — | Searches and reads biomedical papers, FDA/PMDA/EMA documents, clinical trials, and protein records with the GXL Paperclip CLI and Python SDK. Support… |
| `paperzilla` | fused | `literature.library` | Reads projects, searches project feeds, and retrieves recommendations and canonical papers in Paperzilla through the pz CLI. Supports recent recommen… |
| `ps-deep-research` | index-only | — | 四阶段递归深度研究。好奇循环广泛探索 → 深度推理检测盲区 → 同行评审对抗验证 → 采纳优化后交付顾问级报告。适用于选型 / 竞品对比 / 技术调研 / 可行性评估 / 趋势综合等需跨多权威源交叉验证的开放问题；单点事实、写代码、纯计算、简单 how-to 不要用。 > 研究不是流水线，是四个可… |
| `qinyan-paper-search` | fused | `literature.federated-search` | 沁言学术文献检索 - 支持从 Google Scholar、万方(Wanfang)、PubMed、ArXiv 四大学术数据库检索文献。智能选择检索策略：中文优先万方、英文优先Google Scholar、医学类优先PubMed、理工计算机类优先ArXiv。使用沁言学术OpenAPI。触发词：文献检… |
| `reference-retrieval-skill` | fused | `literature.search-plan` | 根据用户输入的中文或英文意图，直接根据需求查找相关文献，或自动构建PubMed布尔检索式，检索并筛选适合引用的参考文献。适用于快速寻找特定主题的高质量文献证据及补全引用。 |
| `research-deep` | index-only | — | Read research outline, launch independent agent for each item for deep research. Disable task output. |
| `research-memory` | fused | `literature.library` | Use when the user wants to build, update, or review their research memory (研究记忆), the Obsidian note of their research directions that DeepPaperNote r… |
| `scholar-lit-review-hypothesis` | fused | `literature.synthesis` | Conduct a systematic literature review AND develop theory and hypotheses in one integrated workflow. Use when the user wants to map existing knowledg… |
| `scholar-monitor` | fused | `literature.citation-chase` | Current-awareness literature monitoring for social sciences. Tracks new publications from top journals (ASR, AJS, Demography, Social Forces, NHB, NCS… |
| `scientist-two-generated-papers` | index-only | — | ScientistTwo（arXiv:2609.19644）项目网站随包发布的 86 篇 AI 生成论文的文本库，覆盖深度学习、应用、 |

### 4.7 polish（18 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `academic-humanizer` | fused | `polish.deai`、`polish.en` | Improve the clarity and voice of AI-assisted academic writing (papers, theses, rebuttals) and funding proposals (NSF Project Summary/Description, NIH… |
| `academic-polish` | fused | `polish.voice`、`polish.rewrite` | 学术文本润色：去口语化、优化逻辑、保持术语不变、中英互译、输出修改对照。 |
| `anti-defensive-writing` | index-only | — | 消除学术写作中的防御性措辞：把「可能／或许／一定程度上」这类自我削弱表述改成有证据支撑的直陈，同时保留必要的不确定性标注。用于投稿前语体自查，中文与英文稿均适用。 |
| `anti-defensive-writing-en` | index-only | — | Remove defensive hedging from English academic prose: replace vague qualifiers with evidence-backed claims while keeping legitimate uncertainty state… |
| `dhdna-profiler` | fused | `polish.voice` | Applies the DHDNA framework as an exploratory rubric for reasoning and writing patterns in supplied text. Used for explicit requests for DHDNA, cogni… |
| `humanizer` | fused | `polish.en` | Remove signs of AI-generated writing from text. Use when editing or reviewing text to make it sound more natural and human-written. Based on Wikipedi… |
| `humanizer-zh` | fused | `polish.deai` | 编辑中文文章、评论和文档中的空话、重复及模板化表达，让文字更自然，同时保留事实、确定程度和作者声音。适用于润色已有文本，不用于判断作者身份或保证通过 AI 检测器。触发词：去 AI 味、去除 AI 痕迹、去 AI 化、降 AI 味、写得像人写的、论文/综述/标书/科普去 AI 味。 |
| `nature-paper-trans` | index-only | — | 将英文论文 PDF 的指定页面或全文逐页翻译为简体中文图片型 PDF，尽量保留原文的版式、分栏、图表和公式；最终仅交付中文 PDF。用于论文阅读翻译，不用于可编辑 Word 重建或逐字审校。 |
| `nature-polishing` | fused | `polish.en`、`polish.voice` | Polish, translate, or tighten existing academic prose while preserving facts, terminology, and evidence boundaries. Use for 论文润色、学术翻译、正文精简, or manusc… |
| `no-ai-slop` | fused | `polish.deai` | Edit drafts into sharper, more human writing while preserving the writer's personal voice, or detect AI-slop patterns without rewriting. Use when the… |
| `paper-deweight` | fused | `polish.deai`、`polish.rewrite` | 论文降重工具。用于降低论文重复率和 AIGC 检测率，通过同义词替换、句式变换、结构重组、文献综述模板等方法对论文进行改写降重。覆盖词汇/句式层与篇章结构层双维度降AI（序数并列、对仗结构、总分总闭环、句长节奏等七类高频痕迹模式）。改写遵循三条硬性铁律：保持学术风格（原文口语化也须回书面语）、字数… |
| `paper-polish` | fused | `polish.en` | Polishes existing academic prose while preserving the author's meaning: grammar and flow repair, tone calibration against evidence strength, AI-tone … |
| `paper-polisher` | fused | `polish.rewrite`、`polish.audit` | 学术论文智能精修工具，一站式完成论文降重、AI痕迹去除与 Word 文档输出。当用户需要为论文降重、去AI味、学术文本润色、生成精修后的Word文档时触发。全自动流程：降低查重率 → 去除AI写作特征 → 输出专业Word文档。 |
| `qinyan-paper-polish` | fused | `polish.rewrite` | 沁言学术通用论文润色优化 - 按照专业学术规范对中英文学术论文、学位论文和专业报告进行语言润色，提升表达质量、逻辑连贯性和格式规范性。适用于未指定期刊的常规润色；若用户明确要求 Nature/Nature Communications 风格、章节级论证重构、声称—证据边界审查或投稿级英文精修，改用… |
| `scholar-polish` | fused | `polish.voice`、`polish.audit` | Personalize and refine academic manuscript writing style by injecting distinctive authorial micro-patterns (tiny topos). Detects and replaces generic… |
| `stop-slop` | fused | `polish.deai` | Remove AI writing patterns from prose. Use when drafting, editing, or reviewing text to eliminate predictable AI tells. |
| `voice-builder` | index-only | — | Build, test and maintain a voice file from the user's own writing, so that an agent edits and drafts in their voice. Reads a folder of the user's pap… |
| `wb-academic-polish` | fused | `polish.en` | 英文润色降重、期刊匹配推荐、投稿信撰写、参考文献格式校正、基金申请书润色、Abstract polishing、Reviewer Response 撰写、AIGC率检测与重写、native speaker级英文表达、学科术语校准——学术文本深度润色引擎：中英文学术论文/摘要/基金申请书全覆盖。核心… |

### 4.8 review（24 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `academic-pre-review-committee` | fused | `review.presubmit` | 由五位资深审稿人组成的"学术预审委员会"，根据用户需求调度对应的审稿人角色进行论文审查。支持全面审稿（依次调度全部五个角色）和指定维度审稿。触发关键词：审稿、预审、论文审查、理论贡献、方法论、文献对话、逻辑链条、主编预筛、desk reject。 |
| `aris-auto-review-loop` | fused | `review.convergence` | Autonomous multi-round research review loop. In Copilot CLI it defaults to the native complementary rubber-duck subagent with host-event model eviden… |
| `aris-auto-review-loop-minimax` | index-only | — | Autonomous multi-round research review loop using MiniMax API. Use when you want to use MiniMax instead of Codex MCP for external review. Trigger wit… |
| `aris-experiment-audit` | index-only | — | Audit experiment integrity before claiming results. Uses cross-model review (external reviewer backend) to check for fake ground truth, score normali… |
| `aris-integrity-forensics` | fused | `review.audit` | Run the Anti-Autoresearch integrity-forensics sweep (span-anchored evidence ledger → GPT auditors propose findings → a rules-only reporter that lists… |
| `aris-kill-argument` | fused | `review.referee` | Two-thread adversarial review: a fresh reviewer constructs the strongest 200-word rejection memo, then a second fresh reviewer defends the paper poin… |
| `aris-paper-claim-audit` | fused | `review.audit` | Zero-context verification that every number, comparison, and scope claim in the paper matches raw result files. Uses a fresh cross-model reviewer wit… |
| `aris-rebuttal` | fused | `review.revise`、`review.rebuttal`、`review.appeal` | Workflow 4: Submission rebuttal pipeline. Parses external reviews, enforces coverage and grounding, drafts a safe text-only rebuttal under venue limi… |
| `aris-research-review` | fused | `review.convergence` | Get a deep critical review of research from a selected reviewer (Codex by default, Gemini, Grok, Claude Code, or manual). Use when user says "review … |
| `aris-resubmit-pipeline` | index-only | — | Workflow 5: orchestrate a text-only resubmit of a polished paper to a different venue under hard constraints (no new experiments, no bib edits, no fr… |
| `ars-academic-paper-reviewer` | fused | `review.referee`、`review.report`、`review.revise` | Multi-perspective academic paper review with dynamic reviewer personas. Runs a 5-seat, role-separated review panel (Journal-Fit Reviewer + 3 peer-rev… |
| `ars-academic-pipeline` | index-only | — | Orchestrator for the full academic research pipeline: research -> write -> integrity check -> review -> revise -> re-review -> re-revise -> final int… |
| `nature-paper-card` | fused | `review.audit` | Build a structured deep-reading Paper Card for one scientific paper, analysing methods, experiment-to-claim evidence, limitations, and research ideas… |
| `nature-response` | fused | `review.revise`、`review.rebuttal`、`review.appeal` | Draft, audit, or revise responses to peer review, revision cover letters, and marked-manuscript or LaTeX revision packages. Use for 审稿意见回复、逐点回复、返修信、 … |
| `nature-reviewer` | fused | `review.presubmit`、`review.report`、`review.selfcheck` | Provide evidence-grounded mock peer review of scientific manuscripts or excerpts, covering significance, validity, and major/minor concerns. Use for … |
| `paper-audit` | fused | `review.presubmit`、`review.audit`、`review.selfcheck` | Reviewer-style audit and submission gate for academic papers in .tex, .typ, or .pdf. Use for peer-review critique, readiness/gate decisions, blocker … |
| `peer-review` | fused | `review.report`、`review.selfcheck` | Prepares evidence-bounded, constructive peer-review drafts and structured manuscript assessments. Supports authorized review of scientific manuscript… |
| `pre-submission-reviewer` | fused | `review.presubmit` | Runs a pre-submission review of a technical paper across five dimensions: macro logic, writing details, English grammar, LaTeX formatting, and figure… |
| `rebuttal-guidance` | fused | `review.rebuttal` | Provides actionable peer-review rebuttal guidance (not full rebuttal prose) using conditional persuasion P(Z\|X,Y): match reviewer mindset X, recomme… |
| `review-pap` | fused | `review.referee` | Run a 6-agent pre-submission review of a pre-analysis plan (PAP) for a specified registration target or journal |
| `review-paper` | fused | `review.referee` | Run a 7-agent pre-submission referee report for an academic paper targeting a specified journal, with a verification pass that removes wrong and marg… |
| `review-paper-light` | fused | `review.presubmit`、`review.selfcheck`、`review.convergence` | Run a fast 2-agent pre-submission check for an economics paper — focuses on contribution, identification, and causal overclaiming. Completes in ~1 mi… |
| `scholar-ethics` | index-only | — | Research ethics toolkit for social scientists. Covers (1) AI tool data privacy audit — document and report how data was handled when using tools like… |
| `scientific-critical-thinking` | fused | `review.referee`、`review.report` | Evaluates scientific claims and evidence quality. Applies to experimental design validity, biases and confounders, statistical interpretation, eviden… |

### 4.9 slides（34 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `论文汇报PPT制作` | fused | `slides.journal-club`、`slides.deck-system`、`slides.consistency` | 当用户需要为学术论文（中文/英文、量化/质性均可）生成组会文献汇报PPT时使用此技能。触发词包括：文献汇报、组会PPT、学术PPT、论文汇报、生成PPT、毕业论文答辩PPT、开题报告PPT、make a presentation for this paper、create slides for m… |
| `alice-ppt-generator` | index-only | — | 根据主题与结构化内容自动生成专业 PPT 报告，支持标题页、目录、章节页、图文排版与结论总结，适用于汇报、方案说明和项目复盘。 |
| `arf-explorable-pptx` | fused | `slides.conference-defense`、`slides.speaker-notes` | Build a PowerPoint (.pptx) slide deck in the explorable-explanation style (Nicky Case) — one idea per frame, assertion titles, a concrete running exa… |
| `aris-paper-poster` | deprecated | — | DEPRECATED — superseded by /paper-poster-html. Kept only as a redirect for muscle memory; do not use for new posters. |
| `aris-paper-poster-html` | out-of-scope | — | DEFAULT poster pipeline — build an academic conference poster (ICML/NeurIPS/ICLR/CVPR/...) as a single HTML/CSS file with measurement-driven hard gat… |
| `aris-paper-slides` | fused | `slides.conference-defense`、`slides.speaker-notes`、`slides.consistency` | Generate conference presentation slides (beamer LaTeX → PDF + editable PPTX) from a compiled paper, with speaker notes and full talk script. Use when… |
| `aris-paper-talk` | fused | `slides.journal-club` | End-to-end conference talk pipeline: paper → slide outline → Beamer + PPTX → per-page polish → assurance checks (claim / citation / anonymity) → fina… |
| `aris-slides-polish` | fused | `slides.auto-build` | Per-page Codex review + targeted python-pptx / Beamer fixes for academic talk slides. Use AFTER /paper-slides (or any externally generated PPTX/Beame… |
| `codex-ppt` | deprecated | — | Generate visually unified image-based PPT/PPTX decks from articles, reports, papers, notes, or outlines. |
| `dashi-ppt` | fused | `slides.web-deck` | 制作 PPT、演示文稿、幻灯片、汇报材料时使用。Dashi PPT 基于预置视觉主题组合页面,生成可离线打开、可在浏览器编辑的 HTML 演示,支持导出 PPTX / PDF 文件。 |
| `elegant-ppt-builder` | fused | `slides.deck-system`、`slides.auto-build` | This skill should be used when the user wants to create a beautiful, visually-rich PowerPoint deck. It generates .pptx files with complex visual elem… |
| `explorable-beamer` | index-only | — | Build a LaTeX beamer slide deck in the explorable-explanation style (Nicky Case) — one idea per frame, assertion titles, a concrete running example, … |
| `explorable-deck` | index-only | — | Build a Quarto reveal.js slide deck in the explorable-explanation style (Nicky Case) — one idea per slide, assertion titles, a concrete running examp… |
| `frontend-slides` | fused | `slides.web-deck` | Create stunning, animation-rich HTML presentations from scratch or by converting PowerPoint files. Use when the user wants to build a presentation, c… |
| `guizang-ppt-skill` | deprecated | — | 生成横向翻页网页 PPT（单 HTML 文件），含 WebGL 背景、章节幕封、数据大字报、图片网格等模板。提供两种风格：① "电子杂志 × 电子墨水"（衬线 + 流体背景 + 暖色） ② "瑞士国际主义"（无衬线 + 网格点阵 + IKB/柠檬黄/柠檬绿/安全橙高亮）。当用户需要制作分享 / 演… |
| `html-ppt` | fused | `slides.speaker-notes`、`slides.web-deck` | HTML PPT Studio — author professional static HTML presentations in many styles, layouts, and animations, all driven by templates. Use when the user a… |
| `huashu-design` | fused | `slides.deck-system` | 花叔Design——用HTML做高保真原型、幻灯片、动画、可视化与专家评审。任何新设计100%先出三个方向初稿给用户选（指定风格/品牌也不豁免），选定后才执行。触发词：做原型、PPT、幻灯片、动画、设计风格、评审、做个HTML页面、UI mockup、导出MP4/GIF、做个好看的。生产级Web … |
| `latex-defense-zh` | fused | `slides.conference-defense` | Chinese thesis defense deck builder for existing XeLaTeX PhD or master thesis repositories. Extracts chapters, figures, equations, tables and publica… |
| `latex-posters` | out-of-scope | — | Creates research posters in LaTeX using beamerposter, tikzposter, or baposter. Use for conference posters, academic presentations, multi-column scien… |
| `nature-image2ppt` | fused | `slides.figure-refit` | Reconstruct slide images, screenshots, scanned PDFs, or image-only PPTX files as object-level editable PowerPoint. Use for 图片转可编辑PPT、截图还原PPT and diag… |
| `nature-paper2ppt` | fused | `slides.journal-club`、`slides.consistency` | Create or improve a Chinese academic PPTX from a scientific paper or research reading notes, with source figures and speaker notes. Use for 论文做PPT、文献… |
| `paper-slide-deck` | fused | `slides.figure-refit`、`slides.web-deck` | Generate professional slide deck images from academic papers and content. Creates comprehensive outlines with style instructions, auto-detects figure… |
| `pathml` | out-of-scope | — | Supports local computational pathology research with PathML: slide loading and tiling, preprocessing and QC, h5path storage, multiplex quantification… |
| `ppt-beautify` | deprecated | — | 美化现有PPT中的页面，调整字体、配色、版式和视觉层级。适用于PPT美化、PPT排版。美图设计室提供。当用户需要“PPT美化”或描述中的等价能力时使用。当前对话已完成 PPT 时，用户要求导出、下载、获取 PPT 文件或可编辑版本也必须使用本 Skill。 |
| `ppt-design` | deprecated | — | 根据文字、数据或参考图生成可编辑PPT，完成信息整理与页面设计。适用于PPT设计、汇报页制作。美图设计室提供。当用户需要“PPT设计”或描述中的等价能力时使用。当前对话已完成 PPT 时，用户要求导出、下载、获取 PPT 文件或可编辑版本也必须使用本 Skill。 |
| `ppt-design-skill` | fused | `slides.deck-system`、`slides.auto-build` | Design, generate, review, and revise editable PowerPoint presentations through a rigorous brief-to-PNG workflow using the public pptx-designer Python… |
| `ppt-image-first` | deprecated | — | Build presentation plans for PPT / slides / decks through a conversation-first workflow, then propose multiple visual directions with preview images … |
| `ppt-master` | fused | `slides.auto-build` | AI-driven presentation workflow for generating editable PPTX decks and slides, reconstructing page visuals, creating reusable Brand/Style/Layout/Deck… |
| `pptx` | fused | `slides.deck-system`、`slides.figure-refit`、`slides.speaker-notes`、`slides.consistency` | Use this skill any time a .pptx file is involved in any way — as input, output, or both. This includes: creating slide decks, pitch decks, or present… |
| `pptx-generator` | fused | `slides.auto-build` | 专业 PPT 生成器。11 种幻灯片类型、5 套配色、图表/表格/时间线/图片支持。JSON 驱动，生成标准可编辑 PPTX。PPT、幻灯片、演示文稿、PowerPoint。 |
| `pptx-posters` | out-of-scope | — | Creates and audits editable scientific posters in macro-free PowerPoint (.pptx) from author-approved local content and assets. Used when the requeste… |
| `scientific-slides` | fused | `slides.conference-defense`、`slides.figure-refit` | Builds slide decks and presentations for research talks. Used for making PowerPoint slides, conference presentations, seminar talks, research present… |
| `slidep-pptx-notes` | fused | `slides.speaker-notes` | 为 slidep 生成的 PPTX 注入真实 PowerPoint 备注区讲稿（speaker notes）。解决 slidep notes 属性不生成 notesSlides part、zip 级 OOXML 注入后 python-pptx 读不到、descr 双重转义三大问题。触发词：PPT … |
| `slides` | deprecated | — | Create strategic HTML presentations with Chart.js, design tokens, responsive layouts, copywriting formulas, and contextual slide strategies. |

### 4.10 stats（34 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `aris-analyze-results` | out-of-scope | — | Analyze ML experiment results, compute statistics, generate comparison tables and insights. Use when user says "analyze results", "compare", or needs… |
| `clinical-decision-support` | index-only | — | Prepares and validates research-only clinical decision-support evaluation, evidence-profile, cohort, survival, biomarker/model, privacy, and governan… |
| `data-analysis-pro` | deprecated | — | End-to-end data analysis assistant. Covers data processing, insight generation, report writing, and data visualization workflows. Always approaches t… |
| `estimate-analysis` | index-only | — | Estimate treatment effects and contrasts from fitted models: compute marginal means, pairwise and custom contrasts, effect sizes with confidence inte… |
| `exploratory-data-analysis` | fused | `stats.baseline`、`stats.clean` | Performs bounded, local exploratory analysis of explicitly supported scientific files. Supports redacted CSV/TSV/JSON profiles; optional NumPy, HDF5,… |
| `fda-database` | out-of-scope | — | Query openFDA API for drugs, devices, adverse events, recalls, regulatory submissions (510k, PMA), substance identification (UNII), for FDA regulator… |
| `ima-lit-meta-ppt` | fused | `stats.meta` | 从 IMA 知识库批量获取文献，提取图表与结构化数据，执行自实现 Meta 分析，产出中文综述、Excel 文献清单与科研汇报 PPT。适用于"基于我的知识库写综述/做 meta 分析/做汇报 PPT"类任务。 |
| `local-r-clinical-stats` | fused | `stats.clean` | 直接调用本机已安装的 R 4.5.2 执行临床科研统计与绘图（不是生成代码给人跑，而是自己跑完并把统计结果与统计图交付）。本机 R 有一个隐蔽的 locale 阻断点必须先处理，否则 R 完全无法加载任何包。触发场景：需要用 R 做描述性统计、基线表（tableone/gtsummary）、组间比… |
| `nature-statistics` | fused | `stats.twogroup`、`stats.reportaudit` | Audit or improve manuscript statistical reporting, including experimental units, replication, uncertainty, tests, and figure statistics. Use for 统计审查… |
| `pkpd-modeling` | index-only | — | Pharmacokinetic and pharmacodynamic modelling and simulation - non-compartmental analysis, compartmental and population PK, PK/PD and exposure-respon… |
| `pymc` | index-only | — | Builds and checks Bayesian models with PyMC, including hierarchical models, NUTS MCMC, variational inference, mutable-data predictions, posterior pre… |
| `r-aging-cohort-databases` | fused | `stats.baseline`、`stats.regression`、`stats.survival`、`stats.survey`、`stats.missing` | 七大老年数据库（HRS 家族 + CHARLS）数据挖掘 R 语言实战技能。覆盖公共老年队列数据的获取与注册、Harmonized 数据（跨库可比变量体系）的使用、CHARLS 原始数据（.dta）与 Codebook 对照、变量构建与编码表核查，以及全套统计分析流程：tableone 基线差异、… |
| `r-clinical-prediction-model` | fused | `stats.survival`、`stats.prediction`、`stats.diagnostic`、`stats.missing`、`stats.power` | 临床预测模型（诊断模型 / 预后模型）R 语言全流程实战技能。覆盖：数据质量核查（含"0 值实为缺失码"陷阱）、建模人群与验证人群拆分、单因素/多因素变量筛选（含 Lasso）、Logistic 与 Cox 建模、列线图（诊断概率 / 中位生存时间 / 1-3-5 年生存率 / 动态交互式 / 反… |
| `r-machine-learning-interpretability` | fused | `stats.prediction`、`stats.interpret` | 临床机器学习建模与可解释性研究（R 语言）实战技能。覆盖二分类 8 模型（Logistic / 决策树 / 随机森林 / XGBoost / LightGBM / KNN / SVM / 神经网络）与生存数据 6 模型（RSF / CoxBoost / survivalsvm / GBM / La… |
| `r-medical-research-master` | fused | `stats.mr`、`stats.corr`、`stats.reportaudit` | R 语言医学统计与科研全流程总纲技能（九大领域一体化总入口）。当用户提出任何医学统计、临床科研数据分析、论文图表制作、科研绘图、统计方法选择、代码排错需求时，先加载本技能以定位应调用的子技能：临床预测模型 / 机器学习与可解释性 / 孟德尔随机化 / 七大老年数据库 / 倾向得分方法 / 网络药理… |
| `r-medical-stats` | fused | `stats.baseline`、`stats.twogroup`、`stats.multigroup`、`stats.trajectory`、`stats.regression`、`stats.survival`、`stats.prediction`、`stats.interpret`、`stats.psm`、`stats.diagn… | R 语言医学统计与科研绘图通用引擎（双模式）。模式A【直接执行】：自动完成环境自检、读取用户数据、按需求执行统计分析并输出投稿级别的统计图与统计表，统计图默认交付可编辑 SVG（文本保持为 <text> 元素，可在 Illustrator/Inkscape 中改字号、改颜色、改标注）。模式B【生成… |
| `r-mendelian-randomization` | fused | `stats.mr` | 孟德尔随机化（Mendelian Randomization）R 语言全流程实战技能。覆盖两样本 MR 标准流程（暴露/结局数据读取、p<5e-8 筛选、LD clump、等位基因协调 harmonise_data、IVW/MR-Egger/加权中位数/加权众数估计、OR 转换）、四层水平多效性检… |
| `r-nhanes-analysis` | fused | `stats.regression`、`stats.survey` | NHANES（美国国家健康与营养调查）数据挖掘 R 语言实战技能。覆盖复杂抽样权重的正确处理（svydesign + options(survey.lonely.psu="adjust") + nest=TRUE + 权重变量选择 + 多周期合并权重除以周期数）、加权描述与检验（svymean/s… |
| `r-propensity-score-methods` | fused | `stats.psm` | 倾向得分方法（Propensity Score Methods）R 语言全流程实战技能。覆盖混杂偏倚的识别与应对体系、反事实框架与潜在结局、倾向得分的计算与四大用法（PSM 匹配 / PS 分层 / IPTW 加权 / PS 作为协变量回归）、Robins 与 Hernán 两种权重公式、ATT/… |
| `r-real-world-evidence` | fused | `stats.psm`、`stats.survey` | 真实世界研究（RWE）R 语言实战技能。覆盖倾向得分匹配与加权的进阶方法：cobalt 平衡性诊断（love.plot 以 SMD<0.1 为阈值、bal.plot 重叠性检查）、重叠加权 Overlap Weighting（PSweight，估计 ATO、天然规避极端权重、报告 ESS）、克隆删… |
| `r-trajectory-models` | fused | `stats.multigroup`、`stats.trajectory` | 纵向数据轨迹模型（组基轨迹模型 GBTM / 潜类别增长模型 LCGM / 多变量轨迹 GBMTM）R 语言实战技能。覆盖宽转长的多变量多时间点整形（pivot_longer + .value + names_pattern）、gbmt 包与 lcmm 包两条技术路线、模型选择的四项核心指标（AI… |
| `relsa-severity-assessment` | index-only | — | Supports multivariate severity assessment and exploratory endpoint-time score forecasting for laboratory animal studies using the RELSA (RELative Sev… |
| `scholar-code-review` | fused | `stats.clean` | Systematic multi-agent code review of all analysis scripts produced in a project. 6 specialized agents review for: (1) correctness & logic errors, (2… |
| `scholar-eda` | fused | `stats.baseline`、`stats.trajectory`、`stats.missing` | Conduct exploratory data analysis (EDA) before hypothesis testing. Run when the user has a dataset and needs to load data, build the analytic sample,… |
| `scholar-init` | out-of-scope | — | Initialize a new research project directory for open-scholar-skill. Creates the standard layout (data/raw, data/interim, data/processed, materials, o… |
| `scholar-ling` | out-of-scope | — | Design and analyze studies in sociolinguistics, language variation, acoustic phonetics, discourse analysis, language contact, and computational lingu… |
| `scholar-safety` | fused | `stats.clean` | Real-time data privacy and leakage protection layer for AI-assisted research. Before any file is read by Claude Code and transmitted to Anthropic's A… |
| `scikit-learn` | fused | `stats.interpret`、`stats.diagnostic` | Supports machine learning in Python with scikit-learn. Applies when working with supervised learning (classification, regression), unsupervised learn… |
| `scikit-survival` | fused | `stats.survival`、`stats.prediction` | Builds, evaluates, and audits right-censored or competing-risk survival workflows with scikit-survival, including leakage-safe preprocessing, model s… |
| `shap` | fused | `stats.interpret` | Explain and audit machine-learning predictions with SHAP. Use for selecting SHAP explainers and maskers, computing and validating feature attribution… |
| `statistical-analysis` | fused | `stats.twogroup`、`stats.multigroup`、`stats.diagnostic`、`stats.meta`、`stats.power`、`stats.corr` | Guided statistical analysis for research data - test selection, assumption checking, effect sizes, power analysis, Bayesian alternatives, and APA-for… |
| `statistical-power` | index-only | — | Calculates sample sizes and statistical power for study planning. Applies when someone asks "how many subjects/samples/replicates do I need", wants a… |
| `statsmodels` | fused | `stats.multigroup`、`stats.regression`、`stats.survey` | Fits and diagnoses Python statistical models including OLS, GLM, discrete and mixed models, ARIMA and SARIMAX. Supports coefficient inference, margin… |
| `umap-learn` | out-of-scope | — | Applies UMAP-learn to nonlinear dimensionality reduction, 2D/3D embeddings, clustering preprocessing, supervised or semi-supervised UMAP, DensMAP, Al… |

### 4.11 toolbox（181 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `13c-metabolic-flux` | index-only | — | Estimates intracellular metabolic fluxes from steady-state carbon-13 isotope-tracing measurements using validated atom maps, mfapy isotope simulation… |
| `aeon` | index-only | — | This skill should be used for time series machine learning tasks including classification, regression, clustering, forecasting, anomaly detection, se… |
| `airs-academic-plotting` | index-only | — | Generates publication-quality figures for ML papers from research context. Given a paper section or description, extracts system components and relat… |
| `airs-ara-compiler` | index-only | — | Compiles any research input — PDF papers, GitHub repositories, experiment logs, code directories, or raw notes — into a complete Agent-Native Researc… |
| `airs-ara-research-manager` | index-only | — | Records research provenance as a post-task epilogue, scanning conversation history at the end of a coding or research session to extract decisions, e… |
| `airs-ara-rigor-reviewer` | index-only | — | Performs ARA Seal Level 2 semantic epistemic review on Agent-Native Research Artifacts, scoring six dimensions (evidence relevance, falsifiability, s… |
| `airs-autoresearch` | index-only | — | Orchestrates end-to-end autonomous AI research projects using a two-loop architecture. The inner loop runs rapid experiment iterations with clear opt… |
| `airs-brainstorming-research-ideas` | index-only | — | Guides researchers through structured ideation frameworks to discover high-impact research directions. Use when exploring new problem spaces, pivotin… |
| `airs-creative-thinking-for-research` | index-only | — | Applies cognitive science frameworks for creative thinking to CS and AI research ideation. Use when seeking genuinely novel research directions by le… |
| `airs-experiment-tracking-swanlab` | index-only | — | Provides guidance for experiment tracking with SwanLab. Use when you need open-source run tracking, local or self-hosted dashboards, and lightweight … |
| `airs-ml-paper-writing` | index-only | — | Write publication-ready ML/AI papers for NeurIPS, ICML, ICLR, ACL, AAAI, COLM. Use when drafting papers from research repos, structuring arguments, v… |
| `airs-ml-training-recipes` | index-only | — | Battle-tested PyTorch training recipes for all domains — LLMs, vision, diffusion, medical imaging, protein/drug discovery, spatial omics, genomics. C… |
| `airs-mlflow` | index-only | — | Track ML experiments, manage model registry with versioning, deploy models to production, and reproduce experiments with MLflow - framework-agnostic … |
| `airs-presenting-conference-talks` | index-only | — | Generates conference presentation slides (Beamer LaTeX PDF and editable PPTX) from a compiled paper with speaker notes and talk script. Use when prep… |
| `airs-pytorch-lightning` | index-only | — | High-level PyTorch framework with Trainer class, automatic distributed training (DDP/FSDP/DeepSpeed), callbacks system, and minimal boilerplate. Scal… |
| `airs-systems-paper-writing` | index-only | — | Comprehensive guide for writing systems papers targeting OSDI, SOSP, ASPLOS, NSDI, and EuroSys. Provides paragraph-level structural blueprints, writi… |
| `airs-tensorboard` | index-only | — | Visualize training metrics, debug models with histograms, compare experiments, visualize model graphs, and profile performance with TensorBoard - Goo… |
| `airs-weights-and-biases` | index-only | — | Track ML experiments with automatic logging, visualize training in real-time, optimize hyperparameters with sweeps, and manage model registry with W&… |
| `analytical-method-validation` | index-only | — | Plans, executes, and documents validation, verification, and transfer of analytical procedures under the governing framework - ICH Q2(R2) and Q14, US… |
| `anndata` | index-only | — | Handles annotated matrices in single-cell analysis, .h5ad and Zarr files, and integration with the scverse ecosystem. This is the data format skill—f… |
| `arbor` | index-only | — | Applies Arbor Hypothesis Tree Refinement to research artifacts with repeatable evaluators, including model training, agent harnesses, data synthesis … |
| `arboreto` | index-only | — | Infers candidate gene regulatory networks from bulk or single-cell expression data using AertsLab Arboreto GRNBoost2 and GENIE3. Use for transcriptio… |
| `arf-audit-analysis` | index-only | — | Adversarially audit changed analysis code against a base ref, hunting for correctness errors in sample construction, merges, variable construction, s… |
| `aris-dse-loop` | index-only | — | Autonomous design space exploration loop for computer architecture and EDA. Runs a program, analyzes results, tunes parameters, and iterates until ob… |
| `aris-experiment-bridge` | index-only | — | Workflow 1.5: Bridge between idea discovery and auto review. Reads EXPERIMENT_PLAN.md, implements experiment code, deploys to GPU, collects initial r… |
| `aris-experiment-queue` | index-only | — | SSH job queue for multi-seed/multi-config ML experiments with OOM-aware retry, stale-screen cleanup, and wave-transition race prevention. Use when us… |
| `aris-feishu-notify` | index-only | — | Send notifications to Feishu/Lark. Internal utility used by other skills, or manually via /feishu-notify. Use when user says "发飞书", "notify feishu", … |
| `aris-interview-cheatsheet` | index-only | — | Generate a long-form Chinese interview-prep cheat sheet on a specific ML/LLM topic — formulas with derivations, from-scratch PyTorch code, comparison… |
| `aris-lean-formalize` | index-only | — | Develop and verify a mathematical proof in Lean, continue an incomplete Lean project, or audit whether it proves the original statement. Connect actu… |
| `aris-meta-optimize` | index-only | — | Analyze ARIS usage logs and propose optimizations to SKILL.md files, reviewer prompts, and workflow defaults. Outer-loop harness optimization inspire… |
| `aris-monitor-experiment` | index-only | — | Monitor running experiments, check progress, collect results. Use when user says "check results", "is it done", "monitor", or wants experiment output. |
| `aris-proof-checker` | index-only | — | Rigorous mathematical proof verification and fixing workflow. Reads a LaTeX proof, identifies gaps via cross-model review (external reviewer backend,… |
| `aris-qzcli` | index-only | — | Manage GPU compute jobs on the Qizhi (启智) platform using qzcli — a kubectl-style CLI tool. Use when user says "qzcli", "启智平台", "submit job", "stop jo… |
| `aris-research-implement-feature` | index-only | — | Build a working artifact from a plain "implement X for me" request: a running end-to-end spine first, then one feature per rung, with every under-det… |
| `aris-research-pipeline` | index-only | — | Full end-to-end research pipeline: from a broad research direction through idea discovery, experiments, and review all the way to a polished paper PD… |
| `aris-research-wiki` | index-only | — | Persistent research knowledge base that accumulates papers, ideas, experiments, claims, and their relationships across the entire research lifecycle.… |
| `aris-run-experiment` | index-only | — | Deploy and run ML experiments on local, remote, Vast.ai, or Modal serverless GPU. Use when user says "run experiment", "deploy to server", "跑实验", or … |
| `aris-serverless-modal` | index-only | — | Run GPU workloads on Modal — training, fine-tuning, inference, batch processing. Zero-config serverless: no SSH, no Docker, auto scale-to-zero. Use w… |
| `aris-system-profile` | index-only | — | Profile a target (script, process, GPU, memory, interconnect) for performance analysis. Use when user says "profile", "benchmark", "bottleneck", or w… |
| `aris-training-check` | index-only | — | Periodically check WandB metrics during training to catch problems early (NaN, loss divergence, idle GPUs). Avoids wasting GPU hours on broken runs. … |
| `aris-vast-gpu` | index-only | — | Rent, manage, and destroy GPU instances on vast.ai. Use when user says "rent gpu", "vast.ai", "rent a server", "cloud gpu", or needs on-demand GPU wi… |
| `aris-web-debug-search` | index-only | — | Search GitHub, Stack Exchange, Chinese technical communities, official documentation, and general developer web sources for software errors, compatib… |
| `aris-wiki-enrich` | index-only | — | Fill in the per-paper TODO sections of research-wiki/papers/<slug>.md pages that literature-ingest skills leave as bare scaffolds. Use when user says… |
| `astropy` | index-only | — | Core Python library for astronomy and astrophysics workflows that need Astropy APIs, including units/quantities, coordinates, FITS I/O, tables, time … |
| `autoskill` | out-of-scope | — | Analyzes user-requested Screenpipe history windows to detect repeated research workflows, match existing scientific skills, and stage new skill draft… |
| `bids` | index-only | — | Organize, validate and convert neuroimaging datasets to the Brain Imaging Data Structure (BIDS) layout, including sidecar JSON metadata, event files,… |
| `biopython` | index-only | — | Provides Biopython workflows for sequence manipulation, file parsing (FASTA/GenBank/PDB), phylogenetics, and programmatic NCBI/PubMed access (Bio.Ent… |
| `bioservices` | index-only | — | Provides a Python interface to bioinformatics services including UniProt, KEGG, ChEMBL, Reactome, QuickGO, and UniChem. Used for cross-database prote… |
| `bulk-rnaseq` | index-only | — | Prepares bulk RNA-seq FASTQ, Salmon, STAR or featureCounts output for gene-level differential expression. Covers nf-core/rnaseq and standalone quanti… |
| `cantera` | index-only | — | Runs Cantera homogeneous chemical reactors and evaluates ignition delay with mechanism provenance, conservation checks, and numerical refinement. Use… |
| `cellprofiler` | index-only | — | Runs reproducible CellProfiler microscopy pipelines for nuclear segmentation, cell counts, and per-object fluorescence measurements. Supports image/c… |
| `cellxgene-census` | index-only | — | Queries the CZ CELLxGENE Census programmatically for versioned public single-cell and spatial transcriptomics data. Use when you need population-scal… |
| `cirq` | index-only | — | Google quantum computing framework. Use when targeting Google Quantum AI hardware, designing noise-aware circuits, or running quantum characterizatio… |
| `clinical-decision-copilot` | index-only | — | 临床诊疗思路助手。当用户给出症状、体征、化验或影像结果，需要「下一步查什么 / 怎么判读 / 用什么药 / 处方怎么写（含剂量、频次、静脉输液速度、微量泵如何配置与泵速）/ 要不要手术 / 要不要做侵入性检查 / 怎么监测 / 何时升级降级」时使用。**核心内容层是 skill 自带的「诊疗知识模… |
| `consciousness-council` | index-only | — | Structures a multi-perspective council exercise for decisions, research trade-offs, and creative challenges. Simulates thinking archetypes, separates… |
| `dask` | index-only | — | Scales pandas, NumPy, and custom Python research workflows beyond memory or across clusters with Dask. Covers DataFrames, Arrays, Bags, Futures, chun… |
| `datalad` | index-only | — | Retrieves, versions, and publishes scientific datasets with DataLad and git-annex, and captures computational provenance with datalad run, rerun, and… |
| `datamol` | index-only | — | Pythonic wrapper around RDKit with simplified interface and sensible defaults. Preferred for standard drug discovery including SMILES parsing, standa… |
| `deepchem` | index-only | — | Builds molecular property prediction and MoleculeNet workflows with DeepChem, including SMILES featurization, scaffold or grouped holdouts, masked la… |
| `deepspot-m` | index-only | — | Generates transcriptome-wide virtual spatial transcriptomics from H&E histology with DeepSpot-M. Used for predicted log1p-CPM expression from 224x224… |
| `deeptools` | index-only | — | NGS analysis toolkit. BAM to bigWig conversion, QC (correlation, PCA, fingerprints), heatmaps/profiles (TSS, peaks), for ChIP-seq, RNA-seq, ATAC-seq … |
| `denario` | index-only | — | Multiagent AI system for scientific research assistance that automates research workflows from data analysis to publication. This skill should be use… |
| `diffdock` | index-only | — | Predicts protein-small-molecule binding poses with DiffDock and DiffDock-L from PDB or sequence plus SMILES/SDF/MOL2. Covers batch docking, pose tria… |
| `duckdb-attach-db` | index-only | — | Attach a DuckDB database file for use with /duckdb-skills:query. Explores the schema (tables, columns, row counts) and writes a SQL state file so sub… |
| `duckdb-convert-file` | index-only | — | Convert any data file to another format: CSV, Parquet, JSON, Excel, GeoJSON, and more. Use when the user says "convert to parquet", "save as xlsx", "… |
| `duckdb-docs` | index-only | — | Search DuckDB and DuckLake documentation and blog posts. Returns relevant doc chunks for a question or keyword using full-text search against a local… |
| `duckdb-install-duckdb` | index-only | — | Install or update DuckDB extensions. Each argument is either a plain extension name (installs from core) or name@repo (e.g. magic@community). Pass --… |
| `duckdb-query` | index-only | — | Run SQL queries against the attached DuckDB database or ad-hoc against files. Accepts raw SQL or natural language questions. Uses DuckDB Friendly SQL… |
| `duckdb-read-file` | index-only | — | Read any data file (CSV, JSON, Parquet, Avro, Excel, spatial, SQLite) or remote URL (S3, HTTPS). Use when user references a data file, asks "what's i… |
| `duckdb-read-memories` | index-only | — | Query local memory and session archives with DuckDB SQL: scan Parquet/JSON exports, join across experiments, and answer questions about past runs wit… |
| `duckdb-s3-explore` | index-only | — | Explore and query data on S3, Cloudflare R2, GCS, MinIO, or any S3-compatible storage. Use when the user mentions an s3://, r2://, gs://, or gcs:// U… |
| `duckdb-spatial` | index-only | — | Answer questions about spatial data using DuckDB. Use when the user mentions locations, coordinates, lat/lng, distances, maps, addresses, "near", "wi… |
| `environment-setup` | index-only | — | Use when Python environment setup is needed for data visualization or conda installation is required |
| `esm` | index-only | — | Uses the Biohub esm Python SDK for ESM3 protein generation, ESMC embeddings, and ESMFold2 all-atom folding. Applies to local model inference and Bioh… |
| `etetoolkit` | index-only | — | Analyzes, manipulates, compares, annotates, and visualizes phylogenetic or other hierarchical trees with ETE 4. Supports Newick/Nexus tree I/O, topol… |
| `experiment-results-planning` | index-only | — | Use when designing experiments, result tables, mock planning data, evaluation protocols, or results sections before real data are final |
| `fictiv` | out-of-scope | — | Operates Fictiv (app.fictiv.com), the on-demand manufacturing platform, end to end in the user's browser. Covers uploading CAD parts, configuring pro… |
| `flowio` | index-only | — | Reads, inspects, and writes Flow Cytometry Standard (FCS) 2.0, 3.0, and 3.1 files with FlowIO. Use for low-level FCS metadata and channel inspection,… |
| `flowkit` | index-only | — | Analyzes flow cytometry data with FlowKit, including spillover compensation, logicle and biexponential transforms, hierarchical gating, GatingML stra… |
| `fluidsim` | index-only | — | Plans, configures, inspects, restarts, and analyzes bounded FluidSim computational-fluid-dynamics simulations with explicit numerical-validity and HP… |
| `geniml` | index-only | — | Supports audited local Geniml genomic-interval workflows: validate BED and universe contracts, plan Region2Vec or scEmbed runs, inspect model/tokeniz… |
| `geomaster` | index-only | — | Supports geospatial research workflows for remote sensing, vector and raster GIS, spatial statistics, terrain and network analysis, and machine learn… |
| `geopandas` | index-only | — | Guidance and local audit tools for Python workflows that directly use GeoPandas GeoSeries, GeoDataFrame, spatial operations, or vector-data I/O. |
| `get-available-resources` | out-of-scope | — | Detects host inventory and effective CPU, memory, disk, scheduler, container, and accelerator limits when a user asks for resource-aware planning or … |
| `gget` | index-only | — | Queries 20+ bioinformatics resources through CLI/Python. Supports quick lookups of gene info, BLAST/BLAT, viral sequence downloads, PDB/mmCIF structu… |
| `gtars` | index-only | — | Supports Gtars for local genomic interval models and set algebra, overlaps and counts, consensus and coverage, tokenization, fragment processing, and… |
| `histolab` | index-only | — | Extracts and preprocesses whole-slide histology image tiles with Histolab. Use for WSI inspection, tissue masks, random/grid/score-based tile extract… |
| `hugging-science` | index-only | — | Discovers and evaluates scientific datasets, models, methodology posts, and Spaces through the Hugging Science catalog. Used when selecting scientifi… |
| `huggingface-trackio` | index-only | — | Track and visualize ML training experiments with Trackio. Use when logging metrics during training (Python API), firing alerts for training diagnosti… |
| `investigate-first` | index-only | — | Diagnose ambiguous failures before editing. Use for unknown causes, intermittent behavior, performance regressions, or investigations needing evidenc… |
| `iso-13485-certification` | index-only | — | Comprehensive toolkit for preparing ISO 13485 certification documentation for medical device Quality Management Systems. Use when users need help wit… |
| `lab-hardware-cad` | index-only | — | Designs custom laboratory hardware as parametric build123d models and exports fabrication artifacts as STEP, STL, and DXF files - microfluidic chips … |
| `lamindb` | index-only | — | Manages biological datasets and models with LaminDB, including artifact registration, lineage tracking, schema validation, Bionty ontology annotation… |
| `mageck` | index-only | — | Analyzes pooled CRISPR screen FASTQ reads and guide-count matrices with MAGeCK, validates guide libraries and contrasts, measures replicate and libra… |
| `marine-carbonate-chemistry` | index-only | — | Solves seawater carbonate chemistry with PyCO2SYS for chemical oceanography, ocean acidification, and marine carbon-cycle research. Use for paired to… |
| `market-research-reports` | out-of-scope | — | Builds evidence-traceable market research reports and assumption-driven market sizing or forecast scenarios. Use for market definition, industry and … |
| `matchms` | index-only | — | Processes, cleans, compares, and searches tandem mass spectra with matchms. Use for MS/MS file I/O, metadata harmonization, peak filtering, spectral … |
| `matlab` | index-only | — | Builds, reviews, migrates, and plans MATLAB or GNU Octave numerical workflows. Use for arrays, tabular/time data, tests, projects, graphics, MAT file… |
| `medchem` | index-only | — | Applies medicinal chemistry filters for compound triage, using drug-likeness rules (Lipinski, Veber, CNS), structural alert catalogs (PAINS, NIBR, Ch… |
| `modal` | out-of-scope | — | Modal is a serverless cloud platform for running Python on demand, including on-demand GPUs. Use when deploying or serving AI/ML models, running GPU-… |
| `molecular-dynamics` | index-only | — | Runs and analyzes molecular dynamics simulations with OpenMM and MDAnalysis. Sets up protein/small molecule systems, defines force fields, runs energ… |
| `molfeat` | index-only | — | Featurizes small molecules with Molfeat for QSAR/QSPR, chemical similarity, virtual screening, and molecular ML. Covers ECFP/MACCS fingerprints, RDKi… |
| `monarch-database` | index-only | — | Query the Monarch Initiative knowledge graph for disease-gene-phenotype associations across species. Integrates OMIM, ORPHANET, HPO, ClinVar, and mod… |
| `networkx` | index-only | — | Creates, analyzes, and visualizes complex networks and graphs in Python with NetworkX. Use when working with network/graph data structures, computing… |
| `neurokit2` | index-only | — | Builds and audits reproducible NeuroKit2 research workflows for physiological time-series preprocessing, event/interval analysis, multimodal alignmen… |
| `neuropixels-analysis` | index-only | — | Analyzes Neuropixels extracellular recordings end-to-end with SpikeInterface. Covers loading SpikeGLX/Open Ephys/NWB data, preprocessing, drift/motio… |
| `nextflow` | index-only | — | Builds, runs, and debugs Nextflow DSL2 pipelines and nf-core workflows. Use for Nextflow, nf-core, .nf files, nextflow.config, processes/channels/ope… |
| `nmrglue` | index-only | — | Processes calibrated one-dimensional complex NMR free-induction decays with nmrglue into phased spectra, peak candidates, and signed integration regi… |
| `nwb-conversion` | index-only | — | Converts neuroscience acquisition data to Neurodata Without Borders files with NeuroConv and PyNWB, preserves metadata and timebases, checks evidence… |
| `omero-integration` | index-only | — | Inspects and automates microscopy data workflows against OMERO.server with omero-py, BlitzGateway, OMERO CLI, tables, annotations, ROIs, rendering, a… |
| `open-notebook` | index-only | — | Organizes research with the self-hosted Open Notebook alternative to NotebookLM. Supports source ingestion (PDFs, web pages, audio, video, and Office… |
| `openpiv` | index-only | — | Performs Particle Image Velocimetry (PIV) analysis with OpenPIV. Use when extracting velocity fields from PIV image pairs, analyzing fluid dynamics o… |
| `optimize-for-gpu` | index-only | — | GPU-accelerates scientific Python on NVIDIA hardware and verifies that the result is correct and faster. Use for CUDA/GPU optimization; CPU-bound Num… |
| `pacsomatic` | index-only | — | Prepares and launches nf-core/pacsomatic matched tumor-normal PacBio HiFi genomics workflows from unaligned BAM inputs. Supports samplesheet generati… |
| `parallel-web` | index-only | — | Uses Parallel CLI for web search, URL extraction, deep research, structured data enrichment, entity discovery, and recurring web monitoring. Best for… |
| `pathway-enrichment` | index-only | — | Performs pathway and gene-set enrichment analysis on gene lists or ranked gene data and interprets the results. Used when the user has a set of genes… |
| `pennylane` | index-only | — | Builds and differentiates PennyLane quantum circuits, hybrid PyTorch or JAX models, molecular VQE and QAOA workflows. Use for variational quantum alg… |
| `perplexity-search` | index-only | — | Perform AI-powered web searches with real-time information using Perplexity models via LiteLLM and OpenRouter. This skill should be used when conduct… |
| `phylogenetics` | index-only | — | Builds and analyzes phylogenetic trees using MAFFT multiple sequence alignment, IQ-TREE maximum likelihood with ModelFinder and branch support, and F… |
| `pi-agent` | out-of-scope | — | Builds with and operates Pi, the minimal terminal coding harness. Use for installing Pi, configuring providers/models/settings/environment variables,… |
| `polars` | index-only | — | High-performance DataFrame library for Python ETL, analytics, and pandas migration. It supports expression-based data manipulation with lazy query op… |
| `polars-bio` | index-only | — | Performs genomic interval overlap, nearest, merge, coverage, complement and subtraction on Polars DataFrames, and reads or writes BED, VCF, BCF, BAM,… |
| `primer-design` | index-only | — | Designs and audits PCR and RT-qPCR primers with Primer3, explicit thermodynamic conditions, reference-based off-target amplification searches, and tr… |
| `protocolsio-integration` | index-only | — | Reads, validates, and safely exports protocols.io data with current official REST/MCP contracts, or creates non-executing mutation plans. The bundled… |
| `pufferlib` | out-of-scope | — | Version-aware guidance for PufferLib reinforcement-learning environments, vectorization, policies, PuffeRL training, evaluation, and safe checkpoint … |
| `pybamm` | index-only | — | Simulates lithium-ion battery charge, discharge and rest experiments with PyBaMM, records parameter-set provenance, checks mesh and solver sensitivit… |
| `pycalphad` | index-only | — | Computes finite-temperature CALPHAD equilibria, phase fractions, and phase compositions from thermodynamic TDB databases using pycalphad. Use for all… |
| `pydeseq2` | index-only | — | Performs bulk RNA-seq differential expression analysis with PyDESeq2, including count validation, formula designs, explicit contrasts, Wald tests, FD… |
| `pydicom` | index-only | — | Reads, inspects, writes, transforms, and preflights local DICOM datasets and pixel data. Applies to DICOM metadata, transfer syntaxes, compression pl… |
| `pyhealth` | index-only | — | Builds and validates PyHealth clinical machine-learning pipelines for EHR, signals, imaging, and medical codes. Use for PyHealth dataset loading, MIM… |
| `pymatgen` | index-only | — | Analyzes, validates, converts, and transforms materials structures and computed materials data with pymatgen. Use for local phase diagrams, symmetry … |
| `pymoo` | index-only | — | Solves and validates single-, multi-, and many-objective optimization with pymoo, including NSGA-II, NSGA-III, MOEA/D, constraints, Pareto approximat… |
| `pyopenms` | index-only | — | Processes mass spectrometry data with pyOpenMS. Supports proteomics and metabolomics workflows—feature detection, peptide/protein identification, lab… |
| `pysam` | index-only | — | Provides Python/HTSlib workflows for genomic files. Used when reading, querying, filtering, or writing SAM/BAM/CRAM, VCF/BCF, FASTA/FASTQ, or tabix d… |
| `pytdc` | index-only | — | Provides Therapeutics Data Commons workflows through PyTDC for registry discovery, dataset access, task-aware splits, evaluator metrics, benchmark gr… |
| `pytorch-lightning` | index-only | — | Deep learning framework (PyTorch Lightning / lightning package). Organize PyTorch code into LightningModules, configure Trainers for multi-GPU/TPU, i… |
| `qiime2-amplicon` | index-only | — | Processes paired-end 16S amplicon reads into QIIME 2 ASVs and taxonomy with retained artifact provenance. Checks paired FASTQ manifests, primer orien… |
| `qiskit` | index-only | — | Builds, simulates, transpiles, and executes quantum circuits with Qiskit and IBM Quantum Runtime. Use for Qiskit 2.x circuits and operators, V2 Sampl… |
| `qutip` | index-only | — | Simulate and audit closed and open quantum-system models with QuTiP 5, including deterministic, trajectory, steady-state, spectral, and phase-space w… |
| `rare-disease-diagnosis` | index-only | — | 通用疑难病文献诊断专家（覆盖全部临床科室）。结合患者症状、体征、辅助检查提取精准英文医学关键词，检索 PubMed/Google Scholar 等 SCI 数据库，为各科疑难罕见病提供循证鉴别诊断线索，并生成中文文献综述。适用于：任何专科（神经、心血管、呼吸、消化、风湿免疫、血液、内分泌、肾、感… |
| `rdkit` | index-only | — | Cheminformatics toolkit for fine-grained molecular control. SMILES/SDF parsing, descriptors (MW, LogP, TPSA), fingerprints, substructure search, 2D/3… |
| `relion` | index-only | — | Validates and executes RELION single-particle cryo-EM refinement and half-map postprocessing. Supports STAR optics/acquisition checks, particle-stack… |
| `research` | index-only | — | Conduct preliminary research on a topic and generate research outline. For academic research, benchmark research, technology selection, etc. |
| `research-add-fields` | index-only | — | Add field definitions to existing research outline. |
| `research-add-items` | index-only | — | Add items (research objects) to existing research outline. |
| `research-proposal` | index-only | — | Generate academic research proposals for PhD applications. Use when user asks to "write a research proposal", "create PhD proposal", "generate resear… |
| `research-report` | index-only | — | Summarize deep research results into markdown report, cover all fields, skip uncertain values. |
| `rowan` | index-only | — | Rowan is a cloud-native molecular modeling and medicinal-chemistry workflow platform with a Python API. Use for pKa and macropKa prediction, conforme… |
| `scanpy` | index-only | — | Performs Scanpy single-cell RNA-seq QC, normalization, HVG selection, PCA/UMAP/t-SNE, clustering, exploratory marker ranking, pseudobulk preparation,… |
| `scholar-annotate` | index-only | — | Turn unstructured text into validated, structured variables at corpus scale with LLMs: codebook design, dev/gold-set construction, DSPy prompt optimi… |
| `scholar-auto-improve` | index-only | — | Automatic quality auditor and continuous improvement engine for the scholar-skill suite. Four modes: (1) OBSERVE — post-skill output audit (run after… |
| `scholar-collaborate` | index-only | — | Multi-author research collaboration management. Covers CRediT role assignment, task delegation and tracking, co-author communication templates, contr… |
| `scholar-compute` | index-only | — | Design and execute computational social science analyses across 11 modules: text-as-data/NLP (STM, BERTopic, Wordfish, BERT, conText embedding regres… |
| `scholar-knowledge` | index-only | — | User-scoped, cross-project knowledge graph that persists extracted intellectual content (findings, mechanisms, theories, paper relationships) across … |
| `scholar-open` | index-only | — | Implement open science practices for a social science study. Five modes: (1) PREREGISTER — OSF / AsPredicted / EGAP / Registered Reports; secondary-d… |
| `scholar-qual` | index-only | — | Qualitative research methods toolkit for social sciences. Covers codebook development, grounded theory coding (open, axial, selective), Braun & Clark… |
| `scholar-rag` | index-only | — | Build and query a local vector database + GraphRAG over your entire reference library (Zotero or a PDF folder) for literature review. Downloads/locat… |
| `scholar-replication` | index-only | — | Build, document, test, and validate a journal-ready replication package for social science research. Six modes: (1) BUILD — assemble scripts, data, d… |
| `scikit-bio` | index-only | — | Biological data toolkit. Sequence analysis, alignments, phylogenetic trees, diversity metrics (alpha/beta, UniFrac), ordination (PCoA), PERMANOVA, FA… |
| `scvelo` | index-only | — | Performs RNA velocity analysis with scVelo from spliced and unspliced single-cell RNA counts. Fits deterministic or dynamical models, examines gene p… |
| `scvi-tools` | index-only | — | Fits probabilistic models for single-cell omics, including scVI batch integration, scANVI annotation, totalVI CITE-seq, MultiVI RNA/ATAC integration,… |
| `simpy` | index-only | — | Builds, inspects, tests, and analyzes bounded process-based discrete-event simulations with SimPy. Use for event scheduling, resource queues, interru… |
| `stable-baselines3` | index-only | — | Trains and evaluates single-agent reinforcement learning with Stable Baselines3 (PPO, SAC, DQN, TD3, DDPG, A2C), Gymnasium custom environments, vecto… |
| `summarize` | index-only | — | 智能内容摘要工具，支持长文本、文档、网页内容自动摘要，提取核心要点、关键词，支持自定义摘要长度。 |
| `sympy` | index-only | — | Performs exact symbolic mathematics with SymPy for algebra, calculus, equation solving, symbolic linear algebra, physics, and lambdify or LaTeX code … |
| `sync-docs` | index-only | — | Synchronize content across presentation slides, speaker script, and manuscript/paper. Audits for stale references, numbers, citations, and version mi… |
| `tamarind` | index-only | — | Provides access to a collection of open-source molecular design and structural biology tools on the Tamarind Bio platform, via its REST API or MCP se… |
| `tellurium` | index-only | — | Simulates biochemical kinetic models from SBML or Antimony with Tellurium and libRoadRunner, checks model units, compares deterministic parameter per… |
| `tiledbvcf` | index-only | — | Stores and retrieves genomic variant calls with TileDB-VCF. Use for indexed single-sample VCF/BCF ingestion, incremental cohorts, region and sample q… |
| `timesfm-forecasting` | index-only | — | Performs zero-shot time-series forecasting with Google's TimesFM, including regular-grid CSV preparation, quantile forecasts, XReg covariates, and he… |
| `torch-geometric` | index-only | — | Supports PyTorch Geometric (PyG) graph neural networks — node/link/graph classification, message passing (GCN, GAT, GraphSAGE, GIN), heterogeneous gr… |
| `torchdrug` | index-only | — | Builds and troubleshoots TorchDrug 0.2.1 workflows for molecular graphs, property prediction, self-supervised pretraining, molecule generation, retro… |
| `transformers` | out-of-scope | — | Hugging Face Transformers for loading Hub models, running pipeline inference, text generation, and Trainer fine-tuning on NLP, vision, audio, and mul… |
| `treatment-plans` | index-only | — | Formats and structurally validates local treatment-plan documentation after clinical decisions have already been supplied and verified by authorized … |
| `uncertainty-and-units` | index-only | — | Tracks physical units and propagates measurement uncertainty in scientific calculations using pint and uncertainties. Use for unit conversion and dim… |
| `usfiscaldata` | out-of-scope | — | Queries the U.S. Treasury Fiscal Data REST API for federal financial data. No API key required. Use for national debt (Debt to the Penny), Daily Trea… |
| `vaex` | index-only | — | Processes large tabular scientific datasets with Vaex expressions, filtered views, streamed statistics, binned visualizations, and file conversion. U… |
| `waypoint-bio` | index-only | — | Supports work with Outpost Bio's open microbiome foundation models - the Waypoint checkpoints (Waypoint-6m, Waypoint-45m, Waypoint-170m), the Atlas p… |
| `what-if-oracle` | index-only | — | Supports structured what-if scenario analysis for research planning, experimental contingencies, and scientific project decisions. Explores favorable… |
| `xuzhe-research` | index-only | — | 临床与生物医学科研总入口：用一句中文说明任务即可判定该走哪条科研路径（内置 13 项能力，并路由本机 10 个科研仓库共 433 个已装技能），并按中文、表格化、可投稿可汇报的规范产出。触发：文献检索与证据集、选题与设计/样本量/标书、论文审阅与返修回复、中英文撰写与参考文献格式化、润色去 AI … |
| `zarr-python` | index-only | — | Stores and queries chunked N-D scientific arrays with Zarr-Python 3, including codecs, sharding, S3/GCS storage, and NumPy/Dask/Xarray integration. U… |

### 4.12 writing（65 条）

| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |
| --- | --- | --- | --- |
| `aris-auto-paper-improvement-loop` | fused | `writing.paper-workshop` | Autonomously improve a generated paper via GPT-6-Astra xhigh review → implement fixes → recompile, for 2 rounds. Use when user says "改论文", "improve p… |
| `aris-deepxiv` | out-of-scope | — | Search and progressively read open-access academic papers through DeepXiv. Use when the user wants layered paper access, section-level reading, trend… |
| `aris-paper-plan` | fused | `writing.paper-workshop` | Generate a structured paper outline from review conclusions and experiment results. Use when user says "写大纲", "paper outline", "plan the paper", "论文规… |
| `aris-paper-write` | fused | `writing.paper-workshop` | Draft LaTeX paper section by section from an outline. Use when user says "写论文", "write paper", "draft LaTeX", "开始写", or wants to generate LaTeX conte… |
| `aris-paper-writing` | fused | `writing.paper-workshop`、`writing.claim-ledger` | Workflow 3: Full paper writing pipeline that goes from a narrative report to a polished, submission-ready PDF. Use when user says "写论文全流程", "write pa… |
| `aris-proof-orchestrator` | out-of-scope | — | Manage a stateful, run-directory-based proof project: continuation across runs, run-local source bookkeeping, manual GPT Pro handoff packages when a … |
| `aris-proof-writer` | out-of-scope | — | Writes rigorous mathematical proofs for ML/AI theory. Use when asked to prove a theorem, lemma, proposition, or corollary, fill in missing proof step… |
| `aris-render-html` | out-of-scope | — | Render an ARIS Markdown / JSON artifact (IDEA_REPORT, AUTO_REVIEW, KILL_ARGUMENT, PAPER_PLAN, research-wiki state, etc.) into a single-file HTML view… |
| `aris-result-to-claim` | fused | `writing.claim-ledger` | Use when experiments complete to judge what claims the results support, what they don't, and what evidence is still missing. Codex MCP evaluates resu… |
| `aris-writing-systems-papers` | index-only | — | Paragraph-level structural blueprint for 10-12 page systems papers targeting OSDI, SOSP, ASPLOS, NSDI, and EuroSys. Provides page allocation, paragra… |
| `ars-academic-paper` | fused | `writing.blueprint` | 12-agent academic paper writing pipeline. 11 modes (full/plan/outline/revision/revision-coach/abstract/lit-review/format-convert/citation-check/discl… |
| `benchmark-paper-template` | fused | `writing.blueprint` | Structures Benchmark and Evaluation papers using the five-pillar framework (Research Gap, Construction Pipeline, Evaluation Framework, Empirical Find… |
| `bgpt-paper-search` | deprecated | — | Searches BGPT scientific papers by topic or DOI and retrieves claim-level evidence extracted from full text, including experiments, reported statisti… |
| `biomedical-sci-manuscript` | index-only | — | Create SCI manuscript drafts for biomedical Methods/Results material across three study types: bioinformatics, clinical medicine, and basic biomedica… |
| `brainstorming-research` | fused | `writing.thesis` | Use before writing any paper - clarifies paper type, discipline, topic, methodology, and chapter structure through natural dialogue |
| `chinese-medical-paper-writer` | fused | `writing.zh-imrad`、`writing.zh-voice`、`writing.review`、`writing.case-report`、`writing.abstract`、`writing.figure-table`、`writing.discussion`、`writing.citation` | 中文医学期刊论文写作助手（chinese-medical-paper-writer）。中文医学期刊论文（中华医学会系列期刊模板）撰写、润色、参考文献规范化与完整投稿包生成。撰写类任务必须先做"前置问答环节"（篇幅、重点论述内容、参考文献数量质量、目标期刊、作者信息），并充分阅读知识库与网络的相关文… |
| `clinical-reports` | fused | `writing.case-report`、`writing.submission` | Creates safety-bounded draft structures and runs local deterministic checks for clinical case, diagnostic, trial, safety, and aggregate research repo… |
| `clinicaltrials-database` | out-of-scope | — | Query ClinicalTrials.gov via API v2. Search trials by condition, drug, location, status, or phase. Retrieve trial details by NCT ID, export data, for… |
| `cover-letter` | fused | `writing.submission` | Submission cover-letter assistant for existing LaTeX manuscripts. Use to generate, optimize, align-check, preflight, and journal-fit-check cover lett… |
| `evidence-driven-writing` | fused | `writing.evidence` | Use when writing or revising Introduction, Related Work, background, literature synthesis, or any section where references must drive claims |
| `intro-drafter` | fused | `writing.evidence` | Drafts the Introduction prose for a technical paper, guided internally by a six-paragraph flowchart: background and running example, existing limitat… |
| `lab-report-writer` | deprecated | — | Generate complete, template-aware lab reports for any course from experiment task books, related files, report templates, sample finished reports, ra… |
| `latex-paper-en` | index-only | — | English LaTeX assistant for existing .tex journal or conference papers. Use for compile repair, venue formatting, bibliography/citation checks, secti… |
| `latex-thesis-zh` | fused | `writing.thesis` | 中文 LaTeX 学位论文助手，面向已有 .tex 硕博论文工程与学位论文评阅书：编译诊断、GB/T 7714、模板识别、结构/格式/公式断行、术语一致性、逻辑与文献综述、方法/工程应用章、标题优化、去 AI 味、主张前置（自我削弱/免责句后置）检查、单元润色与漂移核对、盲审隐匿、对照学校规范逐项… |
| `literature-monitor-skills` | out-of-scope | — | Monitor when scholarly articles first become visible to readers on official journal or publisher surfaces—such as ASAP, Online First, Early View, Adv… |
| `literature-review` | fused | `writing.review`、`writing.citation` | Conducts systematic, scoping, and narrative literature reviews using PubMed, arXiv, bioRxiv, Semantic Scholar, and other appropriate sources. Use for… |
| `medical-review-writer` | fused | `writing.review` | 专门用于快速完成医学综述的工作流引擎。只要用户需求涉及“写医学综述”“写文献综述”“基于 PubMed 写 review”或类似任务，请直接使用本技能。此版本只保留快速模式：大纲构建 → 主题总检索 → 连续写作 → 章节校验 → 合并定稿 → 引用格式化。 Do NOT trigger for … |
| `nature-academic-search` | out-of-scope | — | Search literature across sources, verify or manage citations, and build MeSH strategies or citation-impact audits. Use for 文献检索、引文核对、参考文献管理、严格他引 and … |
| `nature-data` | fused | `writing.submission` | Draft or audit manuscript Data/Code Availability statements, dataset access routes, repository plans, and FAIR metadata. Use for 数据可用性声明、数据共享、数据仓库选择 … |
| `nature-paper-to-patent` | out-of-scope | — | Turn research papers or inventor materials into evidence-grounded Chinese invention patent drafts and technical disclosures. Use for 技术交底书、专利撰写、现有技术对… |
| `nature-rockmech` | fused | `writing.journal-profile`、`writing.en-sci` | NOT for Nature-portfolio targets. This is an overlay for English-language rock-mechanics and mining-engineering journals (IJRMMS, RMRE, TUST, IJMST, … |
| `nature-shared` | index-only | — | Internal shared-reference support package for installed Nature Skills, including nature-writing, nature-polishing, nature-response, nature-reader, an… |
| `nature-social-science` | index-only | — | 社会科学及相邻学科学术写作与选题论证工作台，覆盖选题构思、文献梳理、论证组织、学术表达四大要素。Use for 找论文题目/研究问题、把兴趣或宽泛主题变成可讨论的研究方向、文献综述与领域版图、区分"研究少"与真正未决的知识问题、设计证据路线与主张边界、新颖性审计与"审稿人2"式攻击、博士/论文可行… |
| `nature-writing` | fused | `writing.en-sci`、`writing.journal-profile`、`writing.discussion` | Draft or restructure scientific manuscript arguments, sections, and initial-submission materials from author-provided evidence. Use for 论文写作、章节起草、论证重… |
| `paper-2-web` | out-of-scope | — | This skill should be used when converting academic papers into promotional and presentation formats including interactive websites (Paper2Web), prese… |
| `paper-checker` | index-only | — | 论文查重与AI率检测工具，支持中文英文论文查重、AI率检测、降重和降AI率处理。用于：(1)上传论文文件进行查重和AI率检测 (2)生成详细的重复率和AI率报告 (3)对高重复率内容进行降重改写 (4)对高AI率内容进行降AI率处理。不需要API key，直接能用。 |
| `paper-orchestration` | fused | `writing.blueprint` | Use when a research-writing task spans multiple sections, medium-sized revisions, full-paper drafting, or repeated quality failures |
| `paper-revision-sop` | fused | `writing.zh-voice` | 学术论文润色修改全流程SOP。从审稿意见解析、论文全息诊断、可视化批注生成、分级改写执行到终审自检的完整闭环。当用户需要根据期刊审稿意见修改论文、需要论文润色、需要去AI味、需要学术写作规范检查时触发。典型触发："修改这篇论文""根据审稿意见润色""去AI味""按期刊要求压缩字数""帮我看看这篇论… |
| `paper-writer` | fused | `writing.zh-imrad`、`writing.en-sci`、`writing.evidence`、`writing.blueprint`、`writing.claim-ledger` | Drafts publishable paper prose from the author's own materials, from a single paragraph to a full manuscript, across STEM and non-STEM fields. Every … |
| `paper-writing-studio` | fused | `writing.journal-profile`、`writing.figure-table` | Use this academic writing skill to polish or translate academic writing with an explicit Nature, IEEE, Elsevier, or neutral profile. Selects a profil… |
| `prompts-collection` | fused | `writing.zh-voice`、`writing.abstract`、`writing.figure-table` | Use for translation, polishing, or de-AI-ification of academic text - provides ready-to-use prompt templates |
| `qinyan-paper-analysis` | deprecated | — | 沁言学术论文分析 - 对单篇学术论文进行深度分析解读，提取研究目标、方法论、主要发现和研究限制。通过沁言学术OpenAPI的analyze接口实现。触发词：论文分析、论文解读、分析论文、paper analysis、analyze paper、论文解析 |
| `research-lookup` | deprecated | — | Compiles current scholarly evidence for a scientific manuscript or research brief when the user explicitly asks to gather literature, references, bac… |
| `research-paper-writing` | index-only | — | Improve academic paper writing quality for ML/CV/NLP-style papers with clear section structure, paragraph flow, and reviewer-facing presentation. Use… |
| `research-writing-assistant` | index-only | — | Use when writing academic papers, theses, or research articles - supports brainstorming, chapter writing, literature review, and LaTeX output |
| `scholar-evaluation` | out-of-scope | — | Provides qualitative-first, evidence-traceable developmental review of scholarly works and audit low-stakes research-assessment rubrics with optional… |
| `scholar-hypothesis` | out-of-scope | — | Develop theoretically grounded hypotheses and draft publication-ready Theory sections. Covers puzzle framing (5 types: anomaly, contradiction, extens… |
| `scholar-journal` | fused | `writing.journal-profile`、`writing.submission` | Format, select, and prepare a manuscript for journal submission. 5 modes: FULL-PACKAGE (structure audit + checklist + cover letter + open science), F… |
| `scholar-openai` | out-of-scope | — | External review via OpenAI Codex CLI agents. Spawns multiple parallel Codex agents (codex exec) to independently review analysis scripts, verify manu… |
| `scholar-respond` | index-only | — | Simulate peer review, draft point-by-point responses to reviewer comments, revise a manuscript, plan a resubmission to a new journal after rejection,… |
| `scholar-verify` | fused | `writing.evidence` | Two-stage verification of analysis-to-manuscript consistency using a 4-agent panel. Stage 1: Compare raw analysis outputs (CSVs, HTML tables, figure … |
| `scholar-write` | index-only | — | Draft, revise, or polish any section of a social science manuscript — Introduction, Theory, Methods, Results, Discussion, Abstract, or full paper. Sa… |
| `SCI-Writing-Master` | fused | `writing.en-sci`、`writing.review`、`writing.case-report`、`writing.abstract`、`writing.discussion`、`writing.citation` | 顶级 SCI 医学论文写作与润色 skill。基于 249+ 篇近五年 Lancet/JAMA/NEJM/BMJ/Cell/Nature 级 顶刊论文逐篇精读提炼，覆盖 19 种论文类型的写作标准（§1–§19；其中 §19.11 危重症七大治疗域、 §19.12 ICU 支持治疗、§19.13 … |
| `scientific-graphical-abstract-skill__skillhub` | deprecated | — | > **AI-Powered Scientific Visualization Tool** - Generate editable graphical abstracts for research papers |
| `scientific-writing` | fused | `writing.en-sci`、`writing.abstract`、`writing.figure-table`、`writing.discussion` | Drafts, revises, and audits scientific manuscripts or reports with explicit evidence provenance, reporting-guideline coverage, authorship accountabil… |
| `sepia` | index-only | — | Make AI-generated writing read as human-written, in fiction and in professional prose. Repairs the narrative architecture of fiction and stories (bas… |
| `style-journal-rewrite` | fused | `writing.journal-profile` | 按目标文风或目标期刊格式改写初稿。用户说"改成XX风格""仿照这个味道""按XX期刊格式整理""参考这篇格式改"时触发。输入可为 .docx / .md / .txt 或对话文本。 |
| `thesis-writing-companion` | fused | `writing.thesis` | 论文写作全流程助手。覆盖从选题、开题、文献综述、研究方法、写作、修改润色、查重与 AIGC 检测、答辩到发表的完整论文生命周期；支持多语言（中文 / English / 日本語 / 한국어 / Français / Deutsch / Español / Português / Русский /… |
| `typst-paper` | index-only | — | Typst paper assistant for existing .typ manuscripts in English or Chinese. Use for compile/export diagnosis, venue formatting, BibTeX/Hayagriva check… |
| `using-research-writing` | index-only | — | Use when starting any research writing task - establishes workflow and routes to appropriate skills |
| `vibe-research-workflow` | index-only | — | Guides AI-assisted research across three sub-flows, Vibe Coding, Vibe Figure, and Vibe Writing, with behavioural rules that keep the user in charge o… |
| `writing-chapters` | fused | `writing.zh-imrad`、`writing.thesis` | Use when writing paper chapters - requires completed brainstorming, writes one chapter at a time with user confirmation |
| `writing-core` | fused | `writing.zh-voice` | Use when writing or revising academic papers, especially Chinese journal manuscripts, that need natural prose, de-AI-ification, Markdown formatting, … |
| `writing-humanities` | fused | `writing.citation` | Use when writing humanities or social science papers - provides discipline-specific writing guidance |
| `writing-medical` | fused | `writing.zh-imrad`、`writing.case-report` | Use when writing medical, biological, or clinical research papers - provides IMRaD structure and reporting guidelines |

## 5. 维护

- 改完能力卡或账本后执行 `node scripts/build-routing.mjs` 重新生成本文件。
- 本文件只是总览；运行时以 `data/capabilities/*.json` 与 `data/step-routes.json` 为准。
