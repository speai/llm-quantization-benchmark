#!/usr/bin/env node
/**
 * gen_overview.mjs — 由 data/matrix4d.json 生成 README 用的静态总览图（中英 × 明暗）
 *
 *   A. 综合总览（分组柱状图） assets/overview*.{svg,png}         1560 × 1240
 *      每项基准以「全部收录模型的最高官方分 = 100」归一化；
 *      柱高 = 统一对照档 Unsloth UD-Q2_K_XL 的估算达成率 = 官方分 × 保真度 ÷ 100 ÷ 最高官方分 × 100；
 *      ${data.models.length} 个模型用同一个量化名（Unsloth UD-Q2_K_XL，唯一共同同名 Unsloth GGUF 档）对比；缺项留空不补。
 *      底部三段：全 15 项综合平均达成率（3 个 15/15 模型）/ 扩展模型部分覆盖（Muse 8/15、Nano 6/15）/ 共同 3 项（5 模型同口径）。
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
const REPO = 'github.com/speai/llm-quantization-benchmark';
const NBENCH = data.benchmarks.length;
const NFULL = data.models.filter((m) => comp.models[m.name].full).length;
const REFQ = data.composite.unifiedRef.q;

const rep = {};
for (const m of data.models) rep[m.name] = unifiedRefTier(data, m.name);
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
    teal: '#0a8f6c', warn: '#d9480f', footLine: '#e6e8eb', track: '#f1f3f5', val: '#1f2328',
  },
  dark: {
    bg: '#0d1117', ink: '#e6edf3', dim: '#9aa4af', faint: '#768390', grid: '#1f2630', axis: '#39414c',
    teal: '#2fbf8f', warn: '#ffa94d', footLine: '#1f2630', track: '#161b22', val: '#e6edf3',
  },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* =========================================================================================
 * A. 综合总览 · 分组柱状图（统一档 Unsloth UD-Q2_K_XL）
 * ======================================================================================= */
const AW = 1560, AH = 1240;
const A_PL = 64, A_PR = 1536, A_PT = 172, A_PB = 552, A_YMAX = 106;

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
    title: `五模型 · ${NBENCH} 项基准综合选型总览`,
    sub1: `统一对照档 = Unsloth ${REFQ}（${data.models.length} 模型唯一共同同名 Unsloth GGUF 档）· 每项基准的官方最高分 = 100（按全部 ${data.models.length} 个收录模型归一化）· 柱高 = 官方分 × 保真度 ÷ 100 · ${data.counts.tiers} 档 / ${data.counts.models} 模型 / ${NBENCH} 项基准 · 核验 ${CHECKED}`,
    sub2: `⚠ 估算只判方向：Qwen4 为 4-Bench 准确率保持率；27B 为任务+PPL 几何平均；Flash-Next GSQ 为任务保持率、UD 档为 Top-1；Muse / Nano 为 Top-1 一致率；跨模型不引用绝对分。缺项留空不补。`,
    yax: '相对官方最高分 %',
    secA: `综合平均达成率（全 ${NBENCH} 项 · 仅 ${NFULL} 个 ${NBENCH}/${NBENCH} 覆盖模型，可相互比较）`,
    secB: '扩展模型 · 部分覆盖（只按已公布项平均，不与上栏直接比较）',
    secC: `共同 3 项（Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA）平均达成率 · ${data.models.length} 模型同口径可比`,
    partialNote: '† 部分覆盖',
    repHead: `统一对照档（Unsloth ${REFQ}）：`,
    footL: `${REPO} · 数据 data/matrix4d.json · 每项最高官方分=100 归一化 → 等权平均 × ${REFQ} 保真度 · 来源台账见站内 /benchmark/#ledger`,
    footR: `数据 CC BY 4.0 · ${CHECKED}`,
  },
  en: {
    title: `Five models · ${NBENCH}-benchmark composite selection overview`,
    sub1: `Unified tier = Unsloth ${REFQ} (only same-name Unsloth GGUF tier shared by all ${data.models.length} models) · each benchmark max official = 100 across ${data.models.length} models · bar = official × fidelity ÷ 100 · ${data.counts.tiers} tiers / ${data.counts.models} models / ${NBENCH} benchmarks · checked ${CHECKED}`,
    sub2: '⚠ Directional estimate only: Qwen4 uses 4-Bench accuracy retention; 27B uses task+PPL geometric mean; Flash-Next GSQ uses task retention and its UD tier uses Top-1; Muse / Nano use Top-1 agreement. No absolute cross-model claims. Missing items stay blank, never zero-filled.',
    yax: '% of top official score',
    secA: `Composite mean achievement (all ${NBENCH} benchmarks · only the ${NFULL} models with ${NBENCH}/${NBENCH} coverage; mutually comparable)`,
    secB: 'Extended models · partial coverage (mean over reported items only; not directly comparable with the section above)',
    secC: `Common-3 mean achievement (Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA) · comparable across all ${data.models.length} models`,
    partialNote: '† partial coverage',
    repHead: `Unified reference tier (Unsloth ${REFQ}):`,
    footL: `${REPO} · data data/matrix4d.json · max official = 100 → equal-weight mean × ${REFQ} fidelity · source ledger at /benchmark/#ledger`,
    footR: `Data CC BY 4.0 · ${CHECKED}`,
  },
};

