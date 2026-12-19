# 语料与资产体积（为什么这么大、许可到哪一步、怎么精简）

本文件回答三个问题：包里的 577 篇技能全文与 34.23 MB 资产是什么、能不能合法分发、觉得太大怎么装小的。
数字由 `node scripts/verify-package.mjs` 与 `node scripts/audit-licenses.mjs` 从磁盘实测生成，任何一处与本文不符以脚本输出为准。

## 一、体积构成（v4.3.1 实测，资产口径与 v4.3.0 一致）

| 部分 | 内容 | 体积 |
| --- | --- | --- |
| 技能全文 | `knowledge/skills/<域>/<slug>.md`，577 篇 | 约 8.8 MB |
| 技能自带资产 | `knowledge/skills/<域>/<slug>__assets/`，338 个技能、3,394 个文件 | 34.23 MB |
| 内置规范 | `references/` 7 份 | 约 0.3 MB |
| 代码与能力层 | `lib/` `data/` `skills/` `scripts/` `docs/` | 约 4 MB |
| **包体（磁盘实测）** | 4,099 个文件 | **48.15 MB** |

资产按域（只算 `__assets`）：

| 域 | 带资产技能 | 资产文件 | 体积 |
| --- | ---: | ---: | ---: |
| toolbox | 130 | 1,068 | 10.35 MB |
| literature | 21 | 331 | 7.14 MB |
| writing | 33 | 477 | 2.75 MB |
| data | 18 | 187 | 2.38 MB |
| slides | 24 | 241 | 2.22 MB |
| figures | 24 | 233 | 2.03 MB |
| ideation | 17 | 186 | 1.96 MB |
| format | 26 | 199 | 1.70 MB |
| stats | 16 | 157 | 1.55 MB |
| review | 10 | 130 | 1.13 MB |
| grant | 6 | 115 | 0.79 MB |
| polish | 13 | 70 | 0.23 MB |
| 合计 | 338 | 3,394 | 34.23 MB |

单文件超过 256 KB 的只有 2 个：`data/onekgpd__assets/assets/kgpe.json`（0.99 MB，单细胞扰动知识图谱查表）、`toolbox/bids__assets/references/bids_schema.json`（0.79 MB，BIDS 校验 schema）——都是程序要读的表，拆不开。

**没有随包的二进制**：上游的论文 PDF（25 MB）、86 篇生成论文的 PDF（224.62 MB）、演示视频与截图（18.71 MB）一律不进包，只保留提取出来的文本。要原 PDF 请回上游仓库取。

## 二、许可现状（不粉饰）

`node scripts/audit-licenses.mjs` 的判定规则是 `declared = 有 SPDX 许可 && 有来源 URL && 有作者名`，三者齐备才算「有许可」。当前实测：

- 技能全文 577 篇：**完整声明 5 篇**、部分声明 273 篇、完全无声明 299 篇。
- 资产 3,394 个文件（34.23 MB）：193 个挂在完整声明的技能名下，其余随原技能，许可状态与该技能一致。
- 插件自有代码（`lib/` `data/` `skills/` `references/` `scripts/` `docs/`）按根目录 MIT 分发。
- 逐条五元组（SPDX 许可 / 来源 URL / 作者 / 快照 SHA-256 / 再分发判断）在 `knowledge/LICENSES.json`，人读版在 `docs/LICENSE-AUDIT.md`。

这份清单不构成授权。没有声明的条目，权利仍属原作者，本包不主张任何权利，也无法替使用者取得授权。若你要把本包再分发（镜像、内网镜像、二次打包），请对无声明条目做三选一：补署名与许可、替换为自有文本、或用下节的精简安装把它们剔出去。

## 三、精简安装（`scripts/prune-corpus.mjs`）

装完想瘦身，或只想留自己用得上的域：

```bash
# 1) 先看各域占多少
node node_modules/dsh-research-suite/scripts/prune-corpus.mjs --list

# 2) 预告要删什么（不加 --yes 不动盘）
node node_modules/dsh-research-suite/scripts/prune-corpus.mjs --drop=toolbox,slides

# 3) 真删
node node_modules/dsh-research-suite/scripts/prune-corpus.mjs --drop=toolbox,slides --yes
```

删的是 `knowledge/skills/<域>/`，不碰 `lib/` `data/` `references/`；被删域的技能在 `research_catalog` 里就查不到了，能力卡仍在（卡里写的 skill 名会查不到原文，`research_kb_read` 会明确报「技能不存在」而不是编内容）。`--restore` 打印恢复方式（重装包即可）。

删掉 `toolbox` + `slides` 约省 12.6 MB；删到只剩十个科研域约 31.3 MB。

## 四、为什么不做大规模裁剪

试过两条更激进的路，都不划算，记在这里免得下次重走：

- **去重**：全库完全重复文件只有 34 组、合计可省 0.15 MB。收益接近零。
- **砍掉最大的单个技能**（`literature/scientist-two-generated-papers`，4.84 MB 的 86 篇 AI 生成论文文本）：该技能的用法就是拿这些文本做核验练习，砍掉等于砍掉功能。已改为账本判 `index-only`（只作样例材料，不进能力卡、不得当领域证据引用），并保留在精简安装的可删范围内。

真正该瘦的是二进制（已在打包阶段排除）和环境垃圾（`.venv`、`__pycache__` 已清），不是语料。

## 五、自检命令

```bash
node scripts/verify-package.mjs     # 资产目录、文件数、字节数、预算、白名单扩展名
node scripts/audit-licenses.mjs     # 重新生成 LICENSES.json 与 LICENSE-AUDIT.md
node scripts/prune-corpus.mjs --list
```

`verify-package` 里 4 类 WARN 是已知且可解释的：非白名单扩展名 11 个（`.bst` 期刊样式文件，CTAN 惯例）、单文件 >256 KB 2 个（见上）、18 个技能资产超 260 KB 预算（多为参考文献与脚本集合）、`skills/research-suite.md` 是入口技能没有能力域清单（正常）。这些不影响安装与运行。
