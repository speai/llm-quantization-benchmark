#!/usr/bin/env node
/**
 * check.mjs — 仓库自检：数据完整性、综合分口径、统一对照档、构建产物一致性、本地资源是否齐全。
 * 用法：node tools/check.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeComposites, unifiedRefTier, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const REPO = 'https://github.com/speai/llm-quantization-benchmark';

// ---------- data ----------
const data = JSON.parse(read('data/matrix4d.json'));
ok(data.repo === REPO, 'data.repo does not point to the renamed repository');
ok(data.counts.tiers === data.tiers.length, 'counts.tiers mismatch');
ok(data.tiers.length === 78, `expected 78 tiers, got ${data.tiers.length}`);
ok(data.models.length === 6, `expected 6 models, got ${data.models.length}`);
ok(data.benchmarks.length === 12, 'expected 12 benchmarks');
ok(data.predecessor === 'https://github.com/lifeidle/llm-quant-benchmarks', 'predecessor note missing');
ok(!data.models.some((m) => /Mistral 5 Flash|M5-Flash|422B/.test(m.name)), 'Mistral 5 Flash 422B must be removed');
ok(!data.tiers.some((t) => /Mistral 5 Flash|M5-Flash|422B/.test(t.model)), 'M5-Flash tiers must be removed');
ok(data.composite && data.composite.key === 'comp' && Array.isArray(data.composite.common) && data.composite.common.length === 3, 'composite meta missing');
const ref = data.composite.unifiedRef;
ok(ref && ref.q === 'UD-Q2_K_XL' && ref.provider === 'Unsloth Dynamic v3.1' && ref.tiers, 'composite.unifiedRef missing or wrong');
ok(ref && data.models.every((m) => ref.tiers[m.name]), 'unifiedRef missing a model mapping');

const comp = computeComposites(data);
for (const b of data.benchmarks) ok(comp.max[b.key] > 0, 'no official score for benchmark ' + b.key);
for (const m of data.models) {
  const cm = comp.models[m.name];
  ok(cm.cov >= 3, `model ${m.name} coverage too low (${cm.cov})`);
  ok(cm.full === (cm.cov === data.benchmarks.length), `model ${m.name} full-coverage flag wrong`);
  for (const k of data.composite.common) ok(cm.norms[k] != null, `model ${m.name} missing common benchmark ${k}`);
  for (const b of data.benchmarks) {
    const v = officialOf(m, b);
    ok(v == null || (typeof v === 'number' && Number.isFinite(v) && v > 0), `model ${m.name} bad score on ${b.key}`);
  }
  // unified reference tier must be a valid Unsloth UD-Q2_K_XL tier of this model
  const rt = unifiedRefTier(data, m.name);
  ok(rt && rt.q === 'UD-Q2_K_XL' && rt.provider.startsWith('Unsloth Dynamic v3.1'), `bad unified reference tier for ${m.name}`);
}

const ids = new Set();
const facetSets = {
  vramTier: new Set(data.facets.vramTier), quantFamily: new Set(data.facets.quantFamily),
  provider: new Set(data.facets.provider), protocol: new Set(data.facets.protocol),
  bits: new Set(data.facets.bits),
};
ok(data.facets.provider.length === data.facets.providerEn.length, 'provider facets zh/en length mismatch');
ok(data.facets.protocol.length === data.facets.protocolEn.length, 'protocol facets zh/en length mismatch');
for (const t of data.tiers) {
  ok(!ids.has(t.id), 'duplicate tier id ' + t.id); ids.add(t.id);
  for (const k of ['model', 'q', 'gb', 'fidelity', 'provider', 'providerEn', 'panel', 'vramTier', 'quantFamily', 'bits', 'bitsEn', 'protocol', 'protocolEn', 'source', 'sourceEn']) {
    ok(t[k] !== undefined && t[k] !== null && t[k] !== '', `tier ${t.id} missing ${k}`);
  }
  ok(!('fits24' in t), `tier ${t.id} still has fits24`);
  const m = data.models.find((x) => x.name === t.model);
  ok(!!m, `tier ${t.id} unknown model ${t.model}`);
  ok(facetSets.vramTier.has(t.vramTier), `tier ${t.id} vramTier not in facet`);
  ok(facetSets.quantFamily.has(t.quantFamily), `tier ${t.id} quantFamily not in facet: ${t.quantFamily}`);
  ok(facetSets.provider.has(t.provider), `tier ${t.id} provider not in facet: ${t.provider}`);
  ok(facetSets.protocol.has(t.protocol), `tier ${t.id} protocol not in facet: ${t.protocol}`);
  ok(facetSets.bits.has(t.bits), `tier ${t.id} bits not in facet: ${t.bits}`);
  ok(typeof t.fidelity === 'number' && t.fidelity > 0 && t.fidelity <= 105, `tier ${t.id} fidelity out of range`);
}
// facets must not keep unused entries
const used = (field) => new Set(data.tiers.map((t) => t[field]));
for (const f of ['vramTier', 'quantFamily', 'provider', 'providerEn', 'bits', 'bitsEn', 'protocol', 'protocolEn']) {
  const u = used(f);
  for (const v of data.facets[f]) ok(u.has(v), `facet ${f} contains unused value: ${v}`);
}
for (const lang of ['zh', 'en']) {
  for (const k of ['compCov', 'compAxis', 'partialTip', 'metricComp', 'sweetPt']) ok(data.labels[lang] && data.labels[lang][k], `labels missing ${lang}.${k}`);
  ok(data.labels[lang] && !/24GB|24 GB/.test(JSON.stringify(data.labels[lang])), `labels ${lang} still mention 24GB`);
  ok(data.labels[lang] && Object.keys(data.labels[lang]).length >= 20, 'labels too few for ' + lang);
}

// ---------- pages ----------
for (const [rel, lang, canonical] of [['index.html', 'zh', 'https://quant.specul.com/'], ['en/index.html', 'en', 'https://quant.specul.com/en/']]) {
  ok(exists(rel), 'missing ' + rel);
  if (!exists(rel)) continue;
  const h = read(rel);
  ok(!h.includes('<!--PK_DATA-->'), rel + ': PK_DATA placeholder not replaced');
  ok(!h.includes('<!--PK_METRICS-->'), rel + ': PK_METRICS placeholder not replaced');
  ok(h.includes(REPO), rel + ': renamed repo link missing');
  ok(!h.includes('speai/quant'), rel + ': old repo link still present');
  ok(!h.includes('llm-quant-benchmark-matrix'), rel + ': old matrix repo name still present');
  ok(!h.includes('Mistral 5 Flash') && !h.includes('422B') && !h.includes('M5-Flash'), rel + ': removed M5-Flash still mentioned');
  ok(!h.includes('pk24') && !h.includes('fits24') && !h.includes('only24'), rel + ': 24GB budget controls/fields still present');
  ok(!/24GB\s*(单卡|预算|内|预算内|single-card|budget|memory)/i.test(h), rel + ': 24GB budget wording still present');
  ok(h.includes('78 个量化档') || h.includes('78 quant tiers'), rel + ': 78 tier count missing');
  ok(h.includes('6 模型') || h.includes('6 models'), rel + ': 6 model count missing');
  ok(h.includes('UD-Q2_K_XL'), rel + ': unified reference tier not mentioned');
  const m = h.match(/<script id="pkData" type="application\/json">([\s\S]*?)<\/script>/);
  ok(!!m, rel + ': pkData missing');
  if (m) {
    const pk = JSON.parse(m[1]);
    ok(pk.tiers.length === data.tiers.length, rel + ': pkData tiers count mismatch');
    ok(pk.models.length === data.models.length, rel + ': pkData models count mismatch');
    ok(pk.en === (lang === 'en'), rel + ': pkData.en flag wrong');
    ok(pk.T && pk.T.colEst, rel + ': pkData.T missing');
    ok(Array.isArray(pk.metrics) && pk.metrics[0].key === 'comp' && pk.metrics[0].composite === true, rel + ': composite metric must be first');
    ok(pk.metrics.length === data.benchmarks.length + 1, rel + ': metrics count wrong');
    ok(pk.tiers.every((t) => !('fits24' in t)), rel + ': pkData tiers still carry fits24');
    ok(!pk.models.some((pm) => /422B|M5-Flash|Mistral 5 Flash/.test(pm.name)), rel + ': pkData still has M5-Flash');
    for (const pm of pk.models) {
      ok(typeof pm.scores.comp === 'number', rel + ': pk model missing composite ' + pm.name);
      ok(pm.scores.comp === comp.models[pm.name].comp, rel + ': pk composite mismatch ' + pm.name);
      ok(pm.compCov === comp.models[pm.name].cov, rel + ': pk coverage mismatch ' + pm.name);
      ok(typeof pm.short === 'string' && pm.short.length > 0, rel + ': pk model missing short ' + pm.name);
    }
  }
  ok(h.includes(`<link href="${canonical}" rel="canonical"/>`), rel + ': canonical wrong');
  ok(h.indexOf('id="chart"') > -1 && h.indexOf('id="chart"') < h.indexOf('id="filters"'), rel + ': chart must be placed before filters/options');
  ok(h.indexOf('id="pkMetric"') > h.indexOf('id="chart"') && h.indexOf('id="pkMetric"') < h.indexOf('id="filters"'), rel + ': benchmark picker must sit inside the chart block above filters');
  ok(h.indexOf('id="pkModels"') > h.indexOf('id="chart"') && h.indexOf('id="pkModels"') < h.indexOf('id="filters"'), rel + ': model picker must sit inside the chart block above filters');
  ok(h.includes('class="pk-charthead"') && h.includes('class="pk-method"') && h.includes('class="pk-pickbar"') && h.includes('class="pk-pick" id="pkPick"'), rel + ': chart header, picker bar, pick detail or method-intro block missing');
  ok(!h.includes('id="benchmarks"'), rel + ': old separate benchmark section should be merged into chart card');
  ok(h.includes('href="/benchmark/"') || h.includes('href="/en/benchmark/"'), rel + ': internal link to benchmark column missing');
  ok(!h.includes('models.specul.com/benchmark'), rel + ': old models benchmark URL should not remain on quant homepage');
  ok(h.includes('class="bw-card bw-compact" id="filters"'), rel + ': compact filter section missing');
  ok(h.includes('hreflang="zh-CN"') && h.includes('hreflang="en"'), rel + ': hreflang missing');
  ok(h.includes('<script src="/assets/matrix4d.js'), rel + ': external matrix4d.js script missing');
  ok(h.includes('/assets/matrix4d.css'), rel + ': matrix4d.css link missing');
  ok(!h.includes('<style>'), rel + ': inline <style> still present');
  ok(h.includes('data-key="comp"') && /aria-pressed="true" class="pk-metric" data-key="comp"/.test(h), rel + ': composite button not default');
  // local absolute resources must exist in repo
  for (const mm of h.matchAll(/(?:href|src)="(\/[^"#?]+)(?:\?[^"]*)?"/g)) {
    const p = mm[1];
    if (p.startsWith('//')) continue;
    ok(exists(p.slice(1)) || fs.existsSync(path.join(ROOT, p.slice(1), 'index.html')), rel + ': missing local asset ' + p);
  }
  if (lang === 'zh') ok(h.includes('id="langBtn" href="/en/"'), 'zh langBtn link missing /en/');
  if (lang === 'en') ok(/href="\/"[^>]*hreflang="zh-CN"[^>]*id="langBtn"|id="langBtn"[^>]*href="\/"/.test(h), 'en langBtn link missing /');
}
// JS must not contain removed 24GB-budget logic
{
  const js = read('assets/matrix4d.js');
  ok(!/only24|pk24|fits24|24GB/.test(js), 'matrix4d.js still has 24GB budget logic');
  ok(!/m\.short/.test(js), 'matrix4d.js still renders short model names instead of full names');
  for (const k of ['pkPick', 'updatePick', 'state.model=(state.model===m.name', 'pkPickClose']) ok(js.includes(k), 'matrix4d.js missing chart interaction feature: ' + k);
}

// ---------- assets ----------
const assets = ['brand.css', 'brand-compat.css', 'brand.js', 'site.css', 'assets/matrix4d.css', 'assets/matrix4d.js',
  'assets/brand/dandelion-favicon-site.png', 'assets/brand/dandelion-apple-touch-site.png', 'assets/brand/dandelion-mark-site.webp'];
{
  const css = read('assets/matrix4d.css');
  for (const k of ['.pk-charthead', '.pk-method', '.pk-details', '.bw-compact', '.bw-bench', '.pk-metric']) ok(css.includes(k), 'matrix4d.css missing layout rule ' + k);
}
for (const a of assets) ok(exists(a), 'missing asset ' + a);
const imgSpecs = [
  ['overview', 1560, 1240], ['overview-dark', 1560, 1240], ['overview-en', 1560, 1240], ['overview-en-dark', 1560, 1240],
  ['overview-scatter', 1320, 720], ['overview-scatter-dark', 1320, 720], ['overview-scatter-en', 1320, 720], ['overview-scatter-en-dark', 1320, 720],
];
for (const [n, w0, h0] of imgSpecs) {
  ok(exists(`assets/${n}.svg`), 'missing assets/' + n + '.svg');
  ok(exists(`assets/${n}.png`), 'missing assets/' + n + '.png');
  if (exists(`assets/${n}.svg`)) {
    const svg = read(`assets/${n}.svg`);
    ok(!/24GB|422B|M5-Flash|Seven|七模型/.test(svg), `assets/${n}.svg still contains old copy`);
    ok(svg.includes('UD-Q2_K_XL'), `assets/${n}.svg missing unified tier label`);
  }
  if (exists(`assets/${n}.png`)) {
    const buf = fs.readFileSync(path.join(ROOT, `assets/${n}.png`));
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(w === w0 && h === h0, `${n}.png unexpected size ${w}x${h} (want ${w0}x${h0})`);
  }
}

// ---------- README ----------
for (const rd of ['README.md', 'README.zh.md']) {
  ok(exists(rd), 'missing ' + rd);
  const t = read(rd);
  for (const mm of t.matchAll(/(?:srcset|src)="((?:assets|data)\/[^"]+)"/g)) ok(exists(mm[1]), rd + ': missing referenced image ' + mm[1]);
  ok(t.includes('https://quant.specul.com/'), rd + ': live URL missing');
  ok(t.includes('78'), rd + ': tier count missing');
  ok(t.includes('llm-quantization-benchmark'), rd + ': repo URL missing');
  ok(!t.includes('llm-quant-benchmark-matrix'), rd + ': old repo name still present');
  ok(t.includes('overview-scatter'), rd + ': scatter overview missing');
  ok(t.includes('综合总览') || t.includes('Composite overview'), rd + ': composite overview section missing');
  ok(t.includes('UD-Q2_K_XL'), rd + ': unified reference tier missing');
  ok(!t.includes('speai/quant'), rd + ': old repo link still present');
  ok(!/24GB\s*(单卡|预算|内|首选|最优|single-card|budget)/i.test(t), rd + ': 24GB budget wording still present');
  ok(!t.includes('Best tier within 24GB') && !t.includes('24GB 内首选'), rd + ': old 24GB pick table still present');
  ok(!t.includes('M5-Flash†'), rd + ': old M5-Flash legend still present');
}
// README numbers must reflect data (spot checks)
const refQ = unifiedRefTier(data, 'Qwen4-35B-A3B');
ok(read('README.zh.md').includes(`| ${refQ.q} | ${refQ.gb} |`), 'README.zh ref table does not reflect data (' + refQ.q + ' ' + refQ.gb + ')');
ok(read('README.zh.md').includes(String(comp.models['Qwen4-35B-A3B'].comp)), 'README.zh composite number missing');
ok(read('README.md').includes(String(comp.models['Muse Glimmer 1.5-30B'].comp)), 'README.md Muse composite number missing');

// ---------- benchmark column pages ----------
{
  const SLUGS = { tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents', work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography', video: 'videoindex', brief: 'aa-briefcase' };
  const metricsForCheck = data.benchmarks.map((b) => ({ slug: SLUGS[b.key] }));
  const escForCheck = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const bjs = read('benchmark/benchmark.js');
  const bcss = read('benchmark/benchmark.css');
  ok(bjs.includes('function hasScore') && bjs.includes('disabled=true') && bjs.includes('DATA.vramCaps'), 'benchmark.js missing model-coverage/disabled/vram logic');
  ok(bcss.includes('.bw-btn[disabled]'), 'benchmark.css missing disabled chip style');
  for (const [lang, prefix, en] of [['zh', 'benchmark/', false], ['en', 'en/benchmark/', true]]) {
    ok(exists(prefix + 'index.html'), 'missing ' + prefix + 'index.html');
    const hub = exists(prefix + 'index.html') ? read(prefix + 'index.html') : '';
    if (hub) {
      ok(hub.includes('量化基准专栏') || hub.includes('Quantization Benchmark Column'), prefix + 'index hub title missing');
      ok(hub.includes('id="idxGrid"') && hub.includes('id="idxVram"') && hub.includes('id="idxMatrix"'), prefix + 'index hub interactive blocks missing');
      ok(hub.includes('核心方法') || hub.includes('Core method'), prefix + 'index hub method missing');
      ok(hub.includes('机构共同性 — 16 × 19') || hub.includes('Institutional Commonality — 16 × 19'), prefix + 'index hub commonality table missing');
      ok(hub.includes('来源台账与缺口') || hub.includes('Source ledger and gaps'), prefix + 'index hub source ledger missing');
      for (const m of metricsForCheck) ok(hub.includes(`href="./${m.slug}.html"`), prefix + `index hub missing link ${m.slug}`);
      ok(hub.includes('id="bwData"') && hub.includes('/benchmark/benchmark.js?v='), prefix + 'index hub missing bwData/script');
      ok(hub.includes(`https://quant.specul.com/${prefix}index.html`) || hub.includes(`https://quant.specul.com/${prefix}`), prefix + 'index canonical wrong');
      ok(!hub.includes('models.specul.com/benchmark'), prefix + 'index still links to old benchmark host');
      ok(!/24GB\s*(单卡|预算|内|预算内|single-card|budget)/i.test(hub) && !hub.includes('54 个量化档') && !hub.includes('54 quant'), prefix + 'index has stale 54-tier / 24GB copy');
      const dm = hub.match(/<script id="bwData" type="application\/json">([\s\S]*?)<\/script>/);
      ok(!!dm, prefix + 'index bwData missing');
      if (dm) {
        const d = JSON.parse(dm[1]);
        ok(d.tiers.length === data.tiers.length && d.models.length === data.models.length && d.metrics.length === data.benchmarks.length, prefix + 'index data counts wrong');
        ok(d.en === en, prefix + 'index data.en wrong');
        ok(d.models.some((m) => m.name === 'Qwen4-35B-A3B') && d.models.some((m) => m.name === 'Muse Glimmer 1.5-30B') && d.models.some((m) => m.name === 'Mistral 5 Nano 95B'), prefix + 'index new models missing in data');
      }
    }
    for (const b of data.benchmarks) {
      const rel = prefix + SLUGS[b.key] + '.html';
      ok(exists(rel), 'missing ' + rel);
      if (!exists(rel)) continue;
      const h = read(rel);
      ok(h.includes(`<h1>${escForCheck(b.name)}</h1>`), rel + ': h1 wrong');
      ok(h.includes('id="mtChart"') && h.includes('id="mtModels"') && h.includes('id="mtPanels"') && h.includes('id="mtVram"') && h.includes('id="mtRows"'), rel + ': interactive chart/table blocks missing');
      ok(h.includes('估算质量分') || h.includes('estimated quality score'), rel + ': metric heading missing');
      ok(h.includes('2026-12-21'), rel + ': data check date missing');
      ok(h.includes('id="bwData"') && h.includes('/benchmark/benchmark.js?v='), rel + ': bwData/script missing');
      ok(!h.includes('models.specul.com/benchmark'), rel + ': old host link still present');
      const zhRel = rel.replace(/^en\//, '');
      const alternates = [...h.matchAll(/hreflang="(zh-CN|en)" href="([^"]+)"/g)];
      ok(alternates.length >= 2 && alternates.some((m) => m[2] === `https://quant.specul.com/${zhRel}`) && alternates.some((m) => m[2] === `https://quant.specul.com/en/${zhRel}`), rel + ': hreflang links wrong');
      const dm = h.match(/<script id="bwData" type="application\/json">([\s\S]*?)<\/script>/);
      ok(!!dm, rel + ': bwData missing');
      if (dm) {
        const d = JSON.parse(dm[1]);
        ok(d.current === SLUGS[b.key] && d.en === en, rel + ': data.current/en wrong');
        ok(d.tiers.length === data.tiers.length && d.models.length === data.models.length, rel + ': data counts wrong');
        ok(d.models.every((m) => data.models.some((x) => x.name === m.name)), rel + ': model names do not match full names in data');
        // covered models note must reflect actual official scores
        const covered = data.models.filter((m) => b.elo ? (m.elo && m.elo.brief != null) : m.scores && m.scores[b.key] != null);
        ok(covered.length >= 3, rel + ': too few covered models');
      }
    }
  }
  const sm = read('sitemap.xml');
  ok((sm.match(/<url>/g) || []).length === 28, 'sitemap should contain 28 urls (14 zh + 14 en)');
  for (const b of data.benchmarks) ok(sm.includes(`/benchmark/${SLUGS[b.key]}.html`) && sm.includes(`/en/benchmark/${SLUGS[b.key]}.html`), 'sitemap missing ' + b.key);
  ok(sm.includes('https://quant.specul.com/benchmark/') && sm.includes('https://quant.specul.com/en/benchmark/'), 'sitemap missing benchmark hubs');
}
ok(read('CNAME').trim() === 'quant.specul.com', 'CNAME wrong');
ok(exists('.nojekyll'), 'missing .nojekyll');
ok(exists('sitemap.xml') && read('sitemap.xml').includes('https://quant.specul.com/en/'), 'sitemap wrong');
ok(exists('LICENSE') && exists('LICENSE-DATA.md'), 'missing license files');
ok(read('LICENSE-DATA.md').includes('llm-quantization-benchmark'), 'LICENSE-DATA repo name not updated');

if (problems.length) {
  console.error('CHECK FAILED (' + problems.length + '):');
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log(`check OK · ${data.tiers.length} tiers · ${data.models.length} models · ${data.benchmarks.length} benchmarks · composite(${data.models.map((m) => comp.models[m.name].cov).join('/')}) · unified ${ref.q} · pages/assets/readme consistent`);