function hbarRows(items, x0, yFirst, rowH, labelW, trackW, valueDigits) {
  // items: [{name, value, label}] sorted desc; returns svg string
  const out = [];
  items.forEach((it, i) => {
    const cy = yFirst + i * rowH; // center
    const c = colorOf(it.name);
    const lx = x0, bx = x0 + labelW, by = cy - 8;
    const w = Math.max(2, trackW * Math.min(it.value, 100) / 100);
    out.push(`<text x="${lx}" y="${(cy + 4.5).toFixed(1)}" font-size="13" font-weight="600" fill="${c}">${esc(it.label)}</text>`);
    out.push(`<rect x="${bx}" y="${by.toFixed(1)}" width="${trackW}" height="16" rx="4" fill="${THEMES._cur.track}"/>`);
    out.push(`<rect x="${bx}" y="${by.toFixed(1)}" width="${w.toFixed(1)}" height="16" rx="4" fill="${c}" opacity="${isPartial(it.name) ? '0.82' : '0.95'}"/>`);
    out.push(`<text x="${(bx + w + 8).toFixed(1)}" y="${(cy + 4.5).toFixed(1)}" font-size="13" font-weight="700" fill="${THEMES._cur.val}">${fmt(it.value, valueDigits)}</text>`);
  });
  return out.join('\n');
}

