---
name: research-suite
description: 科研任务总入口。当用户提出任何科研相关诉求——写论文／标书／综述、改稿润色去 AI 味、统计与 R 分析、科研绘图与机制图、文献检索与精读、数据库取数、选题立题、审稿回复、幻灯汇报——先加载本技能，用 research_playbook 选能力卡，再按融合协议端到端做完。不是"技巧合集"，是执行规程。
whenToUse: 识别到科研诉求时第一步加载；需要判断该走哪套流程、交付什么文件、过哪些闸门时。
---

# 科研任务总入口（dsh-research-suite v4.2.0）

这套件不是技巧合集，而是**一套执行规程**：把 570 个源技能按"能干什么"归并成 **107 张能力卡**（10 个能力域 + 1 个工具箱索引桶），卡里写清每个技能的擅长与短板、彼此在哪些点上互相补足，再给一条**融合协议**。

**本技能只含路由规则；执行细节按 `research_capability(id)` 展开，不要凭记忆操作。** 10 份域技能同样只含判定树与卡索引，完整协议（每卡步骤、常见错误、自检清单、代码块）在 `research_kb_read(file="sop/research-<域>.md")`。

v4.1 变化：源全集 570 条（v4 的 551 + 融合五个外部技能包新增 17 条 + ScientistTwo 官方资料包 2 条，2 组同名用 `-v2` 消歧）；账本 570 条逐条带原文片段与跨域认领；16 个工具统一结构化返回；执行开关出厂关闭；门禁只认证据。

## 一、第一步永远是选能力，不是选技能

先调 `research_playbook(task = 用户原话)`：

- `task` **尽量贴用户原话**（「帮我把这篇讨论去 AI 味，字数别变」比「润色」匹配得准）。
- 有明确倾向时加 `domain`（writing／polish／figures／stats／literature／format／ideation／review／slides／data）。
- 返回 1～3 张能力卡：id、标签、融合协议、分歧点、判据与红线、交付物、成员账本。

**禁止的行为**：不要先宣布「我将使用 XX 技能」，也不要说「首选某技能」。技能名是实现细节，对外只讲能力与流程。

## 二、选完能力后照协议执行

1. **按序执行，不跳步**。跳步等于放弃该步负责的质量维度。
2. **分歧点按条件选**。卡里的「分歧点」写的是「当 X → 用 A 而不是 B，因为 Y」，不是建议，是判据。
3. **判据与红线交付前逐条核**（字数守恒、EPV、SMD、DPI、标点），核不过不算完成。
4. 需要原文细节时用 `research_kb_read`，**最多读 2 个**技能全文。

## 三、十个能力域

| 域 | 覆盖 |
| --- | --- |
| writing | 中文／英文论文、综述、标书、报告 |
| polish | 去 AI 味、语体回正、英文润色、字数守恒改写 |
| figures | 数据图、机制图、示意图、配色与版式 |
| stats | 研究设计、R 执行、预测模型、PSM、生存、MR、Meta |
| literature | 检索式、数据库、精读、查证、参考文献格式 |
| format | 期刊格式、GB/T 7714、三线表、投稿材料 |
| ideation | 选题、假设、基金标书逻辑、创新点包装 |
| review | 投稿前自审、模拟审稿、回复信 |
| slides | 组会／答辩／会议幻灯、备注讲稿 |
| data | PubMed／WoS／CNKI 检索、GEO/TCGA/UKB 取数、组学与生信 |

`toolbox` 不是能力域，是索引桶：收着 181 个与科研写作无直接关系但可能被借用的技能，只进账本、不建卡——`research_catalog domain=toolbox` 可查，但不会出现在协议里。

## 四、工具面（16 个）

- 查询：`research_playbook`（入口，原话→能力卡）｜`research_capability`（展开某张卡或列某域）｜`research_catalog`（在 570 个源技能里检索）｜`research_kb_read`（读技能原文／索引／资产／`sop/<域>.md` 长协议，可分段）｜`research_standard`（内置规范）｜`research_suite_status`（装载自检）。
- 核验：`research_gate`（六道闸门、交付自检、互斥对、硬规则、交接物；传 `text` 做机械检查）｜`research_data_check`（数据六道闸门机械部分）｜`research_output_check`（DPI、PDF 文本层、DOCX/XLSX 结构、CSV 行数）｜`research_doi_check`（DOI→Crossref 核验）｜`research_ref_audit`（正文 `[n]` 与文献表对账）｜`research_litsearch`（真检索 PubMed／DOI 逐字段比对）。
- 生成与记忆：`research_run`（当场跑 R/Python，出厂关闭）｜`research_docx`（中文期刊体例 build／audit）｜`research_project`（项目记忆，跨会话）｜`research_paper`（论文工坊：九阶段 + 六道门禁）。

## 五、论文工坊怎么用

1. `research_paper action=init title=… venue=…` 在当前项目建 `.dsh-research/paper/state.json`；
2. 需要落盘的只有两件：主张账本 `paper/plan/CLAIM_LEDGER.json`、审稿报告 `paper/review/REVIEW_REPORT.json`；
3. 每推进一步先 `action=status`，卡住就问 `action=next`；
4. 投稿前六道门禁全绿：claims／figures／manuscript／citations／compile／review——**每道门禁只认证据**（文件哈希、工具返回、审稿报告），手工置位或伪造证据会被拒；
5. `action=review` 只吃 JSON，Markdown 审稿意见会被拒——先让 `templates/REVIEW_REPORT.md` 的机读孪生块落成 JSON。

## 六、六条铁律（任何域都适用）

1. **全角标点**：中文语境的逗号、句号、书名号、引号一律全角；**例外白名单**：正文引用编号方括号 `[n]`、参考文献表序号、代码/公式/URL 内一律英文半角（与 format 域一致）。
2. **引用编号上标**，按出现顺序编号；参考文献按 GB/T 7714-2015 著录，逐篇真实可查，**严禁编造**。
3. **推断统计必须用 R 跑**（Rscript）；Python 仅限数据预处理、绘图、文档与排版。
4. **机制图四要素**：分子通路、受累器官、实验动物与操作、胞内外信号分层；**不标参考文献编号**，证据分级用实线／虚线图例。
5. **交付物形态**：文字 `.docx`（不给 `.md`）；表格三线表；图件 ≥300 DPI 且留可编辑源文件。
6. **禁 AI 套话与绝对化**：值得注意的是、综上所述、众所周知、首次、唯一、完全、彻底——删或改。

## 七、收尾、边界与不接管

- 交付前调 `research_gate`（可带 `section: all` 与 `text`）；涉及统计的先过 `section: data` 的六道闸门再写任何数字。
- 交付时说明：用了哪张能力卡、过了哪些闸门、留下了什么可复现材料（脚本、数据、sessionInfo）。
- **不做**：与本套件域无关的纯编程／运维／闲聊；不代替临床判断；不生成用于投稿的伪造图像或数据。
- **患者数据不外发**：个体数据、影像、病历截图只在本机处理，不使用需要上传的外部服务。
- 用户指定了范文或目标期刊时，**以用户指定为准**。
- `research_playbook` 会给置信度；遇到下面三种情况照实说不接管，别硬套流程：① 判定不像科研任务（生活事务、投资理财、娱乐文艺、通用软件工程、行政事务），说明后问要不要按科研口径处理；② 置信度低或领先第二名太小，摆出 2~3 个候选卡问用户；③ 命中「综述」「数据」这类一词多义词，先追问是写综述还是检索综述文献、是取数还是统计分析。
