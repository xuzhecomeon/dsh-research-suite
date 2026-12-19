---
name: research-grant
description: 国自然基金标书（NSFC 申请书）全流程 SOP（v4.3.1，融合 7 个源技能）：政策门控→选题与科学问题→证据台账与论证蓝图→章节写作→技术路线图→文献与代表作→本子诊断→修改复检→提交前检查。2026 默认 EVIDENCE_AND_AUDIT_ONLY，不伪造文献/数据/政策，不承诺资助。
whenToUse: 用户提到国自然、NSFC、基金标书、本子、申请书、青年 A/B/C、面上、地区、重点、科学问题、技术路线图、本子把脉/体检、模拟评审、代表作、申请代码、标书修改/复检/提交前检查时。只查通用基金写作理念时先用 `ideation.grant`。
---

# 国自然基金标书全流程（融合 SOP · v4.3.1）

> 执行细节按 `research_playbook(task, domain="grant")` / `research_capability(id)` 展开；完整协议见 `research_kb_read(file="sop/research-grant.md")`。**不要预读全部 SOP 或源技能。**

## 一、先过政策门控（首次/跨年度/跨类别）

首次进入年度/类别（跨年度或换类别/模板）先落 `grant.policy-gate`：核对年度、类别、表单、资金管理、研究属性、申请代码与 AI 边界；已核对后可直接当前阶段卡（卡片带前置提醒）。2026 未核实到允许辅助起草政策时默认 **EVIDENCE_AND_AUDIT_ONLY**：只交证据台账、论证图、任务书、诊断/修改任务、图表方案、文献核查与检查表，不产出可直接粘贴的成稿正文。政策来源记名称/核查日期，未知标“待确认”。

## 二、能力卡索引（10 张，按阶段选一张）

| 阶段 | 诉求 | 能力卡 | 交付 |
| --- | --- | --- | --- |
| 0 | 年度/类别/资格/模板/AI 边界 | `grant.policy-gate` | 范围与政策核对卡 |
| 1 | 选题、题目、科学问题、申请代码 | `grant.topic-question` | 候选表+问题凝练 |
| 2 | 证据台账、论证图、章节任务书 | `grant.evidence-blueprint` | CL 台账+论证图+任务书 |
| 3 | 各章节写作与修改 | `grant.section-writing` | 诊断/任务书/条件化骨架 |
| 4 | 技术路线图、关系图、图表清单 | `grant.roadmap-figures` | .drawio 源图+导出+校验 |
| 5 | 文献检索、引用、代表作、撞题 | `grant.literature-refs` | 引用表+代表作评估 |
| 6 | 本子把脉、体检、模拟评审 | `grant.benzi-audit` | F 编号分级诊断报告 |
| 7 | 修改后复检、闭环 | `grant.revision-recheck` | 复检状态表+剩余风险 |
| 8 | 定稿、形式审查、提交前检查 | `grant.final-submission` | 提交前检查表 |
| W（按需并行，非阶段8后必经） | 严格建档、可校验可交接 | `grant.workspace-full` | 工作区+校验记录 |

拿不准时调 `research_playbook(task=用户原话, domain="grant")`；返回卡带【步骤导航】（含流程 id/阶段名，W 单列为按需入口），不一次读全 10 张卡。

## 三、跨域交接

- 文献：`literature.search-plan`、`literature.federated-search`、`literature.doi-validate`。
- 统计/图件：`stats.*`、`figures.statplot`、`figures.flow`。
- 润色/格式/幻灯：`polish.audit`、`format.doc-audit`、`slides.deck-system`。

## 四、硬约束

1. 先固定目标稿、年度、类别与作者模式。
2. 文献须可核对 DOI/书目，未核实不入正式引用表；不得称“首次/无人研究/填补空白”。
3. 诊断四档：必改/待核实/建议改/可润色；每条给位置、影响与最小动作。
4. 图表只画正文已有信息；未渲染/未验收须说明。
5. 不承诺获资助、不替代官方形式审查或评审；提交由申请人在官方系统确认。