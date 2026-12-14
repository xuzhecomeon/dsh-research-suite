/**
 * lib/paper.js — 论文工坊：九阶段状态机 + 主张账本 + 机械核验 + 证据化门禁
 *
 * 融合自 ARIS 论文流水线（paper-plan / paper-write / paper-compile /
 * auto-paper-improvement-loop），但只保留与宿主无关的部分：
 *   - 不依赖 LaTeX 才能推进（有 .tex 就核 LaTeX，没有就核 Markdown）；
 *   - 不依赖任何外部审稿模型，审稿报告由调用方（人或模型）写成 JSON 后交回本模块判分；
 *   - 所有状态落在 <cwd>/.dsh-research/paper/state.json，可随时查看、可手工修。
 *
 * v5（改动一）：门禁从「声明驱动」改为「证据驱动」。
 *   4.0.0 的 setGate() 只做字符串校验就写 state.gates[gate]=result，模型一句
 *   「claims 已通过」就能把投稿阶段打开；setStage() 还留了 force=true 硬跳。
 *   现在每道门只接受对应检查器产出的证据（checker + verdict + 产物哈希），
 *   手工置位一律拒绝，force 旁路删除，review 门禁额外要求外部评审来源与时间戳。
 *   代价是历史 state.json 里没有 evidence 的 passed 门禁会被降回 pending（见 load() 的迁移）。
 *
 * 零依赖：只用 node:fs / node:path / node:crypto。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const STAGES = [
  'intake',
  'ideation',
  'literature',
  'plan',
  'figures',
  'draft',
  'compile',
  'review',
  'submission',
];

export const GATES = ['claims', 'figures', 'manuscript', 'citations', 'compile', 'review'];

/**
 * 门禁证据契约：每道门只认一种检查器、一种通过判定。
 * checker 取值对应工具层的检查动作：ledger=research_paper action=ledger、
 * output=research_output_check、lint=research_paper action=lint、
 * ref_audit=research_ref_audit、docx=research_docx action=audit、review=research_paper action=review。
 * artifact 非空表示证据产物文件名固定，且必须提交该文件的 sha256。
 */
export const GATE_EVIDENCE = {
  claims: { checker: 'ledger', minVerdict: 'PASS', artifact: 'CLAIM_LEDGER.json', label: '主张—证据矩阵已冻结' },
  figures: { checker: 'output', minVerdict: 'ok', artifact: null, label: '图件齐备且分辨率达标' },
  manuscript: { checker: 'lint', minVerdict: 'PASS', artifact: null, label: '正文无占位符、无未解析引用' },
  citations: { checker: 'ref_audit', minVerdict: 'clean', artifact: null, label: '参考文献逐条可查、编号自洽' },
  compile: { checker: 'docx|latex', minVerdict: 'ok', artifact: null, label: '稿件能编译或能导出' },
  review: { checker: 'review', minVerdict: 'PASS', artifact: 'REVIEW_REPORT.json', label: '审稿收敛（总分与阻断项）' },
};

/**
 * v4.2（评估报告 A-1）：门禁凭证。
 * 4.1.0 的 applyEvidence 只比对 checker / verdict 两个字符串，模型读完协议顺手写一个
 * evidence 门就开了。现在每道门都要求「对应的检查器在本进程里真实跑过并签发过凭证」：
 * 检查器 PASS 后调用 mintGateTicket()，凭证 5 分钟内有效、消费即删。
 * 凭证只存在于进程内存，跨进程/跨会话不可伪造——手写 evidence 在没有凭证时一律被拒。
 */
const TICKET_TTL_MS = 5 * 60 * 1000;
const GATE_TICKETS = new Map();

/** 检查器 → 该跑哪个工具，用于拒绝时给可执行提示。 */
const CHECKER_HINT = {
  ledger: 'research_paper action=ledger',
  output: 'research_output_check',
  lint: 'research_paper action=lint',
  ref_audit: 'research_ref_audit',
  docx: 'research_docx action=build（生成后自动记账）',
  latex: 'LaTeX 编译后 research_docx action=audit',
  review: 'research_paper action=review',
};

/** 本进程内被工具写过（或生成过）的文件，用于 A-2 判定审稿报告是不是工具自产。 */
const TOOL_WRITES = new Set();

/**
 * v4.2（评估报告 A-2）：审稿来源改为枚举 + 通道判定。
 * 4.1.0 用 /reviewer/ 正则判「外部」，写一个 kind:'reviewer' 就能自己给自己过门。
 */
export const REVIEW_KINDS = ['external-human', 'external-model', 'external-tool'];
const REVIEW_KIND_SET = new Set(REVIEW_KINDS);
/** 报告落盘后至少沉淀这么久才认作「由评审方提交」，挡同轮自产自评。 */
export const REVIEW_SETTLE_MS = 60 * 1000;

function fileKey(file) {
  try {
    return path.resolve(file).toLowerCase();
  } catch {
    return String(file).toLowerCase();
  }
}

/**
 * 检查器通过后签发一次性门禁凭证。只接受契约表里登记的组合，
 * 因此在别处乱调也签不出不存在的证据。
 */
export function mintGateTicket(gate, checker, verdict) {
  const spec = GATE_EVIDENCE[gate];
  if (!spec) return false;
  if (!spec.checker.split('|').includes(str(checker))) return false;
  if (str(verdict) !== spec.minVerdict) return false;
  GATE_TICKETS.set(`${gate}|${str(checker)}`, { at: Date.now() });
  return true;
}

/** 记录「这个文件是工具写的」，供 A-2 判定审稿报告来源。 */
export function markToolWrite(file) {
  if (!file) return false;
  TOOL_WRITES.add(fileKey(file));
  return true;
}

export function wasToolWritten(file) {
  return file ? TOOL_WRITES.has(fileKey(file)) : false;
}

/** 仅供自检/诊断：当前未消费的凭证数。 */
export function openTicketCount() {
  return GATE_TICKETS.size;
}

