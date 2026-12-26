#!/usr/bin/env node
/**
 * gen_overview.mjs — 由 data/matrix4d.json 生成 README 用的静态总览图（中英 × 明暗）
 *
 *   A. 综合总览（4 类使用场景分组柱状图 + 场景分矩阵） assets/overview*.{svg,png}   1560 × 1240
 *      24 项基准按 4 类使用场景分组（代码 5 / Agent 8 / 知识多模态 6 / 科研推理 5）；
 *      每项基准以「全部收录模型的最高官方分 = 100」归一化；
 *      柱高 = 统一对照档（Unsloth 2-bit 动态档）的估算达成率 = 官方分 × 保真度 ÷ 100 ÷ 最高官方分 × 100；
 *      5 个模型统一取 Unsloth 2-bit 档：Qwen4 / 27B / Muse / Nano 为 UD-Q2_K_XL，Flash-Next 为 UD-IQ2_XS；缺项留空不补。
 *      底部：场景综合平均达成率（4 场景等权）/ 四类场景分矩阵 / 共同 3 项（5 模型同口径）。
 *
 *   B. 综合分散点（体积 × 综合估算分） assets/overview-scatter*.{svg,png}   1320 × 720
 *
 * 用法：node tools/gen_overview.mjs            # SVG + PNG（PNG 需要本机 Chrome/Edge）
 *       node tools/gen_overview.mjs --svg-only # 只出 SVG
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { computeComposites, unifiedRefTier, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/matrix4d.json'), 'utf8'));
const comp = computeComposites(data);
const SVG_ONLY = process.argv.includes('--svg-only');
const CHECKED = data.dataChecked;
const REPO = 'github.com/speai/local-llm-quantization-benchmark';
const NBENCH = data.benchmarks.length;
const NFULL = data.models.filter((m) => comp.models[m.name].full).length;
const REFQ = data.composite.unifiedRef.q;
const TOPICS = data.composite.topics || [];

const rep = {};
for (const m of data.models) rep[m.name] = unifiedRefTier(data, m.name);
const REF_FLASH_Q = rep['Qwen3.8-Flash-Next'].q;
const REF_EXCEPTION = REF_FLASH_Q !== REFQ;
const REF_LABEL_ZH = REF_EXCEPTION ? `${REFQ}；Flash-Next 为 ${REF_FLASH_Q}` : REFQ;
const REF_LABEL_EN = REF_EXCEPTION ? `${REFQ}; Flash-Next ${REF_FLASH_Q}` : REFQ;
const REF_SHORT_ZH = REF_EXCEPTION ? `${REFQ} / Flash ${REF_FLASH_Q}` : REFQ;
const REF_SHORT_EN = REF_SHORT_ZH;
const mod = (name) => data.models.find((m) => m.name === name);
const sn = (name) => (mod(name) || {}).short || name;
const colorOf = (name) => (mod(name) || {}).color || '#888';
const isPartial = (name) => !comp.models[name].full;
const covOf = (name) => comp.models[name].cov;
const fmt = (v, d = 1) => Number(v).toFixed(d);

const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif`;
const THEMES = {
  light: {
    bg: '#ffffff', ink: '#1f2328', dim: '#57606a', faint: '#7d8590', grid: '#e6e8eb', axis: '#c4cad2',
    teal: '#0a8f6c', warn: '#d9480f', footLine: '#e6e8eb', track: '#f1f3f5', val: '#1f2328', rowAlt: '#f7f8fa',
  },
  dark: {
    bg: '#0d1117', ink: '#e6edf3', dim: '#9aa4af', faint: '#768390', grid: '#1f2630', axis: '#39414c',
    teal: '#2fbf8f', warn: '#ffa94d', footLine: '#1f2630', track: '#161b22', val: '#e6edf3', rowAlt: '#11161d',
  },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const XSHORT = {
  tb: 'Terminal-Bench', ds: 'DeepSWE', fc: 'FrontierCode', nl: 'NL2Repo', tbs: 'Terminal-Bench-Sci 0.1',
  apex: 'APEX-Agents', work: 'Work360', auto: 'AutomationBench', brief: 'AA-Briefcase', gdp: 'GDP.pdf',
  osworld: 'OSWorld v2.1', ale: "Agents' Last Exam", omnigaia: 'Omnilingual GAIA',
  health: 'HealthBench', gpqa: 'GPQA', chart: 'Chartography', video: 'VideoIndex', mmmu: 'MMMU-Pro', videomme: 'VideoMME v2',
  critpt: 'CritPt v2 Hard', hle: 'HLE-Diamond', mlcr: 'MLCR-AA', omni_acc: 'AA-Omniscience Acc', omni_nh: 'AA-Omniscience Non-Halluc.',
};

/* =========================================================================================
 * A. 综合总览 · 4 类使用场景分组柱状图（统一档 Unsloth UD-Q2_K_XL）
 * ======================================================================================= */
