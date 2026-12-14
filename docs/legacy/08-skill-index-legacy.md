> ⚠ **历史档案，禁止按此路由。**
> 本文件是 v2/v3 时期的旧规程，已被能力卡（`research_capability` / `research_playbook`）取代。
> 其中「任务原型 A1–A17」「按技能名直接调用」等做法与当前「选能力不选技能」的路线冲突。
> 仅作演进记录保留，任何执行决策都不应以它为依据。

# 科研技能索引（Research Skill Index）

> **用途**：本文件是 v2 期（2026-10-28）对本机技能库的人工通读索引，覆盖当时 **719** 个 skill 中的约 370 个科研相关项（A–S 类 229 条 + 附录 B 145 条）。
> **v3 起（2026-11-06）以能力卡为准**：源全集改为用户打包的 **592 条源记录（586 个技能目录）**，逐条判定见 `data/ledger/<域>.json`，全量编目见 `knowledge/INDEX.md`；选路一律走 `research_playbook`，本文件降为历史参考与线索来源（同名技能到底哪个更全时仍可查）。
> **强制规则**：凡接到科研相关任务（文献检索/精读/撰写/润色/综述/统计/绘图/PPT/标书/审稿/参考文献/投稿/临床辅助），
> **v3 起第一步是 `research_playbook(task=<用户原话>)`**（选能力卡，不选技能）；本文件仅作目录层线索，需要原文时用 `research_kb_read` 读；
> 严禁在未读本索引的情况下凭印象作答。任务推进中若发现方向变化，须重新扫读本索引相关类别。

**优先级说明**：`★` = 类别首选（用户本机环境已验证可用）｜`C` = 核心，多数科研任务会用到｜`R` = 推荐，按任务性质启用｜`O` = 按需（专业领域，非相关方向可忽略）

---

## 速查表：任务类型 → 首选 skill

| 任务类型 | 首选（按顺序） |
|---|---|
| 找文献 / 查文献 / 系统调研 | biomed-literature-pipeline → reference-retrieval-skill → pubmed-database → nature-literature-pipeline |
| 英文文献精读 / 拆解一篇论文 | literature-close-read → nature-paper-card → nature-reader |
| 中文医学论文撰写 | chinese-medical-paper-writer（★必先做前置问答）→ medical-review-writer / literature-review-writing |
| 英文 SCI 撰写 | SCI-Writing-Master → nature-writing → intro-drafter |
| 论文润色 / 降重 / 去 AI 味 | nature-polishing / academic-polish / wb-academic-polish → paper-revision-sop → paper-deweight + humanizer-zh（中文）/ humanizer（英文）/ sepia（结构级重构，含中文 zh.md 校准） |
| 综述撰写 | literature-review-writing → medical-review-writer → nature-reader（先精读） |
| 参考文献格式化 / 核验 | format-references-endnote（★EndNote）→ reference-verification → nature-ref-verifier |
| 基金标书撰写 / 审视 | researchwrite → research-proposal → academic-pre-review-committee（审视） |
| 审稿 / 投稿前自查 / 回复审稿人 | academic-pre-review-committee → nature-reviewer → peer-review → nature-response |
| 统计分析 / R 分析 | r-medical-research-master（★总纲，先加载定位子技能）→ local-r-clinical-stats（★本机 R 执行）→ 对应 r-* 子技能 |
| 统计图 / 科研绘图 | r-medical-stats（统计图 SVG）→ scientific-drawing / nature-figure / scientific-visualization / xiantao-plot-api |
| 机制图 / 示意图 / 图形摘要 | medical-illustration → scientific-schematics → scientific-graphical-abstract-skill |
| 科研 PPT / 组会汇报 | ima-lit-meta-ppt（知识库驱动）→ nature-paper2ppt → 论文汇报PPT制作 |
| Meta 分析 | ima-lit-meta-ppt（含自实现 Meta）→ literature-review → biostatistics 相关 r-* 技能 |
| 研究思路 / 假说 / 创新点 | scientific-brainstorming → hypothesis-generation → idea-evaluator |
| 疑难病例 / 罕见病诊断 | rare-disease-diagnosis → clinical-decision-copilot → pubmed-database |
| 病例报告撰写 | clinical-reports（CARE 指南）→ chinese-medical-paper-writer / SCI-Writing-Master |
| 实验日志 / 记录 | nature-experiment-log → protocolsio-integration |
| 专利转化 | nature-paper-to-patent → uspto-database |
| 文档格式转换 / 交付 | markitdown / pdf / docx / xlsx / pptx（按目标格式选） |
| 文献计量 / 前沿追踪 | openalex-database → literature-monitor-skills → research-lookup |

---

## 分类明细

### A. 文献检索与获取　`18 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`biomed-literature-pipeline` | 全生物医学文献调研流水线：检索某方向近几年的文献、系统梳理研究前沿、批量下载全文、生成带标题与 DOI 的 Excel 清单 | C |
| `reference-retrieval-skill` | 按中英文意图找文献，或自动构建 PubMed 布尔检索式；补全引用证据 | C |
| `pubmed-database` | PubMed E-utilities API 直连：高级布尔/MeSH 检索、批量处理 | C |
| `literature-review` | 多库（PubMed 等）系统性文献综述 | R |
| `nature-literature-pipeline` | Nature 系完整自动化文献流水线 | R |
| `nature-academic-search` | 跨源检索 + 引文核验 + MeSH 检索策略构建 | R |
| `nature-downloader` | 合法获取学术全文：CNKI 机构访问、英文 OA 检索 | R |
| `citation-management` | Google Scholar + PubMed 引文管理 | R |
| `openalex-database` | OpenAlex 学术文献库查询与计量分析 | R |
| `biorxiv-database` | bioRxiv 预印本检索（抢新鲜度） | O |
| `bgpt-paper-search` | 检索文献并提取全文中的结构化实验数据 | R |
| `qinyan-paper-search` | 沁言学术：Google Scholar / 万方 / PubMed / ArXiv 四库中文优先检索 | R |
| `论文搜索专业版` | 中文论文搜索专业版 | R |
| `literature-monitor-skills` | 监控文献首次在期刊/出版商网站可见的时间点（前沿追踪） | O |
| `research-lookup` | 实时研究信息查询（Parallel Chat API / Perplexity） | O |
| `parallel-web` | 网页搜索 + URL 内容提取 + 深度研究 | O |
| `perplexity-search` | AI 联网搜索，实时信息 | O |
| `web-access` | 联网操作统一入口：搜索、抓取、登录后操作 | R |

