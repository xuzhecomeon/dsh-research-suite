#!/usr/bin/env node
/**
 * verify-dsh-compat.mjs · 真实 DSH 装载与契约回归
 *
 * 用本机已安装的 DeepSeek Harness 运行时（0.2.x / 0.3.x）真正装载本插件：
 *   1. 用宿主自己的 cordis Context + skills/tools/systemPrompt 服务跑一遍 apply()；
 *   2. 用宿主自己的 assertSupportedJsonSchema 校验每个工具的 output.schema；
 *   3. 用宿主自己的 validateJsonSchemaValue 校验真实执行返回的 canonical 值；
 *   4. 用宿主自己的 renderPrompt 渲染系统提示（0.3 的 {{变量}} 插值会抛错，这里能抓到）；
 *   5. 0.3.x 额外走一遍 ctx.tools.execute() 真实管线（含快照、schema 校验、render）。
 *
 * 找不到任何 DSH 安装时**跳过**（exit 0，打印 SKIP），因为这是可选的开发期回归；
 * 加 --strict 则要求至少成功验证一个版本。
 *
 * 用法：
 *   node scripts/verify-dsh-compat.mjs
 *   node scripts/verify-dsh-compat.mjs --strict
 *   DSH_COMPAT_ROOTS="D:\path\to\node_modules\@deepseek-ai" node scripts/verify-dsh-compat.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const STRICT = process.argv.includes('--strict');

const lines = [];
const say = (s = '') => lines.push(s);
let failures = 0;
const fail = (msg) => { failures += 1; say('  ✗ ' + msg); };
const ok = (msg) => say('  ✓ ' + msg);

// ---------------------------------------------------------------------------
// -1) 本机桌面安装自发现：普通 node 无法读 app.asar，自动用 Electron 作为 Node 重启自身
// ---------------------------------------------------------------------------
{
  const marker = 'DSH_COMPAT_RESPAWNED';
  if (!process.env[marker] && !process.env.DSH_COMPAT_ROOTS) {
    const exeCandidates = [];
    const installDirs = [process.env.DSH_INSTALL_DIR, 'D:\\dsh', path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'DeepSeek Harness'), path.join(process.env.ProgramFiles ?? '', 'DeepSeek Harness')].filter(Boolean);
    for (const dir of installDirs) {
      const exe = path.join(dir, 'DeepSeek Harness.exe');
      if (!fs.existsSync(exe)) continue;
      const asar = path.join(dir, 'resources', 'app.asar');
      if (!fs.existsSync(asar)) continue;
      const inner = path.join(asar, 'dsh', 'node_modules', '@deepseek-ai');
      exeCandidates.push({ exe, inner });
    }
    if (exeCandidates.length) {
      const { exe, inner } = exeCandidates[0];
      const res = execFileSync(exe, ['--expose-internals', fileURLToPath(import.meta.url), ...process.argv.slice(2)], {
        stdio: 'inherit',
        env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_COMPAT_ROOTS: inner, [marker]: '1' },
      });
      process.exit(res && typeof res === 'object' && 'status' in res ? (res.status ?? 0) : 0);
    }
  }
}

// ---------------------------------------------------------------------------
// 0) 静态自检：不依赖任何 DSH 安装也能跑
// ---------------------------------------------------------------------------

/** DSH enforced JSON Schema 子集（0.2.x 与 0.3.0-rc.1 一致）。 */
const CONSTRAINT_KEYWORDS = new Set(['type', 'oneOf', 'properties', 'required', 'additionalProperties', 'items', 'enum', 'const']);
const ANNOTATION_KEYWORDS = new Set(['description', 'title', 'default', 'examples']);
const SCHEMA_TYPES = new Set(['object', 'array', 'string', 'number', 'integer', 'boolean', 'null']);
const ONE_OF_SIBLINGS = ['properties', 'required', 'additionalProperties', 'items', 'enum', 'const'];

