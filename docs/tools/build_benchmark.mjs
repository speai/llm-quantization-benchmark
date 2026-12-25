#!/usr/bin/env node
/**
 * build_benchmark.mjs — 从 data/matrix4d.json 生成基准专栏首页 + 全部基准独立页（中英文）。
 * 产物：benchmark/index.html、benchmark/<slug>.html、en/benchmark/index.html、en/benchmark/<slug>.html，
 * 并同步 sitemap.xml。来源台账由 data 中的 officialSource / panelMeta / verification 动态生成。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const write = (rel, content) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
const escHtml = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escHtml(s).replace(/"/g, '&quot;');

const data = JSON.parse(read('data/matrix4d.json'));
const cssVer = sha(fs.readFileSync(path.join(ROOT, 'benchmark/benchmark.css')));
const jsVer = sha(fs.readFileSync(path.join(ROOT, 'benchmark/benchmark.js')));
const SITE = 'https://quant.specul.com';
const DATE = data.pageUpdated;
const NM = data.counts.models;
const NT = data.counts.tiers;
const NB = data.counts.benchmarks;
const PANELS = [...new Set(data.tiers.map((t) => t.panel))];
const NP = PANELS.length;
const TOTAL_OFFICIAL = data.models.reduce((n, m) => n + data.benchmarks.filter((b) => officialOf(m, b) != null).length, 0);

const SLUG = {
  tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents',
  work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography',
  video: 'videoindex', brief: 'aa-briefcase', gdp: 'gdp-pdf', tbs: 'terminal-bench-science', hle: 'hle-diamond',
  critpt: 'critpt-v2', mmmu: 'mmmu-pro', omni_acc: 'aa-omniscience-accuracy', omni_nh: 'aa-omniscience-non-hallucination',
  mlcr: 'mlcr-aa', osworld: 'osworld-v2-1', ale: 'agents-last-exam-v1-1', videomme: 'videomme-v2', omnigaia: 'omnilingual-gaia',
};
const SUB = {
  tb: 'Agentic terminal tasks', ds: 'Software engineering', fc: 'Frontier code generation', nl: 'Natural language to repo',
  apex: 'Agentic composite', work: 'Workflow tasks', auto: 'Automation tasks', health: 'Medical QA',
  gpqa: 'Science reasoning QA', chart: 'Chart understanding', video: 'Video retrieval', brief: 'Arena Elo (different scale)',
  gdp: 'PDF document understanding', tbs: 'Science terminal tasks', hle: 'Hard knowledge & reasoning',
  critpt: 'Research-level physics reasoning', mmmu: 'Multimodal reasoning (10-option)', omni_acc: 'Factual accuracy, 3,000 questions',
  omni_nh: 'Non-hallucination / abstention calibration', mlcr: 'Medical long-context reasoning', osworld: 'Desktop computer use',
  ale: 'Long-horizon general agents', videomme: 'Video understanding', omnigaia: 'Multilingual agentic research (non-English)',
};
const metrics = data.benchmarks.map((b) => ({ key: b.key, slug: SLUG[b.key], name: b.name, sub: SUB[b.key], elo: !!b.elo }));
if (metrics.some((m) => !m.slug || !m.sub)) throw new Error('missing benchmark slug/sub mapping');

function officialOf(model, bench) {
  if (bench.elo) return model.elo && typeof model.elo[bench.key] === 'number' ? model.elo[bench.key] : null;
  return model.scores && typeof model.scores[bench.key] === 'number' ? model.scores[bench.key] : null;
}
function coveredBy(bench) {
  return data.models.filter((m) => officialOf(m, bench) != null).map((m) => m.name);
}
function ext(url, label) {
  return `<a href="${escAttr(url)}" rel="noopener" target="_blank">${escHtml(label)} ↗</a>`;
}

const TEXT = {
  zh: {
    hubTitle: `量化基准专栏 · ${NM} 模型 ${NT} 档 · 官方分 × 保真度 = 估算分`,
    hubDesc: `量化基准专栏：官方跑分 × 量化保真度 = 估算质量分。${NM} 个本地可部署开放模型、${NT} 个量化档、${NB} 项基准独立页，逐项来源、许可与版权台账。`,
    hubH1: '量化基准专栏',
    hubP: '官方跑分 × 量化保真度 = 估算质量分。纵向比同一模型的不同档位，横向比不同模型、不同体积；每个分数都能追到发布方来源。',
    badge: `${NM} 模型 · ${NT} 个量化档 · ${NB} 项基准 · ${NP} 个来源面板 · ${DATE} 核验`,
    toMatrix: '打开量化选型矩阵 4D →',
    crumbHub: '量化选型矩阵 4D',
    crumbBack: '返回基准专栏',
    toMatrixShort: '量化选型矩阵 4D',
    navGrid: `${NB} 项基准`,
    navMatrix: '显存最优档',
    navCommon: '机构共同性',
    navLedger: '来源台账',
    navMatrixShort: '打开矩阵 4D →',
    methodH: '核心方法',
    formula: '估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100',
    methodP: `官方分全部来自三份官方模型卡（共 ${TOTAL_OFFICIAL} 个数值）：Qwen4-35B-A3B 官方模型卡基准图给出三款 Qwen 模型的 12 项数值；Meta 官方模型卡给出 Muse 的 14 项对照表数值，并给出 Qwen4 / 27B 的 GDP.pdf、TBS 0.1、HLE-Diamond、MMMU-Pro、MLCR-AA、OSWorld v2.1、Agents’ Last Exam v1.1、VideoMME v2、Omnilingual GAIA（同表 xhigh 自跑）；Mistral AI 官方模型卡给出 Nano 的 9 项主表数值及同表 Qwen4 / Flash-Next 的 GDP.pdf、TBS 0.1、HLE-Diamond、CritPt v2 Hard、AA-Omniscience 双项。原仅在第三方评测页/镜像出现的 9 个数值已移除以符合转载许可；空白不补零。保真度来自各发布方对自己量化档的实测下游任务保持率（取源站发表的 Recovery / 任务均分保持率，或按其任务均分相对 BF16 换算，不再自建多指标几何平均；Muse / Nano 为 Top-1 一致率，与下游保持率不同层；Flash-Next 的 4 个 Unsloth UD 档取 12 项基准平均恢复率，与 ISTA 3 项任务均分同为下游保持率层，任务集不同）。两层来自不同评测，结果是方向性估算，不是实测分。`,
    methodNote: '估算分是跨口径拼接的方向性结果：官方基准是 agentic / 通用专项，量化保真度来自各家自测（AIME25 / GPQA-D / LCB / 4-Bench 等），两者没有公共任务子集。唯一字面交集 GPQA 的题目子集也不同。只能判断“谁明显更好 / 是否接近”，不可当可引用的实测分。本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。',
    gridH: `${NB} 项基准一览`,
    gridP: `点任一基准进入独立页：可选模型（${NM} 个模型全名）、选机构、选显存档位，也可一键全选。卡片里的小图和“最优”会随下方显存档位切换同步重算。`,
    matrixH: '全部基准 · 当前显存下的最优档',
    matrixP: '每格 = 该模型在该基准、该显存档位内估算分最高的量化档。切换显存档位重算；— = 该模型尚未公布该基准官方分。',
    vramLabel: '显存档位',
    scrollHint: '← 左右滑动查看完整表格 →',
    metricH: (name) => `${name} · 估算质量分`,
    metricP: '横轴：GGUF 体积（GB）；纵轴：估算分 = 官方分 × 保真度。越靠左上越好。默认显示该基准有官方分的模型；点下方按钮可按模型、机构/面板、显存档位筛选。',
    modelsLabel: '模型',
    panelsLabel: '机构 / 面板',
    th: '<tr><th>量化档</th><th>模型</th><th>机构</th><th class="num">体积 GB</th><th class="num">保真度</th><th class="num">估算分</th><th class="num">占官方</th><th>来源</th></tr>',
    pareto: 'Pareto 前沿（同图内不被更小且更高分的点支配） · 官方原权重分：',
    missing: '暂无官方分（不参与估算）：',
    officialSrcHead: '官方原权重分来源',
    ledgerLink: '查看完整来源台账与核验记录 →',
    noBanner: '本项估算分趋势（交互筛选：模型 / 机构 / 显存档位）',
    note: '估算分是跨口径拼接的方向性结果：官方基准是 agentic / 通用专项，量化保真度来自各家自测（AIME25 / GPQA-D / LCB / 4-Bench 等），两者没有公共任务子集。唯一字面交集 GPQA 的题目子集也不同。只能判断“谁明显更好 / 是否接近”，不可当可引用的实测分。 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。 数据核验日：' + DATE + '。',
    ledgerH: '来源台账 · 数据核验',
    ledgerIntro: `所有官方分与保真度均逐项对照发布方页面；核验日 ${DATE}。本页只做转录与口径标注，不独立复现。逐来源的许可、版权声明与使用边界另见 <a href="/compliance/">数据来源与版权台账</a>。`,
    ledgerStats: [`${NM} 个模型`, `${NB} 项基准`, `${TOTAL_OFFICIAL} 个官方分数值`, `${NT} 个量化档`, `${NP} 个保真度面板`, `0 个补零`],
    ledgerA: '① 官方原权重分来源（按模型）',
    ledgerB: '② 量化保真度来源（按面板）',
    ledgerC: `③ ${NB} 项基准定义与官方分来源`,
    ledgerD: '④ 核验记录与已知差异',
    thA: '<tr><th>模型</th><th class="num">官方覆盖</th><th>官方基准来源</th><th>核验记录</th></tr>',
    thB: '<tr><th>模型</th><th>面板 / 发布方</th><th class="num">档数</th><th>口径层级</th><th>来源</th><th>说明</th></tr>',
    thC: '<tr><th>基准</th><th>衡量什么</th><th>口径</th><th class="num">覆盖</th><th>官方分来源</th></tr>',
    srcPrimary: '官方原页',
    modelCard: '另一来源',
    benchCovered: (m) => `覆盖模型：${m}`,
    T: { selectAll: '全选', noFit: '无可行档位', open: '进入', vram: '显存档位', colMetric: '基准', best: '最优', all: '全部', colEst: '估算分', noOfficial: '该基准暂无官方分' },
  },
  en: {
    hubTitle: `Quantization Benchmark Column · ${NM} models, ${NT} tiers · Official × Fidelity = Estimated`,
    hubDesc: `Quantization benchmark column: official score × quantization fidelity = estimated quality score. ${NM} open local models, ${NT} quant tiers and ${NB} standalone benchmark pages with a per-item source, licence and copyright ledger.`,
    hubH1: 'Quantization Benchmark Column',
    hubP: 'Official score × Quantization fidelity = Estimated quality score. Compare vertically across tiers of the same model, and horizontally across models and sizes — every number traces back to a publisher source.',
    badge: `${NM} models · ${NT} quant tiers · ${NB} benchmarks · ${NP} source panels · checked ${DATE}`,
    toMatrix: 'Open Quantization Selection Matrix 4D →',
    crumbHub: 'Quantization Selection Matrix 4D',
    crumbBack: 'Back to benchmark column',
    toMatrixShort: 'Quantization Selection Matrix 4D',
    navGrid: `${NB} benchmarks`,
    navMatrix: 'Best tier by VRAM',
    navCommon: 'Institutional commonality',
    navLedger: 'Source ledger',
    navMatrixShort: 'Open Matrix 4D →',
    methodH: 'Core method',
    formula: 'Estimated score (M, Q, T) = Official score (M, T) × Fidelity (Q) ÷ 100',
    methodP: `All official scores come from three official model cards (${TOTAL_OFFICIAL} values in total): Qwen's Qwen4-35B-A3B card chart gives the 12 shared-protocol items for all three Qwen models; Meta's official model card gives 14 comparison-table values for Muse plus Qwen4 / 27B values for GDP.pdf, TBS 0.1, HLE-Diamond, MMMU-Pro, MLCR-AA, OSWorld v2.1, Agents' Last Exam v1.1, VideoMME v2 and Omnilingual GAIA (uniform xhigh self-run in the same table); Mistral AI's official model card gives 9 main-table values for Nano plus shared-table values for Qwen4 / Flash-Next on GDP.pdf, TBS 0.1, HLE-Diamond, CritPt v2 Hard and both AA-Omniscience splits. Nine values that appeared only on third-party evaluation pages/mirrors were removed for licence compliance; blanks are never zero-filled. Fidelity comes from each publisher's measured downstream retention for its own quant tiers (source-published Recovery / task-mean retention, or task means converted relative to BF16 — no self-built multi-metric geometric means; Muse / Nano use Top-1 agreement, a different layer; Flash-Next's four Unsloth UD tiers use 12-benchmark average recovery, the same downstream-retention layer as ISTA's 3-task means but on a different task set). The two layers come from different evaluations, so the result is a directional estimate, not a measured score.`,
    methodNote: 'Estimated scores are directional results stitched across protocols: official benchmarks are agentic/general-task, while quantization fidelity comes from publisher self-tests (AIME25/GPQA-D/LCB/4-Bench, etc.), with no common task subsets. The only literal overlap is GPQA, but the question subsets also differ. Use this only to judge which is clearly better or close, never as a citable measured score. This site has not independently reproduced these scores; all are publisher self-tests or secondary processing of public data.',
    gridH: `Overview of ${NB} Benchmarks`,
    gridP: `Click any benchmark to open its standalone page: choose models (all ${NM} full names), choose organisation, choose VRAM cap, or select all in one click. Mini charts and “Best” badges follow the VRAM selector below.`,
    matrixH: 'All benchmarks · best tier under the selected VRAM cap',
    matrixP: 'Each cell = the highest estimated tier for that model on that benchmark within the selected VRAM cap. Switch the cap to recalculate; — = no official score published for this benchmark.',
    vramLabel: 'VRAM cap',
    scrollHint: '← Swipe left or right to view the full table →',
    metricH: (name) => `${name} · estimated quality score`,
    metricP: 'X-axis: GGUF size (GB); Y-axis: estimated score = official score × fidelity. Top-left is better. Models with an official score for this benchmark are shown by default; filter by model, organisation/panel or VRAM cap below.',
    modelsLabel: 'Models',
    panelsLabel: 'Org / panel',
    th: '<tr><th>Tier</th><th>Model</th><th>Organisation</th><th class="num">Size GB</th><th class="num">Fidelity</th><th class="num">Est. score</th><th class="num">% of official</th><th>Source</th></tr>',
    pareto: 'Pareto front (not dominated by a smaller and higher-scoring point) · Official original-weight scores: ',
    missing: 'No official score (excluded from estimates): ',
    officialSrcHead: 'Official original-weight sources',
    ledgerLink: 'Open the full source ledger and verification log →',
    noBanner: 'Estimated score landscape (filter by model / org / VRAM cap)',
    note: 'Estimated scores are directional results stitched across protocols: official benchmarks are agentic/general tasks, quantization fidelity comes from publisher self-tests (AIME25/GPQA-D/LCB/4-Bench, etc.), with no common task subsets. The only literal overlap is GPQA, but the question subsets also differ. Use this only to judge which is clearly better or close, never as a citable measured score. This site has not independently reproduced these scores; all are publisher self-tests or secondary processing of public data. Data checked: ' + DATE + '.',
    ledgerH: 'Source ledger · data verification',
    ledgerIntro: `Every official score and fidelity value was checked against publisher pages; verified ${DATE}. This page only transcribes and labels methods — it does not independently reproduce them. Per-source licences, copyright notices and usage boundaries are in the <a href="/en/compliance/">Data Sources & Copyright Ledger</a>.`,
    ledgerStats: [`${NM} models`, `${NB} benchmarks`, `${TOTAL_OFFICIAL} official-score values`, `${NT} quant tiers`, `${NP} fidelity panels`, `0 zero-filled cells`],
    ledgerA: '① Official original-weight score sources (by model)',
    ledgerB: '② Quantization fidelity sources (by panel)',
    ledgerC: `③ ${NB} benchmark definitions and official-score sources`,
    ledgerD: '④ Verification log and known discrepancies',
    thA: '<tr><th>Model</th><th class="num">Official coverage</th><th>Official benchmark source</th><th>Verification note</th></tr>',
    thB: '<tr><th>Model</th><th>Panel / publisher</th><th class="num">Tiers</th><th>Fidelity layer</th><th>Source</th><th>Notes</th></tr>',
    thC: '<tr><th>Benchmark</th><th>What it measures</th><th>Scale</th><th class="num">Coverage</th><th>Official-score sources</th></tr>',
    srcPrimary: 'Official page',
    modelCard: 'Alternate source',
    benchCovered: (m) => `Covered models: ${m}`,
    T: { selectAll: 'Select all', noFit: 'No viable tier', open: 'Open', vram: 'VRAM cap', colMetric: 'Benchmark', best: 'Best', all: 'All', colEst: 'Est. score', noOfficial: 'No official score for this benchmark' },
  },
};

function makeData(lang, currentSlug) {
  const en = lang === 'en';
  const models = data.models.map((m) => ({ name: m.name, color: m.color, short: m.short, scores: m.scores, elo: m.elo || {} }));
  const tiers = data.tiers.map((t) => ({
    id: t.id, model: t.model, q: t.q, gb: t.gb, fidelity: t.fidelity,
    provider: en ? t.providerEn : t.provider, panel: t.panel, primary: !!t.primary,
    protocol: en ? (t.protocolEn || t.protocol) : t.protocol,
    source: en ? (t.sourceEn || t.source) : t.source,
  }));
  const panels = [...new Set(tiers.map((t) => t.provider))];
  return { en, current: currentSlug || null, metrics, models, tiers, panels, vramCaps: [0, 8, 12, 16, 32], T: TEXT[lang].T };
}

function page(lang, { rel, title, desc, main }) {
  const en = lang === 'en';
  const tpl = read(`templates/matrix4d.${lang}.html`);
  const mainStart = tpl.indexOf('<main class="bw-wrap" id="main">');
  let head = tpl.slice(0, mainStart);
  let tail = tpl.slice(tpl.indexOf('</main>', mainStart));
  const zhPath = '/benchmark/' + rel;
  const enPath = '/en/benchmark/' + rel;
  const zhUrl = SITE + zhPath, enUrl = SITE + enPath;
  const canonical = en ? enUrl : zhUrl;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Dataset', name: title, description: desc, url: canonical,
    inLanguage: en ? 'en' : 'zh-CN', license: 'https://creativecommons.org/licenses/by/4.0/',
    isPartOf: { '@type': 'WebSite', name: 'Specul Quant', url: SITE + '/' },
    sameAs: ['https://github.com/speai/local-llm-quantization-benchmark'],
    creator: { '@type': 'Organization', name: 'Specul', url: 'https://specul.com/' }, dateModified: DATE,
  };
  head = head.replace(/<title>[\s\S]*?<\/title>/, `<title>${escHtml(title)}</title>`);
  head = head.replace(/<meta content="[^"]*" name="description"\/>/, `<meta content="${escAttr(desc)}" name="description"/>`);
  head = head.replace(/<link href="https:\/\/quant\.specul\.com\/[^"]*" rel="canonical"\/>/, `<link href="${canonical}" rel="canonical"/>`);
  head = head.replace(/<meta content="[^"]*" property="og:site_name"\/>/, `<meta content="${en ? 'Quantization Benchmark Column · Specul' : '量化基准专栏 · Specul'}" property="og:site_name"/>`);
  head = head.replace(/<meta content="https:\/\/quant\.specul\.com\/[^"]*" property="og:url"\/>/, `<meta content="${canonical}" property="og:url"/>`);
  head = head.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${escAttr(title)}" property="og:title"/>`);
  head = head.replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${escAttr(desc)}" property="og:description"/>`);
  head = head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  head = head.replace(/<link rel="alternate" hreflang="zh-CN"[^>]*\/><link rel="alternate" hreflang="en"[^>]*\/><link rel="alternate" hreflang="x-default"[^>]*\/>/, `<link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/><link rel="alternate" hreflang="en" href="${enUrl}"/><link rel="alternate" hreflang="x-default" href="${zhUrl}"/>`);
  head = head.replace(/<link href="\/assets\/matrix4d\.css" rel="stylesheet"\/>/, `<link href="/benchmark/benchmark.css?v=${cssVer}" rel="stylesheet"/>`);
  const langPath = en ? zhPath : enPath;
  head = head.replace(/(id="langBtn"[^>]*href=")[^"]*(")/, `$1${langPath}$2`);
  head = head.replace(/(href=")[^"]*("[^>]*id="langBtn")/, `$1${langPath}$2`);
  return head + main + tail;
}

function datasetScript(lang, currentSlug) {
  const json = JSON.stringify(makeData(lang, currentSlug)).replace(/</g, '\\u003c');
  return `<script id="bwData" type="application/json">${json}</script>\n<script src="/benchmark/benchmark.js?v=${jsVer}"></script>`;
}

function injectTail(html, lang, currentSlug) {
  const replaced = html.replace(/<div id="pkTip"><\/div>\s*<!--PK_DATA-->\s*<script src="\/assets\/matrix4d\.js"><\/script>/, datasetScript(lang, currentSlug));
  if (replaced === html) throw new Error('tail injection failed');
  return replaced;
}

/* ---------------- 来源台账（动态生成） ---------------- */
function sourceLedger(lang) {
  const t = TEXT[lang], en = lang === 'en';
  const modelRows = data.models.map((m) => {
    const cov = data.benchmarks.filter((b) => officialOf(m, b) != null).length;
    const links = [ext(m.officialSource, m.officialLabel[lang])];
    if (m.officialPrimary && m.officialPrimary !== m.officialSource) links.push(`<span class="lab-tiny">${ext(m.officialPrimary, t.modelCard)}</span>`);
    return `<tr><td><b>${escHtml(m.name)}</b><div class="lab-tiny">${escHtml(m.org || '')}${m.license ? ' · ' + escHtml(m.license) : ''}</div></td><td class="num">${cov}/${NB}</td><td>${links.join('<br>')}</td><td class="lab-tiny bw-wrapcell">${escHtml(m.officialNote ? m.officialNote[lang] : '')}</td></tr>`;
  }).join('');

  const panelRows = PANELS.map((pid) => {
    const rows = data.tiers.filter((x) => x.panel === pid);
    const meta = data.panelMeta && data.panelMeta[pid] ? data.panelMeta[pid] : {};
    const first = rows[0];
    const modelNames = [...new Set(rows.map((x) => x.model))];
    const src = en ? (first.sourceEn || first.source) : first.source;
    return `<tr><td>${modelNames.map(escHtml).join('<br>')}</td><td><b>${escHtml(meta.label ? meta.label[lang] : first.provider)}</b></td><td class="num">${rows.length}</td><td class="lab-tiny">${escHtml(meta.fidelityClass ? meta.fidelityClass[lang] : '')}</td><td>${ext(src, en ? 'Source' : '进入')}</td><td class="lab-tiny bw-wrapcell">${escHtml(meta.note ? meta.note[lang] : '')}</td></tr>`;
  }).join('');

  const benchRows = data.benchmarks.map((b) => {
    const cov = coveredBy(b);
    const srcs = (b.sources || []).map((s) => `${ext(s.url, s.label[lang])}<div class="lab-tiny">${escHtml(s.models.join(' / '))}</div>`).join('');
    return `<tr><td><b>${escHtml(b.name)}</b></td><td class="bw-wrapcell">${escHtml(b.desc ? b.desc[lang] : '')}</td><td class="lab-tiny bw-wrapcell">${escHtml(b.protocol ? b.protocol[lang] : '')}</td><td class="num">${cov.length}/${NM}<div class="lab-tiny">${escHtml(cov.join(', '))}</div></td><td>${srcs}</td></tr>`;
  }).join('');

  const notes = (data.verification && data.verification.discrepancies ? data.verification.discrepancies : []).map((d) =>
    `<div class="bw-vnote"><b>${escHtml(d.title[lang])}</b><p>${escHtml(d.body[lang])}</p>${d.url ? ext(d.url, en ? 'Check source' : '核对来源') : ''}</div>`
  ).join('');

  const summary = data.verification && data.verification.summary ? data.verification.summary[lang] : '';
  return `<section class="bw-card" id="ledger">
<h2>${t.ledgerH}</h2>
<p class="bw-sub">${escHtml(t.ledgerIntro)}</p>
<div class="bw-ledstats">${t.ledgerStats.map((s) => `<span>${escHtml(s)}</span>`).join('')}</div>
<p class="bw-none">${escHtml(summary)}</p>
<h3 class="bw-lsub">${t.ledgerA}</h3>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table class="bw-tbl bw-ledger"><thead>${t.thA}</thead><tbody>${modelRows}</tbody></table></div>
<h3 class="bw-lsub">${t.ledgerB}</h3>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table class="bw-tbl bw-ledger"><thead>${t.thB}</thead><tbody>${panelRows}</tbody></table></div>
<h3 class="bw-lsub">${t.ledgerC}</h3>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table class="bw-tbl bw-ledger"><thead>${t.thC}</thead><tbody>${benchRows}</tbody></table></div>
<p class="bw-note">${escHtml(data.benchmarks[0].sourceNote[lang])}</p>
<h3 class="bw-lsub">${t.ledgerD}</h3>
<div class="bw-vnotes">${notes}</div>
</section>`;
}

