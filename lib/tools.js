/**
 * dsh-research-suite v4.3.1 · tools
 *
 * 16 个工具：15 个只读/写作辅助 + research_paper 论文工坊。全部零宿主依赖：parameters 直接给编译好的 JSON Schema，
 * output.render 返回 ContentBlock[]，execute 返回 canonical 字符串。
 *
 * v5（改动十二）：canonical 值从「裸字符串」升级为「结构化信封」。
 *   4.0.0 的 output.schema 是 {type:'string'}，所有错误都折进字符串里——调用方要解析
 *   「哪一层出错、能不能重试、下一步做什么」只能靠正则猜。这里统一成
 *   { ok, code, message, hint, retryable, data, text }：
 *     · ok=false 时 code/retryable/hint 一定非空，模型能直接决定是重试还是换路；
 *     · ok=true 时 data 是该工具的结构化结果，text 是给人看的渲染（render 用它）。
 *   长输出统一分页（默认 6000 字符，offset/limit），不再把整份目录塞进上下文。
 *   兼容性：canonical 仍经 output.schema 校验，schema 用 {type:'object'}——
 *   0.2.x 与 0.3.0-rc.1 的 dsh-tools 都支持 object 型 JsonSchemaNode。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createVerify } from './verify.js';

/**
 * 兄弟模块惰性装载：任何一块坏掉都不该把整个插件带崩（0.2.2 工具静默消失的教训）。
 * 装载失败时抛出的错误由 makeTool 的 try/catch 转成一句可读提示。
 */
const LAZY = new Map();
async function loadDocx(core) {
  if (!LAZY.has('docx')) {
    const mod = await import('./docx.js');
    LAZY.set('docx', mod.createDocx(core));
  }
  return LAZY.get('docx');
}
async function loadLit(core) {
  if (!LAZY.has('lit')) {
    const mod = await import('./litsearch.js');
    LAZY.set('lit', mod.createLitSearch(core));
  }
  return LAZY.get('lit');
}
async function loadPaper(core, root) {
  // v4.2（C-3）：与 loadDocx / loadLit 一致走 LAZY 缓存；
  // 论文状态全部在磁盘（<root>/.dsh-research/paper/state.json），实例本身无状态。
  const key = `paper:${path.resolve(root || process.cwd())}`;
  if (!LAZY.has(key)) {
    const mod = await import('./paper.js');
    LAZY.set(key, mod.createPaper({ root: root || process.cwd() }));
  }
  return LAZY.get(key);
}
async function loadProject(core) {
  const mod = await import('./project.js');
  return mod.createProject(core, { root: process.cwd() });
}

// ---------------------------------------------------------------------------
// 结构化输出信封（v5 · 改动十二）
// ---------------------------------------------------------------------------

const PAGE_DEFAULT = 6000;
/**
 * v4.2（评估报告 B-6）：research_playbook 的唯一交付物就是完整融合协议
 * （国自然场景实测 9,811 字符），默认 6,000 会把它腰斩，还附一句「续读用 offset」。
 * 协议不能分页读：模型拿到半份协议却被告诫「不许压缩成已完成」。这里单独给 20,000。
 */
const PAGE_OVERRIDE = { research_playbook: 20000 };
/** 这些工具自己处理 offset/limit（或 limit 不是字符数），信封层不得二次截断。 */
const SELF_PAGED_TOOLS = new Set(['research_playbook', 'research_catalog', 'research_kb_read', 'research_standard']);

const ENVELOPE_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    code: { type: 'string' },
    message: { type: 'string' },
    hint: { type: 'string' },
    retryable: { type: 'boolean' },
    data: {},
    text: { type: 'string' },
    page: {
      type: 'object',
      properties: {
        offset: { type: 'integer' },
        limit: { type: 'integer' },
        total: { type: 'integer' },
        truncated: { type: 'boolean' },
        nextOffset: { type: 'integer' },
      },
    },
  },
  required: ['ok', 'code', 'message', 'retryable', 'text'],
  additionalProperties: true,
};

/** 长文本分页：默认 6000 字符，超出给 nextOffset，调用方可续读。 */
function paginate(text, offset = 0, limit = PAGE_DEFAULT) {
  const s = String(text ?? '');
  const total = s.length;
  const off = Math.max(0, Math.min(total, Number.isFinite(Number(offset)) ? Math.floor(Number(offset)) : 0));
  const lim = Math.max(200, Math.min(200000, Number.isFinite(Number(limit)) ? Math.floor(Number(limit)) : PAGE_DEFAULT));
  const slice = s.slice(off, off + lim);
  const truncated = off + lim < total;
  return {
    text: truncated ? `${slice}\n…（已分页：显示 ${off}–${off + slice.length} / 共 ${total} 字符，续读用 offset=${off + lim}）` : slice,
    page: { offset: off, limit: lim, total, truncated, ...(truncated ? { nextOffset: off + lim } : {}) },
  };
}

/** 成功信封。text 是给人看的渲染，data 是结构化结果。 */
function okEnvelope(text, data = null, { offset, limit, code = 'ok', message = '' } = {}) {
  const p = paginate(text, offset, limit);
  return {
    ok: true,
    code,
    message: message || 'ok',
    hint: '',
    retryable: false,
    data,
    text: p.text,
    ...(p.page.truncated ? { page: p.page } : {}),
  };
}

/** 失败信封。code/retryable/hint 必须给全，模型才能决定下一步。 */
function errEnvelope(code, message, { hint = '', retryable = false, data = null, text = null } = {}) {
  const body = text ?? `[research-suite] ${code}：${message}${hint ? `\n下一步：${hint}` : ''}`;
  return {
    ok: false,
    code: String(code),
    message: String(message),
    hint: String(hint),
    retryable: Boolean(retryable),
    data,
    text: body,
  };
}

const structuredOutput = () => ({
  schema: ENVELOPE_SCHEMA,
  render: (_args, value) => [{ type: 'text', text: String(value?.text ?? '') }],
});

function str(description) {
  return { type: 'string', description };
}

/**
 * 整数参数。
 * v5：不再写 minimum/maximum——DSH 0.3.0-rc.1 的 enforced JSON Schema 子集只认
 * type/oneOf/properties/required/additionalProperties/items/enum/const + 注解，
 * 任何其它关键字（minimum/maximum/pattern…）在走 schema 编译的路径上会被判违规。
 * 取值范围改写进 description，模型照样看得到。
 */
function int(description, min, max) {
  const range = Number.isFinite(min) && Number.isFinite(max) ? `（取值 ${min}–${max}）` : '';
  return { type: 'integer', description: `${description}${range}` };
}

/** 分页参数：所有可能返回长文本的工具都挂这两个。 */
const pageProps = () => ({
  offset: int('长输出分页起点（字符）。默认 0。', 0, 10_000_000),
  limit: int('单次返回的最大字符数。默认 6000；需要全文就翻页续读。', 200, 200000),
});

/**
 * 把任意返回值压成「无损 JSON」。
 * DSH 0.2.x 与 0.3.0-rc.1 的执行管线都会先 snapshotJsonValue 再按 output.schema 校验：
 * 对象里出现 undefined / 函数 / 循环引用会直接判 INVALID_TOOL_OUTPUT，工具整次调用失败。
 * 这里统一做一次 JSON 往返，把 undefined 属性丢掉、Date 转字符串、NaN/Infinity 转 null；
 * 往返失败（循环引用等）就退化成一句可读的错误信封，绝不让工具抛未捕获异常。
 */
function jsonSafe(value, fallbackCode) {
  try {
    const text = JSON.stringify(value);
    if (typeof text !== 'string') return errEnvelope(fallbackCode, '返回值不是可序列化的 JSON', { hint: '这是插件内部问题，请把工具名与入参反馈给维护者' });
    return JSON.parse(text);
  } catch (err) {
    return errEnvelope(fallbackCode, '返回值序列化失败：' + (err && err.message ? err.message : String(err)), {
      hint: '这是插件内部问题（通常是 data 里混进了循环引用），请把工具名与入参反馈给维护者',
    });
  }
}

/** data 过大时丢弃它，只保留 text——canonical 值要进模型上下文，不能无限大。 */
const DATA_MAX_CHARS = 20000;

function makeTool(core, { name, description, parameters, run }) {
  return {
    name,
    description,
    parameters,
    output: structuredOutput(),
    async execute(args, exec) {
      try {
        const out = await run(args ?? {}, exec);
        // 工具实现可以直接返回信封，也可以返回字符串（自动包成成功信封）
        const envelope = out && typeof out === 'object' && typeof out.ok === 'boolean' && typeof out.text === 'string'
          ? out
          : okEnvelope(String(out ?? ''), null, (() => {
              // 这些工具的 offset/limit 是自有语义（字符分页在工具内部完成，或 limit 表示卡片/条数）。
              // 若再交给信封层分页，会把已经截好的正文二次截断并丢失每页尾部内容。
              if (SELF_PAGED_TOOLS.has(name)) return { offset: 0, limit: 200000 };
              return { offset: args?.offset, limit: args?.limit ?? PAGE_OVERRIDE[name] };
            })());
        const safe = jsonSafe(envelope, `${name}_unserializable`);
        if (safe.ok && safe.data !== null && safe.data !== undefined) {
          const size = JSON.stringify(safe.data).length;
          if (size > DATA_MAX_CHARS) {
            safe.data = { dropped: true, reason: `结构化结果 ${size} 字符超过 ${DATA_MAX_CHARS} 上限，已省略；正文见 text` };
          }
        }
        return safe;
      } catch (err) {
        const msg = err && err.message ? err.message : String(err);
        // 装载失败/模块缺失属于「换工具」而不是「重试」，明确标 retryable=false
        return errEnvelope(`${name}_failed`, msg, {
          hint: '若提示模块缺失，请确认插件目录完整（npm pack 后解压到 profile 的 plugins 目录）',
          retryable: false,
        });
      }
    },
  };
}

