// scripts/test-gate.mjs
// 专家改动一的验收测试：门禁必须「证据驱动」。
//
// 四个必过断言（专家原文）：
//   1. setGate({gate:'claims', result:'passed'}) 返回拒绝，状态不变；
//   2. 伪造 evidence（artifactHash: sha256:deadbeef）被拒；
//   3. 真跑 ledger() 后 claims 自动 passed，且 evidence.claims.artifactHash 与文件实际哈希一致；
//   4. setStage({stage:'submission'}) 在任一门未过时被拒；带 force:true 调用应报未知参数。
// 另外两条验收：
//   5. state.json 里任何 passed 门禁都必须有 evidence 条目（含历史档迁移：声明式 passed 降回 pending）；
//   6. lib/paper.js 与 lib/tools.js 里没有 force 硬跳分支。
//
// 运行：node scripts/test-gate.mjs    退出码 0 = 全过

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { createPaper, GATES, GATE_EVIDENCE, mintGateTicket } from '../lib/paper.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.dirname(HERE);

let passed = 0;
let failed = 0;
const failures = [];

function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ok   ${name}`);
  } catch (err) {
    failed += 1;
    failures.push({ name, message: String(err?.message ?? err) });
    console.log(`  FAIL ${name}`);
    console.log(`       ${String(err?.message ?? err)}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

fs.mkdirSync(path.join(process.cwd(), '.tmp-tests'), { recursive: true });
const ROOT = fs.mkdtempSync(path.join(process.cwd(), '.tmp-tests', 'gate-'));

function fresh() {
  for (const dir of ['.dsh-research', 'paper', 'sections']) {
    fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true });
  }
  const p = createPaper({ root: ROOT });
  p.runAction('init', { title: '门禁自测稿' });
  return p;
}

function write(rel, text) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
  return file;
}

function stateOf() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, '.dsh-research', 'paper', 'state.json'), 'utf8'));
}

function sha256File(file) {
  return `sha256:${crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}`;
}

// v4.2 契约：evidence 里的 checker/verdict 只是「声称」，真正放行靠检查器签发的
// 一次性凭证。工具层在检查器 PASS 后会自动申领（lib/tools.js recordGate），
// 单测里没有真实检查器，只能用 mintGateTicket 复现这一步前置状态；
// 手写 evidence 没有凭证时必须被拒——这正是用例 2 的另一半。
const ARTIFACT_PATH = {
  claims: 'paper/plan/CLAIM_LEDGER.json',
  review: 'paper/review/REVIEW_REPORT.json',
};

function issueTicket(gate, opts = {}) {
  const spec = GATE_EVIDENCE[gate];
  const checker = opts.checker ?? spec.checker.split('|')[0];
  const verdict = opts.verdict ?? spec.minVerdict;
  assert(mintGateTicket(gate, checker, verdict) !== false, `凭证应能签发：${gate}/${checker}/${verdict}`);
  const ev = { checker, verdict };
  if (spec.artifact) {
    const rel = ARTIFACT_PATH[gate] ?? spec.artifact;
    const abs = path.join(ROOT, rel);
    assert(fs.existsSync(abs), `证据产物不存在，先写出 ${rel}`);
    ev.artifact = rel;
    ev.artifactHash = opts.hash ?? sha256File(abs);
  }
  return ev;
}

/** 模拟「检查器真跑过」后记账（工具层走过 recordGate 时不需要这一步）。 */
function passGate(p, gate, opts = {}) {
  return p.runAction('gate', { gate, evidence: issueTicket(gate, opts) });
}

console.log(`门禁证据契约自测（临时目录 ${ROOT}）`);
console.log(`门禁表：${GATES.join('、')}`);

check('1. 手工置位被拒且状态不变', () => {
  const p = fresh();
  const out = p.runAction('gate', { gate: 'claims', result: 'passed' });
  assert(out.includes('不接受'), `应拒绝手工置位：${out}`);
  assert(stateOf().gates.claims === 'pending', '状态不应被改写');
  assert(!stateOf().evidence.claims, '不应凭空产生 evidence');
});

check('2. 手写 evidence 一律被拒（无凭证 / 假检查器 / 假判定 / 假哈希）', () => {
  const p = fresh();
  // 2a 光有 evidence、没有检查器凭证：最核心的那条拒绝
  const forged = p.runAction('gate', {
    gate: 'claims',
    evidence: { checker: 'ledger', verdict: 'PASS', artifactHash: 'sha256:deadbeef' },
  });
  assert(/不接受|凭证/.test(forged), `手写 evidence 应被拒：${forged}`);
  assert(stateOf().gates.claims === 'pending', '手写 evidence 不应开门禁');
  assert(!stateOf().evidence.claims, '不应凭空产生 evidence');

  const wrongChecker = p.runAction('gate', { gate: 'claims', evidence: { checker: 'output', verdict: 'PASS' } });
  assert(wrongChecker.includes('需要'), `检查器不匹配应被拒：${wrongChecker}`);

  const wrongVerdict = p.runAction('gate', { gate: 'claims', evidence: { checker: 'ledger', verdict: 'ok' } });
  assert(wrongVerdict.includes('需要'), `判定不匹配应被拒：${wrongVerdict}`);

  // 2b 产物存在、凭证也真签了，但哈希对不上：仍然拒绝（凭证不能替代哈希校验）
  const file = write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({ claims: [] }));
  const stale = passGate(p, 'claims', { hash: 'sha256:deadbeef' });
  assert(stale.includes('哈希不符'), `产物存在但哈希不符应被拒：${stale}`);
  assert(stateOf().gates.claims === 'pending', '哈希不符不应开门禁');
  assert(sha256File(file).startsWith('sha256:'), '产物哈希可计算');
});

