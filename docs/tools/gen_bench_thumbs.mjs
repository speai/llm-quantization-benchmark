#!/usr/bin/env node
/**
 * gen_bench_thumbs.mjs — 全部基准的静态小图（中英 × 明暗）
 *
 * 每张图统一用 Unsloth 2-bit 动态档（Qwen4 / 27B / Muse / Nano 为 UD-Q2_K_XL，Flash-Next 为 UD-IQ2_XS）的估算分：
 *   柱长 = 估算分 ÷ 该基准最高官方分（=100）· 右侧标注 估算分 · 达成率%
 * 缺项留空不补零；输出 assets/bench/<lang>-<theme>/<slug>.{svg,png}。
 *
 * 用法：node tools/gen_bench_thumbs.mjs
 *       node tools/gen_bench_thumbs.mjs --svg-only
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
const REFQ = data.composite.unifiedRef.q;
const SLUG = {
  tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents',
  work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography',
  video: 'videoindex', brief: 'aa-briefcase', gdp: 'gdp-pdf', tbs: 'terminal-bench-science', hle: 'hle-diamond',
  critpt: 'critpt-v2', mmmu: 'mmmu-pro', omni_acc: 'aa-omniscience-accuracy', omni_nh: 'aa-omniscience-non-hallucination',
  mlcr: 'mlcr-aa', osworld: 'osworld-v2-1', ale: 'agents-last-exam-v1-1', videomme: 'videomme-v2', omnigaia: 'omnilingual-gaia',
};
const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif`;
const W = 880, H = 470;
const THEMES = {
  light: { bg: '#ffffff', ink: '#1f2328', dim: '#57606a', faint: '#7d8590', grid: '#e6e8eb', axis: '#c4cad2', footLine: '#e6e8eb', track: '#f1f3f5', val: '#1f2328' },
  dark: { bg: '#0d1117', ink: '#e6edf3', dim: '#9aa4af', faint: '#768390', grid: '#1f2630', axis: '#39414c', footLine: '#1f2630', track: '#161b22', val: '#e6edf3' },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (v, d = 1) => Number(v).toFixed(d);
const rep = {};
for (const m of data.models) rep[m.name] = unifiedRefTier(data, m.name);
const REF_FLASH_Q = rep['Qwen3.8-Flash-Next'].q;
const REF_LABEL = REF_FLASH_Q !== REFQ ? `${REFQ} / Flash: ${REF_FLASH_Q}` : REFQ;

const T = {
  zh: {
    sub: (n) => `柱长 = 估算分 ÷ 最高官方分（= 100）· 统一档 Unsloth ${REF_LABEL} · 核验 ${CHECKED}`,
    cov: (n) => `${n}/5 模型覆盖`,
    yest: '估算分 · 达成率',
    missing: '未公布官方分',
    footL: (slug) => `quant.specul.com/benchmark/${slug}.html · data/matrix4d.json`,
    footR: `数据 CC BY 4.0 · ${CHECKED}`,
  },
  en: {
    sub: (n) => `Bar = est. score ÷ top official (= 100) · unified tier Unsloth ${REF_LABEL} · checked ${CHECKED}`,
    cov: (n) => `${n}/5 models`,
    yest: 'Est. score · achievement',
    missing: 'No official score',
    footL: (slug) => `quant.specul.com/en/benchmark/${slug}.html · data/matrix4d.json`,
    footR: `Data CC BY 4.0 · ${CHECKED}`,
  },
};

function benchSvg(b, lang, themeName) {
  const c = THEMES[themeName], t = T[lang], slug = SLUG[b.key];
  const rows = data.models.map((m) => {
    const off = officialOf(m, b);
    if (off == null) return { m, missing: true };
    const r = rep[m.name];
    const est = off * r.fidelity / 100;
    const ach = est / comp.max[b.key] * 100;
    return { m, off, r, est, ach };
  });
  const cov = rows.filter((r) => !r.missing).length;
  const sorted = rows.slice().sort((a, b2) => (b2.missing ? -1 : b2.est) - (a.missing ? -1 : a.est));
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-label="${esc(b.name)}">`);
  out.push(`<rect width="${W}" height="${H}" fill="${c.bg}"/>`);
  // header
  out.push(`<text x="34" y="46" font-size="26" font-weight="700" fill="${c.ink}">${esc(b.name)}</text>`);
  out.push(`<text x="34" y="72" font-size="12.8" fill="${c.dim}">${esc(t.sub(cov))}</text>`);
  out.push(`<rect x="${W - 34 - 118}" y="23" width="118" height="26" rx="13" fill="${c.track}" stroke="${c.grid}"/>`);
  out.push(`<text x="${W - 34 - 59}" y="40" text-anchor="middle" font-size="11.5" font-weight="600" fill="${c.dim}">${esc(t.cov(cov))}</text>`);
  // column subtitle
  out.push(`<text x="34" y="112" font-size="11.5" font-weight="600" fill="${c.faint}">${lang === 'zh' ? '模型' : 'Model'}</text>`);
  out.push(`<text x="218" y="112" font-size="11.5" font-weight="600" fill="${c.faint}">${esc(t.yest)}</text>`);
  // rows
  const bx = 218, trackW = 505, y0 = 130, rowH = 54;
  sorted.forEach((row, i) => {
    const cy = y0 + i * rowH + 20;
    const label = row.m.name;
    out.push(`<circle cx="39" cy="${cy - 4}" r="5.5" fill="${row.m.color}" opacity="${row.missing ? '0.35' : '1'}"/>`);
    out.push(`<text x="53" y="${cy}" font-size="13.2" font-weight="600" fill="${row.missing ? c.faint : c.ink}">${esc(label)}</text>`);
    out.push(`<rect x="${bx}" y="${cy - 13}" width="${trackW}" height="18" rx="4.5" fill="${c.track}"/>`);
    if (!row.missing) {
      const w = Math.max(2, trackW * Math.min(row.ach, 100) / 100);
      out.push(`<rect x="${bx}" y="${cy - 13}" width="${w.toFixed(1)}" height="18" rx="4.5" fill="${row.m.color}" opacity="0.94"/>`);
      out.push(`<text x="${bx + trackW + 10}" y="${cy + 1}" font-size="12.8" font-weight="700" fill="${c.val}">${fmt(row.est)} <tspan font-weight="500" fill="${c.dim}">· ${fmt(row.ach, 0)}%</tspan></text>`);
    } else {
      out.push(`<text x="${bx + 10}" y="${cy + 1}" font-size="12.2" fill="${c.faint}">${esc(t.missing)}</text>`);
    }
  });
  // footer
  out.push(`<line x1="34" y1="${H - 37}" x2="${W - 34}" y2="${H - 37}" stroke="${c.footLine}" stroke-width="1"/>`);
  out.push(`<text x="34" y="${H - 14}" font-size="11.8" fill="${c.faint}">${esc(t.footL(slug))}</text>`);
  out.push(`<text x="${W - 34}" y="${H - 14}" text-anchor="end" font-size="11.8" fill="${c.faint}">${esc(t.footR)}</text>`);
  out.push('</svg>');
  return out.join('\n') + '\n';
}

const outputs = [];
for (const lang of ['zh', 'en']) for (const theme of ['light', 'dark']) for (const b of data.benchmarks) {
  outputs.push([`assets/bench/${lang}-${theme}/${SLUG[b.key]}.svg`, b, lang, theme]);
}
for (const [rel, b, lang, theme] of outputs) {
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, benchSvg(b, lang, theme));
}
console.log(`svg ${outputs.length} files · assets/bench/{zh,en}-{light,dark}/<slug>.svg`);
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
let done = 0;
for (const [rel] of outputs) {
  const svgAbs = path.join(ROOT, rel);
  const pngAbs = svgAbs.replace(/\.svg$/, '.png');
  const url = 'file:///' + svgAbs.replace(/\\/g, '/');
  const r = spawnSync(CHROME, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--force-device-scale-factor=1', `--window-size=${W},${H}`,
    `--screenshot=${pngAbs}`, url,
  ], { stdio: 'ignore', timeout: 60000 });
  if (r.status !== 0 || !fs.existsSync(pngAbs)) console.warn('rasterize failed for', rel, 'status', r.status);
  else done++;
}
console.log(`png ${done}/${outputs.length} files`);