function checkSchemaSubset(node, at, out) {
  if (node === null || typeof node !== 'object' || Array.isArray(node)) {
    out.push(`${at} 必须是 schema 对象`);
    return;
  }
  for (const key of Object.keys(node)) {
    if (CONSTRAINT_KEYWORDS.has(key) || ANNOTATION_KEYWORDS.has(key)) continue;
    out.push(`${at}.${key} 不在 DSH 支持的子集里（type/oneOf/properties/required/additionalProperties/items/enum/const + 注解）`);
  }
  const hasType = Object.hasOwn(node, 'type');
  const hasOneOf = Object.hasOwn(node, 'oneOf');
  if (hasType && hasOneOf) { out.push(`${at} 不能同时声明 type 与 oneOf`); return; }
  if (!hasType && !hasOneOf) {
    for (const key of ONE_OF_SIBLINGS) if (Object.hasOwn(node, key)) out.push(`${at}.${key} 需要 type 或 oneOf`);
    return;
  }
  if (hasOneOf) {
    for (const key of ONE_OF_SIBLINGS) if (Object.hasOwn(node, key)) out.push(`${at}.${key} 不能与 oneOf 并存`);
    if (!Array.isArray(node.oneOf) || node.oneOf.length < 2) out.push(`${at}.oneOf 至少两个分支`);
    else node.oneOf.forEach((branch, i) => checkSchemaSubset(branch, `${at}.oneOf[${i}]`, out));
    return;
  }
  if (!SCHEMA_TYPES.has(node.type)) { out.push(`${at}.type 必须是单一类型字符串`); return; }
  const allowedFor = {
    properties: ['object'], required: ['object'], additionalProperties: ['object'], items: ['array'],
    enum: ['string', 'number', 'integer', 'boolean', 'null'], const: ['string', 'number', 'integer', 'boolean', 'null'],
  };
  for (const [key, types] of Object.entries(allowedFor)) {
    if (Object.hasOwn(node, key) && !types.includes(node.type)) out.push(`${at}.${key} 不支持 type "${node.type}"`);
  }
  if (node.type === 'object') {
    if (Object.hasOwn(node, 'additionalProperties') && typeof node.additionalProperties !== 'boolean') {
      out.push(`${at}.additionalProperties 必须是布尔值`);
    }
    if (Object.hasOwn(node, 'required')) {
      if (!Array.isArray(node.required) || node.required.some((k) => typeof k !== 'string')) out.push(`${at}.required 必须是字符串数组`);
      else for (const key of node.required) if (!Object.hasOwn(node.properties ?? {}, key)) out.push(`${at}.required 里的 "${key}" 未在 properties 声明`);
    }
    for (const [key, child] of Object.entries(node.properties ?? {})) checkSchemaSubset(child, `${at}.properties.${key}`, out);
  }
  if (node.type === 'array' && Object.hasOwn(node, 'items')) checkSchemaSubset(node.items, `${at}.items`, out);
}

const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 0.3.0-rc.1 validateRuntimeSkill / validateDefinition 的等价检查。 */
function checkSkillShape(skill, out) {
  if (typeof skill.name !== 'string' || !SKILL_NAME.test(skill.name)) out.push(`技能名不合规：${skill.name}`);
  if (typeof skill.description !== 'string' || skill.description.length === 0) out.push(`技能 ${skill.name} 缺 description`);
  if (typeof skill.content !== 'string') out.push(`技能 ${skill.name} 的 content 必须是字符串`);
  if (typeof skill.source !== 'string') out.push(`技能 ${skill.name} 的 source 必须是字符串`);
  if (skill.provider !== undefined && typeof skill.provider !== 'string') out.push(`技能 ${skill.name} 的 provider 必须是字符串`);
  if (skill.whenToUse !== undefined && typeof skill.whenToUse !== 'string') out.push(`技能 ${skill.name} 的 whenToUse 必须是字符串`);
  if (skill.path !== undefined && typeof skill.path !== 'string') out.push(`技能 ${skill.name} 的 path 必须是字符串`);
  const inv = skill.invocation;
  if (inv !== undefined) {
    if (inv === null || typeof inv !== 'object' || Array.isArray(inv)) out.push(`技能 ${skill.name} 的 invocation 必须是对象`);
    else {
      if (typeof inv.modelInvocable !== 'boolean') out.push(`技能 ${skill.name} 的 invocation.modelInvocable 必须是布尔值`);
      if (typeof inv.userInvocable !== 'boolean') out.push(`技能 ${skill.name} 的 invocation.userInvocable 必须是布尔值`);
    }
  }
}

