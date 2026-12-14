#!/usr/bin/env node
/**
 * sync-docs.mjs · 文档数字的单一来源（v5 改动四）
 *
 * 事实只有一个来源：磁盘上的 package.json / catalog / capabilities / ledger / tools。
 * 本脚本把这些事实算出来写成 docs/FACTS.md，并在 --check 模式下核对
 * README / docs / skills 里写死的「N 个源技能 / N 张能力卡 / N 个工具」之类数字。
 *
 * 用法：
 *   node scripts/sync-docs.mjs            重写 docs/FACTS.md
 *   node scripts/sync-docs.mjs --check    只核对（不一致即 exit 1），CI 用
 *   node scripts/sync-docs.mjs --json     机器可读事实
 *
 * 为什么要有这个脚本：v4.0.0 的 README 写着 551 条技能、ARCHITECTURE 写着 7 个工具、
 * EVAL 写着 86.7%——三处各说各话，读者只能猜哪个是真的。数字要么由脚本生成，要么被脚本拦下。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const CHECK = argv.includes('--check');
const JSON_OUT = argv.includes('--json');

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const pkg = readJson('package.json');
const catalog = readJson('knowledge/catalog.json');

const capsByDomain = new Map();
let capTotal = 0;
let cardsWithRunbook = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'data', 'capabilities')).filter((x) => x.endsWith('.json')).sort()) {
  const doc = readJson(`data/capabilities/${f}`);
  capsByDomain.set(doc.domain, doc.capabilities.length);
  capTotal += doc.capabilities.length;
  for (const c of doc.capabilities) if (c.runbook !== null && c.runbook !== undefined) cardsWithRunbook++;
}

const ledgerByDomain = new Map();
let ledgerTotal = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'data', 'ledger')).filter((x) => x.endsWith('.json')).sort()) {
  const doc = readJson(`data/ledger/${f}`);
  ledgerByDomain.set(f.replace(/\.json$/, ''), doc.entries.length);
  ledgerTotal += doc.entries.length;
}

const catalogByDomain = new Map();
for (const c of catalog) catalogByDomain.set(c.domain, (catalogByDomain.get(c.domain) ?? 0) + 1);

function walkSizes(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const q = path.join(dir, e.name);
    if (e.isDirectory()) walkSizes(q, acc);
    else acc.push(fs.statSync(q).size);
  }
  return acc;
}
const assetDirs = [];
const skillsRoot = path.join(ROOT, 'knowledge', 'skills');
for (const dom of fs.existsSync(skillsRoot) ? fs.readdirSync(skillsRoot, { withFileTypes: true }) : []) {
  if (!dom.isDirectory()) continue;
  for (const e of fs.readdirSync(path.join(skillsRoot, dom.name), { withFileTypes: true })) {
    if (e.isDirectory() && e.name.endsWith('__assets')) assetDirs.push(path.join(skillsRoot, dom.name, e.name));
  }
}
let assetFiles = 0;
let assetBytes = 0;
for (const d of assetDirs) {
  const sizes = walkSizes(d);
  assetFiles += sizes.length;
  assetBytes += sizes.reduce((a, b) => a + b, 0);
}
const assetsIncluded = assetDirs.length;
const uniqueDirs = new Set(catalog.map((c) => c.dir)).size;
const uniqueNames = new Set(catalog.map((c) => c.name)).size;

const toolsSrc = fs.readFileSync(path.join(ROOT, 'lib', 'tools.js'), 'utf8');
const toolNames = [...new Set([...toolsSrc.matchAll(/name:\s*'(research_[a-z0-9_]+)'/g)].map((m) => m[1]))];

const skillFiles = fs.readdirSync(path.join(ROOT, 'skills')).filter((x) => x.endsWith('.md')).sort();

const facts = {
  version: pkg.version,
  catalogEntries: catalog.length,
  uniqueDirs,
  uniqueNames,
  assetsIncluded,
  assetFiles,
  assetBytesMB: +(assetBytes / 1024 / 1024).toFixed(2),
  capabilityCards: capTotal,
  cardsWithRunbook,
  ledgerEntries: ledgerTotal,
  tools: toolNames.length,
  toolNames,
  runtimeSkills: skillFiles.length,
  runtimeSkillNames: skillFiles.map((f) => f.replace(/\.md$/, '')),
  byDomain: Object.fromEntries([...catalogByDomain.entries()].sort()),
  cardsByDomain: Object.fromEntries([...capsByDomain.entries()].sort()),
  ledgerByDomain: Object.fromEntries([...ledgerByDomain.entries()].sort()),
  testedWith: (pkg.dsh && pkg.dsh.testedWith) || [],
};

if (JSON_OUT) {
  console.log(JSON.stringify(facts, null, 2));
  process.exit(0);
}

// ── 写 FACTS.md ────────────────────────────────────────────────────────────
const md = [];
md.push('# FACTS · 插件事实单一来源');
md.push('');
md.push('> 本文件由 `node scripts/sync-docs.mjs` 生成，**不要手改**。');
md.push('> README / docs / skills 里出现的数字必须与这里一致，`--check` 会逐处核对。');
md.push('');
md.push(`生成自：package.json v${facts.version}`);
md.push('');
md.push('## 规模');
md.push('');
md.push('| 事实 | 数值 |');
md.push('| --- | --- |');
md.push(`| 插件版本 | ${facts.version} |`);
md.push(`| 源技能（catalog 条目） | ${facts.catalogEntries} |`);
md.push(`| 唯一技能名 | ${facts.uniqueNames} |`);
md.push(`| 唯一技能目录 | ${facts.uniqueDirs} |`);
md.push(`| 随包带资产的技能 | ${facts.assetsIncluded} |`);
md.push(`| 资产文件数 | ${facts.assetFiles} |`);
md.push(`| 资产体积 | ${facts.assetBytesMB} MB |`);
md.push(`| 能力卡 | ${facts.capabilityCards} |`);
md.push(`| 其中带 runbook 的卡 | ${facts.cardsWithRunbook} |`);
md.push(`| 无 runbook 的卡 | ${capTotal - facts.cardsWithRunbook}（纯判断层，没有机械步骤；调用时按能力卡的 protocol 自行推进） |`);
md.push(`| 判定账本条目 | ${facts.ledgerEntries} |`);
md.push(`| 工具 | ${facts.tools} |`);
md.push(`| 运行时技能（SOP） | ${facts.runtimeSkills} |`);
md.push('');
md.push('## 工具清单');
md.push('');
for (const n of facts.toolNames) md.push(`- \`${n}\``);
md.push('');
md.push('## 运行时技能');
md.push('');
for (const n of facts.runtimeSkillNames) md.push(`- \`${n}\``);
md.push('');
md.push('## 分域');
md.push('');
md.push('| 域 | catalog 技能 | 能力卡 | 账本条目 |');
md.push('| --- | --- | --- | --- |');
for (const d of Object.keys({ ...facts.byDomain, ...facts.cardsByDomain, ...facts.ledgerByDomain }).sort()) {
  md.push(`| ${d} | ${facts.byDomain[d] ?? '—'} | ${facts.cardsByDomain[d] ?? '—'} | ${facts.ledgerByDomain[d] ?? '—'} |`);
}
md.push('');
md.push('## 宿主兼容');
md.push('');
md.push(`实测装载并端到端执行过的 DSH 版本：${facts.testedWith.join('、') || '（未记录）'}`);
md.push('');
md.push('验证脚本：`node scripts/verify-dsh-compat.mjs`（找不到 DSH 安装时跳过，加 `--strict` 则要求至少验证一个版本）。');
md.push('');

const factsPath = path.join(ROOT, 'docs', 'FACTS.md');
if (!CHECK) {
  fs.writeFileSync(factsPath, md.join('\n'), 'utf8');
  console.log(`已写入 docs/FACTS.md（${md.length} 行）`);
  console.log(`  源技能 ${facts.catalogEntries}｜能力卡 ${facts.capabilityCards}｜账本 ${facts.ledgerEntries}｜工具 ${facts.tools}｜SOP ${facts.runtimeSkills}`);
  process.exit(0);
}

// ── --check：核对文档里写死的数字 ──────────────────────────────────────────
// 只核对「全局口径」的数字：同一行必须出现插件级标记，且不能出现分域标记。
// 分域数字（本域 12 个源技能 / format 域 11 张能力卡）是对的，不该被当成全局数字拦下。
const GLOBAL_MARK = /(本插件|插件|全套|共|总计|包内|随包|自包含|内置)/;
const DOMAIN_MARK = /(本域|该域|域内|此域|域的|每个域|分域|1\s*[～~]|最多\s*\d|至多\s*\d|不超)/;

const RULES = [
  { re: /(\d+)\s*(?:个|条)\s*源技能/g, want: facts.catalogEntries, what: '源技能数' },
  { re: /(\d+)\s*张能力卡/g, want: facts.capabilityCards, what: '能力卡数' },
  { re: /(\d+)\s*(?:个|条)\s*判定/g, want: facts.ledgerEntries, what: '账本条目数' },
  { re: /(\d+)\s*个工具(?!类|箱|桶)/g, want: facts.tools, what: '工具数' },
  { re: /(\d+)\s*份融合/g, want: facts.runtimeSkills, what: '融合 SOP 份数' },
];

const targets = [];
for (const name of fs.readdirSync(ROOT)) {
  if (!name.endsWith('.md') || name === 'CHANGELOG.md' || name === 'FACTS.md') continue;
  const abs = path.join(ROOT, name);
  if (fs.statSync(abs).isFile()) targets.push(abs);
}
for (const dir of ['docs', 'skills']) {
  const base = path.join(ROOT, dir);
  if (!fs.existsSync(base)) continue;
  const walk = (d) => {
    for (const n of fs.readdirSync(d)) {
      const abs = path.join(d, n);
      if (fs.statSync(abs).isDirectory()) walk(abs);
      else if (n.endsWith('.md') && abs !== factsPath) targets.push(abs);
    }
  };
  walk(base);
}

const problems = [];
for (const abs of targets) {
  const text = fs.readFileSync(abs, 'utf8');
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (line.includes('<!-- legacy -->')) return;
    if (!GLOBAL_MARK.test(line) || DOMAIN_MARK.test(line)) return;
    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      for (const m of line.matchAll(rule.re)) {
        const n = Number(m[1]);
        if (n !== rule.want) {
          problems.push(`${path.relative(ROOT, abs).replaceAll('\\', '/')}:${i + 1} ${rule.what}写成 ${n}，实际 ${rule.want} → ${line.trim().slice(0, 60)}`);
        }
      }
    }
  });
}

if (problems.length) {
  console.error('文档数字与 docs/FACTS.md 不一致：');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log(`sync-docs --check：${targets.length} 个文档里的规模数字全部与事实一致`);
