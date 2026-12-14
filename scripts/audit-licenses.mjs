#!/usr/bin/env node
/**
 * 语料许可审计（v5，评审改动十四）。
 *
 * 背景：knowledge/skills/ 下 570 篇技能全文与 3,337 个资产来自外部技能集合，
 * MIT 只覆盖插件代码，不覆盖这批语料。这个脚本不"补全"许可（无法凭空知道原作者），它做的是：
 *   1) 用真正的 frontmatter 解析逐篇取 license / author / source_url；
 *   2) 判定 declared = spdxValid(license) && hasSourceUrl && hasAuthor（三者齐备才算有许可）；
 *   3) 给资产逐文件建 manifest（路径、字节数、sha256、所属技能），不再硬编码 declared:0；
 *   4) 生成 knowledge/LICENSES.json（每条五元组：license SPDX / source_url / author /
 *      snapshot_sha256 / redistribution_permission）与 docs/LICENSE-AUDIT.{md,json}，让风险可见。
 *
 * 用法：
 *   node scripts/audit-licenses.mjs            生成（写 knowledge/LICENSES.json 与 docs/LICENSE-AUDIT.*）
 *   node scripts/audit-licenses.mjs --check    只读：清单过期或缺失即 exit 1（CI 用），不写任何文件
 *   node scripts/audit-licenses.mjs --strict   生成后，若仍有未声明条目则 exit 1（发布前自查）
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const skillsRoot = join(pkgRoot, 'knowledge', 'skills');
const args = new Set(process.argv.slice(2));
const checkOnly = args.has('--check');
const strict = args.has('--strict');

const SPDX = new Set([
  'MIT', 'MIT-0', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'BSD-4-Clause', '0BSD', 'ISC',
  'GPL-2.0', 'GPL-2.0-only', 'GPL-2.0-or-later', 'GPL-3.0', 'GPL-3.0-only', 'GPL-3.0-or-later',
  'AGPL-3.0', 'AGPL-3.0-only', 'AGPL-3.0-or-later', 'LGPL-2.1', 'LGPL-2.1-only', 'LGPL-2.1-or-later',
  'LGPL-3.0', 'LGPL-3.0-only', 'LGPL-3.0-or-later', 'MPL-2.0', 'EPL-2.0', 'CC0-1.0', 'CC-BY-4.0',
  'CC-BY-SA-4.0', 'CC-BY-NC-4.0', 'CC-BY-NC-SA-4.0', 'Unlicense', 'WTFPL', 'Zlib', 'PSF-2.0',
]);
const PERMISSIVE = new Set(['MIT', 'MIT-0', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'BSD-4-Clause', '0BSD', 'ISC', 'CC0-1.0', 'Unlicense', 'WTFPL', 'Zlib', 'PSF-2.0']);
const COPYLEFT = new Set(['GPL-2.0', 'GPL-2.0-only', 'GPL-2.0-or-later', 'GPL-3.0', 'GPL-3.0-only', 'GPL-3.0-or-later', 'AGPL-3.0', 'AGPL-3.0-only', 'AGPL-3.0-or-later', 'LGPL-2.1', 'LGPL-2.1-only', 'LGPL-2.1-or-later', 'LGPL-3.0', 'LGPL-3.0-only', 'LGPL-3.0-or-later', 'MPL-2.0', 'EPL-2.0']);
const ATTRIBUTION = new Set(['CC-BY-4.0', 'CC-BY-SA-4.0']);
const NONCOMMERCIAL = new Set(['CC-BY-NC-4.0', 'CC-BY-NC-SA-4.0']);

const rel = (abs) => relative(pkgRoot, abs).split(sep).join('/');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) return {};
  const out = {};
  let key = null;
  for (const raw of m[1].split(/\r?\n/)) {
    if (/^\s/.test(raw) && key) {
      const cur = out[key];
      out[key] = `${cur ? `${cur} ` : ''}${raw.trim()}`.trim();
      continue;
    }
    const mm = /^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/.exec(raw);
    if (!mm) continue;
    key = mm[1].toLowerCase();
    const v = mm[2].trim();
    out[key] = v === '|' || v === '>' ? '' : v.replace(/^["']|["']$/g, '');
  }
  return out;
}

function pick(fm, keys) {
  for (const k of keys) {
    const v = (fm[k] ?? '').toString().trim();
    if (v && !/^(unknown|none|n\/a|-|\?)$/i.test(v)) return v;
  }
  return '';
}

function bodyLicense(text) {
  const head = text.slice(0, 4000);
  const m = /(?:^|\n)\s*(?:#+\s*)?licen[cs]e\s*[:：]\s*([A-Za-z0-9.\-+]+)/i.exec(head);
  return m ? m[1].trim() : '';
}

function permission(license) {
  if (!license) return 'unknown';
  if (PERMISSIVE.has(license)) return 'permitted';
  if (ATTRIBUTION.has(license)) return 'permitted-with-attribution';
  if (COPYLEFT.has(license)) return 'permitted-with-conditions';
  if (NONCOMMERCIAL.has(license)) return 'non-commercial-only';
  return 'unknown';
}

const skills = [];
const assets = [];

function walkSkills(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name.endsWith('__assets')) {
        const owner = name.replace(/__assets$/, '');
        const files = [];
        const walk = (d) => {
          for (const n of readdirSync(d)) {
            const q = join(d, n);
            if (statSync(q).isDirectory()) walk(q);
            else files.push(q);
          }
        };
        walk(p);
        for (const f of files) {
          const buf = readFileSync(f);
          assets.push({
            path: rel(f),
            bytes: buf.length,
            sha256: sha256(buf),
            skill: owner,
          });
        }
        continue;
      }
      walkSkills(p);
    } else if (name.endsWith('.md')) {
      const buf = readFileSync(p);
      const text = buf.toString('utf8');
      const fm = parseFrontmatter(text);
      const licenseRaw = pick(fm, ['license', 'licence', 'spdx', 'spdx-license-identifier']) || bodyLicense(text);
      const author = pick(fm, ['author', 'authors', 'maintainer', 'copyright', 'owner']);
      const sourceUrl = pick(fm, ['source_url', 'source', 'upstream', 'homepage', 'repository', 'repo', 'url', 'website']);
      const spdxValid = SPDX.has(licenseRaw);
      const hasSourceUrl = /^https?:\/\//i.test(sourceUrl);
      const hasAuthor = Boolean(author);
      skills.push({
        path: rel(p),
        skill: (fm.name || name.replace(/\.md$/, '')).trim(),
        license: spdxValid ? licenseRaw : null,
        license_raw: licenseRaw || null,
        source_url: hasSourceUrl ? sourceUrl : null,
        author: author || null,
        snapshot_sha256: sha256(buf),
        redistribution_permission: permission(spdxValid ? licenseRaw : null),
        declared: spdxValid && hasSourceUrl && hasAuthor,
      });
    }
  }
}

walkSkills(skillsRoot);
skills.sort((a, b) => a.path.localeCompare(b.path));
assets.sort((a, b) => a.path.localeCompare(b.path));

const declaredSkills = skills.filter((s) => s.declared);
const partial = skills.filter((s) => !s.declared && (s.license_raw || s.author || s.source_url));
const undeclared = skills.filter((s) => !s.declared && !s.license_raw && !s.author && !s.source_url);
const declaredBySkill = new Map(skills.map((s) => [s.skill, s.declared]));
const assetDeclared = assets.filter((a) => declaredBySkill.get(a.skill) === true).length;

const manifest = {
  rule: 'declared = spdxValid(license) && hasSourceUrl && hasAuthor',
  summary: {
    skills: skills.length,
    declared: declaredSkills.length,
    partial: partial.length,
    undeclared: undeclared.length,
    assets: assets.length,
    assetsUnderDeclaredSkill: assetDeclared,
    assetsBytes: assets.reduce((a, x) => a + x.bytes, 0),
  },
  skills,
  assets,
};

function stableJson(obj) {
  return JSON.stringify(obj, null, 2);
}

const manifestPath = join(pkgRoot, 'knowledge', 'LICENSES.json');

if (checkOnly) {
  const fresh = stableJson(manifest);
  let old = '';
  try { old = readFileSync(manifestPath, 'utf8'); } catch { old = ''; }
  let stale = false;
  if (!old) stale = true;
  else {
    try {
      const parsed = JSON.parse(old);
      delete parsed.generatedAt;
      stale = stableJson(parsed) !== fresh;
    } catch { stale = true; }
  }
  const pct = skills.length ? ((declaredSkills.length / skills.length) * 100).toFixed(1) : '0.0';
  console.log(`[check] skills ${skills.length}｜declared ${declaredSkills.length} (${pct}%)｜partial ${partial.length}｜undeclared ${undeclared.length}｜assets ${assets.length}`);
  if (stale) {
    console.error('[check] knowledge/LICENSES.json 缺失或与现状不一致：请先跑 node scripts/audit-licenses.mjs 重新生成');
    process.exit(1);
  }
  console.log('[check] knowledge/LICENSES.json 与现状一致');
  if (strict && declaredSkills.length < skills.length) {
    console.error(`[check --strict] 仍有 ${skills.length - declaredSkills.length} 篇语料缺完整许可声明`);
    process.exit(1);
  }
  process.exit(0);
}

const generatedAt = new Date().toISOString();
const withTime = { generatedAt, ...manifest };
writeFileSync(manifestPath, `${JSON.stringify(withTime, null, 2)}\n`, 'utf8');

const md = [
  '# 语料许可审计（自动生成）',
  '',
  `生成命令：\`node scripts/audit-licenses.mjs\`｜生成时间：${generatedAt}`,
  '',
  '## 判定规则',
  '',
  '`declared = spdxValid(license) && hasSourceUrl && hasAuthor`——三者齐备才算「有许可」。',
  '只有 `license:` 字段、但没有来源 URL 或作者名的，一律算**部分声明**，不计入 declared。',
  '',
  '## 结论',
  '',
  `- 技能全文：**${skills.length}** 篇；完整声明 **${declaredSkills.length}** 篇；部分声明 **${partial.length}** 篇；完全无声明 **${undeclared.length}** 篇。`,
  `- 技能自带资产：**${assets.length}** 个文件（${(manifest.summary.assetsBytes / 1048576).toFixed(2)} MB），其中 ${assetDeclared} 个挂在完整声明的技能名下；其余随原技能，许可状态与该技能一致。`,
  '- 插件自有代码（`lib/` `data/` `skills/` `references/` `scripts/` `docs/`）按根目录 MIT 分发。',
  '- 逐条五元组见 `knowledge/LICENSES.json`（license SPDX / source_url / author / snapshot_sha256 / redistribution_permission）。',
  '',
  '> 这份清单不构成许可授权：没有声明的条目，其权利仍属原作者，本包不主张任何权利，也无法替你取得授权。',
  '> 公开发布前请对无声明条目做三选一：补署名与许可、替换为自有文本、或从发布包中剔除。',
  '',
  '## 部分声明（有 license 或 author，但缺来源 URL 或作者）前 50 条',
  '',
  ...partial.slice(0, 50).map((s) => `- \`${s.path}\`：license=${s.license_raw ?? '—'}｜author=${s.author ?? '—'}｜source=${s.source_url ?? '—'}`),
  '',
  '## 完全无声明前 50 条',
  '',
  ...undeclared.slice(0, 50).map((s) => `- \`${s.path}\``),
  '',
];
writeFileSync(join(pkgRoot, 'docs', 'LICENSE-AUDIT.md'), `${md.join('\n')}\n`, 'utf8');
writeFileSync(
  join(pkgRoot, 'docs', 'LICENSE-AUDIT.json'),
  `${JSON.stringify({
    generatedAt,
    rule: manifest.rule,
    summary: manifest.summary,
    partial: partial.map((s) => ({ path: s.path, license_raw: s.license_raw, author: s.author, source_url: s.source_url })),
    undeclared: undeclared.map((s) => s.path),
  }, null, 2)}\n`,
  'utf8',
);

const pct = skills.length ? ((declaredSkills.length / skills.length) * 100).toFixed(1) : '0.0';
console.log(`skills ${skills.length}｜declared ${declaredSkills.length} (${pct}%)｜partial ${partial.length}｜undeclared ${undeclared.length}｜assets ${assets.length}`);
console.log('written: knowledge/LICENSES.json, docs/LICENSE-AUDIT.md, docs/LICENSE-AUDIT.json');
if (strict && declaredSkills.length < skills.length) {
  console.error(`--strict：${skills.length - declaredSkills.length} 篇语料缺完整许可声明`);
  process.exit(1);
}