// ---------------------------------------------------------------------------
// 1) 准备插件定义（不启动宿主）
// ---------------------------------------------------------------------------

const { createCore } = await import(pathToFileURL(path.join(ROOT, 'lib', 'core.js')).href);
const { createTools } = await import(pathToFileURL(path.join(ROOT, 'lib', 'tools.js')).href);
const { buildPolicy } = await import(pathToFileURL(path.join(ROOT, 'lib', 'prompt.js')).href);

const core = createCore(ROOT);
const tools = createTools(core);

say('== 静态契约自检（不依赖 DSH 安装）==');
{
  const problems = [];
  for (const tool of tools) {
    if (typeof tool.name !== 'string' || !tool.name) problems.push('工具缺 name');
    if (typeof tool.description !== 'string' || !tool.description) problems.push(`${tool.name} 缺 description`);
    if (!tool.output || typeof tool.output.render !== 'function') problems.push(`${tool.name} 缺 output.render（0.2/0.3 都强制要求）`);
    const out = [];
    checkSchemaSubset(tool.output?.schema, `${tool.name}.output.schema`, out);
    problems.push(...out);
    const paramOut = [];
    checkSchemaSubset(tool.parameters, `${tool.name}.parameters`, paramOut);
    problems.push(...paramOut.map((m) => m + '（parameters 宿主不校验，但 PTC 模式会编译，务必留在子集内）'));
    if (typeof tool.execute !== 'function') problems.push(`${tool.name} 缺 execute`);
  }
  if (problems.length) problems.forEach(fail);
  else ok(`${tools.length} 个工具的 output.schema 与 parameters 全部落在 DSH enforced JSON Schema 子集内`);
}

