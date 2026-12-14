#!/usr/bin/env node
/**
 * CI 路由门禁：跑 held-out 评测，用两档阈值把关。
 *
 * REGRESSION（只拦退步，不通过即 exit 1）——取自 v4.0.0 的实测基线，
 *   任何一项低于基线都算退步。用基线而不是「刚好能过」的数，避免把门槛调成自证。
 * ASPIRATIONAL（只打印，不判红）——专家给的期望线。
 *   没到线不算错，但必须看得见：路由质量是长期欠账，不该用红叉掩盖，也不该用 || true 藏起来。
 *
 * 口径说明（v5）：这里只做「不许退步」的机器把关，不宣称准确率。
 * 评测集只有 150 条、意图模式在 dev 上设计并在看过 test 失败明细后拓宽过一轮，
 * 数字是快照不是承诺，解释见 docs/EVAL.md。
 */
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const raw = execFileSync(process.execPath, [join(root, 'scripts', 'eval-match.mjs'), '--set', 'test', '--json'], {
  cwd: root,
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
});

let report;
try {
  report = JSON.parse(raw);
} catch {
  console.error('无法解析 eval-match --json 输出：');
  console.error(raw.slice(0, 2000));
  process.exit(1);
}

const m = report.metrics ?? report;

const REGRESSION = [
  { key: 'accuracy', min: 0.943, label: '接管判定正确率' },
  { key: 'falseTakeover', max: 0.01, label: '误接管率' },
  { key: 'recall', min: 0.887, label: '科研召回' },
  { key: 'top1', min: 0.652, label: 'top1 命中' },
  { key: 'top3', min: 0.784, label: 'top3 命中' },
];

const ASPIRATIONAL = [
  { key: 'recall', min: 0.9, label: '科研召回' },
  { key: 'top1', min: 0.8, label: 'top1 命中' },
  { key: 'top3', min: 0.95, label: 'top3 命中' },
];

const fmt = (v) => (Number.isFinite(v) ? v.toFixed(4) : String(v));

const failures = [];
const missing = [];
for (const g of REGRESSION) {
  const v = Number(m[g.key]);
  if (!Number.isFinite(v)) { missing.push(`${g.label}（${g.key}）`); continue; }
  if (g.min != null && v < g.min) failures.push(`${g.label} ${fmt(v)} < 基线 ${g.min}`);
  if (g.max != null && v > g.max) failures.push(`${g.label} ${fmt(v)} > 基线 ${g.max}`);
}

const aspirationalGaps = [];
for (const g of ASPIRATIONAL) {
  const v = Number(m[g.key]);
  if (!Number.isFinite(v)) continue;
  if (v < g.min) aspirationalGaps.push(`${g.label} ${fmt(v)} < 期望 ${g.min}（差 ${(g.min - v).toFixed(4)}）`);
}

console.log('route gate 快照（test 集 150 条；快照非承诺，局限见 docs/EVAL.md）');
for (const g of REGRESSION) {
  const v = Number(m[g.key]);
  const bound = g.min != null ? `≥ ${g.min}` : `≤ ${g.max}`;
  const mark = !Number.isFinite(v) ? '?' : (g.min != null ? (v >= g.min) : (v <= g.max)) ? '✓' : '✗';
  console.log(`  ${mark} ${g.label}（${g.key}）= ${fmt(v)}｜退步线 ${bound}`);
}

if (aspirationalGaps.length) {
  console.log('\n未达期望线（只提示，不判红）：');
  for (const gap of aspirationalGaps) console.log('  - ' + gap);
} else {
  console.log('\n期望线全部达到。');
}

if (missing.length) {
  console.error('\n指标缺失：' + missing.join('、'));
  process.exit(1);
}
if (failures.length) {
  console.error('\n路由评测退步：');
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}
console.log('\nroute gate: pass（未低于 v4.0.0 基线）');
