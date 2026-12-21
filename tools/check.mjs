#!/usr/bin/env node
/**
 * check.mjs — 仓库自检：数据完整性、构建产物一致性、本地资源是否齐全。
 * 用法：node tools/check.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

// ---------- data ----------
const data = JSON.parse(read('data/matrix4d.json'));
ok(data.counts.tiers === data.tiers.length, 'counts.tiers mismatch');
ok(data.tiers.length === 54, `expected 54 tiers, got ${data.tiers.length}`);
ok(data.models.length === 4, 'expected 4 models');
ok(data.benchmarks.length === 12, 'expected 12 benchmarks');
const ids = new Set();
for (const t of data.tiers) {
  ok(!ids.has(t.id), 'duplicate tier id ' + t.id); ids.add(t.id);
  for (const k of ['model', 'q', 'gb', 'fidelity', 'provider', 'providerEn', 'panel', 'vramTier', 'quantFamily', 'bits', 'bitsEn', 'protocol', 'protocolEn', 'source', 'sourceEn']) {
    ok(t[k] !== undefined && t[k] !== null && t[k] !== '', `tier ${t.id} missing ${k}`);
  }
  const m = data.models.find((x) => x.name === t.model);
  ok(!!m, `tier ${t.id} unknown model ${t.model}`);
  if (m) for (const b of data.benchmarks) {
    const v = b.elo ? m.elo[b.key] : m.scores[b.key];
    ok(typeof v === 'number' && Number.isFinite(v), `model ${m.name} missing score ${b.key}`);
  }
  ok(t.fits24 === (t.gb <= 24), `tier ${t.id} fits24 flag disagrees with gb=${t.gb}`);
}
for (const lang of ['zh', 'en']) ok(data.labels[lang] && Object.keys(data.labels[lang]).length >= 15, 'labels missing ' + lang);

// ---------- pages ----------
for (const [rel, lang, canonical] of [['index.html', 'zh', 'https://quant.specul.com/'], ['en/index.html', 'en', 'https://quant.specul.com/en/']]) {
  ok(exists(rel), 'missing ' + rel);
  if (!exists(rel)) continue;
  const h = read(rel);
  ok(!h.includes('<!--PK_DATA-->'), rel + ': PK_DATA placeholder not replaced');
  const m = h.match(/<script id="pkData" type="application\/json">([\s\S]*?)<\/script>/);
  ok(!!m, rel + ': pkData missing');
  if (m) {
    const pk = JSON.parse(m[1]);
    ok(pk.tiers.length === data.tiers.length, rel + ': pkData tiers count mismatch');
    ok(pk.en === (lang === 'en'), rel + ': pkData.en flag wrong');
    ok(pk.T && pk.T.colEst, rel + ': pkData.T missing');
  }
  ok(h.includes(`<link href="${canonical}" rel="canonical"/>`), rel + ': canonical wrong');
  ok(h.includes('hreflang="zh-CN"') && h.includes('hreflang="en"'), rel + ': hreflang missing');
  ok(h.includes('<script src="/assets/matrix4d.js'), rel + ': external matrix4d.js script missing');
  ok(h.includes('/assets/matrix4d.css'), rel + ': matrix4d.css link missing');
  ok(!h.includes('<style>'), rel + ': inline <style> still present');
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
for (const n of ['overview', 'overview-dark', 'overview-en', 'overview-en-dark']) {
  ok(exists(`assets/${n}.svg`), 'missing assets/' + n + '.svg');
  ok(exists(`assets/${n}.png`), 'missing assets/' + n + '.png');
  if (exists(`assets/${n}.png`)) {
    const buf = fs.readFileSync(path.join(ROOT, `assets/${n}.png`));
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(w === 1320 && h === 720, `${n}.png unexpected size ${w}x${h}`);
  }
}

// ---------- README ----------
for (const rd of ['README.md', 'README.zh.md']) {
  ok(exists(rd), 'missing ' + rd);
  const t = read(rd);
  for (const mm of t.matchAll(/(?:srcset|src)="((?:assets|data)\/[^"]+)"/g)) ok(exists(mm[1]), rd + ': missing referenced image ' + mm[1]);
  ok(t.includes('https://quant.specul.com/'), rd + ': live URL missing');
  ok(t.includes('54'), rd + ': tier count missing');
}
// README images must be regenerated from data (spot check pick table numbers)
const pickQ = data.tiers.filter((t) => t.model === 'Qwen4-35B-A3B' && t.fits24).sort((a, b) => (21.2 * b.fidelity) - (21.2 * a.fidelity))[0];
ok(read('README.zh.md').includes('| ' + pickQ.q + ' |'), 'README.zh pick table does not reflect data (' + pickQ.q + ')');

// ---------- misc ----------
ok(read('CNAME').trim() === 'quant.specul.com', 'CNAME wrong');
ok(exists('.nojekyll'), 'missing .nojekyll');
ok(exists('sitemap.xml') && read('sitemap.xml').includes('https://quant.specul.com/en/'), 'sitemap wrong');
ok(exists('LICENSE') && exists('LICENSE-DATA.md'), 'missing license files');

if (problems.length) {
  console.error('CHECK FAILED (' + problems.length + '):');
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log('check OK · ' + data.tiers.length + ' tiers · ' + data.models.length + ' models · ' + data.benchmarks.length + ' benchmarks · pages/assets/readme consistent');