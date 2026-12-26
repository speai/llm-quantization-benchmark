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
const REPO_ROOT = path.resolve(ROOT, '..');
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const REPO = 'https://github.com/speai/local-llm-quantization-benchmark';
const SLUGS = {
  tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents',
  work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography',
  video: 'videoindex', brief: 'aa-briefcase', gdp: 'gdp-pdf', tbs: 'terminal-bench-science', hle: 'hle-diamond',
  critpt: 'critpt-v2', mmmu: 'mmmu-pro', omni_acc: 'aa-omniscience-accuracy', omni_nh: 'aa-omniscience-non-hallucination',
  mlcr: 'mlcr-aa', osworld: 'osworld-v2-1', ale: 'agents-last-exam-v1-1', videomme: 'videomme-v2', omnigaia: 'omnilingual-gaia',
};
const NB = 24;

// ---------- data ----------
const data = JSON.parse(read('data/matrix4d.json'));
ok(data.repo === REPO, 'data.repo does not point to the renamed repository');
ok(data.counts.tiers === data.tiers.length, 'counts.tiers mismatch');
ok(data.tiers.length === 67, `expected 67 tiers, got ${data.tiers.length}`);
ok(data.models.length === 5, `expected 5 models, got ${data.models.length}`);
ok(data.counts.benchmarks === NB && data.benchmarks.length === NB, `expected ${NB} benchmarks, got ${data.benchmarks.length}`);
ok(new Set(data.benchmarks.map((b) => b.key)).size === NB, 'benchmark keys must be unique');
for (const k of ['gdp', 'tbs', 'hle', 'critpt', 'mmmu', 'omni_acc', 'omni_nh', 'mlcr', 'osworld', 'ale', 'videomme', 'omnigaia']) ok(data.benchmarks.some((b) => b.key === k), 'missing benchmark ' + k);
ok(!data.models.some((m) => /Inkling/i.test(m.name)), 'Inkling2 Mini must be removed from models');
ok(!data.tiers.some((t) => /Inkling/i.test(t.model)), 'Inkling2 Mini tiers must be removed');
ok(!JSON.stringify(data.composite.unifiedRef.tiers).includes('Inkling'), 'Inkling2 Mini must be removed from unifiedRef');
ok(data.sourceVerified === data.dataChecked && data.dataChecked === '2026-12-26', 'source verification date missing/mismatch');
ok(data.predecessor === 'https://github.com/lifeidle/llm-quant-benchmarks', 'predecessor note missing');
ok(!data.models.some((m) => /Mistral 5 Flash|M5-Flash|422B/.test(m.name)), 'Mistral 5 Flash 422B must be removed');
ok(!data.tiers.some((t) => /Mistral 5 Flash|M5-Flash|422B/.test(t.model)), 'M5-Flash tiers must be removed');
ok(data.composite && data.composite.key === 'comp' && Array.isArray(data.composite.common) && data.composite.common.length === 3, 'composite meta missing');
const ref = data.composite.unifiedRef;
ok(ref && ref.q === 'UD-Q2_K_XL' && ref.provider === 'Unsloth Dynamic v3.1' && ref.tiers, 'composite.unifiedRef missing or wrong');
ok(ref && ref.qByModel && ref.qByModel['Qwen3.8-Flash-Next'] === 'UD-IQ2_XS', 'unifiedRef Flash-Next 2-bit exception missing');
ok(ref && data.models.every((m) => ref.tiers[m.name]), 'unifiedRef missing a model mapping');
ok(ref && Object.keys(ref.tiers).length === data.models.length, 'unifiedRef has extra or missing model keys');
// 2026-12-22 accuracy recheck: corrected fidelity values + Flash-Next 4 downstream recovery tiers
{
  const byId = Object.fromEntries(data.tiers.map((t) => [t.id, t]));
  const expectedFid = {
    T22: 95.3, T23: 96.0, T24: 100.2, T25: 98.4,
    T26: 93.64, T27: 97.47, T28: 99.22, T29: 99.81,
    T30: 85.24, T31: 97.66, T32: 98.17,
    T33: 66.56, T34: 93.42, T35: 97.26, T36: 99.62, T37: 99.9,
    T44: 95.65, T45: 95.75, T46: 99.41, T47: 100.15,
    T88: 97.9, T89: 97.4, T90: 99.4, T91: 99.9,
  };
  for (const [id, fid] of Object.entries(expectedFid)) ok(byId[id] && byId[id].fidelity === fid, `tier ${id} fidelity expected ${fid}, got ${byId[id] && byId[id].fidelity}`);
  const fud = data.tiers.filter((t) => t.panel === 'unsloth-flash').map((t) => `${t.id}:${t.q}:${t.gb}`).join('|');
  ok(fud === 'T88:UD-IQ1_S:66.38|T89:UD-IQ1_M:68.01|T90:UD-IQ2_XS:75.83|T91:UD-IQ3_XXS:83.63', 'Flash-Next Unsloth panel wrong: ' + fud);
  ok(!data.tiers.some((t) => t.model === 'Qwen3.8-Flash-Next' && t.q === 'UD-Q2_K_XL' && t.fidelity < 90), 'old token-level Top-1 Flash tier still in main comparison');
  ok(ref.tiers['Qwen3.8-Flash-Next'] === 'T90' && byId.T90.q === 'UD-IQ2_XS', 'Flash-Next unified reference tier must be UD-IQ2_XS');
}

// purpose mini-composites: partition all 24 benchmarks into 4 use-case groups (5 / 8 / 6 / 5)
const TOPIC_SIZES = { code: 5, agent: 8, knowledge: 6, science: 5 };
const topicDefs = (data.composite && data.composite.topics) || [];
const topicKeys = new Set();
const topicItems = [];
for (const t of topicDefs) {
  ok(typeof t.key === 'string' && t.key.length > 0 && !topicKeys.has(t.key), 'topic key missing/duplicate: ' + t.key);
  topicKeys.add(t.key);
  for (const lang of ['zh', 'en']) {
    ok(t.name && t.name[lang], `topic ${t.key} missing name.${lang}`);
    ok(t.desc && t.desc[lang], `topic ${t.key} missing desc.${lang}`);
  }
  ok(Array.isArray(t.items) && t.items.length === TOPIC_SIZES[t.key], `topic ${t.key} should contain ${TOPIC_SIZES[t.key]} benchmarks`);
  for (const k of t.items || []) {
    ok(data.benchmarks.some((b) => b.key === k), `topic ${t.key} references unknown benchmark ${k}`);
    topicItems.push(k);
  }
}
ok(topicDefs.length === 4 && topicDefs.map((t) => t.key).join(',') === 'code,agent,knowledge,science', `expected 4 purpose mini-composites code,agent,knowledge,science; got ${topicDefs.map((t) => t.key).join(',')}`);
ok(topicItems.length === data.benchmarks.length && new Set(topicItems).size === data.benchmarks.length, `purpose mini-composites must partition all ${NB} benchmarks (no overlap / no omission)`);

