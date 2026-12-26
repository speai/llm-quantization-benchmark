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
import { computeComposites, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const data = JSON.parse(read('data/matrix4d.json'));
const comp = computeComposites(data);
const BENCH_SLUG = {
  tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents',
  work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography',
  video: 'videoindex', brief: 'aa-briefcase', gdp: 'gdp-pdf', tbs: 'terminal-bench-science', hle: 'hle-diamond',
  critpt: 'critpt-v2', mmmu: 'mmmu-pro', omni_acc: 'aa-omniscience-accuracy', omni_nh: 'aa-omniscience-non-hallucination',
  mlcr: 'mlcr-aa', osworld: 'osworld-v2-1', ale: 'agents-last-exam-v1-1', videomme: 'videomme-v2', omnigaia: 'omnilingual-gaia',
};
const escHtml = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function topicDefs() {
  return (data.composite && data.composite.topics) || [];
}

function metricsFor(lang) {
  const composite = { key: 'comp', name: data.labels[lang].metricComp, elo: false, composite: true, topic: false, itemCount: data.benchmarks.length };
  const topics = topicDefs().map((t) => ({
    key: 'comp_' + t.key,
    name: t.name[lang],
    elo: false,
    composite: true,
    topic: true,
    items: t.items,
    itemCount: t.items.length,
    desc: t.desc[lang],
  }));
  return [composite].concat(topics, data.benchmarks.map((b) => ({ key: b.key, name: b.name, elo: !!b.elo, slug: BENCH_SLUG[b.key] })));
}

function metricButtons(lang) {
  const en = lang === 'en';
  const topics = topicDefs();
  const main = `<button aria-pressed="true" class="pk-metric" data-key="comp">${escHtml(data.labels[lang].metricComp)}</button>`;
  const topicLabel = `<span class="pk-mgroup-label">${en ? 'Purpose mini-composites' : '专题小综合 · 按用途'}</span>`;
  const topicBtns = topics.map((t) => `<button aria-pressed="false" class="pk-metric" data-key="comp_${escHtml(t.key)}">${escHtml(t.name[lang])}</button>`).join('');
  const benchLabel = `<span class="pk-mgroup-label">${en ? 'Individual benchmarks · ' + data.benchmarks.length : '单项基准 · ' + data.benchmarks.length + ' 项'}</span>`;
  const benchBtns = data.benchmarks.map((b) => `<button aria-pressed="false" class="pk-metric" data-key="${escHtml(b.key)}">${escHtml(b.name)}</button>`).join('');
  return main + topicLabel + `<div class="pk-mgroup pk-mgroup-topics">${topicBtns}</div>` + benchLabel + `<div class="pk-mgroup pk-mgroup-bench">${benchBtns}</div>`;
}

function miniCards(lang) {
  const en = lang === 'en';
  const card = (b) => {
    const slug = BENCH_SLUG[b.key];
    if (!slug) throw new Error('missing benchmark slug: ' + b.key);
    const href = `${en ? '/en' : ''}/benchmark/${slug}.html`;
    const cov = data.models.filter((m) => officialOf(m, b) != null).length;
    const open = en ? 'Details →' : '查看明细 →';
    const covLabel = en ? `${cov}/5 models` : `${cov}/5 模型`;
    const title = en ? `${b.name} — open standalone benchmark page` : `${b.name} — 打开基准独立页`;
    return `<a aria-label="${escHtml(title)}" class="pk-minicard" data-key="${b.key}" href="${href}"><div class="pk-minihead"><h3>${escHtml(b.name)}</h3><span class="pk-minicov">${covLabel}</span></div><div class="pk-miniplot" data-mini="${b.key}"></div><div class="pk-minifoot"><span data-minifoot="${b.key}"></span><span class="pk-minigo">${open}</span></div></a>`;
  };
  const blocks = [];
  for (const t of topicDefs()) {
    const items = t.items.map((k) => data.benchmarks.find((b) => b.key === k)).filter(Boolean);
    blocks.push(`<div class="pk-minitopic"><span>${escHtml(t.name[lang])}</span><em>${items.length}</em></div>`);
    items.forEach((b) => blocks.push(card(b)));
  }
  return blocks.join('\n');
}

function modelsForPk() {
  const topics = topicDefs();
  return data.models.map((m) => {
    const topicScores = {}, topicCov = {};
    for (const t of topics) {
      const key = 'comp_' + t.key;
      const r = comp.topics[t.key].models[m.name];
      topicScores[key] = r.score;
      topicCov[key] = { cov: r.cov, total: r.itemCount, full: r.full };
    }
    return {
      ...m,
      scores: { ...m.scores, ...topicScores, comp: comp.models[m.name].comp },
      compCov: comp.models[m.name].cov,
      comp3: comp.models[m.name].comp3,
      topicCov,
    };
  });
}

function sameSizeSection(lang) {
  const en = lang === 'en';
  const ss = data.sameSize;
  if (!ss) return '';
  const bold = (s) => escHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const evLabel = {
    'head-to-head': en ? 'Head-to-head' : '同协议头对头',
    'co-leaders': en ? 'Co-leaders' : '并列候选',
    'cross-protocol': en ? 'Cross-panel' : '跨口径参考',
    'publisher': en ? 'Publisher panel' : '发布方面板',
    'qat': en ? 'QAT path' : 'QAT 路线',
  };
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return 'source'; } };
  const card = (m) => {
    const bands = m.bands.map((b) => {
      const links = (b.sources || []).map((u) => `<a href="${escHtml(u)}" rel="noopener" target="_blank">${escHtml(host(u))} ↗</a>`).join(' · ');
      return `<li class="ss-band ss-ev-${escHtml(b.evidence)}">
<div class="ss-top"><span class="ss-size">${escHtml(b.size)}</span><span class="ss-badge">${escHtml(b.badge[lang])}</span></div>
<div class="ss-win"><b>${escHtml(en ? (b.winnerEn || b.winner) : b.winner)}</b><span class="ss-gb">${escHtml(en ? (b.gbEn || b.gb) : b.gb)}</span></div>
<p class="ss-metric">${escHtml(b.metric[lang])}</p>
<details class="ss-more"><summary>${en ? 'Verdict, evidence & sources' : '结论、对比与来源'}</summary>
<p class="ss-verdict">${bold(b.verdict[lang])}</p>
<p class="ss-compare">${escHtml(b.compare[lang])}</p>
<p class="ss-src">${en ? 'Licence' : '许可'}：${escHtml(b.license)} · ${en ? 'Source' : '来源'}：${links}</p>
</details>
</li>`;
    }).join('\n');
    return `<article class="ss-card">
<h3>${escHtml(m.model)}</h3>
<p class="ss-headline">${bold(m.headline[lang])}</p>
<ol class="ss-bands">${bands}</ol>
<p class="ss-mnote">${escHtml(m.note[lang])}</p>
</article>`;
  };
  const legend = en
    ? '<span class="ss-legend"><i class="ss-dot ss-dot-h2h"></i>Head-to-head same protocol</span><span class="ss-legend"><i class="ss-dot ss-dot-cross"></i>Cross-panel / co-leaders</span><span class="ss-legend"><i class="ss-dot ss-dot-pub"></i>Publisher panel / QAT</span>'
    : '<span class="ss-legend"><i class="ss-dot ss-dot-h2h"></i>同协议头对头</span><span class="ss-legend"><i class="ss-dot ss-dot-cross"></i>跨口径 / 并列候选</span><span class="ss-legend"><i class="ss-dot ss-dot-pub"></i>发布方自测 / QAT</span>';
  return `<section class="bw-card bw-samesize" id="same-size">
<div class="ss-head">
<div><h2>${escHtml(ss.title[lang])} <span class="ss-date">${en ? 'checked' : '核验'} ${escHtml(ss.checked)}</span></h2>
<p class="ss-lead">${bold(ss.lead[lang])}</p></div>
<a class="bw-sib" href="/${en ? 'en/' : ''}compliance/">${en ? 'Sources & licences →' : '来源与许可见版权台账 →'}</a>
</div>
<div class="ss-legendrow">${legend}</div>
<div class="ss-grid">${ss.models.map(card).join('\n')}</div>
<p class="ss-method">${escHtml(ss.method[lang])}</p>
<p class="ss-note">${escHtml(ss.note[lang])}</p>
</section>`;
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
  if (!html.includes('<!--PK_MINI-->')) throw new Error('template missing <!--PK_MINI-->: ' + template);
  if (!html.includes('<!--PK_SAME_SIZE-->')) throw new Error('template missing <!--PK_SAME_SIZE-->: ' + template);
  html = html.replace('<!--PK_DATA-->', `<script id="pkData" type="application/json">${pk}</script>`);
  html = html.replace('<!--PK_METRICS-->', metricButtons(lang));
  html = html.replace('<!--PK_MINI-->', miniCards(lang));
  html = html.replace('<!--PK_SAME_SIZE-->', sameSizeSection(lang));
  html = addVersions(html);
  fs.mkdirSync(path.dirname(path.join(ROOT, outFile)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, outFile), html);
  console.log('built', outFile, (html.length / 1024).toFixed(1) + ' KB');
}

build('zh', 'templates/matrix4d.zh.html', 'index.html');
build('en', 'templates/matrix4d.en.html', 'en/index.html');
console.log('build_site done · data.generated =', data.generated);