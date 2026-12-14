#!/usr/bin/env node
/**
 * 规则冲突扫描（专家改动十的验证脚本）。
 *
 * 背景：SOP 里同一件事出现过两套说法（I² 决定模型、MR 的 p 阈值、综述字数、R-only、全角标点），
 * 模型读到哪份就按哪份做，结果是「同一插件两套标准」。这个脚本不判断医学对错，
 * 只做一件事：同一规则关键词出现两种不同表述（或仍留着已判定为无出处的精确数字）就告警。
 *
 * 扫描范围：skills 目录下全部 .md、references 目录下全部 .md、data/gates.json（按文本扫）。
 * 带 `<!-- legacy -->` 的行跳过（历史快照）。
 *
 * 用法：node scripts/check-conflicts.mjs [--json]
 * 退出码：0 = 零告警；1 = 有告警。
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const asJson = process.argv.includes('--json');

/** 规则表：forbidden 命中即告警；required 全文至少出现一次，否则告警。 */
const RULES = [
  {
    id: 'i2-model-choice',
    topic: 'I² 是否用于模型选择',
    forbidden: [
      { re: /I²\s*[≤<>=]\s*\d+\s*%?\s*(?:固定|随机)/, why: 'I² 阈值不得决定固定/随机效应模型' },
      { re: /I²\s*>\s*50%\s*(?:固定|随机)/, why: 'I²>50% 不得直接切换模型' },
    ],
    required: [{ re: /不用于模型选择/, why: '必须写明 I² 只作异质性描述' }],
  },
  {
    id: 'mr-p-threshold',
    topic: 'MR 工具变量 p 阈值',
    forbidden: [
      { re: /1e-5/, why: '1e-5 只能作为探索性阈值且必须在同一行标注', unless: /探索/ },
    ],
    required: [{ re: /5e-8/, why: '默认阈值 5e-8 必须出现' }],
  },
  {
    id: 'r-only',
    topic: '推断统计用哪个解释器',
    forbidden: [{ re: /统计一律用 R/, why: '「一律用 R」与「Python 只做绘图/预处理」口径冲突，改为「推断统计必须用 R」' }],
    required: [{ re: /推断统计必须用 R/, why: '统一口径必须出现' }],
  },
  {
    id: 'punctuation',
    topic: '全角标点与半角例外',
    forbidden: [{ re: /括号、书名号、引号一律全角/, why: '括号必须写明引用编号方括号的半角例外' }],
    required: [{ re: /引用编号[^\n]{0,40}半角/, why: '例外白名单必须出现' }],
  },
  {
    id: 'acmg-penetrance',
    topic: 'ACMG 外显率',
    forbidden: [{ re: /外显率[^。\n]{0,12}约\s*\d+\s*%/, why: '外显率不得写死百分率' }],
    required: [{ re: /外显率不写死百分率|按具体位点与人群查/, why: '必须写明按位点与人群查规范' }],
  },
  {
    id: 'unit-conversion',
    topic: 'mg/dL → mmol/L 换算系数',
    forbidden: [{ re: /mmol\/L\s*除以\s*18(?!\.0)/, why: '换算必须按待测物分子量，不能只给一个系数' }],
    required: [{ re: /分子量/, why: '必须写明按待测物分子量换算' }],
  },
  {
    id: 'unsourced-percent',
    topic: '无出处的精确百分比',
    forbidden: [
      { re: /实测高估\s*\d+\s*%/, why: '无出处的精确数字必须删除或标注为示例数值' },
      { re: /混池\s*\d+\s*[–-]\s*\d+\s*%/, why: '无出处的精确数字必须删除或标注为示例数值' },
      { re: /高估\s*71\s*%/, why: '无出处的精确数字必须删除或标注为示例数值' },
    ],
    required: [],
  },
];

/** 方差型规则：同一主题出现两套数值即告警。 */
const VARIANCE_RULES = [
  {
    id: 'review-word-count',
    topic: '中文综述字数区间',
    re: /中文综述[^。\n]{0,16}?(\d{3,5})\s*[～~–-]\s*(\d{3,5})\s*字/g,
  },
];

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

function targets() {
  const files = [];
  files.push(...walk(join(ROOT, 'skills')).filter((f) => f.endsWith('.md')));
  files.push(...walk(join(ROOT, 'references')).filter((f) => f.endsWith('.md')));
  // v5 改动十一：完整协议移到了 knowledge/sop/，规则文本也要一起扫，否则瘦身后会漏检
  files.push(...walk(join(ROOT, 'knowledge', 'sop')).filter((f) => f.endsWith('.md')));
  const gates = join(ROOT, 'data', 'gates.json');
  if (existsSync(gates)) files.push(gates);
  return files;
}

const warnings = [];
const corpus = targets().map((abs) => {
  const text = readFileSync(abs, 'utf8');
  return { abs, rel: relative(ROOT, abs).replace(/\\/g, '/'), lines: text.split(/\r?\n/), text };
});

for (const rule of RULES) {
  for (const { rel, lines } of corpus) {
    lines.forEach((line, i) => {
      if (line.includes('<!-- legacy -->')) return;
      for (const f of rule.forbidden) {
        if (!f.re.test(line)) continue;
        if (f.unless && f.unless.test(line)) continue;
        warnings.push({
          rule: rule.id,
          topic: rule.topic,
          where: `${rel}:${i + 1}`,
          why: f.why,
          snippet: line.trim().slice(0, 100),
        });
      }
    });
  }
  for (const r of rule.required) {
    const hit = corpus.some((c) => r.re.test(c.text));
    if (!hit) {
      warnings.push({
        rule: rule.id,
        topic: rule.topic,
        where: '(全文)',
        why: `缺少统一口径：${r.why}`,
        snippet: String(r.re),
      });
    }
  }
}

for (const rule of VARIANCE_RULES) {
  const seen = new Map();
  for (const { rel, text } of corpus) {
    const re = new RegExp(rule.re.source, rule.re.flags);
    let m;
    while ((m = re.exec(text)) !== null) {
      const key = `${m[1]}～${m[2]}`;
      if (!seen.has(key)) seen.set(key, new Set());
      seen.get(key).add(rel);
      if (m.index === re.lastIndex) re.lastIndex += 1;
    }
  }
  if (seen.size > 1) {
    warnings.push({
      rule: rule.id,
      topic: rule.topic,
      where: [...seen.entries()].map(([k, v]) => `${k}（${[...v].join('、')}）`).join(' ｜ '),
      why: '同一主题出现两套数值',
      snippet: '',
    });
  }
}

if (asJson) {
  console.log(JSON.stringify({ warnings, count: warnings.length }, null, 2));
} else {
  console.log(`规则冲突扫描：${corpus.length} 个文件，${RULES.length + VARIANCE_RULES.length} 条规则`);
  if (warnings.length === 0) {
    console.log('结果：零告警');
  } else {
    for (const w of warnings) {
      console.log(`  ! [${w.rule}] ${w.topic} — ${w.where}`);
      console.log(`      ${w.why}`);
      if (w.snippet) console.log(`      → ${w.snippet}`);
    }
    console.log(`结果：${warnings.length} 条告警`);
  }
}

process.exitCode = warnings.length === 0 ? 0 : 1;
