/**
 * build-routing.mjs —— v4.3.1 生成 knowledge/ROUTING.md
 *
 * 把「运行时 SOP、能力域/能力卡、全部源技能、流程步骤导航」压成一份按需检索的总览：
 * 模型不需要从头读到尾，只在需要核对全貌或按步骤找卡时用 research_kb_read file=ROUTING.md 分段查。
 * 只读仓库数据，只写 knowledge/ROUTING.md；无网络依赖。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const cell = (s, n = 0) => {
  let t = String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
  if (n && t.length > n) t = t.slice(0, n - 1) + '…';
  return t;
};

const pkg = readJson(path.join(ROOT, 'package.json'));
const catalog = readJson(path.join(ROOT, 'knowledge/catalog.json'));
const capDir = path.join(ROOT, 'data/capabilities');
const caps = [];
for (const f of fs.readdirSync(capDir).filter((n) => n.endsWith('.json')).sort()) {
  const doc = readJson(path.join(capDir, f));
  for (const c of doc.capabilities ?? []) caps.push({ ...c, domain: doc.domain, domainLabel: doc.label });
}
const routes = fs.existsSync(path.join(ROOT, 'data/step-routes.json'))
  ? readJson(path.join(ROOT, 'data/step-routes.json'))
  : { workflows: [] };
const workflows = routes.workflows ?? [];

// 账本：source dir -> {verdict, cards}
const ledger = new Map();
const ledgerDir = path.join(ROOT, 'data/ledger');
for (const f of fs.readdirSync(ledgerDir).filter((n) => n.endsWith('.json'))) {
  const doc = readJson(path.join(ledgerDir, f));
  const dom = doc.domain ?? f.replace(/\.json$/, '');
  for (const e of doc.entries ?? []) ledger.set(`${dom}/${e.dir}`, e);
}

// 运行时技能：skills/*.md
const skillFiles = fs.readdirSync(path.join(ROOT, 'skills')).filter((n) => n.endsWith('.md')).sort();
const domainLabel = new Map(caps.map((c) => [c.domain, c.domainLabel]));
const runtimeSkills = skillFiles.map((file) => {
  const text = fs.readFileSync(path.join(ROOT, 'skills', file), 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const get = (key) => {
    const line = fm?.[1].split(/\r?\n/).find((l) => l.startsWith(`${key}:`));
    return line ? line.slice(key.length + 1).trim().replace(/^["']|["']$/g, '') : '';
  };
  const name = get('name') || file.replace(/\.md$/, '');
  const domain = name === 'research-suite' ? '总入口' : name.replace(/^research-/, '');
  return { name, file, domain, label: domainLabel.get(domain) ?? (domain === '总入口' ? '总入口' : domain), description: get('description'), whenToUse: get('whenToUse') };
});

const cardByDomain = new Map();
for (const c of caps) {
  const arr = cardByDomain.get(c.domain) ?? [];
  arr.push(c);
  cardByDomain.set(c.domain, arr);
}
const routeByCap = new Map();
for (const wf of workflows) {
  (wf.stages ?? []).forEach((s, idx) => {
    const arr = routeByCap.get(s.capability) ?? [];
    arr.push({ wf, s, idx });
    routeByCap.set(s.capability, arr);
  });
}

const out = [];
out.push(`# dsh-research-suite v${pkg.version} · 技能与场景路由总览`);
out.push('');
out.push('> 本文件由 `scripts/build-routing.mjs` 生成。**不要默认通读**：先用 `research_playbook(task, domain, stage)` 取当前步骤的能力卡；需要核对全貌或找某类技能时，再用 `research_kb_read file=ROUTING.md` 按 offset/limit 查相关段。');
out.push('');
out.push('## 0. 运行逻辑（先识别需求，再按步骤选卡）');
out.push('');
out.push('1. **识别需求**：读用户原话，判断这属于哪个科研场景；国自然/NSFC/标书/本子任务自动落 `grant` 域。');
out.push('2. **按步骤选卡**：`research_playbook(task=用户原话, domain=可选, stage=可选)` 默认返回当前最匹配的 1 张能力卡（`limit` 可展开候选）+ `【步骤导航】`（只带当前卡所在流程的下一步；W 是按需并行入口，不混入线性阶段）；按阶段定位推荐 `stage="流程id 阶段N 阶段名"`，重号歧义时会列候选。');
out.push('3. **只执行当前卡**：按卡里的 `protocol` 与 `gates` 交付；需要原文细节时只读该卡 `kb` 里的 1～2 个源技能/资产，不预读整包、全部 SOP 或全部源技能。');
out.push('4. **下一步再选卡**：完成当前步后，按导航再调 `research_playbook(task=下一步诉求, domain=..., stage=...)`；跨域交接时再换域，不提前加载后续卡。');
out.push('');
out.push('**读取预算**：当前能力卡协议（默认已返回）→ 最多 2 个源技能节选或资产 → 必要时 `ROUTING.md` 对应小节。不要因为“先了解插件有什么”而通读 `knowledge/` 或 `skills/`。');
out.push('');
out.push('## 1. 运行时技能总览（Skills）');
out.push('');
out.push(`本插件共注册 **${runtimeSkills.length} 个运行时技能**（1 个入口 + ${runtimeSkills.length - 1} 个域 SOP），入口为 \`research-suite\`；域 SOP 是薄路由入口，完整长协议在 \`knowledge/sop/<name>.md\`。`);
out.push('');
out.push('| 运行时技能 | 域 | 什么时候用 | 什么时候不要用/先转别处 | 能力卡数 |');
out.push('| --- | --- | --- | --- | --- |');
for (const s of runtimeSkills) {
  const domainCaps = s.domain === '总入口' ? caps : cardByDomain.get(s.domain) ?? [];
  let when = s.whenToUse || s.description;
  let boundary = '';
  if (s.domain === '总入口') boundary = '任何单点任务也先走 research_playbook，不直接读本入口后就通读全部 SOP';
  else if (s.domain === 'grant') boundary = '只做通用基金写作理念且不涉及国自然时先用 ideation.grant；纯形式字体页数检查转 format.doc-audit';
  else if (s.domain === 'ideation') boundary = '已确定要做完整国自然标书时转 grant 域；纯论文结构转 writing';
  else if (s.domain === 'writing') boundary = '国自然标书全流程转 grant；纯语言润色转 polish；纯排版转 format';
  else if (s.domain === 'polish') boundary = '数据/统计方法改写转 stats 或 writing，不靠润色修逻辑硬伤';
  else if (s.domain === 'figures') boundary = '统计计算先走 stats；技术路线图/标书图表走 grant.roadmap-figures';
  else if (s.domain === 'stats') boundary = '数据获取/组学预处理先走 data；结果写作转 writing';
  else if (s.domain === 'literature') boundary = '论文写作转 writing；综述写作可转 writing.review；国自然文献引用走 grant.literature-refs';
  else if (s.domain === 'review') boundary = '国自然本子诊断走 grant.benzi-audit；幻灯汇报转 slides';
  else if (s.domain === 'slides') boundary = '论文正文/投稿材料不走幻灯域；标书路线图走 grant.roadmap-figures';
  else if (s.domain === 'format') boundary = '内容逻辑问题转对应内容域；只做格式/引用/投稿包时用本域';
  else if (s.domain === 'data') boundary = '已有数据做统计分析转 stats；图件制作转 figures';
  out.push(`| \`${s.name}\` | ${s.domain} | ${cell(when, 300)} | ${cell(boundary, 160)} | ${domainCaps.length} |`);
}
out.push('');
out.push('## 2. 流程步骤导航（按步骤选卡）');
out.push('');
out.push('`research_playbook` 命中某张卡后会自动附带其所在流程的下一步；也可以直接传 `stage="流程id 阶段号 阶段名"` 定位（只写重号阶段会列候选）。以下为全部内置流程：');
out.push('');
for (const wf of workflows) {
  out.push(`### 2.${workflows.indexOf(wf) + 1} ${wf.label}（\`${wf.id}\`）`);
  out.push('');
  out.push(`${wf.when ?? ''}`);
  out.push('');
  out.push('| 步骤 | 阶段 | 能力卡 | 何时切到此步 | 交接提示 |');
  out.push('| --- | --- | --- | --- | --- |');
  for (const s of wf.stages ?? []) {
    const tag = s.parallel ? '（按需并行，非必经）' : '';
    out.push(`| ${s.no} | ${cell(s.name + tag)} | \`${s.capability}\` | ${cell(s.when, 160)} | ${cell(s.handoff ?? '—', 140)} |`);
  }
  out.push('');
}
out.push(`## 3. 能力域与能力卡场景总览（${caps.length} 张）`);
out.push('');
for (const d of [...cardByDomain.keys()]) {
  const arr = cardByDomain.get(d);
  out.push(`### 3.${[...cardByDomain.keys()].indexOf(d) + 1} ${domainLabel.get(d)}（\`${d}\`，${arr.length} 张）`);
  out.push('');
  out.push('| 能力卡 | 什么时候用（场景/交付） | 触发词 | 成员技能（判定） | 流程位置 → 下一步 |');
  out.push('| --- | --- | --- | --- | --- |');
  for (const c of arr) {
    const members = (c.members ?? []).map((m) => `${m.skill}(${m.verdict})`).join('、');
    const rs = routeByCap.get(c.id) ?? [];
    let nav = '—';
    if (rs.length) {
      nav = rs.map((r) => {
        const after = (r.wf.stages ?? []).slice(r.idx + 1);
        const next = after.find((x) => !x.parallel);
        const parallel = (r.wf.stages ?? []).filter((x) => x.parallel && x.capability !== r.s.capability).map((x) => `\`${x.capability}\` ${x.name}`).join('、');
        const stepPart = r.s.parallel ? `按需 ${r.s.no}` : `步骤${r.s.no}`;
        return `${r.wf.label} ${stepPart} → ${next ? `\`${next.capability}\` ${next.name}` : (parallel ? `流程终点（另有按需模式：${parallel}）` : '流程终点')}`;
      }).join('；');
    }
    out.push(`| \`${c.id}\` ${cell(c.label)} | ${cell(c.summary, 190)} | ${cell((c.triggers ?? []).join('、'), 120)} | ${cell(members, 130)} | ${cell(nav, 150)} |`);
  }
  out.push('');
}
out.push(`## 4. 源技能归纳总览（${catalog.length} 条）`);
out.push('');
out.push('每条源技能都来自 `knowledge/catalog.json` 与 `data/ledger/<域>.json`：这里给一行场景归纳 + 判定 + 被哪些能力卡取用；需要原文时按名称用 `research_kb_read name=<name>` 或按资产路径读取。');
out.push('');
const catByDomain = new Map();
for (const item of catalog) {
  const arr = catByDomain.get(item.domain) ?? [];
  arr.push(item);
  catByDomain.set(item.domain, arr);
}
for (const [d, arr] of [...catByDomain.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  out.push(`### 4.${[...catByDomain.keys()].sort().indexOf(d) + 1} ${d}（${arr.length} 条）`);
  out.push('');
  out.push('| 源技能 | 判定 | 被哪张能力卡取用 | 一句话场景（description 摘要） |');
  out.push('| --- | --- | --- | --- |');
  for (const item of arr) {
    const l = ledger.get(`${d}/${item.dir ?? item.slug}`) ?? ledger.get(`${d}/${item.name}`);
    const cards = (l?.cards ?? []).map((c) => `\`${c}\``).join('、') || '—';
    const verdict = l?.verdict ?? '未判定';
    out.push(`| \`${item.name}\` | ${verdict} | ${cell(cards, 170)} | ${cell(item.description, 150)} |`);
  }
  out.push('');
}
out.push('## 5. 维护');
out.push('');
out.push('- 改完能力卡或账本后执行 `node scripts/build-routing.mjs` 重新生成本文件。');
out.push('- 本文件只是总览；运行时以 `data/capabilities/*.json` 与 `data/step-routes.json` 为准。');
out.push('');

fs.writeFileSync(path.join(ROOT, 'knowledge/ROUTING.md'), out.join('\n'), 'utf8');
console.log(`[build-routing] wrote knowledge/ROUTING.md (${out.join('\n').length} chars, ${runtimeSkills.length} runtime skills, ${caps.length} cards, ${catalog.length} source skills)`);
