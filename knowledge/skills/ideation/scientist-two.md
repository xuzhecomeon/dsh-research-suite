---
name: scientist-two
description: |
  Google Cloud AI Research 与滑铁卢大学的自主科研多智能体框架（arXiv:2609.19644）的方法与结果速查：
  「抽取人类 SOTA 的局限 → 生成并按新颖度排序 idea → 子集验证再全量 → 消融驱动改进 →
  写作与评审—反驳闭环 → 元评审把关」六阶段流水线，以及 107 题基准上的实测数字与四条局限。
  用来借它的流程做法（选题发散、实验设计、评审反驳、完整性核验），不用于宣称它能替代研究者，
  也不适用于湿实验与临床数据场景。
license: 论文版权归作者所有，按 arXiv:2609.19644 的非独占分发条款流通；项目网站与 86 篇生成论文为 Apache-2.0
author: Jaehyun Nam, Jinsung Yoon, Yanzhou Pan, Yubo Wang, Rui Meng, Parthasarathy Ranganathan, Tomas Pfister（Google Cloud AI Research / University of Waterloo）
source: https://arxiv.org/abs/2609.19644
---

# ScientistTwo：自主科研多智能体框架（方法与结果速查）

## 一、这是什么

- **论文**：*ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI*，arXiv:2609.19644v1，2026-09-17 提交，71 页。
- **作者与机构**：Jaehyun Nam、Jinsung Yoon、Yanzhou Pan、Yubo Wang、Rui Meng、Parthasarathy Ranganathan、Tomas Pfister；Google Cloud AI Research 与 University of Waterloo。
- **项目网站**：https://scientist-two.github.io/ （仓库 https://github.com/scientist-two/scientist-two.github.io ，Apache-2.0）。
- **它不是可安装的软件**：官方没有放出系统代码，也没有统一代码仓库；对外发布物只有论文、项目网站（含演示视频与 86 篇生成论文）。论文称每篇生成论文附带可执行代码，但网站未单独提供代码下载入口。
- **本条技能的用途**：把论文里**可被人类研究者借用的流程做法**与**实测数字、局限**整理成可检索条目。原文全文在随包资产 `paper/ScientistTwo_arXiv2609.19644.md`。

## 二、实测结果（论文口径，非本插件复现）

基准：107 个研究问题，取自 ICLR 2026、NeurIPS 2025 已接收论文与 ICML 2026 Spotlight 论文的题目与代码。

| 指标 | 数值 | 口径说明 |
| --- | --- | --- |
| 目标问题取得进展 | 86 / 107（80.4%） | 「取得进展」= 相对人类 SOTA 基线有可复现的提升 |
| 相对人类 SOTA 平均提升 | +25.2% | **相对提升**，不是绝对性能差；中位提升 7.7% |
| ScholarPeer 评审均分 | 7.5 ± 1.3 / 10，接收率 91.9% | ScholarPeer 是该系统自建的自动评审器 |
| Stanford Agentic Reviewer 均分 | 5.7 ± 0.6 / 10，接收率 72.1% | 斯坦福的独立自动评审器 |
| 完整性审计（CoE Integrity Audit） | 4 / 4 通过 | 分数可复现 49/49；规格违背 0/49；伪造引用 0/1814；方法—代码一致 49/49 |
| 单任务成本 | 约 3,800 美元 | 论文 Limitations 自述 |

对照基线（同一批评审器打分）：ICLR 2026 已接收 6.8±1.6 / 5.2±0.7；NeurIPS 2025 已接收 6.2±1.9 / 5.5±0.7；ICML 2026 Spotlight 6.9±1.5 / 6.1±0.5；Agent4Science 2025 已接收的 AI 生成论文 3.0±0.0 / 3.8±0.4（接收率 0%）。与 AutoSOTA 对比：ScientistTwo 86 篇、中位提升 7.7%、平均 25.2%；AutoSOTA 105 篇、中位 2.7%、平均 7.5%。

**读这组数字必须同时记住三件事**：

1. 评分由 AI 评审器给出，不是顶会真实同行评审，AI 评 AI 存在偏好趋同的可能。
2. 107 个问题全部来自人类已发表的论文，系统做的是**在既有问题上推进**，不是自主发现值得研究的新问题。
3. 任务集中在数据、代码、指标与算力条件都比较稳定的机器学习领域，结论不能直接外推到需要实体实验、临床数据或其他领域验证的场景。

## 三、六阶段流水线（论文 §3.1–3.6）

