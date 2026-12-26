#!/usr/bin/env node
/**
 * gen_same_size.mjs — README 用「同尺寸最高质量量化」静态总图
 * 读取 data/matrix4d.json 的 sameSize 块，生成中英文、明暗 4 组 SVG + PNG。
 * 用法：node tools/gen_same_size.mjs [--svg-only]
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'data/matrix4d.json'), 'utf8'));
const SS = data.sameSize;
if (!SS) throw new Error('matrix4d.json has no sameSize block');
const SVG_ONLY = process.argv.includes('--svg-only');

const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif`;
const W = 1560;
const M = 28;
const COLS = SS.models.length;
const GAP = 14;
const CARD_W = Math.floor((W - 2 * M - (COLS - 1) * GAP) / COLS);
const CARD_PAD = 12;
const BAND_PAD_X = 11;
const BAND_PAD_Y = 10;
const ACCENT_W = 4;

const THEMES = {
  light: {
    bg: '#f4f6fb', card: '#ffffff', line: '#d9dfeb', soft: '#eef1f8',
    ink: '#172033', dim: '#5c677c', faint: '#8a94a8', brand: '#3b5bdb',
    h2h: { accent: '#0ca678', fill: '#e9fbf4', badge: '#087f5b' },
    cross: { accent: '#e8590c', fill: '#fff4e8', badge: '#b54708' },
    pub: { accent: '#4263eb', fill: '#eef1ff', badge: '#364fc7' },
  },
  dark: {
    bg: '#0f1420', card: '#161d2e', line: '#2a3449', soft: '#1d263a',
    ink: '#eef2fb', dim: '#a9b4c9', faint: '#7c879d', brand: '#91a7ff',
    h2h: { accent: '#38d9a9', fill: '#10352c', badge: '#8ce99a' },
    cross: { accent: '#ffa94d', fill: '#3a2814', badge: '#ffc078' },
    pub: { accent: '#91a7ff', fill: '#1e2a55', badge: '#bac8ff' },
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const evKey = (ev) => (ev === 'head-to-head' ? 'h2h' : (ev === 'co-leaders' || ev === 'cross-protocol') ? 'cross' : 'pub');

function charW(ch, fs) {
  const c = ch.codePointAt(0);
  if ((c >= 0x2e80 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xffef)) return fs;
  if (ch === ' ') return fs * 0.3;
  if (ch === '·') return fs * 0.45;
  if (/[A-Z]/.test(ch)) return fs * 0.66;
  if (/[0-9]/.test(ch)) return fs * 0.58;
  if (/[a-z]/.test(ch)) return fs * 0.54;
  return fs * 0.42;
}
function wrap(text, maxW, fs) {
  const tokens = String(text).match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]+|\s+/g) || [''];
  const lines = [];
  let line = '';
  let lw = 0;
  const pushLine = () => { if (line.trim()) lines.push(line.trimEnd()); line = ''; lw = 0; };
  for (const tok of tokens) {
    if (/^\s+$/.test(tok)) {
      if (line && lw + charW(' ', fs) < maxW) { line += ' '; lw += charW(' ', fs); }
      continue;
    }
    const tw = [...tok].reduce((a, ch) => a + charW(ch, fs), 0);
    if (lw + tw <= maxW) { line += tok; lw += tw; continue; }
    pushLine();
    if (tw <= maxW) { line = tok; lw = tw; continue; }
    let part = '', pw = 0;
    for (const ch of tok) {
      const cw = charW(ch, fs);
      if (pw + cw > maxW && part) { lines.push(part); part = ''; pw = 0; }
      part += ch; pw += cw;
    }
    if (part) { line = part; lw = pw; }
  }
  pushLine();
  return lines.length ? lines : [''];
}

const T = {
  zh: {
    title: SS.title.zh,
    sub: `每个主打模型在自己的体积档位下，哪一款量化质量最高 · ${SS.models.length} 模型 / ${SS.models.reduce((a, m) => a + m.bands.length, 0)} 个尺寸带 · 核验 ${SS.checked}`,
    legend: [
      ['h2h', '同协议头对头（可直接比）'],
      ['cross', '跨口径 / 并列候选（不硬拼高低）'],
      ['pub', '发布方自测 / QAT 路线'],
    ],
    badge: { 'head-to-head': '同协议头对头', 'co-leaders': '并列候选', 'cross-protocol': '跨口径参考', 'publisher': '发布方面板', 'qat': 'QAT 路线' },
    foot1: '读图：先锁定体积档位，再看该档首选与证据类型；同尺寸但口径不同时只列并列/参考，不把不同面板百分比直接相减。',
    foot2: '来源：QUASAR-QAT · Ora · STQ (Basalt) · ISTA-DASLab GSQ-RCO · Unsloth · KarLexAI · Magnitude · Meta / Mistral 发布面板；完整证据、许可与 67 档交互主图见 quant.specul.com/#same-size',
  },
  en: {
    title: SS.title.en,
    sub: `Within each flagship model's own size bands, which quantization has the highest quality · ${SS.models.length} models / ${SS.models.reduce((a, m) => a + m.bands.length, 0)} size bands · checked ${SS.checked}`,
    legend: [
      ['h2h', 'Head-to-head same protocol'],
      ['cross', 'Cross-panel / co-leaders (no forced ranking)'],
      ['pub', 'Publisher panel / QAT path'],
    ],
    badge: { 'head-to-head': 'Head-to-head', 'co-leaders': 'Co-leaders', 'cross-protocol': 'Cross-panel', 'publisher': 'Publisher panel', 'qat': 'QAT path' },
    foot1: 'How to read: lock a size band first, then read the pick and its evidence type; cross-protocol values are shown as ties/reference only and are never subtracted directly.',
    foot2: 'Sources: QUASAR-QAT · Ora · STQ (Basalt) · ISTA-DASLab GSQ-RCO · Unsloth · KarLexAI · Magnitude · Meta / Mistral publisher panels; full evidence, licences and the interactive 67-tier matrix at quant.specul.com/en/#same-size',
  },
};

function buildSvg(lang, themeName) {
  const th = THEMES[themeName];
  const t = T[lang];
  const topY = 26;
  const modelFs = 16;
  const headFs = 11.2;
  const sizeFs = 11.4;
  const gbFs = 10.6;
  const winFs = 13.2;
  const metFs = 11.6;
  const cardInnerW = CARD_W - 2 * CARD_PAD;
  const bandW = cardInnerW;
  const bandTextW = bandW - 2 * BAND_PAD_X - ACCENT_W;

  // Pre-layout every column so the canvas height fits the tallest one.
  const cols = SS.models.map((m) => {
    const headLines = wrap(m.headline[lang], cardInnerW, headFs);
    let y = 0;
    // header: model title + headline
    y += 24;
    y += headLines.length * (headFs * 1.45) + 6;
    y += 10; // divider space
    const bands = m.bands.map((b) => {
      const winner = lang === 'en' ? (b.winnerEn || b.winner) : b.winner;
      const gb = lang === 'en' ? (b.gbEn || b.gb) : b.gb;
      const winLines = wrap(winner, bandTextW, winFs);
      const metLines = wrap(b.metric[lang], bandTextW, metFs);
      const pillW = Math.max(46, [...b.size].reduce((a, ch) => a + charW(ch, sizeFs), 0) + 18);
      const gbW = [...gb].reduce((a, ch) => a + charW(ch, gbFs), 0);
      const gbBelow = pillW + 8 + gbW > bandTextW;
      const topH = 20 + (gbBelow ? 14 : 0);
      const h = BAND_PAD_Y + topH + 4 + winLines.length * (winFs * 1.35) + 4 + metLines.length * (metFs * 1.48) + BAND_PAD_Y - 2;
      const band = { b, gb, winLines, metLines, h, y, pillW, gbBelow };
      y += h + 9;
      return band;
    });
    return { m, headLines, bands, bodyH: y - 9 + 12 };
  });

  const headerH = 96;
  const gridY = topY + headerH + 34;
  const maxColH = Math.max(...cols.map((c) => c.bodyH + 2 * CARD_PAD));
  const footH = 58;
  const H = Math.ceil(gridY + maxColH + footH + 12);
  const out = [];
  const add = (s) => out.push(s);
  const text = (x, y, s, o = {}) => {
    const { fs = 12, fill = th.ink, weight = 400, anchor = 'start', opacity = 1 } = o;
    add(`<text x="${x}" y="${y}" font-size="${fs}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}"${opacity !== 1 ? ` opacity="${opacity}"` : ''}>${esc(s)}</text>`);
  };

  add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-label="${esc(t.title)}">`);
  add(`<rect width="${W}" height="${H}" fill="${th.bg}"/>`);

  // Header
  text(M, topY + 28, t.title, { fs: 30, weight: 800 });
  text(M, topY + 54, t.sub, { fs: 13.2, fill: th.dim });
  // Legend right aligned (wrap into rows if needed)
  const legItems = t.legend.map(([k, label]) => ({ k, label }));
  let lx = W - M;
  let ly = topY + 20;
  // place legend right-to-left on two lines if too wide
  const legWidths = legItems.map(({ k, label }) => 14 + [...label].reduce((a, ch) => a + charW(ch, 11.6), 0) + 18);
  const legRows = [[]];
  let acc = 0;
  for (let i = 0; i < legItems.length; i++) {
    if (acc + legWidths[i] > 640 && legRows[legRows.length - 1].length) { legRows.push([]); acc = 0; }
    legRows[legRows.length - 1].push({ ...legItems[i], w: legWidths[i] });
    acc += legWidths[i];
  }
  legRows.forEach((row, ri) => {
    let x = W - M;
    const y = topY + 18 + ri * 22;
    for (let i = row.length - 1; i >= 0; i--) {
      const it = row[i];
      x -= it.w;
      add(`<circle cx="${x + 6}" cy="${y - 4}" r="4" fill="${th[it.k].accent}"/>`);
      text(x + 14, y, it.label, { fs: 11.6, fill: th.dim });
    }
  });
  add(`<line x1="${M}" y1="${topY + headerH - 8}" x2="${W - M}" y2="${topY + headerH - 8}" stroke="${th.line}" stroke-width="1"/>`);

  // Columns
  cols.forEach((c, ci) => {
    const x = M + ci * (CARD_W + GAP);
    const y0 = gridY;
    add(`<rect x="${x}" y="${y0}" width="${CARD_W}" height="${maxColH}" rx="14" fill="${th.card}" stroke="${th.line}" stroke-width="1"/>`);
    let y = y0 + CARD_PAD;
    // model title
    text(x + CARD_PAD, y + 16, c.m.model, { fs: modelFs, weight: 800 });
    y += 24;
    c.headLines.forEach((ln) => {
      text(x + CARD_PAD, y + headFs, ln, { fs: headFs, fill: th.dim });
      y += headFs * 1.45;
    });
    y += 6;
    add(`<line x1="${x + CARD_PAD}" y1="${y}" x2="${x + CARD_W - CARD_PAD}" y2="${y}" stroke="${th.line}" stroke-width="1" stroke-dasharray="3 4"/>`);
    y += 10;

    for (const band of c.bands) {
      const { b, gb, winLines, metLines, h, pillW, gbBelow } = band;
      const ek = evKey(b.evidence);
      const pal = th[ek];
      const bx = x + CARD_PAD;
      const by = y;
      add(`<rect x="${bx}" y="${by}" width="${bandW}" height="${h}" rx="9" fill="${pal.fill}" stroke="${th.line}" stroke-width="1"/>`);
      add(`<rect x="${bx}" y="${by}" width="${ACCENT_W}" height="${h}" rx="2" fill="${pal.accent}"/>`);
      const tx = bx + ACCENT_W + BAND_PAD_X;
      let ty = by + BAND_PAD_Y;
      // size pill + gb (on the same row if it fits, otherwise right-aligned on its own line)
      add(`<rect x="${tx}" y="${ty}" width="${pillW}" height="20" rx="10" fill="${pal.accent}"/>`);
      text(tx + pillW / 2, ty + 14.2, b.size, { fs: sizeFs, weight: 700, fill: '#ffffff', anchor: 'middle' });
      if (gbBelow) {
        text(bx + bandW - BAND_PAD_X, ty + 33, gb, { fs: 10.2, fill: th.dim, anchor: 'end' });
      } else {
        text(bx + bandW - BAND_PAD_X, ty + 14, gb, { fs: gbFs, fill: th.dim, anchor: 'end' });
      }
      ty += (gbBelow ? 34 : 20) + 4;
      for (const ln of winLines) {
        text(tx, ty + winFs, ln, { fs: winFs, weight: 800, fill: th.ink });
        ty += winFs * 1.35;
      }
      ty += 4;
      for (const ln of metLines) {
        text(tx, ty + metFs, ln, { fs: metFs, fill: th.dim });
        ty += metFs * 1.48;
      }
      // badge in top-right corner would collide with gb; draw small dot + label at bottom-right? Keep badge tiny under gb? omit badge text in image to stay clean: evidence color + legend already encodes type.
      y += h + 9;
    }
  });

  // Footer
  const fy = gridY + maxColH + 26;
  add(`<line x1="${M}" y1="${fy - 14}" x2="${W - M}" y2="${fy - 14}" stroke="${th.line}" stroke-width="1"/>`);
  text(M, fy + 4, t.foot1, { fs: 11.2, fill: th.dim });
  text(M, fy + 23, t.foot2, { fs: 11, fill: th.faint });
  add('</svg>');
  return { svg: out.join('\n'), w: W, h: H };
}

const outputs = [
  ['assets/same-size.svg', 'zh', 'light'],
  ['assets/same-size-dark.svg', 'zh', 'dark'],
  ['assets/same-size-en.svg', 'en', 'light'],
  ['assets/same-size-en-dark.svg', 'en', 'dark'],
];
const built = [];
for (const [rel, lang, theme] of outputs) {
  const { svg, w, h } = buildSvg(lang, theme);
  const abs = path.join(SITE_ROOT, rel);
  fs.writeFileSync(abs, svg);
  built.push({ rel, w, h });
  console.log('svg', rel, `${w}x${h}`, (fs.statSync(abs).size / 1024).toFixed(1) + ' KB');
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
for (const { rel, w, h } of built) {
  const svgAbs = path.join(SITE_ROOT, rel);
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
    console.log('png', path.relative(SITE_ROOT, pngAbs), (fs.statSync(pngAbs).size / 1024).toFixed(1) + ' KB');
  }
}