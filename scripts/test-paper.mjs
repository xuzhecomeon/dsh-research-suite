// scripts/test-paper.mjs
// v3.4.0 论文工坊（lib/paper.js）的离线自测：全部用临时目录，不联网、不编译 LaTeX、
// 不碰包内任何真实稿件。
//
// 为什么这些用例值得单独写：
//   - 状态机一旦把阶段写错或把门禁状态搞混，用户会在「以为已经到投稿」的地方丢一整天；
//   - 账本判读与审稿判分是机械底线，错判一次就会把无证据的主张放进正文；
//   - lint 的越界检查必须拦死，否则一次手滑就能把工作区外的文件读进来。
//
// 运行：node scripts/test-paper.mjs
// 通过标准：末尾打印 paper: N passed, 0 failed，且 exit 0。

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

// v4.2（A-1）：门禁只认「检查器本进程真跑过」签发的一次性凭证。检查器在工具层是
// research_output_check / research_ref_audit / research_docx 这些真动作，测试里没有那些
// 上游，用 mintGateTicket() 直接模拟「检查器刚 PASS 过」这一步，然后验证门禁能开、
// 而没签过凭证的手写证据一律进不去。
import { createPaper, mintGateTicket, STAGES, GATES } from '../lib/paper.js';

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
const ROOT = fs.mkdtempSync(path.join(process.cwd(), '.tmp-tests', 'paper-'));
const cleanup = () => {
  try {
    fs.rmSync(ROOT, { recursive: true, force: true });
  } catch {
    /* 忽略清理失败 */
  }
};

function fresh() {
  // 每个用例从干净目录起步：状态文件与稿件产物都清掉，避免上一个用例的账本/坏稿漏进来
  for (const dir of ['.dsh-research', 'paper', 'sections']) {
    fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true });
  }
  return createPaper({ root: ROOT });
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

