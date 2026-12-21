#!/usr/bin/env node
/**
 * gen_overview.mjs — 由 data/matrix4d.json 生成 README 用的静态总览图
 *   assets/overview.{svg,png}       中文 · 亮色
 *   assets/overview-dark.{svg,png}  中文 · 暗色
 *   assets/overview-en.{svg,png}    英文 · 亮色
 *   assets/overview-en-dark.{svg,png} 英文 · 暗色
 *
 * 图义：54 个量化档在默认基准（Terminal Bench 4.1）上的「体积 × 估算分」散点，
 * 估算分 = 官方原模型分 × 量化保真度 ÷ 100。
 *
 * 用法：node tools/gen_overview.mjs            # SVG + PNG（PNG 需要本机 Chrome/Edge）
 *       node tools/gen_overview.mjs --svg-only # 只出 SVG
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/matrix4d.json'), 'utf8'));
const SVG_ONLY = process.argv.includes('--svg-only');

const W = 1320, H = 720;
const PL = 70, PR = 1290, PT = 140, PB = 636;
const XMIN = 3.5, XMAX = 100, YMIN = 0, YMAX = 27;
const METRIC = 'tb'; // 默认基准：Terminal Bench 4.1

const X = (v) => PL + (Math.log(v) - Math.log(XMIN)) / (Math.log(XMAX) - Math.log(XMIN)) * (PR - PL);
const Y = (v) => PB - (v - YMIN) / (YMAX - YMIN) * (PB - PT);

const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif`;
const THEMES = {
  light: {
    bg: '#ffffff', ink: '#1f2328', dim: '#57606a', faint: '#7d8590',
    grid: '#e6e8eb', axis: '#c4cad2', bandFill: 'rgba(10,143,108,.06)',
    teal: '#0a8f6c', footLine: '#e6e8eb',
  },
  dark: {
    bg: '#0d1117', ink: '#e6edf3', dim: '#9aa4af', faint: '#768390',
    grid: '#1f2630', axis: '#39414c', bandFill: 'rgba(47,191,143,.085)',
    teal: '#2fbf8f', footLine: '#1f2630',
  },
};

const T = {
  zh: {
    title: '量化选型矩阵 4D · 体积 × 估算分',
    sub: `官方原模型分 × 量化保真度 = 估算分 · ${data.counts.tiers} 个量化档 / ${data.counts.models} 模型 / ${data.counts.benchmarks} 项基准 · 默认基准 Terminal Bench 4.1`,
    note: '● 实心大点 = 推荐主档　◎ 绿圈 = 24GB 内且保真度 ≥ 98%　┆ 竖虚线 = 24GB 单卡预算　·　数据核验 2026-12-06',
    yax: '估算分 ↑',
    xax: '体积 GB（对数轴） →',
    line: '24GB 单卡预算',
    footL: 'github.com/speai/quant · 数据 data/matrix4d.json · 口径 官方分 × 保真度 ÷ 100',
    footR: '数据 CC BY 4.0 · 2026-12-06',
    labels: [
      { id: 'T11', dx: -14, dy: -24, anchor: 'start', text: 'Qwen4 · UD-IQ4_XS · 20.5GB → 21.2' },
      { id: 'T01', dx: -8, dy: 24, anchor: 'start', text: 'Qwen4 · UD-IQ1_S · 9.8GB → 19.9' },
      { id: 'T47', dx: -16, dy: -16, anchor: 'end', text: 'Flash-Next · GSQ IQ3_S · 83.6GB → 24.2' },
      { id: 'T37', dx: 14, dy: -22, anchor: 'start', text: '27B · KLX IQ4_XS · 14.25GB → 5.6' },
      { id: 'T53', dx: 0, dy: 34, anchor: 'middle', text: 'Inkling · LAMQ 12.8GB → 5.7' },
      { id: 'T48', dx: -8, dy: 44, anchor: 'start', text: 'Inkling · LAMQ 3.9GB → 4.4' },
    ],
  },
  en: {
    title: 'Quant Selection Matrix 4D · size × estimated score',
    sub: `Official score × quantisation fidelity = estimated score · ${data.counts.tiers} tiers / ${data.counts.models} models / ${data.counts.benchmarks} benchmarks · default: Terminal Bench 4.1`,
    note: '● Large solid dot = recommended primary tier　◎ Green ring = within 24GB and fidelity ≥ 98%　┆ Dashed line = 24GB single-GPU budget　·　data checked 2026-12-06',
    yax: 'Estimated score ↑',
    xax: 'Size GB (log scale) →',
    line: '24GB single-GPU budget',
    footL: 'github.com/speai/quant · data data/matrix4d.json · method official × fidelity ÷ 100',
    footR: 'Data CC BY 4.0 · 2026-12-06',
    labels: [
      { id: 'T11', dx: -14, dy: -24, anchor: 'start', text: 'Qwen4 · UD-IQ4_XS · 20.5GB → 21.2' },
      { id: 'T01', dx: -8, dy: 24, anchor: 'start', text: 'Qwen4 · UD-IQ1_S · 9.8GB → 19.9' },
      { id: 'T47', dx: -16, dy: -16, anchor: 'end', text: 'Flash-Next · GSQ IQ3_S · 83.6GB → 24.2' },
      { id: 'T37', dx: 14, dy: -22, anchor: 'start', text: '27B · KLX IQ4_XS · 14.25GB → 5.6' },
      { id: 'T53', dx: 0, dy: 34, anchor: 'middle', text: 'Inkling · LAMQ 12.8GB → 5.7' },
      { id: 'T48', dx: -8, dy: 44, anchor: 'start', text: 'Inkling · LAMQ 3.9GB → 4.4' },
    ],
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const official = (m, k) => {
  const x = data.models.find((v) => v.name === m);
  return x ? x.scores[k] : null;
};
const shortName = (m) => m === 'Qwen4-35B-A3B' ? 'Qwen4' : m === 'Qwen3.8-Flash-Next' ? 'Flash-Next' : m === 'Qwen3.8-27B' ? '27B' : m === 'Inkling2 Mini' ? 'Inkling' : m;
const modelColor = (m) => (data.models.find((v) => v.name === m) || {}).color || '#888';

function svgFor(lang, themeName) {
  const c = THEMES[themeName];
  const t = T[lang];
  const isDark = themeName === 'dark';
  const out = [];
  const push = (s) => out.push(s);

  push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-label="${esc(t.title)}">`);
  push(`<rect width="${W}" height="${H}" fill="${c.bg}"/>`);

  // ---- header
  push(`<text x="40" y="46" font-size="25" font-weight="700" fill="${c.ink}">${esc(t.title)}</text>`);
  push(`<text x="40" y="72" font-size="13.5" fill="${c.dim}">${esc(t.sub)}</text>`);
  push(`<text x="40" y="97" font-size="12.5" fill="${c.faint}">${esc(t.note)}</text>`);

  // ---- model legend (top-right, right aligned)
  {
    const fs = 13;
    const items = data.models.map((m) => ({ name: m.name, color: m.color, w: m.name.length * 7.3 + 22 }));
    const gap = 20;
    const total = items.reduce((a, b) => a + b.w, 0) + gap * (items.length - 1);
    let x = PR - total;
    const y = 44;
    for (const it of items) {
      push(`<circle cx="${(x + 5).toFixed(1)}" cy="${y - 4}" r="5" fill="${it.color}"/>`);
      push(`<text x="${(x + 16).toFixed(1)}" y="${y}" font-size="${fs}" fill="${c.dim}">${esc(it.name)}</text>`);
      x += it.w + gap;
    }
  }

  // ---- plot background band (<=24GB)
  const x24 = X(24);
  push(`<rect x="${PL}" y="${PT}" width="${(x24 - PL).toFixed(1)}" height="${PB - PT}" fill="${c.bandFill}"/>`);

  // ---- grid: y
  const yticks = [0, 5, 10, 15, 20, 25];
  for (const v of yticks) {
    const y = Y(v);
    push(`<line x1="${PL}" y1="${y.toFixed(1)}" x2="${PR}" y2="${y.toFixed(1)}" stroke="${c.grid}" stroke-width="1"/>`);
    push(`<text x="${PL - 10}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-size="13" fill="${c.faint}">${v}</text>`);
  }
  // ---- grid: x (log)
  const xticks = [4, 8, 12, 16, 24, 32, 48, 64, 96];
  for (const v of xticks) {
    if (v === 24) continue; // 24 有线 + 带色
    const x = X(v);
    push(`<line x1="${x.toFixed(1)}" y1="${PT}" x2="${x.toFixed(1)}" y2="${PB}" stroke="${c.grid}" stroke-width="1"/>`);
    push(`<text x="${x.toFixed(1)}" y="${PB + 21}" text-anchor="middle" font-size="13" fill="${c.faint}">${v}</text>`);
  }
  // 24GB budget line
  push(`<line x1="${x24.toFixed(1)}" y1="${PT}" x2="${x24.toFixed(1)}" y2="${PB}" stroke="${c.teal}" stroke-width="2" stroke-dasharray="7 6"/>`);
  push(`<text x="${(x24 + 7).toFixed(1)}" y="${PT + 17}" font-size="13" font-weight="600" fill="${c.teal}">${esc(t.line)}</text>`);
  // axes
  push(`<line x1="${PL}" y1="${PB}" x2="${PR}" y2="${PB}" stroke="${c.axis}" stroke-width="1.2"/>`);
  push(`<line x1="${PL}" y1="${PT}" x2="${PL}" y2="${PB}" stroke="${c.axis}" stroke-width="1.2"/>`);
  push(`<text x="${PL + 2}" y="${PT - 12}" font-size="12.5" font-weight="600" fill="${c.dim}">${esc(t.yax)}</text>`);
  push(`<text x="${PR}" y="${PB + 46}" text-anchor="end" font-size="12.5" font-weight="600" fill="${c.dim}">${esc(t.xax)}</text>`);

  // ---- points
  const pts = data.tiers.map((tr) => {
    const est = official(tr.model, METRIC) * tr.fidelity / 100;
    return { tr, est, cx: X(tr.gb), cy: Y(est), color: modelColor(tr.model) };
  });
  // non-primary first, then primary on top
  const ordered = pts.slice().sort((a, b) => Number(a.tr.primary) - Number(b.tr.primary));
  for (const p of ordered) {
    const { tr, cx, cy, color } = p;
    const r = tr.primary ? 5.4 : 4.4;
    if (tr.fits24 && tr.fidelity >= 98) {
      push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 3.2).toFixed(1)}" fill="none" stroke="${c.teal}" stroke-width="1.5" opacity=".85"/>`);
    }
    push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${color}" stroke="${c.bg}" stroke-width="1.5" opacity="${tr.primary ? 1 : 0.82}"/>`);
    if (tr.primary) push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.8" fill="${c.bg}"/>`);
  }

  // ---- labels
  for (const lb of t.labels) {
    const p = pts.find((x) => x.tr.id === lb.id);
    if (!p) continue;
    const tx = p.cx + lb.dx, ty = p.cy + lb.dy;
    push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${lb.anchor}" font-size="13" font-weight="600" fill="${c.ink}" paint-order="stroke" stroke="${c.bg}" stroke-width="4" stroke-linejoin="round">${esc(lb.text)}</text>`);
  }

  // ---- footer
  push(`<line x1="40" y1="${H - 30}" x2="${W - 40}" y2="${H - 30}" stroke="${c.footLine}" stroke-width="1"/>`);
  push(`<text x="40" y="${H - 11}" font-size="12.5" fill="${c.faint}">${esc(t.footL)}</text>`);
  push(`<text x="${W - 40}" y="${H - 11}" text-anchor="end" font-size="12.5" fill="${c.faint}">${esc(t.footR)}</text>`);

  push('</svg>');
  return out.join('\n') + '\n';
}

const outputs = [
  ['assets/overview.svg', 'zh', 'light'],
  ['assets/overview-dark.svg', 'zh', 'dark'],
  ['assets/overview-en.svg', 'en', 'light'],
  ['assets/overview-en-dark.svg', 'en', 'dark'],
];

for (const [rel, lang, theme] of outputs) {
  const abs = path.join(ROOT, rel);
  fs.writeFileSync(abs, svgFor(lang, theme));
  console.log('svg', rel, (fs.statSync(abs).size / 1024).toFixed(1) + ' KB');
}

if (SVG_ONLY) process.exit(0);

// ---- rasterize with headless Chrome/Edge -> PNG at exact 1320×720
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

for (const [rel] of outputs) {
  const svgAbs = path.join(ROOT, rel);
  const pngAbs = svgAbs.replace(/\.svg$/, '.png');
  const url = 'file:///' + svgAbs.replace(/\\/g, '/');
  const r = spawnSync(CHROME, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--force-device-scale-factor=1', `--window-size=${W},${H}`,
    `--screenshot=${pngAbs}`, url,
  ], { stdio: 'ignore', timeout: 60000 });
  if (r.status !== 0 || !fs.existsSync(pngAbs)) {
    console.warn('rasterize failed for', rel, 'status', r.status);
  } else {
    console.log('png', path.relative(ROOT, pngAbs), (fs.statSync(pngAbs).size / 1024).toFixed(1) + ' KB');
  }
}