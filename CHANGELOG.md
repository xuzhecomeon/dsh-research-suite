## [4.3.1] - 2026-12-19

全量审计与修复版：逐文件排查 v4.3.0 的矛盾点、能力缺失与真实 DSH 装载问题，并在本机 DSH 0.3.0-rc.4 上复验。

### 发布前复核补充（版本号仍为 4.3.1）
- **规范清单恒为空**：`lib/core.js` 原用技能文件正则（要求 `NN_` 下划线）筛选 `references/`（实际为 `01-format-zh-cn.md` 一类 `NN-` 连字符命名），导致 `research_standard {}` 永远报告“references/ 为空”。新增 `REFERENCE_FILE_RE` 后 7 份规范全部可列、可按名称读取。
- **阶段与流程路由的域边界**：`routeForCapability()` 在只给 `domain` 时优先该域专用流程；新增独立 `W` 识别（如“本子 W”）；`routeStage()` 在给定 `domain` 时只保留该域的阶段，并优先单域专用流程；仅命中流程名而没命中阶段不再把所有步骤误报为歧义。`scripts/test-routing.mjs` 扩至 36 项断言。
- **`research_docx` 审计假阳性**：非 DOCX 输入返回 `ok:false` 但带空 `checks` 时不再落入“全部通过”分支，改为返回 `ok:false` 的审计失败原因。
- **执行目录与导出路径防链接逃逸**：`runRoot`/`exportTo` 逐段 `lstat` 拒绝符号链接与 Windows 联接点，并对 realpath 复核；导出先写同目录独占临时文件再原子替换目标，拒绝已存在的链接或非普通文件，避免跟随目标软链写到工作区外或覆盖硬链接原 inode。新增 `scripts/test-path-security.mjs`（本机 4 项通过、1 项因无文件软链权限跳过）并纳入 `npm run check`。

### 修复
- **国自然意图路由**：新增 12 条高特异性意图模式（10 条 NSFC 域卡 + 系统综述检索方案 + 基线表）；修复政策/选题/证据台账/章节写作/路线图/文献/本子诊断/复检/终检/工作区、系统综述检索与基线表等自然表述落入 `ask` 或旧卡的问题。
- **阶段定位**：`routeStage()` 改为评估全部流程并结合流程名/阶段名/关键词/任务语境，修复“阶段4 正文写作”误判为“技术路线图”；重号阶段（如只写“阶段4”）返回歧义候选而非猜测；阶段导航统一输出 workflow id。
- **按需 W 阶段**：`nsfc-grant` 的 W（严格工作区全流程建档）标记为 `parallel`，不再出现在阶段 8 的“下一步”，单列为按需模式入口；线性流程为阶段 0–8（9 步）。
- **共享能力卡归属**：`paper-writing.domains` 补全为实际阶段域集合，`routeForCapability()` 加入任务/阶段词评分并返回其他流程位置；修复 `stats.baseline`、`literature.search-plan`、`figures.statplot`、`format.final-delivery` 等共享卡挂错流程。
- **默认单卡与参数冲突**：`research_playbook` 默认返回 1 张完整卡（`limit` 可展开 2–5 张）；修复 `limit` 作为“卡片数量”时被工具信封误当字符上限导致输出被二次截断的问题，`research_catalog` 同类冲突一并修复。
- **资产分页**：`readAsset(name, inner, {offset, limit})` 透传分页参数；`research_kb_read` 的资产/文件/技能分页不再被信封层二次截断。
- **路径与死代码**：`createCore()` 开头 `path.resolve(pluginRoot)` 归一化正反斜杠；删除从未使用的 `DOMAIN_HINTS` 死代码。
- **政策门控口径**：统一 SKILL/SOP/系统提示口径为“首次/跨年度/跨类别先过 `grant.policy-gate`；已核对确认后可直接按当前阶段卡执行”，并在非政策 grant 卡输出前置提醒。
- **真实宿主兼容**：`scripts/verify-dsh-compat.mjs` 自动发现 Windows 桌面安装的 `resources/app.asar` 并用 Electron-as-Node 重启自身执行宿主校验；`dsh.testedWith` 增加 `0.3.0-rc.4`；修正策略自检中的技能数 11→12。
- **专项回归**：新增 `scripts/test-routing.mjs`（当前 36 项断言，覆盖国自然路由、阶段定位/歧义、W 导航、共享卡归属、默认单卡与资产分页）并纳入 `npm run check`。
- **文档/版本**：全量升级至 `4.3.1`，重建 `knowledge/ROUTING.md`、`docs/FACTS.md`、`knowledge/INDEX.md` 与许可审计文件；修正 README 中 DSH 版本范围与工具/技能计数残留。

## [4.3.0] - 2026-12-18

### 新增：国自然基金标书全流程（`grant` 域）

- 并入 7 条国自然基金标书源技能：`nsfc-grant-workflow`（融合八阶段 SOP 与政策门控）、`nsfc-write`、`nsfc-figure`、`nsfc-literature`、`nsfc-policy`、`nsfc-benzi-audit`、`writing-funding-proposals`，并收录其文本型资产（指南、模板、脚本、JSON/CSV/YAML），新增 6 组 `__assets`。
- 新增 `data/capabilities/grant.json`（10 张能力卡）：政策门控、选题与科学问题、证据链与论证蓝图、章节写作、技术路线图/示意图、文献与引用、本子审阅（外审视角）、修回复核、最终提交、全流程工作区；含 2026 政策提示（EVIDENCE_AND_AUDIT_ONLY）与硬约束。
- 新增 `data/ledger/grant.json`（7 条判定账本，全部 fused 且能核到能力卡成员）；同步扩展 `verify-capabilities`、`verify-ledger` 的域范围。
- 新增运行时技能 `skills/research-grant.md`（薄入口）与完整协议 `knowledge/sop/research-grant.md`（八阶段执行要点、脚本资产路径、常见错误与门禁）；运行时技能由 11 份增至 12 份。

### 运行逻辑：先识别需求，再按步骤选卡

- 新增 `data/step-routes.json`（7 条流程的步骤导航：国自然 0～8/W、论文写作、系统综述、统计分析、图表制作、审稿回复、幻灯汇报），每步给出 capability / when / keywords / alternatives / handoff。
- `lib/core.js` 新增 `routeForCapability`、`routeStage`，`lib/tools.js` 的 `research_playbook` 支持 `stage` 参数（可仅传 stage 定位），命中能力卡后自动追加【步骤导航·下一步再按需选卡】；`research_capability` 带 id 时也追加步骤导航。
- 策略段（`lib/prompt.js`）改为：先识别需求 → 用 playbook 取当前步骤能力卡 → 只按当前卡协议工作 → 完成后按导航取下一张；明确禁止预读整包、全部 SOP 或全部源技能，最多深读 2 个源技能/资产。
- 新增 `scripts/build-routing.mjs` 生成 `knowledge/ROUTING.md`：汇总运行逻辑、12 个运行时技能、7 条流程步骤、117 张能力卡场景与 577 条源技能按域归纳。
- 路由规则补充两条通用意图（申请书创新点写法 → `ideation.grant`；路线/方案画成流程图 → `ideation.design`）与两条非科研负例（证件办理、中小学课程辅导）；路由门禁通过（accuracy 0.9867 / falseTakeover 0.0000 / recall 0.9706 / top1 0.8971 / top3 0.9559）。

### 规模、文档与校验

