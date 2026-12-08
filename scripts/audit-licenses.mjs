#!/usr/bin/env node
/**
 * 语料许可审计（v4，评审 10）。
 *
 * 背景：knowledge/skills/ 下 551 篇技能全文与 2,593 个资产来自作者的本地技能集合，
 * 当前无逐篇许可声明、无来源 URL。MIT 只覆盖插件代码，不覆盖这批语料。
 * 这个脚本不"补全"许可（无法凭空知道原作者），它做的是：
 *   1) 逐篇扫描 frontmatter / 首屏是否带 license、source、author 字段；
 *   2) 统计"有声明/无声明"数量，输出机器可读清单，供发布前替换或补署名；
 *   3) 生成 docs/LICENSE-AUDIT.md，让风险可见而不是隐式。
 *
 * 用法：node scripts/audit-licenses.mjs [--strict]
 *   --strict：存在未声明许可的条目时退出码 1（CI 用；发布前可临时放行）
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const skillsRoot = join(pkgRoot, 'knowledge', 'skills');
const strict = process.argv.includes('--strict');

const LICENSE_KEYS = /^(license|licence|spdx|source|source_url|upstream|author|author_url|copyright)\s*:/i;

function collect(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name.endsWith('__assets')) {
        const files = [];
        const walk = (d) => {
          for (const n of readdirSync(d)) {
            const q = join(d, n);
            if (statSync(q).isDirectory()) walk(q);
            else files.push(q);
          }
        };
        walk(p);
        out.push({ kind: 'asset', path: p, files: files.length, declared: 0 });
        continue;
      }
      collect(p, out);
    } else if (name.endsWith('.md')) {
      out.push({ kind: 'skill', path: p });
    }
  }
  return out;
}

function declarations(text) {
  const head = text.slice(0, 2000);
  const hits = [];
  for (const line of head.split(/\r?\n/)) if (LICENSE_KEYS.test(line.trim())) hits.push(line.trim().slice(0, 160));
  return hits;
}

const entries = collect(skillsRoot);
const skills = entries.filter((e) => e.kind === 'skill');
const assets = entries.filter((e) => e.kind === 'asset');

let declared = 0;
const missing = [];
for (const s of skills) {
  const text = readFileSync(s.path, 'utf8');
  const hits = declarations(text);
  s.declared = hits.length > 0;
  s.hits = hits;
  if (s.declared) declared += 1;
  else missing.push(relative(pkgRoot, s.path));
}

const total = skills.length;
const pct = total ? ((declared / total) * 100).toFixed(1) : '0.0';
const lines = [
  '# 语料许可审计（自动生成）',
  '',
  `生成命令：\`node scripts/audit-licenses.mjs\`｜生成时间：${new Date().toISOString()}`,
  '',
  '## 结论',
  '',
  `- 技能全文：**${total}** 篇；带许可/来源声明 **${declared}** 篇（${pct}%）；**无声明 ${missing.length}** 篇。`,
  `- 技能自带资产：**${assets.length}** 组（脚本/模板/参考），随技能一并分发，许可随原技能。`,
  `- 插件自有代码（\`lib/\` \`data/\` \`skills/\` \`references/\` \`scripts/\` \`docs/\`）按根目录 MIT 分发。`,
  '',
  '> 这份清单不构成许可授权：没有声明的条目，其权利仍属原作者，本包不主张任何权利，也无法替你取得授权。',
  '> 公开发布前请对无声明条目做三选一：补署名与许可、替换为自有文本、或从发布包中剔除。',
  '',
  '## 无声明条目（前 200 条，全量见脚本输出 JSON）',
  '',
  ...missing.slice(0, 200).map((p) => `- \`${p}\``),
  '',
  '## 有声明条目',
  '',
  ...skills
    .filter((s) => s.declared)
    .slice(0, 200)
    .map((s) => `- \`${relative(pkgRoot, s.path)}\`：${s.hits.join('；') || '（声明字段为空）'}`),
  '',
];

writeFileSync(join(pkgRoot, 'docs', 'LICENSE-AUDIT.md'), `${lines.join('\n')}\n`, 'utf8');
writeFileSync(
  join(pkgRoot, 'docs', 'LICENSE-AUDIT.json'),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), total, declared, missing: missing.length, missingList: missing }, null, 2)}\n`,
  'utf8',
);

console.log(`skills: ${total}｜declared: ${declared} (${pct}%)｜missing: ${missing.length}｜assets groups: ${assets.length}`);
console.log('written: docs/LICENSE-AUDIT.md, docs/LICENSE-AUDIT.json');
if (strict && missing.length) {
  console.error(`--strict：${missing.length} 篇技能没有许可/来源声明，发布前需处理`);
  process.exit(1);
}
