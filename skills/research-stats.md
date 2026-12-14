---
name: research-stats
description: 科研统计融合技能，全程用 R 执行：六道数据闸门先于任何数字落地，方法必须与研究设计匹配，报告必须给效应量与 95% 置信区间。覆盖基线表、两组与多组比较、纵向轨迹、回归、生存分析、预测模型、可解释性、倾向评分与真实世界证据、诊断试验、Meta 分析、孟德尔随机化、复杂抽样、缺失值插补、样本量、相关一致性、数据清洗与统计报告审查。
whenToUse: 用户提出统计与数据分析需求时使用，包括做基线表、选检验、拟合回归、画生存曲线、建预测模型、跑 PSM 或 IPTW、做诊断试验、合并 Meta、做孟德尔随机化、处理 NHANES 加权数据、做多重插补、算样本量、算 ICC 与 Kappa、清洗数据或审查统计报告。
---

# 科研统计融合技能（v4.2.0）

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-stats.md")`。

## 一、本域任务判定树

先判断用户说的到底是哪件事，再进对应能力卡。判定顺序如下，命中即停：

1. 数据还没变成可分析形态（格式乱、码表不明、千分位、日期倒挂、含身份证号）→ `stats.clean`；若涉及患者隐私外传，先走本卡的本地扫描与分级。
2. 目的是描述样本特征或做 Table 1 → `stats.baseline`。
3. 比较两组 → `stats.twogroup`；三组以上或纵向重复测量 → `stats.multigroup`；要把多时点归成几条轨迹 → `stats.trajectory`。
4. 要估计暴露与结局的关联并调整混杂 → `stats.regression`；随访时间与事件状态已经存在 → `stats.survival`。
5. 要做一个能给出概率的临床工具 → `stats.prediction`；要解释已有模型为什么这样判 → `stats.interpret`。
6. 观察性数据里治疗不是随机分配的 → `stats.psm`；数据来自复杂抽样（NHANES 等）→ `stats.survey`。
7. 有金标准要评价某个指标 → `stats.diagnostic`；要把多项研究合并 → `stats.meta`；要用遗传工具推因果 → `stats.mr`。
8. 数据有缺失、不知道该删还是插补 → `stats.missing`；研究还没开始、要算需要多少例 → `stats.power`；要评价两个测量能不能互换 → `stats.corr`。
9. 稿子写完了但统计部分被审稿人质疑，或自己要交稿前核一遍 → `stats.reportaudit`。

三条越界规则：涉及文献检索与筛选流程（PRISMA 数字）先走文献域，本域只做合并计算；涉及论文文字润色走润色域；涉及绘图最终排版走绘图域——但统计图的数据与标注必须回到本域核对。**统计执行永远在本域，不外包。**

## 二、能力卡索引（18 张）

`stats.baseline`、`stats.twogroup`、`stats.multigroup`、`stats.trajectory`、`stats.regression`、`stats.survival`、`stats.prediction`、`stats.interpret`、`stats.psm`、`stats.diagnostic`、`stats.meta`、`stats.mr`、`stats.survey`、`stats.missing`、`stats.power`、`stats.corr`、`stats.clean`、`stats.reportaudit`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_data_check`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