const AW = 1560, AH = 1240;
const A_PL = 64, A_PR = 1536, A_YMAX = 106;

function achOf(m, b) {
  const v = officialOf(m, b);
  if (v == null) return null;
  return v * rep[m.name].fidelity / 100 / comp.max[b.key] * 100;
}
function compositeAch(name) {
  const c = comp.models[name];
  return c.compRaw * rep[name].fidelity / 100;
}
function commonAch(name) {
  const c = comp.models[name];
  return c.comp3Raw * rep[name].fidelity / 100;
}

const AT = {
  zh: {
    title: `五模型 · ${NBENCH} 项基准 · ${TOPICS.length} 类使用场景选型总览`,
    sub1: `统一对照档 = Unsloth 2-bit 动态档（${REF_LABEL_ZH}）· 每项基准按全部 ${data.models.length} 个收录模型最高官方分 = 100 归一化 · 柱高 = 官方分 × 保真度 ÷ 100 · ${data.counts.tiers} 档 / ${data.counts.models} 模型 / ${NBENCH} 项基准 · 核验 ${CHECKED}`,
    sub2: `⚠ 估算只判方向：Qwen4 为 4-Bench 汇总准确率 / 5 项 Recovery；27B 为 3 项任务均分保持率；Flash-Next 为下游任务保持率（3 项均值 / 12 项均值）；Muse / Nano 为 Top-1 一致率；跨模型不引用绝对分，缺项留空不补。`,
    sub3: `综合分 = ${TOPICS.length} 类使用场景等权（场景内已公布基准等权，空白不补零）；部分覆盖模型标 †，不与 ${NBENCH}/${NBENCH} 模型直接横比`,
    panelSuffix: ' · 相对最高官方分 %',
    secComp: `统一档估算综合分（4 类场景综合分 × 统一档保真度）`,
    secMatrix: `四类使用场景基准分（0–100；官方分归一化，未乘保真度）`,
    matrixHead: ['模型', '综合分', '代码', 'Agent', '知识', '科研', '覆盖'],
    secC: `共同 3 项平均达成率（× 统一档保真度）· 5 模型同口径可比`,
    partialNote: '† 部分覆盖',
    repHead: `统一对照档（Unsloth ${REF_LABEL_ZH}）：`,
    sourceLine: `来源：Qwen / Meta / Mistral 官方模型卡 + ISTA-DASLab / Unsloth 官方页与 HF 仓库卡 + KarLexAI / Magnitude HF 卡；同尺寸补充对比另含 QUASAR-QAT / Ora / STQ / ISTA GSQ-RCO；逐项来源与差异记录见站内 /benchmark/#ledger`,
    footL: `${REPO} · 数据 data/matrix4d.json · 最高官方分 = 100 → 场景内等权 → ${TOPICS.length} 场景等权 → × 保真度`,
    footR: `数据 CC BY 4.0 · ${CHECKED}`,
  },
  en: {
    title: `Five models · ${NBENCH} benchmarks · ${TOPICS.length} use-case selection overview`,
    sub1: `Unified tier = Unsloth 2-bit (${REFQ} / Flash-Next ${REF_FLASH_Q}) · normalised to top official score = 100 · bar = official × fidelity ÷ 100 · ${data.counts.tiers} tiers / ${data.counts.models} models / ${NBENCH} benchmarks · checked ${CHECKED}`,
    sub2: `⚠ Directional only: Qwen4 4-Bench / 5-task Recovery; 27B 3-task mean; Flash-Next downstream retention (3-task / 12-bench); Muse / Nano Top-1; no absolute cross-model claims; blanks stay blank.`,
    sub3: `Composite = equal-weight mean of ${TOPICS.length} use-case scores (reported benchmarks equal-weight within each case; no zero-fill); † = partial coverage, not directly comparable with ${NBENCH}/${NBENCH} models`,
    panelSuffix: ' · % of top official score',
    secComp: `Unified-tier estimated composite (4-use-case composite × unified-tier fidelity)`,
    secMatrix: `Four use-case baseline scores (0–100; official-normalised, before fidelity)`,
    matrixHead: ['Model', 'Comp.', 'Code', 'Agent', 'Know.', 'Sci.', 'Coverage'],
    secC: `Common-3 mean achievement (× unified-tier fidelity) · comparable across all ${data.models.length} models`,
    partialNote: '† partial coverage',
    repHead: `Unified reference tier (Unsloth ${REF_LABEL_EN}):`,
    sourceLine: `Sources: Qwen / Meta / Mistral official model cards + ISTA-DASLab / Unsloth pages & HF cards + KarLexAI / Magnitude HF cards; same-size addendum also cites QUASAR-QAT / Ora / STQ / ISTA GSQ-RCO; per-item ledger & discrepancies at /benchmark/#ledger`,
    footL: `${REPO} · data data/matrix4d.json · max official = 100 → within-case mean → ${TOPICS.length} cases equal-weight → × fidelity`,
    footR: `Data CC BY 4.0 · ${CHECKED}`,
  },
};

