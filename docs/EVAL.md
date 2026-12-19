# 识别层评测说明（v4.3.1）

本文说明 `data/golden/` 下三套数据的划分、防污染机制、指标定义与门槛，以及最近一次运行的结果。
所有数字都来自本机单次运行，命令与原始输出可复现；**本文不构成第三方验证，也不构成准确率承诺**——v5 起口径是「快照 + 局限」，见 §六与 §七。

> 版本说明：本文记录的评测于 2026-12-19 在 v4.3.1 上重跑（test 集哈希未变；v4.3.0 新增 grant 域并补 12 条高特异性意图模式后，dev/test 快照见 §六）。历史 v4.1.0 的内部代号运行仅作对照，不再作为当前数字。

## 一、为什么要把「50 条金标准集」拆成两套

v3.1 发布时只有 `data/golden/cases.json`（50 条，负例 5 条），它有三个结构性问题：

1. **自证集**：题目与 `data/match-rules.json` 的 `cues` 是同一批人、同一轮写出来的，规则里的 `re` 往往直接照抄题面里出现的词。于是「跑一遍 golden 集」只是在检验规则能不能命中自己抄来的词，不检验识别层对新表述的泛化能力。
2. **没有负例规模**：50 条里只有 5 条非科研诉求，误接管率的分母太小（5），一条误判就是 20%，指标失去分辨力。
3. **没有调参/盲测的物理隔离**：改参数的人看得到全部题目，任何指标都可以「看着调上去」，发布时报出的数字没有预测意义。

v3.2.0 因此改为 **dev / test 双集 + 冻结哈希**，并明确一条纪律：**dev 用来调参，可以随时增删改；test 一经冻结不得修改，只在最后跑一次**。评审给出的真实失败样例（12 条）全部放进 dev，不进 test——它们已经被写规则的人看过，进 test 就等于泄题。

## 二、三集划分

| 集合 | 文件 | 条数 | 用途 | 是否可改 |
| --- | --- | --- | --- | --- |
| dev（调参集） | `data/golden/dev.json` | 150（负例 51） | 改 `lib/core.js` / `data/match-rules.json` / `data/intent-patterns.json` 时看效果；含 12 条评审真实失败样例原话 | 可以随时增删改 |
| test（盲测集） | `data/golden/test.json` | 150（负例 82） | 只在收尾时跑；sha256 冻结在 `data/golden/.freeze.json` | **冻结后不可改**，改一个字符 `verify-eval.mjs` 即失败 |
| holdout（留出集） | 待建 | — | 由未参与写题的人按同一族谱另写一套，用于发布前的最终确认 | 未开始，见 §七 |

`data/golden/cases.json`（v3.1 的 50 条）保留作历史，只参与「重复检查」，不再作为发布指标。

两集的 category 覆盖与来源分布（`node scripts/verify-eval.mjs` 每次都会打印）：

- 正例覆盖 10 个科研域 + 多域混合；负例覆盖 11 类真实非科研意图（教育辅导、商务文案、家庭事务、临床问诊、情感写作、通用软件、生活事务、投资理财、行政事务、娱乐追剧、求职面试）。
- `source` 三个取值都必须出现且单类占比 ≤40%：`constructed`（直接构造）、`paraphrase`（改写旧集/规则表述）、`real-ish`（模拟真实对话日志口吻）。
- test 负例 ≥80 条、负例类 ≥10 类且每类 ≥5 条，由 `verify-eval.mjs` 硬断言。

> 关于 `source`：它是**作者声明的构造方式**，不是外部审计过的事实标签。它约束的是「别把同一句话换个说法算三个样本」，不能让一套自建的 150 条变成独立数据。真正的独立性只能来自 holdout 与第三方。

## 三、防污染机制（`scripts/verify-eval.mjs`）

CI 级断言，任一不过即 `exit 1`：

| 检查 | 阈值 | 目的 |
| --- | --- | --- |
| 句子级完全重复（集内 / dev↔test / 对旧 `cases.json`） | = 0 | 防止同题复用，也防止 test 抄 dev |
| 字符 3-gram 集合重叠率（test→dev、dev→test 双向） | < 5% | 完全重复抓不住「换两三个字的同一题」，3-gram 能抓 |
| test 与 `match-rules.json` 的 cue 长字面（≥6 汉字候选式） | 命中 = 0 | 防止题面直接抄规则表措辞（这就是 v3.1 自证集的根因） |
| test.json sha256 | 必须等于 `.freeze.json` 的 `sha256` | 改一个字符即失败，杜绝「跑完顺手修题」 |
| test 是否出现评审真实失败样例 | 必须为 0 | 泄题检查 |
| dev 是否含 12 条评审真实失败样例 | 必须 12/12 | 防止把专家给的原话弄丢 |
| 条数、id 唯一与 id 空间不相交、`expect.cap`/`alts` 在 `data/capabilities` 中真实存在 | 结构断言 | 防止指到不存在的卡 |

