---
name: research-data
description: 科研数据获取、注释与取数留痕的融合 SOP。把「要一批数据」推到「拿到可核对、可复跑的本地数据集」：先定标识符与坐标体系，再按证据等级选库取数，随后做变异／表达／通路／结构的注释与标准化，最后落 manifest、版本号与本地处理声明。覆盖 NCBI（Gene／GEO／ClinVar）、Ensembl／UniProt／STRING／KEGG／Reactome、GWAS Catalog／gnomAD／ClinPGx／JASPAR、GTEx／cBioPortal／DepMap／Open Targets、PDB／AlphaFold／InterPro、PubChem／ChEMBL／BindingDB／ZINC、HMDB／Metabolomics Workbench、ENA 共 33 个可直连数据源。
whenToUse: 用户说要下载／检索／整合一批科研数据（公共数据库取数、GEO 数据集复用、变异注释、表达矩阵整理、批量 ID 转换、通路与互作网络取数、结构与化合物检索、代谢组数据合并、外部数据集对齐变量），或者要一份能复跑的取数记录与数据字典时使用。只做统计建模、只画图、只写文献综述时不要用本技能。
---

# research-data：科研数据获取、注释与取数留痕

> 薄入口（v5）：只含路由规则；执行细节按 `research_capability(id)` 展开。完整协议：`research_kb_read(file="sop/research-data.md")`。

## 一、本域边界

- **做取数，不做推断**。本域交付的是「数据集 + 数据字典 + 取数记录」，不是 p 值、不是通路富集结论、不是模型系数。拿到数据之后的检验交给 `research-stats`。
- **能直连的才进流程**。官方 REST／FTP／GraphQL／本地 pip 包可以直接写进 protocol；要注册账号、要人工登录浏览器、要把文件传到第三方平台的，一律不进主流程，只作替代方案说明。
- **字段名与版本号只能抄库文档**。不许凭印象写「GEO 有 survival 字段」这类字段。写作前在库正文或返回结果里核对字段名，核对不到就不写。
- **个体级数据只在本地**。变异、表达、临床、代谢组里的个体级记录，只在本机磁盘与本机进程之间流转；上传云实验室、云平台或在线接口前必须脱敏并停下确认。
- **凭据不进脚本**。token、邮箱密码、API key 走环境变量或 `~/.Renviron`，不写进 .py／.R／.md，不进仓库；在仓里发现明文凭据先轮换再继续。
- **与相邻域的交界**：文献检索式与引文管理交 `research-literature`；统计建模与数据闸门交 `research-stats`（DG1–DG6 在本域取数完成后接手）；组学数据的成图交 `research-figures`；取数结果写进论文的方法与数据可得性声明交 `research-writing`。

## 二、能力卡索引（10 张）

`data.gene-idmap`、`data.variant-annot`、`data.gwas-eqtl`、`data.omics-download`、`data.expression-reuse`、`data.pathway-ppi`、`data.protein-structure`、`data.chem-target`、`data.metab-omics`、`data.provenance`

## 三、强制流程

1. `research_playbook(task=<用户原话>)` 选卡；禁止宣布「我将使用某技能」。
2. `research_capability(id=<卡 id>)` 展开后按 `protocol` 顺序执行；跳步写明原因与风险。
3. 交付前逐条核 `gates`；机械核验：`research_data_check`；文本门禁 `research_gate(text=…)`。
4. 原文最多读 2 个（`research_kb_read name=…`，资产加 `asset=…`）；交付说明写明卡、gates 与可复现材料。
