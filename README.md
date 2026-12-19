# dsh-research-suite

[![npm](https://img.shields.io/npm/v/dsh-research-suite.svg)](https://www.npmjs.com/package/dsh-research-suite)
[![license](https://img.shields.io/npm/l/dsh-research-suite.svg)](LICENSE)

A DeepSeek Harness (DSH) plugin for the full clinical-research workflow — manuscript writing, language polishing, figures, statistics, research ideation, peer review, slides, literature search and journal formatting and NSFC grant-proposal workflows. It ships a routing layer that **suggests** the best research workflow for a request — and the model keeps the final call. No UI, no manual skill picking, but no silent hijacking either (see [How auto-routing works](#how-auto-routing-works)).

> 中文完整说明见 **[README.zh-CN.md](README.zh-CN.md)**（内容更全，含配置项、目录结构、占位符清单）。

- Package: `dsh-research-suite` · Version: `4.3.1` · License: MIT (code) / third-party corpus disclosed · DSH tested: `0.2.0-rc.2`, `0.3.0-rc.1`, `0.3.0-rc.4`
- Requires Node `^22.19.0 || >=24.0.0`; tested with DSH 0.2.x / 0.3.x (no `engines.dsh` pin, see `docs/PUBLISH.md`)
- **Self-contained: all 577 source skill documents plus their bundled `references/scripts/templates` assets ship inside the package; nothing is read from any external skill directory at runtime.**

## Why capability cards instead of a skill router

The hard part of research work is not a lack of skills — it is that three to eight skills can each do the same task well in different ways. A router hands the model one "primary skill" name; the model then reads that skill's manual and improvises, losing the other skills' strengths along the way.

Instead, each **capability card** takes every competing skill in its group, records `best_at` (what it is best at), `limits` (what it explicitly cannot do) and `take` (the concrete rules, thresholds and templates lifted from it), then fuses them into one executable **protocol**. Every protocol step says which skill it comes from and why. The acceptance rule is strict: *after reading one capability card you can finish the job without opening any original skill document.*

The 577 source documents (and the 3,394 asset files they bring along) remain bundled as a deep-reading layer — for checking details, not for improvising.

## How auto-routing works

No UI, no buttons. Three pieces:

1. **A system-prompt section** — `lib/prompt.js` builds a policy named `research-suite/policy` at `order: 650` ("after team policy, before tool docs"); `lib/index.js` registers it through `systemPrompt.section({ name, order, text: () => buildPolicy(core) })`. The policy tells the model: recognise a research task → call `research_playbook` → read the returned `band` → follow the capability protocol → deep-read if needed → run `research_gate` before delivering.

`research_playbook` is a **ranking suggestion, not a command**. It returns a routing band:

| `band` | Meaning | What the model should do |
|---|---|---|
| `high` | strong score + clear margin | follow the top card directly |
| `medium` | score above the ask threshold but margin narrow, or a strong negative signal | follow the top card, state the fallback card |
| `low` | weak signal, or cross-domain tie | ask one disambiguating question before doing work |
| `none` | looks non-research, or an explicit run request | do not stage a research workflow (run requests go to `research_run`) |

Thresholds live in `data/match-rules.json` (`policy.accept.score=33`, `marginRatio=1.05`, `ask.score=22`) and are re-measurable with `node scripts/eval-match.mjs`.
2. **12 skills** (`skills/`): one entry skill plus eleven domain SOPs (writing / polish / figures / stats / ideation / review / slides / literature / format / data / grant). Their `content` is inlined **at registration time** — passing a lazy `load()` hook fails DSH's runtime validation and silently drops every skill (the exact failure mode of v1).
3. **16 tools (9 query + 7 execution/verification/generation/memory/paper-workshop)** for capability lookup, searching the 577-document catalog, deep reading (including skill-bundled assets), standards, and mechanical self-checks.

When `research_playbook` finds no match, the policy falls back to `research_catalog` + `research_kb_read` rather than refusing the task.

## Stepwise routing (v4.3.1)

The model does **not** read the whole plugin, all SOPs or all 577 source skills up front. It runs a small loop:

1. **Recognise the need** — call `research_playbook(task="<user words>", domain=optional, stage=optional)`. By default it returns **one** current card (`limit` 2–5 expands candidates).
2. **Work on one card** — follow only the returned capability card's protocol and gates.
3. **Move to the next step** — use the `【步骤导航】` appended by the tool (it now carries the workflow id, e.g. `stage="nsfc-grant 阶段4 技术路线图"`), then call `research_playbook` again for the next card. Ambiguous bare stage numbers return a candidate list instead of guessing; the NSFC `W` workspace stage is a parallel on-demand entry, never a mandatory next step after stage 8.
4. **Cross-domain handoff** — when a step moves to another domain (e.g. grant → literature → figures), switch domain and fetch only that card.

`data/step-routes.json` defines seven workflows (NSFC grant, paper writing, systematic review, stats analysis, figures, review/rebuttal, slides); `knowledge/ROUTING.md` is the generated overview of all 577 source skills, 117 cards and step routes — read it only when an overview is needed.

## Domains

| Domain | Source skills | Covers |
|---|---:|---|
| `writing` | 65 | paper types and sections (original / review / case report / grant) |
| `polish` | 18 | register, de-AI-flavour, reduction, proofreading, Word reports |
| `figures` | 37 | data plots, statistical charts, mechanism diagrams, layout |
| `stats` | 34 | descriptive, comparison, regression, survival, prediction, PSM, MR, Meta, missing data, sample size |
| `ideation` | 45 | topic selection, novelty search, hypotheses, grants, ethics |
| `review` | 24 | self-review, reviewer comments, revision, rebuttal, response letters |
| `slides` | 34 | conference, lecture, defence, lab meeting, poster |
| `literature` | 39 | search strings, screening, close reading, evidence tables, recall/precision |
| `format` | 43 | journal formatting, references, figure/table specs, submission package |
| `data` | 50 | databases and omics data: GEO / TCGA / dbGaP / genotype and variant databases, omics retrieval and curation |
| `grant` | 7 | NSFC grant proposals: policy gate, topic, evidence blueprint, section writing, figures, literature, benzi audit, revision, submission |
| **Total** | **577** | **117** capability cards across the eleven domains |

`toolbox` is an additional index-only bucket of 181 utility skills: it feeds `research_catalog` and `research_kb_read`, and deliberately has **no capability cards** — a tool is a means, not a task a user asks for.

Every one of the 577 source skills has a recorded verdict in `data/ledger/<domain>.json` (`fused` — and which cards it feeds / `index-only` / `deprecated` / `out-of-scope`), so the "all studied, best only" claim is auditable: `node scripts/verify-ledger.mjs all` re-checks coverage and that every `fused` skill is actually a member of the card it claims. Beyond the text, **skill-bundled assets ship too**: 338 skills contribute 3,394 files (~34.23 MB) of `references/`, `scripts/` and `templates/` under `knowledge/skills/<domain>/<slug>__assets/`; `research_kb_read(name, asset='scripts/plot.py')` reads them (omitting `asset` lists what the skill ships with). Seven reference standards live in `references/`.

## Tools

| Tool | Purpose |
|---|---|
| `research_playbook` | **The only entry point.** Pass the user's own words (or `stage`) and it returns the best-matching capability card by default (`limit` up to 5) with protocol, gates, deliverables, suggested deep reads and step navigation (what to pick next) |
| `research_capability` | Expand a full capability card (member comparison, protocol, decisions, gates, outputs, kb) by `id` or by `domain` |
| `research_catalog` | Search the 577-document catalog by name/description keywords (the 181 `toolbox` skills included), optionally filtered by domain; each hit reports how many bundled assets it carries |
| `research_kb_read` | Read one skill document or `INDEX.md`/`FUSION.md`; the `asset` parameter reads a skill-bundled file such as `scripts/plot.py` or `references/*.md` (omitting it lists the skill's assets); paging and path-escape rejection included |
| `research_standard` | List or read the seven reference standards in `references/` |
| `research_gate` | Gate and mechanical self-check: `section` = `all` / `data` / `selfcheck` / `mutex` / `forbidden` / `hard` / `handoffs`; `text` checks fullwidth punctuation, superscript citation numbers, AI-cliché phrases and absolute wording |
| `research_suite_status` | Load self-check: version, per-domain capability counts, 577-entry catalog completeness, asset statistics, references, package root |
| `research_run` | **actually executes** an R or Python script and returns stdout/stderr plus produced files; **on by default since v4**, but every call is two-stage: preview first, then `confirm:true` with the matching `previewHash` (see Security below) | `kind` (r/python) + `code`, optional `workdir` / `confirm` / `previewHash` / `timeoutMs` / `allowPhi` |
| `research_data_check` | **mechanical half of the six data gates**: rows/cols, missing rate, constant columns, duplicate IDs, impossible values, EPV<10 | `file`, optional `outcome` / `predictors` |
| `research_output_check` | **deliverable audit**: real PNG DPI, PDF pages and text layer, DOCX/XLSX structure, CSV rows, MD word count | `files` |
| `research_doi_check` | **reference authenticity**: resolves each DOI against Crossref and returns title/journal/year; degrades honestly offline | `dois` |
| `research_ref_audit` | **citation reconciliation**: `[n]` gaps/duplicates, mismatch with the reference list, missing DOIs, suspicious years, duplicate DOIs | `text` or `file` |
| `research_project` | **project memory**: read/write `.dsh-research/project.json` — target journal, glossary, finalized sections, decisions — surviving across sessions | `action` (get/set/diff/list) |
| `research_docx` | **produce and audit .docx**: build a Chinese-journal-formatted Word file (SimSun 12pt, 1.5 spacing, first-line indent, three-line tables, hanging reference indent, superscript citations) or audit an existing one | `action` (build/audit) |
| `research_paper` | **paper workshop**: drive a manuscript through nine stages (intake→ideation→literature→plan→figures→draft→compile→review→submission) with six mechanical gates, claim-ledger audit, manuscript lint and review scoring (pass = overall ≥6/10, verdict ready/almost, no blocking) | `action` (init/status/stage/gate/ledger/lint/review/next) |
| `research_litsearch` | **real search**: PubMed via esearch+esummary (PMID/journal/year/authors/DOI), or field-by-field DOI comparison against expected metadata | `action` (pubmed/compare-doi) |

## Install

Published on npm as [dsh-research-suite](https://www.npmjs.com/package/dsh-research-suite) — this release is **4.3.1**; until it is published, npm still serves the previous release, so install the local package by absolute path (see below).

```powershell
# via plugin_manager (GUI) — recommended
plugin_manager(action="install_bundle", target="dsh-research-suite@4.3.1")

# via CLI (Windows)
dsh.cmd plugin --profile desktop add dsh-research-suite@4.3.1
# via CLI (POSIX)
dsh plugin --profile desktop add dsh-research-suite@4.3.1

# from a local checkout (plugin development)
plugin_manager(action="install_bundle", target="<absolute package path>")

# from GitHub, if npm is not reachable
dsh plugin --profile desktop add github:xuzhecomeon/dsh-research-suite
```

Fully quit and restart DSH Desktop afterwards (closing the window is not enough — the loader reads the bundle patch layer at startup). Verify with `research_suite_status`.

## Configuration

The plugin deliberately **does not export a `Config`**: in v2.0.0 that export (`toJSON()` returning JSON Schema) was hydrated by DSH's Host settings service as a schemastery envelope, crashed on `schema.meta`, and prevented DSH Desktop from starting. Configuration is now validated inside `apply()` by `validateConfig()`.

| Key | Default | Meaning |
|---|---|---|
| `autoTakeover` | `true` | Inject the auto-takeover prompt section; `false` degrades the plugin to "16 tools + 12 skills" without automatic routing |
| `sectionOrder` | `650` | Order of the prompt section (after team policy, before tool docs) |
| `verbose` | `false` | Log warnings when skill/tool/prompt registration fails |

Because there is no exported `Config`, **the DSH settings panel shows no entries for this plugin** (a deliberate trade-off). Override values in the profile's `cordis.patch.yml` entry instead:

```yaml
- id: dsh-research-suite
  config:
    autoTakeover: true
    sectionOrder: 650
    verbose: false
```

## Documentation

- [docs/CAPABILITY-SPEC.md](docs/CAPABILITY-SPEC.md) — capability-card content contract
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — modules, data flow, how auto-takeover is implemented, and the v3 knowledge layer & ledger
- [docs/PUBLISH.md](docs/PUBLISH.md) — npm release, DSH install paths, upgrade/rollback, troubleshooting table
- [CHANGELOG.md](CHANGELOG.md) — what changed in 4.3.1
- [docs/EVAL.md](docs/EVAL.md) — routing evaluation: snapshot, thresholds, and known limits
- [docs/SECURITY.md](docs/SECURITY.md) — execution policy, enabling steps, isolation layers, bypass limits
- [docs/FACTS.md](docs/FACTS.md) — single source of truth for every count in these docs (`npm run docs:sync`)

## Self-checks

```powershell
npm run check                     # 全套：selftest + caps + ledger + package + paper/verify/docx/project/security/path-security/litsearch + 许可清单 --check + route eval
npm test                          # scripts/selftest.mjs — fake-ctx load smoke test (74 checks)
npm run verify                    # scripts/verify-package.mjs — static release checks
npm run verify:caps               # scripts/verify-capabilities.mjs all
node scripts/verify-ledger.mjs all # ledger coverage (11 domains, 577 skills) + fused check
node scripts/eval-match.mjs --set test   # 接管判定 + 卡排序（150 条 held-out）
node scripts/audit-licenses.mjs   # 语料许可审计 → knowledge/LICENSES.json + docs/LICENSE-AUDIT.md（加 --check 只读复核，已串进 npm run check）
npm run pack:check                # npm pack --dry-run (~48.1 MB unpacked; knowledge/ included by design)
```

Measured on the v4.3 tree: **4,099 files / 48.15 MB** on disk (`scripts/verify-package.mjs` count); the bulk is `knowledge/` — 577 source documents plus 3,394 bundled asset files.

## Security and execution boundary

**Execution ships disabled (`run.enabled: false`).** v4 turned it on by default; the review pushed back — a plugin that can run code should not opt the user in silently. Enabling it is one edit to `data/exec-policy.json`, and even then every call is still preview → explicit `confirm:true` with a matching `previewHash` **and a one-time `consentToken`** → static policy scan, with scripts treated as untrusted input.

The flow is two-stage: **preview (returns `previewHash` + a one-time `consentToken`, writes nothing) → explicit confirmation carrying both → three gates (enabled flag / hash + token / static policy) → run → run directory removed unless `exportTo` is given**.

- `data/exec-policy.json` ships with `run.enabled: false`. While it is off, `research_run` returns a preview only (first 60 lines, sha256 `previewHash`, policy summary, predicted violations, plus how to enable execution) and **never writes a file or spawns a process**.
- The `consentToken` is single-use and expires after 30 minutes; editing the script invalidates it, so a re-run always needs a fresh preview.
- With `cleanup: true` (default) the run directory is deleted after execution. Pass `exportTo` (must resolve inside the cwd) to keep artefacts, or `keep: true` to keep the raw run directory.
- Once confirmed, scripts run **with your user privileges** inside `<cwd>/.dsh-research/run/<runId>/`. The static scanner enforces package allowlists (separate lists for R and Python), rejects the common network and subprocess APIs, confines writes to relative paths inside that directory, rejects PHI path keywords, scans the header of any referenced data file (`.csv/.tsv/.xlsx/.txt`) for PHI columns (`allowPhi:true` explicitly overrides), and permanently blocks installers. **This is a guardrail, not a sandbox** — real isolation requires a container, a restricted account, or a VM.
- `research_doi_check` does make network requests: it sends each DOI to `https://api.crossref.org` and nothing else (no manuscript or local file content). No other tool performs network requests.
- The plugin is self-contained: 577 source skill documents and 3,394 bundled assets ship inside the package; at runtime it reads no external skill directory.
- The entry module never imports `@deepseek-ai/*`: those packages do not resolve from the profile's `node_modules`, and a single import would make the whole plugin fail to load (symptom: "installed, but zero skills"). `scripts/verify-package.mjs` enforces this.

| Tool | Reads files | Writes files | Network | Subprocess | Blast radius |
| --- | --- | --- | --- | --- | --- |
| `research_playbook` / `research_capability` | yes (capability cards) | no | no | no | in-process, read-only |
| `research_catalog` / `research_kb_read` / `research_standard` | yes (index, skill docs & assets, references) | no | no | no | in-process, read-only, paths confined to the package |
| `research_gate` / `research_ref_audit` | no (analyses supplied text) | no | no | no | in-process text checks |
| `research_data_check` / `research_output_check` | yes (caller-supplied data/deliverable) | no | no | no | in-process, read-only |
| `research_suite_status` | yes (index, stats, policy) | no | no | `where` / `which` probes only | in-process + PATH probe |
| `research_doi_check` | no | no | **yes** (Crossref, DOI only) | no | sends DOI strings |
| `research_run` | **yes** (whatever the interpreter can read as your user) | **yes** (inside the run dir; out-of-bounds writes rejected) | **no by default** | **yes** (Rscript / python) | run dir + whatever your user account can reach |

How to enable execution, the full policy schema, the three isolation layers, and the known bypass limits are documented in [docs/SECURITY.md](docs/SECURITY.md).

## Honest capability boundary

An external expert review pointed out that this plugin used to describe its abilities far better than it could verify them. This section states both sides plainly.

**What it actually does**

1. **Gated task routing** — measured on a held-out set of 150 utterances (68 research / 82 non-research), reproducible with `node scripts/eval-match.mjs --set test`; the tuning set is `--set dev`. This is a snapshot of the current tree, not a validated accuracy claim (the `v5.0.0` columns are this generation's internal codename — release 4.3.1; that run predates the two ScientistTwo corpus entries and has not been re-run):

   | Metric | v4.0.0 (test) | v5.0.0 (dev) | v5.0.0 (test) |
   |---|---:|---:|---:|
   | Takeover-decision accuracy (n=150) | 95.3% | 98.0% | 99.3% |
   | False takeover (non-research wrongly staged) | 0.0% | 2.0% | 0.0% |
   | Research recall | 89.7% | 98.0% | 98.5% |
   | Capability-card top-1 | 66.2% | 89.9% | 89.7% |
   | Capability-card top-3 | 79.4% | 99.0% | 95.6% |
   | Domain accuracy (when a card is picked) | 72.1% | 87.9% | 89.7% |

   **Read this honestly:** the intent patterns were designed on `dev`, but the first slot vocabulary was too narrow; after reading the failing `test` items we widened 19 patterns (synonyms, order-independence, span limits). The `test` column is therefore **no longer a clean blind test** — `dev` and `test` must be reported together, as above. CI blocks regressions only (`scripts/ci-match-gate.mjs`: accuracy ≥0.943, false takeover ≤0.01, recall ≥0.887, top1 ≥0.652, top3 ≥0.784); the aspirational targets (recall ≥0.90, top1 ≥0.80, top3 ≥0.95) are printed, not enforced. The 150 utterances are self-authored, not sampled from real sessions.
2. **Real execution** — `research_run` actually spawns R (Rscript) or Python in a scratch directory and returns stdout/stderr; the model cannot pretend it ran something.
3. **Mechanical data gates** — `research_data_check`: missing rates, constant columns, duplicate IDs, impossible values, EPV < 10.
4. **Deliverable audit** — `research_output_check`: real PNG DPI, PDF page count and text layer, DOCX/XLSX structure.
5. **Reference authenticity** — `research_doi_check` resolves DOIs against Crossref; `research_ref_audit` reconciles in-text `[n]` against the reference list.

**What it does not do**

1. **No plagiarism or AI-text detection** — both require uploading full texts to paid external services. Not provided, and not faked.
2. **No final statistical judgement** — tools cover mechanical checks only; model choice, confounding control and sensitivity analysis still follow the capability protocol with human judgement.
3. **No full-text verification of claims** — a DOI proves existence, not that the cited conclusion was read correctly.
4. **No taste** — the suite gives verifiable numbers (DPI, font size, palette), not "what an editor will like".
5. **Limited golden set** — the 50 utterances are self-authored; the mechanism generalises but the sample is small.
6. **Host interface dependency** — if the host exposes no `tools` / `systemPrompt` service, the plugin degrades instead of dying (skills and policy still load); check with `research_suite_status` or the "装载自检" line in the policy section.

## License

MIT — see [LICENSE](LICENSE).

**Scope note**: MIT covers the plugin itself (`lib/`, `data/`, `skills/`, `references/`, `scripts/`, `docs/` and the index files). The 577 skill texts and 3,394 bundled assets under `knowledge/skills/` come from the author's local skill collection; their rights stay with their original authors and are **not** covered by MIT.

This is not a footnote: an audit found **577 entries, 268 with a licence/source declaration (48.6%), 283 without**. Run `node scripts/audit-licenses.mjs` to regenerate `docs/LICENSE-AUDIT.md` (per-entry list) — before redistributing the corpus, each undeclared entry needs attribution, replacement, or removal. See [docs/THIRD-PARTY-NOTICES.md](docs/THIRD-PARTY-NOTICES.md).
