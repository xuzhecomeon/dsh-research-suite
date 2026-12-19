/**
 * dsh-research-suite v3 · core
 *
 * 负责三件事，全部零宿主依赖（只用 node:fs / node:path）：
 *   1) 打开插件自带的知识层：577 个源技能索引（含兄弟资产）、11 个能力域能力卡 + toolbox 索引桶、references 规范、门禁数据。
 *   2) 能力匹配：把用户原话映射到「能力卡」（不是映射到某个技能）。
 *   3) 安全读取与机械自检：越界路径拒绝；标点/引用/套话/单位等可机械判定的问题直接给计数。
 */

import fs from 'node:fs';
import path from 'node:path';

const SKILL_FILE_RE = /^\d\d_.*\.md$/;
// references/ 用的是连字符（01-format-zh-cn.md），与技能索引的下划线命名不是同一套规则。
const REFERENCE_FILE_RE = /^\d\d-[^/\\]+\.md$/;
const CJK_RE = /[\u3400-\u9fff]/;

function readJson(file) {
  // 容忍 BOM：队友/编辑器保存的 JSON 常带 U+FEFF，JSON.parse 会直接抛错。
  const raw = fs.readFileSync(file, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

function isDir(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function listMarkdown(dir) {
  if (!isDir(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((n) => n.endsWith('.md'))
    .sort();
}

function firstHeading(file) {
  try {
    const text = fs.readFileSync(file, 'utf8');
    const m = text.match(/^#\s+(.+)$/m);
    return m ? m[1].trim() : path.basename(file, '.md');
  } catch {
    return path.basename(file, '.md');
  }
}

/** 中文按二元组切、英文按词切，得到用于粗匹配的 token 集。 */
export function tokenize(text) {
  const out = new Set();
  const lower = String(text ?? '').toLowerCase();
  for (const m of lower.matchAll(/[a-z][a-z0-9+#.-]{1,}/g)) {
    if (m[0].length >= 2) out.add(m[0]);
  }
  for (const seg of lower.split(/[^\u3400-\u9fff]+/)) {
    if (!seg) continue;
    if (seg.length === 1) continue;
    for (let i = 0; i + 2 <= seg.length; i++) out.add(seg.slice(i, i + 2));
  }
  return out;
}

function overlap(tokens, text) {
  if (!tokens.size) return 0;
  const hay = String(text ?? '').toLowerCase();
  let hit = 0;
  for (const t of tokens) if (hay.includes(t)) hit++;
  return hit;
}

/** 中文语境里的半角标点、套话、绝对化措辞、单位空格、文言虚词等可机械判定的清单。
 * v5（改动六）：原来这里有 4 条带「字面省略号」的短语（'不仅……而且' 等），
 * 而 `masked.indexOf(p)` 要的是字面量——真实文本里几乎不会有人打两个 U+2026，
 * 这几条规则等于永远不会触发。带省略号的改写成 AI_PATTERNS 正则，纯字符串项留在这里。 */
const AI_PHRASES = [
  '值得注意的是', '综上所述', '总而言之', '众所周知', '毋庸置疑', '不言而喻',
  '至关重要', '举足轻重', '日益凸显', '不断深入', '蓬勃发展', '方兴未艾',
  '在当今社会', '具有重要的现实意义',
  '奠定了坚实的基础', '发挥着不可替代的作用',
];

/** 跨词套话：中间是可变成分的句式，用正则才能命中真实文本。 */
const AI_PATTERNS = [
  /不仅[^。；\n]{1,24}而且/,
  /随着[^。；\n]{1,16}的发展/,
  /为[^。；\n]{1,24}提供了新的思路/,
];

const ABSOLUTE_WORDS = ['首次', '从未', '完全', '必然', '彻底', '唯一', '绝对', '无可争议', '最高', '最优'];

// 断言性极限词：只有真的在给结论时才可疑，所以在语境里判断（见 checkText 的 absolute 分支）。
const ABSOLUTE_CLAIM_WORDS = ['最佳', '最优', '最强', '最差', '史无前例', '填补空白', '首创', '独一无二', '无可替代'];

const CLASSICAL_SINGLE = ['盖', '矣', '焉', '岂'];
const CLASSICAL_MULTI = ['然则', '之于', '之谓'];
// 「所谓/亦/故/夫」在学术书面语里合法存在（「所谓选择偏倚，是指…」「亦应」「故本研究」），
// 专家实测把它们当文言虚词报出来全是误报，因此降为提示级、且默认不计入问题数。
const CLASSICAL_SOFT = ['所谓', '亦', '故', '夫'];

const HALF_WIDTH = [',', '.', ';', ':', '?', '!', '(', ')', '"'];

function nearbyCjk(text, i) {
  const prev = text[i - 1] ?? '';
  const next = text[i + 1] ?? '';
  return CJK_RE.test(prev) || CJK_RE.test(next);
}

/**
 * v4.2（C-2）：4.1.0 每报一处问题都把正文从头数一遍换行——10 万字稿子上千条 finding 是 O(n²)。
 * 这里缓存最近一份正文的换行起点，改用二分定位，检查器在大稿上从秒级抖动降到毫秒级。
 */
let LINE_CACHE_TEXT = null;
let LINE_CACHE_STARTS = null;

function lineStarts(text) {
  if (LINE_CACHE_TEXT === text && LINE_CACHE_STARTS) return LINE_CACHE_STARTS;
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  LINE_CACHE_TEXT = text;
  LINE_CACHE_STARTS = starts;
  return starts;
}

function lineOf(text, index) {
  const starts = lineStarts(text);
  const at = Math.max(0, Math.min(index, text.length));
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= at) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

/**
 * 机械检查：只报「能用规则判定」的问题，判不了的（逻辑、证据、创新性）不在这里冒充判断。
 * 返回 { counts, findings[] }，findings 每条形如 { rule, line, snippet, hint }
 */
export function checkText(text) {
  const findings = [];
  const src = String(text ?? '');

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (!HALF_WIDTH.includes(ch)) continue;
    // 英文句子里、公式/DOI/URL 里的半角符号是合法的：左右两侧都是 ASCII 就跳过（v3.1 起）。
    if (isAsciiNeighbor(src, i)) continue;
    if (ch === '(' || ch === ')') {
      if (nearbyCjk(src, i)) {
        findings.push({ rule: '半角括号', level: 'error', line: lineOf(src, i), snippet: src.slice(Math.max(0, i - 8), i + 8), hint: '中文语境改用全角（）' });
      }
      continue;
    }
    if (ch === '"') {
      if (nearbyCjk(src, i)) {
        findings.push({ rule: '半角直引号', level: 'error', line: lineOf(src, i), snippet: src.slice(Math.max(0, i - 8), i + 8), hint: '改用「」或全角引号' });
      }
      continue;
    }
    if (nearbyCjk(src, i)) {
      findings.push({ rule: '半角标点', level: 'error', line: lineOf(src, i), snippet: src.slice(Math.max(0, i - 8), i + 8), hint: '中文语境改用全角标点' });
    }
  }

  // 白名单遮罩：命中白名单短语的位置替换成等长占位符，索引不变，
  // 这样「完全缓解」里的「完全」、「覆盖」里的「盖」不会再被当成问题（专家实测的核心误报）。
  const masked = maskWhitelisted(src);

  for (const p of AI_PHRASES) {
    let idx = masked.indexOf(p);
    while (idx >= 0) {
      findings.push({ rule: 'AI 套话', level: 'warn', line: lineOf(src, idx), snippet: p, hint: '删掉或换成具体陈述' });
      idx = masked.indexOf(p, idx + p.length);
    }
  }

  // v5：跨词套话走正则（原来那几条带字面省略号的规则永远命不中）
  for (const re of AI_PATTERNS) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m;
    while ((m = g.exec(masked)) !== null) {
      findings.push({ rule: 'AI 套话', level: 'warn', line: lineOf(src, m.index), snippet: m[0], hint: '删掉或换成具体陈述' });
      if (m.index === g.lastIndex) g.lastIndex += 1;
    }
  }

  for (const w of [...ABSOLUTE_WORDS, ...ABSOLUTE_CLAIM_WORDS]) {
    const isClaimWord = ABSOLUTE_CLAIM_WORDS.includes(w);
    let idx = masked.indexOf(w);
    while (idx >= 0) {
      // 极限词只有在「给结论」的语境才报：同一分句里带 P 值/显著性表述的，才是主张；
      // 单纯出现在方法或结果描述里（「最佳截断值」）降为提示。
      const clause = clauseAround(src, idx);
      const claimish = /P\s*[<>=]|显著|优于|提高|降低|改善|证实|表明|优于|胜于|优于/.test(clause);
      findings.push({
        rule: '绝对化措辞',
        level: isClaimWord && claimish ? 'warn' : 'info',
        line: lineOf(src, idx),
        snippet: src.slice(Math.max(0, idx - 10), idx + 10),
        hint: isClaimWord && claimish ? '结论里出现极限词，改为可证伪的限定表述' : '提示：确认这是否是给结论；白名单术语（完全缓解/首次给药等）已自动跳过',
      });
      idx = masked.indexOf(w, idx + w.length);
    }
  }

  // 单字文言虚词只在句首/标点后命中，且不落在「覆盖/涵盖/遮盖」这类常用词里（已由遮罩保证）。
  for (const w of CLASSICAL_SINGLE) {
    let idx = masked.indexOf(w);
    while (idx >= 0) {
      const prev = masked[idx - 1] ?? '';
      const atClauseStart = idx === 0 || /[。；：！？\n，、（）]/.test(prev);
      if (atClauseStart) {
        findings.push({ rule: '文言虚词', level: 'warn', line: lineOf(src, idx), snippet: src.slice(Math.max(0, idx - 8), idx + 8), hint: '学术书面语不用「盖/矣/焉/岂」这类文言发语词' });
      }
      idx = masked.indexOf(w, idx + w.length);
    }
  }

  for (const w of CLASSICAL_MULTI) {
    let idx = masked.indexOf(w);
    while (idx >= 0) {
      findings.push({ rule: '文言虚词', level: 'warn', line: lineOf(src, idx), snippet: src.slice(Math.max(0, idx - 8), idx + 8), hint: '学术书面语不用文言句式' });
      idx = masked.indexOf(w, idx + w.length);
    }
  }

  // 「所谓/亦/故/夫」在现代学术书面语里是合法用法，只做提示，不计入问题数。
  for (const w of CLASSICAL_SOFT) {
    let idx = masked.indexOf(w);
    let n = 0;
    while (idx >= 0 && n < 5) {
      findings.push({ rule: '文言腔提示（低置信）', level: 'info', line: lineOf(src, idx), snippet: src.slice(Math.max(0, idx - 8), idx + 8), hint: '「所谓X，是指…」属正常学术写法；仅在读起来像古文时才改' });
      idx = masked.indexOf(w, idx + w.length);
      n++;
    }
  }

  const plainCites = [...src.matchAll(/\[\d+(?:[-,]\d+)*\]/g)].map((m) => m[0]);
  if (plainCites.length) {
    findings.push({
      rule: '引用编号上标待确认',
      level: 'info',
      line: 0,
      snippet: plainCites.slice(0, 10).join(' '),
      hint: `纯文本无法判断是否上标；中文期刊要求 ${plainCites.length} 处编号为上标，交付前逐处确认（本工具不做判断）`,
    });
  }

  const unitMiss = src.match(/(?<=\d)(?:mg|ml|mL|kg|cm|mm|min|mmHg|mol|mmol|μg|ng|IU)(?![a-zA-Z])/g);
  if (unitMiss) {
    findings.push({ rule: '数值与单位缺空格', level: 'info', line: 0, snippet: [...new Set(unitMiss)].slice(0, 10).join(' '), hint: '写作 5 mg/kg、37 ℃' });
  }

  const counts = {};
  // v4.2（C-2）：finding 无上限时，一份格式稀烂的稿子能把返回体和上下文一起撑爆。
  // 保底 2000 条（够定位问题分布），超出部分只计数不分条。
  const MAX_FINDINGS = 2000;
  const dropped = Math.max(0, findings.length - MAX_FINDINGS);
  const kept = dropped ? findings.slice(0, MAX_FINDINGS) : findings;

  const summary = { error: 0, warn: 0, info: 0 };
  for (const f of findings) {
    counts[f.rule] = (counts[f.rule] ?? 0) + 1;
    summary[f.level ?? 'info'] = (summary[f.level ?? 'info'] ?? 0) + 1;
  }
  if (dropped) {
    kept.push({
      rule: 'findings_truncated',
      level: 'info',
      line: 0,
      snippet: '',
      hint: `问题总数 ${findings.length}，只逐条列出前 ${MAX_FINDINGS} 条；建议先修前几条同类问题再重跑`,
    });
  }
  // total 只算「确实要改」的两档：error（规范硬伤）与 warn（高置信）；info 是提示，不算问题数。
  return { counts, findings: kept, total: summary.error + summary.warn, summary };
}

// ---------- v3.1 识别层：白名单、匹配规则（参数都在 data/ 下的 JSON 里，可调可测） ----------

function loadJsonUrl(url, fallback) {
  try {
    const raw = fs.readFileSync(url, 'utf8');
    const clean = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
    return JSON.parse(clean);
  } catch {
    return fallback;
  }
}

const GATE_WHITELIST = loadJsonUrl(new URL('../data/gate-whitelist.json', import.meta.url), {
  absoluteWhitelist: [],
  classicalCompoundWhitelist: [],
});

const MATCH_RULES = loadJsonUrl(new URL('../data/match-rules.json', import.meta.url), {
  floor: 26,
  strongFloor: 15,
  margin: 6,
  stopSegments: [],
  stopTokens: [],
  researchCues: [],
  negativePatterns: [],
  cues: [],
  ambiguous: [],
});

// v5（改动七）：意图槽位层单独放一个文件——它是一套独立的判据（动词 + 宾语 + 槽位），
// 与 match-rules.json 的词表性质不同，混在一起既难读也难单独评测。
// 放在 data/intent-patterns.json，读取失败时按「没有意图层」处理，不影响原有路由。
const INTENT_RULES = loadJsonUrl(new URL('../data/intent-patterns.json', import.meta.url), {
  intentPatterns: [],
});
MATCH_RULES.intentPatterns = Array.isArray(INTENT_RULES.intentPatterns) ? INTENT_RULES.intentPatterns : [];

function isAsciiNeighbor(text, i) {
  const ascii = (c) => c !== '' && c.charCodeAt(0) < 128;
  return ascii(text[i - 1] ?? '') && ascii(text[i + 1] ?? '');
}

/** 把白名单短语整段替换成等长占位符：长度不变，索引可复用，误报直接消失。 */
function maskWhitelisted(src) {
  const phrases = [...(GATE_WHITELIST.absoluteWhitelist ?? []), ...(GATE_WHITELIST.classicalCompoundWhitelist ?? [])]
    .filter((p) => typeof p === 'string' && p.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (!phrases.length) return src;
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  try {
    return src.replace(new RegExp(escaped.join('|'), 'g'), (m) => '□'.repeat(m.length));
  } catch {
    return src;
  }
}

/** 取命中位置所在的分句（±40 字），用来判断极限词是不是在给结论。 */
function clauseAround(src, idx) {
  const marks = ['。', '；', '\n', '！', '？'];
  let start = 0;
  for (const ch of marks) start = Math.max(start, src.lastIndexOf(ch, idx - 1) + 1);
  let end = src.length;
  for (const ch of marks) {
    const at = src.indexOf(ch, idx);
    if (at >= 0 && at < end) end = at;
  }
  return src.slice(start, Math.min(src.length, end + 1));
}

/**
 * v3.1 匹配：先判「这是不是科研任务」，再算分；分数不到门槛就明说认不出，不给候选。
 * 返回 { matches, candidates, takeover, confidence, score, gap, reason, negative, cueHits, researchCues, ambiguous, domain }
 * matches 为空 = 不接管（这正是专家要求的「认不出就不接管」闸门）。
 */
function normalizeKey(input) {
  return String(input ?? '')
    .toLowerCase()
    .replace(/[\uff01-\uff5a]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[\s\u3000]/g, '')
    .replace(/[^0-9a-z\u3400-\u9fff]/g, '');
}

// ---------- v3.2 检索式识别层：能力卡全文 BM25 + accept/ask/reject 三出口 ----------
// 为什么换掉 v3.1 的「triggers 字面命中 + cues 正则」：
// 1) 能力卡的 triggers 是长句，用户换一种说法就整句落空，只能退化到片段匹配；
// 2) cues 把口语说法硬绑到单张卡上，表达多样性是开放的，规则表只会越补越长；
// 3) 阈值闸门治不了「候选生成不足」，只能压掉误接管、同时也压掉召回。
// 现在：把每张卡的 label / triggers / summary / protocol / decide / outputs 拼成检索文档，
// 建倒排索引算 BM25（字段加权 + 文档长度归一化）；口语差异靠「同义归一表」处理，只归一不绑卡。
const SIGNAL_MIN = 2; // 接管前至少要有的科研信号数
const BM25_K1 = 1.2;
const BM25_B = 0.75;
const FIELD_WEIGHTS = { label: 3, triggers: 2.5, summary: 1.5, protocol: 1, decide: 1, outputs: 1 };
const CARD_INDEX_CACHE = new WeakMap();

function addDocField(tf, text, weight) {
  let len = 0;
  for (const tok of tokenize(String(text ?? ''))) {
    tf.set(tok, (tf.get(tok) ?? 0) + weight);
    len += weight;
  }
  return len;
}

function getCardIndex(caps) {
  const cached = CARD_INDEX_CACHE.get(caps);
  if (cached) return cached;
  const docs = [];
  const df = new Map();
  let totalLen = 0;
  for (const cap of caps) {
    const tf = new Map();
    let len = 0;
    len += addDocField(tf, cap.label, FIELD_WEIGHTS.label);
    for (const t of cap.triggers ?? []) len += addDocField(tf, t, FIELD_WEIGHTS.triggers);
    len += addDocField(tf, cap.summary, FIELD_WEIGHTS.summary);
    for (const step of cap.protocol ?? []) {
      len += addDocField(tf, step.do, FIELD_WEIGHTS.protocol);
      len += addDocField(tf, step.when, FIELD_WEIGHTS.protocol);
    }
    for (const d of cap.decide ?? []) {
      len += addDocField(tf, d.when, FIELD_WEIGHTS.decide);
      len += addDocField(tf, d.use, FIELD_WEIGHTS.decide);
    }
    for (const o of cap.outputs ?? []) len += addDocField(tf, o, FIELD_WEIGHTS.outputs);
    for (const tok of tf.keys()) df.set(tok, (df.get(tok) ?? 0) + 1);
    totalLen += len;
    docs.push({ cap, tf, len });
  }
  const N = Math.max(1, docs.length);
  const avgLen = totalLen / N || 1;
  const idf = new Map();
  for (const [tok, n] of df) idf.set(tok, Math.log(1 + (N - n + 0.5) / (n + 0.5)));
  const built = { docs, df, idf, avgLen, N };
  CARD_INDEX_CACHE.set(caps, built);
  return built;
}

// 同义归一：把口语说法归一成领域用词，归一后的词照常走 BM25，可被多张卡共享，
// 不会像 cues 那样一条正则独占绑定到某张卡。
function expandQuery(text) {
  const lower = String(text ?? '').toLowerCase();
  const extra = [];
  for (const syn of MATCH_RULES.synonyms ?? []) {
    for (const from of syn.from ?? []) {
      const f = String(from ?? '').toLowerCase();
      if (f && lower.includes(f)) {
        extra.push(syn.to);
        break;
      }
    }
  }
  return extra.join(' ');
}

function countHits(text, words) {
  const lower = String(text ?? '').toLowerCase();
  const hit = [];
  for (const w of words ?? []) {
    const s = String(w ?? '').toLowerCase();
    if (s && lower.includes(s)) hit.push(String(w));
  }
  return hit;
}

/**
 * v3.2 匹配：BM25 检索 + 三出口。返回
 * { route:'takeover'|'ask'|'reject', takeover, confidence, matches, candidates, ask, reason,
 *   score, gap, marginRatio, negative:[{category,why}], researchSignal, cues, ambiguous, notes, domain, hits }
 * 出口语义（评审要求）：
 *   takeover —— 相关度够且明显领先（score≥accept.score 且 marginRatio≥accept.marginRatio）
 *   ask      —— 相关度够但拉不开（或只到 ask.score），给出两张候选 + 一句二选一提问
 *   reject   —— 不像科研任务（命中非科研模式且科研线索 < 2），或相关度低于 ask 门槛
 */
function resolveAffinity(text, table) {
  const out = [];
  for (const rule of table ?? []) {
    let matched = false;
    try {
      matched = new RegExp(rule.re, 'i').test(text);
    } catch {
      matched = false;
    }
    if (matched && Array.isArray(rule.ids) && rule.ids.length) {
      out.push({ label: rule.label ?? rule.re, delta: Number(rule.delta ?? 0), ids: rule.ids, matched: true });
    }
  }
  return out;
}

export function matchIn(caps, task, { limit = 3, domain, force = null } = {}) {
  const text = String(task ?? '');
  const policy = MATCH_RULES.policy ?? {};
  const acceptScore = Number(policy.accept?.score ?? 45);
  const acceptRatio = Number(policy.accept?.marginRatio ?? 1.1);
  // v4.2（B-10）：同域近似卡的领先倍率，从 decideOk 里的魔法数 1.02 提出来，可在 match-rules.json 调。
  const sameDomainRatio = Number(policy.accept?.sameDomainRatio ?? 1.02);
  const askScore = Number(policy.ask?.score ?? 25);
  const pool = domain ? caps.filter((c) => c.domain === domain) : caps;

  // 0) 用户显式点名某张卡（"按 format.ref-style 来"）
  if (force) {
    const cap = caps.find((c) => c.id === String(force)) ?? null;
    if (cap) {
      const one = { cap, score: 100, raw: 99, hitTriggers: ['force'], strong: true };
      return {
        route: 'takeover', takeover: true, confidence: 'high', matches: [one], candidates: [one],
        ask: '', score: 100, gap: 100, marginRatio: 99, negative: [], negativeText: '', researchSignal: 99,
        strongResearch: true, strongIntent: false, intentHits: [],
        cues: [], ambiguous: [], notes: [], domain: cap.domain, hits: ['force'],
      };
    }
  }

  // 1) 非科研语义闸门（规则轨；分类轨用 researchSignal 兜底）
  const negative = [];
  for (const p of MATCH_RULES.negativePatterns ?? []) {
    try {
      if (new RegExp(p.re, 'i').test(text)) negative.push({ category: p.category ?? 'other', why: p.why });
    } catch {
      /* 单条规则写错不影响整体 */
    }
  }

  // 2) 科研信号：领域线索词 + 研究对象词 + 交付物动词
  const cueWords = countHits(text, MATCH_RULES.researchCues);
  const objectHits = countHits(text, MATCH_RULES.objectWords);
  const deliverableHits = countHits(text, MATCH_RULES.deliverableWords);
  const researchSignal =
    cueWords.length + Math.min(2, objectHits.length) + Math.min(1, deliverableHits.length);
  // 强科研信号：命中负例词时，只有高特异性科研词≥2、科研线索≥3、且有明确交付动词才允许翻盘
  const strongTermHits = countHits(text, MATCH_RULES.strongResearchTerms);
  const strongResearch = researchSignal >= 3 && deliverableHits.length >= 1 && strongTermHits.length >= 2;

  // 3) BM25 打分 + 长度归一化 + 动词亲和
  const index = getCardIndex(pool);
  const queryText = text + ' ' + expandQuery(text);
  const qTokens = [...new Set(tokenize(queryText))];
  const qLen = Math.max(1, qTokens.length);
  const normK = Number(policy.normK ?? 5);
  const denom = normK * Math.sqrt(qLen);
  const affinities = resolveAffinity(text, MATCH_RULES.verbAffinity);
  const scored = [];
  for (const doc of index.docs) {
    let raw = 0;
    const hits = [];
    for (const q of qTokens) {
      const tf = doc.tf.get(q);
      if (!tf) continue;
      const idf = index.idf.get(q) ?? 0;
      raw += (idf * (tf * (BM25_K1 + 1))) / (tf + BM25_K1 * (1 - BM25_B + (BM25_B * doc.len) / index.avgLen));
      hits.push(q);
    }
    if (raw <= 0) continue;
    // v4 修复（评审 3.4-3）：旧实现在这里对**所有卡**无条件加一次 aff.delta，第二轮才按
    // aff.ids 再判一次，等于给全体卡垫高同一底数、把接管门槛暗中调低，并且让分数不可解释。
    // 动词亲和现在只在下面按卡判定一次。
    const adj = raw;
    const score = Math.round((100 * adj) / (adj + denom));
    scored.push({ cap: doc.cap, score, raw: Number(adj.toFixed(3)), hitTriggers: hits.slice(0, 6), strong: score >= 45 });
    // 亲和命中条件在下面按 cap 判定（affinities 是「查询侧」条件，逐卡累加）
  }
  // 按卡判定亲和（同一查询条件对不同卡族只加一次）
  for (const item of scored) {
    let boost = 0;
    for (const aff of affinities) {
      if (!aff.matched) continue;
      if (aff.ids.some((tok) => item.cap.id.includes(tok))) boost += aff.delta;
    }
    if (boost > 0) {
      const adj = item.raw + boost;
      item.raw = Number(adj.toFixed(3));
      item.score = Math.round((100 * adj) / (adj + denom));
      item.strong = item.score >= 45;
    }
  }
  scored.sort((x, y) => y.score - x.score || y.raw - x.raw);

  // 3.6) v5（改动七）：意图 + 槽位层。
  //   纯 BM25 词面重合分不清「合并 HR」是 meta 分析还是「合并文件」——两类卡共享「合并」这个词。
  //   强模式（动词 + 宾语 + 槽位约束）命中时，在目标卡上加 boost 并记 pattern id；
  //   命中强模式后跳过 decideOk 的跨域倍率检查（模式本身就是判据）。
  const intentHits = [];
  for (const p of MATCH_RULES.intentPatterns ?? []) {
    let re;
    try {
      re = new RegExp(p.re, p.flags ?? 'i');
    } catch {
      continue; // 单条模式写错不影响整体
    }
    if (!re.test(text)) continue;
    let target = scored.find((s) => s.cap.id === p.cap);
    if (!target) {
      // 目标卡没进候选池（BM25 raw<=0，说明卡面词表里没有这句口语的词）。
      // 强模式本身就是判据，允许它把卡带进池子——但只有「带槽位约束」的强模式才这么做，
      // 裸词模式写在这里会直接变成误接管来源。
      const cap = caps.find((c) => c.id === p.cap);
      if (!cap) continue; // 卡不存在（数据文件被改坏）：跳过而不是崩
      target = { cap, score: 0, raw: 0, hitTriggers: [], strong: false };
      scored.push(target);
    }
    const adj = target.raw + Number(p.boost ?? 0);
    target.raw = Number(adj.toFixed(3));
    target.score = Math.round((100 * adj) / (adj + denom));
    target.strong = true;
    target.intentPattern = p.id;
    if (!target.hitTriggers.includes(`intent:${p.id}`)) target.hitTriggers.unshift(`intent:${p.id}`);
    intentHits.push({ id: p.id, cap: p.cap, boost: Number(p.boost ?? 0), slots: p.slots ?? [] });
  }
  if (intentHits.length) scored.sort((x, y) => y.score - x.score || y.raw - x.raw);

  const top = scored[0] ?? null;
  const second = scored[1] ?? null;
  const gap = top ? top.score - (second?.score ?? 0) : 0;
  const marginRatioRaw = top && second && second.score > 0 ? top.score / second.score : 99;
  const strongIntent = Boolean(top?.intentPattern);

  // 3.5) 执行类意图：跑代码/脚本不落到能力卡，直接指向 research_run
  const runVerbRe = /(跑一下|跑个|跑下|执行一下|帮我跑|运行一下|跑这段|跑一遍|执行这段)/;
  const runCodeRe = /(代码|脚本|script|\.R\b|\.py\b|python|命令行|报错|报错信息)/i;
  if (runVerbRe.test(text) && runCodeRe.test(text)) {
    return {
      // v4 修复（评审 3.4-2）：执行类意图不再冒充「接管」。route 单独给 run，
      // 让调用方能区分「该用 research_run」和「已按能力卡接管」。
      route: 'run',
      takeover: false,
      runIntent: true,
      confidence: 'high',
      band: 'run',
      score: 0,
      gap: 0,
      marginRatio: 1,
      matches: [],
      candidates: (scored ?? []).slice(0, 3),
      ask: '',
      reason: '这是执行类任务（跑代码/脚本），应直接用 research_run 工具，不需要能力卡',
      negative,
      negativeText: negative.map((n) => n.category).join('；'),
      researchSignal,
      strongResearch,
      strongIntent: false,
      intentHits: [],
      cues: [],
      ambiguous: [],
      notes: ['执行类意图：已指向 research_run（两段式：先预览脚本，再确认执行）'],
      domain,
      hits: [],
    };
  }


  // v4：接管判定只看「次优是否存在 + 是否同域 + 跨域时的领先倍率」，不再用单一全局 margin。
  // v5（改动七）：同域也不再无条件放行——同域两张卡只差 1 分时「按 top1 执行」是拿用户的
  //   时间赌猜；改为同域也要求 top.score >= second.score * 1.02。强模式命中时整段跳过。
  function decideOk(t, sec) {
    if (!t) return false;
    if (!sec || !sec.cap) return true;
    // v4.2（B-10）：同域倍率写成硬编码 1.02，policy 里调不到也无从解释，提成 policy.accept.sameDomainRatio。
    if (t.cap.domain === sec.cap.domain) return t.score >= sec.score * sameDomainRatio;
    return t.score / Math.max(1, sec.score) >= acceptRatio;
  }

  // 4) 三出口
  const preNotes = [];
  let route = 'reject';
  let reason = '';
  let ask = '';
  // 信号闸：只在「这句话同时命中非科研特征」时才强制要求科研信号兜底。
  // v5（改动七）：researchSignal 门槛从 >=2 提到 >=3；强科研词单独命中仍可放行。
  const signalOk = strongTermHits.length >= 1 || researchSignal >= 3 || deliverableHits.length >= 1;
  if (strongIntent) preNotes.push(`命中意图模式：${intentHits.map((h) => `${h.id}→${h.cap}（+${h.boost}）`).join('、')}`);
  if (!top) {
    reason = '没有任何能力卡与这句话相关（候选为 0）';
  } else if (negative.length && !strongResearch && !strongIntent) {
    route = 'reject';
    reason = `判定为非科研任务（${negative.map((n) => n.category).join('、')}）：${negative[0].why}`;
    // v4.2（B-1）：4.1.0 把 signalOk 算出来只写进返回值，从未参与判定，等于信号闸是装饰。
    // 第一版修法是「任何接管都要过信号闸」，方向对但口径太粗：盲测集里 19 条正常科研句
    // （「会议给八分钟，二十页肯定讲不完」「GEO 数据集要配临床表型，怎么找」）本身不含
    // cue/object/deliverable 词，被一刀切挡成「先问」，召回从 0.887 掉到 0.735。
    // 正确口径：负例特征一个都没命中时，BM25+倍率已足够判定，不必再要信号；
    // 只有「像日常请求又快够分」的模糊地带（negative 命中）才必须拿出科研信号才准接管。
    // 这样既堵住「帮我改一下这段 excel」被接管，又不冤枉正常科研句（test 集 0.9933 / 0 / 0.9853）。
  } else if ((negative.length === 0 || signalOk || strongIntent) && top.score >= acceptScore && (strongIntent || decideOk(top, second))) {
    // v5 决策：强模式命中直接接管；否则仍走同域/跨域倍率判定
    route = 'takeover';
    if (second && top.cap.domain === second.cap.domain) {
      preNotes.push(`同域近似：次优是同域的「${second.cap.label}」（${second.cap.id}，${second.score}），按 top1 执行；若判据不符请改走次优卡`);
    }
  } else if (top.score >= askScore) {
    route = 'ask';
    const two = scored.slice(0, 2);
    ask = two.length === 2
      ? `你更想要「${two[0].cap.label}」（${two[0].cap.id}），还是「${two[1].cap.label}」（${two[1].cap.id}）？`
      : `你要的是「${two[0].cap.label}」（${two[0].cap.id}）吗？`;
    reason = top.score >= acceptScore
      ? `最高分 ${top.score} 与次高 ${second?.score ?? 0} 太接近（领先倍率 ${marginRatioRaw.toFixed(2)} < ${acceptRatio}），先确认再动手`
      : `相关度只到 ${top.score}（接管门槛 ${acceptScore}），先确认再动手`;
  } else {
    reason = `最高相关度 ${top.score}，低于接管门槛 ${acceptScore}`;
  }

  const notes = [...preNotes];
  if (negative.length && route === 'takeover') {
    notes.push(`这句同时命中了「${negative[0].category}」的特征，但科研线索有 ${researchSignal} 条，按科研任务处理`);
  }
  if (strongResearch) notes.push('命中非科研特征但科研线索更强，按科研任务处理');
  const affHits = affinities.filter((x) => x.matched).map((x) => x.label);
  if (affHits.length) notes.push(`动词亲和命中：${affHits.join('、')}`);

  const ambiguous = [];
  for (const item of MATCH_RULES.ambiguous ?? []) {
    try {
      if (new RegExp(item.re).test(text)) ambiguous.push({ why: item.why, ask: item.ask });
    } catch {
      /* ignore */
    }
  }

  const takeover = route === 'takeover';
  const confidence = takeover
    ? (strongIntent || (marginRatioRaw >= acceptRatio * 1.25 && top.score >= acceptScore * 1.3))
      ? 'high'
      : 'medium'
    : 'low';

  // v4：把「置信」压成三档可交付语义（high=强接管 advice / medium=接管但建议给判据 /
  // low=先问 / none=不接管），并把 neg 命中压成纯文本，避免调用方把对象 join 成 [object Object]。
  const band = takeover ? (confidence === 'high' ? 'high' : 'medium') : route === 'ask' ? 'low' : 'none';

  return {
    route,
    takeover,
    confidence,
    band,
    matches: takeover ? scored.slice(0, Math.max(1, Math.min(5, limit))) : [],
    candidates: scored.slice(0, 3),
    ask,
    reason,
    score: top?.score ?? 0,
    gap,
    marginRatio: Number(marginRatioRaw.toFixed(2)),
    negative,
    negativeText: negative.map((n) => n.category).join('；'),
    researchSignal,
    strongResearch,
    strongIntent,
    intentHits,
    cues: cueWords.slice(0, 8),
    ambiguous,
    notes,
    domain: top?.cap.domain ?? null,
    hits: top ? top.hitTriggers : [],
  };
}

export function createCore(pluginRoot, options = {}) {
  pluginRoot = path.resolve(pluginRoot);
  const knowledgeDir = path.join(pluginRoot, 'knowledge');
  const dataDir = path.join(pluginRoot, 'data');
  const refsDir = path.join(pluginRoot, 'references');
  const skillsDir = path.join(pluginRoot, 'skills');
  const capsDir = path.join(dataDir, 'capabilities');

  const catalog = readJson(path.join(knowledgeDir, 'catalog.json'));
  const byName = new Map();
  const bySlug = new Map();
  const nameGroups = new Map();
  for (const item of catalog) {
    if (item.slug && !bySlug.has(item.slug)) bySlug.set(item.slug, item);
    const group = nameGroups.get(item.name);
    if (group) group.push(item);
    else nameGroups.set(item.name, [item]);
  }
  // v3.3：551 个源技能里有 2 组重名（scientific-visualization×2、docx×2）。
  // 同名解析优先级：插件内置版 > 字节数更大的版本 > catalog 顺序。
  const rank = (item) => (item.source === 'builtin' ? 0 : 1);
  for (const [name, group] of nameGroups) {
    const sorted = [...group].sort((a, b) => rank(a) - rank(b) || (b.bytes ?? 0) - (a.bytes ?? 0));
    byName.set(name, sorted[0]);
  }
  const duplicateNames = [...nameGroups.entries()].filter(([, g]) => g.length > 1).map(([n, g]) => ({ name: n, count: g.length }));

  // v4.2（评估报告 B-11）：账本 verdict 索引。deprecated / out-of-scope 的技能仍可被检索与全文读取，
  // 但必须带降级标记——否则 research_catalog → research_kb_read 这条回退路径会把已判废弃的原文直接送进上下文。
  const ledgerDir = path.join(dataDir, 'ledger');
  const verdictBySkill = new Map(); // "domain/slug" → { verdict, why }
  const DEGRADED = new Set(['deprecated', 'out-of-scope']);
  if (isDir(ledgerDir)) {
    for (const file of fs.readdirSync(ledgerDir).filter((n) => n.endsWith('.json'))) {
      let doc;
      try {
        doc = readJson(path.join(ledgerDir, file));
      } catch {
        continue;
      }
      const domain = doc.domain ?? file.replace(/\.json$/, '');
      for (const e of doc.entries ?? []) {
        const slug = String(e.dir ?? e.name ?? '').trim();
        if (!slug) continue;
        verdictBySkill.set(`${domain}/${slug}`, { verdict: String(e.verdict ?? ''), why: String(e.why ?? '') });
      }
    }
  }
  /** 查一条技能的账本判定：按「域/目录名」精确匹配，退一步按名字在全账本里找唯一一条。 */
  function verdictOf(item) {
    if (!item) return null;
    const exact = verdictBySkill.get(`${item.domain}/${item.slug}`);
    if (exact) return exact;
    let found = null;
    for (const [key, v] of verdictBySkill) {
      if (key.endsWith(`/${item.slug}`)) {
        if (found && found.verdict !== v.verdict) return null; // 同名跨域冲突，不猜
        found = v;
      }
    }
    return found;
  }
  const degradeNote = (v) => (v && DEGRADED.has(v.verdict) ? `[已${v.verdict === 'deprecated' ? '废弃' : '超范围'}：${v.why || '账本判定不支持使用'}]` : '');

  const domains = [];
  const caps = [];
  if (isDir(capsDir)) {
    const capFiles = fs
      .readdirSync(capsDir)
      .filter((n) => n.endsWith('.json'))
      .sort();
    for (const file of capFiles) {
      const domain = file.replace(/\.json$/, '');
      const jsonFile = path.join(capsDir, file);
      let doc;
      try {
        doc = readJson(jsonFile);
      } catch (err) {
        throw new Error(`能力卡解析失败 ${domain}.json: ${err.message}`);
      }
      domains.push({
        domain,
        label: doc.label ?? domain,
        skill: doc.skill ?? `research-${domain}`,
        summary: doc.summary ?? '',
        count: (doc.capabilities ?? []).length,
      });
      for (const cap of doc.capabilities ?? []) {
        caps.push({ ...cap, domain, domainLabel: doc.label ?? domain });
      }
    }
  }
  const capById = new Map(caps.map((c) => [c.id, c]));

  let gates = null;
  const gatesFile = path.join(dataDir, 'gates.json');
  if (fs.existsSync(gatesFile)) {
    try {
      gates = readJson(gatesFile);
    } catch {
      gates = null;
    }
  }

  // v4.3.0 引入、v4.3.1 修复：按步骤选卡的导航表。只存流程与能力卡 id，不复制能力卡正文；
  // 运行时只返回当前卡所在流程的下一步，避免模型为了知道下一步而预读整个插件。
  let stepRoutes = { version: '', workflows: [] };
  const stepRoutesFile = path.join(dataDir, 'step-routes.json');
  if (fs.existsSync(stepRoutesFile)) {
    try {
      stepRoutes = readJson(stepRoutesFile);
    } catch {
      stepRoutes = { version: '', workflows: [] };
    }
  }
  const workflows = Array.isArray(stepRoutes.workflows) ? stepRoutes.workflows : [];

  function routeTextMatch(text, wf) {
    const q = String(text ?? '').toLowerCase();
    if (!q) return 0;
    let s = 0;
    if (wf.id && q.includes(String(wf.id).toLowerCase())) s += 12;
    if (wf.label && q.includes(String(wf.label).toLowerCase())) s += 8;
    for (const alias of wf.aliases ?? []) {
      if (alias && q.includes(String(alias).toLowerCase())) s += 5;
    }
    return s;
  }

  function normalizeRouteWorkflow(wf, index) {
    const stages = Array.isArray(wf.stages) ? wf.stages : [];
    const domains = Array.isArray(wf.domains) ? wf.domains.filter(Boolean) : [];
    return {
      id: wf.id ?? `workflow-${index}`,
      label: wf.label ?? wf.id ?? `流程 ${index + 1}`,
      when: wf.when ?? '',
      aliases: Array.isArray(wf.aliases) ? wf.aliases.map(String) : [],
      domains,
      stages: stages.map((s, i) => ({
        no: String(s.no ?? i),
        name: String(s.name ?? ''),
        capability: String(s.capability ?? ''),
        when: String(s.when ?? ''),
        keywords: Array.isArray(s.keywords) ? s.keywords.map(String) : [],
        alternatives: Array.isArray(s.alternatives) ? s.alternatives.map(String) : [],
        handoff: String(s.handoff ?? ''),
        parallel: s.parallel === true || s.mode === 'parallel',
        index: i,
      })),
    };
  }
  const normalizedWorkflows = workflows.map(normalizeRouteWorkflow);

  /** 根据能力卡找它所属流程的当前位置与后续 1～2 步；多流程命中时按任务词与阶段词重合选。 */
  function routeForCapability(capId, { task = '', domain = '' } = {}) {
    const cap = capById.get(capId);
    if (!cap) return null;
    const q = String(task ?? '').toLowerCase();
    const hits = [];
    for (const wf of normalizedWorkflows) {
      const idx = wf.stages.findIndex((s) => s.capability === capId);
      if (idx < 0) continue;
      const step = wf.stages[idx];
      let score = 0;
      const wfDomains = wf.domains.length ? wf.domains : [...new Set(wf.stages.map((s) => capById.get(s.capability)?.domain).filter(Boolean))];
      const requestedDomain = String(domain || cap.domain || '').toLowerCase();
      if (wfDomains.includes(requestedDomain)) {
        score += 20;
        // 共享卡优先回到专攻该域的流程，而不是碰巧先出现、横跨多个域的论文流程。
        // 多域流程仍保留少量基础分，避免把跨流程任务硬拽进单域流程。
        score += Math.max(0, 8 - Math.max(0, wfDomains.length - 1) * 2);
      }
      const wfMatch = routeTextMatch(q, wf);
      // 用户明确点名流程时，显式流程词优先于上面的默认归属。
      if (wfMatch > 0) score += wfMatch + 10;
      if (q && step.name && q.includes(step.name.toLowerCase())) score += 6;
      for (const kw of step.keywords) {
        const k = String(kw ?? '').toLowerCase();
        if (k && q.includes(k)) score += 2;
      }
      // 用户显式点名能力卡 id 时，该卡就是当前目标（避免共享卡被默认到别的流程）。
      if (q && q.includes(capId.toLowerCase())) score += 40;
      hits.push({ wf, idx, score });
    }
    if (!hits.length) return null;
    hits.sort((a, b) => b.score - a.score);
    const { wf, idx } = hits[0];
    const step = wf.stages[idx];
    const linear = wf.stages.filter((s) => !s.parallel);
    const next = wf.stages.slice(idx + 1).filter((s) => !s.parallel).slice(0, 2);
    const remaining = wf.stages.slice(idx + 1).filter((s) => !s.parallel).length;
    const parallel = wf.stages.filter((s) => s.parallel);
    const alternatives = hits.slice(1).map((h) => {
      const altStep = h.wf.stages[h.idx];
      return { workflowId: h.wf.id, workflowLabel: h.wf.label, no: altStep.no, name: altStep.name, capability: altStep.capability };
    });
    return {
      workflowId: wf.id,
      workflowLabel: wf.label,
      workflowWhen: wf.when,
      total: linear.length,
      index: idx,
      step,
      next,
      parallel,
      alternatives,
      remaining: Math.max(0, remaining),
    };
  }

  /** 用阶段名/序号/关键词定位某流程的某一步；用于 research_playbook(stage=..., task=...)。 */
  function routeStage(hint, { task = '', domain = '' } = {}) {
    const raw = String(hint ?? '').trim();
    if (!raw) return null;
    const taskText = String(task ?? '').trim();
    const qRaw = raw.toLowerCase();
    const taskLow = taskText.toLowerCase();
    const requestedDomain = String(domain ?? '').trim().toLowerCase();
    const combined = (raw + ' ' + taskText).toLowerCase();
    const directCap = caps.find((c) => qRaw.includes(c.id.toLowerCase()));
    if (directCap) {
      const r = routeForCapability(directCap.id, { task: raw + ' ' + taskText, domain: directCap.domain });
      return { workflow: r, stage: r?.step ?? null, capability: directCap };
    }
    // domain 既是 playbook 的筛域参数，也用于阶段定位：不能只在 task 回退分支生效。
    const scoped = requestedDomain
      ? normalizedWorkflows.filter((wf) => wf.domains.includes(requestedDomain) || wf.stages.some((s) => capById.get(s.capability)?.domain === requestedDomain))
      : normalizedWorkflows;
    if (!scoped.length) return null;
    let digit = null;
    const m1 = raw.match(/阶段\s*([0-8W])/i);
    const m2 = raw.match(/第\s*([0-8W])\s*(?:步|阶段)/i);
    const m3 = raw.match(/^\s*([0-8W])(?:\s|$)/i);
    // 「本子 W」「国自然 W」：W 是独立词，不能把英文单词里的 w 当阶段。
    const m4 = raw.match(/(?:^|[\s,，、])([Ww])(?=$|[\s,，、])/);
    if (m1) digit = m1[1].toUpperCase();
    else if (m2) digit = m2[1].toUpperCase();
    else if (m3) digit = m3[1].toUpperCase();
    else if (m4) digit = 'W';

    const wfCandidates = scoped
      .map((wf) => {
        let wfScore = routeTextMatch(combined, wf);
        if (requestedDomain && wf.domains.includes(requestedDomain)) wfScore += 30;
        // 也接受 playbook 实际域 id（如「grant 阶段0」），不只认流程长 id/中文别名。
        const rawLower = qRaw;
        for (const d of wf.domains) {
          const needle = String(d ?? '').toLowerCase();
          if (needle && new RegExp(`(^|[^a-z0-9_-])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-z0-9_-])`).test(rawLower)) wfScore += 8;
        }
        return { wf, score: wfScore };
      })
      .sort((a, b) => b.score - a.score);
    const hits = [];
    for (const { wf, score: wfScore } of wfCandidates) {
      for (const s of wf.stages) {
        const stageDomain = capById.get(s.capability)?.domain ?? '';
        // domain 指定的是所要阶段所属的能力域；跨域流程里别域的阶段不参与竞争。
        if (requestedDomain && stageDomain !== requestedDomain) continue;
        let stageScore = 0;
        if (s.name && qRaw.includes(s.name.toLowerCase())) stageScore += 40;
        else if (s.name && taskLow.includes(s.name.toLowerCase())) stageScore += 12;
        if (s.no && digit && s.no.toUpperCase() === digit) stageScore += 24;
        if (qRaw.includes(s.capability.toLowerCase())) stageScore += 40;
        for (const kw of s.keywords) {
          const k = String(kw ?? '').toLowerCase();
          if (!k) continue;
          if (qRaw.includes(k)) stageScore += 8;
          else if (taskLow.includes(k)) stageScore += 2;
        }
        // 同一域有「专用流程」与「跨域大流程」都含该阶段号时，先落到专用流程。
        if (requestedDomain && wf.domains.length === 1 && stageDomain === requestedDomain) stageScore += 8;
        // 只有流程词命中不算定位到阶段；否则「仅说国自然」会把该流程所有阶段误报为并列歧义。
        if (stageScore > 0) hits.push({ wf, s, score: stageScore + Math.min(24, wfScore) });
      }
    }
    if (!hits.length) return null;
    hits.sort((a, b) => b.score - a.score);
    const topScore = hits[0].score;
    const tied = [];
    for (const h of hits) {
      if (h.score !== topScore) break;
      if (!tied.some((x) => x.s.capability === h.s.capability)) tied.push(h);
    }
    if (tied.length > 1) {
      return {
        ambiguous: true,
        choices: tied.slice(0, 6).map((h) => ({
          workflowId: h.wf.id, workflowLabel: h.wf.label, no: h.s.no, name: h.s.name, capability: h.s.capability,
        })),
      };
    }
    const best = hits[0];
    const r = routeForCapability(best.s.capability, { task: raw + ' ' + taskText, domain: capById.get(best.s.capability)?.domain ?? '' });
    return { workflow: r, stage: best.s, capability: capById.get(best.s.capability) ?? null };
  }

  const standards = listMarkdown(refsDir)
    .filter((n) => REFERENCE_FILE_RE.test(n))
    .map((n) => ({ file: n, title: firstHeading(path.join(refsDir, n)) }));

  let version = '';
  try {
    version = JSON.parse(fs.readFileSync(path.join(pluginRoot, 'package.json'), 'utf8')).version ?? '';
  } catch {
    version = '';
  }

  const stats = {
    version,
    skills: catalog.length,
    researchSkills: catalog.filter((i) => i.research).length,
    domains: domains.length,
    capabilities: caps.length,
    standards: standards.length,
    duplicateNames: duplicateNames.length,
    // v5（改动四）：4.0.0 的 catalog 条目里 assets 只有 {included, wouldBe}，没有 files，
    // 这里 `a + undefined` 得到 NaN，而 prompt.js 用 `stats.assets.files` 做真值判断，
    // 于是策略文本里的资产说明被静默吞掉。改成先归一化再累加，缺字段按 0 计。
    assets: {
      files: catalog.reduce((a, i) => a + (i.assets?.included ? Number(i.assets.files ?? 0) : 0), 0),
      bytes: catalog.reduce((a, i) => a + (i.assets?.included ? Number(i.assets.bytes ?? 0) : 0), 0),
      skills: catalog.filter((i) => i.assets?.included).length,
    },
    byDomain: catalog.reduce((acc, i) => {
      acc[i.domain] = (acc[i.domain] ?? 0) + 1;
      return acc;
    }, {}),
  };

  function resolveInside(rel) {
    const target = path.resolve(pluginRoot, rel);
    const root = pluginRoot.endsWith(path.sep) ? pluginRoot : pluginRoot + path.sep;
    if (target !== pluginRoot && !target.startsWith(root)) {
      throw new Error(`路径越界，拒绝读取: ${rel}`);
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      throw new Error(`文件不存在: ${rel}`);
    }
    // v5（改动十三.4）：字面前缀挡不住符号链接——knowledge/ 里一个指向包外的软链
    // 就能把任意文件读进来。目标已存在，再核一次 realpath 是否仍在 pluginRoot 内。
    // realpath 不可用时退回字面判定，不因安全检查本身把正常读取弄崩。
    let realOk = true;
    try {
      const realRoot = fs.realpathSync(pluginRoot);
      const realTarget = fs.realpathSync(target);
      const realBase = realRoot.endsWith(path.sep) ? realRoot : realRoot + path.sep;
      realOk = realTarget === realRoot || realTarget.startsWith(realBase);
    } catch {
      realOk = true;
    }
    if (!realOk) throw new Error(`路径越界（经符号链接指向包外），拒绝读取: ${rel}`);
    return target;
  }

  function read(rel, { offset = 0, limit = options.maxReadChars ?? 24000 } = {}) {
    const target = resolveInside(rel);
    const text = fs.readFileSync(target, 'utf8');
    const from = Math.max(0, Math.min(Number(offset) || 0, text.length));
    const size = Math.max(1000, Math.min(Number(limit) || 24000, 120000));
    const slice = text.slice(from, from + size);
    return {
      path: path.relative(pluginRoot, target).split(path.sep).join('/'),
      bytes: Buffer.byteLength(text, 'utf8'),
      chars: text.length,
      offset: from,
      returned: slice.length,
      truncated: from + slice.length < text.length,
      nextOffset: from + slice.length < text.length ? from + slice.length : null,
      text: slice,
    };
  }

  // catalog 里的 file 是相对 knowledge/ 的路径（如 skills/polish/xxx.md），
  // 而 read() 解析的是相对插件根的路径，所以这里统一补 knowledge/ 前缀。
  function catalogPath(item) {
    const rel = item.file ?? `skills/${item.domain}/${item.slug}.md`;
    return rel.startsWith('knowledge/') ? rel : `knowledge/${rel}`;
  }

  function skillPath(name) {
    const item = byName.get(name) ?? bySlug.get(name);
    if (!item) return null;
    return catalogPath(item);
  }

  // 域融合技能（skills/research-<域>.md）不在 551 条 catalog 里，
  // 不能走 skillPath（那里查的是原始技能目录）。这里直接按包内文件判定。
  function domainSkillPath(skill) {
    if (typeof skill !== 'string' || !skill.trim()) return null;
    const rel = `skills/${skill.trim()}.md`;
    return fs.existsSync(path.join(pluginRoot, rel)) ? rel : null;
  }

  function readSkill(name, opts) {
    const rel = skillPath(name);
    if (!rel) {
      const near = [...byName.keys()].filter((k) => k.includes(String(name).slice(0, 3))).slice(0, 5);
      throw new Error(`技能不存在: ${name}${near.length ? `；相近名字: ${near.join(', ')}` : ''}`);
    }
    const item = byName.get(name) ?? bySlug.get(name);
    const v = verdictOf(item);
    const out = { skill: name, assets: item?.assets ?? { included: false }, ...read(rel, opts) };
    if (v && DEGRADED.has(v.verdict)) {
      out.verdict = v.verdict;
      out.note = degradeNote(v);
      out.content =
        `> ⚠ ${degradeNote(v)} 账本判定本条技能${v.verdict === 'deprecated' ? '已废弃' : '超出本插件范围'}。` +
        `读它是例外而不是默认：请说明为什么必须读它，并在结论里标注这是账本已否决的来源。\n\n` +
        String(out.content ?? '');
    } else if (v) {
      out.verdict = v.verdict;
    }
    return out;
  }

  /** v3：技能自带的 references/ scripts/ templates/ 等兄弟资产目录（相对包内路径）。 */
  function assetDirOf(item) {
    if (!item) return null;
    return path.join(knowledgeDir, 'skills', item.domain, `${item.slug}__assets`);
  }

  function listAssets(name) {
    const item = byName.get(name) ?? bySlug.get(name);
    if (!item) throw new Error(`技能不存在: ${name}`);
    const dir = assetDirOf(item);
    if (!item.assets?.included || !isDir(dir)) {
      const would = item.assets?.wouldBe ?? 0;
      return {
        skill: name,
        included: false,
        reason: would ? `该技能兄弟资产共 ${Math.round(would / 1024)} KB，超出随包体积预算，未收录` : '该技能没有文本型兄弟资产',
        files: [],
      };
    }
    const out = [];
    const walk = (cur, prefix) => {
      for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
        const full = path.join(cur, e.name);
        const rel = prefix ? `${prefix}/${e.name}` : e.name;
        if (e.isDirectory()) walk(full, rel);
        else out.push({ path: rel, bytes: fs.statSync(full).size });
      }
    };
    walk(dir, '');
    return { skill: name, included: true, count: out.length, files: out.sort((a, b) => a.path.localeCompare(b.path)) };
  }

  function readAsset(name, inner, opts = {}) {
    const item = byName.get(name) ?? bySlug.get(name);
    if (!item) throw new Error(`技能不存在: ${name}`);
    const dir = assetDirOf(item);
    if (!item.assets?.included || !isDir(dir)) throw new Error(`技能 ${name} 的兄弟资产未随包收录`);
    const target = path.resolve(dir, String(inner ?? ''));
    const root = dir.endsWith(path.sep) ? dir : dir + path.sep;
    if (!target.startsWith(root)) throw new Error(`路径越界，拒绝读取: ${inner}`);
    // v5（改动十三.4）：字面前缀检查挡不住符号链接——资产目录里一个指向包外的软链
    // 就能把任意文件读进来。对已存在的目标再核一次 realpath。
    if (fs.existsSync(target)) {
      const realRoot = (() => {
        try {
          return fs.realpathSync(dir);
        } catch {
          return dir;
        }
      })();
      const realTarget = (() => {
        try {
          return fs.realpathSync(target);
        } catch {
          return target;
        }
      })();
      if (realTarget !== realRoot && !realTarget.startsWith(realRoot + path.sep)) {
        throw new Error(`路径越界（符号链接），拒绝读取: ${inner}`);
      }
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) throw new Error(`资产文件不存在: ${inner}`);
    const rel = path.relative(pluginRoot, target).split(path.sep).join('/');
    return read(rel, opts);
  }

  function searchSkills(query, { domain, limit = 10 } = {}) {
    const tokens = tokenize(query);
    const scored = [];
    for (const item of catalog) {
      if (domain && item.domain !== domain) continue;
      let score = 0;
      const lower = String(query ?? '').toLowerCase();
      const verdict = verdictOf(item);
      if (lower && item.name.toLowerCase() === lower) score += 120;
      if (lower && item.name.toLowerCase().includes(lower)) score += 40;
      score += Math.min(36, overlap(tokens, item.name) * 12);
      score += Math.min(24, overlap(tokens, item.description) * 4);
      score += Math.min(12, overlap(tokens, (item.tags ?? []).join(' ')) * 4);
      if (item.research) score += 3;
      else score -= 6;
      if (score > 0) scored.push({ item, score, degraded: !!(verdict && DEGRADED.has(verdict.verdict)) });
    }
    // 仍按得分排序（精确名查询要能查到已废弃技能，否则用户看不到「为什么没有它」），
    // 只在同分时把降级项排后面；是否降级由输出里的 flag 明示，不靠排序藏起来。
    scored.sort((a, b) => b.score - a.score || (a.degraded ? 1 : 0) - (b.degraded ? 1 : 0) || b.item.bytes - a.item.bytes);
    return scored.slice(0, Math.max(1, Math.min(40, limit))).map(({ item, score }) => {
      const v = verdictOf(item);
      return {
        name: item.name,
        domain: item.domain,
        bytes: item.bytes,
        path: catalogPath(item),
        score,
        assets: item.assets?.included ? item.assets.files : 0,
        description: String(item.description ?? '').replace(/\s+/g, ' ').slice(0, 220),
        ...(v ? { verdict: v.verdict } : {}),
        ...(v && DEGRADED.has(v.verdict) ? { flag: degradeNote(v) } : {}),
      };
    });
  }

  // v3.1：真正的打分与「认不出就不接管」闸门在模块级 matchIn() 里，参数在 data/match-rules.json。
  function matchCapabilities(task, opts = {}) {
    return matchIn(caps, task, opts)
  }

  function capabilityList(domain) {
    const filtered = domain ? caps.filter((c) => c.domain === domain) : caps;
    return filtered.map((c) => ({
      id: c.id,
      domain: c.domain,
      label: c.label,
      summary: c.summary,
      triggers: c.triggers ?? [],
      members: (c.members ?? []).map((m) => `${m.skill}(${m.verdict})`),
    }));
  }

  function domainDigest() {
    return domains.map((d) => `${d.domain}（${d.label}，${d.count} 张能力卡）`);
  }

  return {
    pluginRoot,
    knowledgeDir,
    dataDir,
    refsDir,
    skillsDir,
    capsDir,
    catalog,
    byName,
    bySlug,
    domains,
    caps,
    capById,
    gates,
    standards,
    stats,
    options,
    read,
    readSkill,
    listAssets,
    readAsset,
    skillPath,
    domainSkillPath,
    searchSkills,
    matchCapabilities,
    capabilityList,
    domainDigest,
    stepRoutes,
    workflows: normalizedWorkflows,
    routeForCapability,
    routeStage,
    checkText,
  };
}