function hbarRows(items, c, x0, yFirst, rowH, labelW, trackW, valueDigits) {
  const out = [];
  items.forEach((it, i) => {
    const cy = yFirst + i * rowH;
    const col = colorOf(it.name);
    const lx = x0, bx = x0 + labelW, by = cy - 8;
    const w = Math.max(2, trackW * Math.min(it.value, 100) / 100);
    out.push(`<text x="${lx}" y="${(cy + 4).toFixed(1)}" font-size="11.5" font-weight="600" fill="${col}">${esc(it.label)}</text>`);
    out.push(`<rect x="${bx}" y="${by.toFixed(1)}" width="${trackW}" height="16" rx="4" fill="${c.track}"/>`);
    out.push(`<rect x="${bx}" y="${by.toFixed(1)}" width="${w.toFixed(1)}" height="16" rx="4" fill="${col}" opacity="${isPartial(it.name) ? '0.78' : '0.95'}"/>`);
    out.push(`<text x="${(bx + w + 8).toFixed(1)}" y="${(cy + 4).toFixed(1)}" font-size="11.5" font-weight="700" fill="${c.val}">${fmt(it.value, valueDigits)}</text>`);
  });
  return out.join('\n');
}

function comprehensiveSvg(lang, themeName) {
  const c = THEMES[themeName];
  const t = AT[lang];
  const out = [];
  const push = (s) => out.push(s);
  push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AW} ${AH}" width="${AW}" height="${AH}" font-family="${FONT}" role="img" aria-label="${esc(t.title)}">`);
  push(`<rect width="${AW}" height="${AH}" fill="${c.bg}"/>`);

  // header
  push(`<text x="40" y="42" font-size="25.5" font-weight="700" fill="${c.ink}">${esc(t.title)}</text>`);
  push(`<text x="40" y="67" font-size="12.3" fill="${c.dim}">${esc(t.sub1)}</text>`);
  push(`<text x="40" y="87" font-size="11.2" fill="${c.warn}">${esc(t.sub2)}</text>`);
  push(`<text x="40" y="107" font-size="11.4" fill="${c.dim}">${esc(t.sub3)}</text>`);

  // legend row: full model names
  {
    let x = 40; const y = 136;
    for (const m of data.models) {
      const label = m.name + (isPartial(m.name) ? '†' : '');
      push(`<circle cx="${(x + 5).toFixed(1)}" cy="${(y - 4).toFixed(1)}" r="5" fill="${m.color}"/>`);
      push(`<text x="${(x + 15).toFixed(1)}" y="${y}" font-size="12" font-weight="600" fill="${c.ink}">${esc(label)}</text>`);
      x += 15 + label.length * 6.55 + 15;
    }
    push(`<text x="${(x + 2).toFixed(1)}" y="${y}" font-size="11" fill="${c.faint}">${esc(t.partialNote)}</text>`);
  }

  // draw one use-case panel
  function drawPanel(x, y, w, topic) {
    const items = topic.items.map((k) => data.benchmarks.find((b) => b.key === k)).filter(Boolean);
    push(`<text x="${x}" y="${(y + 15).toFixed(1)}" font-size="14.5" font-weight="700" fill="${c.ink}">${esc(topic.name[lang])} · ${items.length}<tspan font-size="9.8" font-weight="400" fill="${c.faint}">${esc(t.panelSuffix)}</tspan></text>`);
    const top = y + 28, base = y + 180, pl = x + 40, pr = x + w - 8;
    const Y = (v) => base - (Math.min(v, 100) / 100) * (base - top);
    // grid + y labels
    for (const v of [0, 20, 40, 60, 80, 100]) {
      const gy = Y(v);
      push(`<line x1="${pl}" y1="${gy.toFixed(1)}" x2="${pr}" y2="${gy.toFixed(1)}" stroke="${v === 0 ? c.axis : c.grid}" stroke-width="1"/>`);
      push(`<text x="${pl - 7}" y="${(gy + 3.6).toFixed(1)}" text-anchor="end" font-size="10.2" fill="${c.faint}">${v}</text>`);
    }
    const gw = (pr - pl) / items.length;
    const barGap = 1.5;
    const barW = Math.max(6, (gw - 12 - barGap * (data.models.length - 1)) / data.models.length);
    const valFont = items.length >= 8 ? 7.5 : items.length >= 6 ? 8.0 : 8.5;
    items.forEach((b, gi) => {
      const gx = pl + gi * gw + 6;
      data.models.forEach((m, mi) => {
        const val = achOf(m, b);
        if (val == null) return;
        const bx = gx + mi * (barW + barGap);
        const by = Y(val);
        const bh = base - by;
        push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, bh).toFixed(1)}" rx="1.6" fill="${m.color}" opacity="${isPartial(m.name) ? '0.78' : '0.95'}"/>`);
        const ly = mi % 2 === 0 ? by - 3.2 : by - 11.2;
        push(`<text x="${(bx + barW / 2).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="${valFont}" font-weight="700" fill="${c.dim}">${Math.round(val)}</text>`);
      });
      const lx = pl + gi * gw + gw / 2;
      const ly = base + 14;
      push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="end" font-size="9.8" fill="${c.dim}" transform="rotate(-32 ${lx.toFixed(1)} ${ly.toFixed(1)})">${esc(XSHORT[b.key] || b.name)}</text>`);
    });
    }

  // 2 × 2 topic panels
  const LX = 44, LW = 716, RX = 790, RW = 738;
  const R1Y = 156, R2Y = 448;
  const [t0, t1, t2, t3] = TOPICS;
  if (t0) drawPanel(LX, R1Y, LW, t0);
  if (t1) drawPanel(RX, R1Y, RW, t1);
  if (t2) drawPanel(LX, R2Y, LW, t2);
  if (t3) drawPanel(RX, R2Y, RW, t3);

  // ---- Section A: use-case composite achievement (left)
  const compModels = data.models.map((m) => ({
    name: m.name,
    label: `${sn(m.name)} · ${covOf(m.name)}/${NBENCH}${isPartial(m.name) ? '†' : ''}`,
    value: compositeAch(m.name),
  })).sort((a, b) => b.value - a.value);
  let y = 756;
  push(`<text x="${LX}" y="${y}" font-size="14.8" font-weight="700" fill="${c.ink}">${esc(t.secComp)}</text>`);
  push(hbarRows(compModels, c, LX, y + 31, 28, 146, 500, 1));

  // ---- Section B: four use-case score matrix (right)
  push(`<text x="${RX}" y="${y}" font-size="14.8" font-weight="700" fill="${c.ink}">${esc(t.secMatrix)}</text>`);
  {
    const colW = [140, 96, 98, 102, 102, 98, 102];
    const cx = []; let acc = RX;
    for (const w of colW) { cx.push(acc); acc += w; }
    const hY = y + 30;
    t.matrixHead.forEach((h, i) => {
      push(`<text x="${(cx[i] + (i === 0 ? 0 : colW[i] / 2)).toFixed(1)}" y="${hY}" text-anchor="${i === 0 ? 'start' : 'middle'}" font-size="11" font-weight="700" fill="${c.dim}">${esc(h)}</text>`);
    });
    push(`<line x1="${RX}" y1="${(hY + 8).toFixed(1)}" x2="${RX + colW.reduce((a, b) => a + b, 0)}" y2="${(hY + 8).toFixed(1)}" stroke="${c.grid}" stroke-width="1"/>`);
    data.models.forEach((m, ri) => {
      const cy = hY + 30 + ri * 28;
      if (ri % 2 === 0) push(`<rect x="${RX - 4}" y="${(cy - 15).toFixed(1)}" width="${colW.reduce((a, b) => a + b, 0) + 8}" height="22" rx="4" fill="${c.rowAlt}"/>`);
      const model = comp.models[m.name];
      const vals = [
        ['comp', comp.models[m.name].comp],
        ...TOPICS.map((tp) => [tp.key, comp.topics[tp.key].models[m.name].score]),
      ];
      push(`<text x="${cx[0]}" y="${(cy + 4).toFixed(1)}" font-size="12" font-weight="700" fill="${m.color}">${esc(m.short)}</text>`);
      vals.forEach(([, v], vi) => {
        const px = cx[vi + 1] + colW[vi + 1] / 2;
        const txt = v == null ? '—' : fmt(v, 1);
        push(`<text x="${px.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-size="11.6" font-weight="${vi === 0 ? '700' : '600'}" fill="${v == null ? c.faint : c.ink}">${txt}</text>`);
      });
      const covTxt = `${model.cov}/${NBENCH}${model.full ? '' : '†'}`;
      push(`<text x="${(cx[6] + colW[6] / 2).toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-size="11.2" font-weight="600" fill="${model.full ? c.teal : c.warn}">${covTxt}</text>`);
    });
    push(`<line x1="${RX}" y1="${(hY + 176).toFixed(1)}" x2="${RX + colW.reduce((a, b) => a + b, 0)}" y2="${(hY + 176).toFixed(1)}" stroke="${c.grid}" stroke-width="1"/>`);
  }

  // ---- Section C: common 3 items, all models (single compact column so all 5 share one baseline)
  const allCommon = data.models.map((m) => ({ name: m.name, label: sn(m.name), value: commonAch(m.name) })).sort((a, b) => b.value - a.value);
  y = 988;
  push(`<text x="${LX}" y="${y}" font-size="14.8" font-weight="700" fill="${c.ink}">${esc(t.secC)}</text>`);
  push(hbarRows(allCommon, c, LX, y + 26, 19, 112, 1300, 1));

  // ---- source line + unified reference tiers footnote
  push(`<text x="${LX}" y="1124" font-size="11.2" fill="${c.faint}">${esc(t.sourceLine)}</text>`);
  {
    const items = data.models.map((m) => {
      const r = rep[m.name];
      return `${sn(m.name)} ${r.q} ${r.gb}GB (${fmt(r.fidelity, 2)}%)`;
    });
    const perLine = [items.slice(0, 3).join(' · '), items.slice(3).join(' · ')];
    push(`<text x="${LX}" y="1148" font-size="12.2" font-weight="600" fill="${c.dim}">${esc(t.repHead)}</text>`);
    push(`<text x="${LX}" y="1168" font-size="11.8" fill="${c.faint}">${esc(perLine[0])}</text>`);
    push(`<text x="${LX}" y="1186" font-size="11.8" fill="${c.faint}">${esc(perLine[1])}</text>`);
  }

  // footer
  push(`<line x1="40" y1="${AH - 32}" x2="${AW - 40}" y2="${AH - 32}" stroke="${c.footLine}" stroke-width="1"/>`);
  push(`<text x="40" y="${AH - 11}" font-size="11.8" fill="${c.faint}">${esc(t.footL)}</text>`);
  push(`<text x="${AW - 40}" y="${AH - 11}" text-anchor="end" font-size="11.8" fill="${c.faint}">${esc(t.footR)}</text>`);
  push('</svg>');
  return out.join('\n') + '\n';
}