### B. 论文精读与拆解　`8 个（核心 2）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `literature-close-read` | 把论文全文 PDF→Markdown 后产出结构化精读报告 | C |
| `nature-paper-card` | 单篇论文深度阅读 Paper Card：方法、实验、结论结构化拆解 | C |
| `nature-reader` | 生成中英对照论文阅读器（图文表公式对齐） | R |
| `qinyan-paper-analysis` | 单篇论文深度分析：研究目标、方法、发现、局限 | R |
| `basic-research-design-extractor` | 从一篇基础医学论文提取研究设计，快速成 Markdown | R |
| `clinical-research-design-extractor` | 从一篇临床论文提取研究设计，格式化输出 | R |
| `medical-imaging-review` | 医学影像领域文献综述写作 | O |
| `paper-ct-scan` | 论文 CT 式扫描拆解 | R |

### C. 中文论文写作　`6 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`chinese-medical-paper-writer` | ★中文医学期刊论文（中华医学会系列模板）撰写/润色/参考文献规范化/完整投稿包；撰写类必须先做前置问答 | C |
| `medical-review-writer` | 医学综述快速完成工作流引擎 | C |
| `literature-review-writing` | 文献综述类论文：选题→检索→评估→结构→写作全流程 | C |
| `thesis-writing-companion` | 学位论文全生命周期：选题/开题/综述/方法/写作/修改/查重/答辩/发表 | R |
| `thesis-format-zh` | 中文学位论文格式检查：解析学校模板 docx，对比生成差异报告 | R |
| `style-journal-rewrite` | 按目标文风或目标期刊格式改写初稿（"改成XX风格""按XX期刊格式"） | R |

### D. 英文 SCI 写作　`9 个（核心 2）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`SCI-Writing-Master` | ★英文 SCI 撰写/润色，基于 92+ 篇近五年顶刊提炼；含句式库、期刊指纹、词汇词典 | C |
| `nature-writing` | SCI 手稿论点、章节与初投稿材料起草/重构 | C |
| `scientific-writing` | 科学手稿整段全文撰写 | R |
| `biomedical-sci-manuscript` | 生物医学 Methods/Results 草稿（三类研究设计） | R |
| `paper-writer` | 论文写作 | R |
| `intro-drafter` | Introduction 段落起草 | R |
| `benchmark-paper-template` | Benchmark / Evaluation 论文五柱框架 | O |
| `tech-paper-template` | 技术论文模板 | O |
| `venue-templates` | 各大期刊 LaTeX 模板与投稿格式要求 | R |

### E. 基金标书　`3 个（核心 1）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`researchwrite` | ★研究方案 / 开题报告 / 基金标书撰写、修订与审核（nature-proposal-writer） | C |
| `research-proposal` | 科研项目申请书撰写 | R |
| `research-grants` | NSF / NIH / DOE / DARPA 等基金申请书撰写 | R |

### F. 润色 / 降重 / 去 AI 味　`13 个（核心 4）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `humanizer-zh` | **中文去 AI 味首选**。31 条检查点，保留事实/数字/否定/条件/归因/作者声音为最高约束，禁止润色凭空补事实 | C |
| `sepia` | **结构级去 AI 味**。不靠替换词，修的是叙事架构与行文节奏；四操作 write/review/refactor/recreate；中文文本自动加载 languages/zh.md | C |
| `nature-polishing` | 在保留事实与术语前提下润色、翻译、精简学术行文 | C |
| `academic-polish` | 学术文本润色：去口语化、优化逻辑、保持术语不变、中英互译、输出修改对照 | C |
| `wb-academic-polish` | 英文润色降重 + 期刊匹配推荐 + 投稿信撰写 + 参考文献格式校正 + AIGC 率检测重写 | C |
| `paper-revision-sop` | 根据期刊审稿意见修改论文全流程 SOP（含去 AI 味） | C |
| `paper-polisher` | 论文降重 + 去 AI 痕迹 + 输出 Word（全自动流程） | R |
| `paper-deweight` | 降重降 AIGC：词汇/句式 + 篇章结构双维度 | R |
| `paper-checker` | 论文查重与 AI 率检测，生成报告 | R |
| `qinyan-paper-polish` | 中英文学术论文按专业规范润色 | R |
| `paper-polish` | 学术论文润色 | R |
| `humanizer-zh` | 去除中文文本中的 AI 生成痕迹（已升级至 GitHub 版 v2026-09-23） | C |
| `humanizer` | 去除英文文本中的 AI 生成痕迹 | R |
| `geng-academic-fraud-detector` | 学术论文打假：数据造假、图片复用/拼接、Western blot 操纵、统计异常 | O |

### G. 参考文献管理　`9 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`format-references-endnote` | ★EndNote 版文献排版工作流：Markdown→EndNote（本机使用 EndNote 21.5） | C |
| `reference-verification` | 参考文献真伪核验：系统性识别并核验全部条目真实性 | C |
| `nature-ref-verifier` | 文献多源交叉验证，逐字段比对作者/标题/年卷期页/DOI | C |
| `paper-reference-formatter` | 参考文献条目格式化（期刊论文/学位论文/会议等） | R |
| `academic-reference-enhancer` | 添加、核验、格式化并插入学术参考文献 | R |
| `qinyan-citation` | GB/T 7714 / IEEE / APA / MLA / Chicago / Harvard 标准引用格式输出 | R |
| `format-references-zotero` | Zotero 版文献排版工作流（本机主用 EndNote，备选） | O |
| `pyzotero` | Zotero API 交互 | O |
| `citation-manager` | 添加真实参考文献并规范化引用（CrossRef 核验） | R |

### H. 审稿 / 评审 / 回复　`8 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `academic-pre-review-committee` | 五位资深审稿人组成的"学术预审委员会"，全面审稿或指定维度审稿 | C |
| `nature-reviewer` | 模拟同行评审：提供有证据支撑的稿件评审意见 | C |
| `peer-review` | 清单式结构化稿件/基金评审意见撰写 | C |
| `nature-response` | 审稿意见回复（Response to Reviewers）起草与审核 | R |
| `pre-submission-reviewer` | 投稿前审查 | R |
| `rebuttal-guidance` | 反驳信 / 申诉信指导 | R |
| `scholar-evaluation` | ScholarEval 框架系统性评估学术成果 | R |
| `scientific-critical-thinking` | 评估科学论断与证据质量、实验设计有效性 | R |

