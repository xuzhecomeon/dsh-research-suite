// scripts/test-security.mjs
// v5（改动十三.2 / 十三.4）的离线验收：路径边界与符号链接穿越。
//
// 为什么单独一个文件：
//   - 这三条都是「不报错就等于数据泄露」的性质，回归时没人会手测，必须机械断言。
//   - lib/core.js 的 resolveInside / readAsset 与 lib/tools.js 的 research_paper root
//     是三处独立的边界判定，任何一处退化成字面前缀比较，包就能被一个软链读穿。
//
// 运行：node scripts/test-security.mjs
// 通过标准：末尾打印 security: N passed, 0 failed，且 exit 0。
// 说明：Windows 上建文件软链需要开发者模式或管理员权限；无权限时相关用例记为 skip（打印提示），
//       不算失败，但会在输出里明确标出，避免「看起来全绿其实没测」。

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const { createCore } = await import(pathToFileURL(path.join(ROOT, 'lib', 'core.js')).href);
const { createTools } = await import(pathToFileURL(path.join(ROOT, 'lib', 'tools.js')).href);

let passed = 0;
let failed = 0;
let skipped = 0;
const failures = [];

function record(kind, name, message) {
  if (kind === 'ok') {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else if (kind === 'skip') {
    skipped += 1;
    console.log(`  skip ${name}（${message}）`);
  } else {
    failed += 1;
    failures.push({ name, message });
    console.log(`  FAIL ${name}`);
    console.log(`       ${message}`);
  }
}

async function check(name, fn) {
  try {
    const res = await fn();
    if (res && res.skip) record('skip', name, res.skip);
    else record('ok', name);
  } catch (err) {
    record('fail', name, String(err?.message ?? err));
  }
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function eq(actual, expected, label) {
  if (actual !== expected) throw new Error(`${label}: 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`);
}

// ---------------------------------------------------------------------------
// 临时插件根：最小可装载（catalog.json 为空数组），只放本用例需要的文件
// ---------------------------------------------------------------------------

const tmpBase = path.join(ROOT, '.tmp-tests');
fs.mkdirSync(tmpBase, { recursive: true });
const sandbox = fs.mkdtempSync(path.join(tmpBase, 'security-'));
const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-security-outside-'));
const secretFile = path.join(outside, 'secret.txt');
fs.writeFileSync(secretFile, 'SECRET-OUTSIDE-PAYLOAD\n', 'utf8');

function write(rel, text) {
  const abs = path.join(sandbox, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text, 'utf8');
  return abs;
}

write('knowledge/catalog.json', JSON.stringify([
  {
    name: 'demo',
    slug: 'demo',
    domain: 'toolbox',
    file: 'skills/toolbox/demo.md',
    description: '边界测试用技能',
    bytes: 32,
    research: true,
    assets: { included: true, files: 1 },
  },
]));
write('knowledge/skills/toolbox/demo.md', '# demo\n\n边界测试用技能原文。\n');
write('knowledge/skills/toolbox/demo__assets/ok.txt', '正常资产内容\n');
write('knowledge/sop/research-writing.md', '# 写作完整协议\n\n正文。\n');
write('package.json', JSON.stringify({ name: 'sandbox', version: '0.0.0' }));

// 软链：knowledge/evil.md → 包外文件；资产目录里也放一个
let symlinkOk = true;
let symlinkErr = '';
try {
  fs.symlinkSync(secretFile, path.join(sandbox, 'knowledge', 'evil.md'), 'file');
  fs.symlinkSync(secretFile, path.join(sandbox, 'knowledge', 'skills', 'toolbox', 'demo__assets', 'evil.txt'), 'file');
} catch (err) {
  symlinkOk = false;
  symlinkErr = String(err?.code ?? err?.message ?? err);
}

// 目录联接（junction）：Windows 上不需要管理员权限，是本机必定能跑的那条路径。
// realpath 会把联接解析成包外真实目录，与文件软链走的是同一段判定逻辑。
let junctionOk = true;
let junctionErr = '';
try {
  fs.symlinkSync(outside, path.join(sandbox, 'knowledge', 'evil-dir'), 'junction');
  fs.symlinkSync(outside, path.join(sandbox, 'knowledge', 'skills', 'toolbox', 'demo__assets', 'evil-dir'), 'junction');
} catch (err) {
  junctionOk = false;
  junctionErr = String(err?.code ?? err?.message ?? err);
}

const core = createCore(sandbox);
const tools = createTools(core);
const byName = new Map(tools.map((t) => [t.name, t]));

function call(toolName, args) {
  const tool = byName.get(toolName);
  if (!tool) throw new Error(`工具未注册：${toolName}`);
  return tool.execute(args, {});
}

async function main() {
  console.log('security: 路径边界与符号链接');

  // ---------------- research_paper root ----------------
  console.log('\n[research_paper root 越界]');

  await check('root 指向工作区之外：拒绝，且不创建任何文件', async () => {
    const cwd = path.resolve(process.cwd());
    const target = path.resolve(os.tmpdir());
    const base = cwd.endsWith(path.sep) ? cwd : cwd + path.sep;
    assert(!target.startsWith(base) && target !== cwd, `测试前提不成立：${target} 落在 cwd 内`);
    const env = await call('research_paper', { action: 'init', root: target, title: '越界测试' });
    eq(env.ok, false, 'ok');
    eq(env.code, 'root_outside_workspace', 'code');
    assert(env.hint && env.hint.length > 0, '失败信封必须给 hint');
    eq(env.retryable, false, 'retryable');
    assert(!env.text.includes('SECRET-OUTSIDE-PAYLOAD'), '不应泄露包外内容');
  });

  await check('root 用 ../ 绕出去：同样拒绝', async () => {
    const env = await call('research_paper', { action: 'init', root: '../..', title: '越界测试' });
    eq(env.ok, false, 'ok');
    eq(env.code, 'root_outside_workspace', 'code');
  });

  await check('root 落在工作区内（相对子目录）：不被边界判定拦下', async () => {
    const sub = path.join(ROOT, '.tmp-tests', 'security-root-ok');
    fs.rmSync(sub, { recursive: true, force: true });
    fs.mkdirSync(sub, { recursive: true });
    const env = await call('research_paper', { action: 'status', root: path.relative(ROOT, sub) });
    assert(env.code !== 'root_outside_workspace', `不应被判越界，实际 code=${env.code}`);
    eq(fs.readdirSync(sub).length, 0, 'status 不应落盘');
  });

  // ---------------- research_kb_read 越界 ----------------
  console.log('\n[research_kb_read 路径越界]');

  await check('file 带 ../ 越界：拒绝', async () => {
    const env = await call('research_kb_read', { file: '../../package.json' });
    eq(env.ok, false, 'ok');
    assert(/越界/.test(env.message), `错误信息应说明越界，实际：${env.message}`);
  });

  await check('file 正常读取 sop 协议：realpath 检查不误伤', async () => {
    const env = await call('research_kb_read', { file: 'sop/research-writing.md' });
    eq(env.ok, true, `ok（实际 code=${env.code} message=${env.message}）`);
    assert(env.text.includes('写作完整协议'), '应读到协议正文');
  });

  // ---------------- 符号链接穿越 ----------------
  console.log('\n[符号链接穿越]');

  await check('knowledge/ 下指向包外的目录联接：research_kb_read 拒绝', async () => {
    if (!junctionOk) return { skip: `无法创建目录联接（${junctionErr}）` };
    const env = await call('research_kb_read', { file: 'evil-dir/secret.txt' });
    eq(env.ok, false, 'ok');
    assert(/符号链接/.test(env.message), `应命中 realpath 分支（字面前缀判定拦不住它），实际：${env.message}`);
    assert(!env.text.includes('SECRET-OUTSIDE-PAYLOAD'), '联接里的包外内容被读出来了');
  });

  await check('资产目录里指向包外的目录联接：research_kb_read asset 拒绝', async () => {
    if (!junctionOk) return { skip: `无法创建目录联接（${junctionErr}）` };
    const env = await call('research_kb_read', { name: 'demo', asset: 'evil-dir/secret.txt' });
    eq(env.ok, false, 'ok');
    assert(/符号链接/.test(env.message), `应命中 realpath 分支（字面前缀判定拦不住它），实际：${env.message}`);
    assert(!env.text.includes('SECRET-OUTSIDE-PAYLOAD'), '联接里的包外内容被读出来了');
  });

  await check('knowledge/ 下指向包外的文件软链：research_kb_read 拒绝', async () => {
    if (!symlinkOk) return { skip: `本机无文件软链权限（${symlinkErr}），已由目录联接用例覆盖同一段判定` };
    const env = await call('research_kb_read', { file: 'evil.md' });
    eq(env.ok, false, 'ok');
    assert(/越界/.test(env.message), `错误信息应说明越界，实际：${env.message}`);
    assert(!env.text.includes('SECRET-OUTSIDE-PAYLOAD'), '软链内容被读出来了');
  });

  await check('资产目录里指向包外的文件软链：research_kb_read asset 拒绝', async () => {
    if (!symlinkOk) return { skip: `本机无文件软链权限（${symlinkErr}），已由目录联接用例覆盖同一段判定` };
    const env = await call('research_kb_read', { name: 'demo', asset: 'evil.txt' });
    eq(env.ok, false, 'ok');
    assert(/越界/.test(env.message), `错误信息应说明越界，实际：${env.message}`);
    assert(!env.text.includes('SECRET-OUTSIDE-PAYLOAD'), '软链内容被读出来了');
  });

  await check('资产目录里的正常文件：仍可读（realpath 检查不误伤）', async () => {
    const env = await call('research_kb_read', { name: 'demo', asset: 'ok.txt' });
    eq(env.ok, true, `ok（实际 code=${env.code} message=${env.message}）`);
    assert(env.text.includes('正常资产内容'), '应读到资产正文');
  });

  console.log(`\nsecurity: ${passed} passed, ${failed} failed${skipped ? `, ${skipped} skipped` : ''}`);
  if (skipped && !junctionOk) {
    console.log('注意：连目录联接都建不出来，符号链接穿越在本机完全未被实测。');
  } else if (skipped) {
    console.log('说明：跳过的只是「文件软链」变体（本机无权限）；同一段 realpath 判定已由目录联接用例实测通过。');
  }
  if (failed > 0) {
    console.log('失败用例：');
    for (const f of failures) console.log(`  - ${f.name}: ${f.message}`);
  }
}

let code = 0;
try {
  await main();
  code = failed === 0 ? 0 : 1;
} catch (err) {
  console.error('测试脚本自身崩溃：', err);
  code = 1;
} finally {
  for (const dir of [sandbox, outside, path.join(ROOT, '.tmp-tests', 'security-root-ok')]) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      /* 清理失败不影响判定 */
    }
  }
}
process.exit(code);
