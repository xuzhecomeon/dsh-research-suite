---
name: research-literature
description: 文献检索、筛选、精读与证据核验融合 SOP：写检索式、留可复现检索日志、双人筛出 PRISMA 数字、精读单篇、评偏倚风险、拼证据矩阵、搭综述骨架、提 Meta 数据、追引文补漏、管文献库、核引用真伪。用于「帮我检索」「怎么筛文献」「精读这篇」「综述怎么写」「Meta 数据怎么提」「参考文献是真的吗」。
whenToUse: 用户要检索文献、定检索式、做纳入排除与 PRISMA 流程图、取全文、精读单篇、做偏倚风险与证据分级、整理证据表、搭综述骨架、补漏查全、整理文献库或核查引用真伪时使用。只排参考文献格式、标正文上标、查期刊要求、组投稿包请转 research-format；效应量合并与森林图请转 research-stats。
---

# 文献检索、筛选、精读与证据核验（research-literature）

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-literature.md")`。

## 一、本域任务判定树

先看「用户手上有什么」，再定走哪张卡；判定顺序固定，不要跳。

| 手上有什么 | 要什么 | 走哪张卡 | 邻近的活交给谁 |
| --- | --- | --- | --- |
| 一句话主题、一个概念 | 能直接粘进库里的检索式 | literature.search-plan | 要落地检索就跑下一张 |
| 要「查全」：系统综述、Meta、标书背景 | 多库检索 + 可复现日志 | literature.federated-search | 筛选接 literature.screen-prisma |
| 一列 DOI、题录 CSV、EndNote 导出 | 先验真再取全文 | literature.doi-validate → literature.fulltext-acquire | 排版归 research-format |
| 几十到几千条题录 | 纳入集与 PRISMA 数字 | literature.screen-prisma | 数据提取接 evidence-matrix |
| 单篇 PDF | 结构化精读笔记 | literature.close-read | 要评质量接 critique |
| 一组研究要横向比 | 证据矩阵、质量列 | literature.evidence-matrix | 效应量合并归 research-stats |
| 已读一批、要搭综述 | 主题骨架、共识与争议、空白 | literature.synthesis | 正文写作归 research-writing |
| 怕漏：引文链、灰色文献 | 前后向追踪与补漏清单 | literature.citation-chase | 增量监测接 scholar-monitor |
| 文献库乱、重复条目多 | 去重后的库与对账报告 | literature.library | 引文插入归 research-format |
| 有人质疑某条引用、投稿前核引用 | 逐条真伪结论与非虚构说明 | literature.fact-check | 修正后的排版由 format 侧接手 |

判定树的三条硬规则：

1. **先验真再加工**。手上已有 DOI 或题录时，第一步永远是 `literature.doi-validate`：一条 DOI 解析失败能省掉后面取全文、精读、进矩阵的全部返工。DOI 无效不等于文献不存在，四态里 `invalid` 要保留并报告，`error` 只当可重试。
2. **要方法就先留痕**。凡交付里要写检索策略，必须在开跑前把检索式与配置写进日志（含哈希），跑完再补命中数、去重数与偏差；事后补写的检索记录不算记录。
3. **灰区即 FAIL**。「多个平台都查不到，但不能断定虚构」属灰区，不进任何交付结论；要么补证据到能判定，要么在交付里显式标为待人工复核并说明查了哪些库。

本域不接的活：参考文献样式排版、正文编号上标、投稿包组装 → research-format；效应量合并、异质性检验、森林图 → research-stats；综述正文撰写与润色 → research-writing；审稿意见与回复信 → research-review。

## 二、能力卡索引（12 张）

`literature.search-plan`、`literature.federated-search`、`literature.doi-validate`、`literature.fulltext-acquire`、`literature.screen-prisma`、`literature.close-read`、`literature.critique`、`literature.evidence-matrix`、`literature.synthesis`、`literature.citation-chase`、`literature.library`、`literature.fact-check`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_doi_check`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
