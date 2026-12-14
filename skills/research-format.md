---
name: research-format
description: 投稿格式与参考文献融合 SOP：按 GB/T 7714-2015 或目标期刊样式排参考文献、理正文上标编号与文末表的双向对应、桥接 EndNote 与 Zotero 域代码、核查图表题注、组装投稿包、解析期刊要求、交付 docx 或 pdf 终稿。用于「参考文献怎么排」「上标怎么弄」「投稿要准备什么」「图表不合规」「投哪家合适」。
whenToUse: 用户要排参考文献表、改正文引用编号与上标、把 PMID 标记变成可刷新域代码、核查三线表与图件分辨率、准备投稿材料与 cover letter、查期刊字数与格式要求、把定稿导出成 docx 或 pdf 时使用。要检索文献、判断文献真假、做 PRISMA 与证据表请转 research-literature；要重新分析数据请转 research-stats。
---

# 投稿格式与参考文献（research-format）

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-format.md")`。

## 一、本域任务判定树

按用户的抱怨原话分流，不要按用户可能不懂的术语分流。

| 用户说什么 | 实际要什么 | 走哪张卡 | 常见前置 |
| --- | --- | --- | --- |
| 「参考文献格式不对」「要 GB/T 7714」 | 按目标样式重排条目并体检字段 | format.ref-style | 先跑 format.cite-bind 或 doi 校验 |
| 「上标怎么弄」「编号乱了」「编号跳号」 | 正文标记与编号体系重建 | format.intext-cite | 先定 style 与顺序编码制 |
| 「EndNote 更新不了」「Zotero 刷不出来」 | 域代码与占位符桥接 | format.ref-bridge | 先确认用户装了什么 |
| 「能不能自动插引用」「哪句话该引谁」 | 主张与来源绑定、题录抓取 | format.cite-bind | 主张清单先定 |
| 「图表不合规」「图注要写什么」 | 三线表、题注、分辨率核查 | format.figtable | 抄刊约九项硬要求 |
| 「正文排得难看」「要转成 docx」 | 版式参数落实与成稿转换 | format.typeset | 参考文档或刊约 |
| 「PDF 读不出字」「要把图从 PDF 里提出来」 | PDF 摄取、页码校准、批量整理 | format.pdf-pipeline | 先探扫描件与 OCR |
| 「投稿前帮我体检一遍」 | 与参考文档逐项比对 + 机械检查 | format.doc-audit | 有参考 docx 更准 |
| 「投稿要准备哪些材料」 | 投稿包组装与就绪报告 | format.submission-package | 先有 format.journal-fit 结论 |
| 「投哪家合适」「字数超了吗」 | 期刊硬要求解析与候选匹配 | format.journal-fit | 无 IF 数据，只给匹配理由 |
| 「最终交什么格式」 | docx/PDF 交付与命名留档 | format.final-delivery | 前序卡全绿 |

判定树的三条硬规则：

1. **先定样式再动手**。样式不定就排版等于白干，作者截断、年份位置、卷期写法全会变。用户说不出样式时，去目标期刊投稿指南抄「参考文献」小节原文，抄不到就按正文语言所属体系默认（中文刊 GB/T 7714-2015 顺序编码制，西文刊 Vancouver 或 APA）。
2. **先体检再排版**。排一条假文献最贵：排版后再发现 DOI 打不开，全部返工。所以 ref-style 的第一步永远是最便宜的 DOI 可解析性检查，四态里只有 valid 才进排版。
3. **能机械判的必须机械判**。上标数、跳号、孤儿引用、半角标点、字数、图件 DPI、页数都要有数值口径和复核方式，不接受「看起来没问题」。

## 二、能力卡索引（11 张）

`format.ref-style`、`format.intext-cite`、`format.ref-bridge`、`format.cite-bind`、`format.figtable`、`format.typeset`、`format.pdf-pipeline`、`format.doc-audit`、`format.submission-package`、`format.journal-fit`、`format.final-delivery`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_output_check`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