### I. 科研统计　`19 个（核心 6）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`r-medical-research-master` | ★R 语言医学统计与科研全流程总纲（九大领域一体化总入口）——任何医学统计需求先加载本技能定位子技能 | C |
| ★`local-r-clinical-stats` | ★直接调用本机 R 4.5.2 执行临床科研统计与绘图（自己跑完并交付结果与图，非只给代码） | C |
| `r-medical-stats` | R 医学统计与科研绘图通用引擎（双模式，输出投稿级图表，统计图默认 SVG） | C |
| `r-clinical-prediction-model` | 临床预测模型（诊断/预后）R 全流程：数据核查、LASSO、Logistic/Cox、校准、DCA、ROC | C |
| `r-machine-learning-interpretability` | 临床机器学习建模与可解释性：8 模型 + SHAP | C |
| `r-propensity-score-methods` | 倾向得分方法：PSM / PS 加权 / 分层 / 协变量调整 | C |
| `r-real-world-evidence` | 真实世界研究进阶：cobalt 平衡诊断、重叠加权、敏感性分析 | R |
| `r-trajectory-models` | 纵向轨迹模型：GBTM / LCGM / 多变量轨迹 GBMTM | R |
| `r-mendelian-randomization` | 孟德尔随机化两样本 MR 全流程 | R |
| `r-nhanes-analysis` | NHANES 数据挖掘（复杂抽样权重正确处理） | R |
| `r-pharmacology-singlecell-mr` | 网络药理学与单细胞测序 R 实战 | O |
| `r-aging-cohort-databases` | 七大老年队列数据库（HRS 家族 + CHARLS）挖掘 | O |
| `statistical-analysis` | 统计检验选择与结果报告的引导式分析 | R |
| `exploratory-data-analysis` | 200+ 种科研数据文件的探索性数据分析 | R |
| `scikit-survival` | Python 生存分析与 time-to-event 建模 | O |
| `statsmodels` | Python 统计模型库（OLS/GLM/混合模型等） | O |
| `pymc` | 贝叶斯建模（MCMC/NUTS、变分推断、LOO） | O |
| `shap` | 模型可解释性 SHAP 分析 | O |
| `scikit-learn` | Python 机器学习（监督学习等） | O |

### J. 科研绘图　`16 个（核心 5）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `scientific-drawing` | 科研绘图：技术路线图、流程图、原理图、架构图；SVG/PNG 高清输出 | C |
| `nature-figure` | 期刊配图的创建、修订、审计 | C |
| `scientific-visualization` | 投稿级配图元技能（journal submission figures） | C |
| `figure-designer` | 论文图设计的专业建议（设计层指导） | C |
| `xiantao-plot-api` | 仙桃学术图表：火山图/热图/KM 生存曲线/森林图/qPCR 图/韦恩图等 | C |
| `medical-illustration` | 期刊级医学生物学示意图（信号通路图、细胞结构图、机制图） | R |
| `scientific-schematics` | 出版级科学图表（Nano Banana 2 AI，迭代精修） | R |
| `scientific-graphical-abstract-skill__skillhub` | 生成可编辑的图形摘要（Graphical Abstract） | R |
| `ai-figure-studio` | 从论文 PDF 提取机制图/流程图，临摹为可编辑矢量并重绘原创机制图 | R |
| `academic-figures` | 一条命令从 JSON/CSV 生成论文配图 | R |
| `drawio-reconstruction` | 参考图重建为可编辑 Draw.io 文件 | O |
| `matplotlib` | Python 底层绘图（完全自定义） | R |
| `seaborn` | 统计可视化（pandas 集成） | R |
| `plotly` | 交互式可视化（hover/缩放/网页嵌入） | O |
| `Illustrator` | Adobe Illustrator 脚本控制（Flue/ExtendScript 桥） | O |
| `infographics` | 专业信息图生成（Nano Banana Pro） | O |

### K. 科研 PPT 与海报　`14 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| ★`ima-lit-meta-ppt` | ★从 IMA 知识库批量获取文献、提取图表与结构化数据、执行 Meta 分析、产出中文综述 + Excel 清单 + 科研汇报 PPT | C |
| `nature-paper2ppt` | 从科学论文或阅读笔记生成/改进中文学术 PPTX | C |
| `论文汇报PPT制作` | 组会文献汇报 PPT（中英文、量化质性均可） | C |
| `nature-image2ppt` | 把幻灯片图片/截图/扫描 PDF/纯图 PPTX 重建为对象级可编辑 PPTX | R |
| `paper-slide-deck` | 从学术论文生成专业幻灯片图 | R |
| `scientific-slides` | 研究报告幻灯片/演示文稿 | R |
| `alice-ppt-generator` | 根据主题与结构化内容生成专业 PPT 报告 | R |
| `elegant-ppt-builder` | 高质感 PPT 构建 | R |
| `pptx-generator` | 11 种幻灯片类型、5 套配色，JSON 驱动生成可编辑 PPTX | R |
| `ppt-master` | PPT 制作大师 | R |
| `ppt-design` | 根据文字/数据/参考图生成可编辑 PPT | R |
| `ppt-beautify` | 美化现有 PPT：字体、配色、版式、视觉层级 | R |
| `latex-posters` | LaTeX 学术海报（beamerposter/tikzposter/baposter） | O |
| `pptx-posters` | HTML/CSS 学术海报→PDF/PPTX | O |

### L. 科研思路 / 假说 / 创新　`8 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `scientific-brainstorming` | 科研创意发想与开放式探索性头脑风暴 | C |
| `hypothesis-generation` | 从观察/数据出发结构化形成科学假说 | C |
| `idea-evaluator` | 评估初步研究想法的价值与可行性 | C |
| `hypogenic` | LLM 驱动的假设生成与在表格数据上的检验 | R |
| `scientific-thinking-biology` | 解读生物学发现、评估生命科学证据 | R |
| `what-if-oracle` | 结构化 What-If 情景推演、多分支可能性探索 | O |
| `consciousness-council` | 多视角 Mind Council 审议决策 | O |
| `denario` | 多智能体科研自动化（从想法到论文） | O |

### M. 实验记录与实验平台　`12 个（核心 0）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `nature-experiment-log` | 标准化实验日志：上传/读取图片、语音、文字→带 YAML frontmatter 的 Markdown | R |
| `protocolsio-integration` | protocols.io 实验协议管理 | O |
| `labarchive-integration` | 电子实验记录本（ELN）API 集成 | O |
| `benchling-integration` | Benchling R&D 平台：注册表/库存/ELN | O |
| `omero-integration` | 显微图像数据管理平台 | O |
| `pyhealth` | 医疗 AI 工具包：模型开发、测试、部署 | O |
| `opentrons-integration` | Opentrons OT-2/Flex 移液机器人协议 | O |
| `pylabrobot` | 厂商无关实验室自动化框架 | O |
| `dnanexus-integration` | DNAnexus 云基因组学平台 | O |
| `latchbio-integration` | Latch 生物信息工作流平台 | O |
| `ginkgo-cloud-lab` | Ginkgo Bioworks 云实验室协议提交 | O |
| `adaptyv` | 云实验室自动化蛋白测试与验证 | O |

### N. 临床辅助　`6 个（核心 3）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `rare-disease-diagnosis` | 通用疑难病文献诊断：提取精准英文关键词，检索 SCI 数据库，循证支持罕见病诊断 | C |
| `clinical-decision-copilot` | 临床诊疗思路：症状体征化验→下一步查什么/怎么判读/用药（含剂量、泵速）/是否手术 | C |
| `clinical-reports` | 临床报告撰写：病例报告（CARE 指南）、诊断报告 | C |
| `clinical-decision-support` | 临床决策支持（CDS）专业文档生成 | R |
| `treatment-plans` | 各类临床治疗方案（LaTeX/PDF，3-4 页） | R |
| `clinicaltrials-database` | ClinicalTrials.gov 检索（条件、药物、地区、状态、分期） | R |