| 阶段 | 关键 agent | 做什么 | 人类研究者能借什么 |
| --- | --- | --- | --- |
| ① 生成种子 idea（§3.1） | Limitation Extractor / Limitation Verifier / Idea Generator / Novelty Checker | 先抽人类 SOTA 方法的局限，校验器判断「这组局限够不够指导新改进」，不够就补抽，循环到够用或到轮次上限；再生成候选 idea 并按新颖度分数排序 | **先写清局限再发散**，且用独立一步校验局限是否够用；新颖度只用来排序，不当否决票 |
| ② 评估 idea（§3.2） | Baseline Coding Agent / Subset Coding Agent / Subset Critic / Full-Set 扩展 | 先在基准子集上复现基线得到 E_base，再实现 idea 得到 E_h，由 Critic 对比并给出类别判定与反馈；通过后才扩到全量 | **子集先验证、全量后确认**；判据是「是否优于复现出来的基线」，不是「是否跑通」 |
| ③ 精炼 idea（§3.3） | Idea Evolver / Idea Refiner | 从既往实验轨迹演化 idea，再在候选里选最佳 | 把「上一轮实验记录」当成下一轮 idea 的输入，而不是每次从零重想 |
| ④ 消融（§3.4） | Ablation Study Agent | 拆解每个组件的贡献，判断拆解是否干净，不干净就回去改方法 | 消融是**验证机制**而不是补充材料：拆不干净说明方法没想清 |
| ⑤ 起草（§3.5） | Initial Drafter / Draft Enhancer / Writer Agent / Peer-Review Agent | 把实验日志与 idea 写成 LaTeX 稿件，再由模拟评审 agent 出具评审意见 | 评审意见进的是「改稿清单 + 补实验清单」两栏，不是只改措辞 |
| ⑥ 元评审（§3.6） | Meta-Review Agent / Rebuttal Agent | 元评审判断是否达到投稿标准；不够时由 Rebuttal Agent 设计并执行针对性补实验，再回到 idea 与消融重做，循环到通过 | **评审驱动 idea 精炼**：论文的案例是 LFR-Engram 被判不够格，按评审反馈重做后得到更稳的 FCD-Engram |

## 四、可以直接借用的四件事

1. **选题**：把「先抽局限、再发散、最后按新颖度排序」当成固定顺序。本插件 `ideation.topic` 的 kill criterion 负责收敛，这里补的是**发散前的输入质量**——局限抽得不全，后面的候选一定平庸。
2. **实验设计**：任何 idea 先在子集上跑，并且必须与**自己复现的基线**比，而不是与论文里引用的数字比。本插件 `ideation.design` 的 tracker 可以直接承接这一步。
3. **评审与反驳**：把「评审意见」当补实验的触发器。本插件 `review.rebuttal` 的回复信写作可以借用「先判定这条意见是缺实验还是缺说明，再决定补实验还是改稿」。
4. **完整性核验**：四项审计（分数可复现 / 无规格违背与 reward hacking / 引用零编造 / 方法与代码一致）与本插件 `research_paper` 的门禁思路同源——**门禁只认证据**，不认「作者说没问题」。

## 五、局限与不可外推

- 未稳定达到 spotlight / oral 水准；论文自述当前多为局部算法改进，而非范式级突破。
- 单任务约 3,800 美元成本，学术实验室难以常态化使用。
- 评审分数来自自动评审器，不能当作同行评审结论。
- 基准问题来自已发表论文，不代表「自主发现新问题」的能力。
- 结论限于机器学习类问题；**湿实验、临床数据、需要伦理与注册的场景不适用**。
- 系统代码未公开，无法复现其流水线；本条技能只提供方法层面的参考。

## 六、随包资产

| 路径 | 内容 |
| --- | --- |
| `paper/ScientistTwo_arXiv2609.19644.md` | 论文全文文本（71 页，PyMuPDF 提取，已去 arXiv 页边戳与版面补白；公式与表格版式以原始 PDF 为准） |
| `website/index.html`、`website/static/css/*`、`website/static/js/*` | 项目网站离线存档的文本部分（图片与演示视频未随包） |
| `website/LICENSE.txt` | 网站仓库的 Apache-2.0 许可全文 |

86 篇生成论文的文本另见技能 `scientist-two-generated-papers`。

## 七、出处、许可与引用格式

- 论文版权归作者所有，按 arXiv:2609.19644 的非独占分发条款流通；本插件收录其文本仅供检索，**再分发前请核对 arXiv 条款**。
- 项目网站与 86 篇生成论文：Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io ）。
- 论文摘要页 https://arxiv.org/abs/2609.19644 ，PDF https://arxiv.org/pdf/2609.19644v1 。

BibTeX：

```bibtex
@article{nam2026scientisttwo,
  title     = {ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI},
  author    = {Nam, Jaehyun and Yoon, Jinsung and Pan, Yanzhou and Wang, Yubo and Meng, Rui and Ranganathan, Parthasarathy and Pfister, Tomas},
  journal   = {arXiv preprint arXiv:2609.19644},
  year      = {2026}
}
```

GB/T 7714-2015：

```
NAM J, YOON J, PAN Y, 等. ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI[EB/OL]. arXiv:2609.19644, 2026[2026-12-13]. https://arxiv.org/abs/2609.19644.
```
