#!/usr/bin/env node
/**
 * check.mjs — 仓库自检：数据完整性、综合分口径、构建产物一致性、本地资源是否齐全。
 * 用法：node tools/check.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeComposites, pickTier24, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const REPO = 'https://github.com/speai/llm-quant-benchmark-matrix';

// ---------- data ----------
const data = JSON.parse(read('data/matrix4d.json'));
ok(data.repo === REPO, 'data.repo does not point to the renamed repository');
ok(data.counts.tiers === data.tiers.length, 'counts.tiers mismatch');
ok(data.tiers.length === 81, `expected 81 tiers, got ${data.tiers.length}`);
ok(data.models.length === 7, `expected 7 models, got ${data.models.length}`);
ok(data.benchmarks.length === 12, 'expected 12 benchmarks');
ok(data.predecessor === 'https://github.com/lifeidle/llm-quant-benchmarks', 'predecessor note missing');
ok(data.composite && data.composite.key === 'comp' && Array.isArray(data.composite.common) && data.composite.common.length === 3, 'composite meta missing');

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
}

const ids = new Set();
const facetSets = {
  vramTier: new Set(data.facets.vramTier), quantFamily: new Set(data.facets.quantFamily),
  provider: new Set(data.facets.provider), protocol: new Set(data.facets.protocol),
};
for (const t of data.tiers) {
  ok(!ids.has(t.id), 'duplicate tier id ' + t.id); ids.add(t.id);
  for (const k of ['model', 'q', 'gb', 'fidelity', 'provider', 'providerEn', 'panel', 'vramTier', 'quantFamily', 'bits', 'bitsEn', 'protocol', 'protocolEn', 'source', 'sourceEn']) {
    ok(t[k] !== undefined && t[k] !== null && t[k] !== '', `tier ${t.id} missing ${k}`);
  }
  const m = data.models.find((x) => x.name === t.model);
  ok(!!m, `tier ${t.id} unknown model ${t.model}`);
  ok(facetSets.vramTier.has(t.vramTier), `tier ${t.id} vramTier not in facet`);
  ok(facetSets.quantFamily.has(t.quantFamily), `tier ${t.id} quantFamily not in facet: ${t.quantFamily}`);
  ok(facetSets.provider.has(t.provider), `tier ${t.id} provider not in facet: ${t.provider}`);
  ok(facetSets.protocol.has(t.protocol), `tier ${t.id} protocol not in facet: ${t.protocol}`);
  ok(typeof t.fidelity === 'number' && t.fidelity > 0 && t.fidelity <= 105, `tier ${t.id} fidelity out of range`);
  ok(t.fits24 === (t.gb <= 24), `tier ${t.id} fits24 flag disagrees with gb=${t.gb}`);
}
for (const lang of ['zh', 'en']) {
  for (const k of ['compCov', 'compAxis', 'partialTip', 'metricComp']) ok(data.labels[lang] && data.labels[lang][k], `labels missing ${lang}.${k}`);
  ok(data.labels[lang] && Object.keys(data.labels[lang]).length >= 20, 'labels too few for ' + lang);
}
// representative tier per model must exist
for (const m of data.models) {
  const r = pickTier24(data, m.name);
  ok(r.tier && r.tier.model === m.name, 'no representative tier for ' + m.name);
}

// ---------- pages ----------
for (const [rel, lang, canonical] of [['index.html', 'zh', 'https://quant.specul.com/'], ['en/index.html', 'en', 'https://quant.specul.com/en/']]) {
  ok(exists(rel), 'missing ' + rel);
  if (!exists(rel)) continue;
  const h = read(rel);
  ok(!h.includes('<!--PK_DATA-->'), rel + ': PK_DATA placeholder not replaced');
  ok(!h.includes('<!--PK_METRICS-->'), rel + ': PK_METRICS placeholder not replaced');
  ok(h.includes('https://github.com/speai/llm-quant-benchmark-matrix'), rel + ': renamed repo link missing');
  ok(!h.includes('speai/quant'), rel + ': old repo link still present');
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
    for (const pm of pk.models) {
      ok(typeof pm.scores.comp === 'number', rel + ': pk model missing composite ' + pm.name);
      ok(pm.scores.comp === comp.models[pm.name].comp, rel + ': pk composite mismatch ' + pm.name);
      ok(pm.compCov === comp.models[pm.name].cov, rel + ': pk coverage mismatch ' + pm.name);
      ok(typeof pm.short === 'string' && pm.short.length > 0, rel + ': pk model missing short ' + pm.name);
    }
  }
  ok(h.includes(`<link href="${canonical}" rel="canonical"/>`), rel + ': canonical wrong');
  ok(h.includes('hreflang="zh-CN"') && h.includes('hreflang="en"'), rel + ': hreflang missing');
  ok(h.includes('<script src="/assets/matrix4d.js'), rel + ': external matrix4d.js script missing');
  ok(h.includes('/assets/matrix4d.css'), rel + ': matrix4d.css link missing');
  ok(!h.includes('<style>'), rel + ': inline <style> still present');
  ok(h.includes('data-key="comp"') && /aria-pressed="true" class="pk-metric" data-key="comp"/.test(h), rel + ': composite button not default');
  ok(h.includes('81') && h.includes('7 模型') || lang === 'en', rel + ': hero count missing');
  // local absolute resources must exist in repo
  for (const mm of h.matchAll(/(?:href|src)="(\/[^"#?]+)(?:\?[^"]*)?"/g)) {
    const p = mm[1];
    if (p.startsWith('//')) continue;
    ok(exists(p.slice(1)) || fs.existsSync(path.join(ROOT, p.slice(1), 'index.html')), rel + ': missing local asset ' + p);
  }
  if (lang === 'zh') ok(h.includes('id="langBtn" href="/en/"'), 'zh langBtn link missing /en/');
  if (lang === 'en') ok(/href="\/"[^>]*hreflang="zh-CN"[^>]*id="langBtn"|id="langBtn"[^>]*href="\/"/.test(h), 'en langBtn link missing /');
}

// ---------- assets ----------
const assets = ['brand.css', 'brand-compat.css', 'brand.js', 'site.css', 'assets/matrix4d.css', 'assets/matrix4d.js',
  'assets/brand/dandelion-favicon-site.png', 'assets/brand/dandelion-apple-touch-site.png', 'assets/brand/dandelion-mark-site.webp'];
for (const a of assets) ok(exists(a), 'missing asset ' + a);
const imgSpecs = [
  ['overview', 1560, 1240], ['overview-dark', 1560, 1240], ['overview-en', 1560, 1240], ['overview-en-dark', 1560, 1240],
  ['overview-scatter', 1320, 720], ['overview-scatter-dark', 1320, 720], ['overview-scatter-en', 1320, 720], ['overview-scatter-en-dark', 1320, 720],
];
for (const [n, w0, h0] of imgSpecs) {
  ok(exists(`assets/${n}.svg`), 'missing assets/' + n + '.svg');
  ok(exists(`assets/${n}.png`), 'missing assets/' + n + '.png');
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
  ok(t.includes('81'), rd + ': tier count missing');
  ok(t.includes('llm-quant-benchmark-matrix'), rd + ': repo URL missing');
  ok(t.includes('overview-scatter'), rd + ': scatter overview missing');
  ok(t.includes('综合总览') || t.includes('Composite overview'), rd + ': composite overview section missing');
  ok(!t.includes('speai/quant'), rd + ': old repo link still present');
}
// README numbers must reflect data (spot checks)
const pickQ = pickTier24(data, 'Qwen4-35B-A3B');
ok(read('README.zh.md').includes('| ' + pickQ.tier.q + ' |'), 'README.zh pick table does not reflect data (' + pickQ.tier.q + ')');
ok(read('README.zh.md').includes(String(comp.models['Qwen4-35B-A3B'].comp)), 'README.zh composite number missing');
ok(read('README.md').includes(String(comp.models['Muse Glimmer 1.5-30B'].comp)), 'README.md Muse composite number missing');

// ---------- misc ----------
ok(read('CNAME').trim() === 'quant.specul.com', 'CNAME wrong');
ok(exists('.nojekyll'), 'missing .nojekyll');
ok(exists('sitemap.xml') && read('sitemap.xml').includes('https://quant.specul.com/en/'), 'sitemap wrong');
ok(exists('LICENSE') && exists('LICENSE-DATA.md'), 'missing license files');
ok(read('LICENSE-DATA.md').includes('llm-quant-benchmark-matrix'), 'LICENSE-DATA repo name not updated');

if (problems.length) {
  console.error('CHECK FAILED (' + problems.length + '):');
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log(`check OK · ${data.tiers.length} tiers · ${data.models.length} models · ${data.benchmarks.length} benchmarks · composite(${data.models.map((m) => comp.models[m.name].cov).join('/')}) · pages/assets/readme consistent`);