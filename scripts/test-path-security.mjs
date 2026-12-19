// scripts/test-path-security.mjs
// 回归：执行目录 / 产物导出不能通过工作区内的链接逃逸，也不能跟随导出目标的符号链接。
// 在独立的沙箱工作目录中真实跑一个 Python 脚本；没有 Python 时明确跳过真执行部分。

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createVerify, detectRuntimes } from '../lib/verify.js';

const originalCwd = process.cwd();
const sandboxRoot = path.join(originalCwd, '.tmp-tests');
const sandbox = path.join(sandboxRoot, 'path-security-sandbox');
let passed = 0;
let failed = 0;
let skipped = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  \u2713 ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`  \u2717 ${name}: ${err?.message ?? err}`);
  }
}

const python = detectRuntimes().python;
if (!python.ok) {
  console.log('path-security: skip (Python not found; link containment unit cases require a real runScript confirmation)');
  process.exit(0);
}

const verify = createVerify({}, {
  policy: { run: { enabled: true, cleanup: true }, runtimes: { python: python.command } },
});

async function confirmedRun(args) {
  const preview = await verify.runScript(args);
  assert.equal(preview.blocked, false, `unexpected preview block: ${JSON.stringify(preview.violations ?? preview)}`);
  assert.ok(preview.consentToken, `no consent token: ${JSON.stringify(preview)}`);
  return verify.runScript({ ...args, confirm: true, consentToken: preview.consentToken });
}