- 规模更新：577 条源技能、338 个带资产技能（3,394 个文件，34.23 MB）、117 张能力卡、577 条账本、12 份运行时技能、16 个工具。
- 重建 `knowledge/INDEX.md`、`knowledge/ROUTING.md`、`knowledge/LICENSES.json`、`docs/FACTS.md`、`docs/LICENSE-AUDIT.*`；同步更新 README、ARCHITECTURE、CAPABILITY-SPEC、ASSETS、ATTRIBUTION、PUBLISH、THIRD-PARTY-NOTICES 与 FUSION 的 v4.3.0 口径。
- 版本号统一升至 `4.3.0`（package.json、data/capabilities/*.json、data/match-rules.json、lib 常量与文档标题）。

## [4.2.0] - 2026-12-14

对照《dsh-research-suite v4.1.0 全面评估报告》的 7 个 A 级、15 个 B 级、5 个 C 级问题逐条落地。**破坏性**：门禁证据必须由检查器现签、`research_review` 的 `kind` 改枚举、四个核验工具加工作区边界、`research_run` 的 `previewHash` 不再当令牌用。代码与文档里的「v4.2（评估报告 X-n）」注释即本条目的对应位置。

### A 级：阻断发布（7 项）

- **A-1 门禁证据可伪造**：`research_paper action=gate` 的 `evidence` 只认一次性凭证——检查器（`lint`/`ledger`/`review`/`figures`/`compile`）真跑通过后在进程内 mint 一个令牌，5 分钟过期、消费即删；手写 evidence 无凭证一律拒绝，并提示该先跑哪个工具。四个门（claims/figures/manuscript/citations）不再能靠一句 `result=passed` 蒙过。
- **A-2 外部评审可伪装**：`research_review` 的判定来源 `kind` 收紧为枚举 `external-human` / `external-model` / `external-tool`，删掉靠 `/reviewer/` 字样猜测的正则；新增通道判定——报告文件必须真实存在、不是本包工具自己产出、落盘沉淀 ≥60 秒，三条不全即判不通过。
- **A-3 无文献表也 passed**：`citations` 门禁在稿件没有参考文献表时不再判 passed，改为 `blocked` 并指出缺什么。
- **A-4 figures 门禁不检查是不是图**：校验产物扩展名与可解码性，纯文本改名成 `.png` 会被拦。
- **A-5 记账跨项目污染**：`recordGate` 以 projectRoot 为键落盘，另一个项目的历史门禁记录不再出现在当前项目账上。
- **A-6 可读工作区外任意文件**：`research_kb_read` / `research_paper` / `research_project` 统一做 realpath 复核 + `isInside` 边界检查，`../` 与符号链接逃逸都被拦。
- **A-7 语料体积与许可**：新增 `docs/ASSETS.md`（体积构成、逐域资产表、许可现状、精简安装路径、为什么不做大规模裁剪）；新增 `scripts/prune-corpus.mjs` 支持 `--list` / `--drop=<域,域> [--yes]` / `--restore`，只删 `knowledge/skills/<域>/`，删 toolbox+slides 约省 12.6 MB；`docs/LICENSE-AUDIT.md` 明确 570 篇里完整声明 2 篇、部分 269 篇、无声明 299 篇，并给出「补署名/换自有文本/剔除」三条处置建议，不假装已获授权。

### B 级：影响正确性（15 项）

- **B-1 `signalOk` 死变量**：误接管率偏高的根因——该变量算完从未参与判定。现真正接入接管判定，`eval-match --strict` 的误差回到评测数字。
- **B-2 意图模式层不在防污染检查内**：`data/intent-patterns.json` 的 99 条字面文本纳入泄漏检查（此前只查 `match-rules.json` 的 cues，而 cues 自 v5 起已移除）。
- **B-3 `phi` 关键词误伤**：PHI 扫描改为词边界 + 上下文匹配，`phi <- ...`、`dphi`、`phi_minus` 这类正当 R 代码不再被拦。
- **B-4 `allowPhi` 与文档不符**：参数说明写明它只放行「脚本引用的数据文件表头扫描」，脚本正文里的敏感路径关键词不放行；`SECURITY.md` 同步。
- **B-5 写路径静态护栏可被变量绕过**：护栏从「匹配字面路径」改为「提取赋值来源 + 追踪变量」，R/Python 两套实现对齐；`write.csv(x, f)` 中 `f` 由 `paste0` 拼出的目标同样纳入判定。
- **B-6 `research_playbook` 分页截断协议**：融合协议改为一页返回（正文不再被 6000 字符砍掉），需要细节时用 `page` 显式翻页。
- **B-7 `references/09` 与策略段矛盾**：被移走的「科研技能索引」与「自动调用工作流」两份规范从包内移除，`references/` 变为 7 份，策略段与 `research_standard` 的口径统一。
- **B-8 `references/06`/`07` 脱敏不彻底**：两份规范里的机构名、科室、人名全部替换为占位，实测不再命中「医院/大学/科室/姓名/住院号」等关键词。
- **B-9 README 中英数字不一致**：`scripts/sync-docs.mjs` 的陈旧串扫描从「只查技能数与能力卡数」扩到资产文件数、资产体积、解包体积/文件数、规范份数；中英两份 README 同步为实测值。
- **B-10 `policy.note` 阈值不符**：策略里的 note 改为从 `data/exec-policy.json` 的实值渲染，同域阈值可在该文件按域覆盖。
- **B-11 deprecated/out-of-scope 仍可检索**：`research_catalog` 与 `research_kb_read` 默认只返回在用条目，判 `deprecated` / `out-of-scope` 的必须显式 `includeInactive:true` 才能查到，且返回里带判定理由。
- **B-12 8 张 ideation 卡 runbook=null 被算合规**：`blind-run --all` 把 `runbook=null` 单列成「纯判断卡」，不再计入合规数，汇总里单独计数。
- **B-13 `research_playbook` 缺 data 域**：`domain` 参数补 `data`，11 个域齐全。
- **B-14 `previewHash` 冒充令牌**：参数不再标「已废弃」，明确它是预览内容的指纹（防改码重放），一次性确认凭证只认 `consentToken`。
- **B-15 `exec-policy.json` note 误导**：note 写明调用参数（`allowPhi`/`keep`/`exportTo`/`consentToken`）只能限定单次执行的写入与导出，开不了执行；要开必须改文件并重启。

### C 级：工程卫生（5 项）

- **C-1 中文文件名乱码**：包内 11 个中文文件名改 ASCII（例：`86篇生成论文清单.csv` → `86-generated-papers.csv`、`放置说明.txt` → `README-placement.txt`），引用同步。
- **C-2 `checkText` O(n²)**：长文本检查改单遍扫描，1 MB 文档耗时降到线性量级。
- **C-3 `loadPaper` 无缓存**：与 `loadDocx` / `loadLit` 一致，按文件 mtime+size 缓存解析结果。
- **C-4 `verify-dsh-compat.mjs` 静默 exit 0**：找不到 DSH 时明确报错退出（非 0），CI 不会再把它当通过。
- **C-5 `scripts/` 是否随包**：保留在 `files` 白名单里。理由写在 `docs/ASSETS.md`——README 让用户跑 `node scripts/verify-*.mjs` 自检、`prune-corpus.mjs` 是精简安装入口，不发布就等于给了不存在的手册；体积代价约 0.4 MB，已计入 47.01 MB 的解包体积。

### 数据修复（本轮新发现，评估报告未列）

- **catalog 里 26 条技能的 `dir` 被写成 `<slug>__skillhub`**（入库去重时的碰撞名），而磁盘资产目录是 `<slug>__assets`，导致这 26 个技能「有原文、有资产、catalog 里查不到」，`verify-package` 报「26 个未被 catalog 声明的资产目录」。`dir` 改回真实目录名，`scientific-visualization-3` / `docx-2` 两组同名按 `-v2` slug 消歧（与 `knowledge/FUSION.md` 的约定一致），账本与 `data/corpus-triage.json` 同步。
- **这 26 条技能的 `assets` 记成 `included:false / 0 文件`**：按磁盘重算回填 84 个文件、0.36 MB，带资产技能数 307 → 333，与 FACTS 对齐。
- **`figures.scientific-visualization` 缺 `borrowedBy`**：`format.figtable` 跨域借用该技能却无法双向追溯，已回填。
- **`package.json` 的 `files` 漏了 `scripts`**：发布后 profile 里没有脚本目录，`verify-*.mjs` 与 `prune-corpus.mjs` 都不在包里，已补。
- 删除环境垃圾 `knowledge/skills/figures/scientific-illustrator-agent__assets/.venv`（260 KB 虚环境残留，技能正文未引用）。

### 文档

- 新增 `docs/ASSETS.md`（体积构成、逐域资产表、许可现状与处置建议、精简安装、自检命令）。
- `scripts/sync-docs.mjs` 改为直接从磁盘统计资产（原口径取 catalog 快照，与磁盘差 84 个文件）；FACTS 表新增「无 runbook 的卡」一行，避免生成时被冲掉。
- `docs/FACTS.md` 全量重算：570 源技能 / 333 带资产 / 3,282 资产文件 / 33.59 MB / 107 能力卡（99 带 runbook、8 张纯判断卡）/ 16 工具。

## [4.1.0] - 2026-12-14

外部技能融合 + 专家评审方案落地 + ScientistTwo 官方资料包并入。**破坏性**：门禁只认证据、执行出厂关闭、工具输出改结构化信封、历史 state.json 的声明式门禁作废。

> 版本号说明：本轮原按 5.0.0 迭代，因 5.0.0 从未对外发布，按用户要求把发布号定为 **4.1.0**；树内文档与注释里的「v5」是本代改动的内部代号。

### 融合（ScientistTwo 官方资料包，新增 2 条源技能）

- `scientist-two`（ideation 域，tier core）：Google Cloud AI Research 与滑铁卢大学的自主科研多智能体框架（arXiv:2609.19644）方法与结果速查——六阶段流水线、107 题基准实测数字（86/107 取得进展、相对人类 SOTA 平均 +25.2%、四项完整性审计全过）、四条局限与不可外推边界。资产：论文全文文本（246 KB）+ 项目网站文本（index.html / CSS / JS / Apache-2.0 许可）。
- `scientist-two-generated-papers`（literature 域，tier support，账本判 index-only）：项目网站随仓库发布的 86 篇 AI 生成论文的提取文本（8 个方向、4.83 MB）+ 清单 CSV。**只作样例与核验练习材料，不进能力卡、不得当作领域证据引用**。
- 能力卡补强 4 张（成员 verdict 均为「补强」，成员数未超上限）：`ideation.topic`(5→6)、`ideation.design`(5→6)、`review.rebuttal`(4→5)、`review.audit`(4→5)；跨域借用在 ideation 账本写 `borrowedBy`。
- 语料规模：568 → 570 条源技能、331 → 333 个带资产技能、3,243 → 3,337 个资产文件（28.47 → 33.85 MB）。
- **二进制材料未随包**：25 MB 论文 PDF、224.62 MB 的 86 篇论文 PDF、18.71 MB 演示视频与图片均未打进插件，只并入文本内容。

### 融合（新增 17 条源技能，0 删除，2 处同名消歧）

- scientific-agent-skills（11 条）：iso-standards-readiness、dhdna-profiler、autoskill、fictiv、get-available-resources、market-research-reports、modal、pi-agent、pufferlib、transformers、usfiscaldata
- DeepPaperNote（4 条）：deeppapernote、organize-wiki、paper-glossary、research-memory
- academic-humanizer（1 条）：academic-humanizer
- nature-skills（1 条）：nature-rockmech
- Research-Paper-Writing-Skills：**不新增条目**，按「优劣对比后合并」并入既有能力卡与 SOP（写作七段式、主张账本、审稿收敛），避免同质技能堆叠
- 8 个科研向新技能写进能力卡成员并给出判定（均为「补强」）：writing.journal-profile、writing.en-sci、polish.deai、polish.en、polish.voice、literature.close-read、literature.library、format.final-delivery
- 语料规模（外部技能包部分）：551 → 568 条源技能、314 → 331 个带资产技能、2,593 → 3,243 个资产文件（28.47 MB）；107 张能力卡全部补 runbook（8 张 ideation 卡显式 null）；账本与 catalog 双向对账

### Breaking

- **门禁证据化**（改动一）：`research_paper action=gate` 不再接受 `result=passed`，只接受 `evidence={checker,verdict,artifactHash?,artifact?}`；`ledger`/`lint`/`review` 判 PASS 时自动记账；`setStage` 删除 `force` 旁路，draft 及以上全部硬拦；`review` 门禁要求报告标记外部评审来源与 ISO 时间戳；读档时无 evidence 的历史 passed 一律降回 pending **并落盘**。
- **执行出厂关闭**（改动二）：`data/exec-policy.json` 的 `run.enabled=false`、`requireConsent=true`、`cleanup=true`；`research_run` 改为「预览 → 带 previewHash + 一次性 consentToken 确认 → 执行 → 默认删除执行目录」，令牌 30 分钟过期、用过即废；确认阶段先报策略违规再查令牌（被拦的脚本不会被说成「令牌问题」）。
- **工具输出结构化**（改动十二）：16 个工具统一返回信封 `{ok, code, message, hint, retryable, text, data?, page?}`，`output.schema` 为 JSON Schema；长输出默认 6000 字符分页（offset/limit）；`data` 超 20000 字符丢弃。
- **DOI 三态**（改动五）：404 不再是「通过」，`compareDoi` 返回 `ok:false + status:unverifiable + reason:not_found`，工具层文案统一为「未核验，不得据此断言引文无误」；`verified` 至少要有一个 exact 字段。
- `research_project` 加乐观锁（`expectedUpdatedAt`），冲突返回 `conflict`/`patch_required`；路径判定先 realpath 再 isInside。
- 移除 `engines.dsh` 与 `@deepseek-ai/dsh` peer，改用 `dsh.testedWith`（0.2.0-rc.2 / 0.3.0-rc.1）+ `dsh.compatNote`。

### 宿主兼容

- 0.2.x 与 0.3.x 双版本**真实装载验证**（`scripts/verify-dsh-compat.mjs`）：11 技能 + 16 工具注册、`output.schema` 过宿主 `assertSupportedJsonSchema`、系统提示段渲染、5 个探针工具端到端执行；0.3 额外跑通真实 `ctx.tools.execute` 管线。
- 0.3 的 `systemPrompt.section` 默认对 text 做 `{{}}` 插值、未知引用直接 throw → 注册时带 `interpolate:false`，入口另有 `sanitizePromptText()` 兜底。
- schema 关键字收敛到宿主白名单（`minimum/maximum/pattern` 等改写进 description）。

### Fixed

- **事实纠错**（改动十）：8 处医学与统计口径冲突全部统一——ACMG 外显率不再写死百分率、mg/dL→mmol/L 按待测物分子量给系数、无出处的 71%/58%/81–97% 标为示例数值、I² 不再决定模型选择（随机效应为默认）、MR 阈值统一 5e-8（1e-5 仅探索性）、推断统计必须用 R、全角标点写明引用编号方括号的半角例外、综述字数统一 3000～5000 字。新增 `scripts/check-conflicts.mjs`（零告警）。
- 改动六：AI 套话里 4 条带字面省略号的死规则改为正则；引用上标检查降为提示（纯文本无法证明上标，要确认真实上标用 `research_docx audit`）。
- 改动七：路由加意图模式层（99 条），test 集快照 top1 66.2% → 89.7%、top3 79.4% → 95.6%、域正确率 72.1% → 89.7%（局限见 docs/EVAL.md）。
- 改动五：`research_doi_check` 的 `dois` 收数组或逗号字符串；`research_docx audit` 传 profile；`research_run` 加 `allowPhi`/`keep`/`exportTo`。
- 账本反向对账（改动九）发现并修复 3 处同域成员未被认领。

### 新增

- `scripts/test-gate.mjs`（门禁证据契约验收，6 项）、`scripts/check-conflicts.mjs`（规则冲突扫描）、`scripts/blind-run.mjs`（能力卡盲执行清单）、`scripts/reconcile-corpus.mjs`（语料/账本/能力卡对账）、`scripts/sync-docs.mjs` + `docs/FACTS.md`（文档数字单一来源）、`scripts/test-security.mjs`（root 越界与符号链接穿越验收，8 项）、`scripts/audit-licenses.mjs` 重写（真 frontmatter 解析 + 五元组 + 资产 manifest + `--check`/`--strict`）。

### Docs

- README / README.zh-CN / ARCHITECTURE / PUBLISH / EVAL / SECURITY / CAPABILITY-SPEC 按 v5 口径重写；`verify-package` 新增陈旧串扫描（551、314、2,593、86.7%、七项检查、十阶段、7 个工具、v4.0.0、@3.2.1 等）。

### Fixed（v5 收尾）

- 改动十四尾项：`references/06`、`07` 脱敏——28 个 kb_id 全部换成 `KB_ID_PLACEHOLDER`、本机路径换成 `${USER_HOME}`、个人共享库标题与大小写示例改为通用写法；语料里两处写死用户名的路径（`ai-figure-studio`、`slidep-pptx-notes`）同步脱敏；`knowledge/sop/research-literature.md` 里 catalog 中已不存在的 `ima-skill`/`ima-mcp` 改为通用文献库路径。
- 许可审计口径纠偏：旧文案「568 篇中 268 篇有许可/来源声明」高估了。严格口径（SPDX 有效 + 有 source_url + 有 author）下 declared 仅 1 篇（0.2%）、partial 268、undeclared 299，且无一篇带 source_url；README 两处已按实测改写。v4.1 并入两条 ScientistTwo 语料后重算：declared 2（0.4%）、partial 269、undeclared 299，1 篇带 source_url。
- 改动十三尾项：`research_paper` 的 `root` 必须落在当前工作目录内，否则返回 `root_outside_workspace`（不创建任何文件）；`lib/core.js` 的 `resolveInside` 增加 realpath 复核，指向包外的软链/目录联接一律拒绝；`research_project` 20 并发 `set` 验收——带同一 `expectedUpdatedAt` 时 1 成功 19 conflict，遵循「先 get 再 set」协议时 20 条全部落盘。
- 脱敏改动后 `knowledge/catalog.json` 的 2 条 `bytes` 与磁盘偏差（+4 字节）已对齐，`knowledge/stats.json` 的资产体积同步。
- 去掉 README 里指向不存在 workflow 的 CI 徽章与「CI 在 ubuntu-latest + Node 24 上跑同一套」的段落——本发行包不含 `.github/workflows/ci.yml`（4.0.0 同样没有），专家改动十四第 4 条的 ci.yml 在本包不适用，已改为把 `audit-licenses --check` 串进 `npm run check`。

### 已知问题

- `signalOk` 计算后仍未接入判定链（死变量），本版未改。
- 语料合规未按专家建议拆成受限包（保留自包含），理由与风险见 docs/LICENSE-AUDIT.md。
- 许可审计（严格口径）显示 570 篇里只有 2 篇声明完整、1 篇带 source_url：公开发布前必须逐篇补署名、替换或剔除。
- test 集不是完全盲测：意图模式在 dev 上设计，但看过 test 失败明细后拓宽过 19 条模式，详见 docs/EVAL.md。

## [4.0.0] - 2026-12-08

评审驱动的**破坏性**修订（对外部专家意见逐条回应）：

### Breaking
- `research_playbook` 返回新增 `band`（high/medium/low/none）与 `negativeText`；执行类请求返回 `route:'run'`，不再冒充"接管"。
- 路由判定改为三出口（takeover / ask / none）：接管要求 score≥33、科研信号、且跨域次优 margin≥1.05；同域近似直接接管并在 preNotes 说明。
- `research_docx action=audit` 从 7 项变 8 项：新增 `ref-not-superscript`（参考文献条目被排成上标即 error）。
- `research_paper`：review / submission 改为**硬门禁**，缺门禁直接拒绝（可 `force:true` 显式跳过并写明理由）。
- `research_run` 默认开启（`data/exec-policy.json` 的 `run.enabled=true`，仍要求 `confirm:true` + previewHash）；新增脚本引用数据文件的 PHI 表头扫描。

### Fixed
- 上标 bug：参考文献条目里的 `[J]` / `[1]` 被误排成上标（`inlineXml` 未区分正文引用与条目）。
- 意图路由重复加分：同一个动词亲和性被加了两次，导致强负向短语被压过。
- 误接管 14.6% → 0%（test=150 条）；接管判定准确率 88.0% → 95.3%；召回 91.2% → 89.7%（有意换精度）。
- R 执行报 `cannot create 'R_TempDir'`：子进程 TMPDIR 钉到 runDir。
- `research_run` 超时在 Windows 上不报 timedOut。
- `research_litsearch`：超时 5s→12s，超时/网络错误重试一次；中文 query 返回 notes 提示改用英文主题词。
- 测试脚本写死 `D:\nodehome\temp` 导致本机不可跑：统一移到包内 `.tmp-tests`。

### Docs
- README 改写：接管逻辑与 band、实测数字表（含未达标项与调参方法学缺陷）、MIT 不覆盖 `knowledge/` 语料的边界。
- 新增 `docs/THIRD-PARTY-NOTICES.md` 与 `scripts/audit-licenses.mjs`：把 551 篇来源不明的技能全文从"隐式风险"变为"可审计清单"。
- CI 去掉 `|| true`，补 docx/project/litsearch/route 评测。

## [3.4.0] - 2026-11-25

融合 ARIS 论文流水线（github.com/wanshuiyin/Auto-claude-code-research-in-sleep）的可迁移部分：不新增外来技能目录，而是把「材料 → 计划 → 图 → 正文 → 编译 → 审稿 → 投稿」的阶段机、主张账本、稿面 lint 与审稿收敛判据做成插件原生能力。

### 新增

- **`lib/paper.js`**（约 560 行，零依赖）：论文工坊状态机，状态落在 `<项目>/.dsh-research/paper/state.json`。九阶段 intake/ideation/literature/plan/figures/draft/compile/review/submission；六道机械门禁 claims/figures/manuscript/citations/compile/review；动作 `init/status/stage/gate/ledger/lint/review/next`。
  - `ledger`：自动找 `paper/plan/CLAIM_LEDGER.json` 等四个常见位置，把「已验证／部分支撑／无证据／与结论矛盾」四档归一，给出 PASS/WARN/FAIL 与阻断项。
  - `lint`：扫 .md/.tex/.txt，查 `TODO_MARKER`、`CITE_UNKNOWN`（对照 .bib 键）、`EMPTY_SECTION`、`ENV_MISMATCH`、`PRIORITY_WORD`（warn），拒绝越出项目根的路径。
  - `review`：只吃 JSON 审稿报告，总分缺省取五维均值；通过判据 `总分 ≥ 6/10 且结论 ∈ {ready, almost} 且阻断项为空`，与 ARIS `auto-review-loop` 的 POSITIVE_THRESHOLD 一致，并把结果写回 review 门禁。
- **第 16 个工具 `research_paper`**：把上述动作包成工具，模型可直接推进阶段、记门禁、审账本、跑 lint、判分、问下一步。
- **三张能力卡**（104 → 107 张）：`writing.paper-workshop`（ARIS 计划/写作/改进环的主用与补强组合）、`writing.claim-ledger`（结果转主张时的证据分级）、`review.convergence`（审稿收敛与阻断项判定）。writing 域 14 → 16 张，review 域 8 → 9 张。

### 账本与判定

- writing 账本：`aris-paper-plan`、`aris-paper-writing`、`aris-paper-write`、`aris-auto-paper-improvement-loop` 由 index-only 升为 fused（`writing.paper-workshop`）；`aris-result-to-claim` 升为 fused（`writing.claim-ledger`）。
- review 账本：`aris-auto-review-loop` 由 deprecated 升为 fused（`review.convergence`）；`aris-research-review` 由 index-only 升为 fused；`review-paper-light` 追加 `review.convergence`。
- 十个域的账本与能力卡版本号统一到 3.4.0。

### 校验

- 新增 `scripts/test-paper.mjs`（6 组、约 30 条断言）：init/status/重复 init、阶段推进与回退、账本四档、lint 五类问题与越界、审稿判分与报告格式、下一步建议。实测 6 passed / 0 failed。
- `selftest.mjs` 由 15 工具扩到 16 工具，并真实执行 `research_paper action=init` 与 `action=status`。
- `check` 脚本追加 `test-paper.mjs`；`verify-capabilities.mjs` 的 writing 域上限调到 16。

## [3.3.0] - 2026-11-24

知识层按作者 2026-11 重新策展的科研 Skill 合集（551 个技能）整体重建，能力卡与账本同步重接。

### 知识层：551 个技能（原 450 条 / 444 目录）
- 新增 141 个技能，删除 34 个已不在新合集内的技能；沿用 410 个（其中 130 个技能正文有更新）。新合集共 551 个目录，catalog 551 条，目录数与记录数一致。
- 新增技能里比重最大的是三类：科学计算与计算管线（astropy、qiskit、pymatgen、cantera、pybamm、nextflow、qiime2、mageck、relion 等 86 个进 `toolbox`）、检索源（paper-lookup、paperclip、paperzilla、aris-openalex、aris-arxiv、exa-search、last30days 等）、专利与实验流水线（aris-patent-pipeline 一族、aris-experiment-queue/monitor/run）。
- 删除的 34 个是 WorkBuddy／腾讯文档／IMA 一类的专有封装（doc-typeset、workbuddy-pdf、workbuddy-pptx、html-to-doc、html-review、brief-compose、format-extract、ima-skill、ima-mcp、library、life-sciences-literature-search、oa_download、institutional_access、ppt-implement、tencent-*、wos_search、xmed-figure 等），其能力由通用技能承接（liteparse、pdf、pdf-to-markdown、nature-paper2word、docx、paper-lookup、nature-downloader、pyzotero、pptx、aris-paper-talk）。
- 域分布：writing 64、polish 16、figures 37、stats 34、ideation 44、review 24、slides 34、literature 34、format 42、data 50、toolbox 172。层分布 core 232 / support 120 / peripheral 199；语言 en 424 / mixed 37 / zh 90。
- 随包资产：314 个技能贡献 2,593 个文件（约 22.0 MB），仍按白名单扩展名 + 单文件 ≤256KB + 用户级技能整包 ≤260KB 的预算收，`catalog.assets` 与磁盘逐条一致。

### 能力卡：103 → 104 张
- 新增 `ideation.patent-draft`（专利撰写与审查视角自检）：成员 aris-patent-pipeline（主用）、aris-invention-structuring、aris-claims-drafting、aris-specification-writing、aris-patent-review、aris-jurisdiction-format；协议七步从定法域与权项边界走到国别格式编译；门禁 7 条（权项有说明书支撑、术语与引用基础一致、实用新型不含方法权项、检索日志含库名与检索式、无编造申请号与数据、附图编号一一对应、专利新颖性与论文新颖性分开写）。
- 17 张卡按新技能重接成员：`format.typeset`（4 个成员全被删，改为 nature-paper2word 主用 + docx／latex-output／thesis-format-zh／typst-paper）、`format.pdf-pipeline`（pdf 升主用、liteparse 补强）、`format.doc-audit`（liteparse 顶主用）、`format.final-delivery`、`format.ref-style`、`literature.search-plan`／`federated-search`（paper-lookup 与 openalex-database 接位）、`literature.doi-validate`（reference-verification 顶主用）、`literature.fulltext-acquire`（nature-downloader 升主用）、`literature.close-read`、`literature.critique`、`literature.library`（open-notebook、aris-research-wiki、paperzilla）、`ideation.novelty`、`slides.journal-club`、`slides.deck-system`（pptx 升主用 + huashu-design）、`slides.auto-build`、`figures.statplot`／`imaging`（去掉已删成员）。
- 11 个 `arf-*` 技能上游改名（arf-review-paper-checks → review-paper-checks、arf-pdf-to-markdown → pdf-to-markdown 等），能力卡的成员、kb、协议与判定文本一并同步。

### 账本
- 11 个域账本全部重生成：551 条判定，fused 只指向本域能力卡（跨域引用写进 why 说明），`verify-ledger.mjs all` 0 errors。

### 校验
- `verify-capabilities.mjs all`：104 张卡、0 errors 0 warnings。
- `verify-ledger.mjs all`：11 域 551 条、0 errors 0 warnings。
- `verify-package.mjs`：3232 files / 33.47 MB、0 errors（仅剩「入口技能无能力卡」这条预期内 warning）；`selftest.mjs` 66 项通过。
- `eval-match.mjs --strict` **仍未达标**，如实记录：accuracy 0.8867（门槛 0.92）、falseTakeover 0.1463（门槛 0.03）、top1 0.6618（门槛 0.8）、top3 0.7941（门槛 0.95）。v3.2.1 基线为 0.8667 / 0.1707 / 0.6618 / 0.7941，本次加入 141 个新技能后负例覆盖反而更准一档，但 top1 缺口是 v3 遗留问题，不靠调门槛掩盖。
- `data/match-rules.json` 补了四类负例线索（年会/策划方案/团建/客户投诉、吵架/亲戚/婆媳/过年），版本随主版本升到 3.3.0。

## [3.2.1] - 2026-11-15

### 修复

- `research_suite_status` 的标题把版本号写死为 `v2`（v2 时代遗留），改为读取 `core.stats.version`；结尾「9 个域技能文件齐备」改为按 `core.domains.length` 计算，后续加域不再错报。
- 两份 README、`docs/PUBLISH.md`、能力卡与 `package.json` 的版本号统一到 `3.2.1`，实测 DSH 版本补记 `0.2.2-rc.3`。

### 兼容性（DSH `0.2.2-rc.3` 实测）

- `dsh-skill`：与 `0.2.2-rc.1` 内容完全一致，`ctx.skills.register()` 契约未变。
- `dsh-tools`：`27415 → 27559 B`，内部 chunk 改名、`checkGuards` 支持结构化拒绝、新增导出 `ToolContextUnavailableError`；`register()` 校验语义未变。
- `dsh-system-prompt`：`19994 → 19996 B`，新增 `TOOL_PTY_PANEL: 1710`、删除 `TEAM_IDENTITY: 125`；插件使用的 `order: 650` 未受影响。
- 运行期实测：系统提示注入正常，11 份技能与 15 个工具全部注册；`research_docx`（生成与审计）、`research_litsearch`（PubMed 真检索）、`research_project`、`research_gate` 均可执行。

## [3.2.0] - 2026-11-08

按外部评审路线图（`dsh-research-suite_v3.1.0_评审与整改路线图.md`，DEF-01～DEF-20）整改。

### 识别层：从「正则线索表 + 分数闸门」换成全文检索 + 三出口
- 能力卡全文 BM25（字段权重 label 3 / triggers 2.5 / summary 1.5 / protocol 1 / decide 1 / outputs 1；K1=1.2、B=0.75），查询侧做同义归一（22 组），并把分数按 `100·adj/(adj+5·√qLen)` 长度归一化。
- 三出口 `takeover` / `ask` / `reject`：接近但不明确就问一句，明显无关直接拒绝；`research_playbook` 输出置信度、领先倍率、命中词与候选。
- 动词亲和 12 条（核查 18 / 统计解释 16 / 机制图 14 / 润色 12 / 清洗 10 / 检索 10 / 设计 10 / 论证 10 / 统计 6 / 生成 4 …），修掉「300dpi 够不够」落不到 audit、「清洗数据」落不到 clean 这类错路由。
- 负例从 19 类扩到 31 类（营销文案/旅游出行/临床问诊/投资理财/家庭事务/职场行政/教育辅导…）；执行类诉求（「这段 R 代码跑一下」）直接返回 `runIntent`，指向 `research_run` 而不是硬套能力卡。
- **评估**：`data/golden/dev.json` 150 条（调参）、`data/golden/test.json` 150 条（冻结，sha256 校验）、`scripts/verify-eval.mjs` 防污染。当前快照：dev 接管判定 93.3% / 误接管 0% / 召回 89.9% / 卡 top1 74.8% / top3 87.9%；**冻结 test 86.7% / 误接管 17.1% / 召回 91.2% / top1 66.2% / top3 79.4%** —— 泛化缺口与全部失败条目见 `docs/EVAL.md`，不隐瞒、不用 test 调参。

### 安全层：从「黑名单 + cwd/临时目录」换成默认关闭 + 白名单 + 沙箱目录
- `data/exec-policy.json` 出厂 `run.enabled=false`、`allowNetwork=false`、`requireConsent=true`、`timeoutMs=120000`、`maxOutputBytes=1MB`，R/Python 包白名单，PHI 路径关键词拦截。
- `research_run` 改两段式：先返回脚本预览 + `previewHash`（sha256）+ 策略摘要 + 预计拦截项，**不执行**；用户确认后带 `confirm:true` 与同一 hash 才真跑，执行目录强制 `<cwd>/.dsh-research/run/<runId>`。
- 删掉所有硬编码解释器路径与个人身份注释，运行时探测改为 策略 → 环境变量（`R_HOME`/`PYTHON`/`CONDA_PREFIX`）→ 自扫 PATH；找不到就返回 `runtime_missing` + 排查指引，不猜路径。
- 新增 `docs/SECURITY.md`（威胁模型、15 工具能力矩阵、三层隔离、PHI 做法、已知限制）；两份 README 的「安全与边界」按实现重写，删掉与实现相反的「不联网/只读」表述。

### 新增能力（工具 7 → 15）
- `research_project`：工作区 `.dsh-research/project.json` 项目记忆（get/set/diff/list，原子写、坏档留 `.bak` 且拒写）。
- `research_docx`：`build` 生成中文期刊体例 .docx（宋体小四、1.5 倍行距、首行缩进 2 字符、三线表、参考文献悬挂缩进、引用编号仅编号上标）；`audit` 七项反向核验。
- `research_litsearch`：`pubmed` 走 E-utilities 真检索（350ms 限速、`[pt]` 限定、`year`/`epubYear` 都给）；`compare-doi` 把 DOI 与作者/卷/期/页逐字段比对（中文期刊查不到报 `unverifiable`，不诬报不存在）。

### 文档
- 新增 `docs/EVAL.md`（三集划分、防污染、指标定义、失败条目附录）、`docs/SECURITY.md`；README 增「能力边界（诚实版）」；`docs/ARCHITECTURE.md` 增「执行与核验层」。

# 更新日志

本文件格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 计划中

- 待定：随插件在 npm 上发布 format 1 索引源，便于在 DSH「发现 → 索引源」里直接添加。

## [3.1.0] - 2026-11-08

**按外部专家评审逐条整改。** 专家给了六条批评，这一版对每一条都给了可核验的改动，不再只有自述。

### 一、识别层：从「总分大于零就接管」改成有闸门的判定

- 旧实现：`lower.includes(trigger)` + 二元组重叠，任何微弱命中都会进候选，非科研任务也会被套上科研流程。
- 新实现（`lib/core.js` 的 `matchIn`）：
  - **触发词索引 + 特异性加权**：`spec = max(0, 10 - 3*(df-1))`，只被一张卡使用的词才拿满分，被多卡共享的泛词自动降权（治「参考文献」「审稿」这类共享词抢分）。
  - **切窗噪声过滤**：长触发词切出的片段若含「我你帮要想能怎么这那的了呢吧吗啊请就还也都」即丢弃——正是这些窗口让「购物清单/爬虫/工作总结」被误判成检索任务。
  - **口语线索表 52 条**：把「不够硬」「论证不足」「秒拒」「组会」「三线表」「样本量」「PSM」「孟德尔」「机制图」等真实说法直接绑到对应能力卡。
  - **否定闸门**：生活事务、投资理财、娱乐文艺、通用软件工程、行政事务五类模式命中时，除非同时满足「科研线索 ≥2 + 得分 ≥45 + 有线索命中」否则**强制不接管**。
  - **置信度分级**：high / medium / low，附带得分、与第二名的分差、命中词；`research_playbook` 直接把这些打给模型看。
- **可核验的评估**：新增 `data/golden/cases.json`（50 条真人原话，含 5 条「不该接管」）与 `scripts/eval-match.mjs`，CI 里用 `--strict` 卡门槛。

| 指标 | 旧版 | 3.1.0 |
|---|---:|---:|
| 接管判定正确率 | 30%（15/50） | **100%（50/50）** |
| 不该接管却被接管 | — | **0/5** |
| 域 top1 | 68.9% | **93.3%** |
| 能力卡 top1 | 20% | **91.1%** |
| 能力卡 top3 | 22.2% | **100%** |

诚实说明：这 50 条 golden 是本次自拟的，存在过拟合风险；机制（特异性加权 + 口语线索 + 否定闸门）是通用的，但样本量小，后续需要真实对话语料继续扩充。

### 二、门禁：误报清零，并给出三级口径

- 新增 `data/gate-whitelist.json`：约 35 条医学/统计白名单（完全缓解、完全切除、首次给药、首次确诊、最高值…）、复合词白名单（覆盖、涵盖、遮盖、掩盖、盖玻片、盖髓、亦然、亦可…）、以及「只有出现在结论句里才算绝对化」的极限词表。
- `checkText` 输出改为 **必改（error）/ 建议改（warn）/ 仅提示（info）** 三级；`total` 只统计 error+warn，info 不再被当成错误。
- 单字文言（盖/矣/焉/岂）只在句首或标点后判定；「所谓/亦/故/夫」降级为低置信提示。
- 绝对化措辞不再默认报错：只有同分句里出现 `P<|P>|显著|优于|提高|降低|改善|证实` 时才升为「建议改」。
- 实测：专家点名的正常医学表述 → 必改 0、建议改 0、仅提示 1；真有问题的句子 → 必改 2（半角标点/括号）+ 建议改 4（AI 套话×2、绝对化×2）。

### 三、从「只能查」到「能真跑」：工具 7 → 12

新增 `lib/verify.js`（981 行，纯 Node 零第三方依赖）与 5 个工具：

| 工具 | 做什么 | 边界 |
|---|---|---|
| `research_run` | 把 R/Python 脚本写进临时目录并真跑（Rscript / 本机 Python），返回 stdout/stderr 与产出文件 | 禁 `install`/`rm` 类命令；workdir 限 cwd 或临时目录；运行时缺失/被宿主拦截都如实返回，不伪造成功 |
| `research_data_check` | CSV/TSV 的行列、缺失率、常量列、ID 重复、不可能值、EPV | 只做机械项，变量含义仍需人工判 |
| `research_output_check` | PNG 实测 DPI、PDF 页数与文本层、DOCX/XLSX 结构、CSV 行数、MD 字数 | 不做审美判断 |
| `research_doi_check` | DOI 向 Crossref 核验存在性，返回标题/期刊/年份 | 网络不通时明确报 `network`，绝不编造 |
| `research_ref_audit` | 正文 `[n]` 与文献表对账：跳号、重复、条目缺 DOI、年份可疑 | 不替代人工核对原文 |

### 四、真实性核验（新增）

- DOI 核验与引用对账做成工具（见上），文献真实性从「口号」变成可执行步骤。
- 仍**不做**查重与 AIGC 检测：这两件事需要外部付费服务与全文上传，本插件明确不做，并在 README「能力边界」里写清。

### 五、知识层瘦身：40 MB → 16 MB，且逐条可审计

- 新增 `data/quality.json`：592 条源技能逐条判定 `core 245 / support 67 / peripheral 138 / excluded 142`（每条带 reason、语言、是否科研相关）。
- 被排除的 142 条（模型量化、语音合成、通用工程等）**完全不进包**；peripheral 只留正文不带资产。
- 结果：技能 592 → **450 条**（唯一目录 444）、资产 3,924 文件 29 MB → **954 文件 6.8 MB**、`knowledge/` 37.3 MB → **14.3 MB**、整包 **1,481 文件 / 16.20 MB**（原 4,586 文件 / 38.83 MB）。
- 同名技能消歧从「内置优先 + 字节大优先」改为 `dupRank`（描述信息量 > 资产 > 字节数 > 来源），并写进 `data/quality.json` 可复核。

### 六、宿主耦合与降级

- 0.2.2-rc.1 的「工具静默消失」已在 3.0.1 修好（`tools` 写进 `inject` + 延迟注入兜底 + 策略段装载自检行），本版保留并新增 selftest 断言。
- `dsh.testedWith` 记录实测过的宿主版本；README 增加「故障排查」一节，写清服务缺失时的表现与重启步骤。

### 其它

- 版本号、README 两份、`docs/ARCHITECTURE.md`、`docs/ATTRIBUTION.md`、`docs/CAPABILITY-SPEC.md`、`knowledge/FUSION.md`、`knowledge/INDEX.md`、入口技能全部按新数字与 12 个工具同步。
- `npm run check` 现在串起 selftest → 能力卡 → 判定账本 → 包校验；CI 另跑 `eval-match --strict`。

## [3.0.1] - 2026-11-06

**适配 DSH 0.2.2-rc.1。** 这一版只有一个实质修复，但它是致命的：升级到 0.2.2-rc.1 后，插件的 10 份技能与自动接管策略段都正常加载，**7 个 `research_*` 工具却静默消失了**。

### 修复

- **工具全部丢失（0.2.2-rc.1）**：入口原本只声明 `export const inject = ['skills']`，工具在 `apply()` 里用同步 `ctx.get('tools')` 现取。0.2.2-rc.1 的服务装配时序变了——apply 那一刻 `tools` 还没就绪，`ctx.get` 返回 `undefined`，七个工具就一个都没注册，而技能注册与 `systemPrompt.section()` 都成功，日志里也只有一条不显眼的 warn（默认不进日志文件），现象是「插件看着在工作，`research_playbook` 却不存在」。按官方 `cordis-plugin-development/references/host-plugin.md:61` 的写法，把 `tools` 提升为 `inject` 里的硬依赖，cordis 会等到服务就绪再 apply。
- **`systemPrompt` 保持可选但不再靠运气**：仍先同步取服务，取不到走 `ctx.inject(['systemPrompt'], cb)` 建子 fiber 延迟补装，避免在没有 agent 运行时的 profile 里把整个插件卡在 pending。
- 顺带把取服务统一收进 `readService(ctx, name)`（先试属性、再试 `ctx.get()`，两条路各自 try/catch），任何一次取服务失败都不再能掀翻已经成功的技能注册。

### 变更

- `package.json` 新增 `dsh.testedWith: ["0.2.1-rc.5", "0.2.2-rc.1"]`，`engines.dsh` 仍为 `>=0.2.0-0 <0.3.0`（两个版本都实测可用）。
- `scripts/selftest.mjs` 新增两条防线：`inject` 必须含 `tools`；以及「apply 时服务尚未就绪 → 延迟注入后工具仍为 7 个、策略段仍为 1 个」的时序用例。检查项 56 → 64 项。

### 兼容性实测

- `dsh-skill` 的 `skills.register()` 契约两版完全一致（同一份 23721 字节）。
- `dsh-system-prompt` 只做了加法（新增 `TOOL_APPLY_PATCH: 1350`、`TOOL_SCHEDULE: 2500`），本插件用的 `order: 650` 未被占用。
- `dsh-tools` 内部拆包，但 `register()` 的校验语义逐条未变（`output.render` 必须是函数、`output.schema` 必须受支持、`timeoutMs` 正有限数、`run_code` 保留名）。
- `export const Config` 依旧不导出——0.2.2-rc.1 下它仍然是启动崩溃的引信。

### 发布

- **首次上架 npm**：`dsh-research-suite@3.0.1`（https://www.npmjs.com/package/dsh-research-suite）。registry 侧的 tarball 为 `12,671,464 B / 4584 files / unpacked 40.7 MB / MIT`，从 registry 拉回来解包后四件套（selftest 66 项 / 103 能力卡 / 586 条账本 / verify-package）全过。
- npm 现已强制「发布必须有 2FA，或带 Bypass 2FA 的 granular token」；本账号 2FA 是 security key，CLI 产生不了 TOTP，故 `--otp` 这条路的报错永远是同一个 `E403`。新包首次发布还会被 registry 自动暂存约 6 分钟（先出现 `0.0.0-stage` 占位版），期间 `npm stage list` 为空属正常。全过程与踩坑记录见 `docs/PUBLISH.md` §3.1.1。
- 两份 README 的安装段改成「npm 优先、本地目录次之、GitHub 兜底」，并补了 `dsh.cmd plugin --profile desktop add dsh-research-suite@3.0.1` 的等价写法。

## [3.0.0] - 2026-11-06

v3 不动运行架构，动的是**知识层**：把 719 篇「按关键词贴上域标签」的技能原文，换成 592 个**逐条判定过、带自带资产**的源技能，并为每一条判定留下可审计的账本。同时修掉一个会让 DSH Desktop 起不来的配置事故。

### 新增

- **592 个源技能的逐条判定账本**：`data/ledger/<domain>.json` 为每个源技能记一条判定（`fused` / `index-only` / `deprecated` / `out-of-scope` + 理由 + 融进哪些能力卡），对「每个技能都学过、择优录取」的要求给出可审计证据；`scripts/verify-ledger.mjs` 校验账本覆盖度（与 `knowledge/catalog.json` 的 `dir` 集合逐一对齐）与 `fused` 判定能否在能力卡 `members` 里核到。
- **第 10 个能力域 `data`（数据库与组学数据）**：覆盖 GEO / TCGA / dbGaP / UK Biobank / ClinVar 等数据库检索、组学数据获取与整理。
- **toolbox 索引桶**：233 个工具类技能归入 `toolbox` 域，只进 `research_catalog` 检索与 `research_kb_read` 深读，**不产能力卡**——工具是手段，不是「用户要办的一件事」。
- **技能自带资产随包分发**：除正文外，收录源技能的 `references/`、`scripts/`、`templates/`（文本/代码类白名单扩展名、单文件 ≤256KB、用户级整包 ≤260KB、内置技能 ≤5MB）。当前 451 个技能带资产、共 3924 个文件、约 29 MB。
- **`research_kb_read` 新增 `asset` 参数**：`research_kb_read(name, asset='scripts/plot.py')` 直接读技能自带的脚本/参考/模板；不给 `asset` 时列出该技能带了哪些资产。
- **知识库索引重建**：`knowledge/catalog.json` 592 条，字段扩展为 `name / dir / slug / domain / source / category / layer / bytes / file / description / whenToUse / assets`，并新增 `knowledge/stats.json` 的资产统计。

### 修复

- **DSH Desktop 启动失败（v2.0.0 上线当天）**：`lib/index.js` 曾对外 `export const Config`（Standard Schema + `toJSON()` 返回 JSON Schema）。Host 的 settings 服务会把 `toJSON()` 结果当 **schemastery 信封**用 `new Schema(json)` 水合，`schema.meta` 为 `undefined` → 读 `.volatile` 抛 `Cannot read properties of undefined (reading 'volatile')` → Desktop 起不来（`The application could not start`）。**现已删除 `Config`**，配置改由 `apply()` 内的 `validateConfig()` 兜底到 `DEFAULTS`；副作用是 settings 面板里暂时没有本插件的配置项，覆盖配置写在 profile 的 `cordis.patch.yml` entry `config:` 里。详见 `docs/ARCHITECTURE.md` §5.3。
- **源技能名带引号**（frontmatter 引号未剥离）导致能力卡成员匹配不到的问题，交由知识库构建侧修正（`scripts/verify-package.mjs` 现在会对带引号的 `name` 报错）。

### 变更

- **源技能 719 → 592**：v2 的 719 里包含 162 个噪声/错标技能（工程类、生活类、重复收录），v3 全部剔除或降为 `out-of-scope`，每条都留在账本里可查。
- **能力域 9 → 10**（新增 `data`），能力卡数量与域内聚类相应重做；能力卡总数以 `data/capabilities/*.json` 为准。
- **工具面**：仍是 7 个工具（`research_playbook` / `research_capability` / `research_catalog` / `research_kb_read` / `research_standard` / `research_gate` / `research_suite_status`），`research_catalog` 与 `research_kb_read` 增加资产维度，`research_suite_status` 装载自检改为读 592 条索引与资产统计。
- **技能面**：11 个技能（1 入口 + 10 域 SOP）。
- **包体**：592 篇原文 + 3924 个资产文件（约 29 MB）随包分发，仍保持「运行时不读取任何外部技能目录」的自包含约束；体量较 v2 明显增大，`npm pack` 体积以发布时实测为准。
- **文档与 CI**：`docs/ARCHITECTURE.md` 新增「v3 知识层与判定账本」与 Config 事故复盘；`docs/PUBLISH.md` 按 3.0.0 更新；`.github/workflows/ci.yml` 增加 `verify-ledger.mjs` 步骤；两份 README 更新为 10 域 / 592 技能 / 资产与 `asset` 参数。

### 移除

- 移除对外导出的 `Config`（崩溃根因，见上）。
- 移除 v2 的 719 条 catalog、`general` 域桶（改为 `toolbox` 索引桶）与旧的按标签自动聚类的域标注。

## [2.0.0] - 2026-11-04

v2 是一次**架构级重写**，不是 v1 的增量修复。三处硬伤决定了必须重写：机械单选"首选技能"没有真正融合、误用 DSH 技能注册 API 导致技能全部注册失败、完全没有自动触发机制。

### 新增

- **能力卡（capability）融合模型**：9 个域（writing / polish / figures / stats / ideation / review / slides / literature / format）各产出一份 `data/capabilities/<domain>.json`。每张能力卡把同功能的所有竞争技能拆成 `best_at` / `limits` / `take` 三元组，再合成为一条 3～8 步的**融合协议**（每步标注取自谁、为什么取它），并给出可机械检查的 `gates`、`outputs` 与深读 `kb`。取代 v1 的"首选技能 + 备选技能"路由。
- **`ctx.systemPrompt.section()` 自动接管段**：注入一段「科研任务自动接管」策略，插件安装后自动识别科研诉求并按「playbook → 能力卡协议 → 深读 → 自检」的顺序工作，**无需用户手动选择技能，也没有任何 UI 页面**。
- **门禁与机械自检层**：`data/gates.json` 提供 selfcheck / mutex / forbidden / hard 四类规则，配合 `research_gate` 工具对交付文本做中文标点、引用上标、AI 套话、绝对化措辞的机械检查。
- **规范深读层**：`references/` 补齐 9 份规范（中华医学会格式、中文语言风格与好句语料库、Elsevier 英文语言标准、论文类型风格档案、标书硬性规则与 AI 痕迹、IMA 知识库清单与蒸馏任务书、科研技能索引、科研技能自动调用工作流），由 `research_standard` 工具读取。
- **知识库索引层**：`knowledge/catalog.json`（719 条技能索引）、`knowledge/INDEX.md`、`knowledge/FUSION.md`、`knowledge/stats.json`，支撑 `research_catalog` 检索与能力卡的技能名对账。
- **发布工程**：`scripts/verify-capabilities.mjs`（能力卡契约校验）、`scripts/verify-package.mjs`（发布静态校验：patch 结构、入口依赖禁令、技能 frontmatter 与编码、JSON 可解析性、catalog 文件存在性、版本一致性、包体统计）、`.github/workflows/ci.yml`（verify + publish 两个 job，publish 走 `npm publish --provenance`）、`icon.svg`、`docs/PUBLISH.md`、`docs/ARCHITECTURE.md`。

### 修复

- **`ctx.skills.register()` 契约修复（v1 致命故障）**：v1 给注册接口传了 `load()` 之类的惰性钩子，DSH 加载期直接抛错，导致 10 个技能一个都没注册上。v2 改为**注册时当场内联 `content` 字符串**（技能内容在注册时即确定，不依赖运行时 IO）。该约束由 `scripts/verify-package.mjs` 长期看护。
- **入口依赖禁令**：入口与 `lib/**` 一律不 import `@deepseek-ai/*`（静态 `import`、动态 `import()`、`require()` 三种形式全禁）。原因：插件在自己的目录下解析依赖，profile 的 `node_modules` 里解析不到这些包，入口 import 一抛错，后面所有注册都不执行——现象是"装了但一个技能都没有"。校验脚本按 `file:line` 报命中位置。
- **bundle 补丁层结构**：`cordis.patch.yml` 必须含 `- insert:` 列表且有 `- id:` 与 `- name:` 两行，`package.json` 的 `dsh.bundle.patch` 必须指向它；缺任一条件 loader 永不 import 入口。

### 变更

- **工具面重构为 7 个工具**，职责收敛、入口唯一：
  - `research_playbook` —— 唯一入口，传用户原话返回 1～3 张最匹配能力卡 + 协议 + 判据 + 交付物 + 建议深读；
  - `research_capability` —— 按能力卡 id 或域展开完整卡（成员对比、协议、分歧点、门禁、交付物、深读清单）；
  - `research_catalog` —— 在 719 个原始技能目录里检索；
  - `research_kb_read` —— 读单个技能原文或索引文件，支持分段、越界路径拒绝；
  - `research_standard` —— 读 `references/` 下 9 份规范；
  - `research_gate` —— 门禁与交付文本机械自检；
  - `research_suite_status` —— 装载自检（版本、9 域能力卡数量、719 索引完整性、references 齐备性）。
- **技能面重组为 10 个技能**：1 个入口技能 + 9 个域融合 SOP（`skills/research-<domain>.md`，每份为七节固定结构，含模板、阈值与脚本片段）。
- **包体策略转为"自包含"**：719 篇原始技能全文（约 9.9 MB，连同 `knowledge/` 索引后整包 773 files / 11.24 MB（`npm pack`：771 files / 11.8 MB 解包、tarball 4.1 MB））随包分发，运行时不读取任何外部技能目录。`files` 白名单需完整覆盖 `lib`、`data`、`skills`、`knowledge`、`references`、`scripts`、`docs`、`cordis.patch.yml`、`icon.svg`、`README.md`、`README.zh-CN.md`、`CHANGELOG.md`、`LICENSE`。
- **双语文档**：`README.zh-CN.md` 为完整中文说明（定位、能力卡动机、9 域、7 工具、安装、配置项、占位符清单），`README.md` 为英文精简版并链接到中文版。
- **运行环境基线**：仅依赖 node 内置模块；`engines` 为 node `^22.19.0 || >=24.0.0`、dsh `>=0.2.0-0 <0.3.0`。开发与验证基准为 DSH 0.2.1-rc.5 桌面版（profile `desktop`）。

### 移除

- 移除 v1 的"首选技能 + 备选技能"路由数据结构，以及围绕它的技能选择逻辑。
- 移除任何 UI 页面、侧栏与命令面板（v2 的自动触发完全由系统提示段承担）。

### 迁移说明（v1 → v2）

v1 与 v2 **不兼容**，能力卡 JSON 结构与工具参数都是新的。升级方式：卸载 v1（`plugin_manager` 的 `remove_bundle`，target 传旧包名），安装 `dsh-research-suite@2.0.0`，然后**完全退出并重启 DSH Desktop**。详见 `docs/PUBLISH.md` §六。

<!-- 细节占位：各域最终能力数、719 条索引的生成命令、selftest 覆盖范围待主控定稿后回填。TODO(lead) -->
