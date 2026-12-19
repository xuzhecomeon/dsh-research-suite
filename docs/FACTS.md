# FACTS · 插件事实单一来源

> 本文件由 `node scripts/sync-docs.mjs` 生成，**不要手改**。
> README / docs / skills 里出现的数字必须与这里一致，`--check` 会逐处核对。

生成自：package.json v4.3.1

## 规模

| 事实 | 数值 |
| --- | --- |
| 插件版本 | 4.3.1 |
| 源技能（catalog 条目） | 577 |
| 唯一技能名 | 577 |
| 唯一技能目录 | 577 |
| 随包带资产的技能 | 338 |
| 资产文件数 | 3394 |
| 资产体积 | 34.23 MB |
| 能力卡 | 117 |
| 其中带 runbook 的卡 | 105 |
| 无 runbook 的卡 | 12（纯判断层，没有机械步骤；调用时按能力卡的 protocol 自行推进） |
| 判定账本条目 | 577 |
| 工具 | 16 |
| 运行时技能（SOP） | 12 |

## 工具清单

- `research_playbook`
- `research_capability`
- `research_catalog`
- `research_kb_read`
- `research_standard`
- `research_gate`
- `research_suite_status`
- `research_run`
- `research_data_check`
- `research_output_check`
- `research_doi_check`
- `research_ref_audit`
- `research_project`
- `research_paper`
- `research_docx`
- `research_litsearch`

## 运行时技能

- `research-data`
- `research-figures`
- `research-format`
- `research-grant`
- `research-ideation`
- `research-literature`
- `research-polish`
- `research-review`
- `research-slides`
- `research-stats`
- `research-suite`
- `research-writing`

## 分域

| 域 | catalog 技能 | 能力卡 | 账本条目 |
| --- | --- | --- | --- |
| data | 50 | 10 | 50 |
| figures | 37 | 10 | 37 |
| format | 43 | 11 | 43 |
| grant | 7 | 10 | 7 |
| ideation | 45 | 8 | 45 |
| literature | 39 | 12 | 39 |
| polish | 18 | 5 | 18 |
| review | 24 | 9 | 24 |
| slides | 34 | 8 | 34 |
| stats | 34 | 18 | 34 |
| toolbox | 181 | — | 181 |
| writing | 65 | 16 | 65 |

## 宿主兼容

实测装载并端到端执行过的 DSH 版本：0.2.0-rc.2、0.3.0-rc.1、0.3.0-rc.4

验证脚本：`node scripts/verify-dsh-compat.mjs`（找不到 DSH 安装时跳过，加 `--strict` 则要求至少验证一个版本）。