try {
  console.log('path-security: execution / export containment');
  fs.rmSync(sandbox, { recursive: true, force: true });
  fs.mkdirSync(sandbox, { recursive: true });
  const escapeRun = path.join(sandboxRoot, 'escape-run-target');
  const escapeExport = path.join(sandboxRoot, 'escape-export-target');
  const escapeFile = path.join(sandboxRoot, 'escape-export-file.txt');
  fs.rmSync(escapeRun, { recursive: true, force: true });
  fs.rmSync(escapeExport, { recursive: true, force: true });
  fs.rmSync(escapeFile, { force: true });
  fs.mkdirSync(escapeRun, { recursive: true });
  fs.mkdirSync(escapeExport, { recursive: true });
  fs.writeFileSync(escapeFile, 'ORIGINAL', 'utf8');
  process.chdir(sandbox);

  // 1) 执行根目录是链接：拒绝执行，且外部目标目录里不能出现任何执行产物。
  fs.symlinkSync(escapeRun, path.join(sandbox, '.dsh-research'), 'junction');
  const linkedRunRoot = await confirmedRun({
    kind: 'python',
    code: "open('escaped.txt', 'w').write('bad')",
  });
  await check('runRoot junction is rejected without writing outside', () => {
    assert.equal(linkedRunRoot.ok, false, `expected rejection: ${JSON.stringify(linkedRunRoot).slice(0, 300)}`);
    assert.equal(linkedRunRoot.reason, 'workdir_invalid');
    assert.deepEqual(fs.readdirSync(escapeRun), [], 'escaped run target must stay empty');
  });
  fs.unlinkSync(path.join(sandbox, '.dsh-research'));

  // 2) 正常导出成功，执行目录仍用后即焚。
  const normal = await confirmedRun({
    kind: 'python',
    code: "open('result.txt', 'w').write('kept-ok')",
    exportTo: 'export-ok',
  });
  await check('normal export writes the artifact and cleans the run directory', () => {
    assert.equal(normal.ok, true, JSON.stringify(normal).slice(0, 400));
    assert.ok(normal.exported.includes('export-ok/result.txt'), `exported=${JSON.stringify(normal.exported)}`);
    assert.equal(fs.readFileSync(path.join(sandbox, 'export-ok', 'result.txt'), 'utf8'), 'kept-ok');
    assert.equal(normal.cleanedUp, true);
    assert.equal(fs.existsSync(normal.workdir), false, 'run dir should be removed');
  });

  // 3) exportTo 目录是链接：拒绝导出，外部目标目录里不能出现导出文件。
  fs.symlinkSync(escapeExport, path.join(sandbox, 'out-link'), 'junction');
  const linkedOut = await confirmedRun({
    kind: 'python',
    code: "open('out.txt', 'w').write('bad')",
    exportTo: 'out-link',
  });
  await check('exportTo junction is rejected without writing outside', () => {
    assert.equal(linkedOut.ok, false, `expected rejection: ${JSON.stringify(linkedOut).slice(0, 300)}`);
    assert.equal(linkedOut.reason, 'workdir_invalid');
    assert.deepEqual(fs.readdirSync(escapeExport), [], 'escaped export target must stay empty');
  });
  fs.unlinkSync(path.join(sandbox, 'out-link'));

  // 4) 目标目录里已有同名符号链接文件：不得跟随它覆盖外部文件。
  fs.mkdirSync(path.join(sandbox, 'export-link-file'), { recursive: true });
  let canSymlinkFile = true;
  try {
    fs.symlinkSync(escapeFile, path.join(sandbox, 'export-link-file', 'out.txt'), 'file');
  } catch {
    canSymlinkFile = false; // Windows 未启用开发者模式/无创建符号链接权限时跳过这一条
  }
  if (canSymlinkFile) {
    const linkedDst = await confirmedRun({
      kind: 'python',
      code: "open('out.txt', 'w').write('OVERWRITTEN')",
      exportTo: 'export-link-file',
    });
    await check('existing symlink destination is rejected and external file is unchanged', () => {
      assert.equal(linkedDst.ok, false, `expected export rejection: ${JSON.stringify(linkedDst).slice(0, 300)}`);
      assert.equal(linkedDst.reason, 'export_failed');
      assert.equal(fs.readFileSync(escapeFile, 'utf8'), 'ORIGINAL');
      const leftovers = fs.readdirSync(path.join(sandbox, 'export-link-file')).filter((n) => n.endsWith('.tmp'));
      assert.deepEqual(leftovers, [], 'temporary export file must be removed');
    });
  } else {
    skipped += 1;
    console.log('  - skip existing-symlink destination case (cannot create file symlink without privilege)');
  }

  // 5) 已有同名硬链接文件：原子替换目录项，而不是截断/跟随旧 inode，外部名字仍指向原内容。
  fs.mkdirSync(path.join(sandbox, 'export-hardlink'), { recursive: true });
  fs.linkSync(escapeFile, path.join(sandbox, 'export-hardlink', 'out.txt'));
  const hardDst = await confirmedRun({
    kind: 'python',
    code: "open('out.txt', 'w').write('REPLACED')",
    exportTo: 'export-hardlink',
  });
  await check('existing hardlink destination is atomically replaced without changing the original name', () => {
    assert.equal(hardDst.ok, true, JSON.stringify(hardDst).slice(0, 400));
    assert.equal(fs.readFileSync(path.join(sandbox, 'export-hardlink', 'out.txt'), 'utf8'), 'REPLACED');
    assert.equal(fs.readFileSync(escapeFile, 'utf8'), 'ORIGINAL');
  });
} finally {
  process.chdir(originalCwd);
  // 只清理本次测试创建的沙箱；先解除已知链接，避免断言失败时递归清理碰到联接点。
  for (const rel of ['.dsh-research', 'out-link', path.join('export-link-file', 'out.txt')]) {
    const link = path.join(sandbox, rel);
    try {
      if (fs.lstatSync(link).isSymbolicLink()) fs.unlinkSync(link);
    } catch { /* 不存在或已解除 */ }
  }
  try { fs.rmSync(sandbox, { recursive: true, force: true }); } catch { /* 保留现场供排查 */ }
  for (const p of ['escape-run-target', 'escape-export-target']) {
    try { fs.rmSync(path.join(sandboxRoot, p), { recursive: true, force: true }); } catch { /* 同上 */ }
  }
  try { fs.rmSync(path.join(sandboxRoot, 'escape-export-file.txt'), { force: true }); } catch { /* 同上 */ }
}

console.log(`\npath-security: ${passed} passed, ${failed} failed, ${skipped} skipped`);
process.exit(failed ? 1 : 0);