关于 cue 检查的口径（重要，且是刻意的）：只有 **≥6 汉字的候选式**（如「写一份正式的审稿意见」「参考文献格式」）算泄漏证据；3～5 字的专业名词（参考文献、样本量、机制图、生存曲线）在真实科研口语里必然出现，若也判违规，就会逼着出题人把句子改得不像人话，反而降低盲测的效度。这些短字面重合会在输出里以 `W-CUE-SHORT` 计数公示，不计入违规。

冻结记录（`data/golden/.freeze.json`）：

```json
{
  "frozenAt": "2026-11-08",
  "sha256": "81a1e83bbbd6ff83322e7900f883d67cfb1db2125f114b4088a43ae91d0e4961",
  "count": 150,
  "negatives": 82,
  "categories": ["..."]
}
```

重新冻结必须显式 `--force`，且应在 `CHANGELOG` 里说明理由——改 test 等于换测试集，旧数字全部作废。

## 四、指标定义与两档门槛

`scripts/eval-match.mjs` 逐条调用 `core.matchCapabilities()`，先判「该不该接管」，再判「接管到哪张卡」。

| 指标 | 定义 | 退步线（CI 硬门禁） | 期望线（只打印，不拦） |
| --- | --- | --- | --- |
| 接管判定正确率（accuracy） | (科研诉求被接管 + 非科研诉求未接管) / 全部 | ≥ 0.943 | — |
| 误接管率（falseTakeover） | 非科研诉求被接管的条数 / 非科研诉求条数 | ≤ 0.01 | — |
| 科研诉求召回（recall） | 科研诉求被接管的条数 / 科研诉求条数 | ≥ 0.887 | ≥ 0.90 |
| 卡 top1 | 候选第一位命中期望卡（cap 或 alts）/ 科研诉求条数 | ≥ 0.652 | ≥ 0.80 |
| 卡 top3 | 候选前三位含期望卡 / 科研诉求条数 | ≥ 0.784 | ≥ 0.95 |

两档门槛的分工（v5 改动三）：

- **退步线**由 `scripts/ci-match-gate.mjs` 强制：低于它就说明比 v4.0.0 基线退步，CI 直接红。它拦的是「变差」，不假装 top1/top3 已经达标。
- **期望线**是「一个成熟的识别层应该到哪」，`eval-match.mjs` 会打印并在 `--strict` 下参与判定，但 CI 不因它红——否则就是对着门槛调参。
- 域正确率、接管成功时的 top1/top3 是辅助指标，没有门槛。

两条口径说明：

1. **top1/top3 在 `candidates` 上算，不要求接管成功**。识别层的 `matches` 只在接管时非空，若只在 `matches` 上算 top-k，「漏接管」会同时打穿三个指标，掩盖「接对了但排错」这类独立问题。附加的 `top1WhenTaken`/`top3WhenTaken` 单独反映排序质量。
2. **`--set dev` 永不受 `--strict` 影响**。调参集一旦参与门禁，就会变成对着门槛调题，test 随之失效。`--strict` 打在 dev 上时脚本会打印提示并按设计忽略。

失败归因分四类：`漏接管`（该接管没接管）、`误接管`（不该接管却接管）、`域错`（接管了但域判错）、`卡错`（域对但卡不在前三位）。

## 五、怎么跑

```bash
# 1) 校验数据（结构、组成、去重、3-gram、cue 泄漏、冻结哈希）
node scripts/verify-eval.mjs
node scripts/verify-eval.mjs --json          # 机器可读
node scripts/verify-eval.mjs --freeze        # 生成冻结记录（已存在时需 --force）

# 2) 评估识别层
node scripts/eval-match.mjs --set dev                 # 调参集：只报数，exit 0
node scripts/eval-match.mjs --set test                # 盲测集：只报数
node scripts/eval-match.mjs --set test --strict       # 按期望线判定：五项不达标 exit 1
node scripts/eval-match.mjs --set test --json         # 供 CI 解析
node scripts/eval-match.mjs --set test -v             # 逐条明细

# 3) CI 门禁（退步线）
node scripts/ci-match-gate.mjs
```

`--strict` 失败时脚本会逐项打印「实际值 vs 门槛 vs 差多少」，**不调门槛、不挑数据**。

## 六、最近一次运行（v4.3.1；2026-12-19）

运行环境：本机 Node 22.23.2，工作树即本包。**本节是快照，不是承诺**；识别层一改，数字就变，引用时必须连版本与日期一起引用。

| 指标 | dev（150） | test（150） | 退步线 | 期望线 |
| --- | --- | --- | --- | --- |
| 接管判定正确率 | 98.0% | 98.7% | ≥94.3% | — |
| 误接管率 | 2.0% | 0.0% | ≤1.0% | — |
| 科研诉求召回 | 98.0% | 97.1% | ≥88.7% | ≥90% |
| 卡 top1 | 89.9% | 89.7% | ≥65.2% | ≥80% |
| 卡 top3 | 100.0% | 95.6% | ≥78.4% | ≥95% |
| 域正确率（辅助） | 87.9% | 89.7% | — | — |
| 接管成功时 top1 / top3 | 89.7% / 100.0% | 90.9% / 95.5% | — | — |