const STAGE_LABEL = {
  intake: '接料：把结果、图表、笔记收成一份材料',
  ideation: '立题：研究问题、假说、贡献点',
  literature: '文献：检索、精读、引用骨架',
  plan: '计划：主张—证据矩阵、章节页数、图计划',
  figures: '图件：主图与统计图先于正文',
  draft: '起草：分节写正文，逐条挂账',
  compile: '编译：LaTeX 或 docx，机械核验',
  review: '审稿：独立评审、评分阈值、阻断项清零',
  submission: '投稿：投稿包、格式、附件清单',
};

/** 进入某阶段前应已通过的门禁。
 * v5（改动一第四步）：draft 及以上全部硬拦，不再有 force 旁路——
 * 既然证据契约已经落地，「外部已确认」也必须先把外部报告按格式落盘再走证据校验。 */
const ENTRY_GATES = {
  draft: ['claims', 'figures'],
  compile: ['manuscript'],
  review: ['compile'],
  submission: ['claims', 'figures', 'manuscript', 'citations', 'compile', 'review'],
};
const HARD_ENTRY_STAGES = new Set(Object.keys(ENTRY_GATES));

const STAGE_ORDER = new Map(STAGES.map((s, i) => [s, i]));

const MIN_OVERALL = 6;
const PASS_VERDICTS = new Set(['ready', 'almost']);

const nowIso = () => new Date().toISOString();
const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

/** 原子写：先写临时文件再改名，避免半截 JSON。 */
function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

function rel(root, file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function safeRealpath(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    // 目标不存在时 realpath 抛错：退回规范路径，仍能挡住字面穿越
    return path.resolve(p);
  }
}

/** v5（改动十三.4）：先 realpath 再判定，挡住符号链接穿越。 */
function isInside(root, file) {
  const r = safeRealpath(path.resolve(root));
  const f = safeRealpath(path.resolve(file));
  return f === r || f.startsWith(`${r}${path.sep}`);
}

function sha256File(file) {
  return `sha256:${crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}`;
}

