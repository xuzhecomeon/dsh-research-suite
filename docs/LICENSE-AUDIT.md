# 语料许可审计（自动生成）

生成命令：`node scripts/audit-licenses.mjs`｜生成时间：2026-12-19T12:45:46.271Z

## 判定规则

`declared = spdxValid(license) && hasSourceUrl && hasAuthor`——三者齐备才算「有许可」。
只有 `license:` 字段、但没有来源 URL 或作者名的，一律算**部分声明**，不计入 declared。

## 结论

- 技能全文：**577** 篇；完整声明 **5** 篇；部分声明 **273** 篇；完全无声明 **299** 篇。
- 技能自带资产：**3394** 个文件（34.23 MB），其中 193 个挂在完整声明的技能名下；其余随原技能，许可状态与该技能一致。
- 插件自有代码（`lib/` `data/` `skills/` `references/` `scripts/` `docs/`）按根目录 MIT 分发。
- 逐条五元组见 `knowledge/LICENSES.json`（license SPDX / source_url / author / snapshot_sha256 / redistribution_permission）。

> 这份清单不构成许可授权：没有声明的条目，其权利仍属原作者，本包不主张任何权利，也无法替你取得授权。
> 公开发布前请对无声明条目做三选一：补署名与许可、替换为自有文本、或从发布包中剔除。

## 部分声明（有 license 或 author，但缺来源 URL 或作者）前 50 条

- `knowledge/skills/data/adaptyv.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/alphafold-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/alphagenome.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/bindingdb-database.md`：license=CC-BY-3.0｜author=—｜source=—
- `knowledge/skills/data/brenda-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/cbioportal-database.md`：license=LGPL-3.0｜author=—｜source=—
- `knowledge/skills/data/chembl-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/clinpgx-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/clinvar-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/cobrapy.md`：license=GPL-2.0 license｜author=—｜source=—
- `knowledge/skills/data/cosmic-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/database-lookup.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/datacommons-client.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/depmap.md`：license=CC-BY-4.0｜author=—｜source=—
- `knowledge/skills/data/dnanexus-integration.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/drugbank-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/ena-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/ensembl-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/folklore-variant-evidence.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/gene-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/genomic-coordinates.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/genomic-intelligence.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/geo-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/ginkgo-cloud-lab.md`：license=MIT license｜author=—｜source=—
- `knowledge/skills/data/glycoengineering.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/gnomad-database.md`：license=CC0-1.0｜author=—｜source=—
- `knowledge/skills/data/gtex-database.md`：license=CC-BY-4.0｜author=—｜source=—
- `knowledge/skills/data/gwas-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/hmdb-database.md`：license=HMDB is offered to the public as a freely available resource. Use and re-distribution of the data, in whole or in part, for commercial purposes requires explicit permission of the authors and explicit acknowledgment of the source material (HMDB) and the original publication (see the HMDB citing page). We ask that users who download significant portions of the database cite the HMDB paper in any resulting publications.｜author=—｜source=—
- `knowledge/skills/data/interpro-database.md`：license=CC0-1.0｜author=—｜source=—
- `knowledge/skills/data/jaspar-database.md`：license=CC0-1.0｜author=—｜source=—
- `knowledge/skills/data/kegg-database.md`：license=Non-academic use of KEGG requires a commercial license｜author=—｜source=—
- `knowledge/skills/data/latchbio-integration.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/metabolomics-workbench-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/ncats-arax.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/onekgpd.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/ontology-term-resolution.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/opentargets-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/pathogen-variant-surveillance.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/data/pdb-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/primekg.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/pubchem-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/reactome-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/scientific-thinking-biology.md`：license=MIT｜author=—｜source=https://github.com/Agents365-ai/scientific-thinking-skill
- `knowledge/skills/data/string-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/uniprot-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/data/zinc-database.md`：license=Unknown｜author=—｜source=—
- `knowledge/skills/figures/figure-designer.md`：license=CC-BY-NC-SA-4.0｜author=—｜source=—
- `knowledge/skills/figures/generate-image.md`：license=MIT｜author=—｜source=—
- `knowledge/skills/figures/imaging-data-commons.md`：license=This skill is provided under the MIT License. IDC data itself has individual licensing (mostly CC-BY, some CC-NC) that must be respected when using the data.｜author=—｜source=—

## 完全无声明前 50 条

- `knowledge/skills/data/arf-explain-diff.md`
- `knowledge/skills/data/arf-paper-version.md`
- `knowledge/skills/data/r-pharmacology-singlecell-mr.md`
- `knowledge/skills/figures/academic-figures.md`
- `knowledge/skills/figures/ai-figure-studio.md`
- `knowledge/skills/figures/aris-auto-review-loop-llm.md`
- `knowledge/skills/figures/aris-figure-description.md`
- `knowledge/skills/figures/aris-figure-spec.md`
- `knowledge/skills/figures/aris-mermaid-diagram.md`
- `knowledge/skills/figures/aris-paper-figure.md`
- `knowledge/skills/figures/aris-paper-illustration-image2.md`
- `knowledge/skills/figures/aris-paper-illustration.md`
- `knowledge/skills/figures/aris-pixel-art.md`
- `knowledge/skills/figures/csv-data-summarizer.md`
- `knowledge/skills/figures/document-illustrator.md`
- `knowledge/skills/figures/drawio-reconstruction.md`
- `knowledge/skills/figures/figures-diagram.md`
- `knowledge/skills/figures/figures-python.md`
- `knowledge/skills/figures/fireworks-tech-graph.md`
- `knowledge/skills/figures/infographics.md`
- `knowledge/skills/figures/nature-figure.md`
- `knowledge/skills/figures/nature-reader.md`
- `knowledge/skills/figures/scholar-conceptual.md`
- `knowledge/skills/figures/science-figures.md`
- `knowledge/skills/figures/scientific-drawing.md`
- `knowledge/skills/figures/scientific-figure-making.md`
- `knowledge/skills/figures/scientific-illustrator-agent.md`
- `knowledge/skills/figures/sfkislev-flue-illustrator.md`
- `knowledge/skills/figures/xiantao-plot-api.md`
- `knowledge/skills/format/academic-reference-enhancer.md`
- `knowledge/skills/format/arf-paper-website.md`
- `knowledge/skills/format/arf-pdf-to-markdown.md`
- `knowledge/skills/format/arf-review-paper-checks.md`
- `knowledge/skills/format/arf-review-paper-code.md`
- `knowledge/skills/format/aris-citation-audit.md`
- `knowledge/skills/format/aris-citation-crosscheck.md`
- `knowledge/skills/format/aris-formula-derivation.md`
- `knowledge/skills/format/aris-overleaf-sync.md`
- `knowledge/skills/format/aris-paper-compile.md`
- `knowledge/skills/format/bib-search-citation.md`
- `knowledge/skills/format/find-paper-references.md`
- `knowledge/skills/format/format-references-endnote.md`
- `knowledge/skills/format/format-references-zotero.md`
- `knowledge/skills/format/geng-academic-fraud-detector.md`
- `knowledge/skills/format/huggingface-paper-publisher.md`
- `knowledge/skills/format/latex-output.md`
- `knowledge/skills/format/nature-citation.md`
- `knowledge/skills/format/nature-ref-verifier.md`
- `knowledge/skills/format/paper-reference-formatter.md`
- `knowledge/skills/format/pdfkit-py.md`