混淆矩阵（test）：期望接管 68 → 实际接管 66 / 未接管 2；期望不接管 82 → 接管 0 / 未接管 82。
混淆矩阵（dev）：期望接管 99 → 实际接管 97 / 未接管 2；期望不接管 51 → 接管 1 / 未接管 50。

对照 v4.0.0（test 集）：正确率 95.3% → 98.7%、误接管 0.0% → 0.0%、召回 89.7% → 97.1%、top1 66.2% → 89.7%、top3 79.4% → 95.6%、域正确率 72.1% → 89.7%。

**必须一起读的三句话：**

1. **test 集不再是完全盲测。** 意图模式（`data/intent-patterns.json`，113 条）是在 dev 上设计的，但第一版槽位词表过窄；看过 test 的失败明细后，做过一轮「同义词 + 词序无关 + 跨度上限放宽」的拓宽（19 条模式）。因此上表的 test 列带有「看过失败再改」的水分，**必须与 dev 列一起报**。
2. **样本是自建的。** 150 条题目、期望标签与失败归因都由本会话产出，不是从真实会话抽样，也没有第三方复核。
3. **top1/top3 只是刚过期望线。** 89.7% / 95.6% 距离「换了一个人来问也稳」还有距离，排序仍是相对短板；退步线故意放得低，是为了不把 CI 变成调参目标。

## 七、局限（必须与数字一起引用）

1. **样本只有 150 条**，单次运行，类别内样本量 4～14 条；每一条错判就能让某类召回跳动 7～25 个百分点，95% 置信区间很宽。
2. **不是第三方验证**：题目、期望标签、失败归因都由本会话产出，存在系统性盲点。
3. **负例来自构造**，不是从真实用户日志抽样；真实分布里「科研/非科研」的比例未知，误接管率不能直接外推到线上。
4. **dev 集可被反复调参**，所以 dev 数字只能看相对变化，不能当发布指标。
5. **test 的冻结只防「跑完改题」，防不住「出题时已知规则表」，也防不住本版发生的「看过 test 失败再拓宽模式」。** 这一条只能靠 holdout 消除——由未参与写题的人按同一族谱另写 150 条，同样冻结后只跑一次。
6. **评测对象是识别层**，不是下游执行质量。接管的卡对不对，与「按这张卡的 SOP 做完做得好不好」是两件事，后者目前没有评测（`scripts/blind-run.mjs` 只校验 runbook 可执行性，不评质量）。
7. **标书标签的历史口径**：部分旧 golden 语句用泛称「标书/本子」并期望 `ideation.grant` 或 `format.doc-audit`；v4.3.1 用显式 `国自然/NSFC` 高特异性模式把 grant 域任务拉齐，同时保留冻结 test 集不变。这不代表所有口语化标书表达都已覆盖，新增表达仍应走 dev 调参与独立 holdout 复核。

## 八、附录：最近一次失败条目（内部代号 v5.0.0）

test 共 5 条失败（域错 2 / 卡错 1 / 漏接管 2）：

| # | id | 原话 | 期望 | 实际 | 候选前三 | 归因 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | t011 | 英文段落被说太啰嗦，能不能压掉三分之一字数 | polish / polish.en | review / review.selfcheck | review.selfcheck > review.referee > review.rebuttal | 域错 |
| 2 | t012 | 两段内容高度相似，答辩时被问是不是凑字数 | polish / polish.rewrite | slides / slides.journal-club | slides.journal-club > slides.conference-defense > slides.auto-build | 域错 |
| 3 | t014 | 四组不同处理，每组八个样本，比较指标差异 | stats / stats.multigroup | 不接管 | stats.twogroup > stats.power > stats.diagnostic | 漏接管 |
| 4 | t033 | 把十篇文献的结论做成矩阵表 | literature / literature.evidence-matrix | literature / literature.doi-validate | literature.doi-validate > literature.critique > writing.review | 卡错 |
| 5 | t048 | 这个方向近三年有没有人发过类似文章 | ideation / ideation.novelty | 不接管 | ideation.topic > ideation.novelty > format.doc-audit | 漏接管 |

dev 共 3 条失败（漏接管 2 / 误接管 1）：

| # | id | 原话 | 期望 | 实际 | 候选前三 | 归因 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | d008 | 帮我把这段 R 代码跑一下看看结果 | stats / stats.reportaudit | 不接管 | stats.reportaudit > format.pdf-pipeline > literature.doi-validate | 漏接管 |
| 2 | d096 | 稿子被拒了，先核一遍数字再决定改投哪家 | review / review.audit | 不接管 | review.appeal > format.journal-fit > review.referee | 漏接管 |
| 3 | d107 | 公众号推文标题怎么写点击率高 | 不接管 | writing / writing.abstract | writing.abstract > writing.figure-table > writing.review | 误接管 |

误接管只有 1 条（dev），但它仍是代价最高的一类：一张错卡会让下游按错误的 SOP 干活，所以任何放宽意图模式的动作都要先看这一类。