/* =========================================================================================
 * B. 综合分散点 · 体积 × 综合估算分
 * ======================================================================================= */
const SW = 1320, SH = 720;
const S_PL = 70, S_PR = 1290, S_PT = 132, S_PB = 636;
const S_XMIN = 3.5, S_XMAX = 100, S_YMIN = 0, S_YMAX = 100;
const SX = (v) => S_PL + (Math.log(v) - Math.log(S_XMIN)) / (Math.log(S_XMAX) - Math.log(S_XMIN)) * (S_PR - S_PL);
const SY = (v) => S_PB - (v - S_YMIN) / (S_YMAX - S_YMIN) * (S_PB - S_PT);
const estComp = (tr) => comp.models[tr.model].compRaw * tr.fidelity / 100;

const ST = {
  zh: {
    title: '五模型 · 体积 × 综合估算分',
    sub: `估算综合分 = 综合分（${TOPICS.length} 类使用场景等权）× 保真度 ÷ 100 · ${data.counts.tiers} 个量化档 / ${data.counts.models} 模型 / ${NBENCH} 项基准 · 数据核验 ${CHECKED}`,
    note: `● 实心大点 = 推荐主档　◎ 绿圈 = 保真度 ≥ 98%　◌ 虚线圈 = 部分覆盖（Flash-Next ${covOf('Qwen3.8-Flash-Next')}/${NBENCH} · Muse ${covOf('Muse Glimmer 1.5-30B')}/${NBENCH} · Nano ${covOf('Mistral 5 Nano 95B')}/${NBENCH}）　文字 = 统一对照档 Unsloth ${REF_SHORT_ZH}：模型 · 体积GB → 估算综合分`,
    yax: '估算综合分 ↑',
    xax: '体积 GB（对数轴） →',
    footL: `${REPO} · 数据 data/matrix4d.json · 口径 综合分 × 保真度 ÷ 100`,
    footR: `数据 CC BY 4.0 · ${CHECKED}`,
    offs: {
      'Qwen4-35B-A3B': { dx: -12, dy: 40, anchor: 'end' },
      'Qwen3.8-Flash-Next': { dx: -12, dy: -14, anchor: 'end' },
      'Qwen3.8-27B': { dx: -12, dy: -10, anchor: 'end' },
      'Muse Glimmer 1.5-30B': { dx: -12, dy: -18, anchor: 'end' },
      'Mistral 5 Nano 95B': { dx: 12, dy: -34, anchor: 'start' },
    },
  },
  en: {
    title: 'Five models · size × estimated composite',
    sub: `Estimated composite = composite (${TOPICS.length} use cases equal-weight) × fidelity ÷ 100 · ${data.counts.tiers} quant tiers / ${data.counts.models} models / ${NBENCH} benchmarks · data checked ${CHECKED}`,
    note: `● Primary 　◎ Fidelity ≥ 98% 　◌ Partial (Flash 18/24 · Muse 14/24 · Nano 9/24) 　Labels = unified Unsloth 2-bit (UD-Q2_K_XL / Flash UD-IQ2_XS): model · GB → est. composite`,
    yax: 'Estimated composite ↑',
    xax: 'Size GB (log scale) →',
    footL: `${REPO} · data data/matrix4d.json · method composite × fidelity ÷ 100`,
    footR: `Data CC BY 4.0 · ${CHECKED}`,
    offs: {
      'Qwen4-35B-A3B': { dx: -12, dy: 40, anchor: 'end' },
      'Qwen3.8-Flash-Next': { dx: -12, dy: -14, anchor: 'end' },
      'Qwen3.8-27B': { dx: -12, dy: -10, anchor: 'end' },
      'Muse Glimmer 1.5-30B': { dx: -12, dy: -18, anchor: 'end' },
      'Mistral 5 Nano 95B': { dx: 12, dy: -34, anchor: 'start' },
    },
  },
};

