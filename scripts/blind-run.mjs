#!/usr/bin/env node
/**
 * blind-run.mjs · 能力卡的盲执行清单与机械检查（v5 改动八）
 *
 * 「盲执行」的意思：不靠模型临场判断，把一张能力卡的机械层（runbook）直接跑起来。
 * 判断层（怎么读图、怎么定主张）永远需要人/模型，但检查层（文件能不能打开、DOI 存不存在、
 * docx 体例对不对）必须能被脚本无歧义地执行——否则「跑过检查」只是模型的一句自述。
 *
 * 用法：
 *   node scripts/blind-run.mjs <cardId>                 打印该卡的执行清单
 *   node scripts/blind-run.mjs <cardId> --check --files a.docx b.png
 *   node scripts/blind-run.mjs <cardId> --check --text "正文…" --dois 10.1/abc
 *   node scripts/blind-run.mjs --all                    校验全部卡的 runbook 可执行性
 *   加 --json 输出机器可读结果
 *
 * 退出码：0 = 清单可执行 / 检查通过；1 = 清单不可执行或检查报必改。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAP_DIR = path.join(ROOT, 'data', 'capabilities');

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const argAll = (f) => {
  const out = [];
  for (let i = 0; i < argv.length; i++) if (argv[i] === f && argv[i + 1]) out.push(argv[i + 1]);
  return out;
};
const JSON_OUT = has('--json');

const cards = new Map();
for (const f of fs.readdirSync(CAP_DIR).filter((x) => x.endsWith('.json')).sort()) {
  const doc = JSON.parse(fs.readFileSync(path.join(CAP_DIR, f), 'utf8'));
  for (const cap of doc.capabilities || []) cards.set(cap.id, { domain: doc.domain, skill: doc.skill, cap });
}

const TOOL_NAMES = (() => {
  try {
    const src = fs.readFileSync(path.join(ROOT, 'lib', 'tools.js'), 'utf8');
    return new Set([...src.matchAll(/name:\s*'(research_[a-z0-9_]+)'/g)].map((m) => m[1]));
  } catch {
    return new Set();
  }
})();

function checkRunbook(rb) {
  const problems = [];
  if (rb === null) return { executable: false, reason: 'runbook=null（纯判断卡，没有机械步骤）', problems };
  if (typeof rb !== 'object' || Array.isArray(rb)) return { executable: false, reason: 'runbook 不是对象', problems: ['runbook 必须是对象或 null'] };
  for (const k of ['code', 'check']) {
    if (rb[k] == null) continue;
    if (!TOOL_NAMES.has(rb[k])) problems.push(`runbook.${k} 指向未注册的工具：${rb[k]}`);
  }
  if (rb.template != null && !fs.existsSync(path.resolve(ROOT, rb.template))) {
    problems.push(`runbook.template 指向的文件不存在：${rb.template}`);
  }
  const filled = ['code', 'template', 'check'].filter((k) => typeof rb[k] === 'string' && rb[k].trim() !== '');
  if (filled.length === 0) problems.push('code/template/check 全为空');
  return { executable: problems.length === 0, reason: problems.length ? 'runbook 不可执行' : 'runbook 可执行', problems };
}

function printCard(id) {
  const hit = cards.get(id);
  if (!hit) {
    console.error(`找不到能力卡：${id}`);
    process.exit(1);
  }
  const { cap, domain, skill } = hit;
  const rb = checkRunbook(cap.runbook ?? null);
  const lines = [];
  lines.push(`# ${cap.id} · ${cap.label}`);
  lines.push(`域 ${domain}｜技能 ${skill}`);
  lines.push('');
  lines.push(`摘要：${cap.summary}`);
  lines.push('');
  lines.push('## 成员（谁擅长什么、哪里不能指望它）');
  for (const m of cap.members || []) {
    lines.push(`- [${m.verdict}] ${m.skill}`);
    if (m.best_at?.length) lines.push(`    擅长：${m.best_at.join('；')}`);
    if (m.limits?.length) lines.push(`    短板：${m.limits.join('；')}`);
    if (m.take?.length) lines.push(`    取用：${m.take.join('；')}`);
  }
  lines.push('');
  lines.push('## 步骤（判断层，需要人/模型执行）');
  for (const [i, s] of (cap.protocol || []).entries()) {
    lines.push(`${i + 1}. ${s.step}（来源：${s.from}）`);
    lines.push(`   做什么：${s.do}`);
    lines.push(`   怎么做：${s.detail}`);
  }
  if (cap.gates?.length) {
    lines.push('');
    lines.push('## 硬门槛');
    for (const g of cap.gates) lines.push(`- ${g}`);
  }
  if (cap.outputs?.length) {
    lines.push('');
    lines.push('## 交付物');
    for (const o of cap.outputs) lines.push(`- ${o}`);
  }
  lines.push('');
  lines.push('## 机械层（盲执行）');
  if (cap.runbook === null || cap.runbook === undefined) {
    lines.push('runbook = null：这张卡没有可机械执行的步骤，全部靠判断。');
  } else {
    lines.push(`code（产出）：${cap.runbook.code ?? '—'}`);
    lines.push(`template（模板）：${cap.runbook.template ?? '—'}`);
    lines.push(`check（检查）：${cap.runbook.check ?? '—'}`);
    lines.push(`可执行性：${rb.reason}`);
    for (const p of rb.problems) lines.push('  ✗ ' + p);
    if (cap.runbook.check) {
      lines.push('');
      lines.push(`执行检查：node scripts/blind-run.mjs ${cap.id} --check --files <产物...>`);
    }
  }
  console.log(lines.join('\n'));
  return rb;
}

async function runCheck(id) {
  const hit = cards.get(id);
  if (!hit) { console.error(`找不到能力卡：${id}`); process.exit(1); }
  const rb = hit.cap.runbook;
  if (!rb || !rb.check) {
    console.error(`能力卡 ${id} 没有 runbook.check，无可盲执行的检查`);
    process.exit(1);
  }
  const { createCore } = await import(pathToFileURL(path.join(ROOT, 'lib', 'core.js')).href);
  const { createTools } = await import(pathToFileURL(path.join(ROOT, 'lib', 'tools.js')).href);
  const tools = createTools(createCore(ROOT));
  const tool = tools.find((t) => t.name === rb.check);
  if (!tool) { console.error(`未注册的工具：${rb.check}`); process.exit(1); }

  const files = argAll('--files');
  const texts = argAll('--text');
  const dois = argAll('--dois');
  let args;
  switch (rb.check) {
    case 'research_output_check':
    case 'research_data_check':
      if (!files.length) { console.error(`${rb.check} 需要 --files`); process.exit(1); }
      args = { files };
      break;
    case 'research_doi_check':
      if (!dois.length) { console.error('research_doi_check 需要 --dois'); process.exit(1); }
      args = { dois };
      break;
    case 'research_gate':
    case 'research_ref_audit':
      if (!texts.length) { console.error(`${rb.check} 需要 --text`); process.exit(1); }
      args = { text: texts.join('\n') };
      break;
    case 'research_docx':
      if (!files.length) { console.error('research_docx 需要 --files（.docx 路径）'); process.exit(1); }
      args = { action: 'audit', file: files[0] };
      break;
    default:
      console.error(`runbook.check=${rb.check} 暂不支持盲执行（需要模型给参数）`);
      process.exit(1);
  }

  const value = await tool.execute(args);
  const text = value && typeof value.text === 'string' ? value.text : JSON.stringify(value);
  console.log(text);
  return value && value.ok !== false;
}

if (has('--all')) {
  const rows = [];
  let bad = 0;
  for (const [id, { cap }] of cards) {
    const rb = checkRunbook(cap.runbook ?? null);
    const executable = rb.executable;
    if (!executable && cap.runbook !== null) bad++;
    rows.push({ id, runbook: cap.runbook === null ? null : 'object', executable, problems: rb.problems });
  }
  if (JSON_OUT) {
    console.log(JSON.stringify({ total: rows.length, bad, rows }, null, 2));
  } else {
    const nullCount = rows.filter((r) => r.runbook === null).length;
    console.log(`blind-run --all：${rows.length} 张卡，runbook=null ${nullCount} 张（WARN：纯判断卡，没有机械层），不可执行 ${bad} 张`);
  const nullIds = rows.filter((r) => r.runbook === null).map((r) => r.id);
  if (nullIds.length) {
    console.log(`  WARN  runbook=null 的卡（${nullIds.length}）：${nullIds.join('、')}`);
    console.log('        这些卡没有可机械执行的步骤，质量全靠判断层；别把它们算进「可盲执行」的覆盖里。');
  }
    for (const r of rows.filter((x) => !x.executable && x.runbook !== null)) {
      console.log(`  ✗ ${r.id}：${r.problems.join('；')}`);
    }
  }
  process.exit(bad === 0 ? 0 : 1);
}

const cardId = argv.find((a) => !a.startsWith('--') && cards.has(a)) ?? argv[0];
if (!cardId || cardId.startsWith('--')) {
  console.error('用法：node scripts/blind-run.mjs <cardId> [--check --files …] ｜ --all');
  process.exit(1);
}

if (has('--check')) {
  const ok = await runCheck(cardId);
  process.exit(ok ? 0 : 1);
} else {
  const rb = printCard(cardId);
  process.exit(rb.executable || cards.get(cardId).cap.runbook === null ? 0 : 1);
}
