---
name: research-slides
description: 科研幻灯与汇报的融合 SOP：组会文献汇报、会议 oral 与 spotlight、学位答辩、母版与视觉统一、论文图重出图、备注台词与配速、脚本化批量出片、网页型演示的格式取舍、幻灯与讲稿对账。核心是先把「页数—时长—字号—图分辨率—备注字数」五组数值算出来并钉死，再按诉求路由到对应能力卡，交付可编辑的 .pptx 而不是大纲。
whenToUse: 用户说「做个组会 PPT」「文献汇报」「答辩幻灯」「统一一下字号配色」「论文图放进去看不清」「写讲稿／备注」「每页讲多久」「批量出片」「网页版演示」「幻灯和讲稿数字对不上」时。
---

# 科研幻灯（融合 SOP）

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-slides.md")`。

## 一、本域任务判定树

### 1.1 入口三问（缺一项就停）

1. **交付格式**：必须可编辑 .pptx／只要放映／网页演示？格式问错，后面全部返工。
2. **场合与时长**：组会、会议 oral、答辩、公开演讲，各几分钟？时长决定页数区间，没时长不排页。
3. **素材状态**：只有一篇论文／已有成稿 PPT／有 JSON 与数据表？素材状态决定走骨架卡还是统一卡。

补充可选输入：学校或实验室母版 .pptx、统计数字表、预判问题清单。

### 1.2 诉求到能力卡

| 诉求信号 | 能力卡 | 先做的一步 | 交付物 |
| --- | --- | --- | --- |
| 组会讲一篇论文、文献汇报 | C1 `slides.journal-club` | 锁时长与听众 | 17～20 页 .pptx ＋ 对账表 |
| 会议 oral／spotlight／答辩 | C2 `slides.conference-defense` | 定 talk 类型与页数 | .pptx ＋ 时间轴讲稿 |
| 版式乱、字号不统一、要套母版 | C3 `slides.deck-system` | 问齐七槽位与母版 | 统一后 .pptx ＋ 版式说明 |
| 论文图放进去看不清、多面板 | C4 `slides.figure-refit` | 判图能不能用 | 重出图 ＋ 表页 ＋ 图注清单 |
| 要备注台词、算每页讲多久 | C5 `slides.speaker-notes` | 算字数预算 | 注好备注的 .pptx ＋ 讲稿 |
| 每月重出、批量、JSON 转 PPT | C6 `slides.auto-build` | 写设计单与 JSON | .pptx ＋ 脚本 ＋ qa_report |
| 网页放映、图像页 deck | C7 `slides.web-deck` | 先问交付格式 | HTML 或 .pptx ＋ 边界说明 |
| 幻灯、讲稿、摘要对不上 | C8 `slides.consistency` | 定权威源 | 对账表 ＋ 改后文件 |

### 1.3 组合纪律

- 一次任务最多走三张卡，按固定顺序：**骨架（C1／C2）→ 图（C4）→ 版式（C3）→ 备注（C5）→ 对账（C8）**。顺序颠倒会把已排好的版面推倒重来。
- 只改三页且内容已定：只走 C3 的最小改动路径，不重跑整套确认门。
- 交付格式未定：先走 C7 第 1 步问格式，不许先把 HTML 做出来再解释。
- 同一诉求命中两张卡时，选**交付物更小**的那张。

### 1.4 不适用（转域，不要在本 SOP 里硬做）

- 只要 .md 大纲或思路清单：转写作域，本域交付物一律是可编辑 .pptx。
- 学术海报、单页展板：转图件域；海报是单页视觉优先，与幻灯的时间叙事不同。
- 数据重新分析、统计重跑：转统计域；本 SOP 只重排版面，不改数字。
- 改论文正文措辞：转写作／润色域。
- 动画视频、动态网页产品：不在范围内，硬做会得到无法投影的文件。

## 二、能力卡索引（8 张）

`slides.journal-club`、`slides.conference-defense`、`slides.deck-system`、`slides.figure-refit`、`slides.speaker-notes`、`slides.auto-build`、`slides.web-deck`、`slides.consistency`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_output_check`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