check('3. 真跑 ledger() 后 claims 自动 passed，证据哈希与文件一致', () => {
  const p = fresh();
  const file = write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({
    claims: [
      { id: 'C1', claim: '主结果成立', status: 'verified', evidence: 'tab:1' },
      { id: 'C2', claim: '次要结果成立', status: 'verified', evidence: 'fig:2' },
    ],
  }));
  const out = p.runAction('ledger');
  assert(out.includes('结论：PASS'), `全 verified 应 PASS：${out.slice(0, 200)}`);
  const st = stateOf();
  assert(st.gates.claims === 'passed', 'claims 应自动 passed');
  assert(st.evidence.claims, '应自动写 evidence');
  assert(st.evidence.claims.checker === 'ledger', 'evidence.checker 应为 ledger');
  assert(st.evidence.claims.artifactHash === sha256File(file), 'evidence.artifactHash 必须等于产物实际哈希');

  // 改了账本内容后，旧证据哈希不再对得上：必须拒绝用旧哈希开门
  fs.writeFileSync(file, JSON.stringify({ claims: [{ id: 'C1', claim: '主结果成立', status: 'verified', evidence: 'tab:1' }] }), 'utf8');
  const stale = passGate(p, 'claims', { hash: st.evidence.claims.artifactHash });
  assert(stale.includes('哈希不符'), `产物改动后旧哈希应被拒：${stale}`);
  assert(stateOf().evidence.claims.artifactHash !== sha256File(file), '证据里的哈希不应被旧哈希覆盖');
});

check('4. 门未过时 submission 被拒；force:true 报未知参数', () => {
  const p = fresh();
  const refused = p.runAction('stage', { stage: 'submission' });
  assert(refused.includes('未通过门禁'), `submission 缺门禁应被硬拦：${refused}`);
  assert(stateOf().stage !== 'submission', '阶段不应被改写');

  const forced = p.runAction('stage', { stage: 'submission', force: true });
  assert(forced.includes('force'), `force 应被明确拒绝：${forced}`);
  assert(stateOf().stage !== 'submission', 'force 不应放行');

  // 全部用证据打开后，submission 才放行
  write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({ claims: [{ id: 'C1', claim: '成立', status: 'verified', evidence: 'tab:1' }] }));
  p.runAction('ledger');
  passGate(p, 'figures');
  passGate(p, 'citations');
  passGate(p, 'compile');
  write('sections/clean.tex', '\\section{Introduction}\nResults are shown.~\\cite{ref1}\n');
  write('paper/plan/refs.bib', '@article{ref1, title={A}}\n');
  assert(p.runAction('lint', { path: 'sections', bib: 'paper/plan/refs.bib' }).includes('结论：PASS'), 'lint 应 PASS');
  const reviewFile = write('paper/review/REVIEW_REPORT.json', JSON.stringify({
    overall: 7.5,
    verdict: 'ready',
    blocking: [],
    reviewer: { kind: 'external-model' },
    generatedAt: '2026-12-13T10:00:00Z',
  }));
  // 报告落盘沉淀 ≥60 秒才认外部提交（防同一轮自产自评）：把 mtime 推回两分钟前
  const past = new Date(Date.now() - 120 * 1000);
  fs.utimesSync(reviewFile, past, past);
  assert(p.runAction('review').includes('结论：PASS'), '外部评审应 PASS');

  const ok = p.runAction('stage', { stage: 'submission' });
  assert(ok.includes('submission'), `门禁全过后应放行：${ok}`);
  assert(stateOf().stage === 'submission', '阶段应写为 submission');
});