function bulletMembers(cap) {
  const lines = [];
  for (const m of cap.members ?? []) {
    lines.push(`  · ${m.skill}〔${m.verdict}〕`);
    if (m.best_at?.length) lines.push(`      擅长：${m.best_at.join('；')}`);
    if (m.limits?.length) lines.push(`      短板：${m.limits.join('；')}`);
    if (m.take?.length) lines.push(`      取用：${m.take.join('；')}`);
  }
  return lines;
}

function formatPlaybook(cap, hits) {
  const out = [];
  out.push(`■ ${cap.id} · ${cap.label}（域 ${cap.domain}／${cap.domainLabel}）`);
  if (hits?.length) out.push(`触发命中：${hits.join('、')}`);
  out.push(`接什么：${(cap.inputs ?? []).join('、') || '见协议'}`);
  out.push(`交什么：${cap.summary}`);
  if (cap.domain === 'grant' && cap.id !== 'grant.policy-gate') {
    out.push('国自然前置：首次核对本年度/项目类别/模板/AI 边界时先落 grant.policy-gate；已确认范围可直接按本卡执行。');
  }
  out.push('');
  out.push('【融合协议·照此执行】');
  (cap.protocol ?? []).forEach((step, i) => {
    out.push(`${i + 1}. ${step.step}`);
    out.push(`   来源：${step.from}`);
    out.push(`   做法：${step.do}`);
    out.push(`   细则：${step.detail}`);
  });
  if (cap.decide?.length) {
    out.push('');
    out.push('【分歧点·怎么选】');
    for (const d of cap.decide) out.push(`- 当${d.when} → 用 ${d.use}，而不是 ${d.instead_of}。因为：${d.why}`);
  }
  if (cap.gates?.length) {
    out.push('');
    out.push('【判据与红线·交付前逐条核】');
    for (const g of cap.gates) out.push(`- ${g}`);
  }
  if (cap.outputs?.length) {
    out.push('');
    out.push(`交付物：${cap.outputs.join('；')}`);
  }
  if (cap.kb?.length) {
    out.push(`需要原文细节时：${cap.kb.map((k) => `research_kb_read name=${k}`).join(' 或 ')}（最多读 2 个）`);
  }
  out.push('');
  out.push('【成员账本·谁被取用了什么】');
  out.push(...bulletMembers(cap));
  return out.join('\n');
}

/** v4.3.1：把当前卡放回科研流程，只透露下一步；按需模式不混入线性阶段。 */
function formatStepNav(route) {
  if (!route || !route.step) return '';
  const out = [];
  out.push('【步骤导航·下一步再按需选卡】');
  const stageLabel = route.step.parallel
    ? `按需模式 ${route.step.no} · ${route.step.name}`
    : `阶段 ${route.step.no}/${route.total} · ${route.step.name}`;
  out.push(`当前流程：${route.workflowLabel}（${stageLabel}）`);
  if (route.step.handoff) out.push(`本步交接：${route.step.handoff}`);
  if (route.next?.length) {
    route.next.forEach((s, i) => {
      out.push(`- ${i === 0 ? '下一步' : '再下一步'} → ${s.capability} ${s.name}`);
      out.push(`  何时切：${s.when}`);
      out.push(`  调用：research_playbook(task="<这一步要做的事>", domain="${s.capability.split('.')[0]}")；已定位流程时传 stage="${route.workflowId} 阶段${s.no} ${s.name}"`);
      if (s.alternatives?.length) out.push(`  同阶段替代：${s.alternatives.join('、')}`);
    });
  } else {
    out.push(route.step.parallel
      ? '- 这是按需模式入口，不强制串入线性八阶段；完成后按交付物过 research_gate。'
      : '- 已到本流程最后一步：先按当前卡交付并过 research_gate，不要额外预读其他技能。');
  }
  const parallel = (route.parallel ?? []).filter((p) => !route.step.parallel || p.capability !== route.step.capability);
  if (parallel.length) {
    out.push(`- 按需模式（非必经）→ ${parallel.map((p) => `${p.capability} ${p.name}`).join('；')}；需要严格建档时再按 stage="${route.workflowId} 阶段${parallel[0].no} ${parallel[0].name}" 取卡`);
  }
  if (route.alternatives?.length) {
    const shown = route.alternatives.slice(0, 2).map((a) => `${a.workflowLabel}（${a.workflowId} 阶段${a.no} ${a.name}）`).join('；');
    out.push(`- 其他流程位置：${shown}；若本轮属于该流程，请传 stage="${route.alternatives[0].workflowId} 阶段${route.alternatives[0].no} ${route.alternatives[0].name}"`);
  }
  out.push('读法：只执行当前卡、按需最多读 kb 里的 2 个源技能/资产；不要从头到尾读插件或全部 SOP。');
  return out.join('\n');
}

