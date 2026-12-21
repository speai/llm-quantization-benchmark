#!/usr/bin/env node
/**
 * build_benchmark.mjs — 从 data/matrix4d.json 生成基准专栏首页 + 12 个基准独立页（中英文）。
 * 产物：benchmark/index.html、benchmark/<slug>.html、en/benchmark/index.html、en/benchmark/<slug>.html，并同步 sitemap.xml。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const write = (rel, content) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escHtml(s).replace(/"/g, '&quot;');

const data = JSON.parse(read('data/matrix4d.json'));
const cssVer = sha(fs.readFileSync(path.join(ROOT, 'benchmark/benchmark.css')));
const jsVer = sha(fs.readFileSync(path.join(ROOT, 'benchmark/benchmark.js')));
const SITE = 'https://quant.specul.com';
const DATE = data.pageUpdated;

const SLUG = { tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents', work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography', video: 'videoindex', brief: 'aa-briefcase' };
const SUB = {
  tb: 'Agentic terminal tasks', ds: 'Software engineering', fc: 'Frontier code generation', nl: 'Natural language to repo',
  apex: 'Agentic composite', work: 'Workflow tasks', auto: 'Automation tasks', health: 'Medical QA',
  gpqa: 'Science reasoning QA', chart: 'Chart understanding', video: 'Video retrieval', brief: 'Arena Elo (different scale)',
};
const metrics = data.benchmarks.map((b) => ({ key: b.key, slug: SLUG[b.key], name: b.name, sub: SUB[b.key], elo: !!b.elo }));
if (metrics.some((m) => !m.slug || !m.sub)) throw new Error('missing benchmark slug/sub mapping');

const TEXT = {
  zh: {
    hubTitle: '量化基准专栏 · 6 模型 78 档 · 官方分 × 保真度 = 估算分',
    hubDesc: '量化基准专栏：官方跑分 × 量化保真度 = 估算质量分。6 个本地可部署开放模型、78 个量化档、12 项基准独立页，含机构共同性 16×19 与来源台账。',
    hubH1: '量化基准专栏',
    hubP: '官方跑分 × 量化保真度 = 估算质量分。纵向比同一模型的不同档位，横向比不同模型、不同体积。',
    badge: '6 模型 · 78 个量化档 · 12 项基准 · 二次加工 · ' + DATE,
    toMatrix: '打开量化选型矩阵 4D →',
    crumbHub: '量化选型矩阵 4D',
    crumbBack: '返回基准专栏',
    toMatrixShort: '量化选型矩阵 4D',
    pickH: '交互式选型矩阵 · 打开矩阵 4D',
    pickP: '把「官方跑分 × 量化保真度 = 估算分」做成可点选的交互页：横轴是模型体积、纵轴是估算分，先选一个基准任务，再按显存档位、量化族、位宽与发布方逐层点选，6 个模型 78 个量化档实时收窄、表格联动，一眼看清「多大显存能换到多少分」。想跨模型横向比一比？点下面的按钮进入矩阵 4D。',
    pickBtn: '打开矩阵 4D →',
    methodH: '核心方法',
    formula: '估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100',
    methodP: '官方分来自各模型发布时的官方原权重表（Qwen 官方同协议表；Muse / Mistral 5 取官方模型卡或 AA 同协议表中同名项）；保真度来自各发布方对自己量化档的实测保持率（面板内逐测试几何平均；Muse / Nano 及部分 Unsloth 档为 Top-1 一致率，与下游保持率不同层）。两层来自不同评测，结果是方向性估算，不是实测分。',
    methodNote: '估算分是跨口径拼接的方向性结果：官方基准是 agentic / 通用专项，量化保真度来自各家自测（AIME25 / GPQA-D / LCB / 4-Bench 等），两者没有公共任务子集。唯一字面交集 GPQA 的题目子集也不同。只能判断“谁明显更好 / 是否接近”，不可当可引用的实测分。',
    gridH: '12 项基准一览',
    gridP: '点任一基准进入独立页：可选模型（6 个模型全名）、选机构、选显存档位，也可一键全选。卡片里的小图和“最优”会随下方显存档位切换同步重算。',
    matrixH: '全部基准 · 当前显存下的最优档',
    matrixP: '每格 = 该模型在该基准、该显存档位内估算分最高的量化档。切换显存档位重算；— = 该模型尚未公布该基准官方分。',
    vramLabel: '显存档位',
    scrollHint: '← 左右滑动查看完整表格 →',
    metricH: (name) => `${name} · 估算质量分`,
    metricP: '横轴：GGUF 体积（GB）；纵轴：估算分 = 官方分 × 保真度。越靠左上越好。默认显示该基准有官方分的模型；点下方按钮可按模型、机构/面板、显存档位筛选。',
    modelsLabel: '模型',
    panelsLabel: '机构 / 面板',
    th: '<tr><th>量化档</th><th>模型</th><th>机构</th><th class="num">体积 GB</th><th class="num">保真度</th><th class="num">估算分</th><th class="num">占官方</th></tr>',
    pareto: 'Pareto 前沿（同图内不被更小且更高分的点支配） · 官方原权重分：',
    missing: '暂无官方分（不参与估算）：',
    noBanner: '本项估算分趋势（交互筛选：模型 / 机构 / 显存档位）',
    note: '估算分是跨口径拼接的方向性结果：官方基准是 agentic / 通用专项，量化保真度来自各家自测（AIME25 / GPQA-D / LCB / 4-Bench 等），两者没有公共任务子集。唯一字面交集 GPQA 的题目子集也不同。只能判断“谁明显更好 / 是否接近”，不可当可引用的实测分。 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。 数据核验日：' + DATE + '。',
    T: { selectAll: '全选', noFit: '无可行档位', open: '进入', vram: '显存档位', colMetric: '基准', best: '最优', all: '全部', colEst: '估算分', noOfficial: '该基准暂无官方分' },
  },
  en: {
    hubTitle: 'Quantization Benchmark Column · 6 models, 78 tiers · Official × Fidelity = Estimated',
    hubDesc: 'Quantization benchmark column: official score × quantization fidelity = estimated quality score. 6 open local models, 78 quant tiers, 12 standalone benchmark pages, 16×19 institutional commonality and source ledger.',
    hubH1: 'Quantization Benchmark Column',
    hubP: 'Official score × Quantization fidelity = Estimated quality score. Compare vertically across tiers of the same model, and horizontally across models and sizes.',
    badge: '6 models · 78 quant tiers · 12 benchmarks · secondary processing · ' + DATE,
    toMatrix: 'Open Quantization Selection Matrix 4D →',
    crumbHub: 'Quantization Selection Matrix 4D',
    crumbBack: 'Back to benchmark column',
    toMatrixShort: 'Quantization Selection Matrix 4D',
    pickH: 'Interactive selection matrix · open Matrix 4D',
    pickP: '“Official score × quantization fidelity = estimated score” as a clickable interactive page: X-axis is model size and Y-axis is estimated score. Pick a benchmark task first, then narrow by VRAM tier, quantization family, bit-width and publisher; all 6 models and 78 quantization tiers update live and the table follows along. Want to compare across models? Use the button below to open Matrix 4D.',
    pickBtn: 'Open Matrix 4D →',
    methodH: 'Core method',
    formula: 'Estimated score (M, Q, T) = Official score (M, T) × Fidelity (Q) ÷ 100',
    methodP: 'Official scores come from each model\'s official original-weight tables (Qwen\'s shared-protocol table; same-name items from official model cards or the AA shared-protocol table for Muse / Mistral 5). Fidelity comes from each publisher\'s measured retention for its own quantization tier (per-test geometric mean within the panel; Muse / Nano and some Unsloth tiers use Top-1 agreement, a different layer from downstream accuracy retention). The two layers come from different evaluations, so the result is a directional estimate, not a measured score.',
    methodNote: 'Estimated scores are directional results stitched across protocols: official benchmarks are agentic/general-task, while quantization fidelity comes from publisher self-tests (AIME25/GPQA-D/LCB/4-Bench, etc.), with no common task subsets. The only literal overlap is GPQA, but the question subsets also differ. Use this only to judge which is clearly better or close, never as a citable measured score.',
    gridH: 'Overview of 12 Benchmarks',
    gridP: 'Click any benchmark to open its standalone page: choose models (all 6 full names), choose organisation, choose VRAM cap, or select all in one click. Mini charts and “Best” badges follow the VRAM selector below.',
    matrixH: 'All benchmarks · best tier under the selected VRAM cap',
    matrixP: 'Each cell = the highest estimated tier for that model on that benchmark within the selected VRAM cap. Switch the cap to recalculate; — = no official score published for this benchmark.',
    vramLabel: 'VRAM cap',
    scrollHint: '← Swipe left or right to view the full table →',
    metricH: (name) => `${name} · estimated quality score`,
    metricP: 'X-axis: GGUF size (GB); Y-axis: estimated score = official score × fidelity. Top-left is better. Models with an official score for this benchmark are shown by default; filter by model, organisation/panel or VRAM cap below.',
    modelsLabel: 'Models',
    panelsLabel: 'Org / panel',
    th: '<tr><th>Tier</th><th>Model</th><th>Organisation</th><th class="num">Size GB</th><th class="num">Fidelity</th><th class="num">Est. score</th><th class="num">% of official</th></tr>',
    pareto: 'Pareto front (not dominated by a smaller and higher-scoring point) · Official original-weight scores: ',
    missing: 'No official score (excluded from estimates): ',
    noBanner: 'Estimated score landscape (filter by model / org / VRAM cap)',
    note: 'Estimated scores are directional results stitched across protocols: official benchmarks are agentic/general tasks, quantization fidelity comes from publisher self-tests (AIME25/GPQA-D/LCB/4-Bench, etc.), with no common task subsets. The only literal overlap is GPQA, but the question subsets differ. Use this only to judge which is clearly better or close, never as a citable measured score. This site has not independently reproduced these scores; all are publisher self-tests or secondary processing of public data. Data checked: ' + DATE + '.',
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
    sameAs: ['https://github.com/speai/llm-quantization-benchmark'],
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

function hubMain(lang) {
  const t = TEXT[lang], en = lang === 'en';
  const partials = read(`templates/benchmark-common.${lang}.html`) + read(`templates/benchmark-ledger.${lang}.html`);
  const fallback = metrics.map((m) => `<a class="bw-metric" href="./${m.slug}.html"><h3><span class="bw-name">${escHtml(m.name)}</span></h3><div class="bw-foot">${escHtml(m.sub)}</div></a>`).join('');
  const crumb = en
    ? `<div class="bw-crumb"><a href="../">${t.crumbHub}</a> · <a href="/en/">Home</a> · <a href="./index.html">Benchmark Column</a></div>`
    : `<div class="bw-crumb"><a href="../">${t.crumbHub}</a> · <a href="/">首页</a> · <a href="./index.html">量化基准专栏</a></div>`;
  const main = `<main class="bw-wrap" id="main">
<link rel="stylesheet" href="/benchmark/benchmark.css?v=${cssVer}"/>
${crumb}
<section class="bw-hero"><h1>${t.hubH1}</h1><p>${t.hubP}</p><span class="bw-badge">${t.badge}</span><a class="bw-sib" href="../">${t.toMatrix}</a></section>
<section class="bw-card" id="pickEntry"><h2>${t.pickH}</h2><p class="bw-sub">${t.pickP}</p><p><a class="bw-btn" href="../">${t.pickBtn}</a></p></section>
<section class="bw-card"><h2>${t.methodH}</h2><div class="bw-formula">${t.formula}</div>
<p class="bw-sub">${t.methodP}</p><p class="bw-note">${t.methodNote}</p></section>
<section class="bw-card"><h2>${t.gridH}</h2><p class="bw-sub">${t.gridP}</p><div class="bw-grid" id="idxGrid">${fallback}</div></section>
<section class="bw-card"><h2>${t.matrixH}</h2><p class="bw-sub">${t.matrixP}</p>
<div class="bw-ctrl"><span>${t.vramLabel}</span><span id="idxVram"></span></div>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table aria-label="${en ? 'Quantization tier × metric estimate matrix' : '量化档位 × 指标估算矩阵'}" class="bw-mat" id="idxMatrix"><thead><tr><th scope="col">${en ? 'Metric' : '指标'}</th><th scope="col">${en ? 'Model' : '模型'}</th></tr></thead></table></div>
</section>
${partials}
</main>`;
  const title = t.hubTitle;
  const desc = t.hubDesc;
  let html = page(lang, { rel: 'index.html', title, desc, main });
  html = injectTail(html, lang, null);
  write(`${en ? 'en/' : ''}benchmark/index.html`, html);
}

function metricMain(lang, m) {
  const t = TEXT[lang], en = lang === 'en';
  const crumb = en
    ? `<div class="bw-crumb"><a href="./index.html">${t.crumbBack}</a> · <a href="../">${t.toMatrixShort}</a></div>`
    : `<div class="bw-crumb"><a href="./index.html">${t.crumbBack}</a> · <a href="../">${t.toMatrixShort}</a></div>`;
  const nav = metrics.map((x) => `<a class="bw-btn"${x.key === m.key ? ' aria-pressed="true"' : ''} href="./${x.slug}.html">${escHtml(x.name)}</a>`).join('');
  const official = [], missing = [];
  for (const model of data.models) {
    const mObj = data.models.find((mm) => mm.name === model.name);
    let v = m.elo ? (mObj.elo && mObj.elo.brief != null ? mObj.elo.brief : null) : (mObj.scores && mObj.scores[m.key] != null ? mObj.scores[m.key] : null);
    if (v == null) missing.push(model.name);
    else official.push(`${model.name} ${v}`);
  }
  const officialNote = official.join(' / ') + (missing.length ? ` · ${t.missing}${missing.join(' / ')}` : '');
  const main = `<main class="bw-wrap" id="main">
<link rel="stylesheet" href="/benchmark/benchmark.css?v=${cssVer}"/>
${crumb}
<section class="bw-hero"><h1>${escHtml(m.name)}</h1><p>${escHtml(m.sub)} · ${t.hubP}</p></section>
<section class="bw-card"><h2>${t.methodH}</h2><div class="bw-formula">${t.formula}</div>
<p class="bw-sub">${t.methodP}</p>
<div class="bw-ctrl" style="margin-top:.8em">${nav}</div></section>
<section class="bw-card"><h2>${escHtml(t.metricH(m.name))}</h2>
<p class="bw-sub">${t.metricP}</p>
<div class="bw-ctrl"><span>${t.modelsLabel}</span><span id="mtModels"></span></div>
<div class="bw-ctrl"><span>${t.panelsLabel}</span><span id="mtPanels"></span></div>
<div class="bw-ctrl"><span>${t.vramLabel}</span><span id="mtVram"></span></div>
<svg class="bw-plot" id="mtChart" role="img" viewbox="0 0 920 520"></svg>
<div class="bw-legend" id="mtLegend"></div>
<p class="bw-note">${t.pareto}${escHtml(officialNote)}</p>
<p class="bw-scrollhint">${t.scrollHint}</p><div class="bw-tblwrap"><table class="bw-tbl"><thead>${t.th}</thead><tbody id="mtRows"></tbody></table></div>
<p class="bw-note">${t.note}</p>
</section>
</main>`;
  const title = `${m.name} · ${t.metricH('').replace(/^ · /, '') || (en ? 'Estimated quality score' : '估算质量分')} | ${en ? 'Specul Quant' : 'Specul'}`;
  const desc = en
    ? `${m.name} (${m.sub}): estimated quality score = official original-weight score × quantization fidelity across 6 models and 78 tiers, with per-model / org / VRAM filters and source notes.`
    : `${m.name}（${m.sub}）：官方原权重分 × 量化保真度 = 估算质量分，覆盖 6 个模型 78 个量化档，可按模型、机构/面板、显存档位筛选，附来源与误差说明。`;
  let html = page(lang, { rel: `${m.slug}.html`, title, desc, main });
  html = injectTail(html, lang, m.slug);
  write(`${en ? 'en/' : ''}benchmark/${m.slug}.html`, html);
}

function sitemap() {
  const pages = [{ loc: '/', en: '/en/' }, { loc: '/benchmark/', en: '/en/benchmark/' }].concat(metrics.map((m) => ({ loc: `/benchmark/${m.slug}.html`, en: `/en/benchmark/${m.slug}.html` })));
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
console.log(`benchmark pages built: 2 hubs + ${metrics.length * 2} standalone pages · css ${cssVer} · js ${jsVer} · sitemap 28 urls`);