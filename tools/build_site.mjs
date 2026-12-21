#!/usr/bin/env node
/**
 * build_site.mjs — 由 data/matrix4d.json + templates/*.html 生成两页站点：
 *   index.html    中文（zh）
 *   en/index.html 英文（en）
 *
 * 数据是唯一真相源：页面里内嵌的 <script id="pkData"> 由本脚本注入。
 * 用法：node tools/build_site.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { computeComposites } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const data = JSON.parse(read('data/matrix4d.json'));
const comp = computeComposites(data);

function metricsFor(lang) {
  const composite = { key: 'comp', name: data.labels[lang].metricComp, elo: false, composite: true };
  return [composite].concat(data.benchmarks.map((b) => ({ key: b.key, name: b.name, elo: !!b.elo })));
}

function modelsForPk() {
  return data.models.map((m) => ({
    ...m,
    scores: { ...m.scores, comp: comp.models[m.name].comp },
    compCov: comp.models[m.name].cov,
    comp3: comp.models[m.name].comp3,
  }));
}

function pkData(lang) {
  const en = lang === 'en';
  const tiers = data.tiers.map((t) => ({
    model: t.model,
    q: t.q,
    gb: t.gb,
    fidelity: t.fidelity,
    provider: en ? t.providerEn : t.provider,
    panel: t.panel,
    primary: t.primary,
    testNote: en ? t.noteEn : t.note,
    vramTier: t.vramTier,
    quantFamily: t.quantFamily,
    bits: en ? t.bitsEn : t.bits,
    protocol: en ? t.protocolEn : t.protocol,
    fits24: t.fits24,
    source: en ? t.sourceEn : t.source,
    id: t.id,
  }));
  const f = data.facets;
  return {
    en,
    fixedModel: null,
    metrics: metricsFor(lang),
    composite: { common: comp.common, max: comp.max },
    models: modelsForPk(),
    tiers,
    vramTier: f.vramTier,
    quantFamily: f.quantFamily,
    bits: en ? f.bitsEn : f.bits,
    provider: en ? f.providerEn : f.provider,
    protocol: en ? f.protocolEn : f.protocol,
    T: data.labels[lang],
  };
}

const hashOf = (rel) => {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex').slice(0, 12);
};

const VERSIONED = ['/brand.css', '/brand-compat.css', '/brand.js', '/site.css', '/assets/matrix4d.css', '/assets/matrix4d.js'];

function addVersions(html) {
  let out = html;
  for (const rel of VERSIONED) {
    const h = hashOf(rel.slice(1));
    if (!h) throw new Error('missing asset for versioning: ' + rel);
    // href="/x" / src="/x" (exact attribute end) -> append ?v=hash
    const re = new RegExp(`(href|src)="${rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
    out = out.replace(re, `$1="${rel}?v=${h}"`);
  }
  return out;
}

function build(lang, template, outFile) {
  let html = read(template);
  const pk = JSON.stringify(pkData(lang)).replace(/</g, '\\u003c');
  if (!html.includes('<!--PK_DATA-->')) throw new Error('template missing <!--PK_DATA-->: ' + template);
  if (!html.includes('<!--PK_METRICS-->')) throw new Error('template missing <!--PK_METRICS-->: ' + template);
  html = html.replace('<!--PK_DATA-->', `<script id="pkData" type="application/json">${pk}</script>`);
  const btns = metricsFor(lang).map((m, i) => `<button aria-pressed="${i === 0 ? 'true' : 'false'}" class="pk-metric" data-key="${m.key}">${m.name}</button>`).join('');
  html = html.replace('<!--PK_METRICS-->', btns);
  html = addVersions(html);
  fs.mkdirSync(path.dirname(path.join(ROOT, outFile)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, outFile), html);
  console.log('built', outFile, (html.length / 1024).toFixed(1) + ' KB');
}

build('zh', 'templates/matrix4d.zh.html', 'index.html');
build('en', 'templates/matrix4d.en.html', 'en/index.html');
console.log('build_site done · data.generated =', data.generated);