function scatterSvg(lang, themeName) {
  const c = THEMES[themeName];
  const t = ST[lang];
  const out = [];
  const push = (s) => out.push(s);
  push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}" font-family="${FONT}" role="img" aria-label="${esc(t.title)}">`);
  push(`<rect width="${SW}" height="${SH}" fill="${c.bg}"/>`);

  // header
  push(`<text x="40" y="42" font-size="24" font-weight="700" fill="${c.ink}">${esc(t.title)}</text>`);
  push(`<text x="40" y="66" font-size="13" fill="${c.dim}">${esc(t.sub)}</text>`);
  push(`<text x="40" y="90" font-size="11.1" fill="${c.faint}">${esc(t.note)}</text>`);

  // legend chips (full model names) top-right
  {
    const items = data.models.map((m) => ({ label: m.name + (isPartial(m.name) ? '†' : ''), color: m.color }));
    const fs = 11.3, gap = 10;
    const widths = items.map((it) => 15 + it.label.length * 6.15 + 5);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let x = S_PR - total; const y = 36;
    items.forEach((it, i) => {
      push(`<circle cx="${(x + 5).toFixed(1)}" cy="${y - 4}" r="4.3" fill="${it.color}"/>`);
      push(`<text x="${(x + 14).toFixed(1)}" y="${y}" font-size="${fs}" font-weight="600" fill="${c.dim}">${esc(it.label)}</text>`);
      x += widths[i] + gap;
    });
  }

  // y grid
  for (const v of [0, 20, 40, 60, 80, 100]) {
    const y = SY(v);
    push(`<line x1="${S_PL}" y1="${y.toFixed(1)}" x2="${S_PR}" y2="${y.toFixed(1)}" stroke="${v === 0 ? c.axis : c.grid}" stroke-width="1"/>`);
    push(`<text x="${S_PL - 10}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-size="13" fill="${c.faint}">${v}</text>`);
  }
  // x grid (log)
  for (const v of [4, 6, 8, 12, 16, 24, 32, 48, 64, 80]) {
    const x = SX(v);
    push(`<line x1="${x.toFixed(1)}" y1="${S_PT}" x2="${x.toFixed(1)}" y2="${S_PB}" stroke="${c.grid}" stroke-width="1"/>`);
    push(`<text x="${x.toFixed(1)}" y="${S_PB + 21}" text-anchor="middle" font-size="13" fill="${c.faint}">${v}</text>`);
  }
  // axes
  push(`<line x1="${S_PL}" y1="${S_PB}" x2="${S_PR}" y2="${S_PB}" stroke="${c.axis}" stroke-width="1.2"/>`);
  push(`<line x1="${S_PL}" y1="${S_PT}" x2="${S_PL}" y2="${S_PB}" stroke="${c.axis}" stroke-width="1.2"/>`);
  push(`<text x="${S_PL + 2}" y="${S_PT - 12}" font-size="12.5" font-weight="600" fill="${c.dim}">${esc(t.yax)}</text>`);
  push(`<text x="${S_PR}" y="${S_PB + 46}" text-anchor="end" font-size="12.5" font-weight="600" fill="${c.dim}">${esc(t.xax)}</text>`);

  // points
  const pts = data.tiers.map((tr) => ({ tr, est: estComp(tr), cx: SX(tr.gb), cy: SY(estComp(tr)), color: colorOf(tr.model) }));
  const ordered = pts.slice().sort((a, b) => Number(a.tr.primary) - Number(b.tr.primary));
  for (const p of ordered) {
    const { tr, cx, cy, color } = p;
    const r = tr.primary ? 5.2 : 4.2;
    if (!comp.models[tr.model].full) push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 4.3).toFixed(1)}" fill="none" stroke="${color}" stroke-width="1.2" stroke-dasharray="2.4 2.2" opacity=".9"/>`);
    if (tr.fidelity >= 98) push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 3.2).toFixed(1)}" fill="none" stroke="${c.teal}" stroke-width="1.5" opacity=".85"/>`);
    push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${color}" stroke="${c.bg}" stroke-width="1.5" opacity="${tr.primary ? 1 : 0.82}"/>`);
    if (tr.primary) push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.8" fill="${c.bg}"/>`);
  }

  // labels: unified reference tier per model (Unsloth 2-bit dynamic: UD-Q2_K_XL / Flash-Next UD-IQ2_XS) — auto-placed to avoid all points & other labels
  const placedLabels = [];
  const wEst = (s) => s.length * 6.8 + 10;
  const hitsObstacle = (b) => {
    if (b.x < S_PL + 4 || b.x + b.w > S_PR - 4 || b.yTop < S_PT + 4 || b.yBot > S_PB - 4) return true;
    const overlapRect = (x1, y1, x2, y2) => b.x < x2 && b.x + b.w > x1 && b.yTop < y2 && b.yBot > y1;
    for (const p of pts) {
      const pr = (p.tr.primary ? 5.2 : 4.2) + 8;
      if (overlapRect(p.cx - pr, p.cy - pr, p.cx + pr, p.cy + pr)) return true;
    }
    for (const q of placedLabels) {
      if (overlapRect(q.x - 5, q.yTop - 4, q.x + q.w + 5, q.yBot + 4)) return true;
    }
    return false;
  };
  const labelSpecs = data.models.map((m) => {
    const tr = rep[m.name];
    const cx = SX(tr.gb), cy = SY(estComp(tr));
    const txt = `${m.name} · ${tr.gb}GB → ${fmt(estComp(tr))}`;
    const w = wEst(txt);
    const cands = [];
    for (const dy of [-18, -32, 26, 40, -48, 56, 72, -66, -82, 90]) {
      cands.push(['end', -14, dy]);
      cands.push(['start', 14, dy]);
    }
    let chosen = null;
    for (const [anchor, dx, dy] of cands) {
      const tx = cx + dx, baseY = cy + dy;
      const b = { x: anchor === 'end' ? tx - w : tx, yTop: baseY - 11, yBot: baseY + 2, w, baseY, tx, anchor };
      if (!hitsObstacle(b)) { chosen = b; break; }
    }
    if (!chosen) {
      const baseY = cy + 90, tx = cx - 14;
      chosen = { x: tx - w, yTop: baseY - 11, yBot: baseY + 2, w, baseY, tx, anchor: 'end' };
    }
    placedLabels.push(chosen);
    return { ...chosen, cx, cy, txt, color: colorOf(m.name) };
  });
  for (const lb of labelSpecs) {
    const d = Math.hypot(lb.tx - lb.cx, (lb.baseY - 4) - lb.cy);
    if (d > 27) {
      const ux = (lb.tx - lb.cx) / d, uy = ((lb.baseY - 4) - lb.cy) / d;
      const p0 = (lb.cx + ux * 8), q0 = (lb.cy + uy * 8);
      const p1 = lb.tx - ux * 3, q1 = (lb.baseY - 4) - uy * 3;
      push(`<line x1="${p0.toFixed(1)}" y1="${q0.toFixed(1)}" x2="${p1.toFixed(1)}" y2="${q1.toFixed(1)}" stroke="${c.faint}" stroke-width="1" opacity=".65"/>`);
    }
    push(`<text x="${lb.tx.toFixed(1)}" y="${lb.baseY.toFixed(1)}" text-anchor="${lb.anchor}" font-size="12.5" font-weight="600" fill="${c.ink}" paint-order="stroke" stroke="${c.bg}" stroke-width="4" stroke-linejoin="round">${esc(lb.txt)}</text>`);
  }

  // footer
  push(`<line x1="40" y1="${SH - 30}" x2="${SW - 40}" y2="${SH - 30}" stroke="${c.footLine}" stroke-width="1"/>`);
  push(`<text x="40" y="${SH - 11}" font-size="12.2" fill="${c.faint}">${esc(t.footL)}</text>`);
  push(`<text x="${SW - 40}" y="${SH - 11}" text-anchor="end" font-size="12.2" fill="${c.faint}">${esc(t.footR)}</text>`);
  push('</svg>');
  return out.join('\n') + '\n';
}