/* ---------------- 页面 ---------------- */
function hubMain(lang) {
  const t = TEXT[lang], en = lang === 'en';
  const common = read(`templates/benchmark-common.${lang}.html`);
  const fallback = metrics.map((m) => `<a class="bw-metric" href="./${m.slug}.html"><h3><span class="bw-name">${escHtml(m.name)}</span></h3><div class="bw-foot">${escHtml(m.sub)}</div></a>`).join('');
  const crumb = en
    ? `<div class="bw-crumb"><a href="../">${t.crumbHub}</a> · <a href="/en/">Home</a> · <a href="./index.html">Benchmark Column</a></div>`
    : `<div class="bw-crumb"><a href="../">${t.crumbHub}</a> · <a href="/">首页</a> · <a href="./index.html">量化基准专栏</a></div>`;
  const main = `<main class="bw-wrap" id="main">
<link rel="stylesheet" href="/benchmark/benchmark.css?v=${cssVer}"/>
${crumb}
<section class="bw-hero"><h1>${t.hubH1}</h1><p>${t.hubP}</p><span class="bw-badge">${t.badge}</span><a class="bw-sib" href="../">${t.toMatrix}</a></section>
<nav class="bw-hubnav" aria-label="${en ? 'Section shortcuts' : '页内快捷导航'}">
<a class="bw-btn bw-btn-main" href="../">${t.navMatrixShort}</a>
<a class="bw-btn" href="#grid">${t.navGrid}</a>
<a class="bw-btn" href="#matrix">${t.navMatrix}</a>
<a class="bw-btn" href="#commonality">${t.navCommon}</a>
<a class="bw-btn" href="#ledger">${t.navLedger}</a>
</nav>
<section class="bw-card"><h2>${t.methodH}</h2><div class="bw-formula">${t.formula}</div>
<p class="bw-sub">${t.methodP}</p><p class="bw-note">${t.methodNote}</p></section>
<section class="bw-card" id="grid"><h2>${t.gridH}</h2><p class="bw-sub">${t.gridP}</p><div class="bw-grid" id="idxGrid">${fallback}</div></section>
<section class="bw-card" id="matrix"><h2>${t.matrixH}</h2><p class="bw-sub">${t.matrixP}</p>
<div class="bw-ctrl"><span>${t.vramLabel}</span><span id="idxVram"></span></div>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table aria-label="${en ? 'Quantization tier × metric estimate matrix' : '量化档位 × 指标估算矩阵'}" class="bw-mat" id="idxMatrix"><thead><tr><th scope="col">${en ? 'Metric' : '指标'}</th><th scope="col">${en ? 'Model' : '模型'}</th></tr></thead></table></div>
</section>
${common}
${sourceLedger(lang)}
</main>`;
  const title = t.hubTitle;
  const desc = t.hubDesc;
  let html = page(lang, { rel: 'index.html', title, desc, main });
  html = injectTail(html, lang, null);
  write(`${en ? 'en/' : ''}benchmark/index.html`, html);
}