function formatGateSection(core, section) {
  const gates = core.gates;
  if (!gates) return '[research-suite] data/gates.json 不存在或不可解析。';
  const titles = {
    data: '数据六道闸门（统计数字落地前必过）',
    selfcheck: '交付自检',
    mutex: '技能互斥对（同一任务不要同时启用）',
    forbidden: '禁止事项',
    hard: '硬规则',
    handoffs: '交接物（角色/阶段之间传什么文件）',
  };
  const keys = {
    data: ['dataGates'],
    selfcheck: ['selfCheck'],
    mutex: ['mutex'],
    forbidden: ['forbidden'],
    hard: ['hardRules', 'hard'],
    handoffs: ['handoffs'],
  };
  const wanted = section && section !== 'all' ? [section] : Object.keys(titles);
  const out = [];
  for (const key of wanted) {
    const candidates = keys[key] ?? [key];
    let items = null;
    for (const k of candidates) {
      if (Array.isArray(gates[k])) {
        items = gates[k];
        break;
      }
    }
    out.push(`## ${titles[key] ?? key}`);
    if (!items) {
      out.push('（无）');
      out.push('');
      continue;
    }
    for (const item of items) {
      if (typeof item === 'string') {
        out.push(`- ${item}`);
        continue;
      }
      const label = item.name ?? item.id ?? item.rule ?? item.ask ?? item.a ?? '';
      const rest = Object.entries(item)
        .filter(([k]) => !['name', 'id', 'rule', 'ask', 'a'].includes(k))
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join('/') : String(v)}`)
        .join('｜');
      out.push(`- ${label}${rest ? `：${rest}` : ''}`);
    }
    out.push('');
  }
  return out.join('\n').trim();
}

export function createTools(core) {
  const verify = createVerify(core);

  /**
   * v4.2（A-5）：论文项目的当前 root。
   * 4.1.0 的 recordGate 写死 process.cwd()，导致 A 项目（根）被检查污染、
   * B 项目（子目录）的门禁永远打不开。这里用 <root>/.dsh-research/paper/root
   * 指针记住最近一次 research_paper 的 root，检查器自动记账时沿用它。
   */
  function paperRootPointer(cwd = process.cwd()) {
    return path.join(cwd, '.dsh-research', 'paper', 'root');
  }

  /** 只读动作：不建目录、不记 root 指针（查状态不该在磁盘上留痕）。 */
  const READ_ONLY_PAPER_ACTIONS = new Set(['status', 'next']);

  function rememberPaperRoot(root) {
    const abs = path.resolve(process.cwd(), String(root));
    try {
      fs.mkdirSync(path.join(abs, '.dsh-research', 'paper'), { recursive: true });
      fs.writeFileSync(paperRootPointer(abs), abs, 'utf8');
    } catch {
      /* 指针只是便利，写不进去不影响主流程 */
    }
    return abs;
  }

  function resolvePaperRoot(rootArg) {
    const cwd = process.cwd();
    if (rootArg) return rememberPaperRoot(rootArg);
    try {
      const saved = fs.readFileSync(paperRootPointer(cwd), 'utf8').trim();
      if (saved && fs.existsSync(path.join(saved, '.dsh-research', 'paper', 'state.json'))) return saved;
    } catch {
      /* 没有指针就退回 cwd */
    }
    return cwd;
  }

  /**
   * v5（改动一第三步）：检查器 PASS 后直接把对应门禁按证据打开。
   * 这样「跑完检查器」与「门禁通过」是同一件事，模型不必再手工补一句 gate passed。
   * 论文工坊未初始化时返回 {skipped:true}——检查器本身照常工作，只是不记账。
   * v4.2（A-1/A-5）：先申领一次性凭证（证明检查器真的跑过），root 由调用方指定。
   */
  async function recordGate(gate, evidence, opts = {}) {
    try {
      const mod = await import('./paper.js');
      const paper = mod.createPaper({ root: resolvePaperRoot(opts.root) });
      if (!paper.loadSafe().state) return { ok: false, skipped: true };
      mod.mintGateTicket(gate, evidence.checker, evidence.verdict);
      return paper.recordEvidence(gate, evidence);
    } catch (err) {
      return { ok: false, skipped: true, error: err && err.message ? err.message : String(err) };
    }
  }

  return [
    makeTool(core, {
      name: 'research_playbook',
      description:
        '科研任务的第一步：把用户原话传进来（或传 stage 定位流程某一步），默认返回当前最匹配的 1 张能力卡（可用 limit 展开候选）及其融合协议、判据、交付物、成员账本与【步骤导航】。识别到科研诉求（写作/润色/绘图/统计/文献/选题/审稿/幻灯/国自然标书）时先调用它；每次只做当前卡，下一步按导航再选，不要预读整包。',
      parameters: {
        type: 'object',
        properties: {
          task: str('用户的原话或诉求摘要，尽量原样传入，不要自己改写成术语'),
          stage: str('可选：按科研流程阶段定位，例如「nsfc-grant 阶段4 技术路线图」「paper-writing 阶段4 正文写作」「本子复检」；给了 stage 且能唯一定位时优先返回该步能力卡，阶段有歧义时会列出候选让你补流程名'),
          // v4.3.0 新增 grant 域（11 个能力域）；v4.3.1 修复按阶段定位与选卡导航，域数量由 core 的域表动态决定。
          domain: {
            type: 'string',
            description: '可选：限定域（11 个能力域，见 research_capability 全域总览）',
            enum: [
              'data',
              'figures',
              'format',
              'grant',
              'ideation',
              'literature',
              'polish',
              'review',
              'slides',
              'stats',
              'writing',
            ],
          },
          limit: int('可选：返回几张能力卡，默认 1；需要比较候选时可传 2～5', 1, 5),
          ...pageProps(),
        },
        required: [],
        additionalProperties: false,
      },
      async run(args) {
        const domain = args.domain ? String(args.domain).trim() : undefined;
        const limit = Number.isInteger(args.limit) ? args.limit : 1;
        const taskText = String(args.task ?? '');
        const stageText = args.stage ? String(args.stage).trim() : '';

        if (!taskText.trim() && !stageText) {
          return [
            '【需要任务或阶段】请传 task（用户原话或这一步诉求），或传 stage 定位科研流程阶段。',
            '示例：research_playbook(task="帮我把申请书的研究内容写清楚")；research_playbook(stage="阶段4 技术路线图")；先调 research_capability() 看全部能力卡与流程。',
          ].join('\n');
        }

        // v4.3.1：按阶段直接落卡（先识别需求，再按流程步骤选合适技能）。
        if (stageText) {
          const route = core.routeStage(stageText, { task: taskText, domain: domain || '' });
          if (route?.ambiguous) {
            return [
              `【阶段有歧义】「${stageText}」可能对应多个流程阶段，请补流程名或阶段名：`,
              ...route.choices.map((c) => `- ${c.workflowLabel}（${c.workflowId}）阶段${c.no} ${c.name} → ${c.capability}`),
              '',
              '示例：stage="paper-writing 阶段4 正文写作" 或 stage="nsfc-grant 阶段4 技术路线图"。',
            ].join('\n');
          }
          const cap = route?.capability ?? null;
          if (cap) {
            const nav = route.workflow ?? core.routeForCapability(cap.id, { task: taskText, domain: domain || cap.domain });
            return [
              `【按阶段定位】${stageText} → ${cap.id}（${cap.label}）`,
              `说明：阶段来自 data/step-routes.json；只返回该步能力卡，不展开整份 SOP。`,
              '',
              formatPlaybook(cap, []),
              nav ? '\n' + formatStepNav(nav) : '',
              '',
              '执行方式：只按当前卡的【融合协议】做；完成后再用【步骤导航】或 stage 选下一步，交付前用 research_gate 复核。',
            ].join('\n');
          }
          const known = core.workflows
            .flatMap((wf) => wf.stages.filter((s) => !s.parallel).map((s) => `${wf.id} 阶段${s.no} ${s.name}(${s.capability})`))
            .slice(0, 8)
            .join('；');
          if (!taskText.trim()) {
            return [
              `【阶段未识别】未在流程表中找到「${stageText}」，也没有提供 task 可回退。`,
              `可用阶段示例：${known}`,
              '请传 task=用户原话，或按「流程id 阶段号 阶段名」的格式传 stage。',
            ].join('\n');
          }
          // 阶段没定位到时不报错中断，回退到 task 匹配，并在末尾提示可用阶段。
          const fallback = core.matchCapabilities(taskText, { limit, domain });
          if (fallback.takeover) {
            const cap0 = fallback.matches[0].cap;
            const nav0 = core.routeForCapability(cap0.id, { task: taskText, domain: cap0.domain });
            return [
              `【按阶段定位】未识别阶段「${stageText}」，已按 task 回退到 ${cap0.id}。`,
              `可用阶段示例：${known}`,
              '',
              formatPlaybook(cap0, fallback.matches[0].hitTriggers),
              nav0 ? '\n' + formatStepNav(nav0) : '',
            ].join('\n');
          }
        }

        const res = core.matchCapabilities(taskText, { limit, domain });
        // v4：执行类意图单独给出口，不再伪装成「接管」
        if (res.route === 'run') {
          return [
            '【执行类任务】这句是「跑代码/脚本」，不走能力卡。直接调 research_run：',
            '先提交脚本拿 previewHash 与 consentToken（不改盘、不执行），确认无误后带 confirm:true + consentToken 再跑；R 用 kind=r，Python 用 kind=python。',
            '注意：执行出厂关闭（data/exec-policy.json 的 run.enabled=false），预览会告诉你怎么开。',
          ].join('\n');
        }
        // v5（改动七）：强科研信号命中时不因负例词早返回——负例词常是「帮我看看」这类
        // 泛化表达，科研线索足够强时把它当科研任务，并在输出里说明。
        if (res.negativeText && !res.strongResearch && !res.strongIntent) {
          return [
            '【未接管】这句话不像科研任务：' + res.negativeText,
            '',
            '若确实要做科研任务，请补一句科研语境（对象是什么、要交什么），我再接管；否则我不给协议，免得把非科研的活按科研流程做。',
          ].join('\n');
        }
        // v4：歧义时明确走「先确认」，不静默降级成未接管
        if (res.route === 'ask' && !res.takeover) {
          const lines = ['【先确认再动手】' + res.reason];
          lines.push('');
          lines.push('我判断最可能是：' + res.candidates[0].cap.id + '（' + res.candidates[0].cap.label + '，得分 ' + res.candidates[0].score + '）');
          if (res.candidates[1]) lines.push('次优：' + res.candidates[1].cap.id + '（' + res.candidates[1].cap.label + '，得分 ' + res.candidates[1].score + '）');
          if (res.ask) { lines.push(''); lines.push('需要你回一句：' + res.ask); }
          for (const a of res.ambiguous) lines.push('', '另需确认：' + a.why + '；' + a.ask);
          lines.push('', '确认后把 domain 或更具体的一句话再传给我，我立刻给协议。');
          return lines.join('\n');
        }
        if (!res.takeover) {
          const lines = ['【未接管】' + res.reason];
          if (res.candidates.length) {
            lines.push('', '最接近的候选（仅供参考，我并没有按它执行）：');
            for (const c of res.candidates) {
              const keysStr = c.hitTriggers.join('、') || '—';
              lines.push('- ' + c.cap.id + '（' + c.cap.label + '）得分 ' + c.score + '｜命中：' + keysStr);
            }
          }
          for (const a of res.ambiguous) lines.push('', '需要你先定一件事：' + a.why + '；请说明 ' + a.ask);
          lines.push('', '请把诉求说得更具体（做什么、对象是什么、要交什么），或指定 domain 再调一次。现有域：' + core.domains.map((d) => d.domain + '(' + d.count + ')').join('、'));
          return lines.join('\n');
        }
        const blocks = res.matches.map((m) => {
          const base = formatPlaybook(m.cap, m.hitTriggers);
          const nav = core.routeForCapability(m.cap.id, { task: taskText, domain: m.cap.domain });
          return nav ? base + '\n\n' + formatStepNav(nav) : base;
        });
        const head =
          '【科研任务接管建议】置信度 ' + res.confidence + '（band=' + res.band + '）｜得分 ' + res.score + '（领先第二名 ' + res.gap + '）｜命中：' + (res.hits.join('、') || '—') +
          '\n注意：这是检索排序给出的建议，不是命令。若你读完全文判断它并不是科研任务，可以改判并在回答里说明理由——判断权在你。';
        const tail =
          '\n\n执行方式：只按当前卡的【融合协议】逐步做，不压缩成一句结论；不要预读其他能力卡、整份 SOP 或全部源技能。完成当前步骤后，按【步骤导航】调用 research_playbook(task=下一步诉求, domain=...)（已知阶段可传 stage）再取下一张卡；交付前对照【判据与红线】逐条核，并用 research_gate 复核。协议里与本轮实际用户要求冲突时，以用户要求为准，并在交付物里注明改判点。';
        const notes = [];
        for (const a of res.ambiguous) notes.push('\n\n注意：' + a.why + ' —— ' + a.ask);
        if (res.candidates.length > 1) {
          const alt = res.candidates[1];
          notes.push('\n\n次优候选：' + alt.cap.id + '（得分 ' + alt.score + '）。若你觉得上面那张卡对不上，告诉我换这张。');
        }
        return [head, '', ...blocks.map((b, i) => (i ? '\n──────────\n\n' + b : b))].join('\n') + notes.join('') + tail;
      },
    }),

    makeTool(core, {
      name: 'research_capability',
      description:
        '展开能力卡：给 id 返回该卡的完整内容（成员对比、协议、分歧点、判据、交付物）；给 domain 返回该域全部能力清单；都不给返回全域总览。',
      parameters: {
        type: 'object',
        properties: {
          id: str('能力 id，例如 stats.psm、polish.deai'),
          domain: str('域 id，例如 stats'),
        },
        required: [],
        additionalProperties: false,
      },
      async run(args) {
        const id = args.id ? String(args.id).trim() : '';
        const domain = args.domain ? String(args.domain).trim() : '';
        if (id) {
          const cap = core.capById.get(id);
          if (!cap) {
            const near = core.caps.filter((c) => c.id.includes(id.split('.').pop() ?? '')).slice(0, 6).map((c) => c.id);
            return `[research-suite] 没有能力卡 ${id}${near.length ? `；相近：${near.join('、')}` : ''}。可先调 research_capability domain=<域> 看清单。`;
          }
          const nav = core.routeForCapability(cap.id, { domain: cap.domain });
          return formatPlaybook(cap, []) + (nav ? '\n\n' + formatStepNav(nav) : '');
        }
        if (domain) {
          const list = core.capabilityList(domain);
          if (!list.length) return `[research-suite] 域 ${domain} 无能力卡。现有域：${core.domainDigest().join('、')}`;
          return [
            `域 ${domain} 共 ${list.length} 张能力卡：`,
            ...list.map((c) => `- ${c.id} · ${c.label}\n  触发：${c.triggers.slice(0, 6).join('、')}\n  成员：${c.members.join('、')}`),
          ].join('\n');
        }
        return [
          `dsh-research-suite v${core.stats.version}：${core.stats.domains} 个能力域 / ${core.stats.capabilities} 张能力卡 / ${core.stats.skills} 个源技能索引`,
          '',
          ...core.domains.map((d) => `- ${d.domain}（${d.label}）：${d.count} 张能力卡｜${d.summary}`),
          '',
          '另有 toolbox 索引桶：与科研写作不直接相关、但可能需要调用的工具类技能（科学计算库、ML 工程、格式转换等），只能通过 research_catalog domain=toolbox 检索。',
          '',
          '工作逻辑：先识别当前需求 → research_playbook(task=原话[, domain=...][, stage=...]) 取当前步骤能力卡 → 执行后看【步骤导航】决定下一步再取卡；不要从头到尾读插件、全部 SOP 或全部源技能。全部技能与场景归纳见 knowledge/ROUTING.md（仅需全貌时用 research_kb_read file=ROUTING.md 按段读）。',
          '用 research_capability domain=<域> 看清单，或 id=<能力> 展开。',
        ].join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_catalog',
      description:
        '在插件自带的原始科研技能目录（数百个技能全文）里检索：按名称与描述关键词匹配，返回 name/域/字节数/描述/路径。用于找"还有没有别的技能可用"，不必联网。',
      parameters: {
        type: 'object',
        properties: {
          query: str('关键词或自然语言短语，例如「倾向评分匹配」「nature 风格配色」'),
          domain: str('可选：限定域'),
          limit: int('可选：返回条数，默认 10', 1, 40),
        },
        required: ['query'],
        additionalProperties: false,
      },
      async run(args) {
        const hits = core.searchSkills(String(args.query ?? ''), {
          domain: args.domain ? String(args.domain) : undefined,
          limit: Number.isInteger(args.limit) ? args.limit : 10,
        });
        if (!hits.length) {
          return `[research-suite] 未检索到技能：${args.query}。可换同义词再试，或去掉 domain 限制。`;
        }
        return [
          `检索「${args.query}」命中 ${hits.length} 个技能（按相关度）：`,
          ...hits.map(
            (h) =>
              `- ${h.name}〔${h.domain}｜${h.verdict ?? '未判定'}｜${Math.round(h.bytes / 1024)}KB${h.assets ? `｜附带 ${h.assets} 个 references/scripts 资产` : ''}〕${h.flag ? `\n  ${h.flag}` : ''}\n  ${h.description}\n  路径：${h.path}`,
          ),
          '',
          '读全文：research_kb_read name=<技能名>；读它的脚本/模板：research_kb_read name=<技能名> asset=<相对路径>',
        ].join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_kb_read',
      description:
        '读插件自带的技能原文、索引文件、技能自带资产或本插件的完整协议（knowledge/ 下：skills/<域>/<slug>.md、INDEX.md、FUSION.md、sop/research-<域>.md、以及技能的 references/scripts/templates）。支持分段读取；越界路径会被拒绝。不给 asset 时会告诉你该技能附带哪些脚本/模板。',
      parameters: {
        type: 'object',
        properties: {
          name: str('技能名，例如 paper-deweight'),
          file: str('可选：knowledge/ 下的相对路径，例如 INDEX.md；给了 file 就忽略 name'),
          asset: str('可选：技能自带资产里的相对路径，例如 scripts/plot.py；与 name 一起用'),
          offset: int('可选：起始字符偏移，默认 0', 0, 1000000),
          limit: int('可选：本次返回字符上限，默认 24000', 1000, 120000),
        },
        required: [],
        additionalProperties: false,
      },
      async run(args) {
        const file = args.file ? String(args.file).replace(/^[\\/]+/, '') : '';
        if (file) {
          const rel = file.startsWith('knowledge/') ? file : `knowledge/${file}`;
          const res = core.read(rel, { offset: args.offset, limit: args.limit });
          return [
            `文件：${res.path}（${res.bytes} 字节，${res.chars} 字符）`,
            `本次返回 ${res.returned} 字符${res.truncated ? `，未读完；继续读请传 offset=${res.nextOffset}` : '（已读完）'}`,
            '',
            res.text,
          ].join('\n');
        }
        const name = args.name ? String(args.name).trim() : '';
        if (!name) return '[research-suite] 需要 name（技能名）或 file（knowledge/ 下相对路径）之一。';
        const asset = args.asset ? String(args.asset).replace(/^[\\/]+/, '') : '';
        if (asset) {
          const res = core.readAsset(name, asset, { offset: args.offset, limit: args.limit });
          return [
            `技能：${name}　资产：${res.path}（${res.bytes} 字节）`,
            `本次返回 ${res.returned} 字符${res.truncated ? `，未读完；继续读请传 offset=${res.nextOffset}` : '（已读完）'}`,
            '',
            res.text,
          ].join('\n');
        }
        const res = core.readSkill(name, { offset: args.offset, limit: args.limit });
        const head = [
          `技能：${res.skill}　文件：${res.path}（${res.bytes} 字节）`,
          `本次返回 ${res.returned} 字符${res.truncated ? `，未读完；继续读请传 offset=${res.nextOffset}` : '（已读完）'}`,
        ];
        // v4.2（B-11）：账本判定跟着内容走，别让 research_kb_read 变成绕过账本的后门
        if (res.verdict) head.push(`账本判定：${res.verdict}${res.note ? `　${res.note}` : ''}`);
        const listing = core.listAssets(name);
        if (listing.included) {
          const shown = listing.files.slice(0, 12).map((f) => f.path);
          head.push(
            `该技能附带 ${listing.count} 个可读资产（脚本/模板/参考文档）：${shown.join('、')}${listing.count > shown.length ? ' …' : ''}`,
            `读其中某个：research_kb_read name=${name} asset=<上面任一路径>`,
          );
        } else if (listing.reason) {
          head.push(`（${listing.reason}）`);
        }
        return [...head, '', res.content ?? res.text].join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_standard',
      description:
        '读插件内置的科研规范（references/ 下：期刊格式、参考文献 GB/T 7714、统计报告、图件规范、幻灯规范等）。不给参数则列出清单。',
      parameters: {
        type: 'object',
        properties: {
          name: str('规范文件名关键词或序号，例如「参考文献」「03」'),
          offset: int('可选：起始字符偏移', 0, 1000000),
          limit: int('可选：本次返回字符上限', 1000, 120000),
        },
        required: [],
        additionalProperties: false,
      },
      async run(args) {
        const list = core.standards;
        if (!list.length) return '[research-suite] references/ 为空。';
        const key = args.name ? String(args.name).trim() : '';
        if (!key) {
          return ['内置规范清单（用 research_standard name=<关键词> 读全文）：', ...list.map((s) => `- ${s.file}　${s.title}`)].join('\n');
        }
        const hit = list.find((s) => s.file.includes(key) || s.title.includes(key));
        if (!hit) return `[research-suite] 未找到规范「${key}」。现有：${list.map((s) => s.file).join('、')}`;
        const res = core.read(`references/${hit.file}`, { offset: args.offset, limit: args.limit });
        return [`规范：${hit.title}（${res.bytes} 字节）`, `本次返回 ${res.returned} 字符${res.truncated ? `，继续读请传 offset=${res.nextOffset}` : '（已读完）'}`, '', res.text].join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_gate',
      description:
        '门禁与机械自检。section 取 data（统计六道闸门）/selfcheck（交付自检）/mutex/forbidden/hard/handoffs/all；另可传 text 对一段交付文本做机械检查（中文语境半角标点、AI 套话、绝对化措辞、文言虚词、数值单位空格），返回计数与逐条位置。引用编号上标只给提示：纯文本无法证明上标格式，要确认真实上标请用 research_docx action=audit 审计 docx。',
      parameters: {
        type: 'object',
        properties: {
          section: {
            type: 'string',
            description: '可选：all/data/selfcheck/mutex/forbidden/hard/handoffs，默认 all',
            enum: ['all', 'data', 'selfcheck', 'mutex', 'forbidden', 'hard', 'handoffs'],
          },
          text: str('可选：要机械检查的交付文本（可只贴要检查的章节）'),
        },
        required: [],
        additionalProperties: false,
      },
      async run(args) {
        const section = args.section ? String(args.section) : 'all';
        const parts = [];
        if (args.text) {
          const text = String(args.text);
          if (text.length > 200000) return '[research-suite] text 过长（上限 20 万字符），请分块检查。';
          const report = core.checkText(text);
          const sm = report.summary ?? { error: 0, warn: 0, info: 0 };
          const lines = [
            '## 机械自检（' + text.length + ' 字符：必改 ' + sm.error + ' 处｜建议改 ' + sm.warn + ' 处｜仅提示 ' + sm.info + ' 处）',
          ];
          if (!sm.error && !sm.warn) lines.push('没有命中必改项。');
          const order = { error: 0, warn: 1, info: 2 };
          const label = { error: '必改', warn: '建议改', info: '仅提示' };
          const sorted = [...report.findings].sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9));
          for (const f of sorted.slice(0, 60)) {
            lines.push('- [' + (label[f.level] ?? '提示') + '] ' + f.rule + (f.line ? ' 第 ' + f.line + ' 行' : '') + '：' + f.snippet + ' → ' + f.hint);
          }
          if (sorted.length > 60) lines.push('……另有 ' + (sorted.length - 60) + ' 处。');
          lines.push('');
          lines.push('口径：术语已在白名单内（完全缓解、首次给药、覆盖率/涵盖/遮盖等不再误报）；「绝对化措辞」只在高置信语境报警，info 级不要当错误去改本来正确的句子；标点与引用上标仍需按 references 规范人工核。');
          parts.push(lines.join('\n'));
        }        if (!args.text || section !== 'all') parts.push(formatGateSection(core, section));
        return parts.join('\n\n──────────\n\n');
      },
    }),

    makeTool(core, {
      name: 'research_suite_status',
      description: '装载自检：套件版本、域与能力卡数量、原始技能索引完整性、内置规范清单、包根路径。用于确认插件是否正常工作。',
      parameters: { type: 'object', properties: {}, required: [], additionalProperties: false },
      async run() {
        const s = core.stats;
        const byDomain = Object.entries(s.byDomain)
          .sort((a, b) => b[1] - a[1])
          .map(([d, n]) => `${d}:${n}`)
          .join('｜');
        const missing = core.domains.filter((d) => !core.domainSkillPath(d.skill)).map((d) => d.skill);
        return [
          `## dsh-research-suite v${s.version ?? '?'} 装载自检`,
          '',
          `包根：${core.pluginRoot}`,
          `原始技能索引：${s.skills} 条（科研相关 ${s.researchSkills}）｜${byDomain}`,
          `能力域：${s.domains} 个｜能力卡：${s.capabilities} 张`,
          ...core.domains.map((d) => `  - ${d.domain}（${d.label}）${d.count} 张 → skills/${d.skill}.md`),
          `内置规范：${s.standards} 份${core.standards.length ? `（${core.standards.map((x) => x.file).join('、')}）` : ''}`,
          `门禁数据：${core.gates ? `有（version ${core.gates.version ?? '未知'}）` : '缺失'}`,
          missing.length ? `⚠ 缺少域技能文件：${missing.join('、')}` : `✓ ${core.domains.length} 个域技能文件齐备`,
        ].join('\n');
      },
    }),
    makeTool(core, {
      name: 'research_run',
      description:
        '执行 R 或 Python 代码（两段式）：第一次调用只返回脚本预览、previewHash、一次性 consentToken 与执行策略，不改盘不运行；核对后用同一 consentToken 且 confirm:true 再调一次才真跑（令牌用过即作废，改代码要重新预览）。执行出厂关闭（data/exec-policy.json 的 run.enabled=false）；开启后脚本以你的用户权限运行，护栏只是对脚本文本的静态扫描，不是沙箱、也不构成网络隔离。执行半径限定在 <cwd>/.dsh-research/run/<runId>，结束后目录即删（要留产物请传 exportTo）。',
      parameters: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['r', 'python'], description: '执行器：r 或 python' },
          code: str('完整可运行脚本正文'),
          workdir: str('可选：相对工作目录（只能是 .dsh-research 下的相对路径，不许绝对路径或 ..）'),
          timeoutMs: int('可选：超时毫秒，默认取策略 120000', 1000, 1800000),
          confirm: { type: 'boolean', description: 'true 才真正执行；第一次调用不要给' },
          consentToken: str('confirm:true 时必须带上一轮预览返回的 consentToken（一次性，用过即作废）'),
          // v4.2（B-14）：删除标着「已废弃」却仍被当作令牌后备的 previewHash。
          allowPhi: { type: 'boolean', description: '只放行「脚本引用的数据文件」的表头 PHI 扫描（姓名/住院号/身份证等列名）：确认数据已去标识化后传 true。脚本正文里的敏感路径关键词（patient / 患者 / 病历）不受此参数影响，要改就改变量名。二进制表格（.xlsx/.xls）不在扫描范围，传 true 表示你自行确认过。' },
          exportTo: str('可选：把本次产物复制到当前工作目录下的这个相对目录（必须在 cwd 内），随后仍会删除执行目录'),
          keep: { type: 'boolean', description: '可选：true 则保留执行目录不删（默认删除）' },
          ...pageProps(),
        },
        required: ['kind', 'code'],
        additionalProperties: false,
      },
      async run(args) {
        const payload = { kind: args.kind, code: String(args.code ?? '') };
        if (args.workdir) payload.workdir = String(args.workdir);
        if (args.timeoutMs) payload.timeoutMs = args.timeoutMs;
        if (args.allowPhi === true) payload.allowPhi = true;
        if (args.exportTo) payload.exportTo = String(args.exportTo);
        if (args.keep === true) payload.keep = true;
        if (args.confirm === true) {
          payload.confirm = true;
          payload.consentToken = String(args.consentToken ?? '');
        }
        const r = await verify.runScript(payload);
        const lines = [];
        if (r.preview) {
          lines.push('## 脚本预览（未执行、未落盘）');
          lines.push('执行器 ' + r.kind + '｜' + r.script.lines + ' 行｜previewHash ' + r.previewHash);
          lines.push('策略 enabled=' + r.policy.enabled + '｜allowNetwork=' + r.policy.allowNetwork + '｜workdir=' + r.policy.workdir + '｜timeout=' + r.policy.timeoutMs + 'ms｜cleanup=' + r.policy.cleanup);
          lines.push('运行时 R ' + (r.runtimes.r.ok ? '可用' : '不可用') + '｜Python ' + (r.runtimes.python.ok ? '可用' : '不可用'));
          if (r.violations && r.violations.length) {
            lines.push('', '预计拦截项：');
            for (const v of r.violations) lines.push('- ' + v.kind + (v.detail ? '：' + v.detail : ''));
          }
          lines.push('', '--- 脚本开始 ---', r.script.excerpt, '--- 脚本结束 ---');
          if (r.consentToken) lines.push('', 'consentToken（一次性，仅本次预览有效）：' + r.consentToken);
          if (r.hint) lines.push('', '说明：' + r.hint);
          return lines.join('\n');
        }
        if (!r.ok) {
          lines.push('执行未成功：' + (r.reason || r.error || ('exit ' + r.exitCode)));
          if (r.hint) lines.push('提示：' + r.hint);
          if (r.tried) lines.push('探测过的运行时路径：' + r.tried.join(' / '));
          if (r.hints) for (const h of r.hints) lines.push('- ' + h);
          if (r.command) lines.push('可直接粘贴执行的命令：' + r.command);
          if (r.stderr) lines.push('', 'stderr：', String(r.stderr).slice(0, 4000));
          if (r.script) lines.push('', '脚本已落盘：' + r.script);
          if (r.cleanedUp) lines.push('执行目录已清理。');
          return errEnvelope(r.reason || 'run_failed', lines.join('\n'), {
            hint: r.hint || '按上面的提示修正后重新预览',
            retryable: r.reason === 'consent_unknown' || r.reason === 'consent_expired' || r.reason === 'consent_used',
            data: { reason: r.reason, exitCode: r.exitCode, violations: r.violations ?? [] },
          });
        }
        lines.push('执行完成（exit 0，耗时 ' + r.durationMs + ' ms）');
        if (r.script) lines.push('脚本：' + r.script);
        if (r.workdir) lines.push('执行目录：' + r.workdir + (r.cleanedUp ? '（已清理）' : '（保留）'));
        if (r.stdout) lines.push('', 'stdout：', String(r.stdout).slice(0, 6000));
        if (r.stderr) lines.push('', 'stderr（非空不代表失败）：', String(r.stderr).slice(0, 3000));
        if (Array.isArray(r.files) && r.files.length) {
          lines.push('', '产物文件（' + r.files.length + ' 个）：');
          for (const f of r.files.slice(0, 30)) lines.push('- ' + (f.path || f));
        } else {
          lines.push('', '没有产生新文件：纯计算请把结果打印到 stdout。');
        }
        if (r.exported && r.exported.length) {
          lines.push('', '已导出到：' + r.exported.join('、'));
        }
        return lines.join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_data_check',
      description:
        '对数据文件做机械校验（CSV/TSV）：列名重复、行宽不一致、缺失率、常量列、ID 重复、不可能值（年龄/负计数/百分比越界）、完全重复行、EPV 事件数比。这是统计六道闸门里能机械化的部分，出任何统计量之前先跑它。',
      parameters: {
        type: 'object',
        properties: {
          file: str('数据文件路径（.csv / .tsv）'),
          outcome: str('可选：结局变量列名（给了就计算事件数与 EPV）'),
          predictors: { type: 'array', items: { type: 'string' }, description: '可选：自变量列名列表（配合 outcome 算 EPV）' },
        },
        required: ['file'],
        additionalProperties: false,
      },
      async run(args) {
        const r = await verify.checkData({
          file: String(args.file ?? ''),
          outcome: args.outcome,
          predictors: args.predictors,
          root: process.cwd(),
        });
        // v4.2（A-6）：数据闸门只对工作区内的数据负责，越界一律不读不报统计量。
        if (r.outside) {
          return errEnvelope('path_outside_workspace', `拒绝读取工作区之外的路径：${r.file}`, {
            hint: '把数据复制进当前工作目录（或其子目录）后再校验；数据闸门的作用半径就是工作区。',
            data: { file: r.file, detail: r.detail },
          });
        }
        const lines = ['## 数据校验：' + (r.file || '(未给)'), ''];
        lines.push('行数 ' + r.rows + '｜列数 ' + r.cols + '｜分隔符 ' + (r.delimiter === '\t' ? 'TAB' : String(r.delimiter)));
        if (r.epv && r.epv.epv !== null && r.epv.epv !== undefined) lines.push('EPV = ' + r.epv.epv + '（' + r.epv.events + ' 事件 / ' + (r.epv.predictors ?? 0) + ' 自变量），≥10 才可建模');
        const errs = (r.findings || []).filter((f) => f.level === 'error');
        const warns = (r.findings || []).filter((f) => f.level !== 'error');
        lines.push('', '必改 ' + errs.length + ' 项｜提示 ' + warns.length + ' 项');
        for (const f of errs) lines.push('- [必改] ' + f.rule + '：' + f.detail);
        for (const f of warns) lines.push('- [提示] ' + f.rule + '：' + f.detail);
        if (!(r.findings || []).length) lines.push('结构层面没有可机械判定的问题。变量类型与业务含义仍需人工核。');
        return lines.join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_output_check',
      description:
        '核验交付文件是否真能用：PNG 的 DPI（投稿 300+）、PDF 是否有文本层、DOCX 的 document.xml 与表格数、XLSX 的 workbook/sheet、CSV 行数、MD 字数。用来避免「说生成了其实坏了」。',
      parameters: {
        type: 'object',
        properties: {
          files: { type: 'array', items: { type: 'string' }, description: '文件路径列表（支持 png/pdf/docx/xlsx/csv/tsv/md）' },
        },
        required: ['files'],
        additionalProperties: false,
      },
      async run(args) {
        const r = await verify.checkOutputs({ files: Array.isArray(args.files) ? args.files : [], root: process.cwd() });
        const lines = ['## 交付物核验'];
        if (r.summary) lines.push('文件 ' + r.summary.files + ' 个｜可用 ' + r.summary.ok + ' 个｜含必改 ' + r.summary.error + ' 个｜含提示 ' + r.summary.warn + ' 个');
        for (const item of r.results || []) {
          const errs = (item.findings || []).filter((f) => f.level === 'error');
          const head = '\n### ' + (item.file || '(空路径)') + ' — ' + item.kind + (errs.length ? '（有问题）' : '（结构可用）');
          lines.push(head);
          const facts = Object.entries(item.facts || {}).map(([k, v]) => k + '=' + v).join('｜');
          if (facts) lines.push('  实测：' + facts);
          for (const f of item.findings || []) lines.push('  - [' + (f.level === 'error' ? '必改' : '提示') + '] ' + f.rule + '：' + f.detail);
        }
        // v5（改动一第三步）：检查器 PASS 就把 figures 门禁按证据打开
        // v4.2（A-4）：4.1.0 允许把 md/csv 冒充图件过 figures 门禁。图件门禁必须先证明「确实是图」
        // 且「至少一张达 300 DPI」，否则断言不成立。
        const IMG_KINDS = new Set(['png', 'pdf', 'svg', 'tif', 'tiff', 'eps']);
        const BITMAP_KINDS = new Set(['png', 'tif', 'tiff']);
        const items = r.results || [];
        const imgItems = items.filter((it) => IMG_KINDS.has(String(it.kind || '').toLowerCase()));
        const dpiOk = imgItems.filter((it) => {
          const k = String(it.kind || '').toLowerCase();
          if (k === 'svg' || k === 'eps' || k === 'pdf') return true; // 矢量件无 DPI 概念，按可用计
          const dpi = Number((it.facts && (it.facts.dpi ?? it.facts.DPI)) || 0);
          return Number.isFinite(dpi) && dpi >= 300;
        });
        const clean =
          r.summary && r.summary.files > 0 && r.summary.error === 0 && imgItems.length > 0 && dpiOk.length > 0;
        if (r.summary && r.summary.files > 0 && r.summary.error === 0 && !clean) {
          lines.push(
            '',
            imgItems.length === 0
              ? '未把 figures 门禁置为 passed：本次核验的文件里没有图件（png/pdf/svg/tif/tiff/eps）。图件门禁要求至少一张真图件且位图 ≥300 DPI。'
              : '未把 figures 门禁置为 passed：图件里没有一张达到 300 DPI 的位图（矢量件 svg/eps/pdf 视为可用）。'
          );
        }
        if (clean) {
          const rec = await recordGate('figures', {
            checker: 'output',
            verdict: 'ok',
            artifact: (dpiOk[0] && dpiOk[0].file) || (Array.isArray(args.files) ? args.files[0] : null) || null,
            note: `output_check ${r.summary.files} 个文件 0 必改；图件 ${imgItems.length} 个、达标 ${dpiOk.length} 个`,
          });
          if (rec.ok) lines.push('', '门禁 figures 已由本次检查置为 passed。');
          else if (!rec.skipped) lines.push('', '⚠ 门禁 figures 未能自动记账：' + rec.error);
        }
        return lines.join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_doi_check',
      description:
        '联网核对 DOI 是否真实存在（Crossref）：返回每条的解析结果与题名/期刊/年份。这是防编造参考文献的硬核验，凡是参考文献都要过一遍。状态只有三档：verified（Crossref 有这条）、not_found（Crossref 明确 404，注意中文期刊多数不进 Crossref，404 不等于文献不存在）、unverifiable（网络失败/超时/限流——必须标注「未核验」，不得据此断言引文无误）。',
      parameters: {
        type: 'object',
        properties: {
          // v5（改动五.1）：4.0.0 这里只收数组，模型把逗号分隔的 DOI 字符串传进来会被 schema 直接拒掉。
          // 收窄成 oneOf + 执行前归一，两种写法都能用。
          dois: {
            oneOf: [
              { type: 'array', items: { type: 'string' }, description: 'DOI 列表（可不带 https://doi.org/ 前缀）' },
              { type: 'string', description: '逗号、分号或换行分隔的 DOI 列表' },
            ],
            description: 'DOI 列表：数组，或用逗号/分号/换行分隔的字符串（两种都收）',
          },
        },
        required: ['dois'],
        additionalProperties: false,
      },
      async run(args) {
        const list0 = Array.isArray(args.dois)
          ? args.dois
          : String(args.dois ?? '').split(/[,，;；\n\r]+/).map((s) => s.trim()).filter(Boolean);
        if (!list0.length) {
          return errEnvelope('empty_dois', '没有可核验的 DOI', { hint: '传 dois：数组，或逗号分隔的字符串' });
        }
        const rows = await verify.checkDois({ dois: list0 });
        const list = Array.isArray(rows) ? rows : (rows && rows.results) || [];
        const okCount = list.filter((x) => x.ok).length;
        const notFound = list.filter((x) => !x.ok && x.error === 'not_found').length;
        const unverifiable = list.length - okCount - notFound;
        const lines = ['## DOI 核验（Crossref）'];
        lines.push('共 ' + list.length + ' 条｜verified ' + okCount + '｜not_found ' + notFound + '｜unverifiable ' + unverifiable);
        for (const item of list) {
          if (item.ok) {
            const meta = [item.title, item.container, item.year].filter(Boolean).join('｜');
            lines.push('- verified ' + item.doi + '｜' + meta);
          } else if (item.error === 'not_found') {
            lines.push('- not_found ' + item.doi + '：Crossref 中没有这条。注意中文期刊多数不进 Crossref，404 不等于文献不存在——请人工核对原文后再决定是否保留。');
          } else {
            lines.push('- unverifiable ' + item.doi + '：' + (item.error || ('http_' + item.status)) + '（未核验，不得据此断言引文无误）');
          }
        }
        lines.push('', '判定规则：Crossref 查不到的 DOI 不得进入交付；网络失败必须标注「未核验」，不能当成「文献不存在」也不能当成「已核验」。');
        return lines.join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_ref_audit',
      description:
        '核对正文引用与文献表是否自洽：编号跳号/重复、正文最大编号与文献表条数是否一致、条目缺 DOI、年份晚于今年、同一文献重复列出、正文引用超出条目。防的是「引用了不存在的文献」。',
      parameters: {
        type: 'object',
        properties: {
          text: str('含正文与文献表的整段文本（可只贴参考文献部分）'),
          file: str('可选：从 .md/.txt 文件读入（与 text 二选一，file 优先）'),
        },
        required: [],
        additionalProperties: false,
      },
      async run(args) {
        let text = String(args.text ?? '');
        if (args.file) {
          // v4.2（A-6）：贴文本不受限，读文件必须在工作区内。
          const guard = verify.guardWorkspace(String(args.file), process.cwd());
          if (!guard.ok) {
            return errEnvelope(guard.error, `拒绝读取工作区之外的路径：${String(args.file)}`, {
              hint: '把稿件复制进当前工作目录后再核对；或直接用 text 参数贴入正文与文献表。',
              data: { file: String(args.file), detail: guard.detail },
            });
          }
          try {
            text = fs.readFileSync(guard.path, 'utf8');
          } catch (e) {
            return '[research-suite] 读文件失败：' + String(e && e.message ? e.message : e);
          }
        }
        const r = await verify.auditRefs({ text });
        const lines = ['## 引用自洽核验'];
        lines.push(
          '正文引用次数 ' + (r.cites ? r.cites.length : 0) + '｜不同编号 ' + r.uniqueCites + ' 个｜文献表条目 ' +
            (r.entries ?? 0) + ' 条｜文中 DOI ' + (r.dois ? r.dois.length : 0) + ' 个'
        );
        const errs = (r.findings || []).filter((f) => f.level === 'error');
        const warns = (r.findings || []).filter((f) => f.level !== 'error');
        for (const f of errs) lines.push('- [必改] ' + f.rule + '：' + f.detail);
        for (const f of warns) lines.push('- [提示] ' + f.rule + '：' + f.detail);
        if (!(r.findings || []).length) lines.push('编号与条数层面自洽。条目本身的真实性仍需 research_doi_check 逐条核。');
        // v5（改动一第三步）：0 error 就把 citations 门禁按证据打开
        // v4.2（A-3）：门禁必须同时确认「有引用编号、有文献表、编号不超出条数」，否则等于开了空门。
        const gateOk =
          !errs.length && (r.cites?.length ?? 0) > 0 && (r.entries ?? 0) > 0 && (r.uniqueCites ?? 0) <= (r.entries ?? 0);
        if (!errs.length && (r.cites?.length ?? 0) > 0 && !gateOk) {
          lines.push('', '未把 citations 门禁置为 passed：需同时满足「有正文引用编号」「有文献表条目」「编号不超出条数」。');
        }
        if (gateOk) {
          const rec = await recordGate('citations', {
            checker: 'ref_audit',
            verdict: 'clean',
            artifact: args.file ? String(args.file) : null,
            note: `ref_audit ${r.uniqueCites} 个编号 / ${r.entries} 条文献，0 必改`,
          });
          if (rec.ok) lines.push('', '门禁 citations 已由本次检查置为 passed。');
          else if (!rec.skipped) lines.push('', '⚠ 门禁 citations 未能自动记账：' + rec.error);
        }
        return lines.join('\n');
      },
    }),
    makeTool(core, {
      name: 'research_project',
      description:
        '项目级记忆（跨会话）：把当前稿子的术语表、目标期刊、体例、已定稿段落（存哈希）与已做决定写进 <工作区>/.dsh-research/project.json，下次会话先读回来，避免从零开始。action=get 读、set 合并写、diff 比对、list 列同级项目。',
      parameters: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['get', 'set', 'diff', 'list'], description: '操作类型' },
          patch: { type: 'object', description: 'action=set/diff 时的补丁或对照对象（terms/decisions/sections/targetJournal/style）' },
          project: str('可选：多项目子目录名（相对工作区）'),
          expectedUpdatedAt: str('可选：action=set 的乐观锁。传上一次 action=get 看到的 updatedAt；期间别人改过就拒绝写入并返回 conflict，避免静默覆盖'),
        },
        required: ['action'],
        additionalProperties: false,
      },
      async run(args) {
        const action = String(args.action ?? 'get');
        const opts = args.project ? { root: process.cwd(), project: String(args.project) } : { root: process.cwd() };
        const { createProject } = await import('./project.js');
        const proj = createProject(core, opts);
        const lines = [];
        if (action === 'list') {
          const r = proj.list();
          lines.push('## 项目清单（' + r.root + '）');
          if (!r.projects.length) lines.push('（没有找到 .dsh-research/project.json）');
          for (const it of r.projects) lines.push('- ' + it.project + '｜期刊 ' + (it.targetJournal || '-') + '｜更新 ' + (it.updatedAt || '-'));
          return lines.join('\n');
        }
        if (action === 'diff') {
          // v5（改动十三.3）：不给 patch 就 diff，等于把现值全部报成「将被删除」——这是假警报。
          // 没有对照对象时直接要求补 patch，不再输出误导性的全量 removed。
          if (!args.patch || typeof args.patch !== 'object' || Array.isArray(args.patch)) {
            return errEnvelope('patch_required', 'action=diff 需要 patch：要对比的拟改对象（terms/decisions/sections/targetJournal/style）。不给 patch 时会把现值全部报成「将被删除」，所以这里直接拦下。', {
              hint: '先把拟写入的内容放进 patch，再调 action=diff 预览改动',
              retryable: true,
            });
          }
          const r = proj.diff(args.patch);
          if (!r.ok) return errEnvelope(r.reason || 'diff_failed', '对比失败：' + r.reason, { data: { issues: r.issues ?? [] } });
          lines.push('## 拟改动（相对现值）');
          for (const k of r.added) lines.push('+ ' + k);
          for (const k of r.changed) lines.push('~ ' + k);
          for (const k of r.removed) lines.push('- ' + k);
          if (!r.added.length && !r.changed.length && !r.removed.length) lines.push('（无差异）');
          return lines.join('\n');
        }
        if (action === 'set') {
          const r = proj.set(args.patch ?? {}, {
            expectedUpdatedAt: args.expectedUpdatedAt ? String(args.expectedUpdatedAt) : undefined,
          });
          if (!r.ok) {
            if (r.reason === 'conflict') {
              lines.push('写入被拒绝（conflict）：' + (r.message || '档案已被别的会话改过'));
              lines.push('你给的位置 ' + (r.expectedUpdatedAt || 'null') + '｜磁盘现值 ' + (r.diskUpdatedAt || 'null'));
              return errEnvelope('conflict', lines.join('\n'), {
                hint: '先 action=get 重读最新档案，再基于新值重做这次写入（不要直接重试同一份 patch）',
                retryable: true,
                data: { expectedUpdatedAt: r.expectedUpdatedAt, diskUpdatedAt: r.diskUpdatedAt },
              });
            }
            lines.push('写入失败：' + r.reason);
            if (r.backup) lines.push('原档已备份：' + r.backup + '（确认后可重建，建议先人工看一眼）');
            if (r.issues) for (const it of r.issues) lines.push('- ' + it.path + '：' + it.message);
            return errEnvelope(r.reason || 'project_write_failed', lines.join('\n'), { data: { issues: r.issues ?? [] } });
          }
          lines.push('已写入 ' + r.path + (r.created ? '（新建）' : '（合并）'));
          lines.push('术语 ' + (r.project.terms || []).length + ' 条｜决定 ' + (r.project.decisions || []).length + ' 条｜定稿段 ' + (r.project.sections || []).length + ' 段');
          lines.push('updatedAt ' + (r.project.updatedAt || '-') + '（下次 set 把它作为 expectedUpdatedAt 传回，可防并发覆盖）');
          return lines.join('\n');
        }
        const r = proj.get();
        if (!r.ok) {
          lines.push('读取失败：' + r.reason);
          if (r.backup) lines.push('坏档已备份：' + r.backup);
          return lines.join('\n');
        }
        if (!r.exists) {
          return '这个工作区还没有项目档案（' + r.path + '）。先用 action=set 写入目标期刊、术语表等。';
        }
        const p = r.project;
        lines.push('## 项目档案（' + r.path + '）');
        lines.push('项目 ' + (p.project || '-') + '｜目标期刊 ' + (p.targetJournal || '-') + '｜更新 ' + (p.updatedAt || '-'));
        if (p.style) lines.push('体例 ' + JSON.stringify(p.style));
        for (const t of p.terms || []) lines.push('术语 ' + t.zh + '（' + (t.abbr || '-') + '）' + (t.en ? ' / ' + t.en : ''));
        for (const d of p.decisions || []) lines.push('决定 ' + (d.date || '') + ' ' + (d.what || d.what === '' ? d.what : d.what || '') + (d.why ? '：' + d.why : ''));
        for (const sec of p.sections || []) lines.push('定稿段 ' + (sec.name || '-') + '｜' + (sec.hash || '-'));
        return lines.join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_paper',
      description:
        '论文工坊：把「材料→计划→图件→分节起草→机械核验→审稿收敛→投稿」做成可追踪的九阶段状态机（intake/ideation/literature/plan/figures/draft/compile/review/submission）。状态落在 <cwd>/.dsh-research/paper/state.json，六道门禁（claims/figures/manuscript/citations/compile/review）。action=init 建状态｜status 看进度｜stage 推进阶段｜gate 记门禁｜ledger 核主张—证据账本｜lint 核占位符/引用键/空章节/环境配对｜review 用独立评审的 JSON 报告判收敛（总分≥6 且 verdict∈{ready,almost} 且阻断项为空）｜next 给下一步。',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['init', 'status', 'stage', 'gate', 'ledger', 'lint', 'review', 'next'],
            description: '操作类型：init 初始化、status 查看、stage 推进阶段、gate 记录门禁、ledger 核账本、lint 机械核验、review 判审稿、next 下一步',
          },
          root: str('可选：项目根目录，必须在当前工作目录内（测试或子项目时用）；越界一律拒绝'),
          title: str('action=init：论文标题（可后补）'),
          venue: str('action=init：目标期刊或会议，如 NeurIPS、ICLR、中文核心'),
          stage: {
            type: 'string',
            enum: ['intake', 'ideation', 'literature', 'plan', 'figures', 'draft', 'compile', 'review', 'submission'],
            description: 'action=stage：要进入的阶段',
          },
          gate: {
            type: 'string',
            enum: ['claims', 'figures', 'manuscript', 'citations', 'compile', 'review'],
            description: 'action=gate：门禁名',
          },
          result: {
            type: 'string',
            enum: ['pending', 'passed'],
            description: 'action=gate：只接受 pending（重置）。passed 必须走 evidence——手工置位一律拒绝。',
          },
          evidence: {
            type: 'object',
            description:
              'action=gate：门禁证据 {checker, verdict, artifact?, artifactHash?, note?}。checker/verdict 组合是固定的：claims=ledger/PASS、figures=output/ok、manuscript=lint/PASS、citations=ref_audit/clean、compile=docx|latex/ok、review=review/PASS。跑对应检查器会自动记账，一般不需要手写。',
          },
          note: str('action=stage 或 action=gate：备注，写进历史'),
          path: str('action=ledger/lint/review：账本、稿件目录或审稿报告路径（默认自动找）'),
          bib: str('action=lint：.bib 路径；不给就自动找工作区内第一个 .bib'),
          ...pageProps(),
        },
        required: ['action'],
        additionalProperties: false,
      },
      async run(args) {
        // v5（改动十三.2）：root 是唯一能把状态文件写到工作区之外的口子，必须先判界。
        // 只做字面判定（realpath 由 lib/paper.js 的 isInside 兜底），够用且不引入额外 I/O。
        const rootArg = args.root ? String(args.root) : '';
        if (rootArg) {
          const cwd = path.resolve(process.cwd());
          const target = path.resolve(cwd, rootArg);
          const base = cwd.endsWith(path.sep) ? cwd : cwd + path.sep;
          if (target !== cwd && !target.startsWith(base)) {
            return errEnvelope(
              'root_outside_workspace',
              `root 越界：${target} 不在当前工作目录 ${cwd} 之内`,
              { hint: 'research_paper 只操作当前工作目录下的项目。把稿件放进工作区，或省略 root 用默认值。', retryable: false },
            );
          }
        }
        const paper = await loadPaper(core, rootArg || undefined);
        // v4.2（A-5）：记住当前项目根，后续检查器自动记账时不再写死 cwd。
        // 但 status / next 是纯读：它们连 .dsh-research/ 都不该建，否则「查一下状态」会在
        // 任意目录留下空目录（test-security 的「status 不应落盘」就是守这条）。
        const action = String(args.action ?? 'status');
        if (!READ_ONLY_PAPER_ACTIONS.has(action)) rememberPaperRoot(rootArg || process.cwd());
        return paper.runAction(action, args);
      },
    }),
    makeTool(core, {
      name: 'research_docx',
      description:
        '生成或审计 .docx。action=build：把 Markdown 正文按体例渲染成 docx（A4、宋体/Times、小四、1.5 倍行距、首行缩进 2 字符、标题黑体、参考文献悬挂缩进、正文引用编号只对上标、Markdown 表格转三线表）。action=audit：读 OOXML 判上标/字体/字号/行距/首行缩进/三线表边框/悬挂缩进——纯文本永远做不到的那一层。profile 对 build 与 audit 都适用：审计英文稿不传 en-sci 会被误报中文字体错误。',
      parameters: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['build', 'audit'], description: 'build 生成 / audit 审计' },
          markdown: str('action=build：正文 Markdown（可含 ## 标题、表格、[1] 引用）'),
          file: str('action=audit：待审 .docx 路径'),
          out: str('action=build：输出 .docx 路径（必须落在当前工作目录内）'),
          profile: { type: 'string', enum: ['zh-journal', 'en-sci', 'grant'], description: '可选：体例，默认 zh-journal；build 与 audit 均适用（审英文稿请传 en-sci，否则会误报中文字体）' },
          references: { type: 'array', items: { type: 'string' }, description: '可选：参考文献条目（有 [n] 引用时建议给）' },
          ...pageProps(),
        },
        required: ['action'],
        additionalProperties: false,
      },
      async run(args) {
        const action = String(args.action ?? 'audit');
        const lines = [];
        if (action === 'build') {
          const docxApi = await loadDocx(core);
          const r = docxApi.build({
            markdown: args.markdown ? String(args.markdown) : undefined,
            profile: args.profile ? String(args.profile) : 'zh-journal',
            meta: { references: args.references ?? [] },
            out: args.out ? String(args.out) : undefined,
          });
          if (!r.ok) {
            lines.push('生成失败：' + r.reason + (r.detail ? '（' + r.detail + '）' : ''));
            if (r.reason === 'references_missing') lines.push('正文里有 [n] 引用但没有给 references：补上参考文献列表再生成，否则引用编号无法做成上标。');
            return errEnvelope(r.reason || 'docx_build_failed', lines.join('\n'), { hint: '按提示补齐后重试' });
          }
          lines.push('已生成 ' + r.path + '（' + r.paragraphs + ' 段 / ' + r.tables + ' 表 / ' + r.bytes + ' B / 引用 ' + r.citations + ' 处 / 文献 ' + r.references + ' 条）');
          lines.push('', '下一步建议：用 action=audit 复核这个文件。');
          // v5：build 成功即视为 compile 门禁的 latex|docx 证据
          const rec = await recordGate('compile', {
            checker: 'docx',
            verdict: 'ok',
            artifact: r.path ? String(r.path) : null,
            note: `docx build ${r.paragraphs} 段 ${r.tables} 表`,
          });
          if (rec.ok) lines.push('', '门禁 compile 已由本次生成置为 passed。');
          else if (!rec.skipped) lines.push('', '⚠ 门禁 compile 未能自动记账：' + rec.error);
          return lines.join('\n');
        }
        const docxApi = await loadDocx(core);
        // v5（改动五.2）：4.0.0 这里没把 profile 传给 audit，英文稿会被按中文体例误报字体错误。
        const r = docxApi.audit({
          file: args.file ? String(args.file) : undefined,
          profile: args.profile ? String(args.profile) : 'zh-journal',
        });
        if (!r) return errEnvelope('docx_audit_failed', '审计失败：没有返回结果');
        if (r.ok === false && !(Array.isArray(r.checks) && r.checks.length)) {
          return errEnvelope(r.reason || 'docx_audit_failed', '审计失败：' + (r.reason || 'unknown') + (r.detail ? '（' + r.detail + '）' : '') + (r.summary ? '；' + r.summary : ''));
        }
        lines.push('## docx 审计：' + (r.file || args.file || '未提供文件'));
        lines.push(r.summary || '');
        lines.push('');
        for (const c of r.checks ?? []) {
          const mark = c.pass ? '[通过]' : (c.level === 'error' ? '[必改]' : '[建议改]');
          lines.push(mark + ' ' + c.id + '：' + (c.actual || ''));
          if (!c.pass) lines.push('      要求：' + (c.expect || ''));
        }
        const bad = (r.checks ?? []).filter((x) => !x.pass);
        lines.push('', bad.length ? bad.length + ' 项未通过，改完再交付。' : '七项体例检查全部通过。');
        return lines.join('\n');
      },
    }),

    makeTool(core, {
      name: 'research_litsearch',
      description:
        '真检索与真比对：action=pubmed 走 NCBI E-utilities（esearch+esummary）拿 PMID、标题、期刊、年份、作者、DOI；action=compare-doi 把一条 DOI 的 Crossref 元数据与你手上的条目逐字段比对（作者/卷/期/页/年/标题），返回 exact/fuzzy/mismatch/missing。联网失败会诚实报网络错误，不当成「文献不存在」。',
      parameters: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['pubmed', 'compare-doi'], description: 'pubmed 检索 / compare-doi 逐字段比对' },
          query: str('action=pubmed：检索式（支持 PubMed 语法，如 "pelvic fracture"[tiab] AND hemorrhage）'),
          retmax: int('可选：返回条数，默认 10', 1, 50),
          mindate: str('可选：起始年，如 2020'),
          maxdate: str('可选：截止年，如 2026'),
          doi: str('action=compare-doi：DOI'),
          expected: { type: 'object', description: 'action=compare-doi：你手上的条目字段（title/authors/journal/year/volume/issue/pages）' },
        },
        required: ['action'],
        additionalProperties: false,
      },
      async run(args) {
        const action = String(args.action ?? 'pubmed');
        const lines = [];
        if (action === 'compare-doi') {
          const litApi = await loadLit(core);
          const r = await litApi.compareDoi({ doi: args.doi ? String(args.doi) : '', expected: args.expected ?? {} });
          // v5（改动五.4）：status !== 'verified' 一律按「未核验」输出，不得据此断言引文无误
          if (!r.ok || r.status !== 'verified') {
            lines.push('未核验：' + (r.error || r.reason || r.status || 'unknown'));
            if (r.hint) lines.push(r.hint);
            lines.push('', '未核验，不得据此断言引文无误。Crossref 查不到不等于文献不存在（中文期刊多数不进 Crossref）；网络失败也不等于文献存在。请人工核对原文，或换用 research_doi_check / 出版商官网复核。');
            return errEnvelope(r.reason || r.error || 'unverifiable', lines.join('\n'), {
              hint: '人工核对原文，或换 research_doi_check 复核',
              retryable: r.reason === 'network' || r.reason === 'timeout',
              data: { status: r.status, doi: r.doi, fields: r.fields ?? [] },
            });
          }
          lines.push('## DOI 逐字段比对：' + r.doi + '（' + r.status + '）');
          for (const f of r.fields ?? []) {
            const mark = f.match === 'exact' ? '✓' : f.match === 'fuzzy' ? '≈' : f.match === 'missing' ? '?' : '✗';
            lines.push(mark + ' ' + f.field + '：应为 ' + String(f.expected ?? '-') + '｜实际 ' + String(f.actual ?? '-') + '（' + f.match + '）');
          }
          const bad = (r.fields ?? []).filter((f) => f.match === 'mismatch');
          lines.push('', bad.length ? '有 ' + bad.length + ' 个字段对不上：这条引用必须改。' : '字段层面未发现冲突；仍需自己读摘要判断「引用与论断是否一致」。');
          return lines.join('\n');
        }
        const litApi = await loadLit(core);
          const r = await litApi.searchPubmed({
          query: args.query ? String(args.query) : '',
          retmax: args.retmax ?? 10,
          mindate: args.mindate ? String(args.mindate) : undefined,
          maxdate: args.maxdate ? String(args.maxdate) : undefined,
        });
        if (!r.ok) {
          lines.push('检索失败：' + (r.error || 'unknown'));
          lines.push('网络不可用时不要编造结果，明确告诉用户「未检索成功」。');
          return lines.join('\n');
        }
        lines.push('## PubMed 检索：' + r.query);
        lines.push('命中 ' + r.count + ' 条，返回 ' + (r.items ?? []).length + ' 条' + (r.esearchUrl ? '｜' + r.esearchUrl : ''));
        for (const it of r.items ?? []) {
          lines.push('- PMID ' + it.pmid + '｜' + it.year + '｜' + (it.journal || '-'));
          lines.push('  ' + it.title);
          if (it.authors) lines.push('  作者：' + it.authors);
          if (it.doi) lines.push('  DOI：' + it.doi);
        }
        lines.push('', '拿到结果后：核对题目/年份/期刊是否对得上要引的那篇；要逐字段核验就再用 action=compare-doi。');
        return lines.join('\n');
      },
    }),
  ];
}