### O. 专利　`2 个（核心 0）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `nature-paper-to-patent` | 论文/发明人材料→有证据支撑的中文发明专利草案 | R |
| `uspto-database` | USPTO 专利/商标检索、审查历史、引证 | O |

### P. 生物信息 · 组学数据库　`32 个（核心 0）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `geo-database` | NCBI GEO 基因表达/基因组学数据检索下载 | O |
| `gene-database` | NCBI Gene 基因信息检索（RefSeqs 等） | O |
| `ensembl-database` | Ensembl 基因组数据库（250+ 物种） | O |
| `uniprot-database` | UniProt 蛋白检索、FASTA、ID 映射 | O |
| `pdb-database` | RCSB PDB 蛋白/核酸三维结构 | O |
| `kegg-database` | KEGG 通路分析、基因-通路映射 | O |
| `reactome-database` | Reactome 通路分析与富集 | O |
| `string-database` | STRING 蛋白-蛋白互作网络 | O |
| `gwas-database` | GWAS Catalog SNP-性状关联 | O |
| `gnomad-database` | gnomAD 群体等位基因频率、变异约束 | O |
| `clinvar-database` | ClinVar 变异临床意义解读 | O |
| `cosmic-database` | COSMIC 癌症突变数据库 | O |
| `cbioportal-database` | cBioPortal 癌症基因组学数据 | O |
| `depmap` | DepMap 癌细胞系基因依赖性 | O |
| `gtex-database` | GTEx 组织特异基因表达、eQTL | O |
| `monarch-database` | Monarch 疾病-基因-表型知识图谱 | O |
| `opentargets-database` | Open Targets 靶点-疾病关联、成药性 | O |
| `chembl-database` | ChEMBL 生物活性分子与药物发现数据 | O |
| `drugbank-database` | DrugBank 药物信息 | O |
| `pubchem-database` | PubChem 化合物（1.1 亿+） | O |
| `hmdb-database` | HMDB 人类代谢组数据库（22 万+ 代谢物） | O |
| `bindingdb-database` | BindingDB 药物-靶点结合亲和力（Ki/Kd/IC50/EC50） | O |
| `zinc-database` | ZINC 可购买化合物（2.3 亿+） | O |
| `fda-database` | openFDA 药物/器械/不良事件/召回 | O |
| `imaging-data-commons` | NCI 公共癌症影像数据 | O |
| `metabolomics-workbench-database` | NIH 代谢组学工作台（4200+ 研究） | O |
| `interpro-database` | InterPro 蛋白家族/结构域/功能位点 | O |
| `jaspar-database` | JASPAR 转录因子结合位点谱 | O |
| `alphafold-database` | AlphaFold 2 亿+ AI 预测蛋白结构 | O |
| `brenda-database` | BRENDA 酶数据库（Km/kcat/反应方程） | O |
| `ena-database` | 欧洲核苷酸档案（序列/FASTQ） | O |
| `clinpgx-database` | ClinPGx 药物基因组学（PharmGKB 后继） | O |

### Q. 生物信息 · 分析工具　`22 个（核心 0）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `scanpy` | 单细胞 RNA-seq 标准分析流程 | O |
| `anndata` | 单细胞注释矩阵数据结构（.h5ad） | O |
| `scvi-tools` | 单细胞组学深度生成模型 | O |
| `pydeseq2` | Python DESeq2：bulk RNA-seq 差异基因 | O |
| `pysam` | 基因组文件工具（SAM/BAM/CRAM/VCF） | O |
| `deeptools` | NGS 分析（BAM→bigWig、QC、热图） | O |
| `gtars` | 基因组区间分析高性能工具包 | O |
| `scikit-bio` | 生物数据工具包（序列/比对/系统发育/多样性） | O |
| `phylogenetics` | 系统发育树构建（MAFFT + IQ-TREE 2） | O |
| `etetoolkit` | 系统发育树工具包（ETE，Newick/NHX） | O |
| `cobrapy` | 约束基础代谢建模（COBRA、FBA/FVA） | O |
| `bioservices` | 40+ 生物信息服务的统一 Python 接口 | O |
| `gget` | 20+ 生信数据库的快速 CLI/Python 查询 | O |
| `biopython` | 分子生物学工具包（序列操作、文件解析） | O |
| `tiledbvcf` | TileDB 基因组变异数据存储检索 | O |
| `geniml` | 基因组区间数据机器学习 | O |
| `lamindb` | 生物学数据框架 LaminDB | O |
| `histolab` | 全切片图像（WSI）瓦片提取与预处理 | O |
| `pathml` | 计算病理学全功能工具包 | O |
| `flowio` | 流式细胞术 FCS 文件解析 | O |
| `neurokit2` | 生理信号处理（ECG/EEG/EDA 等） | O |
| `neuropixels-analysis` | Neuropixels 神经记录分析 | O |

### R. 计算化学 / 药物设计　`13 个（核心 0）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `rdkit` | 化学信息学工具包（SMILES/SDF、描述符） | O |
| `datamol` | RDKit 的 Pythonic 封装 | O |
| `deepchem` | 分子机器学习（ADME/毒性预测） | O |
| `molfeat` | 分子特征化（100+ 特征器） | O |
| `diffdock` | 扩散模型分子对接 | O |
| `molecular-dynamics` | 分子动力学模拟（OpenMM/MDAnalysis） | O |
| `medchem` | 药物化学过滤（Lipinski/Veber/PAINS） | O |
| `pytdc` | 治疗数据共享（ADME/毒性/DTI 数据集） | O |
| `torchdrug` | 分子与蛋白图神经网络 | O |
| `rowan` | 云量子化学平台 Python API | O |
| `pymatgen` | 材料科学工具包（晶体结构/相图） | O |
| `matchms` | 质谱相似性与化合物鉴定 | O |
| `pyopenms` | 质谱分析平台（蛋白质组学） | O |

### S. 科研基础设施（交付载体）　`12 个（核心 5）`

| Skill | 功能与适用场景 | 级 |
|---|---|---|
| `ima-skill` | IMA OpenAPI 统一技能：笔记管理与知识库检索（本机 20 个 IMA 知识库） | C |
| `library` | WorkBuddy 资料库：在线文档、数据表、知识库、网盘、分享协作 | R |
| `markitdown` | 各类文件与 Office 文档转 Markdown（PDF/DOCX/PPTX/XLSX/图片 OCR） | C |
| `pdf` | PDF 全操作：读取/提取/编辑/合并/拆分/转换/水印/OCR/表单 | C |
| `pdfkit-py` | 已有 PDF 文件处理（读取/编辑/合并/拆分/水印/加密/OCR） | R |
| `docx` | Word 文档创建、读取、编辑 | C |
| `tencent-docx` | 专业 Word 文档创作与美化（研报/论文/公文/合同） | R |
| `xlsx` | Excel 文件打开、创建、读取、分析、编辑、校验 | C |
| `minimax-xlsx` | Excel 电子表格处理 | R |
| `pptx` | PowerPoint 文件全操作 | R |
| `tencent-docs-routing` | 本地 Office/WPS 文件处理路由入口 | R |
| `tencent-local-office-edit` | 本地 editor_sdk 实时读写 Office/WPS 文件（所见即所得） | R |