function metricMain(lang, m) {
  const t = TEXT[lang], en = lang === 'en';
  const b = data.benchmarks.find((x) => x.key === m.key);
  const crumb = `<div class="bw-crumb"><a href="./index.html">${t.crumbBack}</a> · <a href="../">${t.toMatrixShort}</a></div>`;
  const nav = metrics.map((x) => `<a class="bw-btn"${x.key === m.key ? ' aria-pressed="true"' : ''} href="./${x.slug}.html">${escHtml(x.name)}</a>`).join('');
  const official = [], missing = [];
  for (const model of data.models) {
    const v = officialOf(model, b);
    if (v == null) missing.push(model.name);
    else official.push(`${model.name} ${v}`);
  }
  const officialNote = official.join(' / ') + (missing.length ? ` · ${t.missing}${missing.join(' / ')}` : '');
  const covered = coveredBy(b);
  const srcLinks = (b.sources || []).map((s) => {
    const ms = s.models.filter((x) => covered.includes(x));
    if (!ms.length) return '';
    return `<span class="bw-srcitem">${ext(s.url, s.label[lang])} <span class="lab-tiny">${escHtml(ms.join(' / '))}</span></span>`;
  }).filter(Boolean).join('');
  const main = `<main class="bw-wrap" id="main">
<link rel="stylesheet" href="/benchmark/benchmark.css?v=${cssVer}"/>
${crumb}
<section class="bw-hero"><h1>${escHtml(m.name)}</h1><p>${escHtml((b.desc && b.desc[lang]) || m.sub)}</p><span class="bw-badge">${escHtml((b.protocol && b.protocol[lang]) || m.sub)} · ${DATE}</span></section>
<section class="bw-card bw-navcard"><div class="bw-ctrl">${nav}</div></section>
<section class="bw-card">
<h2>${escHtml(t.metricH(m.name))}</h2>
<p class="bw-sub">${t.metricP}</p>
<div class="bw-ctrl"><span>${t.modelsLabel}</span><span id="mtModels"></span></div>
<div class="bw-ctrl"><span>${t.panelsLabel}</span><span id="mtPanels"></span></div>
<div class="bw-ctrl"><span>${t.vramLabel}</span><span id="mtVram"></span></div>
<svg class="bw-plot" id="mtChart" role="img" viewbox="0 0 920 520"></svg>
<div class="bw-legend" id="mtLegend"></div>
<div class="bw-srcbox"><b>${t.officialSrcHead}</b><div class="bw-srcitems">${srcLinks}</div>
<p class="bw-note">${t.pareto}${escHtml(officialNote)}</p>
<p class="bw-sub" style="margin:.6em 0 0"><a href="./index.html#ledger">${t.ledgerLink}</a></p></div>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table class="bw-tbl"><thead>${t.th}</thead><tbody id="mtRows"></tbody></table></div>
<p class="bw-note">${t.note}</p>
</section>
<section class="bw-card"><h2>${t.methodH}</h2><div class="bw-formula">${t.formula}</div>
<p class="bw-sub">${t.methodP}</p><p class="bw-note">${t.methodNote}</p></section>
</main>`;
  const title = `${m.name} · ${en ? 'Estimated quality score' : '估算质量分'} | ${en ? 'Specul Quant' : 'Specul'}`;
  const desc = en
    ? `${m.name} (${m.sub}): estimated quality score = official original-weight score × quantization fidelity across ${NM} models and ${NT} tiers, with per-model / org / VRAM filters and source links.`
    : `${m.name}（${m.sub}）：官方原权重分 × 量化保真度 = 估算质量分，覆盖 ${NM} 个模型 ${NT} 个量化档，可按模型、机构/面板、显存档位筛选，附逐项来源与误差说明。`;
  let html = page(lang, { rel: `${m.slug}.html`, title, desc, main });
  html = injectTail(html, lang, m.slug);
  write(`${en ? 'en/' : ''}benchmark/${m.slug}.html`, html);
}

function sitemap() {
  const pages = [{ loc: '/', en: '/en/' }, { loc: '/benchmark/', en: '/en/benchmark/' }, { loc: '/compliance/', en: '/en/compliance/' }].concat(metrics.map((m) => ({ loc: `/benchmark/${m.slug}.html`, en: `/en/benchmark/${m.slug}.html` })));
  const urls = [];
  for (const p of pages) {
    const zh = SITE + p.loc, en = SITE + p.en;
    for (const loc of [zh, en]) {
      urls.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${DATE}</lastmod>\n    <xhtml:link rel="alternate" hreflang="zh-CN" href="${zh}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${zh}"/>\n  </url>`);
    }
  }
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
}

for (const lang of ['zh', 'en']) {
  hubMain(lang);
  for (const m of metrics) metricMain(lang, m);
}
sitemap();
console.log(`benchmark pages built: 2 hubs + ${metrics.length * 2} standalone pages · css ${cssVer} · js ${jsVer} · sitemap ${6 + metrics.length * 2} urls`);