function main() {
  console.log(`paper 工坊自测（临时目录 ${ROOT}）`);

  // ---------------- 状态机 ----------------
  check("状态机：init、status 与重复 init", () => {
    const p = fresh();
    const out = p.runAction('status');
    assert(out.includes('尚未初始化'), '未初始化时应提示 init');

    const init = p.runAction('init', { title: '测试稿', venue: 'NeurIPS' });
    assert(init.includes('已初始化'), 'init 应成功');
    const st = stateOf();
    assert(st.stage === 'intake', `初始阶段应为 intake，实际 ${st.stage}`);
    assert(st.title === '测试稿' && st.venue === 'NeurIPS', 'init 应写入标题与 venue');
    for (const g of GATES) assert(st.gates[g] === 'pending', `门禁 ${g} 初始应为 pending`);
    for (const s of STAGES) assert(typeof s === 'string' && s, '阶段表不应为空');

    const again = p.runAction('init', { title: '覆盖试试' });
    assert(again.includes('已存在'), '重复 init 应拒绝覆盖');
    assert(stateOf().title === '测试稿', '重复 init 不应改标题');
  });

  // ---------------- 阶段推进与门禁（v5：证据驱动） ----------------
  check("阶段推进、门禁证据化与回退", () => {
    const p = fresh();
    p.runAction('init', {});
    const bad = p.runAction('stage', { stage: 'nope' });
    assert(bad.includes('阶段无效'), '非法阶段应被拒绝');

    const plan = p.runAction('stage', { stage: 'plan' });
    assert(plan.includes('阶段已设为：plan'), '应能进入 plan');
    assert(stateOf().stage === 'plan', '状态文件应记录 plan');

    // v5（改动一第四步）：draft 及以上全部硬拦，不再有 force 旁路
    const draft = p.runAction('stage', { stage: 'draft' });
    assert(draft.includes('未通过门禁'), `缺 claims/figures 时应硬拦：${draft}`);
    assert(draft.includes('claims'), '拒绝理由应点名 claims');
    assert(stateOf().stage === 'plan', '被拒时阶段不应改变');

    const forced = p.runAction('stage', { stage: 'draft', force: true });
    assert(forced.includes('force'), `force 应被明确拒绝：${forced}`);
    assert(stateOf().stage === 'plan', 'force 不应改变阶段');

    // v5（改动一第二步）：手工置位一律拒绝
    const manual = p.runAction('gate', { gate: 'claims', result: 'passed' });
    assert(manual.includes('不接受'), `手工置位应被拒：${manual}`);
    assert(stateOf().gates.claims === 'pending', '状态不应被手工置位改写');

    const badGate = p.runAction('gate', { gate: 'nope', result: 'passed' });
    assert(badGate.includes('门禁名无效'), '非法门禁应被拒绝');

    const reset = p.runAction('gate', { gate: 'figures', result: 'pending' });
    assert(reset.includes('pending'), `result=pending 应可用于重置：${reset}`);

    // 伪造证据：没跑过检查器就手写 evidence，现在连凭证这关都过不去（比 4.1.0 的
    // 「产物不存在/哈希不符」更早被拦：4.1.0 只要 checker+verdict 写对就能开门）
    const forged = p.runAction('gate', {
      gate: 'claims',
      evidence: { checker: 'ledger', verdict: 'PASS', artifactHash: 'sha256:deadbeef' },
    });
    assert(/不接受手写证据|凭证/.test(forged), `伪造证据应被拒：${forged}`);
    assert(stateOf().gates.claims === 'pending', '伪造证据不应开门禁');

    const wrongChecker = p.runAction('gate', {
      gate: 'figures',
      evidence: { checker: 'ledger', verdict: 'ok' },
    });
    assert(wrongChecker.includes('需要'), `检查器不匹配应被拒：${wrongChecker}`);

    // 合法证据：检查器真跑过（这里用 mint 模拟 output 检查器 PASS）+ figures 必须交真图（A-4）
    const png = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63fcffff3f030005fe02fea6b0e2c70000000049454e44ae426082',
      'hex',
    );
    write('paper/figures/fig1.png', png);
    mintGateTicket('figures', 'output', 'ok');
    const figOk = p.runAction('gate', {
      gate: 'figures',
      evidence: { checker: 'output', verdict: 'ok', artifact: 'paper/figures/fig1.png' },
    });
    assert(figOk.includes('证据'), `figures 应可由 output 证据打开：${figOk}`);
    const st1 = stateOf();
    assert(st1.gates.figures === 'passed', 'figures 门禁应记为 passed');
    assert(st1.evidence.figures.checker === 'output', 'evidence 应记录 checker');
    // A-4 起 figures 必须交一张真图，所以证据里带的是这张图的哈希，不再是 null
    const figHash = `sha256:${crypto.createHash('sha256').update(png).digest('hex')}`;
    assert(st1.evidence.figures.artifactHash === figHash, 'figures 证据哈希必须等于图件实际哈希');

    // claims 由真实检查器打开：账本全 verified → ledger() 自动记账
    write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({
      claims: [{ id: 'C1', claim: '方法在三个基准上超过基线', status: 'verified', evidence: 'tab:main' }],
    }));
    const ledgerOut = p.runAction('ledger');
    assert(ledgerOut.includes('结论：PASS'), `全 verified 应 PASS：${ledgerOut.slice(0, 160)}`);
    const st2 = stateOf();
    assert(st2.gates.claims === 'passed', 'ledger PASS 应自动把 claims 置为 passed');
    const ledgerFile = path.join(ROOT, 'paper', 'plan', 'CLAIM_LEDGER.json');
    const realHash = `sha256:${crypto.createHash('sha256').update(fs.readFileSync(ledgerFile)).digest('hex')}`;
    assert(st2.evidence.claims.artifactHash === realHash, 'evidence.claims.artifactHash 必须等于产物实际哈希');

    const okDraft = p.runAction('stage', { stage: 'draft' });
    assert(okDraft.includes('阶段已设为：draft'), `两门禁齐后可进 draft：${okDraft}`);
    assert(stateOf().gates.claims === 'passed', '门禁状态不应被阶段推进清掉');

    const back = p.runAction('stage', { stage: 'intake' });
    assert(back.includes('回退'), '回退阶段应提示');
    assert(stateOf().history.length >= 3, 'history 应记录阶段变更');
  });

  // ---------------- 主张账本 ----------------
  check("主张账本：四档判定与阻断项", () => {
    const p = fresh();
    p.runAction('init', {});
    assert(p.runAction('ledger').includes('没找到'), '无账本时应给出友好提示');

    write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({
      claims: [
        { id: 'C1', claim: '方法在三个基准上超过基线', status: 'verified', evidence: 'tab:main' },
        { id: 'C2', claim: '训练成本降低 40%', status: 'no-evidence' },
        { id: 'C3', claim: '所有数据集都有效', status: 'contradicted', evidence: 'app:dataset' },
        { id: 'C4', claim: '在长文本上略好', status: 'partial' },
      ],
    }));
    const out = p.runAction('ledger');
    assert(out.includes('verified 1'), `应统计 verified，实际输出：${out.slice(0, 120)}`);
    assert(out.includes('no-evidence 1') && out.includes('contradicted 1'), '应统计两类阻断状态');
    assert(out.includes('结论：FAIL'), '有阻断项应判 FAIL');
    assert(out.includes('C2') && out.includes('C3'), '应点名阻断条目');
    assert(stateOf().artifacts.claims, '应把账本路径写进 artifacts');

    write('paper/plan/CLAIM_LEDGER.json', JSON.stringify([
      { claim: '主张一', verdict: 'yes', evidence: 'tab:1' },
      { claim: '主张二', verdict: 'partial' },
    ]));
    const warn = p.runAction('ledger');
    assert(warn.includes('结论：WARN'), '只有 partial 时应判 WARN');
    assert(warn.includes('需要弱化表述'), 'partial 应给出降调清单');

    write('paper/plan/CLAIM_LEDGER.json', '{ not json');
    assert(p.runAction('ledger').includes('不是合法 JSON'), '坏账本应给出解析错误');
  });

  // ---------------- 机械核验 ----------------
  check("机械核验：占位符、引用键、空章节、环境配对、越界", () => {
    const p = fresh();
    p.runAction('init', {});
    write('sections/clean.tex', '\\section{Introduction}\nWe study the problem and report results.~\cite{vaswani2017}\n');
    write('paper/plan/refs.bib', '@inproceedings{vaswani2017, title={Attention}}\n');
    const clean = p.runAction('lint', { path: 'sections', bib: 'paper/plan/refs.bib' });
    assert(clean.includes('结论：PASS'), `干净稿应 PASS，实际：${clean.slice(0, 160)}`);

    write('sections/bad.tex', [
      '\\section{Introduction}',
      'We propose a TODO approach with SOTA results~\\cite{missing2024}.',
      '\\section{Empty}',
      '\\section{Method}',
      '\\begin{figure}',
    ].join('\n'));
    const badOut = p.runAction('lint', { path: 'sections/bad.tex', bib: 'paper/plan/refs.bib' });
    assert(badOut.includes('TODO_MARKER'), '应命中占位符');
    assert(badOut.includes('CITE_UNKNOWN'), '应命中未解析引用键');
    assert(badOut.includes('EMPTY_SECTION'), '应命中空章节');
    assert(badOut.includes('ENV_MISMATCH'), '应命中环境不配对');
    assert(badOut.includes('PRIORITY_WORD'), '应提示绝对化措辞');
    assert(badOut.includes('结论：FAIL'), '有错误应判 FAIL');

    const escape = p.runAction('lint', { path: '../../package.json' });
    assert(escape.includes('越界'), '越界路径必须拒绝');
  });

  // ---------------- 审稿判分 ----------------
  check("审稿判分：阈值、阻断项、外部来源与时间戳", () => {
    const p = fresh();
    p.runAction('init', {});
    assert(p.runAction('review').includes('没找到'), '无审稿报告时应提示');

    // Markdown 不认，必须是 JSON
    write('paper/review/REVIEW_REPORT.json', '# 审稿意见\n总分 7\n');
    assert(p.runAction('review').includes('不是合法 JSON'), 'Markdown 报告应被拒绝');

    write('paper/review/REVIEW_REPORT.json', JSON.stringify({
      round: 1,
      scores: { soundness: 5, novelty: 4, clarity: 6, evidence: 4, repro: 5 },
      verdict: 'revise',
      blocking: [{ id: 'B1', problem: '主结果缺消融', fix: '补三组消融' }],
      reviewer: { kind: 'external-human' },
      generatedAt: '2026-12-13T10:00:00Z',
    }));
    const fail = p.runAction('review');
    assert(fail.includes('结论：FAIL'), '低分加阻断项应 FAIL');
    assert(fail.includes('主结果缺消融'), '应列出阻断项');
    assert(stateOf().gates.review === 'failed', 'FAIL 应把 review 门禁记为 failed');

    // v5（改动一第五步）：自己写的报告不算独立评审
    write('paper/review/REVIEW_REPORT.json', JSON.stringify({
      round: 2,
      overall: 6.2,
      verdict: 'almost',
      blocking: [],
    }));
    const selfReview = p.runAction('review');
    assert(selfReview.includes('结论：FAIL'), `缺外部来源与时间戳不得通过：${selfReview.slice(0, 200)}`);
    // v4.2（A-2）：文案从「外部评审」改成白名单口径——写一个 kind:'reviewer' 不再算外部
    assert(selfReview.includes('白名单'), '应说明 reviewer.kind 不在白名单');
    assert(selfReview.includes('时间戳'), '应说明缺时间戳');
    assert(stateOf().gates.review !== 'passed', '未标外部来源的报告不应开门禁');

    write('paper/review/REVIEW_REPORT.json', JSON.stringify({
      round: 2,
      overall: 6.2,
      verdict: 'almost',
      blocking: [],
      non_blocking: ['补一句 limitation'],
      reviewer: { kind: 'external-human' },
      generatedAt: '2026-12-13T10:00:00Z',
    }));
    const pass = p.runAction('review');
    assert(pass.includes('结论：PASS'), `达标且来源可信应 PASS：${pass.slice(0, 200)}`);
    const st = stateOf();
    assert(st.gates.review === 'passed', 'PASS 应把 review 门禁记为 passed');
    assert(st.artifacts.review, '应把报告路径写进 artifacts');
    const reportFile = path.join(ROOT, 'paper', 'review', 'REVIEW_REPORT.json');
    const reportHash = `sha256:${crypto.createHash('sha256').update(fs.readFileSync(reportFile)).digest('hex')}`;
    assert(st.evidence.review.artifactHash === reportHash, 'review 证据哈希必须等于报告实际哈希');

    write('paper/review/REVIEW_REPORT.json', JSON.stringify({ overall: 11, verdict: 'ready', blocking: [] }));
    assert(p.runAction('review').includes('越界'), '总分越界应被拒绝');

    write('paper/review/REVIEW_REPORT.json', JSON.stringify({
      scores: { a: 6 },
      verdict: 'ready',
      blocking: [],
      reviewer: 'external-model',
      generatedAt: '2026-12-13T10:00:00Z',
    }));
    assert(p.runAction('review').includes('PASS'), '无 overall 时用五维均值判分');
  });

  // ---------------- 下一步建议 ----------------
  check("下一步建议（门禁只能由证据打开）", () => {
    const p = fresh();
    p.runAction('init', {});
    // v5：review/submission 是硬门禁，缺 compile 时直接拒绝进入
    const refused = p.runAction('stage', { stage: 'review' });
    assert(refused.includes('未通过门禁'), `review 缺 compile 应被硬拦：${refused}`);

    // claims：真跑 ledger
    write('paper/plan/CLAIM_LEDGER.json', JSON.stringify({
      claims: [{ id: 'C1', claim: '主结果成立', status: 'verified', evidence: 'tab:1' }],
    }));
    assert(p.runAction('ledger').includes('结论：PASS'), 'ledger 应 PASS');
    // figures / citations / compile：显式提交检查器证据（v4.2 起每个检查器都要先真跑过签发凭证）
    write('paper/figures/fig1.png', Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63fcffff3f030005fe02fea6b0e2c70000000049454e44ae426082',
      'hex',
    ));
    mintGateTicket('figures', 'output', 'ok');
    p.runAction('gate', { gate: 'figures', evidence: { checker: 'output', verdict: 'ok', artifact: 'paper/figures/fig1.png' } });
    mintGateTicket('citations', 'ref_audit', 'clean');
    p.runAction('gate', { gate: 'citations', evidence: { checker: 'ref_audit', verdict: 'clean' } });
    mintGateTicket('compile', 'docx', 'ok');
    p.runAction('gate', { gate: 'compile', evidence: { checker: 'docx', verdict: 'ok' } });
    // manuscript：真跑 lint
    write('sections/clean.tex', '\\section{Introduction}\nWe report results.~\\cite{vaswani2017}\n');
    write('paper/plan/refs.bib', '@inproceedings{vaswani2017, title={Attention}}\n');
    const lintOut = p.runAction('lint', { path: 'sections', bib: 'paper/plan/refs.bib' });
    assert(lintOut.includes('结论：PASS'), `干净稿应 PASS：${lintOut.slice(0, 160)}`);
    assert(stateOf().gates.manuscript === 'passed', 'lint PASS 应自动把 manuscript 置为 passed');

    p.runAction('stage', { stage: 'review' });
    assert(p.runAction('next').includes('research_paper action=review'), 'review 阶段应指向判分动作');

    const subRefused = p.runAction('stage', { stage: 'submission' });
    assert(subRefused.includes('未通过门禁'), 'review 门禁未过时 submission 应被硬拦');

    write('paper/review/REVIEW_REPORT.json', JSON.stringify({
      overall: 7.5,
      verdict: 'ready',
      blocking: [],
      reviewer: { kind: 'external-human' },
      generatedAt: '2026-12-13T10:00:00Z',
    }));
    assert(p.runAction('review').includes('结论：PASS'), '外部评审达标应 PASS');
    p.runAction('stage', { stage: 'submission', note: '测试放行' });
    assert(!p.runAction('next').includes('还没到投稿'), '门禁全过后允许投稿');

    // 验收：state.json 里任何 passed 门禁都必须有 evidence
    const st = stateOf();
    for (const [gate, status] of Object.entries(st.gates)) {
      if (status === 'passed') assert(st.evidence[gate], `门禁 ${gate} 为 passed 却没有 evidence 条目`);
    }
  });

  console.log(`\npaper: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log('失败用例：');
    for (const f of failures) console.log(`  - ${f.name}: ${f.message}`);
  }
}

try {
  main();
} catch (err) {
  console.error('测试脚本自身崩溃：', err);
  failed += 1;
} finally {
  cleanup();
}
process.exit(failed === 0 ? 0 : 1);