---

**合计**：229 个科研相关 skill（核心 C 46｜推荐 R 77｜按需 O 106）

---

## 附录：调用名 ≠ 目录名 对照表（调用陷阱）

> 系统按 `SKILL.md` frontmatter 的 `name` 字段调用。下表这些 skill 的**调用名与所在目录名不同**——
> 若按目录名（如 `xxx__skillhub`）去调用会失败。**一律使用下表的「调用名」。**

| 调用名（用这个） | 所在目录（勿用作调用名） |
|---|---|
| `academic-figures` | `academic-figures__skillhub` |
| `academic-polish` | `academic-polish-s__skillhub` |
| `academic-pre-review-committee` | `academic-pre-review-committee__skillhub` |
| `academic-reference-enhancer` | `academic-reference-enhancer__skillhub` |
| `humanizer` | `humanizer__skillhub` |
| ~~`humanizer-zh`~~ | ~~`humanizer-zh__skillhub`~~（2026-10-23 已由 GitHub 版覆盖，目录名与调用名现已一致：`humanizer-zh`） |
| `Illustrator` | `sfkislev-flue-illustrator` |
| `medical-illustration` | `wnmc-figure__skillhub` |
| `paper-checker` | `paper-checker__skillhub` |
| `paper-ct-scan` | `wang-paper-ct__skillhub` |
| `paper-deweight` | `paper-deweight-fd__skillhub` |
| `paper-polisher` | `paper-polisherskill__skillhub` |
| `paper-reference-formatter` | `paper-reference-formatter__skillhub` |
| `paper-revision-sop` | `paper-revision-sop__skillhub` |
| `rare-disease-diagnosis` | `rare-disease-diagnosis__skillhub` |
| `reference-verification` | `reference-verification__skillhub` |
| `researchwrite` | `nature-proposal-writer` |
| `SCI-Writing-Master` | `sci-writing-master` |
| `scientific-drawing` | `scientific-drawing__skillhub` |
| `scientific-thinking-biology` | `scientific-thinking-biology__skillhub` |
| `tencent-docx` | `5.5.6-wb.38337834.g5f969292.h4918b5ced607` |
| `thesis-format-zh` | `thesis-format-zh__skillhub` |
| `thesis-writing-companion` | `thesis-writing-companion__skillhub` |
| `wb-academic-polish` | `wb-academic-polish__skillhub` |
| `论文搜索专业版` | `paper-search-pro-m7pa__skillhub` |
| `论文汇报PPT制作` | `sglk998__skillhub` |

*索引生成时间：2026-10-10　｜　全量 skill 数：326（扫描自 ~/.workbuddy/skills 及各插件缓存）*

---

## 附录 B：2026-10-28 批量安装的科研相关技能（145 个）

> 本节为 08 的补录，命名与 09 §7 一致；调用时以 `name` 字段为准。

### T1 学术成稿流水线（ARs）　`5 个`