/** 在目录里按候选名找一个文件。 */
function findFirst(root, candidates) {
  for (const c of candidates) {
    const p = path.isAbsolute(c) ? c : path.join(root, c);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
}

/** 简单递归收集文本文件，跳过依赖与内部目录。 */
function collectFiles(root, exts, limit = 300) {
  const out = [];
  const skip = new Set(['node_modules', '.git', '.dsh-research', 'dist', 'build', '__pycache__']);
  const walk = (dir, depth) => {
    if (out.length >= limit || depth > 6) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (out.length >= limit) return;
      if (e.name.startsWith('.') && e.name !== '.') continue;
      if (skip.has(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.isFile() && exts.includes(path.extname(e.name).toLowerCase())) out.push(p);
    }
  };
  walk(root, 0);
  return out;
}

function gateOf(state, name) {
  return state?.gates?.[name] ?? 'pending';
}

function gateMark(v) {
  if (v === 'passed') return '✓';
  if (v === 'failed') return '✗';
  return '·';
}

function summarizeClaims(claims) {
  const counts = { verified: 0, partial: 0, 'no-evidence': 0, contradicted: 0, invalid: 0 };
  for (const c of claims) counts[c.status] = (counts[c.status] ?? 0) + 1;
  return counts;
}

function normalizeClaimStatus(raw) {
  const s = str(raw).trim().toLowerCase();
  if (['verified', 'yes', 'supported', 'supported-by-data', 'ok', 'pass'].includes(s)) return 'verified';
  if (['partial', 'partly', 'mixed', 'weak'].includes(s)) return 'partial';
  if (['no-evidence', 'no', 'unverified', 'missing', 'none', 'unknown', 'fail'].includes(s)) return 'no-evidence';
  if (['contradicted', 'contradiction', 'against', 'refuted'].includes(s)) return 'contradicted';
  return 'invalid';
}

export function createPaper({ root = process.cwd() } = {}) {
  const projectRoot = path.resolve(root);
  const dir = path.join(projectRoot, '.dsh-research', 'paper');
  const statePath = path.join(dir, 'state.json');

  function blank() {
    return {
      schema: 'research-suite/paper@2',
      createdAt: nowIso(),
      updatedAt: nowIso(),
      title: '',
      venue: '',
      stage: 'intake',
      gates: Object.fromEntries(GATES.map((g) => [g, 'pending'])),
      evidence: {},
      artifacts: {},
      history: [],
    };
  }

  /**
   * 读档。v5 两处行为变化：
   *   - 坏档不再静默返回 null：抄 project.js 的 .bak 机制，把坏档改名留底并抛给调用方；
   *   - 迁移：无 evidence 的 passed 门禁一律降回 pending（4.0.0 的历史状态不可信）。
   */
  function load() {
    if (!fs.existsSync(statePath)) return null;
    let s;
    try {
      s = readJson(statePath);
    } catch (err) {
      const bak = `${statePath}.bak-${Date.now()}`;
      try {
        fs.renameSync(statePath, bak);
      } catch {
        /* 改名失败也要让调用方看到原始错误 */
      }
      const e = new Error(`状态文件损坏，已备份为 ${path.basename(bak)}：${err.message}`);
      e.code = 'PAPER_STATE_CORRUPT';
      e.backup = bak;
      throw e;
    }
    s.gates = { ...Object.fromEntries(GATES.map((g) => [g, 'pending'])), ...(s.gates ?? {}) };
    s.evidence = s.evidence && typeof s.evidence === 'object' ? s.evidence : {};
    s.artifacts = s.artifacts ?? {};
    s.history = Array.isArray(s.history) ? s.history : [];
    s.stage = STAGES.includes(s.stage) ? s.stage : 'intake';
    // 迁移：声明式 passed 一律作废
    const legacy = GATES.filter((g) => s.gates[g] === 'passed' && !s.evidence[g]);
    if (legacy.length) {
      for (const g of legacy) s.gates[g] = 'pending';
      s.history.push({ at: nowIso(), event: 'migrate', detail: `legacy gate reset（无证据）：${legacy.join('、')}` });
      // 迁移必须落盘：否则 state.json 里永远留着「没有证据的 passed」，
      // 验收条件「任何 passed 门禁都能拿出证据哈希」在文件层面就不成立。
      s.updatedAt = nowIso();
      try {
        writeJson(statePath, s);
      } catch {
        /* 落盘失败不影响读档结果：内存里已经降级，调用方拿到的状态是对的 */
      }
    }
    return s;
  }

  /** 读档失败时返回 { error } 而不是抛：工具层要把可执行的下一步给模型。 */
  function loadSafe() {
    try {
      return { state: load() };
    } catch (err) {
      return { error: `状态文件读不出来：${err.message}` };
    }
  }

  function save(state) {
    state.updatedAt = nowIso();
    writeJson(statePath, state);
    markToolWrite(statePath); // v4.2（A-2）：工具写过的文件不算外部审稿通道
    state._diskUpdatedAt = state.updatedAt;
  }

  /**
   * v5（改动十三.1）：乐观锁。写前复检磁盘上的 updatedAt，
   * 与本对象读档时记下的值不一致就拒绝，让调用方重读重试，而不是静默覆盖别人的改动。
   */
  function saveChecked(state) {
    if (fs.existsSync(statePath)) {
      try {
        const disk = readJson(statePath);
        if (state._diskUpdatedAt && disk.updatedAt && disk.updatedAt !== state._diskUpdatedAt) {
          return { conflict: true, diskUpdatedAt: disk.updatedAt, ours: state._diskUpdatedAt };
        }
      } catch {
        /* 读不出来交给 save 的原子写覆盖；坏档已在 load() 阶段拦下 */
      }
    }
    save(state);
    return { conflict: false };
  }

  function touch(state, event, detail) {
    state.history.push({ at: nowIso(), event, detail: str(detail) });
    if (state.history.length > 200) state.history = state.history.slice(-200);
  }

  function requireState() {
    const { state, error } = loadSafe();
    if (error) return { error };
    if (!state) {
      return { error: `尚未初始化论文工坊。先执行 research_paper action=init（会在 ${rel(projectRoot, statePath)} 建状态文件）。` };
    }
    state._diskUpdatedAt = state.updatedAt;
    return { state };
  }

  /** 把一道门按证据置为 passed。证据不合法就返回 { error }，状态不变。 */
  function applyEvidence(state, gate, ev) {
    const spec = GATE_EVIDENCE[gate];
    if (!spec) return { error: `门禁名无效：${gate || '（空）'}。可选：${GATES.join('、')}。` };
    if (!ev || typeof ev !== 'object') {
      return { error: `门禁 ${gate} 不接受手工置位。请提供 evidence：{checker, verdict, artifactHash?, artifact?}。` };
    }
    const checker = str(ev.checker).trim();
    const allowed = spec.checker.split('|');
    if (!allowed.includes(checker)) {
      return { error: `门禁 ${gate} 需要 ${spec.checker} 的证据，收到 ${checker || '（空）'}。` };
    }
    const verdict = str(ev.verdict).trim();
    if (verdict !== spec.minVerdict) {
      return { error: `门禁 ${gate} 需要 ${spec.minVerdict}，收到 ${verdict || '（空）'}。` };
    }
    // v4.2（A-1）：先验凭证——没有「检查器本进程真实跑过」的记录，手写 evidence 一律不认。
    const ticketKey = `${gate}|${checker}`;
    const ticket = GATE_TICKETS.get(ticketKey);
    if (!ticket) {
      return {
        error:
          `门禁 ${gate} 不接受手写证据：本次会话没有 ${checker} 检查器的执行凭证（或凭证已被用过）。` +
          `先真跑 ${CHECKER_HINT[checker] ?? checker}，它在通过时会签发一次性凭证，随后自动记账。`,
      };
    }
    if (Date.now() - ticket.at > TICKET_TTL_MS) {
      GATE_TICKETS.delete(ticketKey);
      return { error: `门禁 ${gate} 的检查凭证已过期（>5 分钟），请重跑 ${CHECKER_HINT[checker] ?? checker}。` };
    }
    const declared = str(ev.artifact).trim();
    const artifact = declared || spec.artifact;
    if (spec.artifact && !artifact) {
      return { error: `门禁 ${gate} 必须提交证据产物 ${spec.artifact} 及其 artifactHash。` };
    }
    if (spec.artifact && artifact && path.basename(artifact) !== spec.artifact) {
      return { error: `门禁 ${gate} 的证据产物必须是 ${spec.artifact}，收到 ${path.basename(artifact)}。` };
    }
    let hash = null;
    if (artifact) {
      const artifactPath = path.resolve(projectRoot, artifact);
      if (!isInside(projectRoot, artifactPath)) return { error: '证据产物路径越界。' };
      if (!fs.existsSync(artifactPath)) {
        return { error: `证据产物不存在：${rel(projectRoot, artifactPath)}。先让检查器产出它。` };
      }
      hash = sha256File(artifactPath);
      const claimed = str(ev.artifactHash).trim();
      if (claimed && claimed !== hash) {
        return { error: `产物哈希不符（提交 ${claimed.slice(0, 22)}…，实际 ${hash.slice(0, 22)}…）：请重新跑对应检查器并以最新 artifactHash 提交。` };
      }
      if (spec.artifact && !claimed) {
        return { error: `门禁 ${gate} 必须提交 artifactHash（${spec.artifact} 的 sha256）。` };
      }
    }
    GATE_TICKETS.delete(ticketKey); // 凭证消费即删：一道门一次凭证
    state.gates[gate] = 'passed';
    state.evidence[gate] = {
      checker,
      verdict,
      artifact: artifact || null,
      artifactHash: hash,
      at: nowIso(),
      ...(str(ev.note).trim() ? { note: str(ev.note).trim() } : {}),
    };
    touch(state, 'gate', `${gate}: passed via ${checker}（${hash || 'no-artifact'}）`);
    return { ok: true, hash };
  }

  /**
   * 供工具层在检查器 PASS 后直接记账（改动一第三步）。
   * 这样「跑完检查器」与「门禁通过」是同一件事，模型不必再手工补一句 gate passed。
   */
  function recordEvidence(gate, evidence) {
    const { state, error } = requireState();
    if (error) return { ok: false, error };
    const r = applyEvidence(state, gate, evidence);
    if (r.error) return { ok: false, error: r.error };
    const w = saveChecked(state);
    if (w.conflict) {
      return { ok: false, conflict: true, error: `状态文件被别的会话改过（磁盘 ${w.diskUpdatedAt}，本会话 ${w.ours}）：重读后重试。` };
    }
    return { ok: true, gate, artifactHash: r.hash };
  }

  function evidenceLine(state, gate) {
    const ev = state.evidence?.[gate];
    if (!ev) return '';
    return `证据：${ev.checker}/${ev.verdict}${ev.artifactHash ? `｜${ev.artifactHash.slice(0, 19)}…` : ''}${ev.at ? `｜${ev.at.slice(0, 19)}` : ''}`;
  }

  function statusText(state) {
    const lines = [];
    lines.push(`## 论文工坊：${state.title || '（未命名）'}`);
    lines.push('');
    if (state.venue) lines.push(`目标venue：${state.venue}`);
    const idx = STAGE_ORDER.get(state.stage) ?? 0;
    lines.push(`当前阶段：${state.stage}（${idx + 1}/${STAGES.length}）— ${STAGE_LABEL[state.stage] ?? ''}`);
    lines.push('');
    lines.push('门禁（passed 必须带证据）：');
    for (const g of GATES) {
      lines.push(`  ${gateMark(gateOf(state, g))} ${g} — ${GATE_EVIDENCE[g].label}（检查器 ${GATE_EVIDENCE[g].checker}）`);
      const ev = evidenceLine(state, g);
      if (ev) lines.push(`      ${ev}`);
    }
    const pending = GATES.filter((g) => gateOf(state, g) !== 'passed');
    if (pending.length) lines.push(`未通过：${pending.join('、')}`);
    else lines.push('六道门禁全部通过，且每道都有证据。');
    if (Object.keys(state.artifacts).length) {
      lines.push('');
      lines.push('产物：');
      for (const [k, v] of Object.entries(state.artifacts)) lines.push(`  ${k} → ${v}`);
    }
    lines.push('');
    lines.push(`状态文件：${rel(projectRoot, statePath)}`);
    return lines.join('\n');
  }

  function init(args = {}) {
    if (fs.existsSync(statePath)) {
      const { state, error } = loadSafe();
      if (error) return error;
      return [`论文工坊已存在，未覆盖。`, '', statusText(state)].join('\n');
    }
    const s = blank();
    s.title = str(args.title).trim();
    s.venue = str(args.venue).trim();
    touch(s, 'init', s.venue ? `venue=${s.venue}` : '');
    save(s);
    return [`已初始化论文工坊：${rel(projectRoot, statePath)}`, '', statusText(s)].join('\n');
  }

  function setStage(args = {}) {
    const { state, error } = requireState();
    if (error) return error;
    const target = str(args.stage).trim();
    if (!STAGES.includes(target)) {
      return `阶段无效：${target || '（空）'}。可选：${STAGES.join('、')}。`;
    }
    if (args.force !== undefined) {
      return 'v5 已删除 force 旁路：门禁只能由检查器证据打开。若外部已确认，请把外部报告按格式落盘，再跑对应检查器生成证据。';
    }
    const from = state.stage;
    const warnings = [];
    const need = ENTRY_GATES[target] ?? [];
    const blocked = need.filter((g) => gateOf(state, g) !== 'passed');
    if (blocked.length && HARD_ENTRY_STAGES.has(target)) {
      return [
        `未通过门禁，拒绝进入 ${target}（${STAGE_LABEL[target]}）。`,
        '',
        `缺：${blocked.map((g) => `${g}（${gateOf(state, g)}，需要 ${GATE_EVIDENCE[g].checker} 证据）`).join('、')}`,
        '',
        '补齐办法：跑对应检查器（research_paper action=ledger / lint / review，research_output_check，research_ref_audit，research_docx action=audit），',
        '通过时会自动记账；也可显式提交 evidence：action=gate gate=<名> evidence={checker,verdict,artifactHash}。',
      ].join('\n');
    }
    if (blocked.length) {
      warnings.push(`进入 ${target} 前应已通过：${blocked.map((g) => `${g}（${gateOf(state, g)}）`).join('、')}。`);
    }
    if ((STAGE_ORDER.get(target) ?? 0) < (STAGE_ORDER.get(from) ?? 0)) {
      warnings.push(`回退阶段：${from} → ${target}。`);
    }
    state.stage = target;
    touch(state, 'stage', `${from} -> ${target}${str(args.note) ? `；${str(args.note)}` : ''}`);
    const w = saveChecked(state);
    if (w.conflict) return `状态文件被别的会话改过（磁盘 ${w.diskUpdatedAt}）：重读后重试，本次未写入。`;
    const out = [`阶段已设为：${target}（${STAGE_LABEL[target]}）`];
    if (warnings.length) out.push('', ...warnings.map((x) => `⚠ ${x}`));
    const idx = STAGE_ORDER.get(target) ?? 0;
    if (STAGES[idx + 1]) out.push('', `下一步通常是：${STAGES[idx + 1]}`);
    return out.join('\n');
  }

  /** v5：只接受证据，或显式重置为 pending；不接受 result=passed/failed。 */
  function setGate(args = {}) {
    const { state, error } = requireState();
    if (error) return error;
    const gate = str(args.gate).trim();
    const spec = GATE_EVIDENCE[gate];
    if (!spec) return `门禁名无效：${gate || '（空）'}。可选：${GATES.join('、')}。`;

    const result = str(args.result).trim();
    if (result === 'pending') {
      state.gates[gate] = 'pending';
      delete state.evidence[gate];
      touch(state, 'gate', `${gate}: reset to pending`);
      const w = saveChecked(state);
      if (w.conflict) return `状态文件被别的会话改过（磁盘 ${w.diskUpdatedAt}）：重读后重试，本次未写入。`;
      return `门禁 ${gate} 已重置为 pending（证据已清除）。`;
    }
    if (result && result !== 'passed') {
      return `门禁 ${gate} 不接受 result=${result}。v5 只认证据：result=pending 重置，或提交 evidence 让检查器打开它。`;
    }
    if (result === 'passed' && !args.evidence) {
      return [
        `门禁 ${gate} 不接受手工置位。`,
        '',
        `它需要 ${spec.checker} 检查器给出的 ${spec.minVerdict} 证据${spec.artifact ? `，并提交 ${spec.artifact} 的 sha256` : ''}。`,
        '跑完对应工具会自动记账；确需显式提交时用 evidence={checker, verdict, artifactHash?, artifact?}。',
      ].join('\n');
    }

    const r = applyEvidence(state, gate, args.evidence);
    if (r.error) return r.error;
    const w = saveChecked(state);
    if (w.conflict) return `状态文件被别的会话改过（磁盘 ${w.diskUpdatedAt}）：重读后重试，本次未写入。`;
    return `门禁 ${gate} 已由 ${args.evidence.checker} 证据置为 passed${r.hash ? `（${r.hash.slice(0, 22)}…）` : ''}。`;
  }

  function findLedger(args = {}) {
    if (str(args.path)) {
      const p = path.resolve(projectRoot, str(args.path));
      if (!isInside(projectRoot, p)) return { error: '账本路径越界：必须位于当前工作目录内。' };
      if (!fs.existsSync(p)) return { error: `账本不存在：${rel(projectRoot, p)}。` };
      return { file: p };
    }
    const found = findFirst(projectRoot, [
      'paper/plan/CLAIM_LEDGER.json',
      '.dsh-research/paper/CLAIM_LEDGER.json',
      'paper/CLAIM_LEDGER.json',
      'CLAIM_LEDGER.json',
    ]);
    return found ? { file: found } : { error: '没找到 CLAIM_LEDGER.json。用 path 指定，或先按 templates/CLAIM_LEDGER.json 建一份。' };
  }

  function ledger(args = {}) {
    const { file, error } = findLedger(args);
    if (error) return error;
    let doc;
    try {
      doc = readJson(file);
    } catch (err) {
      return `账本不是合法 JSON：${rel(projectRoot, file)}（${err.message}）`;
    }
    const raw = Array.isArray(doc) ? doc : Array.isArray(doc?.claims) ? doc.claims : Array.isArray(doc?.entries) ? doc.entries : null;
    if (!raw) return '账本结构不认识：应为数组，或含 claims / entries 数组的对象。';
    const claims = raw.map((c, i) => {
      const claim = str(c?.claim ?? c?.statement ?? c?.text).trim();
      return {
        id: str(c?.id).trim() || `C${String(i + 1).padStart(2, '0')}`,
        claim,
        status: normalizeClaimStatus(c?.status ?? c?.verdict),
        evidence: str(c?.evidence ?? c?.source ?? c?.anchor).trim(),
      };
    });
    const counts = summarizeClaims(claims);
    const blocking = claims.filter((c) => c.status === 'contradicted' || c.status === 'no-evidence' || c.status === 'invalid');
    const bad = claims.filter((c) => !c.claim);
    const lines = [];
    lines.push(`## 主张—证据账本：${rel(projectRoot, file)}`);
    lines.push('');
    lines.push(`共 ${claims.length} 条：verified ${counts.verified}｜partial ${counts.partial}｜no-evidence ${counts['no-evidence']}｜contradicted ${counts.contradicted}${counts.invalid ? `｜状态非法 ${counts.invalid}` : ''}`);
    if (bad.length) lines.push(`⚠ ${bad.length} 条缺主张文本（id：${bad.map((c) => c.id).join('、')}）。`);
    if (blocking.length) {
      lines.push('');
      lines.push('必须处理（投稿前清零）：');
      for (const c of blocking.slice(0, 40)) {
        const label = c.status === 'invalid' ? '状态非法' : c.status === 'contradicted' ? '与证据矛盾' : '无证据';
        lines.push(`  - ${c.id}［${label}］${c.claim.slice(0, 80) || '（空）'}${c.evidence ? ` → ${c.evidence}` : ''}`);
      }
      if (blocking.length > 40) lines.push(`… 另有 ${blocking.length - 40} 条`);
    }
    const partial = claims.filter((c) => c.status === 'partial');
    if (partial.length) {
      lines.push('');
      lines.push('需要弱化表述（partial）：');
      for (const c of partial.slice(0, 20)) lines.push(`  - ${c.id} ${c.claim.slice(0, 80)}`);
    }
    const verdict = blocking.length || bad.length ? 'FAIL' : partial.length ? 'WARN' : 'PASS';
    lines.push('');
    lines.push(`结论：${verdict}${verdict === 'PASS' ? '（可进入下一阶段）' : verdict === 'WARN' ? '（可继续，但正文需按 partial 降调）' : '（先补证据或删主张，不要写进正文）'}`);

    // v5：PASS 直接把 claims 门禁按证据打开，不再只写 history
    const { state, error: stErr } = loadSafe();
    if (state && !stErr) {
      state._diskUpdatedAt = state.updatedAt;
      touch(state, 'ledger', `${rel(projectRoot, file)}: ${verdict}`);
      state.artifacts.claims = rel(projectRoot, file);
      if (verdict === 'PASS') {
        mintGateTicket('claims', 'ledger', 'PASS');
        const r = applyEvidence(state, 'claims', {
          checker: 'ledger',
          verdict: 'PASS',
          artifact: rel(projectRoot, file),
          artifactHash: sha256File(file),
        });
        if (r.error) lines.push('', `⚠ 门禁 claims 未能自动记账：${r.error}`);
        else lines.push('', `门禁 claims 已由本次 ledger 检查置为 passed（${r.hash.slice(0, 22)}…）。`);
      } else if (state.gates.claims === 'passed') {
        state.gates.claims = 'failed';
        delete state.evidence.claims;
        lines.push('', '门禁 claims 已回退为 failed：账本不再是 PASS。');
      }
      const w = saveChecked(state);
      if (w.conflict) lines.push('', `⚠ 状态文件被别的会话改过，本次门禁未写入（磁盘 ${w.diskUpdatedAt}）。`);
    }
    return lines.join('\n');
  }

  /** 解析 .bib 里的 key 集合；找不到就返回 null。 */
  function loadBibKeys(args = {}) {
    let bib = str(args.bib).trim() ? path.resolve(projectRoot, str(args.bib)) : null;
    if (bib && !isInside(projectRoot, bib)) return { error: 'bib 路径越界。' };
    if (!bib) {
      const bibs = collectFiles(projectRoot, ['.bib'], 5);
      if (bibs.length) bib = bibs[0];
    }
    if (!bib || !fs.existsSync(bib)) return { bib: null, keys: null };
    const text = fs.readFileSync(bib, 'utf8');
    const keys = new Set();
    for (const m of text.matchAll(/@\w+\s*\{\s*([^,\s]+)\s*,/g)) keys.add(m[1].trim());
    return { bib: rel(projectRoot, bib), keys };
  }

  function analyzeText(file, text, bibKeys, begins, ends) {
    const findings = [];
    const lines = text.split(/\r?\n/);
    const relFile = rel(projectRoot, file);
    const add = (lineNo, code, message, severity = 'error') => {
      findings.push({ file: relFile, line: lineNo, code, message, severity });
    };
    const markerRe = /\b(TODO|FIXME|NEED-CITE|CITATION[- ]NEEDED|TBD|XXX|\?\?\?)\b/i;
    const priorityRe = /\b(novel|first[- ]ever|state[- ]of[- ]the[- ]art|SOTA|breakthrough)\b|首次|首个|国际领先|填补空白|最佳结果/i;
    let heading = null;
    let headingLine = 0;
    let contentSinceHeading = 0;
    const citeKeys = new Set();
    let bibHits = 0;
    lines.forEach((line, i) => {
      const lineNo = i + 1;
      if (markerRe.test(line)) add(lineNo, 'TODO_MARKER', `占位标记：${line.trim().slice(0, 90)}`);
      if (/\\(?:todo|missingcite)\s*\{/.test(line) || /\[待补\]|\[待定\]|【待补】/.test(line)) {
        add(lineNo, 'TODO_MARKER', `占位内容：${line.trim().slice(0, 90)}`);
      }
      if (priorityRe.test(line)) add(lineNo, 'PRIORITY_WORD', `优先性/绝对化措辞，需证据或改写：${line.trim().slice(0, 90)}`, 'warn');
      // 标题与空章节
      const h = line.match(/^\s*#{1,6}\s+(.+)$/) || line.match(/^\s*\\(section|subsection|subsubsection)\*?\{([^}]*)\}/);
      if (h) {
        if (heading && contentSinceHeading === 0) {
          add(headingLine, 'EMPTY_SECTION', `章节「${heading}」没有正文。`);
        }
        heading = (h[2] ?? h[1] ?? '').trim();
        headingLine = lineNo;
        contentSinceHeading = 0;
        return;
      }
      if (line.trim()) contentSinceHeading += 1;
      // 引用键
      for (const m of line.matchAll(/\\cite[a-zA-Z]*\*?(?:\[[^\]]*\])*\{([^}]+)\}/g)) {
        for (const k of m[1].split(',')) {
          const key = k.trim();
          if (!key) continue;
          citeKeys.add(key);
          if (bibKeys && bibKeys.size && !bibKeys.has(key)) {
            bibHits += 1;
            add(lineNo, 'CITE_UNKNOWN', `引用键不在 bib 中：${key}`);
          }
        }
      }
      if (/\\begin\{(\w+)\}/.test(line)) {
        for (const m of line.matchAll(/\\begin\{(\w+)\}/g)) begins[m[1]] = (begins[m[1]] ?? 0) + 1;
      }
      if (/\\end\{(\w+)\}/.test(line)) {
        for (const m of line.matchAll(/\\end\{(\w+)\}/g)) ends[m[1]] = (ends[m[1]] ?? 0) + 1;
      }
    });
    for (const env of new Set([...Object.keys(begins), ...Object.keys(ends)])) {
      if ((begins[env] ?? 0) !== (ends[env] ?? 0)) {
        add(0, 'ENV_MISMATCH', `环境 ${env} 起止不匹配（begin ${begins[env] ?? 0} / end ${ends[env] ?? 0}）。`);
      }
    }
    return { findings, citeKeys, bibHits };
  }

  function lint(args = {}) {
    const targetArg = str(args.path).trim();
    const target = targetArg ? path.resolve(projectRoot, targetArg) : projectRoot;
    if (!isInside(projectRoot, target)) return '路径越界：只能核验当前工作目录内的文件。';
    if (!fs.existsSync(target)) return `路径不存在：${rel(projectRoot, target)}。`;
    const { bib, keys: bibKeys, error: bibError } = loadBibKeys(args);
    if (bibError) return bibError;
    const files = fs.statSync(target).isDirectory() ? collectFiles(target, ['.md', '.tex', '.txt']) : [target];
    if (!files.length) return '没找到可核验的 .md / .tex / .txt 文件。';
    const all = [];
    let words = 0;
    const begins = {};
    const ends = {};
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      words += text.split(/\s+/).filter(Boolean).length;
      const r = analyzeText(file, text, bibKeys, begins, ends);
      all.push(...r.findings);
    }
    const errors = all.filter((f) => f.severity !== 'warn');
    const warns = all.filter((f) => f.severity === 'warn');
    const lines = [];
    lines.push(`## 稿件机械核验：${files.length} 个文件｜${words} 词`);
    if (bib) lines.push(`参考文献：${bib}（${bibKeys?.size ?? 0} 个 key）`);
    else lines.push('参考文献：未找到 .bib，跳过引用键核对。');
    lines.push('');
    if (!errors.length && !warns.length) lines.push('没有发现问题：无占位符、无未解析引用、环境配对正常。');
    for (const f of all.slice(0, 80)) {
      lines.push(`${f.file}${f.line ? `:${f.line}` : ''} [${f.code}] ${f.message}`);
    }
    if (all.length > 80) lines.push(`… 另有 ${all.length - 80} 条`);
    const verdict = errors.length ? 'FAIL' : 'PASS';
    lines.push('');
    lines.push(`结论：${verdict}（错误 ${errors.length} 条，提示 ${warns.length} 条）`);

    // v5：PASS 自动打开 manuscript 门禁（证据=被核文件的 sha256）
    const { state, error: stErr } = loadSafe();
    if (state && !stErr) {
      state._diskUpdatedAt = state.updatedAt;
      touch(state, 'lint', `${files.length} 文件，错误 ${errors.length}`);
      if (verdict === 'PASS') {
        const first = files[0];
        mintGateTicket('manuscript', 'lint', 'PASS');
        const r = applyEvidence(state, 'manuscript', {
          checker: 'lint',
          verdict: 'PASS',
          artifact: rel(projectRoot, first),
          artifactHash: sha256File(first),
          note: `lint ${files.length} 文件 0 错误`,
        });
        if (r.error) lines.push('', `⚠ 门禁 manuscript 未能自动记账：${r.error}`);
        else lines.push('', `门禁 manuscript 已由本次 lint 置为 passed（${r.hash.slice(0, 22)}…）。`);
      } else if (state.gates.manuscript === 'passed') {
        state.gates.manuscript = 'failed';
        delete state.evidence.manuscript;
        lines.push('', '门禁 manuscript 已回退为 failed。');
      }
      const w = saveChecked(state);
      if (w.conflict) lines.push('', `⚠ 状态文件被别的会话改过，本次门禁未写入（磁盘 ${w.diskUpdatedAt}）。`);
    }
    return lines.join('\n');
  }

  function normalizeVerdict(raw) {
    const v = str(raw).trim().toLowerCase();
    if (['ready', 'accept', 'accept-with-minor', 'almost', 'minor', 'minor-revision', 'accept-after-minor'].includes(v)) {
      return v === 'almost' || v === 'minor' || v === 'minor-revision' || v === 'accept-after-minor' ? 'almost' : v === 'accept' ? 'ready' : 'almost';
    }
    if (['revise', 'major', 'major-revision', 'not-ready', 'reject'].includes(v)) return ['revise', 'major', 'major-revision'].includes(v) ? 'revise' : 'reject';
    return 'unknown';
  }

  function scoreMean(scores) {
    if (!scores) return null;
    const vals = Array.isArray(scores)
      ? scores.map((x) => Number(x?.score ?? x))
      : Object.values(scores).map((x) => Number(x?.score ?? x));
    const nums = vals.filter((n) => Number.isFinite(n));
    if (!nums.length) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }

  function review(args = {}) {
    const given = str(args.path).trim();
    const file = given
      ? path.resolve(projectRoot, given)
      : findFirst(projectRoot, [
          '.dsh-research/paper/REVIEW_REPORT.json',
          'paper/review/REVIEW_REPORT.json',
          'paper/REVIEW_REPORT.json',
          'REVIEW_REPORT.json',
        ]);
    if (!file) return '没找到 REVIEW_REPORT.json。用 path 指定，或按 templates/REVIEW_REPORT.md 的机读 JSON 段写一份。';
    if (!isInside(projectRoot, file)) return '路径越界：审稿报告必须在当前工作目录内。';
    let doc;
    try {
      doc = readJson(file);
    } catch (err) {
      return `审稿报告不是合法 JSON：${rel(projectRoot, file)}（${err.message}）。注意门禁只认 JSON，不认 Markdown 表格。`;
    }
    const scores = doc.scores ?? doc.dimensions ?? doc.rubric;
    let overall = Number(doc.overall ?? doc.score ?? doc.total);
    if (!Number.isFinite(overall)) overall = scoreMean(scores);
    if (!Number.isFinite(overall)) return '审稿报告缺 overall 或可解析的 scores，无法判分。';
    if (overall < 0 || overall > 10) return `overall=${overall} 越界，应为 0–10。`;
    const verdict = normalizeVerdict(doc.verdict ?? doc.decision);
    const blocking = Array.isArray(doc.blocking) ? doc.blocking : [];
    const nonBlocking = Array.isArray(doc.non_blocking) ? doc.non_blocking : Array.isArray(doc.nonBlocking) ? doc.nonBlocking : [];
    const blockingProblems = blocking.map((b) => (typeof b === 'string' ? b : str(b?.problem ?? b?.issue ?? b?.message))).filter(Boolean);

    // v4.2（A-2）：来源判定从「字符串里出现 reviewer 就算外部」改成
    // 枚举白名单 + 通道判定：报告必须是磁盘上真实存在、且不是本工具链自己写出来的文件。
    // 「落盘 ≥60 秒」只作为提示不计入门禁：评审方按 README 的流程是写好报告立刻跑 review，
    // 硬卡 60 秒会把正常用法卡死，而真正能自评自过的漏洞是「同一进程把自己写的文件当外审」，那条
    // 由 toolWritten 拦（下面 channelOk 已包含）。
    const reviewer = doc.reviewer ?? {};
    const kind = str(typeof reviewer === 'string' ? reviewer : reviewer.kind ?? reviewer.independence)
      .trim()
      .toLowerCase();
    const external = REVIEW_KIND_SET.has(kind);
    const stamped = /^\d{4}-\d{2}-\d{2}T/.test(str(doc.generatedAt ?? doc.timestamp));
    let stat = null;
    try {
      stat = fs.statSync(file);
    } catch (err) {
      stat = null;
    }
    // 用「最后一次写入」的时间算沉淀：Windows 上 birthtimeMs 是创建时间，
    // 取 max(mtime,birthtime) 等于永远判「刚落盘」，评审方放文件等多久都没用。
    const ageMs = stat ? Math.max(0, Date.now() - (stat.mtimeMs || stat.birthtimeMs || 0)) : 0;
    const toolWritten = wasToolWritten(file);
    const settled = ageMs >= REVIEW_SETTLE_MS;
    const channelOk = external && !toolWritten;

    const pass =
      overall >= MIN_OVERALL && PASS_VERDICTS.has(verdict) && blocking.length === 0 && channelOk && stamped;
    const lines = [];
    lines.push(`## 审稿门禁：${rel(projectRoot, file)}`);
    const round = doc.round ?? doc.review_round;
    if (round != null) lines.push(`轮次：${round}`);
    if (kind) lines.push(`评审来源：${kind}${channelOk ? '（外部/独立，通道校验通过）' : '（未通过外部通道校验）'}`);
    lines.push(
      `通道：${toolWritten ? '工具自产（拒绝）' : '外部提交'}｜落盘 ${Math.round(ageMs / 1000)} 秒（门槛 ${REVIEW_SETTLE_MS / 1000} 秒）`,
    );
    lines.push(`总分：${overall.toFixed(1)}/10（阈值 ≥${MIN_OVERALL}）｜verdict：${verdict}`);
    lines.push(`阻断项：${blocking.length} 条${nonBlocking.length ? `｜非阻断 ${nonBlocking.length} 条` : ''}`);
    if (blockingProblems.length) {
      for (const p of blockingProblems.slice(0, 20)) lines.push(`  - ${p.slice(0, 120)}`);
    }
    lines.push('');
    if (verdict === 'unknown') lines.push('⚠ verdict 无法识别，按不通过处理。可用 ready / almost / revise / reject。');
    if (overall < MIN_OVERALL) lines.push(`⚠ 总分低于阈值：还差 ${(MIN_OVERALL - overall).toFixed(1)} 分。`);
    if (blocking.length) lines.push('⚠ 先清零阻断项，再复评；不要用平均分掩盖单点硬伤。');
    if (!external) {
      lines.push(`⚠ reviewer.kind 不在白名单（只认 ${REVIEW_KINDS.join(' / ')}），不作为通过依据。`);
    }
    if (external && toolWritten) {
      lines.push('⚠ 这份报告是本工具链写出来的文件：自己生成的报告不能当作独立评审。请让评审方另行提交。');
    }
    if (external && !toolWritten && !settled) {
      lines.push(
        `⚠ 报告落盘不足 ${REVIEW_SETTLE_MS / 1000} 秒：请先把报告交给评审方放置/确认，再回来重跑 action=review（防同一轮自产自评）。`,
      );
    }
    if (!stamped) lines.push('⚠ 报告缺 generatedAt/timestamp（ISO 时间戳），不作为通过依据。');
    lines.push(`结论：${pass ? 'PASS，可进入投稿阶段' : 'FAIL，继续修'}。`);

    const { state, error: stErr } = loadSafe();
    if (state && !stErr) {
      state._diskUpdatedAt = state.updatedAt;
      state.artifacts.review = rel(projectRoot, file);
      if (pass) {
        mintGateTicket('review', 'review', 'PASS');
        const r = applyEvidence(state, 'review', {
          checker: 'review',
          verdict: 'PASS',
          artifact: rel(projectRoot, file),
          artifactHash: sha256File(file),
        });
        if (r.error) {
          lines.push('', `⚠ 门禁 review 未能记账：${r.error}`);
        } else {
          lines.push('', `门禁 review 已由外部评审报告置为 passed（${r.hash.slice(0, 22)}…）。`);
        }
      } else {
        state.gates.review = 'failed';
        delete state.evidence.review;
      }
      touch(state, 'review', `${overall.toFixed(1)}/${verdict} → ${pass ? 'passed' : 'failed'}`);
      const w = saveChecked(state);
      if (w.conflict) lines.push('', `⚠ 状态文件被别的会话改过，本次门禁未写入（磁盘 ${w.diskUpdatedAt}）。`);
    }
    return lines.join('\n');
  }

  function next() {
    const { state, error } = requireState();
    if (error) return error;
    const stage = state.stage;
    const idx = STAGE_ORDER.get(stage) ?? 0;
    const lines = [`当前阶段：${stage}（${STAGE_LABEL[stage]}）`, ''];
    const pending = GATES.filter((g) => gateOf(state, g) !== 'passed');
    if (stage === 'submission' && pending.length) {
      lines.push(`还没到投稿：先补 ${pending.join('、')}。`);
    } else if (stage === 'review') {
      lines.push('下一步：把审稿报告写成 JSON（reviewer.kind 标记外部评审、generatedAt 写 ISO 时间戳），跑 research_paper action=review；PASS 后 action=stage stage=submission。');
    } else if (stage === 'draft') {
      lines.push('下一步：分节写正文，逐条挂账；写完后 action=lint 机械核验，再 action=stage stage=compile。');
    } else if (idx + 1 < STAGES.length) {
      const n = STAGES[idx + 1];
      lines.push(`下一步：进入 ${n}（${STAGE_LABEL[n]}）。`);
      const need = ENTRY_GATES[n] ?? [];
      for (const g of need) {
        lines.push(`  - ${gateOf(state, g) === 'passed' ? '✓' : '·'} ${g}（当前 ${gateOf(state, g)}；检查器 ${GATE_EVIDENCE[g].checker}）`);
      }
    } else {
      lines.push('已到投稿阶段：核对投稿包与附件清单。');
    }
    lines.push('');
    lines.push('提醒：门禁只是机械底线，正文的主张与数字仍要回账本核对。');
    return lines.join('\n');
  }

  function runAction(action, args = {}) {
    switch (action) {
      case 'init':
        return init(args);
      case 'status': {
        const { state, error } = loadSafe();
        if (error) return error;
        return state ? statusText(state) : '尚未初始化论文工坊。先执行 research_paper action=init。';
      }
      case 'stage':
        return setStage(args);
      case 'gate':
        return setGate(args);
      case 'ledger':
        return ledger(args);
      case 'lint':
        return lint(args);
      case 'review':
        return review(args);
      case 'next':
        return next();
      default:
        return `未知 action：${action}。可用：init、status、stage、gate、ledger、lint、review、next。`;
    }
  }

  return { projectRoot, dir, statePath, runAction, load, loadSafe, recordEvidence, STAGES, GATES, GATE_EVIDENCE };
}
