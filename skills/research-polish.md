---
name: research-polish
description: 学术文本润色与去 AI 味融合 SOP（v5，覆盖 18 个源技能）。按「立标杆—锁事实—双清单扫描—三级定性—结构层重写—语体回正—双闸校验」七段式执行中文去 AI 痕迹、英文润色与中译英、语体指纹迁移、降重改写、改后审校五类活；字数默认守恒 ±5%，事实要素零改动，任何越界改动逐条标出待作者确认。
whenToUse: 用户说「这段太像 AI」「帮我润色」「改得像人写的」「降重」「改成 XX 期刊的风格」「英文润色 / 中译英」「改完审一遍」「出个精修报告」时；稿件投稿前、查重后、AI 检测后、返修前处理时。
---

# 学术润色（融合 SOP · v5）

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-polish.md")`。

## 一、先判断：这活属于哪类

| 诉求 | 能力卡 | 主用 | 关键约束 | 交付物 |
| --- | --- | --- | --- | --- |
| 「太像 AI 写的」 | `polish.deai` | paper-deweight | 字数 ±5%，删套话不删信息 | 改后稿 + 逐处说明 |
| 「英文润色 / 中译英」 | `polish.en` | paper-polish | 忠实原意优先于一切规则 | 带批注英文稿 + 越界确认表 |
| 「改成这个刊物／这个作者的样子」 | `polish.voice` | scholar-polish | 六维指纹量化，改前改后对照 | 改稿 + 指纹对照表 |
| 「降重／重写这段，逻辑顺一点」 | `polish.rewrite` | paper-deweight | 结构层重写，术语数值锁死 | 改稿 + 分段改动块 |
| 「改完审一遍／出精修报告」 | `polish.audit` | paper-revision-sop | 无改前稿则声明无法判越界 | 审校报告 + 返工清单 |

拿不准时调 `research_playbook(task=用户原话)`，不要自己猜。多类混在一起时**按顺序做**：结构（rewrite/deai）→ 语体（voice）→ 英文（en）→ 审校（audit）。顺序反了会把活做两遍：先换词再改结构，第二遍改完第一遍的句子全不通。

## 二、能力卡索引（5 张）

`polish.deai`、`polish.en`、`polish.voice`、`polish.rewrite`、`polish.audit`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_gate`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
