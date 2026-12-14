---
name: research-writing
description: |
  论文写作与成稿融合 SOP：中文医学论著、中文学术语体、英文 SCI、综述与 Meta、CARE 病例、学位论文、摘要、图表、讨论局限、引文、蓝图与投稿包。含任务判定树、14 张能力卡、错误清单与交付前自检。
whenToUse: 需要写或改论文的任一节、按目标刊迁移体例、写摘要与图表题注、排参考文献、组投稿包时使用；纯统计建模转 research-stats，正式绘图与机制图转 research-figures，润色成篇转 research-polish，审稿回复转 research-review。
---

# 论文写作与成稿：融合执行规程

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-writing.md")`。

## 一、本域任务判定树

先判任务，再选卡。判错的代价是返工：证据未齐就写讨论、体例未锁就排参考文献，改一次要连带重排图表与编号。

1. **写中文临床或基础研究论著** → `writing.zh-imrad`；语言不过关再走 `writing.zh-voice`。判定信号是「论著」「中华系列」以及稿子里已有研究对象与统计结果。
2. **按某刊要求改体例、或不知投哪家** → `writing.journal-profile`；最后一步排参考文献与上标 → `writing.citation`。
3. **写英文 SCI** → `writing.en-sci`；摘要与题名单独成任务时 → `writing.abstract`。中文稿转英文也走英文卡，但先过论证与语体，直译会把省略主语带成病句。
4. **写综述** → `writing.review`。检索式、去重与筛选记录由文献域产出，本域只负责写成稿与引文落位。
5. **罕见病例、个案、短篇报道** → `writing.case-report`（CARE 结构）。
6. **学位论文、开题报告、盲审版、评阅意见回复** → `writing.thesis`。
7. **图表题注、图表与正文对不上、分辨率与三线表** → `writing.figure-table`；要新出图或改机制图转 research-figures。
8. **讨论写不长、结论被指过强、局限不会写** → `writing.discussion`。
9. **引言写不出缺口、贡献说不清、相关工作像流水账** → `writing.evidence`。
10. **整篇排期、多章分派、先写哪节** → `writing.blueprint`。
11. **附信、声明、数据可用性、投稿包归档** → `writing.submission`。

跨域转出：数据清洗、检验选择、效应量与 P 值回 research-stats；检索式与 PRISMA 数字由 research-literature 产出；术语与图件规格冲突时以目标刊 Guide for Authors 为准。凡是「算」的事，写作域不复算，只引用。

## 二、能力卡索引（16 张）

`writing.zh-imrad`、`writing.zh-voice`、`writing.en-sci`、`writing.journal-profile`、`writing.review`、`writing.case-report`、`writing.thesis`、`writing.abstract`、`writing.figure-table`、`writing.discussion`、`writing.evidence`、`writing.citation`、`writing.blueprint`、`writing.submission`、`writing.paper-workshop`、`writing.claim-ledger`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_gate`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
