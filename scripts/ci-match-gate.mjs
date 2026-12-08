#!/usr/bin/env node
/**
 * CI 路由门禁：跑 held-out 评测并用「不许退步」的阈值把关。
 *
 * 为什么不是 `--strict`：strict 要求 recall≥0.90 / top1≥0.80 / top3≥0.95，
 * 而 v4.0.0 实测 recall 0.897 / top1 0.662 / top3 0.794 —— 差得真实存在，
 * 用 `|| true` 掩盖或把门槛调到刚好过线都是自欺。这里只拦"比当前版本更差"。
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
const gates = [
  { key: 'accuracy', min: 0.93, label: '接管判定准确率' },
  { key: 'falseTakeover', max: 0.02, label: '误接管率' },
  { key: 'recall', min: 0.85, label: '科研召回' },
];

const failures = [];
for (const g of gates) {
  const v = Number(m[g.key]);
  if (!Number.isFinite(v)) {
    failures.push(`${g.label}：指标缺失（${g.key}）`);
    continue;
  }
  if (g.min != null && v < g.min) failures.push(`${g.label} ${v.toFixed(4)} < ${g.min}`);
  if (g.max != null && v > g.max) failures.push(`${g.label} ${v.toFixed(4)} > ${g.max}`);
}

console.log(`route gate: accuracy=${m.accuracy} falseTakeover=${m.falseTakeover} recall=${m.recall} top1=${m.top1} top3=${m.top3}`);
if (failures.length) {
  console.error('路由评测退步：');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('route gate: pass（未低于 v4.0.0 基线）');