{
  // 技能定义形状（等价于 0.3 的 validateRuntimeSkill + validateDefinition）
  const skillsDir = path.join(ROOT, 'skills');
  const problems = [];
  let count = 0;
  for (const entry of fs.readdirSync(skillsDir).sort()) {
    if (!entry.endsWith('.md')) continue;
    const text = fs.readFileSync(path.join(skillsDir, entry), 'utf8');
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
    const meta = {};
    if (fm) {
      for (const raw of fm[1].split(/\r?\n/)) {
        const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(raw);
        if (m) meta[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
      }
    }
    const name = String(meta.name ?? entry.replace(/\.md$/, '')).trim();
    count += 1;
    checkSkillShape({
      name,
      description: String(meta.description ?? ''),
      whenToUse: meta.whenToUse,
      content: text,
      source: 'runtime',
      provider: 'dsh-research-suite',
      invocation: { modelInvocable: true, userInvocable: true },
    }, problems);
  }
  if (problems.length) problems.forEach(fail);
  else ok(`${count} 份技能的定义形状通过 0.3 的 validateRuntimeSkill/validateDefinition 等价检查`);
}

{
  // 系统提示：0.3 的 systemPrompt 默认对 text 做 {{变量}} 插值，未知引用直接 throw。
  const text = buildPolicy(core, { skills: 12, tools: tools.length, expected: tools.length });
  const bad = [];
  for (let i = text.indexOf('{{'); i >= 0; i = text.indexOf('{{', i + 2)) {
    const group = /^\{\{([^{}]*)\}\}/.exec(text.slice(i));
    if (group === null) {
      if (text.indexOf('}}', i + 2) >= 0) bad.push(`位置 ${i} 处的 {{ 没有配对，会被判 malformed`);
      continue;
    }
    const name = group[0].slice(2, -2);
    if (!/^[a-z][a-z0-9_]*$/.test(name)) bad.push(`位置 ${i} 处的 {{${name}}} 不是合法变量名`);
    else bad.push(`位置 ${i} 处引用了未注册变量 {{${name}}}`);
  }
  if (bad.length) bad.forEach(fail);
  else ok(`策略段（${text.length} 字符）不含任何 {{变量}} 引用，插值不会抛错（另有 interpolate:false 兜底）`);
}

// ---------------------------------------------------------------------------
// 2) 真实宿主装载
// ---------------------------------------------------------------------------

function candidateRoots() {
  const roots = [];
  const push = (p) => { if (p && !roots.includes(p)) roots.push(p); };
  // 1) 显式指定：DSH_COMPAT_ROOTS="C:\...\node_modules\@deepseek-ai;D:\...\node_modules\@deepseek-ai"
  for (const part of String(process.env.DSH_COMPAT_ROOTS ?? '').split(path.delimiter)) {
    if (part.trim()) push(path.resolve(part.trim()));
  }
  // 2) 从 PATH 上找 dsh 可执行文件（全局 CLI 安装的典型布局）
  //    <prefix>/dsh.cmd → <prefix>/node_modules/@deepseek-ai/dsh/node_modules/@deepseek-ai
  for (const dir of String(process.env.PATH ?? '').split(path.delimiter)) {
    if (!dir) continue;
    const hasBin = ['dsh.cmd', 'dsh.exe', 'dsh'].some((bin) => fs.existsSync(path.join(dir, bin)));
    if (hasBin) {
      push(path.join(dir, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai'));
      push(path.join(dir, '..', 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai'));
    }
    // 3) PATH 上直接就是 node_modules 的情况
    push(path.join(dir, '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai'));
  }
  // 4) 本仓库开发期用的 0.3 宿主沙箱（存在才用）
  push(path.join(path.dirname(ROOT), '_work', 'dsh030-host', 'node_modules', '@deepseek-ai'));
  return roots.filter((r) => fs.existsSync(path.join(r, 'dsh-tools', 'package.json')));
}

const toUrl = (p) => pathToFileURL(p).href;
const readVersion = (root, pkg) => {
  try { return JSON.parse(fs.readFileSync(path.join(root, pkg, 'package.json'), 'utf8')).version; } catch { return 'unknown'; }
};

async function verifyAgainst(root) {
  const version = readVersion(root, 'dsh-tools');
  const major = Number(version.split('.')[1] ?? 0);
  say();
  say(`== 真实宿主装载：dsh-tools ${version}（${root}）==`);

  const { Context } = await import(toUrl(path.join(root, 'cordis', 'lib', 'index.js')));
  const { SkillRegistry } = await import(toUrl(path.join(root, 'dsh-skill', 'lib', 'index.js')));
  const toolsMod = await import(toUrl(path.join(root, 'dsh-tools', 'lib', 'index.js')));
  const { SystemPrompt, renderPrompt } = await import(toUrl(path.join(root, 'dsh-system-prompt', 'lib', 'index.js')));
  const ToolsService = toolsMod.ToolsService ?? toolsMod.ToolRuntime;

  const ctx = new Context();
  const registeredTools = [];
  const registeredSkills = [];

  // 0.2 的 persona 是普通字符串，0.3 是 Volatile（{get()}）
  const promptConfig = major >= 3
    ? { personaPrefix: { get: () => '' }, personaSuffix: { get: () => '' } }
    : { personaPrefix: '', personaSuffix: '' };
  new SystemPrompt(ctx, promptConfig);
  const toolsService = new ToolsService(ctx);
  const skillsService = new SkillRegistry(ctx, {});

  const origToolRegister = toolsService.register.bind(toolsService);
  toolsService.register = (def) => { registeredTools.push(def); return origToolRegister(def); };
  const origSkillRegister = skillsService.register.bind(skillsService);
  skillsService.register = (def) => { registeredSkills.push(def); return origSkillRegister(def); };

  let nativeRoot = null;
  if (major >= 3) {
    const { NativeToolRegistry } = await import(toUrl(path.join(root, 'dsh-tools', 'lib', 'pipeline.js')));
    nativeRoot = new NativeToolRegistry();
    toolsService.setRoot(nativeRoot);
  }

  const plugin = await import(pathToFileURL(path.join(ROOT, 'lib', 'index.js')).href);
  plugin.apply(ctx, {});

  if (registeredSkills.length === 0) fail('没有注册到任何技能');
  else ok(`技能 ${registeredSkills.length} 份：${registeredSkills.map((s) => s.name).join('、')}`);
  if (registeredTools.length !== tools.length) fail(`工具注册数 ${registeredTools.length} ≠ 期望 ${tools.length}`);
  else ok(`工具 ${registeredTools.length} 个全部注册成功`);

  for (const def of registeredTools) {
    try { toolsMod.assertSupportedJsonSchema(def.output.schema); } catch (err) { fail(`${def.name} 的 output.schema 被宿主拒绝：${err.message}`); }
  }
  ok('全部 output.schema 通过宿主 assertSupportedJsonSchema');

  const skillList = await skillsService.list({});
  const first = skillList[0];
  if (!first) fail('skills.list() 返回空');
  else {
    const def = await skillsService.get(first.name, {});
    if (!def || typeof def.content !== 'string') fail(`skills.get(${first.name}) 没有返回字符串 content`);
    else ok(`skills.list/get 正常（${skillList.length} 份，${first.name} 正文 ${def.content.length} 字符）`);
  }

  const assembly = await ctx.systemPrompt.assemble({});
  const rendered = renderPrompt(assembly);
  if (!rendered.includes('科研任务接管')) fail('系统提示里没有策略段');
  else ok(`系统提示渲染成功（${rendered.length} 字符，插值未抛错）`);

  const probes = [
    ['research_playbook', { task: '我想做个回顾性研究，比较两种术式的并发症差异' }],
    ['research_suite_status', {}],
    ['research_project', { action: 'diff' }],
    ['research_gate', { text: '随着人工智能的快速发展，这项技术不仅提高了效率而且降低了成本。' }],
    ['research_kb_read', { name: 'academic-humanizer' }],
  ];
  for (const [name, args] of probes) {
    const def = registeredTools.find((t) => t.name === name);
    if (!def) { fail(`探针工具 ${name} 未注册`); continue; }
    try {
      const value = await def.execute(args);
      const violations = toolsMod.validateJsonSchemaValue(def.output.schema, value, 'value');
      if (violations.length) { fail(`${name} 的 canonical 值不符合 output.schema：${violations.join('；')}`); continue; }
      const blocks = def.output.render(args, value);
      const text = (blocks ?? []).map((b) => b.text ?? '').join('');
      if (!blocks?.length || !text) { fail(`${name} 的 render 没有产出文本块`); continue; }
      ok(`${name} 执行 + schema 校验 + render 通过（${text.length} 字符）`);
    } catch (err) {
      fail(`${name} 执行抛错：${err && err.message ? err.message : err}`);
    }
  }

  if (major >= 3 && nativeRoot) {
    const signal = new AbortController().signal;
    const calls = probes.slice(0, 3).map(([name, args], i) => ({
      type: 'tool-call',
      id: `compat-${i}`,
      name,
      arguments: JSON.stringify(args),
    }));
    try {
      const batch = await toolsService.execute({ calls, signal });
      const bad = batch.results.filter((r) => r.result.isError);
      if (bad.length) fail(`真实管线 execute 有 ${bad.length} 个调用失败：${bad.map((r) => JSON.stringify(r.result.error)).join(' | ')}`);
      else ok(`真实管线 ctx.tools.execute() 通过（${batch.results.length} 个调用，含快照/校验/render）`);
    } catch (err) {
      fail(`真实管线 execute 抛错：${err && err.message ? err.message : err}`);
    }
  }
}

const roots = candidateRoots();
if (roots.length === 0) {
  say();
  say('== 真实宿主装载：SKIP（没有找到任何 DSH 安装）==');
  say('  用 DSH_COMPAT_ROOTS 指向含 node_modules/@deepseek-ai 的目录即可启用。');
  if (STRICT) { failures += 1; say('  --strict：要求至少验证一个版本'); }
} else {
  for (const root of roots) {
    try {
      await verifyAgainst(root);
    } catch (err) {
      fail(`宿主 ${root} 装载过程抛错：${err && err.stack ? err.stack : err}`);
    }
  }
}

say();
say(failures === 0 ? 'verify-dsh-compat: 全部通过' : `verify-dsh-compat: ${failures} 项失败`);
console.log(lines.join('\n'));
process.exit(failures === 0 ? 0 : 1);
