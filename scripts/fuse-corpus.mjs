/**
 * scripts/fuse-corpus.mjs — v5 语料融合（一次性构建脚本，产物已入库，运行时不需要）
 *
 * 做四件事：
 *   1) 把 5 个外部技能包里「现有目录没有」的技能并入 knowledge/skills/<域>/；
 *   2) 把 4.0.0 打包时被漏掉的文本资产（references/ static/ scripts/ …）补齐——
 *      4.0.0 的 nature-polishing 只带了 manifest+README，SKILL.md 里点名要读的
 *      references/ 与 static/ 全被丢掉，等于技能自相矛盾；v5 按文本口径补全；
 *   3) 修掉 catalog 里两个重名条目（scientific-visualization / docx），
 *      重名会让 research_kb_read 按名字只能读到其中一份；
 *   4) 重写 knowledge/catalog.json，并给 data/ledger/<域>.json 补新条目。
 *
 * 二进制资产（png/jpg/pdf/tdb）一律不带：research_kb_read 按 UTF-8 读资产，
 * 带二进制只会得到乱码，还会把包体积撑大 35 MB。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PKG = path.resolve(process.argv[2] ?? '.');
const SRC = path.resolve(process.argv[3] ?? '..\_work');
const KNOW = path.join(PKG, 'knowledge');
const SKILLS = path.join(KNOW, 'skills');

// 只收文本资产：research_kb_read 用 fs.readFileSync(file,'utf8') 读，二进制会变乱码
const TEXT_EXT = new Set([
  '.md', '.markdown', '.txt', '.py', '.r', '.mjs', '.js', '.ts', '.sh', '.ps1',
  '.json', '.jsonl', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf',
  '.csv', '.tsv', '.tex', '.bib', '.bst', '.sty', '.cls', '.html', '.css', '.scss',
  '.xml', '.svg', '.mplstyle', '.qmd', '.rmd', '.nbib', '.ris', '.fasta', '.fa',
  '.cppipe', '.ant', '.sql', '.env.example', '.gitignore', '.gitattributes',
]);

const SKIP_DIRS = new Set(['node_modules', '.git', '__pycache__', '.venv', 'venv', 'dist', 'build', '.pytest_cache']);
const SKIP_FILES = new Set(['.DS_Store', 'Thumbs.db']);

/** 资产相对路径里出现这些片段就不收：体积大、不可读、或与技能正文无关。 */
const SKIP_PATH_RE = /(^|\/)(tests?|__tests__|testdata|fixtures?|\.github|\.vscode|\.idea|coverage|benchmarks?|evals?\/results)(\/|$)/i;

function walk(dir, base = dir, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name) || SKIP_FILES.has(e.name)) continue;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) walk(abs, base, out);
    else if (e.isFile()) out.push({ abs, rel: path.relative(base, abs).split(path.sep).join('/') });
  }
  return out;
}

function frontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const body = m[1];
  const pick = (key) => {
    const re = new RegExp(`^${key}:\\s*(.*)$`, 'm');
    const hit = body.match(re);
    if (!hit) return '';
    let v = hit[1].trim();
    if (v === '>' || v === '|' || v === '>-' || v === '|-') {
      // YAML 块标量：把后续缩进行拼起来
      const lines = body.split(/\r?\n/);
      const at = lines.findIndex((l) => l.startsWith(`${key}:`));
      const buf = [];
      for (let i = at + 1; i < lines.length; i++) {
        if (/^\s{2,}\S/.test(lines[i])) buf.push(lines[i].trim());
        else if (lines[i].trim() === '') buf.push('');
        else break;
      }
      v = buf.join(' ').trim();
    }
    return v.replace(/^["']|["']$/g, '').trim();
  };
  return { name: pick('name'), description: pick('description'), license: pick('license'), version: pick('version') };
}

function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function copyFile(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  return fs.statSync(dst).size;
}

/** 把一个源技能目录落进 knowledge/skills/<域>/，返回资产统计。 */
function installSkill(srcDir, domain, slug) {
  const md = path.join(srcDir, 'SKILL.md');
  const dstMd = path.join(SKILLS, domain, `${slug}.md`);
  fs.mkdirSync(path.dirname(dstMd), { recursive: true });
  fs.copyFileSync(md, dstMd);
  const assets = walk(srcDir).filter((f) => f.rel !== 'SKILL.md');
  const kept = [];
  let bytes = 0;
  for (const f of assets) {
    if (!TEXT_EXT.has(path.extname(f.rel).toLowerCase())) continue;
    if (SKIP_PATH_RE.test(f.rel)) continue;
    const dst = path.join(SKILLS, domain, `${slug}__assets`, f.rel);
    bytes += copyFile(f.abs, dst);
    kept.push(f.rel);
  }
  return { md: dstMd, mdBytes: fs.statSync(dstMd).size, assetFiles: kept, assetBytes: bytes };
}

// ---------------------------------------------------------------------------
// 新增技能清单：域 / 层级 / 用途由人工判定（依据 SKILL.md 的 description 与既有域划分）
// ---------------------------------------------------------------------------
const NEW_SKILLS = [
  // scientific-agent-skills（11 个）
  { pack: 'sas', dir: 'autoskill', domain: 'toolbox', tier: 'peripheral', category: 'AI研究方法·通用研究工具', research: false,
    note: 'Screenpipe 历史窗口挖掘重复科研流程并生成技能草稿；依赖本机 Screenpipe HTTP 服务，属基础设施。' },
  { pack: 'sas', dir: 'dhdna-profiler', domain: 'polish', tier: 'support', category: '论文撰写·润色·去AI味', research: true,
    note: 'DHDNA 推理与写作模式画像，用于文本认知风格自省；可作为去 AI 味前的写作习惯诊断。' },
  { pack: 'sas', dir: 'fictiv', domain: 'toolbox', tier: 'peripheral', category: '科研基础设施·交付载体', research: false,
    note: 'Fictiv 按需制造平台操作（CAD 上传/工艺/报价）；与学术写作无关，归 toolbox。' },
  { pack: 'sas', dir: 'get-available-resources', domain: 'toolbox', tier: 'peripheral', category: '科研基础设施·交付载体', research: false,
    note: '探测本机 CPU/内存/磁盘/调度器/加速器上限，供资源敏感型本地任务做规划。' },
  { pack: 'sas', dir: 'iso-standards-readiness', domain: 'format', tier: 'support', category: '其他科研支持', research: true,
    note: 'ISO 13485/14971/17025 管理体系与实验室能力认可的就绪证据准备与结构化审查；属科研合规与交付规范。' },
  { pack: 'sas', dir: 'market-research-reports', domain: 'toolbox', tier: 'peripheral', category: '其他科研支持', research: false,
    note: '市场研究报告与 TAM/SAM/SOM 测算；商业分析口径，不是学术研究。' },
  { pack: 'sas', dir: 'modal', domain: 'toolbox', tier: 'peripheral', category: 'AI研究方法·通用研究工具', research: false,
    note: 'Modal 无服务器 Python/GPU 平台；算力基础设施。' },
  { pack: 'sas', dir: 'pi-agent', domain: 'toolbox', tier: 'peripheral', category: 'AI研究方法·通用研究工具', research: false,
    note: 'Pi 终端编码 harness 的安装/配置/扩展开发；与科研内容无关。' },
  { pack: 'sas', dir: 'pufferlib', domain: 'toolbox', tier: 'peripheral', category: 'AI研究方法·科学计算（宽口径）', research: false,
    note: 'PufferLib 强化学习环境与训练；方法库，归 toolbox。' },
  { pack: 'sas', dir: 'transformers', domain: 'toolbox', tier: 'peripheral', category: 'AI研究方法·科学计算（宽口径）', research: false,
    note: 'Hugging Face Transformers 加载/推理/微调；方法库，归 toolbox。' },
  { pack: 'sas', dir: 'usfiscaldata', domain: 'toolbox', tier: 'peripheral', category: '生物信息·组学·医药数据库', research: false,
    note: '美国财政部 Fiscal Data REST API；公共数据源，但非医学/生命科学口径，归 toolbox。' },
  // nature-skills（2 个）
  { pack: 'nature', dir: 'nature-proposal-writer', domain: 'writing', tier: 'core', category: '基金标书·选题·科研思路', research: true,
    note: '研究计划/开题报告/科研项目申请书的撰写、修订与审计；frontmatter name 为 researchwrite，目录名沿用 nature-proposal-writer。' },
  { pack: 'nature', dir: 'nature-rockmech', domain: 'writing', tier: 'support', category: '论文撰写·润色·去AI味', research: true,
    note: '岩石力学与采矿工程英文刊（IJRMMS/RMRE/TUST/IJMST/JRMGE）稿件诊断与改写叠加层；明确不是 Nature 系列。' },
  // DeepPaperNote（4 个）
  { pack: 'dpn', dir: 'deeppapernote', domain: 'literature', tier: 'core', category: '文献检索·精读·综述', research: true,
    note: '单篇论文深度精读笔记生成并写入 Obsidian 风格知识库；是 literature.close-read 的强执行实现。' },
  { pack: 'dpn', dir: 'organize-wiki', domain: 'literature', tier: 'support', category: '文献检索·精读·综述', research: true,
    note: '整理论文知识库：域目录约定、错放论文归位、papers/ 标签修正与撤销。' },
  { pack: 'dpn', dir: 'paper-glossary', domain: 'literature', tier: 'support', category: '文献检索·精读·综述', research: true,
    note: '从论文来源清单生成可复用术语表笔记，并与正文建立链接。' },
  { pack: 'dpn', dir: 'research-memory', domain: 'literature', tier: 'support', category: '文献检索·精读·综述', research: true,
    note: '研究记忆笔记：记录研究方向，供精读笔记按方向裁剪要点。' },
  // academic-humanizer（1 个）：SKILL.md 直接躺在包根，不在 skills/<名>/ 下
  { pack: 'humanizer', dir: 'academic-humanizer', root: true, domain: 'polish', tier: 'core', category: '论文撰写·润色·去AI味', research: true,
    note: '学术写作去 AI 化（v0.3.3）：覆盖论文、基金申请书（NSF/NIH）与通用学术文本；与既有 humanizer 互补，侧重学术语域与句法层。' },
];

const PACK_ROOT = {
  sas: path.join(SRC, 'sas', 'scientific-agent-skills-main', 'skills'),
  nature: path.join(SRC, 'nature', 'nature-skills-main', 'skills'),
  dpn: path.join(SRC, 'dpn', 'DeepPaperNote-main', 'skills'),
  rpw: path.join(SRC, 'rpw', 'Research-Paper-Writing-Skills-main', 'research-paper-writing'),
  humanizer: path.join(SRC, 'humanizer', 'academic-humanizer'),
};

// ---------------------------------------------------------------------------
// 1) 读现有 catalog
// ---------------------------------------------------------------------------
const catalogPath = path.join(KNOW, 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
console.log(`[1/5] 现有 catalog ${catalog.length} 条`);

// ---------------------------------------------------------------------------
// 2) 修重名：给第二份加稳定后缀，保证 name 唯一
//    （4.0.0 里 scientific-visualization 与 docx 各有两份同名条目，
//      research_kb_read 按 name 查表只能命中其中一份，另一份等于不可达。）
// ---------------------------------------------------------------------------
const RENAMES = new Map([
  ['skills/figures/scientific-visualization-3.md', 'scientific-visualization-v2'],
  ['skills/format/docx-2.md', 'docx-v2'],
]);
let renamed = 0;
for (const e of catalog) {
  const next = RENAMES.get(e.file);
  if (!next) continue;
  console.log(`      重命名 ${e.name} → ${next}（${e.file}）`);
  e.name = next;
  e.dir = next;
  e.slug = next;
  e.renameNote = 'v5：原与另一份同名，research_kb_read 只能读到其中一份；此处按来源版本加后缀区分。';
  renamed++;
}

const byName = new Map();
for (const e of catalog) {
  if (byName.has(e.name)) {
    console.error(`[fatal] catalog 里 name 重复：${e.name}`);
    process.exit(1);
  }
  byName.set(e.name, e);
}
console.log(`[2/5] 修重名 ${renamed} 条`);

// ---------------------------------------------------------------------------
// 3) 补齐既有技能被漏掉的文本资产
// ---------------------------------------------------------------------------
let gapSkills = 0;
let gapFiles = 0;
let gapBytes = 0;
for (const pack of ['sas', 'nature', 'rpw']) {
  const root = PACK_ROOT[pack];
  if (!fs.existsSync(root)) continue;
  const dirs = pack === 'rpw' ? [root] : fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(root, d.name));
  for (const dir of dirs) {
    const name = path.basename(dir);
    const entry = byName.get(name);
    if (!entry) continue;
    const assetDir = path.join(SKILLS, entry.domain, `${entry.slug}__assets`);
    const have = new Set(fs.existsSync(assetDir) ? walk(assetDir).map((f) => f.rel) : []);
    const want = walk(dir).filter((f) => f.rel !== 'SKILL.md' && TEXT_EXT.has(path.extname(f.rel).toLowerCase()) && !SKIP_PATH_RE.test(f.rel));
    const missing = want.filter((f) => !have.has(f.rel));
    if (!missing.length) continue;
    let added = 0;
    let bytes = 0;
    for (const f of missing) {
      bytes += copyFile(f.abs, path.join(assetDir, f.rel));
      added++;
    }
    const all = fs.existsSync(assetDir) ? walk(assetDir) : [];
    entry.assets = { included: all.length > 0, files: all.length, bytes: all.reduce((n, f) => n + fs.statSync(f.abs).size, 0) };
    gapSkills++;
    gapFiles += added;
    gapBytes += bytes;
    console.log(`      补资产 ${entry.domain}/${entry.name}：+${added} 个（${(bytes / 1024).toFixed(1)} KB）`);
  }
}
console.log(`[3/5] 补资产：${gapSkills} 个技能，+${gapFiles} 个文件，+${(gapBytes / 1024 / 1024).toFixed(2)} MB`);

// ---------------------------------------------------------------------------
// 4) 并入新技能
// ---------------------------------------------------------------------------
const ledgerAdds = new Map(); // domain -> entries
const added = [];
for (const spec of NEW_SKILLS) {
  const srcDir = spec.root ? PACK_ROOT[spec.pack] : path.join(PACK_ROOT[spec.pack], spec.dir);
  if (!fs.existsSync(path.join(srcDir, 'SKILL.md'))) {
    console.error(`[fatal] 源技能不存在：${srcDir}`);
    process.exit(1);
  }
  if (byName.has(spec.dir)) {
    console.error(`[fatal] ${spec.dir} 已在 catalog 中，不应出现在 NEW_SKILLS`);
    process.exit(1);
  }
  const fm = frontmatter(path.join(srcDir, 'SKILL.md'));
  const slug = spec.dir;
  const r = installSkill(srcDir, spec.domain, slug);
  const relFile = `skills/${spec.domain}/${slug}.md`;
  const entry = {
    name: slug,
    dir: slug,
    slug,
    domain: spec.domain,
    source: 'user',
    category: spec.category,
    layer: 'C v5 融合并入（外部技能包）',
    research: spec.research,
    tier: spec.tier,
    language: /[\u3400-\u9fff]/.test(fm.description ?? '') ? 'mixed' : 'en',
    bytes: r.mdBytes,
    file: relFile,
    description: (fm.description ?? '').replace(/\s+/g, ' ').trim(),
    whenToUse: '',
    assets: { included: r.assetFiles.length > 0, files: r.assetFiles.length, bytes: r.assetBytes },
    fusedIn: {
      version: '4.1.0',
      pack: spec.pack,
      frontmatterName: fm.name && fm.name !== slug ? fm.name : undefined,
      license: fm.license || undefined,
      skillVersion: fm.version || undefined,
      sha256: sha256File(path.join(srcDir, 'SKILL.md')),
      note: spec.note,
    },
  };
  if (!entry.fusedIn.frontmatterName) delete entry.fusedIn.frontmatterName;
  if (!entry.fusedIn.license) delete entry.fusedIn.license;
  if (!entry.fusedIn.skillVersion) delete entry.fusedIn.skillVersion;
  catalog.push(entry);
  byName.set(entry.name, entry);
  added.push(entry);
  if (!ledgerAdds.has(spec.domain)) ledgerAdds.set(spec.domain, []);
  ledgerAdds.get(spec.domain).push({
    dir: slug,
    name: slug,
    verdict: spec.research ? 'fused' : 'out-of-scope',
    why: spec.note,
    cards: [],
    source_excerpt: (fm.description ?? '').replace(/\s+/g, ' ').trim().slice(0, 200),
  });
  console.log(`      并入 ${spec.domain}/${slug}（${(r.mdBytes / 1024).toFixed(1)} KB + ${r.assetFiles.length} 资产）`);
}
console.log(`[4/5] 并入新技能 ${added.length} 个`);

// ---------------------------------------------------------------------------
// 5) 写回 catalog 与 ledger
// ---------------------------------------------------------------------------
catalog.sort((a, b) => (a.domain === b.domain ? a.name.localeCompare(b.name) : a.domain.localeCompare(b.domain)));
fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');

const ledgerDir = path.join(PKG, 'data', 'ledger');
for (const [domain, entries] of ledgerAdds) {
  const file = path.join(ledgerDir, `${domain}.json`);
  if (!fs.existsSync(file)) {
    console.error(`[fatal] 账本不存在：${file}`);
    process.exit(1);
  }
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const have = new Set(doc.entries.map((e) => e.dir));
  let n = 0;
  for (const e of entries) {
    if (have.has(e.dir)) continue;
    doc.entries.push(e);
    n++;
  }
  doc.entries.sort((a, b) => a.dir.localeCompare(b.dir));
  doc.version = '4.1.0';
  fs.writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
  console.log(`      账本 ${domain}：+${n} 条`);
}
console.log(`[5/5] catalog 写回：${catalog.length} 条（域 ${new Set(catalog.map((e) => e.domain)).size} 个）`);
