#!/usr/bin/env node
/**
 * test-routing.mjs · v4.3.1 路由、阶段导航、共享卡归属与资产分页回归
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createCore } = await import(pathToFileURL(path.join(ROOT, 'lib', 'core.js')).href);
const { createTools } = await import(pathToFileURL(path.join(ROOT, 'lib', 'tools.js')).href);

let pass = 0;
const ok = (name, cond, detail = '') => {
  if (!cond) {
    console.error(`  ✗ ${name}${detail ? '：' + detail : ''}`);
    process.exitCode = 1;
    return;
  }
  pass += 1;
  console.log(`  ✓ ${name}${detail ? '（' + detail + '）' : ''}`);
};

const core = createCore(ROOT);
const tools = createTools(core);
const byName = new Map(tools.map((t) => [t.name, t]));
const call = async (name, args = {}) => {
  const env = await byName.get(name).execute(args);
  if (!env || typeof env.ok !== 'boolean') throw new Error(`${name} 返回空信封`);
  return env;
};

console.log('dsh-research-suite · test-routing');

console.log('1. 国自然与跨流程强意图路由');
const intentCases = [
  ['国自然青年C类的2026政策有什么变化', 'grant.policy-gate'],
  ['帮我起一个国自然标书的题目，凝练科学问题', 'grant.topic-question'],
  ['帮我做标书证据台账和论证图', 'grant.evidence-blueprint'],
  ['帮我写国自然本子的立项依据', 'grant.section-writing'],
  ['国自然技术路线图画成drawio', 'grant.roadmap-figures'],
  ['帮我查标书参考文献和代表作', 'grant.literature-refs'],
  ['帮我看看这本国自然申请书有什么问题', 'grant.benzi-audit'],
  ['本子改完帮我复检', 'grant.revision-recheck'],
  ['国自然提交前检查要带什么', 'grant.final-submission'],
  ['初始化国自然proposal workspace', 'grant.workspace-full'],
  ['系统综述的检索方案', 'literature.search-plan'],
  ['论文写作 基线表怎么画', 'stats.baseline'],
];
for (const [q, expected] of intentCases) {
  const r = core.matchCapabilities(q);
  const got = r.matches?.[0]?.cap?.id ?? r.route;
  ok(`「${q}」→ ${expected}`, r.takeover === true && got === expected, `实际 ${got} / route=${r.route}`);
}

console.log('2. 阶段定位与按需 W 导航');
{
  const a = await call('research_playbook', { stage: '阶段4 技术路线图' });
  ok('阶段4 技术路线图 → grant.roadmap-figures', a.text.includes('→ grant.roadmap-figures（'), a.text.split('\n')[0]);
  const b = await call('research_playbook', { stage: '阶段4 正文写作' });
  ok('阶段4 正文写作 → writing.zh-imrad', b.text.includes('→ writing.zh-imrad（'), b.text.split('\n')[0]);
  const c = await call('research_playbook', { stage: '论文写作 阶段4 正文写作' });
  ok('论文写作 阶段4 正文写作 → writing.zh-imrad', c.text.includes('→ writing.zh-imrad（'), c.text.split('\n')[0]);
  const d = await call('research_playbook', { stage: '阶段8' });
  ok('阶段8 → grant.final-submission', d.text.includes('→ grant.final-submission（'), d.text.split('\n')[0]);
  ok('阶段8 不把 W 当作下一步', !d.text.includes('下一步 → grant.workspace-full') && d.text.includes('已到本流程最后一步'));
  ok('阶段8 单列按需 W 入口', d.text.includes('按需模式（非必经）→ grant.workspace-full'));
  ok('阶段导航带流程 id', d.text.includes('当前流程：国自然基金标书全流程（阶段 8/9'));
  const e = await call('research_playbook', { stage: '阶段4' });
  ok('重号阶段「阶段4」列歧义候选', e.text.includes('阶段有歧义') && e.text.includes('paper-writing 阶段4 正文写作'));
  const f = await call('research_playbook', { stage: '不存在的阶段' });
  ok('未识别阶段且无 task 给可用阶段示例', f.text.includes('阶段未识别') && f.text.includes('可用阶段示例'));
  const g = await call('research_playbook', { stage: '   ' });
  ok('空白 stage 不误触发', g.text.includes('需要任务或阶段'));
  const dw = await call('research_playbook', { stage: '阶段4', domain: 'writing' });
  ok('阶段4 + domain=writing 只定位到写作域步骤', dw.text.includes('→ writing.zh-imrad（') && !dw.text.includes('stats.meta'), dw.text.split('\n')[0]);
  const ds = await call('research_playbook', { stage: '阶段2', domain: 'stats' });
  ok('阶段2 + domain=stats 优先专用统计流程', ds.text.includes('→ stats.twogroup（') && ds.text.includes('当前流程：数据统计分析'), ds.text.split('\n')[0]);
  const dg = await call('research_playbook', { stage: '本子 W', domain: 'grant' });
  ok('独立 W + domain=grant 定位全流程建档', dg.text.includes('→ grant.workspace-full（'), dg.text.split('\n')[0]);
}

console.log('3. 共享能力卡与默认单卡');
{
  const s1 = core.routeForCapability('stats.baseline', { task: '基线表怎么画' });
  ok('stats.baseline 无流程词默认 stats-analysis', s1.workflowId === 'stats-analysis', s1.workflowId);
  const s2 = core.routeForCapability('literature.search-plan', { task: '系统综述的检索方案' });
  ok('literature.search-plan 对系统综述任务回到 systematic-review', s2.workflowId === 'systematic-review', s2.workflowId);
  const s3 = core.routeForCapability('figures.statplot', { task: '科研绘图 做统计图' });
  ok('figures.statplot 对科研绘图任务回到 figures-production', s3.workflowId === 'figures-production', s3.workflowId);
  const s4 = core.routeForCapability('stats.baseline', { domain: 'stats' });
  ok('stats.baseline 只给 domain=stats 时落专用统计流程', s4.workflowId === 'stats-analysis', s4.workflowId);
  const p = await call('research_playbook', { task: '帮我写国自然本子的立项依据' });
  const blocks = p.text.split('\n').filter((l) => l.startsWith('■ '));
  ok('research_playbook 默认只返回 1 张完整卡', blocks.length === 1 && blocks[0].includes('grant.section-writing'), blocks.join(' / '));
  ok('国自然非政策卡带前置提醒', p.text.includes('国自然前置：首次核对本年度/项目类别/模板/AI 边界时先落 grant.policy-gate'));
  const p2 = await call('research_playbook', { task: '帮我写国自然本子的立项依据', limit: 2 });
  const blocks2 = p2.text.split('\n').filter((l) => l.startsWith('■ '));
  ok('limit=2 可展开候选', blocks2.length === 2, String(blocks2.length));
}

console.log('4. 路径归一化与资产分页');
{
  const forwardCore = createCore(ROOT.replaceAll('\\', '/'));
  const r = forwardCore.readAsset('nsfc-grant-workflow', 'modules/nsfc-figure/scripts/validate_drawio.py', { limit: 400 });
  ok('正斜杠 pluginRoot 下资产读取不越界', r.returned === 1000 && r.truncated === true && r.path.includes('validate_drawio') && r.text.includes('#!/usr/bin/env python3'), r.path || '');
  const a1 = await call('research_kb_read', { name: 'nsfc-grant-workflow', asset: 'modules/nsfc-figure/scripts/validate_drawio.py', limit: 1000 });
  ok('资产分页第一段提示未读完与 offset=1000', a1.text.includes('本次返回 1000 字符') && a1.text.includes('未读完') && a1.text.includes('offset=1000'), a1.text.split('\n').slice(0, 3).join(' / '));
  const a2 = await call('research_kb_read', { name: 'nsfc-grant-workflow', asset: 'modules/nsfc-figure/scripts/validate_drawio.py', offset: 1000, limit: 1000 });
  ok('资产分页第二段可继续读取', a2.ok === true && a2.text.includes('本次返回 1000 字符') && a2.text !== a1.text && !a2.text.includes('路径越界'), a2.text.split('\n').slice(0, 2).join(' / '));
  ok('资产分页正文不再被信封层二次截断', a2.text.includes('def ') && a2.text.length > 1100, String(a2.text.length));
}

console.log(`\n结果：${process.exitCode ? '失败' : '通过'}（${pass} 项检查）`);