const comp = computeComposites(data);
// deliberate coverage / score checks after 2026-12-22 licence cleanup (AA/HyperAI/BenchLeader cells removed)
const expectedNew = {
  gdp: { 'Qwen4-35B-A3B': 15.6, 'Qwen3.8-Flash-Next': 15.6, 'Qwen3.8-27B': 16.4, 'Muse Glimmer 1.5-30B': 26.8, 'Mistral 5 Nano 95B': 23.6 },
  tbs: { 'Qwen4-35B-A3B': 5.2, 'Qwen3.8-Flash-Next': 7.1, 'Qwen3.8-27B': 0.5, 'Muse Glimmer 1.5-30B': 18.1, 'Mistral 5 Nano 95B': 18.1 },
  hle: { 'Qwen4-35B-A3B': 11.1, 'Qwen3.8-Flash-Next': 16.3, 'Qwen3.8-27B': 15.3, 'Muse Glimmer 1.5-30B': 24.7, 'Mistral 5 Nano 95B': 24.6 },
  critpt: { 'Qwen4-35B-A3B': 13.5, 'Qwen3.8-Flash-Next': 24.5, 'Qwen3.8-27B': undefined, 'Muse Glimmer 1.5-30B': undefined, 'Mistral 5 Nano 95B': 40.0 },
  mmmu: { 'Qwen4-35B-A3B': 76, 'Qwen3.8-Flash-Next': undefined, 'Qwen3.8-27B': 76, 'Muse Glimmer 1.5-30B': 80, 'Mistral 5 Nano 95B': undefined },
  omni_acc: { 'Qwen4-35B-A3B': 18.9, 'Qwen3.8-Flash-Next': 23.5, 'Qwen3.8-27B': undefined, 'Muse Glimmer 1.5-30B': undefined, 'Mistral 5 Nano 95B': 19.7 },
  omni_nh: { 'Qwen4-35B-A3B': 79.6, 'Qwen3.8-Flash-Next': 53.2, 'Qwen3.8-27B': undefined, 'Muse Glimmer 1.5-30B': undefined, 'Mistral 5 Nano 95B': 82.4 },
  mlcr: { 'Qwen4-35B-A3B': 5.6, 'Qwen3.8-Flash-Next': undefined, 'Qwen3.8-27B': 22.8, 'Muse Glimmer 1.5-30B': 23.3, 'Mistral 5 Nano 95B': undefined },
  osworld: { 'Qwen4-35B-A3B': 17.2, 'Qwen3.8-27B': 22.4, 'Muse Glimmer 1.5-30B': 32.1 },
  ale: { 'Qwen4-35B-A3B': 28.9, 'Qwen3.8-27B': 24.8, 'Muse Glimmer 1.5-30B': 39.7 },
  videomme: { 'Qwen4-35B-A3B': 62.8, 'Qwen3.8-27B': 61.1, 'Muse Glimmer 1.5-30B': 66.0 },
  omnigaia: { 'Qwen4-35B-A3B': 63.9, 'Qwen3.8-27B': 61.3, 'Muse Glimmer 1.5-30B': 73.0 },
};
const NEW_KEYS = ['critpt', 'mmmu', 'omni_acc', 'omni_nh', 'mlcr', 'osworld', 'ale', 'videomme', 'omnigaia'];
for (const k of Object.keys(expectedNew)) {
  for (const m of data.models) {
    const want = expectedNew[k][m.name];
    const got = m.scores[k];
    if (want === undefined) ok(got === undefined, `removed/restricted value still present for ${k} / ${m.name}: ${got}`);
    else ok(got === want, `benchmark ${k} score wrong for ${m.name}: got ${got}, want ${want}`);
  }
}
const expectedCov = { 'Qwen4-35B-A3B': 24, 'Qwen3.8-Flash-Next': 18, 'Qwen3.8-27B': 21, 'Muse Glimmer 1.5-30B': 14, 'Mistral 5 Nano 95B': 9 };
for (const m of data.models) ok(comp.models[m.name].cov === expectedCov[m.name], `coverage wrong for ${m.name}: ${comp.models[m.name].cov}`);
const totalOfficial = data.models.reduce((n, m) => n + data.benchmarks.filter((b) => officialOf(m, b) != null).length, 0);
ok(totalOfficial === 86, `expected 86 official-score values, got ${totalOfficial}`);
const ALLOWED_SOURCES = new Set([
  'https://huggingface.co/Qwen/Qwen4-35B-A3B',
  'https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B',
  'https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview',
]);
const forbiddenHost = /artificialanalysis\.ai|hyper\.ai|benchleader\.com/i;
ok(!forbiddenHost.test(JSON.stringify(data)), 'cleaned data still contains restricted source hosts');
for (const b of data.benchmarks) {
  ok((b.sources || []).every((s) => ALLOWED_SOURCES.has(s.url)), `benchmark ${b.key} cites a source outside the three official model cards`);
  ok(!forbiddenHost.test(JSON.stringify(b)), `benchmark ${b.key} still mentions restricted host`);
  const scoredModels = data.models.filter((m) => officialOf(m, b) != null).map((m) => m.name);
  ok(scoredModels.every((n) => (b.sources || []).some((s) => (s.models || []).includes(n))), `benchmark ${b.key} source list does not cover every scored model`);
}
for (const k of NEW_KEYS) {
  const b = data.benchmarks.find((x) => x.key === k);
  const cited = new Set((b.sources || []).flatMap((s) => s.models || []));
  for (const m of data.models) {
    if (m.scores[k] != null) ok(cited.has(m.name), `new benchmark ${k} source list does not cover scored model ${m.name}`);
  }
  ok((b.sources || []).every((s) => /^https?:\/\//.test(s.url || '')), `new benchmark ${k} has invalid source URL`);
  ok((b.sources || []).length >= 1, `new benchmark ${k} has no sources`);
}
for (const k of ['critpt', 'omni_acc', 'omni_nh']) {
  const b = data.benchmarks.find((x) => x.key === k);
  ok(b.sources.length === 1 && b.sources[0].url === 'https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview' && b.sources[0].models.join('|') === 'Qwen4-35B-A3B|Qwen3.8-Flash-Next|Mistral 5 Nano 95B', `benchmark ${k} must cite only Mistral card for Qwen4/Flash/Nano`);
}
for (const k of ['mmmu', 'mlcr']) {
  const b = data.benchmarks.find((x) => x.key === k);
  ok(b.sources.length === 1 && b.sources[0].url === 'https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B' && b.sources[0].models.join('|') === 'Muse Glimmer 1.5-30B|Qwen3.8-27B|Qwen4-35B-A3B', `benchmark ${k} must cite only Meta card for Muse/27B/Qwen4`);
}
for (const k of ['osworld', 'ale', 'videomme', 'omnigaia']) {
  const b = data.benchmarks.find((x) => x.key === k);
  ok(b.sources.some((s) => s.url === 'https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B' && s.models.includes('Muse Glimmer 1.5-30B') && s.models.includes('Qwen3.8-27B') && s.models.includes('Qwen4-35B-A3B')), `Meta-table benchmark ${k} must cite Meta card for Muse/27B/Qwen4`);
}
const expectedLic = {
  'Qwen4-35B-A3B': ['Apache 2.0', 'https://huggingface.co/Qwen/Qwen4-35B-A3B'],
  'Qwen3.8-Flash-Next': ['Qwen Community License 1.0', 'https://huggingface.co/Qwen/Qwen4-35B-A3B'],
  'Qwen3.8-27B': ['Apache 2.0', 'https://huggingface.co/Qwen/Qwen4-35B-A3B'],
  'Muse Glimmer 1.5-30B': ['Apache 2.0', 'https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B'],
  'Mistral 5 Nano 95B': ['Mistral 5 Ecosystem Open-Weight License', 'https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview'],
};
for (const m of data.models) {
  ok(m.license === expectedLic[m.name][0], `license wrong for ${m.name}: ${m.license}`);
  ok(m.officialSource === expectedLic[m.name][1], `officialSource wrong for ${m.name}: ${m.officialSource}`);
  ok(/^https?:\/\//.test(m.licenseUrl || ''), `licenseUrl missing for ${m.name}`);
  ok(!forbiddenHost.test(JSON.stringify(m)), `model ${m.name} still mentions restricted source host`);
}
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
  for (const t of topicDefs) {
    const tm = comp.topics[t.key] && comp.topics[t.key].models[m.name];
    ok(!!tm, `topic ${t.key} missing model ${m.name}`);
    if (!tm) continue;
    const expectedCov = t.items.filter((k) => cm.norms[k] != null).length;
    ok(tm.cov === expectedCov && tm.itemCount === t.items.length, `topic ${t.key} coverage wrong for ${m.name}`);
    ok(tm.full === (tm.cov === t.items.length), `topic ${t.key} full flag wrong for ${m.name}`);
    if (expectedCov === 0) ok(tm.score === null, `topic ${t.key} should be null for ${m.name}`);
    else ok(typeof tm.score === 'number' && tm.score > 0 && tm.score <= 100.01, `topic ${t.key} score out of range for ${m.name}: ${tm.score}`);
  }
  // composite must be the equal-weight mean of the available use-case scores (blank not zero-filled)
  const tRaw = topicDefs.map((t) => comp.topics[t.key].models[m.name].raw).filter((v) => v != null);
  const wantCompRaw = tRaw.reduce((a, b) => a + b, 0) / tRaw.length;
  ok(Math.abs(cm.compRaw - wantCompRaw) < 1e-9, `composite for ${m.name} is not the equal-weight mean of use-case scores`);
  ok(cm.topicsCovered === tRaw.length, `topicsCovered wrong for ${m.name}`);
  const wantComp3 = data.composite.common.reduce((a, k) => a + cm.norms[k], 0) / data.composite.common.length;
  ok(Math.abs(cm.comp3Raw - wantComp3) < 1e-9, `common-3 composite wrong for ${m.name}`);
  // unified reference tier must be the mapped Unsloth 2-bit dynamic tier (UD-Q2_K_XL; Flash-Next UD-IQ2_XS)
  const rt = unifiedRefTier(data, m.name);
  const wantQ = (ref.qByModel && ref.qByModel[m.name]) || ref.q;
  ok(rt && rt.q === wantQ && rt.provider.startsWith('Unsloth Dynamic v3.1'), `bad unified reference tier for ${m.name}`);
}

// ---------- provenance / source ledger data ----------
for (const m of data.models) {
  for (const k of ['org', 'license', 'officialSource', 'officialPrimary']) ok(typeof m[k] === 'string' && m[k].length > 0, `model ${m.name} missing provenance field ${k}`);
  ok(/^https?:\/\//.test(m.officialSource || '') && /^https?:\/\//.test(m.officialPrimary || ''), `model ${m.name} official source must be a URL`);
  for (const lang of ['zh', 'en']) {
    ok(m.officialLabel && m.officialLabel[lang], `model ${m.name} missing officialLabel.${lang}`);
    ok(m.officialNote && m.officialNote[lang], `model ${m.name} missing officialNote.${lang}`);
  }
}
for (const b of data.benchmarks) {
  for (const lang of ['zh', 'en']) {
    ok(b.desc && b.desc[lang], `benchmark ${b.key} missing desc.${lang}`);
    ok(b.protocol && b.protocol[lang], `benchmark ${b.key} missing protocol.${lang}`);
    ok(b.sourceNote && b.sourceNote[lang], `benchmark ${b.key} missing sourceNote.${lang}`);
  }
  ok(/^https?:\/\//.test(b.sourceUrl || ''), `benchmark ${b.key} sourceUrl must be a URL`);
  ok(Array.isArray(b.sources) && b.sources.length > 0, `benchmark ${b.key} missing sources[]`);
  for (const s of b.sources || []) {
    ok(/^https?:\/\//.test(s.url || ''), `benchmark ${b.key} source url invalid`);
    for (const lang of ['zh', 'en']) ok(s.label && s.label[lang], `benchmark ${b.key} source label missing ${lang}`);
    ok(Array.isArray(s.models) && s.models.length > 0, `benchmark ${b.key} source missing models[]`);
    for (const mn of s.models || []) ok(data.models.some((x) => x.name === mn), `benchmark ${b.key} source references unknown model ${mn}`);
  }
}
for (const pid of Object.keys(data.panelMeta || {})) {
  const p = data.panelMeta[pid];
  for (const lang of ['zh', 'en']) for (const k of ['label', 'fidelityClass', 'note']) ok(p[k] && p[k][lang], `panelMeta ${pid} missing ${k}.${lang}`);
}
ok(data.verification && data.verification.date === data.dataChecked, 'verification.date mismatch');
ok(data.verification && data.verification.summary && data.verification.summary.zh && data.verification.summary.en, 'verification.summary missing');
ok(Array.isArray(data.verification && data.verification.discrepancies) && data.verification.discrepancies.length >= 5, 'verification.discrepancies too few');
ok(/86/.test(data.verification.summary.zh) && /86/.test(data.verification.summary.en), 'verification.summary missing 86 official scores');
for (const id of ['compliance-removal', 'source-license', 'unsloth-docs-status', 'meta-self-run-partial', 'mmmu-rounding', 'partial-coverage']) {
  ok(data.verification.discrepancies.some((x) => x.id === id), 'missing discrepancy note: ' + id);
}
ok(!data.verification.discrepancies.some((x) => ['aa-three-new', 'omni-precision'].includes(x.id)), 'stale AA discrepancy note remains');
for (const d of (data.verification && data.verification.discrepancies) || []) {
  for (const lang of ['zh', 'en']) {
    ok(d.title && d.title[lang], `discrepancy ${d.id} missing title.${lang}`);
    ok(d.body && d.body[lang], `discrepancy ${d.id} missing body.${lang}`);
  }
  if (d.url) ok(/^https?:\/\//.test(d.url), `discrepancy ${d.id} url invalid`);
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
  ok(/^https?:\/\//.test(t.source || '') && /^https?:\/\//.test(t.sourceEn || ''), `tier ${t.id} source must be an http(s) URL`);
  ok(data.panelMeta && data.panelMeta[t.panel], `tier ${t.id} panel ${t.panel} missing in panelMeta`);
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
  ok(data.labels[lang].metricComp.includes(String(NB)), `labels ${lang}.metricComp must mention ${NB} benchmarks`);
  ok(data.labels[lang].partialTip.includes(`${NB}/${NB}`), `labels ${lang}.partialTip must mention ${NB}/${NB} coverage`);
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
  ok(!h.includes('<!--PK_MINI-->'), rel + ': PK_MINI placeholder not replaced');
  ok((h.match(/class="pk-minicard"/g) || []).length === data.benchmarks.length, rel + `: ${NB} mini benchmark cards missing`);
  for (const b of data.benchmarks) ok(h.includes(`data-mini="${b.key}"`) && h.includes(`${lang === 'en' ? '/en' : ''}/benchmark/${SLUGS[b.key]}.html`), rel + ': mini card missing for ' + b.key);
  ok(h.includes(REPO), rel + ': renamed repo link missing');
  ok(!h.includes('speai/quant'), rel + ': old repo link still present');
  ok(!h.includes('llm-quant-benchmark-matrix'), rel + ': old matrix repo name still present');
  ok(!h.includes('Mistral 5 Flash') && !h.includes('422B') && !h.includes('M5-Flash'), rel + ': removed M5-Flash still mentioned');
  ok(!/Inkling/i.test(h), rel + ': removed Inkling2 Mini still mentioned');
  ok(!h.includes('pk24') && !h.includes('fits24') && !h.includes('only24'), rel + ': 24GB budget controls/fields still present');
  ok(!/24GB\s*(单卡|预算|内|预算内|single-card|budget|memory)/i.test(h), rel + ': 24GB budget wording still present');
  ok(h.includes('67 个量化档') || h.includes('67 quant tiers'), rel + ': 67 tier count missing');
  ok(h.includes('5 模型') || h.includes('5 models'), rel + ': 5 model count missing');
  ok(!h.includes('78 个量化档') && !h.includes('78 quant tiers') && !h.includes('6 模型') && !h.includes('6 models'), rel + ': stale 6-model / 78-tier copy present');
  ok(h.includes('/benchmark/#ledger') || h.includes('/en/benchmark/#ledger'), rel + ': source ledger anchor missing');
  ok(h.includes('来源台账') || h.includes('Source ledger'), rel + ': source ledger wording missing');
  ok(h.includes('UD-Q2_K_XL'), rel + ': unified reference tier not mentioned');
  ok(h.includes(`${NB} 项基准`) || h.includes(`${NB} benchmarks`), rel + `: ${NB}-benchmark copy missing`);
  for (const c of ['24/24', '21/24', '18/24', '14/24', '9/24']) ok(h.includes(c), rel + ': post-cleanup coverage copy missing ' + c);
  ok(h.includes('/compliance/') || h.includes('/en/compliance/'), rel + ': compliance ledger link missing');
  ok(!/15\/15|8\/15|6\/15|15 项基准|15 benchmarks|15-benchmark|12 项基准(?!平均恢复率)/.test(h), rel + ': stale 15-benchmark copy present');
  ok((h.match(/class="pk-minitopic"/g) || []).length === topicDefs.length, rel + ': mini cards not grouped into 4 use-case headings');
  const m = h.match(/<script id="pkData" type="application\/json">([\s\S]*?)<\/script>/);
  ok(!!m, rel + ': pkData missing');
  if (m) {
    const pk = JSON.parse(m[1]);
    ok(pk.tiers.length === data.tiers.length, rel + ': pkData tiers count mismatch');
    ok(pk.models.length === data.models.length, rel + ': pkData models count mismatch');
    ok(pk.en === (lang === 'en'), rel + ': pkData.en flag wrong');
    ok(pk.T && pk.T.colEst, rel + ': pkData.T missing');
    ok(Array.isArray(pk.metrics) && pk.metrics[0].key === 'comp' && pk.metrics[0].composite === true, rel + ': composite metric must be first');
    ok(pk.metrics.length === data.benchmarks.length + 1 + topicDefs.length, rel + ': metrics count wrong');
    ok(pk.metrics.filter((x) => x.topic).length === topicDefs.length, rel + ': topic metrics missing');
    for (const t of topicDefs) {
      const key = 'comp_' + t.key;
      const tm = pk.metrics.find((x) => x.key === key);
      ok(tm && tm.composite === true && tm.topic === true && tm.name === t.name[lang] && tm.itemCount === t.items.length, rel + ': topic metric wrong for ' + key);
      ok(Array.isArray(tm && tm.items) && tm.items.join(',') === t.items.join(','), rel + ': topic items wrong for ' + key);
      ok(h.includes(`data-key="${key}"`), rel + ': topic button missing for ' + key);
    }
    ok(pk.tiers.every((t) => !('fits24' in t)), rel + ': pkData tiers still carry fits24');
    ok(!pk.models.some((pm) => /422B|M5-Flash|Mistral 5 Flash|Inkling/i.test(pm.name)), rel + ': pkData still has removed models');
    ok(pk.tiers.every((t) => /^https?:\/\//.test(t.source || '')), rel + ': pkData tiers missing source URLs');
    for (const pm of pk.models) {
      ok(typeof pm.scores.comp === 'number', rel + ': pk model missing composite ' + pm.name);
      ok(pm.scores.comp === comp.models[pm.name].comp, rel + ': pk composite mismatch ' + pm.name);
      ok(pm.compCov === comp.models[pm.name].cov, rel + ': pk coverage mismatch ' + pm.name);
      ok(typeof pm.short === 'string' && pm.short.length > 0, rel + ': pk model missing short ' + pm.name);
      for (const t of topicDefs) {
        const key = 'comp_' + t.key;
        const tm = comp.topics[t.key].models[pm.name];
        const pc = pm.topicCov && pm.topicCov[key];
        ok(!!pc && pc.cov === tm.cov && pc.total === t.items.length && pc.full === tm.full, rel + ': pk topic coverage mismatch ' + pm.name + ' / ' + key);
        ok(pm.scores[key] === tm.score, rel + ': pk topic score mismatch ' + pm.name + ' / ' + key);
      }
    }
  }
  ok(h.includes(`<link href="${canonical}" rel="canonical"/>`), rel + ': canonical wrong');
  ok(h.indexOf('id="chart"') > 0 && h.indexOf('id="chart"') < h.indexOf('id="same-size"') && h.indexOf('id="same-size"') < h.indexOf('id="benchmarks"') && h.indexOf('id="benchmarks"') < h.indexOf('id="filters"') && h.indexOf('id="filters"') < h.indexOf('id="about"'), rel + ': homepage order must be chart → same-size picks → benchmark minis → collapsible deep-dive → about');
  ok(!h.includes('<!--PK_SAME_SIZE-->') && h.includes('class="bw-card bw-samesize"') && (h.match(/class="ss-card"/g) || []).length === 5, rel + ': same-size section missing / placeholder unreplaced');
  ok(h.includes('href="#same-size"'), rel + ': same-size anchor link missing');
  ok(h.indexOf('id="pkMetric"') > h.indexOf('id="chart"') && h.indexOf('id="pkMetric"') < h.indexOf('id="pkPlot"'), rel + ': benchmark task picker must sit above the main chart');
  ok(h.indexOf('id="pkModels"') > h.indexOf('id="chart"') && h.indexOf('id="pkModels"') < h.indexOf('id="pkPlot"'), rel + ': model picker must sit above the main chart');
  ok(h.includes('class="pk-chart-shell"') && h.includes('class="pk-taskcol"') && h.includes('class="pk-charthead"') && h.includes('id="pkChartTitle"') && h.includes('id="pkChartDesc"') && h.includes('class="pk-pick" id="pkPick"') && h.includes('id="pkMiniGrid"'), rel + ': chart shell / task column / chart desc / pick detail / mini grid missing');
  ok(h.includes('class="pk-mgroup-label"') && h.includes('class="pk-mgroup pk-mgroup-topics"') && h.includes('class="pk-mgroup pk-mgroup-bench"'), rel + ': purpose-topic / benchmark groups missing');
  ok(h.includes('专题小综合') || h.includes('Purpose mini-composites'), rel + ': purpose mini-composite explanation missing');
  for (const t of topicDefs) ok(h.includes(`>${t.name[lang].replace(/&/g, '&amp;')}</button>`), rel + ': topic button label missing ' + t.key);
  ok(!h.includes('class="bw-hero"'), rel + ': top hero block should be moved below the chart');
  ok(/<h1 class="u-sr-only">/.test(h), rel + ': accessible page title missing');
  ok(h.indexOf('class="pk-method"') > h.indexOf('id="about"'), rel + ': method explanation must be moved into the bottom about section');
  ok(h.includes('<details class="bw-card bw-deep" id="filters">') && h.includes('id="filtersInner"'), rel + ': collapsible filter / 67-tier detail section missing');
  ok(h.includes('href="/benchmark/"') || h.includes('href="/en/benchmark/"'), rel + ': internal link to benchmark column missing');
  ok(!h.includes('models.specul.com/benchmark'), rel + ': old models benchmark URL should not remain on quant homepage');
  ok(h.includes('class="pk-minicard"') && h.includes('class="pk-miniplot"'), rel + ': benchmark mini cards missing');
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
  for (const k of ['pkPick', 'updatePick', 'state.model=(state.model===m.name', 'pkPickClose', 'drawMiniGrid', 'miniPlot']) ok(js.includes(k), 'matrix4d.js missing chart interaction feature: ' + k);
}

// ---------- assets ----------
const assets = ['brand.css', 'brand-compat.css', 'brand.js', 'site.css', 'assets/matrix4d.css', 'assets/matrix4d.js',
  'assets/brand/dandelion-favicon-site.png', 'assets/brand/dandelion-apple-touch-site.png', 'assets/brand/dandelion-mark-site.webp'];
{
  const css = read('assets/matrix4d.css');
  for (const k of ['.pk-charthead', '.pk-method', '.pk-details', '.bw-compact', '.bw-bench', '.pk-metric', '.pk-chart-shell', '.pk-taskcol', '.pk-mgroup-label', '.pk-mgroup-topics', '.pk-minicard', '.pk-minigrid', '.bw-deep', '.bw-samesize', '.ss-grid', '.ss-band', '.ss-ev-head-to-head', '@media(min-width:1400px)', '@media(max-width:760px)']) ok(css.includes(k), 'matrix4d.css missing layout rule ' + k);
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
    ok(!/24GB|422B|M5-Flash|Seven|七模型|Inkling|六模型|Six models|6 模型|6 models|78 档|78 tiers|四模型|four models/.test(svg), `assets/${n}.svg still contains old copy`);
    ok(!/Artificial Analysis/.test(svg), `assets/${n}.svg still cites Artificial Analysis as a source`);
    ok(svg.includes('UD-Q2_K_XL'), `assets/${n}.svg missing unified tier label`);
    ok(svg.includes('UD-IQ2_XS'), `assets/${n}.svg missing Flash-Next UD-IQ2_XS unified tier label`);
    ok(svg.includes('5 个模型') || svg.includes('5 models') || svg.includes('五模型') || svg.includes('Five models'), `assets/${n}.svg missing 5-model label`);
  }
  if (exists(`assets/${n}.png`)) {
    const buf = fs.readFileSync(path.join(ROOT, `assets/${n}.png`));
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(w === w0 && h === h0, `${n}.png unexpected size ${w}x${h} (want ${w0}x${h0})`);
  }
}
// same-size best-quantization README chart (SVG + PNG, zh/en × light/dark)
for (const n of ['same-size', 'same-size-dark', 'same-size-en', 'same-size-en-dark']) {
  ok(exists(`assets/${n}.svg`) && exists(`assets/${n}.png`), 'missing assets/' + n + '.svg/.png');
  if (exists(`assets/${n}.svg`)) {
    const svg = read(`assets/${n}.svg`);
    ok(svg.includes('QUASAR-QAT') && svg.includes('GSQ-RCO') && svg.includes('Ora') && svg.includes('STQ') && svg.includes('Basalt'), `assets/${n}.svg missing same-size sources`);
    for (const m of data.models) ok(svg.includes(m.name), `assets/${n}.svg missing model ${m.name}`);
    ok(!/Inkling|24GB|78 档|6 模型/.test(svg), `assets/${n}.svg still contains old copy`);
  }
  if (exists(`assets/${n}.png`)) {
    const buf = fs.readFileSync(path.join(ROOT, `assets/${n}.png`));
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(w === 1560 && h >= 900 && h <= 1150, `${n}.png unexpected size ${w}x${h} (want 1560×900–1150)`);
  }
}
// 24 benchmark thumbnails × 2 languages × 2 themes (SVG + PNG 880×470)
for (const lang of ['zh', 'en']) for (const theme of ['light', 'dark']) for (const b of data.benchmarks) {
  const slug = SLUGS[b.key];
  const svgRel = `assets/bench/${lang}-${theme}/${slug}.svg`;
  const pngRel = `assets/bench/${lang}-${theme}/${slug}.png`;
  ok(exists(svgRel), 'missing benchmark thumbnail ' + svgRel);
  ok(exists(pngRel), 'missing benchmark thumbnail ' + pngRel);
  if (exists(svgRel)) {
    const svg = read(svgRel);
    ok(svg.includes('UD-Q2_K_XL'), svgRel + ': unified tier label missing');
    ok(svg.includes(b.name.replace(/&/g, '&amp;')) || svg.includes(b.name), svgRel + ': benchmark name missing');
    ok(!/Inkling|24GB|78 档|6 模型/.test(svg), svgRel + ': old copy present');
  }
  if (exists(pngRel)) {
    const buf = fs.readFileSync(path.join(ROOT, pngRel));
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(w === 880 && h === 470, `${pngRel} unexpected size ${w}x${h} (want 880x470)`);
  }
}

// ---------- README (image-first, root README.md + docs/README.zh.md) ----------
const readmes = [
  { rel: '../README.md', lang: 'en', site: 'https://quant.specul.com/en/', imgBase: REPO_ROOT, prefix: 'docs/' },
  { rel: 'README.zh.md', lang: 'zh', site: 'https://quant.specul.com/', imgBase: ROOT, prefix: '' },
];
for (const rm of readmes) {
  ok(exists(rm.rel), 'missing ' + rm.rel);
  if (!exists(rm.rel)) continue;
  const t = read(rm.rel);
  let reqImages = 0;
  for (const mm of t.matchAll(/(?:srcset|src)="((?:docs\/)?assets\/[^"]+)"/g)) {
    ok(fs.existsSync(path.join(rm.imgBase, mm[1])), rm.rel + ': missing referenced image ' + mm[1]);
    reqImages++;
  }
  ok(reqImages >= 8 + 2 * NB, rm.rel + `: expected 4 lead/same-size images + ${NB}×2 theme small images, got ${reqImages}`);
  ok(t.length < 18000, rm.rel + ': README should stay image-first / compact (<18 KB), got ' + t.length);
  ok(t.includes('same-size') && t.includes('#same-size') && (t.includes('同尺寸最高质量量化') || t.includes('Best quantization at the same size')), rm.rel + ': same-size section / image missing');
  ok(t.includes('https://quant.specul.com/'), rm.rel + ': live URL missing');
  ok(t.includes('67') && t.includes(String(NB)) && (t.includes('5 模型') || t.includes('5 models')) && (t.includes('24 个尺寸带') || t.includes('24 size bands')), rm.rel + ': counts missing');
  ok(t.includes('5 模型') || t.includes('5 models'), rm.rel + ': 5-model count missing');
  for (const c of ['21/24', '18/24', '14/24', '9/24']) ok(t.includes(c), rm.rel + ': post-cleanup coverage copy missing ' + c);
  ok(t.includes(`${rm.site}compliance/`), rm.rel + ': compliance ledger link missing');
  ok(t.includes('86'), rm.rel + ': official-score count 86 missing');
  for (const tp of topicDefs) ok(t.includes(String(tp.name[rm.lang]).replace(/&/g, '&amp;')), rm.rel + ': README small charts not grouped under use-case heading ' + tp.name[rm.lang]);
  ok(!/15\/15|8\/15|6\/15|15 benchmarks|15 项基准|15-benchmark/.test(t), rm.rel + ': stale 15-benchmark copy present');
  ok(!/Inkling/i.test(t), rm.rel + ': removed Inkling2 Mini still mentioned');
  ok(!/78 档|78 tiers|78 个量化档|6 模型|6 models|六模型|Six models|四模型|four models/.test(t), rm.rel + ': stale 6-model / 78-tier copy present');
  ok(t.includes(`${rm.site}benchmark/#ledger`), rm.rel + ': source ledger link missing');
  ok(t.includes('来源台账') || t.includes('Source ledger'), rm.rel + ': source ledger wording missing');
  ok(t.includes('数据来源与核验') || t.includes('Data sources & verification'), rm.rel + ': verification link wording missing');
  ok(t.includes('llm-quantization-benchmark'), rm.rel + ': repo URL missing');
  ok(t.includes('https://github.com/lifeidle/llm-quant-benchmarks'), rm.rel + ': predecessor repo link missing');
  ok(!t.includes('llm-quant-benchmark-matrix') && !t.includes('speai/quant'), rm.rel + ': old repo name still present');
  ok(t.includes('overview') && t.includes('overview-scatter'), rm.rel + ': lead overview / scatter image missing');
  ok(t.includes('UD-Q2_K_XL') && t.includes('UD-IQ2_XS'), rm.rel + ': unified reference tier / Flash-Next exception missing');
  ok(!/24GB\s*(单卡|预算|内|首选|最优|single-card|budget)/i.test(t), rm.rel + ': 24GB budget wording still present');
  ok(!t.includes('Best tier within 24GB') && !t.includes('24GB 内首选') && !t.includes('M5-Flash†'), rm.rel + ': old M5-Flash / 24GB copy still present');
  // all benchmark small images + links to each standalone page
  for (const b of data.benchmarks) {
    const slug = SLUGS[b.key];
    ok(t.includes(`${rm.site}benchmark/${slug}.html`), rm.rel + ': missing standalone page link ' + slug);
    ok(t.includes(`${rm.prefix}assets/bench/${rm.lang}-light/${slug}.png`) && t.includes(`${rm.prefix}assets/bench/${rm.lang}-dark/${slug}.png`), rm.rel + ': missing small chart image ' + slug);
  }
  ok(t.includes(`${rm.site}benchmark/`), rm.rel + ': benchmark column link missing');
}
{
  const en = read('../README.md'), zh = read('README.zh.md');
  ok(en.includes('docs/README.zh.md') && en.includes('docs/LICENSE-DATA.md') && en.includes('docs/data/matrix4d.json'), 'root README local links must point into docs/');
  ok(zh.includes('../README.md') && zh.includes('LICENSE-DATA.md'), 'docs/README.zh.md language / license links wrong');
}
{
  const entries = fs.readdirSync(REPO_ROOT, { withFileTypes: true }).filter((e) => e.name !== '.git').map((e) => e.name).sort();
  ok(JSON.stringify(entries) === JSON.stringify(['README.md', 'docs']), 'repo root must contain only README.md + docs/, got ' + entries.join(', '));
  ok(exists('index.html') && exists('en/index.html') && exists('benchmark/index.html') && exists('.nojekyll') && exists('CNAME'), 'docs/ must hold the full GitHub Pages site');
}

// ---------- benchmark column pages ----------
{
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
      ok(hub.includes('86 个官方分数值') || hub.includes('86 official-score values'), prefix + 'index hub missing 86 official-score count');
      ok(hub.includes(`${NB} 项基准`) || hub.includes(`${NB} benchmarks`), prefix + 'index hub missing 24-benchmark count');
      for (const c of ['21/24', '18/24', '14/24', '9/24']) ok(hub.includes(c), prefix + 'index hub missing coverage copy ' + c);
      ok(hub.includes('/compliance/') || hub.includes('/en/compliance/'), prefix + 'index hub missing compliance link');
      ok(hub.includes('量化基准专栏') || hub.includes('Quantization Benchmark Column'), prefix + 'index hub title missing');
      ok(hub.includes('id="idxGrid"') && hub.includes('id="idxVram"') && hub.includes('id="idxMatrix"'), prefix + 'index hub interactive blocks missing');
      ok(hub.includes('核心方法') || hub.includes('Core method'), prefix + 'index hub method missing');
      ok(hub.includes('机构共同性 — 16 × 19') || hub.includes('Institutional Commonality — 16 × 19'), prefix + 'index hub commonality table missing');
      ok(hub.includes('id="ledger"') && (hub.includes('来源台账 · 数据核验') || hub.includes('Source ledger · data verification')), prefix + 'index hub source ledger missing');
      ok(hub.includes('bw-ledger') && hub.includes('bw-hubnav'), prefix + 'index hub source-ledger / hub-nav styles missing');
      ok(!/Inkling/i.test(hub), prefix + 'index hub still mentions Inkling2 Mini');
      ok(!/6 模型|6 models|78 档|78 tiers|78 个量化档/.test(hub), prefix + 'index hub has stale 6-model / 78-tier count');
      ok(hub.includes('67 个量化档') || hub.includes('67 tiers') || hub.includes('67 quant'), prefix + 'index hub missing 67-tier count');
      ok(hub.includes('5 个模型') || hub.includes('5 models'), prefix + 'index hub missing 5-model count');
      ok(hub.includes('https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF') && hub.includes('https://unsloth.ai/docs/models/muse-glimmer'), prefix + 'index hub ledger source links missing');
      ok(hub.includes('Meta 的 Muse Glimmer') || hub.includes('Meta\'s Muse Glimmer') || hub.includes('Meta’s Muse Glimmer') || hub.includes('Qwen official chart vs Meta'), prefix + 'index hub discrepancy record missing');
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
      ok(h.includes('2026-12-26'), rel + ': data check date missing');
      ok(h.includes('bw-srcbox') && h.includes('./index.html#ledger'), rel + ': page source box / ledger link missing');
      ok(h.includes('bw-navcard') && (h.includes('来源</th>') || h.includes('Source</th>')), rel + ': benchmark nav / source column missing');
      ok(!/Inkling/i.test(h), rel + ': removed Inkling2 Mini still mentioned');
      ok(!/6 模型|6 models|78 档|78 tiers|78 个量化档/.test(h), rel + ': stale 6-model / 78-tier copy present');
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
        ok(!d.models.some((m) => /Inkling/i.test(m.name)), rel + ': bwData still has Inkling2 Mini');
        ok(d.tiers.every((t) => /^https?:\/\//.test(t.source || '')), rel + ': bwData tiers missing source URLs');
        ok(d.tiers.every((t) => t.sourceEn == null || /^https?:\/\//.test(t.sourceEn)), rel + ': bwData tiers bad sourceEn URL');
        // covered models note must reflect actual official scores
        const covered = data.models.filter((m) => b.elo ? (m.elo && m.elo.brief != null) : m.scores && m.scores[b.key] != null);
        ok(covered.length >= 3, rel + ': too few covered models');
      }
    }
  }
  const sm = read('sitemap.xml');
  ok((sm.match(/<url>/g) || []).length === 6 + 2 * NB, `sitemap should contain ${6 + 2 * NB} urls (2 home + 2 hubs + 2 compliance + ${2 * NB} standalone benchmark pages)`);
  for (const b of data.benchmarks) ok(sm.includes(`/benchmark/${SLUGS[b.key]}.html`) && sm.includes(`/en/benchmark/${SLUGS[b.key]}.html`), 'sitemap missing ' + b.key);
  ok(sm.includes('https://quant.specul.com/benchmark/') && sm.includes('https://quant.specul.com/en/benchmark/'), 'sitemap missing benchmark hubs');
  ok(sm.includes('https://quant.specul.com/compliance/') && sm.includes('https://quant.specul.com/en/compliance/'), 'sitemap missing compliance pages');
}
// ---------- same-size best-quantization data & ledger ----------
{
  const ss = data.sameSize;
  ok(!!ss && ss.checked === data.dataChecked && ss.title.zh && ss.title.en && ss.lead.zh && ss.lead.en && ss.method.zh && ss.method.en && ss.note.zh && ss.note.en, 'sameSize block incomplete');
  ok(Array.isArray(ss.models) && ss.models.length === data.models.length, 'sameSize models count mismatch');
  let bands = 0;
  for (const m of ss.models) {
    ok(data.models.some((x) => x.name === m.model), 'sameSize unknown model ' + m.model);
    ok(m.headline.zh && m.headline.en && m.note.zh && m.note.en, 'sameSize model copy missing ' + m.model);
    ok(Array.isArray(m.bands) && m.bands.length >= 2, 'sameSize bands missing ' + m.model);
    for (const b of m.bands) {
      bands++;
      for (const k of ['size', 'gb', 'winner', 'license']) ok(typeof b[k] === 'string' && b[k].length > 0, `sameSize band missing ${k} (${m.model})`);
      for (const k of ['badge', 'metric', 'compare', 'verdict']) ok(b[k] && b[k].zh && b[k].en, `sameSize band missing bilingual ${k} (${m.model})`);
      ok(['head-to-head', 'co-leaders', 'cross-protocol', 'publisher', 'qat'].includes(b.evidence), 'sameSize band bad evidence ' + m.model);
      ok(Array.isArray(b.sources) && b.sources.length > 0 && b.sources.every((u) => /^https:\/\/(huggingface\.co|unsloth\.ai)\//.test(u)), 'sameSize band sources bad ' + m.model);
    }
  }
  ok(bands === 24, 'sameSize total bands must be 24, got ' + bands);
  const museSs = ss.models.find((m) => m.model === 'Muse Glimmer 1.5-30B');
  for (const q of ['STQ 2.00bpw', 'STQ 2.50bpw', 'STQ 3.00bpw', 'STQ 3.50bpw']) ok(museSs && museSs.bands.some((b) => (b.winner + ' ' + (b.winnerEn || '')).includes(q)), 'Muse sameSize missing ' + q);
  ok(museSs && museSs.bands.length === 7, 'Muse sameSize must have 7 bands, got ' + (museSs && museSs.bands.length));
  const ledger = JSON.parse(read('data/rights-ledger.json'));
  ok(Array.isArray(ledger.sameSizeSources) && ledger.sameSizeSources.length === 5, 'sameSizeSources must have 5 entries');
  ok(ledger.sameSizeSources.every((o) => o.name && o.name.zh && o.name.en && o.publisher && o.url && /^https:\/\/huggingface\.co\//.test(o.url) && o.checked === data.dataChecked && o.tiers > 0 && o.licenseName && o.licenseUrl && o.licenseStatus && o.copyright && o.dataUsed.zh && o.dataUsed.en && o.usageBasis.zh && o.usageBasis.en && o.boundaries.zh && o.boundaries.en), 'sameSizeSources entries incomplete');
  ok(ledger.sameSizeSources.some((o) => o.id === 'quasar-qat' && o.licenseStatus === 'cleared') && ledger.sameSizeSources.some((o) => o.id === 'ista-daslab-nano-samesize' && o.licenseStatus === 'cleared-with-model-licence') && ledger.sameSizeSources.some((o) => o.id === 'stq-basalt-muse-samesize' && o.licenseStatus === 'cleared' && o.tiers === 4 && o.url === 'https://huggingface.co/florian862-art/Muse-Glimmer-1.5-30B-STQ-Basalt'), 'sameSizeSources licence status wrong');
  ok(ledger.summary.sameSizeBands === 24 && ledger.summary.sameSizeSources === 5, 'rights-ledger sameSize summary mismatch');
  ok(ledger.fidelitySources.reduce((n, o) => n + o.tiers, 0) === data.tiers.length, 'sameSize must not change fidelity ledger tier count (67)');
}
// ---------- compliance / rights ledger ----------
{
  ok(exists('COMPLIANCE.md') && exists('data/rights-ledger.json'), 'missing COMPLIANCE.md or rights-ledger.json');
  const ledger = JSON.parse(read('data/rights-ledger.json'));
  ok(ledger.checked === data.dataChecked, 'rights-ledger checked date mismatch');
  ok(ledger.officialScoreSources.length === 3, 'rights-ledger must list 3 official model card sources');
  ok(ledger.officialScoreSources.every((o) => ALLOWED_SOURCES.has(o.url) && o.licenseName && o.licenseUrl && o.copyright && o.usageBasis.zh && o.usageBasis.en && o.boundaries.zh && o.boundaries.en), 'official source ledger entries incomplete or cite non-official URL');
  ok(ledger.summary.tiers === data.counts.tiers && ledger.summary.residualRiskItems === 0, 'rights-ledger summary tier count / pending blocker mismatch');
  ok(ledger.fidelitySources.reduce((n, o) => n + o.tiers, 0) === data.tiers.length, 'fidelity ledger tier count mismatch');
  ok(ledger.fidelitySources.some((o) => o.id === 'unsloth-docs' && o.tiers === 44 && o.licenseStatus === 'no-explicit-content-licence-found'), 'Unsloth docs factual-citation entry missing');
  ok(ledger.models.length === data.models.length, 'rights ledger model count mismatch');
  ok(ledger.riskRegister.some((r) => r.id === 'R1' && r.status === 'resolved') && ledger.riskRegister.some((r) => r.id === 'R2' && r.status === 'accepted-factual-citation'), 'rights ledger risk register R1/R2 status wrong');
  ok(!forbiddenHost.test(read('data/rights-ledger.json').match(/"url":\s*"[^"]+"/g).join(' ')), 'rights ledger URL fields still cite forbidden hosts');
  for (const [rel, lang] of [['compliance/index.html', 'zh'], ['en/compliance/index.html', 'en']]) {
    ok(exists(rel), 'missing ' + rel);
    if (!exists(rel)) continue;
    const h = read(rel);
    ok(h.includes('数据来源、许可与版权台账') || h.includes('Data Sources, Licences & Copyright Ledger'), rel + ': heading missing');
    ok(h.includes('https://huggingface.co/Qwen/Qwen4-35B-A3B') && h.includes('https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B') && h.includes('https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview'), rel + ': official source links missing');
    ok(h.includes('Unsloth') && h.includes('44') && (h.includes('0 项待确认阻塞') || h.includes('0 pending blockers')), rel + ': Unsloth non-blocking disclosure / zero pending blockers missing');
    ok(h.includes('CC BY 4.0') && h.includes('MIT'), rel + ': layered licence explanation missing');
    ok(h.includes('id="same-size"') && h.includes('QUASAR-QAT') && h.includes('Ora') && h.includes('GSQ-RCO') && h.includes('STQ'), rel + ': same-size source table missing');
    ok(!/href="https?:\/\/(?:www\.)?(?:artificialanalysis\.ai|hyper\.ai|benchleader\.com)/i.test(h), rel + ': compliance page links to forbidden hosts');
    ok(h.includes('id="bwData"') === false && h.includes('/benchmark/benchmark.css'), rel + ': compliance page should be static with benchmark css');
    const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    ok(ld.length === 1, rel + ': compliance JSON-LD missing');
    if (ld[0]) { try { JSON.parse(ld[0][1]); } catch (e) { ok(false, rel + ': compliance JSON-LD invalid'); } }
  }
  for (const rel of ['index.html', 'en/index.html']) {
    const h = read(rel);
    ok(!/href="https?:\/\/(?:www\.)?(?:artificialanalysis\.ai|hyper\.ai|benchleader\.com)/i.test(h), rel + ': links to restricted host remain');
  }
  const ldText = read('LICENSE-DATA.md');
  ok(ldText.includes('不再许可') && ldText.includes('Qwen Community License 1.0') && ldText.includes('Mistral 5 Ecosystem Open-Weight License') && ldText.includes('Unsloth'), 'LICENSE-DATA layered licence / corrections missing');
  ok(ldText.includes('不因本仓库的 CC BY 4.0 声明而被再许可') && !/^以下内容的许可为/s.test(ldText), 'LICENSE-DATA still implies blanket CC BY over third-party data');
  ok(ldText.includes('QUASAR-QAT') && ldText.includes('Ora') && ldText.includes('STQ') && ldText.includes('same-size') && ldText.includes('2026-12-26'), 'LICENSE-DATA missing 2026-12-26 same-size addendum');
  ok(read('LICENSE').includes('benchmark.css'), 'LICENSE missing CSS coverage');
}
ok(read('CNAME').trim() === 'quant.specul.com', 'CNAME wrong');
ok(exists('.nojekyll'), 'missing .nojekyll');
ok(exists('sitemap.xml') && read('sitemap.xml').includes('https://quant.specul.com/en/'), 'sitemap wrong');
ok(exists('LICENSE') && exists('LICENSE-DATA.md'), 'missing license files');
ok(read('LICENSE-DATA.md').includes('llm-quantization-benchmark'), 'LICENSE-DATA repo name not updated');
// every generated page's JSON-LD must parse
{
  const htmlFiles = ['index.html', 'en/index.html',
    ...fs.readdirSync(path.join(ROOT, 'benchmark')).filter((f) => f.endsWith('.html')).map((f) => 'benchmark/' + f),
    ...fs.readdirSync(path.join(ROOT, 'en/benchmark')).filter((f) => f.endsWith('.html')).map((f) => 'en/benchmark/' + f)];
  for (const rel of htmlFiles) {
    const h = read(rel);
    for (const mm of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { const j = JSON.parse(mm[1]); ok(j['@context'] === 'https://schema.org', rel + ': JSON-LD context wrong'); }
      catch (e) { ok(false, rel + ': invalid JSON-LD: ' + e.message); }
    }
  }
}

if (problems.length) {
  console.error('CHECK FAILED (' + problems.length + '):');
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log(`check OK · ${data.tiers.length} tiers · ${data.models.length} models · ${data.benchmarks.length} benchmarks · composite(${data.models.map((m) => comp.models[m.name].cov).join('/')}) · unified ${ref.q} · pages/assets/readme consistent`);