| Skill | 功能 |
|---|---|
| `ars-academic-paper` | 12 agent academic paper writing pipeline. 11 modes (full/plan/outline/revision/revision coach/abstract/lit review/format convert/citation check/disclo |
| `ars-academic-paper-reviewer` | Multi perspective academic paper review with dynamic reviewer personas. Runs a 5 seat, role separated review panel (Journal Fit Reviewer + 3 peer revi |
| `ars-academic-pipeline` | Orchestrator for the full academic research pipeline: research write integrity check review revise re review re revise final integrity check finalize. |
| `ars-deep-research` | Universal deep research agent team. 13 agent pipeline for rigorous academic research on any topic. 8 modes: full research, quick brief, paper review,  |
| `ars-sr-screener` | Protocol driven study screening for systematic, scoping and rapid reviews. Turns a proposal or PROSPERO protocol into confirmed eligibility rules, the |

### T2 投稿前预审与可解释交付（ARF）　`13 个`

| Skill | 功能 |
|---|---|
| `arf-audit-analysis` | Adversarially audit changed analysis code against a base ref, hunting for correctness errors in sample construction, merges, variable construction, si |
| `arf-explain-diff` | Explain a code change as a standalone offline HTML page with a five question quiz. Reads the diff and the surrounding code from scratch, states the co |
| `arf-explorable-beamer` | Build a LaTeX beamer slide deck in the explorable explanation style (Nicky Case) — one idea per frame, assertion titles, a concrete running example, T |
| `arf-explorable-deck` | Build a Quarto reveal.js slide deck in the explorable explanation style (Nicky Case) — one idea per slide, assertion titles, a concrete running exampl |
| `arf-explorable-pptx` | Build a PowerPoint (.pptx) slide deck in the explorable explanation style (Nicky Case) — one idea per frame, assertion titles, a concrete running exam |
| `arf-paper-version` | Convert a LaTeX research paper into a policy brief, 1 page summary, or 5 page summary for a general audience, with factual review and a standalone HTM |
| `arf-pdf-to-markdown` | Split a PDF into chunks and convert it to readable markdown text. Use when the user wants to read, extract, or convert a PDF document. |
| `arf-review-grant` | Run a 6 agent pre submission panel review for a grant proposal targeting a specified funder or program |
| `arf-review-pap` | Run a 6 agent pre submission review of a pre analysis plan (PAP) for a specified registration target or journal |
| `arf-review-paper` | Run an 8 agent pre submission referee report for an academic paper targeting a specified journal |
| `arf-review-paper-checks` | Run a fast 3 agent mechanical check of an economics paper — spelling and grammar, internal consistency and cross references, and unsupported claims. R |
| `arf-review-paper-code` | Review research code for reproducibility and quality, extract the paper's main empirical claims, compare paper to code, and write a constructive markd |
| `arf-review-paper-light` | Run a fast 2 agent pre submission check for an economics paper — focuses on contribution, identification, and causal overclaiming. Completes in ~1 min |

### T3 研究自动化（ARIS，本次筛入 40 个）　`40 个`

| Skill | 功能 |
|---|---|
| `aris-alphaxiv` | Quick single paper lookup via AlphaXiv LLM optimized summaries with tiered source fallback. Use when user says "explain this paper", "summarize paper" |
| `aris-analyze-results` | Analyze ML experiment results, compute statistics, generate comparison tables and insights. Use when user says \"analyze results\", \"compare\", or ne |
| `aris-auto-review-loop` | Autonomous multi round research review loop. In Copilot CLI it defaults to the native complementary rubber duck subagent with host event model evidenc |
| `aris-auto-review-loop-llm` | Autonomous research review loop using any OpenAI compatible LLM API. Configure via llm chat MCP server or environment variables. Trigger with \"auto r |
| `aris-citation-crosscheck` | Conditionally double blind bibliographic cross check (double blind only when the host can isolate the web agent; a flag only heuristic when isolation  |
| `aris-deepxiv` | Search and progressively read open access academic papers through DeepXiv. Use when the user wants layered paper access, section level reading, trendi |
| `aris-embodiment-description` | Write detailed embodiment descriptions for patent specifications. Use when user says \"撰写实施例\", \"write embodiment\", \"实施例描述\", \"detailed descriptio |
| `aris-exa-search` | AI powered web search via Exa with content extraction. Use when user says "exa search", "web search with content", "find similar pages", or needs broa |
| `aris-experiment-plan` | Turn a refined research proposal or method idea into a detailed, claim driven experiment roadmap. Use after `research refine`, or when the user asks f |
| `aris-formula-derivation` | Structures and derives research formulas when the user wants to 推导公式, build a theory line, organize assumptions, turn scattered equations into a coher |
| `aris-grant-proposal` | Draft a structured grant proposal from research ideas and literature. Supports KAKENHI (Japan), NSF (US), NSFC (China, including 面上/青年/优青/杰青/海外优青/重点), |
| `aris-idea-creator` | Generate and rank research ideas given a broad direction. Use when user says "找idea", "brainstorm ideas", "generate research ideas", "what can we work |
| `aris-idea-discovery` | Workflow 1: Full idea discovery pipeline to go from a broad research direction to validated, pilot tested ideas. Use when user says \"找idea全流程\", \"id |
| `aris-idea-discovery-robot` | Workflow 1 adaptation for robotics and embodied AI. Orchestrates robotics aware literature survey, idea generation, novelty check, and critical review |
| `aris-integrity-forensics` | Run the Anti Autoresearch integrity forensics sweep (span anchored evidence ledger → GPT auditors propose findings → a rules only reporter that lists  |
| `aris-keenable-search` | Keyless web search and page fetch via Keenable. Use when user says "keenable search", "web search without an API key", "fetch this page as markdown",  |
| `aris-kill-argument` | Two thread adversarial review: a fresh reviewer constructs the strongest 200 word rejection memo, then a second fresh reviewer defends the paper point |
| `aris-meta-apply` | Privileged applier that LANDS meta optimize / corpus audit patches the user approved — the ONLY skill permitted to mutate the skill corpus from a self |
| `aris-novelty-check` | Verify research idea novelty against recent literature. Use when user says "查新", "novelty check", "有没有人做过", "check novelty", or wants to verify a rese |
| `aris-overleaf-sync` | Two way sync between a local paper directory and an Overleaf project, so ARIS audit/edit workflows stay on the local copy while collaborators edit in  |
| `aris-paper-claim-audit` | Zero context verification that every number, comparison, and scope claim in the paper matches raw result files. Uses a fresh cross model reviewer with |
| `aris-paper-compile` | Compile LaTeX paper to PDF, fix errors, and verify output. Use when user says \"编译论文\", \"compile paper\", \"build PDF\", \"生成PDF\", or wants to compi |
| `aris-paper-illustration-image2` | Generate publication quality academic illustrations through a local Codex app server bridge that uses Codex native image generation. This is a separat |
| `aris-paper-plan` | Generate a structured paper outline from review conclusions and experiment results. Use when user says \"写大纲\", \"paper outline\", \"plan the paper\", |
| `aris-paper-poster` | DEPRECATED — superseded by /paper poster html. Kept only as a redirect for muscle memory; do not use for new posters. |
| `aris-paper-poster-html` | DEFAULT poster pipeline — build an academic conference poster (ICML/NeurIPS/ICLR/CVPR/...) as a single HTML/CSS file with measurement driven hard gate |
| `aris-paper-slides` | Generate conference presentation slides (beamer LaTeX → PDF + editable PPTX) from a compiled paper, with speaker notes and full talk script. Use when  |
| `aris-paper-write` | Draft LaTeX paper section by section from an outline. Use when user says \"写论文\", \"write paper\", \"draft LaTeX\", \"开始写\", or wants to generate LaTe |
| `aris-patent-novelty-check` | Assess patent novelty and non obviousness against prior art. Use when user says \"专利查新\", \"patent novelty\", \"可专利性评估\", \"patentability check\", or  |
| `aris-patent-review` | Get an external patent examiner review of a patent application. Use when user says \"专利审查\", \"patent review\", \"审查意见\", \"examiner review\", or want |
| `aris-prior-art-search` | Search patent databases and academic literature for prior art relevant to an invention. Use when user says \"现有技术检索\", \"prior art search\", \"专利检索\", |
| `aris-proof-checker` | Rigorous mathematical proof verification and fixing workflow. Reads a LaTeX proof, identifies gaps via cross model review (external reviewer backend,  |
| `aris-proof-orchestrator` | Manage a stateful, run directory based proof project: continuation across runs, run local source bookkeeping, manual GPT Pro handoff packages when a l |
| `aris-proof-writer` | Writes rigorous mathematical proofs for ML/AI theory. Use when asked to prove a theorem, lemma, proposition, or corollary, fill in missing proof steps |
| `aris-rebuttal` | Workflow 4: Submission rebuttal pipeline. Parses external reviews, enforces coverage and grounding, drafts a safe text only rebuttal under venue limit |
| `aris-render-html` | Render an ARIS Markdown / JSON artifact (IDEA_REPORT, AUTO_REVIEW, KILL_ARGUMENT, PAPER_PLAN, research wiki state, etc.) into a single file HTML view  |
| `aris-research-pipeline` | Full end to end research pipeline: from a broad research direction through idea discovery, experiments, and review all the way to a polished paper PDF |
| `aris-research-refine-pipeline` | Run an end to end workflow that chains `research refine` and `experiment plan`. Use when the user wants a one shot pipeline from vague research direct |
| `aris-result-to-claim` | Use when experiments complete to judge what claims the results support, what they don't, and what evidence is still missing. Codex MCP evaluates resul |
| `aris-semantic-scholar` | Search published venue papers (IEEE, ACM, Springer, etc.) via Semantic Scholar API. Complements /arxiv (preprints) with citation counts, venue metadat |

### T4 社科研究套件（scholar-*，36 个）　`36 个`

| Skill | 功能 |
|---|---|
| `scholar-analyze` | Run data analytics and produce publication quality tables and visualizations for social science research. Saves regression tables (HTML/TeX/docx), fig |
| `scholar-annotate` | Turn unstructured text into validated, structured variables at corpus scale with LLMs: codebook design, dev/gold set construction, DSPy prompt optimiz |
| `scholar-auto-improve` | Automatic quality auditor and continuous improvement engine for the scholar skill suite. Four modes: (1) OBSERVE — post skill output audit (run after  |
| `scholar-auto-research` | Stable, deterministic social science research paper pipeline from idea or data to verified manuscript, citations, replication package, and final md/do |
| `scholar-brainstorm` | Generate research questions from existing materials — codebooks, survey questionnaires, datasets, or published papers/abstracts. Three modes: DATA (da |
| `scholar-causal` | Comprehensive causal inference toolkit for social science research. Covers DAG construction, method selection, and thirteen identification strategies  |
| `scholar-citation` | Full citation management for social science manuscripts. Eight modes: (1) INSERT — add in text citations to uncited claims; (2) AUDIT — find orphans,  |
| `scholar-code-review` | Systematic multi agent code review of all analysis scripts produced in a project. 6 specialized agents review for: (1) correctness & logic errors, (2) |
| `scholar-collaborate` | Multi author research collaboration management. Covers CRediT role assignment, task delegation and tracking, co author communication templates, contri |
| `scholar-compute` | Design and execute computational social science analyses across 11 modules: text as data/NLP (STM, BERTopic, Wordfish, BERT, conText embedding regress |
| `scholar-conceptual` | Build original theoretical frameworks and produce publication quality conceptual diagrams for social science research. Two modes: (1) THEORIZE — const |
| `scholar-data` | Comprehensive open data directory (100+ datasets across 14 categories) with auto fetch capability, plus data collection instrument design, variable di |
| `scholar-design` | Plan a rigorous research design, run power analysis, specify variables, select an analytic strategy, design computational studies (NLP/ML/networks/ABM |
| `scholar-eda` | Conduct exploratory data analysis (EDA) before hypothesis testing. Run when the user has a dataset and needs to load data, build the analytic sample,  |
| `scholar-ethics` | Research ethics toolkit for social scientists. Covers (1) AI tool data privacy audit — document and report how data was handled when using tools like  |
| `scholar-evaluation` | Systematically evaluate scholarly work using the ScholarEval framework, providing structured assessment across research quality dimensions including p |
| `scholar-hypothesis` | Develop theoretically grounded hypotheses and draft publication ready Theory sections. Covers puzzle framing (5 types: anomaly, contradiction, extensi |
| `scholar-idea` | Explore broad social science ideas and convert them into formal, researchable questions. Use when the user has an early stage topic, puzzle, or rough  |
| `scholar-init` | Initialize a new research project directory for open scholar skill. Creates the standard layout (data/raw, data/interim, data/processed, materials, ou |
| `scholar-journal` | Format, select, and prepare a manuscript for journal submission. 5 modes: FULL PACKAGE (structure audit + checklist + cover letter + open science), FO |
| `scholar-knowledge` | User scoped, cross project knowledge graph that persists extracted intellectual content (findings, mechanisms, theories, paper relationships) across p |
| `scholar-ling` | Design and analyze studies in sociolinguistics, language variation, acoustic phonetics, discourse analysis, language contact, and computational lingui |
| `scholar-lit-review` | Conduct a systematic literature review that maps the current landscape of a research question. Produces a structured literature landscape map (field e |
| `scholar-lit-review-hypothesis` | Conduct a systematic literature review AND develop theory and hypotheses in one integrated workflow. Use when the user wants to map existing knowledge |
| `scholar-monitor` | Current awareness literature monitoring for social sciences. Tracks new publications from top journals (ASR, AJS, Demography, Social Forces, NHB, NCS, |
| `scholar-open` | Implement open science practices for a social science study. Five modes: (1) PREREGISTER — OSF / AsPredicted / EGAP / Registered Reports; secondary da |
| `scholar-openai` | External review via OpenAI Codex CLI agents. Spawns multiple parallel Codex agents (codex exec) to independently review analysis scripts, verify manus |
| `scholar-polish` | Personalize and refine academic manuscript writing style by injecting distinctive authorial micro patterns (tiny topos). Detects and replaces generic  |
| `scholar-qual` | Qualitative research methods toolkit for social sciences. Covers codebook development, grounded theory coding (open, axial, selective), Braun & Clarke |
| `scholar-rag` | Build and query a local vector database + GraphRAG over your entire reference library (Zotero or a PDF folder) for literature review. Downloads/locate |
| `scholar-replication` | Build, document, test, and validate a journal ready replication package for social science research. Six modes: (1) BUILD — assemble scripts, data, do |
| `scholar-respond` | Simulate peer review, draft point by point responses to reviewer comments, revise a manuscript, plan a resubmission to a new journal after rejection,  |
| `scholar-safety` | Real time data privacy and leakage protection layer for AI assisted research. Before any file is read by Claude Code and transmitted to Anthropic's AP |
| `scholar-simulate` | Run LLM powered social simulations at scale: silicon sampling, generative ABM, survey/vignette/conjoint experiments, opinion dynamics. Multi provider  |
| `scholar-verify` | Two stage verification of analysis to manuscript consistency using a 4 agent panel. Stage 1: Compare raw analysis outputs (CSVs, HTML tables, figure f |
| `scholar-write` | Draft, revise, or polish any section of a social science manuscript — Introduction, Theory, Methods, Results, Discussion, Abstract, or full paper. Sav |

### T5 中文写作体系（research-writing-assistant v3）　`17 个`

| Skill | 功能 |
|---|---|
| `brainstorming-research` | Use before writing any paper clarifies paper type, discipline, topic, methodology, and chapter structure through natural dialogue |
| `environment-setup` | Use when Python environment setup is needed for data visualization or conda installation is required |
| `evidence-driven-writing` | Use when writing or revising Introduction, Related Work, background, literature synthesis, or any section where references must drive claims |
| `experiment-results-planning` | Use when designing experiments, result tables, mock planning data, evaluation protocols, or results sections before real data are final |
| `figures-diagram` | Use when creating flowcharts, architecture diagrams, or conceptual diagrams generates prompts for image AI |
| `figures-python` | Use when creating data visualizations for papers generates publication quality plots with top journal color schemes |
| `latex-output` | Use when user requests LaTeX format output or has provided school/journal LaTeX templates |
| `paper-orchestration` | Use when a research writing task spans multiple sections, medium sized revisions, full paper drafting, or repeated quality failures |
| `prompts-collection` | Use for translation, polishing, or de AI ification of academic text provides ready to use prompt templates |
| `research-writing-assistant` | Use when writing academic papers, theses, or research articles supports brainstorming, chapter writing, literature review, and LaTeX output |
| `using-research-writing` | Use when starting any research writing task establishes workflow and routes to appropriate skills |
| `verification` | Use when about to claim work is complete, a chapter is finished, or references are verified requires running verification commands and confirming outp |
| `writing-chapters` | Use when writing paper chapters requires completed brainstorming, writes one chapter at a time with user confirmation |
| `writing-core` | Use when writing or revising academic papers, especially Chinese journal manuscripts, that need natural prose, de AI ification, Markdown formatting, o |
| `writing-humanities` | Use when writing humanities or social science papers provides discipline specific writing guidance |
| `writing-law` | Use when writing law papers provides legal writing conventions, citation formats, and argumentation guidance |
| `writing-medical` | Use when writing medical, biological, or clinical research papers provides IMRaD structure and reporting guidelines |

### T6 学术排版与投稿工程　`8 个`

| Skill | 功能 |
|---|---|
| `bib-search-citation` | Search and cite from local BibTeX/BibLaTeX .bib libraries, including Zotero exports. Use to find, filter, preview, export, or generate LaTeX/Typst cit |
| `cover-letter` | Submission cover letter assistant for existing LaTeX manuscripts. Use to generate, optimize, align check, preflight, and journal fit check cover lette |
| `latex-defense-zh` | Chinese thesis defense deck builder for existing XeLaTeX PhD or master thesis repositories. Extracts chapters, figures, equations, tables and publicat |
| `latex-paper-en` | English LaTeX assistant for existing .tex journal or conference papers. Use for compile repair, venue formatting, bibliography/citation checks, sectio |
| `latex-thesis-zh` | 中文 LaTeX 学位论文助手，面向已有 .tex 硕博论文工程与学位论文评阅书：编译诊断、GB/T 7714、模板识别、结构/格式/公式断行、术语一致性、逻辑与文献综述、方法/工程应用章、标题优化、去 AI 味、主张前置（自我削弱/免责句后置）检查、单元润色与漂移核对、盲审隐匿、对照学校规范逐项终 |
| `paper-audit` | Reviewer style audit and submission gate for academic papers in .tex, .typ, or .pdf. Use for peer review critique, readiness/gate decisions, blocker t |
| `paper-writing-studio` | Use this academic writing skill to polish or translate academic writing with an explicit Nature, IEEE, Elsevier, or neutral profile. Selects a profile |
| `typst-paper` | Typst paper assistant for existing .typ manuscripts in English or Chinese. Use for compile/export diagnosis, venue formatting, BibTeX/Hayagriva checks |

### T7 情报检索与深度调研　`7 个`

| Skill | 功能 |
|---|---|
| `deep-research` | Runs a deep, survey grade literature investigation on a research topic: freezes research questions, searches from multiple adversarial perspectives, v |
| `ps-deep-research` | 四阶段递归深度研究。好奇循环广泛探索 → 深度推理检测盲区 → 同行评审对抗验证 → 采纳优化后交付顾问级报告。适用于选型 / 竞品对比 / 技术调研 / 可行性评估 / 趋势综合等需跨多权威源交叉验证的开放问题；单点事实、写代码、纯计算、简单 how to 不要用。 研究不是流水线，是四个可递归组 |
| `research` | Conduct preliminary research on a topic and generate research outline. For academic research, benchmark research, technology selection, etc. |
| `research-add-fields` | Add field definitions to existing research outline. |
| `research-add-items` | Add items (research objects) to existing research outline. |
| `research-deep` | Read research outline, launch independent agent for each item for deep research. Disable task output. |
| `research-report` | Summarize deep research results into markdown report, cover all fields, skip uncertain values. |

### T8 绘图与可视化　`4 个`

| Skill | 功能 |
|---|---|
| `document-illustrator` | 基于文档内容自动生成配图。AI 智能分析文档结构，归纳核心要点， 为每个主题生成符合特定风格的配图。支持封面图生成和自定义图片比例。 使用场景：当用户需要为文档、文章、笔记生成配图时。 关键词：配图、插图、illustration、generate images、document images |
| `markdown-mermaid-writing` | Comprehensive markdown and Mermaid diagram writing skill. Use when creating any scientific document, report, analysis, or visualization. Establishes t |
| `paper-2-web` | This skill should be used when converting academic papers into promotional and presentation formats including interactive websites (Paper2Web), presen |
| `science-figures` | 基于 scienceplots 库的出版级学术论文配图生成器。支持 bar/grouped_bar/heatmap/scatter/line/box/violin/forest/ histogram/density/pie/donut/radar/surface/contour/scatter3d/ |

### T9 写作质量与去 AI 味　`6 个`

| Skill | 功能 |
|---|---|
| `nature-citation` | Find and verify Nature/CNS family literature supporting manuscript claims, with claim to source mapping and reference manager export. Use for Nature系列 |
| `nature-data` | Draft or audit manuscript Data/Code Availability statements, dataset access routes, repository plans, and FAIR metadata. Use for 数据可用性声明、数据共享、数据仓库选择 a |
| `nature-statistics` | Audit or improve manuscript statistical reporting, including experimental units, replication, uncertainty, tests, and figure statistics. Use for 统计审查、 |
| `no-ai-slop` | Edit drafts into sharper, more human writing while preserving the writer's personal voice, or detect AI slop patterns without rewriting. Use when the  |
| `stop-slop` | Remove AI writing patterns from prose. Use when drafting, editing, or reviewing text to eliminate predictable AI tells. |
| `sync-docs` | Synchronize content across presentation slides, speaker script, and manuscript/paper. Audits for stale references, numbers, citations, and version mis |

### T10 数据、选题与实验支撑　`9 个`

| Skill | 功能 |
|---|---|
| `csv-data-summarizer` | Analyzes CSV files, generates summary stats, and plots quick visualizations using Python and pandas. |
| `data-analysis-pro` | End to end data analysis assistant. Covers data processing, insight generation, report writing, and data visualization workflows. Always approaches ta |
| `find-paper-references` | 自动为学术论文 Markdown 文件查找参考文献。读取论文全文，识别每个需要引用的知识点（流行病学数据、机制描述、已有研究结论等），为每个知识点通过 PubMed 检索 3 5 篇最相关文献，在原文句末插入 [PMID:XXXXXXXX] 标记，并生成独立的候选参考文献列表文件。 本 skill  |
| `lab-report-writer` | Generate complete, template aware lab reports for any course from experiment task books, related files, report templates, sample finished reports, raw |
| `open-notebook` | Self hosted, open source alternative to Google NotebookLM for AI powered research and document analysis. Use when organizing research materials into n |
| `qinyan-topic-analysis` | 沁言学术AI选题分析 基于大量文献检索结果，为科研人员提供智能选题建议，包括选题方向、研究价值、研究内容概述、研究难点分析和相关文献推荐。使用沁言学术OpenAPI进行文献检索。触发词：选题分析、选题建议、研究选题、topic analysis、research topic、帮我选题、选题推荐 |
| `skill-library-audit` | 技能库健康体检工具。检测完全重复的技能目录、frontmatter 与目录名不一致、功能重叠竞争，并统计技能库规模与体积分布。当用户刚批量安装过技能、怀疑有重复、技能太多想整理，或说"技能重复了""检查技能库""整理技能库"时使用。 |
| `summarize` | 智能内容摘要工具，支持长文本、文档、网页内容自动摘要，提取核心要点、关键词，支持自定义摘要长度。 |
| `vibe-research-workflow` | Guides AI assisted research across three sub flows, Vibe Coding, Vibe Figure, and Vibe Writing, with behavioural rules that keep the user in charge of |