function comprehensiveSvg(lang, themeName) {
  const c = THEMES[themeName]; THEMES._cur = c;
  const t = AT[lang];
  const out = [];
  const push = (s) => out.push(s);
  push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AW} ${AH}" width="${AW}" height="${AH}" font-family="${FONT}" role="img" aria-label="${esc(t.title)}">`);
  push(`<rect width="${AW}" height="${AH}" fill="${c.bg}"/>`);

  // header
  push(`<text x="40" y="46" font-size="27" font-weight="700" fill="${c.ink}">${esc(t.title)}</text>`);
  push(`<text x="40" y="74" font-size="13.2" fill="${c.dim}">${esc(t.sub1)}</text>`);
  push(`<text x="40" y="96" font-size="12.2" fill="${c.warn}">${esc(t.sub2)}</text>`);

  // legend row
  {
    let x = 40; const y = 132;
    for (const m of data.models) {
      const label = sn(m.name) + (isPartial(m.name) ? '†' : '');
      push(`<circle cx="${(x + 6).toFixed(1)}" cy="${(y - 4.5).toFixed(1)}" r="5.5" fill="${m.color}"/>`);
      push(`<text x="${(x + 17).toFixed(1)}" y="${y}" font-size="13.5" font-weight="600" fill="${c.ink}">${esc(label)}</text>`);
      x += 17 + label.length * 7.6 + 22;
    }
    push(`<text x="${(x + 4).toFixed(1)}" y="${y}" font-size="12" fill="${c.faint}">${esc(t.partialNote)}</text>`);
  }

  // plot frame + y grid
  const Y = (v) => A_PB - (v / A_YMAX) * (A_PB - A_PT);
  for (const v of [0, 20, 40, 60, 80, 100]) {
    const y = Y(v);
    push(`<line x1="${A_PL}" y1="${y.toFixed(1)}" x2="${A_PR}" y2="${y.toFixed(1)}" stroke="${v === 0 ? c.axis : c.grid}" stroke-width="1"/>`);
    push(`<text x="${A_PL - 10}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-size="12.5" fill="${c.faint}">${v}</text>`);
  }
  push(`<text x="20" y="${(A_PT + A_PB) / 2}" text-anchor="middle" font-size="12.5" font-weight="600" fill="${c.dim}" transform="rotate(-90 20 ${(A_PT + A_PB) / 2})">${esc(t.yax)}</text>`);

  // bars
  const gw = (A_PR - A_PL) / NBENCH;
  const barGap = 2.2;
  const barW = (gw - 20 - barGap * (data.models.length - 1)) / data.models.length;
  data.benchmarks.forEach((b, gi) => {
    const gx = A_PL + gi * gw + 10;
    data.models.forEach((m, mi) => {
      const val = achOf(m, b);
      if (val == null) return;
      const x = gx + mi * (barW + barGap);
      const y = Y(Math.min(val, A_YMAX));
      const h = A_PB - y;
      push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="1.8" fill="${m.color}" opacity="${isPartial(m.name) ? '0.86' : '0.95'}"/>`);
      const ly = mi % 2 === 0 ? y - 4 : y - 15;
      push(`<text x="${(x + barW / 2).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="9.6" font-weight="700" fill="${c.dim}">${Math.round(val)}</text>`);
    });
    // x label rotated (shorten only the longest label so 15 groups do not collide)
    const lx = A_PL + gi * gw + gw / 2;
    const ly = A_PB + 20;
    const short = b.key === 'tbs' ? 'Terminal-Bench-Sci 0.1' : b.name;
    push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="end" font-size="11.6" fill="${c.dim}" transform="rotate(-42 ${lx.toFixed(1)} ${ly.toFixed(1)})">${esc(short)}</text>`);
  });

  // ---- Section A: full 15/15 models
  const fullModels = data.models.filter((m) => comp.models[m.name].full).map((m) => ({ name: m.name, label: sn(m.name), value: compositeAch(m.name) })).sort((a, b) => b.value - a.value);
  let y = 672;
  push(`<text x="${A_PL}" y="${y}" font-size="15.5" font-weight="700" fill="${c.ink}">${esc(t.secA)}</text>`);
  push(hbarRows(fullModels, A_PL, y + 34, 30, 130, 1170, 1));

  // ---- Section B: partial coverage models
  const partialModels = data.models.filter((m) => !comp.models[m.name].full).map((m) => ({
    name: m.name, label: `${sn(m.name)} · ${covOf(m.name)}/${NBENCH}`, value: compositeAch(m.name),
  })).sort((a, b) => b.value - a.value);
  y = 842;
  push(`<text x="${A_PL}" y="${y}" font-size="15.5" font-weight="700" fill="${c.ink}">${esc(t.secB)}</text>`);
  push(hbarRows(partialModels, A_PL, y + 32, 28, 150, 1150, 1));

  // ---- Section C: common 3 items, all models (two columns)
  const allCommon = data.models.map((m) => ({ name: m.name, label: sn(m.name), value: commonAch(m.name) })).sort((a, b) => b.value - a.value);
  y = 974;
  push(`<text x="${A_PL}" y="${y}" font-size="15.5" font-weight="700" fill="${c.ink}">${esc(t.secC)}</text>`);
  const colL = allCommon.slice(0, 3), colR = allCommon.slice(3);
  push(hbarRows(colL, A_PL, y + 30, 24, 112, 520, 1));
  push(hbarRows(colR, 800, y + 30, 24, 112, 520, 1));

  // ---- unified reference tiers footnote (two lines)
  {
    const items = data.models.map((m) => {
      const r = rep[m.name];
      return `${sn(m.name)} ${r.q} ${r.gb}GB (${fmt(r.fidelity, 2)}%)`;
    });
    const perLine = [items.slice(0, 3).join(' · '), items.slice(3).join(' · ')];
    push(`<text x="${A_PL}" y="1114" font-size="12.5" font-weight="600" fill="${c.dim}">${esc(t.repHead)}</text>`);
    push(`<text x="${A_PL}" y="1134" font-size="12" fill="${c.faint}">${esc(perLine[0])}</text>`);
    push(`<text x="${A_PL}" y="1152" font-size="12" fill="${c.faint}">${esc(perLine[1])}</text>`);
  }

  // footer
  push(`<line x1="40" y1="${AH - 32}" x2="${AW - 40}" y2="${AH - 32}" stroke="${c.footLine}" stroke-width="1"/>`);
  push(`<text x="40" y="${AH - 11}" font-size="12" fill="${c.faint}">${esc(t.footL)}</text>`);
  push(`<text x="${AW - 40}" y="${AH - 11}" text-anchor="end" font-size="12" fill="${c.faint}">${esc(t.footR)}</text>`);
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
    sub: `估算综合分 = 综合分（${NBENCH} 项归一化等权均值）× 保真度 ÷ 100 · ${data.counts.tiers} 个量化档 / ${data.counts.models} 模型 / ${NBENCH} 项基准 · 数据核验 ${CHECKED}`,
    note: `● 实心大点 = 推荐主档　◎ 绿圈 = 保真度 ≥ 98%　◌ 虚线圈 = 部分覆盖（Muse ${covOf('Muse Glimmer 1.5-30B')}/${NBENCH} · Nano ${covOf('Mistral 5 Nano 95B')}/${NBENCH}）　标注 = 统一对照档 UD-Q2_K_XL`,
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
    sub: `Estimated composite = composite (${NBENCH}-benchmark normalised equal-weight mean) × fidelity ÷ 100 · ${data.counts.tiers} quant tiers / ${data.counts.models} models / ${NBENCH} benchmarks · data checked ${CHECKED}`,
    note: `● Large solid dot = recommended primary tier　◎ Green ring = fidelity ≥ 98%　◌ Dashed ring = partial coverage (Muse ${covOf('Muse Glimmer 1.5-30B')}/${NBENCH} · Nano ${covOf('Mistral 5 Nano 95B')}/${NBENCH})　Label = unified tier UD-Q2_K_XL`,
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
  push(`<text x="40" y="90" font-size="11.8" fill="${c.faint}">${esc(t.note)}</text>`);

  // legend chips (short names) top-right
  {
    const items = data.models.map((m) => ({ label: sn(m.name) + (isPartial(m.name) ? '†' : ''), color: m.color }));
    const fs = 12.5, gap = 14;
    const widths = items.map((it) => 15 + it.label.length * 7.0 + 6);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let x = S_PR - total; const y = 36;
    items.forEach((it, i) => {
      push(`<circle cx="${(x + 5).toFixed(1)}" cy="${y - 4}" r="4.5" fill="${it.color}"/>`);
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

  // labels: unified reference tier per model (Unsloth UD-Q2_K_XL)
  const label = (tr, dx, dy, anchor) => {
    const cx = SX(tr.gb), cy = SY(estComp(tr));
    const txt = `${sn(tr.model)} · ${tr.q} · ${tr.gb}GB → ${fmt(estComp(tr))}`;
    push(`<text x="${(cx + dx).toFixed(1)}" y="${(cy + dy).toFixed(1)}" text-anchor="${anchor}" font-size="12.5" font-weight="600" fill="${c.ink}" paint-order="stroke" stroke="${c.bg}" stroke-width="4" stroke-linejoin="round">${esc(txt)}</text>`);
  };
  for (const m of data.models) {
    const o = t.offs[m.name];
    label(rep[m.name], o.dx, o.dy, o.anchor);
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
  // A. 综合总览（分组柱状图）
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