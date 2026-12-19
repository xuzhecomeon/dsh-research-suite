# 来源、改编说明与许可

本技能 `nsfc-grant-workflow`（显示名：国自然标书全流程）是对以下三个 GitHub 开源项目的融合改编，下载日期为 2026-12-18。所有原始内容版权归原作者所有；本技能仅做个人科研写作辅助使用，不构成对任何机构政策或资助结果的保证。

## 1. njzjz/nsfc-agent-skills

- 仓库：https://github.com/njzjz/nsfc-agent-skills
- 许可：下载快照中未附 LICENSE 文件（如有许可证信息，以原仓库为准）。
- 改编为本技能模块：
  - `modules/nsfc-write/`（来自 `nsfc-write/`，原 `SKILL.md` → `GUIDE.md`，保留 `references/writing-guide.md`、`references/review-criteria.md`）
  - `modules/nsfc-figure/`（来自 `nsfc-figure/`，原 `SKILL.md` → `GUIDE.md`，保留脚本、参考、资产与示例）
  - `modules/nsfc-literature/`（来自 `nsfc-literature/`，原 `SKILL.md` → `GUIDE.md`，保留脚本）
  - `modules/nsfc-policy/`（来自 `nsfc-policy/`，原 `SKILL.md` → `GUIDE.md`）
- 改动：改名模块入口为 `GUIDE.md`、添加来源横幅与路径基准说明、将 `nsfc-figure/` 路径前缀改为模块内相对路径、统一 AI 使用边界表述。

## 2. jiankang1991/nsfc-benzi-audit

- 仓库：https://github.com/jiankang1991/nsfc-benzi-audit
- 许可：MIT（见 `licenses/nsfc-benzi-audit-LICENSE`；模块目录下也保留 `LICENSE`）。
- 改编为本技能模块：`modules/benzi-audit/`（来自 `nsfc-benzi-audit/`，原 `SKILL.md` → `GUIDE.md`，保留全部 `references/`、`assets/report-template.md`、`scripts/nsfc_ack_grants.py` 与 LICENSE）。
- 改动：改名模块入口、添加来源横幅；原文未改。

## 3. gxCaesar/open-research-skills

- 仓库：https://github.com/gxCaesar/open-research-skills
- 许可：Apache License 2.0（见 `licenses/open-research-skills-LICENSE` 与 `licenses/open-research-skills-NOTICE`）。
- 改编为本技能模块：`modules/proposal-system/`（来自 `skills/writing-funding-proposals/`，原 `SKILL.md` → `GUIDE.md`，保留 `references/`、`assets/templates/`、`scripts/`、`requirements.txt`；`examples/` 仅保留 `section-brief-walkthrough.md`）。
- 改动：改名模块入口、添加来源横幅、将文中 `SKILL_DIR` 说明改为指向 `modules/proposal-system/`、修正 `standalone-figures.md` 的路径说明；原 Apache-2.0 许可与 NOTICE 保留适用。

## 4. 融合层新增内容

- 根目录 `SKILL.md`：新的阶段 0–8 端到端编排、政策门控（2026 NSFC 默认 `EVIDENCE_AND_AUDIT_ONLY`）、快速路由、模块分工、跨模块冲突解决、融合后的输出要求与检查清单。
- `agents/doubao.yaml`、`agents/openai.yaml`：豆包/OpenAI 技能面板元数据。
- `ATTRIBUTIONS.md`、`licenses/`：来源与许可说明。

## 5. 使用声明

本技能是写作与审阅辅助，不代写、不代投，不虚构数据或文献。NSFC 2026 年度规定禁止使用生成式 AI 直接生成申请书、禁止使用未经核实的生成内容；使用本技能产出时，申请人须自行核实全部事实、文献、数据与政策，按当年基金委及依托单位要求如实声明与标识，并对最终提交内容负责。