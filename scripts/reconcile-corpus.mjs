#!/usr/bin/env node
/**
 * reconcile-corpus.mjs · v5 语料/账本/能力卡对账（一次性数据修复，保留以便复现）
 *
 * 修四类问题（都是 v5 融合后 verify-package / verify-ledger 会报红的真实缺陷）：
 *
 * 1. 重复目录：融合时把已存在的 nature-proposal-writer（ideation/researchwrite）
 *    又按「新技能」写了一份到 writing/，两份字节完全相同 → 删掉 writing 那份
 *    （catalog 条目 + md + __assets + writing 账本条目），保留已有判定的那份。
 *
 * 2. 重名消歧改坏了 dir/slug：4.0.0 里两份同名技能靠 dir 后缀 __skillhub 区分，
 *    slug 指向真实资产目录（scientific-visualization-3 / docx-2）。v5 只应改 name
 *    （research_kb_read 按 name 命中），却把 dir/slug 一起改了 → 这里按 4.0.0 原值复原。
 *
 * 3. assets 计数与磁盘不一致：融合补齐了 35 个技能的文本资产，但 catalog 的
 *    files/bytes 还是旧值 → 全量按磁盘重算。
 *
 * 4. 新技能「fused 但 cards 为空」：8 个科研向新技能必须真的进能力卡，
 *    否则账本说融合了、能力卡里却找不到。这里把它们作为成员写进对应卡，
 *    并把卡 id 回填到账本条目。
 *
 * 另外：所有能力卡与账本的 version 统一到 package.json 的版本。
 *
 * 用法：node scripts/reconcile-corpus.mjs [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry-run');
const PKG_VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

const CATALOG = path.join(ROOT, 'knowledge', 'catalog.json');
const CAP_DIR = path.join(ROOT, 'data', 'capabilities');
const LEDGER_DIR = path.join(ROOT, 'data', 'ledger');

const log = (...a) => console.log(...a);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, v) => {
  if (DRY) return;
  fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n', 'utf8');
};

// ── 表 1：重名消歧后要复原的 dir / slug（name 保持 v5 的消歧名） ──────────────
const RENAME_FIX = {
  'scientific-visualization-v2': { dir: 'scientific-visualization__skillhub', slug: 'scientific-visualization-3' },
  'docx-v2': { dir: 'docx__skillhub', slug: 'docx-2' },
};

// ── 表 2：要删掉的重复技能（保留同内容的另一份） ────────────────────────────
const DROP_DUPLICATE = {
  domain: 'writing',
  dir: 'nature-proposal-writer',
  keepNote: '与 ideation/researchwrite（nature-proposal-writer）字节相同，保留已有判定的那份',
};

// ── 表 3：8 个科研向新技能的能力卡归属 ──────────────────────────────────────
// verdict ∈ {主用,补强,兜底,弃用}；best_at/limits/take 各 1–8 条、每条 2–40 字。
const FUSE = [
  {
    dir: 'nature-rockmech',
    cards: ['writing.journal-profile', 'writing.en-sci'],
    member: {
      verdict: '补强',
      best_at: ['岩石力学与采矿英文刊的稿件诊断', '目标期刊写作规范叠加层', '逐条给出改写理由与替换句'],
      limits: ['只覆盖 IJRMMS/RMRE/TUST 等岩石力学刊', '不是 Nature 系列，勿混用', '不含中文期刊体例'],
      take: ['期刊特定术语与句式清单', '改写必须给出理由的硬规矩'],
    },
  },
  {
    dir: 'academic-humanizer',
    cards: ['polish.deai', 'polish.en'],
    member: {
      verdict: '补强',
      best_at: ['学术语域的 AI 痕迹识别', '句法层模板句的拆解与替换', '论文与基金申请书通用'],
      limits: ['以英文与学术英语为主', '不给中文期刊体例细则', '不替代查重与事实核验'],
      take: ['去 AI 味的判定清单', '模板句与替换句对照表'],
    },
  },
  {
    dir: 'dhdna-profiler',
    cards: ['polish.voice'],
    member: {
      verdict: '补强',
      best_at: ['推理与写作模式画像', '改写前的写作习惯诊断', '给出可执行的风格调整项'],
      limits: ['探索性框架，不是测量工具', '不产出可直接投稿的句子', '画像结论需人工复核'],
      take: ['先画像后改写的顺序', '风格调整项要落到具体句式'],
    },
  },
  {
    dir: 'deeppapernote',
    cards: ['literature.close-read'],
    member: {
      verdict: '补强',
      best_at: ['单篇精读笔记的成稿结构', '写入 Obsidian 风格知识库', '要点按研究方向裁剪'],
      limits: ['依赖本地知识库目录约定', '不负责检索与筛选', '笔记质量取决于全文可得性'],
      take: ['笔记字段与命名约定', '精读必须落到可复用条目'],
    },
  },
  {
    dir: 'paper-glossary',
    cards: ['literature.close-read'],
    member: {
      verdict: '补强',
      best_at: ['从来源清单生成术语表', '术语与正文建立双向链接', '可复用术语笔记模板'],
      limits: ['只做术语层，不做综述', '依赖已有来源清单', '不核验术语定义真伪'],
      take: ['术语表字段与链接约定', '一术语一条目不合并'],
    },
  },
  {
    dir: 'organize-wiki',
    cards: ['literature.library'],
    member: {
      verdict: '补强',
      best_at: ['知识库域目录约定', '错放论文归位与撤销', 'papers 标签修正'],
      limits: ['只管本地库的目录与标签结构', '不改动论文正文与元数据', '批量移动前需确认'],
      take: ['目录约定与标签规范', '可撤销的批量操作原则'],
    },
  },
  {
    dir: 'research-memory',
    cards: ['literature.library'],
    member: {
      verdict: '补强',
      best_at: ['记录研究方向供精读裁剪', '研究记忆笔记的更新与回顾', '方向变更时保留历史'],
      limits: ['只记方向，不记结论', '不能替代系统综述与证据评价', '方向描述需人工确认'],
      take: ['方向笔记的字段与更新节奏', '精读前先读方向笔记'],
    },
  },
  {
    dir: 'iso-standards-readiness',
    cards: ['format.final-delivery'],
    member: {
      verdict: '补强',
      best_at: ['ISO 13485/14971/17025 就绪证据', '管理体系文件的结构化审查', '实验室能力认可材料清单'],
      limits: ['不代替认证机构审核', '只覆盖这三项标准', '不涉及临床数据合规'],
      take: ['就绪证据清单模板', '审查结论要落到条款号'],
    },
  },
];

// ── 表 4：能力卡列了同域成员、账本却没认领（v5 反向对账查出来的 3 处） ────────
// 用 catalog 的 name 定位（dir 可能带 __skillhub 之类的后缀，写死会找不到）。
const LEDGER_CLAIM_FIX = [
  { name: 'review-paper-light', card: 'review.convergence' },
  { name: 'aris-paper-writing', card: 'writing.claim-ledger' },
  { name: 'paper-writer', card: 'writing.claim-ledger' },
];

// ── 资产统计（与 verify-package 的口径一致） ────────────────────────────────
const ASSET_SKIP_DIR = new Set(['.git', 'node_modules', '__pycache__', '.cache', 'dist', 'build']);
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (ASSET_SKIP_DIR.has(name)) continue;
    const abs = path.join(dir, name);
    const st = fs.statSync(abs);
    if (st.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

function assetsOf(domain, slug) {
  const dir = path.join(ROOT, 'knowledge', 'skills', domain, `${slug}__assets`);
  if (!fs.existsSync(dir)) return null;
  const files = walk(dir);
  const bytes = files.reduce((s, f) => s + fs.statSync(f).size, 0);
  return { included: true, files: files.length, bytes };
}

// ── 1) catalog ─────────────────────────────────────────────────────────────
const catalog = readJson(CATALOG);
const before = catalog.length;
const changes = [];

// 1a. 删重复
const dropIdx = catalog.findIndex((c) => c.domain === DROP_DUPLICATE.domain && c.dir === DROP_DUPLICATE.dir);
if (dropIdx >= 0) {
  const dropped = catalog[dropIdx];
  catalog.splice(dropIdx, 1);
  const md = path.join(ROOT, 'knowledge', dropped.file);
  const assetsDir = path.join(ROOT, 'knowledge', 'skills', dropped.domain, `${dropped.slug}__assets`);
  changes.push(`删重复条目 ${dropped.domain}/${dropped.name}（${DROP_DUPLICATE.keepNote}）`);
  if (!DRY) {
    if (fs.existsSync(md)) fs.rmSync(md);
    if (fs.existsSync(assetsDir)) fs.rmSync(assetsDir, { recursive: true, force: true });
  }
}

// 1b. 复原重名消歧条目的 dir / slug
for (const entry of catalog) {
  const fix = RENAME_FIX[entry.name];
  if (!fix) continue;
  if (entry.dir !== fix.dir || entry.slug !== fix.slug) {
    changes.push(`复原 ${entry.name}：dir ${entry.dir}→${fix.dir}，slug ${entry.slug}→${fix.slug}（name 保持消歧名）`);
    entry.dir = fix.dir;
    entry.slug = fix.slug;
  }
}

// 1c. 兜底：slug 指向的资产目录不存在、但文件名对应的目录存在 → slug 跟文件名
for (const entry of catalog) {
  if (assetsOf(entry.domain, entry.slug)) continue;
  const fromFile = path.basename(entry.file).replace(/\.md$/i, '');
  if (fromFile !== entry.slug && assetsOf(entry.domain, fromFile)) {
    changes.push(`slug 修正 ${entry.domain}/${entry.name}：${entry.slug}→${fromFile}（磁盘资产目录以文件名为准）`);
    entry.slug = fromFile;
  }
}

// 1d. 全量重算 assets
let recomputed = 0;
for (const entry of catalog) {
  const a = assetsOf(entry.domain, entry.slug);
  const next = a ?? { included: false, files: 0, bytes: 0 };
  const cur = entry.assets ?? {};
  if (cur.included !== next.included || cur.files !== next.files || cur.bytes !== next.bytes) {
    recomputed++;
    entry.assets = next;
  }
}
changes.push(`assets 按磁盘重算：${recomputed} 条与旧值不同`);

// 1e. name 唯一性复核
const nameCount = new Map();
for (const c of catalog) nameCount.set(c.name, (nameCount.get(c.name) ?? 0) + 1);
const dupNames = [...nameCount.entries()].filter(([, n]) => n > 1);
if (dupNames.length) {
  log('⚠ 仍有重名（research_kb_read 只能命中一份）：' + dupNames.map(([n, k]) => `${n}×${k}`).join('、'));
} else {
  changes.push(`name 唯一性复核：${catalog.length} 条全部唯一`);
}

// 1f. dir 唯一性复核
const dirCount = new Map();
for (const c of catalog) dirCount.set(c.dir, (dirCount.get(c.dir) ?? 0) + 1);
const dupDirs = [...dirCount.entries()].filter(([, n]) => n > 1);
if (dupDirs.length) log('⚠ 仍有重复 dir：' + dupDirs.map(([d, k]) => `${d}×${k}`).join('、'));

writeJson(CATALOG, catalog);

// ── 2) 能力卡：写入新成员 + runbook + 版本 ─────────────────────────────────
const capDocs = new Map();
for (const f of fs.readdirSync(CAP_DIR).filter((x) => x.endsWith('.json')).sort()) {
  capDocs.set(f.replace(/\.json$/, ''), readJson(path.join(CAP_DIR, f)));
}

const RUNBOOK_BY_DOMAIN = {
  stats: { code: 'research_run', template: null, check: 'research_data_check' },
  figures: { code: 'research_run', template: null, check: 'research_output_check' },
  data: { code: 'research_run', template: null, check: 'research_data_check' },
  format: { code: null, template: null, check: 'research_output_check' },
  literature: { code: 'research_litsearch', template: null, check: 'research_doi_check' },
  writing: { code: null, template: null, check: 'research_gate' },
  polish: { code: null, template: null, check: 'research_gate' },
  review: { code: null, template: null, check: 'research_gate' },
  slides: { code: null, template: null, check: 'research_output_check' },
  ideation: null, // 纯判断类能力：没有可盲执行的机械步骤，runbook 显式为 null
};

let membersAdded = 0;
let runbooksSet = 0;
for (const [domain, doc] of capDocs) {
  doc.version = PKG_VERSION;
  for (const cap of doc.capabilities) {
    if (!('runbook' in cap)) {
      cap.runbook = RUNBOOK_BY_DOMAIN[domain] ?? null;
      runbooksSet++;
    }
  }
}

const cardIndex = new Map();
for (const [domain, doc] of capDocs) {
  for (const cap of doc.capabilities) cardIndex.set(cap.id, { domain, doc, cap });
}

for (const item of FUSE) {
  const entry = catalog.find((c) => c.dir === item.dir);
  if (!entry) { log(`⚠ 找不到技能 ${item.dir}，跳过融合`); continue; }
  for (const cardId of item.cards) {
    const target = cardIndex.get(cardId);
    if (!target) { log(`⚠ 找不到能力卡 ${cardId}`); continue; }
    const existing = target.cap.members.find((m) => m.skill === entry.name);
    if (existing) {
      // 幂等：成员已在就按最新表更新内容（改文案不需要手工回滚）
      const next = { skill: entry.name, ...item.member };
      if (JSON.stringify(existing) !== JSON.stringify(next)) {
        Object.assign(existing, next);
        changes.push(`能力卡 ${cardId} 更新成员 ${entry.name} 的文案`);
      }
      continue;
    }
    if (target.cap.members.length >= 6) {
      log(`⚠ ${cardId} 成员已满 6 个，${entry.name} 放不进去——需要先拆分该卡`);
      continue;
    }
    target.cap.members.push({ skill: entry.name, ...item.member });
    membersAdded++;
    changes.push(`能力卡 ${cardId} 加入成员 ${entry.name}（${item.member.verdict}）`);
  }
}

for (const [domain, doc] of capDocs) writeJson(path.join(CAP_DIR, `${domain}.json`), doc);

// ── 3) 账本：删重复条目 + 回填 cards + 版本 ────────────────────────────────
const ledgerDocs = new Map();
for (const f of fs.readdirSync(LEDGER_DIR).filter((x) => x.endsWith('.json')).sort()) {
  ledgerDocs.set(f.replace(/\.json$/, ''), readJson(path.join(LEDGER_DIR, f)));
}

for (const [domain, doc] of ledgerDocs) {
  doc.version = PKG_VERSION;
  const before2 = doc.entries.length;
  doc.entries = doc.entries.filter((e) => !(domain === DROP_DUPLICATE.domain && e.dir === DROP_DUPLICATE.dir));
  if (doc.entries.length !== before2) changes.push(`账本 ${domain}.json 删掉重复条目 ${DROP_DUPLICATE.dir}`);
}

let cardsFilled = 0;
for (const item of FUSE) {
  for (const [, doc] of ledgerDocs) {
    for (const e of doc.entries) {
      if (e.dir !== item.dir) continue;
      if (JSON.stringify(e.cards ?? []) !== JSON.stringify(item.cards)) {
        e.cards = item.cards;
        cardsFilled++;
        changes.push(`账本条目 ${item.dir} 的 cards 回填为 ${item.cards.join('、')}`);
      }
    }
  }
}

// 反向对账查出的「卡里有、账本没认领」：把卡 id 补进对应账本条目
for (const fix of LEDGER_CLAIM_FIX) {
  const cat = catalog.find((c) => c.name === fix.name);
  if (!cat) { log(`⚠ catalog 里找不到 ${fix.name}，跳过补认领`); continue; }
  let done = false;
  for (const [domain, doc] of ledgerDocs) {
    for (const e of doc.entries) {
      if (e.dir !== cat.dir) continue;
      const cards = Array.isArray(e.cards) ? e.cards : [];
      if (!cards.includes(fix.card)) {
        e.cards = [...cards, fix.card];
        cardsFilled++;
        changes.push(`账本 ${domain}.json 的 ${fix.name}（${cat.dir}）补认领 ${fix.card}`);
      }
      done = true;
    }
  }
  if (!done) log(`⚠ 账本里找不到 ${fix.name}（dir=${cat.dir}）`);
}

for (const [domain, doc] of ledgerDocs) writeJson(path.join(LEDGER_DIR, `${domain}.json`), doc);

// ── 报告 ───────────────────────────────────────────────────────────────────
log(`reconcile-corpus${DRY ? '（dry-run）' : ''}`);
log(`  catalog：${before} → ${catalog.length} 条`);
log(`  能力卡：新增成员 ${membersAdded} 个，runbook 补齐 ${runbooksSet} 张，版本统一 ${PKG_VERSION}`);
log(`  账本：cards 回填 ${cardsFilled} 条，版本统一 ${PKG_VERSION}`);
for (const c of changes) log('  · ' + c);