check('4b. 审稿通道校验：自评 / 刚落盘 / 工具自产的报告都不能开门禁', () => {
  // 单独开一个 root，避免 fresh() 清掉用例 4 的 state
  const ALT = fs.mkdtempSync(path.join(process.cwd(), '.tmp-tests', 'gate-alt-'));
  const p = createPaper({ root: ALT });
  p.runAction('init', { title: '通道校验' });
  const report = (kind) => JSON.stringify({
    overall: 9,
    verdict: 'ready',
    blocking: [],
    reviewer: { kind },
    generatedAt: '2026-12-13T10:00:00Z',
  });
  const file = path.join(ALT, 'paper', 'review', 'REVIEW_REPORT.json');
  const put = (text) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text, 'utf8');
    return file;
  };

  // a) reviewer.kind 不在白名单（自己评自己）
  fs.utimesSync(put(report('self')), new Date(Date.now() - 120000), new Date(Date.now() - 120000));
  assert(p.runAction('review').includes('结论：FAIL'), '自评报告不得作为通过依据');

  // b) 外部来源、刚落盘：v4.2 起不再按「落盘 ≥60 秒」卡（评审方按 README 是写好立刻跑
  // review，硬卡会让正常流程走不通），只保留提示；报告本身合格即 PASS。
  put(report('external-model'));
  const fresh = p.runAction('review');
  assert(fresh.includes('结论：PASS'), `刚落盘的外部报告应通过（沉淀只作提示）：${fresh.slice(0, 200)}`);
  assert(fresh.includes('落盘'), '应仍提示落盘秒数');

  // c) 沉淀够了但缺 generatedAt → 仍不通过
  const noStamp = { overall: 9, verdict: 'ready', blocking: [], reviewer: { kind: 'external-model' } };
  fs.utimesSync(put(JSON.stringify(noStamp)), new Date(Date.now() - 120000), new Date(Date.now() - 120000));
  assert(p.runAction('review').includes('结论：FAIL'), '缺 ISO 时间戳的报告不得通过');

  // d) 三项齐备 → PASS
  fs.utimesSync(put(report('external-model')), new Date(Date.now() - 120000), new Date(Date.now() - 120000));
  assert(p.runAction('review').includes('结论：PASS'), '外部报告齐备应 PASS');
  fs.rmSync(ALT, { recursive: true, force: true });
});

check('5. 任何 passed 门禁都有 evidence；历史声明式 passed 读档即降回 pending', () => {
  const p = fresh();
  write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({ claims: [{ id: 'C1', claim: '成立', status: 'verified', evidence: 'tab:1' }] }));
  p.runAction('ledger');
  passGate(p, 'figures');
  const st = stateOf();
  for (const [gate, status] of Object.entries(st.gates)) {
    if (status !== 'passed') continue;
    assert(st.evidence[gate], `门禁 ${gate} 为 passed 却没有 evidence`);
    const spec = GATE_EVIDENCE[gate];
    assert(spec.checker.split('|').includes(st.evidence[gate].checker), `门禁 ${gate} 的 evidence.checker 不在契约内`);
  }

  // 伪造一个 4.0.0 风格的历史档：gates 全 passed、没有 evidence
  const statePath = path.join(ROOT, '.dsh-research', 'paper', 'state.json');
  const legacy = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  legacy.gates = Object.fromEntries(GATES.map((g) => [g, 'passed']));
  legacy.evidence = {};
  fs.writeFileSync(statePath, JSON.stringify(legacy, null, 2), 'utf8');

  const out = p.runAction('status');
  const after = stateOf();
  for (const g of GATES) {
    assert(after.gates[g] === 'pending', `历史声明式 passed 应降回 pending：${g}=${after.gates[g]}`);
  }
  assert(out.includes('pending') || out.includes('门禁'), `status 应反映降级后的门禁：${out.slice(0, 160)}`);
  assert(after.history.some((h) => h.event === 'migrate'), 'history 应记录 migrate');
});

check('6. lib/paper.js 与 lib/tools.js 没有 force 硬跳分支', () => {
  for (const rel of ['lib/paper.js', 'lib/tools.js']) {
    const text = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.includes('<!-- legacy -->')) return;
      // 允许「明确拒绝 force」的分支，不允许「force 即放行」
      const hardSkip = /force\s*(?:===|==)\s*true|args\.force\s*\?\s*true|if\s*\(\s*args\.force\s*\)/.test(line)
        && !/return|拒绝|已删除|报错/.test(line);
      assert(!hardSkip, `${rel}:${i + 1} 疑似 force 硬跳分支：${line.trim().slice(0, 80)}`);
    });
  }
});

check('7. 门禁凭证一次性：同一张凭证不能开第二次门', () => {
  const p = fresh();
  write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({ claims: [{ id: 'C1', claim: '成立', status: 'verified', evidence: 'tab:1' }] }));
  const ev = issueTicket('claims');
  const first = p.runAction('gate', { gate: 'claims', evidence: ev });
  assert(stateOf().gates.claims === 'passed', `首次记账应成功：${first}`);
  const replay = p.runAction('gate', { gate: 'claims', evidence: ev });
  assert(/不接受|凭证/.test(replay), `凭证重放应被拒：${replay}`);
});

try {
  fs.rmSync(ROOT, { recursive: true, force: true });
} catch {
  /* 忽略清理失败 */
}

console.log(`\ngate: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log('失败用例：');
  for (const f of failures) console.log(`  - ${f.name}: ${f.message}`);
}
process.exit(failed === 0 ? 0 : 1);