/* =========================================================================================
 * 输出
 * ======================================================================================= */
const outputs = [
  // A. 综合总览（分组柱状图 + 场景矩阵）
  ['assets/overview.svg', 'zh', 'light', comprehensiveSvg, AW, AH],
  ['assets/overview-dark.svg', 'zh', 'dark', comprehensiveSvg, AW, AH],
  ['assets/overview-en.svg', 'en', 'light', comprehensiveSvg, AW, AH],
  ['assets/overview-en-dark.svg', 'en', 'dark', comprehensiveSvg, AW, AH],
  // B. 综合分散点（体积 × 综合估算分）
  ['assets/overview-scatter.svg', 'zh', 'light', scatterSvg, SW, SH],
  ['assets/overview-scatter-dark.svg', 'zh', 'dark', scatterSvg, SW, SH],
  ['assets/overview-scatter-en.svg', 'en', 'light', scatterSvg, SW, SH],
  ['assets/overview-scatter-en-dark.svg', 'en', 'dark', scatterSvg, SW, SH],
];

for (const [rel, lang, theme, fn] of outputs) {
  const abs = path.join(ROOT, rel);
  fs.writeFileSync(abs, fn(lang, theme));
  console.log('svg', rel, (fs.statSync(abs).size / 1024).toFixed(1) + ' KB');
}

if (SVG_ONLY) process.exit(0);

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME) {
  console.warn('No Chrome/Edge found — SVG written, PNG skipped. Set CHROME_PATH to enable PNG.');
  process.exit(0);
}

for (const [rel, , , , w, h] of outputs) {
  const svgAbs = path.join(ROOT, rel);
  const pngAbs = svgAbs.replace(/\.svg$/, '.png');
  const url = 'file:///' + svgAbs.replace(/\\/g, '/');
  const r = spawnSync(CHROME, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--force-device-scale-factor=1', `--window-size=${w},${h}`,
    `--screenshot=${pngAbs}`, url,
  ], { stdio: 'ignore', timeout: 60000 });
  if (r.status !== 0 || !fs.existsSync(pngAbs)) {
    console.warn('rasterize failed for', rel, 'status', r.status);
  } else {
    console.log('png', path.relative(ROOT, pngAbs), (fs.statSync(pngAbs).size / 1024).toFixed(1) + ' KB');
  }
}