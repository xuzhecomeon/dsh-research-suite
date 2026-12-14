#!/usr/bin/env node
// 语料裁剪（可选）：把某个域的技能原文与附属资产从本地安装里删掉，换取磁盘体积。
//
// 为什么需要它：整包 44 MB 里 33.6 MB 是 3,282 个附属资产（脚本、模板、参考文档），
// 它们让技能可以「真跑」，但对只做写作/审阅的人一文不值。删掉不用的域比让所有人
// 都装 44 MB 更合理。
//
// 用法：
//   node scripts/prune-corpus.mjs --list
//   node scripts/prune-corpus.mjs --drop=toolbox,data --yes
//   node scripts/prune-corpus.mjs --restore   # 打印恢复命令（npm i -f 重装即可）
//
// 只删 knowledge/skills/<域>/ 下的内容；lib/、data/、references/ 一律不碰。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = path.join(ROOT, 'knowledge', 'skills');
const PROTECTED = new Set(['sop']);

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else acc.push({ path: p, size: fs.statSync(p).size });
  }
  return acc;
}

function domainStats() {
  if (!fs.existsSync(SKILLS)) return [];
  const rows = [];
  for (const e of fs.readdirSync(SKILLS, { withFileTypes: true })) {
    if (!e.isDirectory() || PROTECTED.has(e.name)) continue;
    const files = walk(path.join(SKILLS, e.name));
    const skills = fs
      .readdirSync(path.join(SKILLS, e.name), { withFileTypes: true })
      .filter((x) => x.isFile() && x.name.endsWith('.md')).length;
    rows.push({ domain: e.name, skills, files: files.length, bytes: files.reduce((a, b) => a + b.size, 0) });
  }
  return rows.sort((a, b) => b.bytes - a.bytes);
}

const argv = process.argv.slice(2);
const flag = (name) => {
  const hit = argv.find((a) => a === name || a.startsWith(name + '='));
  if (!hit) return undefined;
  const eq = hit.indexOf('=');
  return eq === -1 ? true : hit.slice(eq + 1);
};

const rows = domainStats();
if (rows.length === 0) {
  console.log('knowledge/skills 不存在：这个包可能已经被裁剪过，或不是完整的 dsh-research-suite。');
  process.exit(0);
}

const mb = (n) => (n / 1048576).toFixed(2) + ' MB';

if (flag('--list') || argv.length === 0) {
  console.log('可裁剪的域（按体积降序）：');
  for (const r of rows) {
    console.log(`  ${r.domain.padEnd(12)} 技能 ${String(r.skills).padStart(3)} 个  ${String(r.files).padStart(5)} 文件  ${mb(r.bytes).padStart(9)}`);
  }
  console.log(`\n合计 ${rows.length} 个域，${mb(rows.reduce((a, b) => a + b.bytes, 0))}`);
  console.log('\n用法：node scripts/prune-corpus.mjs --drop=<域,域> --yes');
  console.log('恢复：npm install dsh-research-suite -f（重装覆盖被删目录）');
  process.exit(0);
}

if (flag('--restore')) {
  console.log('恢复方式：在 DSH profile 目录执行 `npm install dsh-research-suite -f`，或用原来的 zip 覆盖 knowledge/skills。');
  process.exit(0);
}

const dropRaw = flag('--drop');
if (typeof dropRaw !== 'string' || dropRaw.trim() === '') {
  console.error('缺少 --drop=<域,域>；先跑 --list 看有哪些域。');
  process.exit(2);
}

const wanted = dropRaw.split(',').map((s) => s.trim()).filter(Boolean);
const known = new Set(rows.map((r) => r.domain));
const unknown = wanted.filter((d) => !known.has(d));
if (unknown.length) {
  console.error('未知域：' + unknown.join(', ') + '；先跑 --list。');
  process.exit(2);
}

const target = rows.filter((r) => wanted.includes(r.domain));
const saved = target.reduce((a, b) => a + b.bytes, 0);
if (!flag('--yes')) {
  console.log('将删除：' + target.map((r) => `${r.domain}（${mb(r.bytes)}）`).join('、'));
  console.log('可省 ' + mb(saved) + '；确认后加 --yes 执行。');
  process.exit(0);
}

for (const r of target) {
  fs.rmSync(path.join(SKILLS, r.domain), { recursive: true, force: true });
  console.log('已删除 knowledge/skills/' + r.domain);
}
console.log(`\n共省 ${mb(saved)}。这些域的技能与能力卡将不可用：research_playbook 不会再给出它们，`);
console.log('research_catalog 也检索不到。恢复：npm install dsh-research-suite -f');
