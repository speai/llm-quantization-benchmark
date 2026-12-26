/* Build bilingual /compliance/ source, licence & copyright ledger pages from data/rights-ledger.json. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const write = (rel, content) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');

const data = JSON.parse(read('data/matrix4d.json'));
const L = JSON.parse(read('data/rights-ledger.json'));
const cssVer = sha(fs.readFileSync(path.join(ROOT, 'benchmark/benchmark.css')));
const SITE = 'https://quant.specul.com';
const DATE = L.checked;
const UNS_TIERS = (L.fidelitySources.find((o) => o.id === 'unsloth-docs') || {}).tiers;

const RISK = {
  cleared: { zh: '已核清 · 开放许可', en: 'Cleared · open licence', cls: 'ok' },
  'cleared-with-model-licence': { zh: '已核清 · 模型许可', en: 'Cleared · model licence', cls: 'ok' },
  'low-pending-confirmation': { zh: '低风险 · 待确认', en: 'Low risk · to confirm', cls: 'warn' },
  'no-explicit-content-licence-found': { zh: '无明确内容许可 · 事实引用（非阻塞）', en: 'No explicit content licence · factual citation (not a blocker)', cls: 'neutral' },
  'accepted-factual-citation': { zh: '事实引用 · 无需单独授权', en: 'Factual citation · no separate permission', cls: 'ok' },
  resolved: { zh: '已解决', en: 'Resolved', cls: 'ok' },
  'open-low': { zh: '低风险待确认', en: 'Open · low risk', cls: 'warn' },
  'accepted-nominative': { zh: '名义使用', en: 'Nominative use', cls: 'ok' },
  disclaimer: { zh: '声明边界', en: 'Disclaimer', cls: 'warn' },
};
const riskOf = (r) => RISK[r] || { zh: r, en: r, cls: 'warn' };

function ext(url, label) {
  if (!url) return esc(label);
  return `<a href="${attr(url)}" rel="noopener" target="_blank">${esc(label)} ↗</a>`;
}

const T = {
  zh: {
    title: '数据来源、许可与版权台账 · quant.specul.com',
    desc: `quant.specul.com 全站数据来源与版权台账：${L.summary.officialScores} 个官方分数值全部来自 Qwen / Meta / Mistral 官方模型卡，${L.summary.tiers} 个量化档逐项列明许可状态；已清除 ${L.summary.removedCells} 个受限来源数值，并界定原创内容与第三方数据的许可边界。`,
    crumb: '<a href="/">量化选型矩阵 4D</a> · <a href="/benchmark/">量化基准专栏</a>',
    h1: '数据来源、许可与版权台账',
    p: '全站每个官方分、每个量化保真度数值、每个模型与基准名称，都记录来源链接、发布方、许可 / 条款状态、版权归属、核验日期与使用边界。本站只做事实数据引用与独立重算，不复制第三方页面、表格版式或图片。',
    badge: `${L.summary.officialScores} 个官方分数值 · ${L.summary.officialScoreSources} 份官方模型卡 · ${L.summary.benchmarks} 项基准 · ${L.summary.tiers} 个量化档 · 核验 ${DATE}`,
    back: '返回基准专栏',
    matrix: '打开量化矩阵 4D',
    stats: [
      `${L.summary.officialScores} 个官方分数值`,
      `${L.summary.officialScoreSources} 份官方模型卡`,
      `${L.summary.benchmarks} 项基准`,
      `${L.summary.tiers} 个量化档 / ${L.summary.tierPanels} 个面板`,
      `清除 ${L.summary.removedCells} 个受限数值`,
      `${L.summary.residualRiskItems} 项待确认阻塞`,
      `${L.summary.sameSizeSources || 0} 个同尺寸补充来源`,
    ],
    noticeH: '先看结论：改了什么、边界在哪里',
    noticeBody: [
      `已清除 Artificial Analysis 评测页 / 镜像（含 HyperAI、BenchLeader）的 ${L.summary.removedCells} 个数值，并删除页面与数据中全部 artificialanalysis.ai、hyper.ai、benchleader.com 来源链接；保留的 ${L.summary.officialScores} 个官方分数值全部可在 Qwen / Meta / Mistral 官方模型卡逐项核对（其中 Qwen4-35B-A3B 官方模型卡同时列出三款 Qwen 模型的 12 项分数）。`,
      '官方模型卡许可已逐个修正：Qwen4-35B-A3B、Qwen3.8-27B、Muse Glimmer 1.5 为 Apache-2.0；Qwen3.8-Flash-Next 为 Qwen Community License 1.0（此前误记为 Apache-2.0）；Mistral 5 Nano 为 Mistral 5 Ecosystem Open-Weight License。本站仅引用单个事实数值与基准名称，不复制模型卡全文或图片。',
      '许可分层：本站原创的基准选择与分组、归一化与综合分算法、原创中英文说明与图表视觉设计按 CC BY 4.0 提供；build 脚本、模板、JS 与样式表按 MIT 提供。第三方原始分数、保真度数值、模型名称与商标、基准名称不因本站声明而被再许可；复用者须同时遵守原权利方许可。',
      `Unsloth 文档站 ${UNS_TIERS} 个量化档的保真度数值未检索到明确内容许可，亦未检索到明确禁止本站引用的条款。按确认口径：无明确许可不视为使用障碍、无需另行申请授权，只有存在明确许可且禁止使用的来源才移除。本站只提取公开的单个事实数值并独立重算制图，已署名并链接原站；如出现明确禁止条款或权利方提出异议，核实后删除或替换并同步重算综合分。`,
      '数据准确性复核（2026-12-26）：逐项回查源站后，将 27B GSQ/UD、KarLex KLX、Flash GSQ 的自建几何平均改为源站 Recovery / 任务均分保持率；Flash-Next 的 Unsloth 面板由 token Top-1 单档改为官方对比图 12 项平均恢复率 4 档，统一对照档中 Flash-Next 改取 UD-IQ2_XS；总览 SVG 残留的“Artificial Analysis 评测页”来源脚注已删除。',
      '同尺寸最高质量量化补充核验（2026-12-26）：新增 QUASAR-QAT、Ora、ISTA-DASLab Muse GSQ-RCO、ISTA-DASLab Nano GSQ-RCO 与 STQ-Trellis Muse Basalt Packs（florian862-art，4 档）共 5 个补充来源，覆盖 5 个主打模型 24 个尺寸带的同尺寸首选；STQ 只进入 Muse 同尺寸对照区并明确标注“BF16 token 口径、需 Basalt 引擎”，与 GSQ / Unsloth 口径不同只列并列候选。所有新档均不并入 67 档综合散点主数据，原 67 档口径与统计保持不变。新增来源许可：QUASAR-QAT / Ora / ISTA Muse GSQ / STQ 为 Apache-2.0（STQ 另附 Meta Muse Glimmer Usage Policy）；ISTA Nano GSQ 随基础模型采用 Mistral 5 Ecosystem Open-Weight License。',
      '本台账不构成律师意见，不承诺“零法律风险”。如发现来源或署名错误，请通过 GitHub Issues 联系更正。',
    ],
    linkRow: '完整文本：LICENSE-DATA.md · LICENSE · rights-ledger.json · 差异与核验记录',
    secOfficial: '① 官方分来源与许可（3 份官方模型卡）',
    thOfficial: '<tr><th>来源 / 发布方</th><th>许可与条款</th><th>版权声明</th><th>用于哪些数据</th><th>使用依据与边界</th></tr>',
    secFidelity: `② 量化保真度来源与许可（${L.summary.tiers} 档 / ${L.summary.tierPanels} 个面板）`,
    thFidelity: '<tr><th>来源 / 发布方</th><th>档数 / 面板</th><th>许可与条款</th><th>版权声明</th><th>用于哪些数据</th><th>使用依据与边界</th></tr>',
    secSameSize: `③ 同尺寸最高质量量化补充来源（${L.summary.sameSizeBands || 0} 个尺寸带，不计入 67 档主数据）`,
    thSameSize: '<tr><th>来源 / 发布方</th><th>档数 / 面板</th><th>许可与条款</th><th>版权声明</th><th>用于哪些数据</th><th>使用依据与边界</th></tr>',
    secModels: '④ 收录模型、权重许可与商标说明',
    thModels: '<tr><th>模型</th><th>开发者</th><th>权重许可</th><th>版权声明</th><th>官方来源</th><th>商标与名义使用</th></tr>',
    secOriginal: '⑤ 本站原创内容与许可边界',
    codeScope: '代码许可（MIT）',
    contentScope: '原创内容许可（CC BY 4.0）',
    exclusions: '不包含 / 不再许可',
    brand: '品牌资产',
    benchNames: '基准名称与定义',
    secRisk: '⑥ 风险登记与处置',
    thRisk: '<tr><th>编号</th><th>事项</th><th>状态</th><th>已采取措施</th><th>剩余风险 / 后续</th></tr>',
    contact: '更正与联系：通过 GitHub Issues 提交来源、署名或删除请求',
    checked: '核验日',
    reopen: '相关链接',
    openLedger: '查看量化基准专栏的逐项来源台账 →',
    openHub: '打开量化基准专栏（24 项独立页）→',
  },
  en: {
    title: 'Data Sources, Licences & Copyright Ledger · quant.specul.com',
    desc: `Source and copyright ledger for quant.specul.com: all ${L.summary.officialScores} official-score values come from Qwen / Meta / Mistral official model cards, all ${L.summary.tiers} quant tiers state their licence status, ${L.summary.removedCells} restricted-source values were removed, and original vs third-party licence boundaries are defined.`,
    crumb: '<a href="/en/">Quantization Selection Matrix 4D</a> · <a href="/en/benchmark/">Benchmark Column</a>',
    h1: 'Data Sources, Licences & Copyright Ledger',
    p: 'Every official score, quantization-fidelity value, model name and benchmark name on this site records its source link, publisher, licence/terms status, copyright notice, verification date and usage boundary. The site only cites factual data and recomputes it independently; it copies no third-party pages, table layouts or images.',
    badge: `${L.summary.officialScores} official-score values · ${L.summary.officialScoreSources} official model cards · ${L.summary.benchmarks} benchmarks · ${L.summary.tiers} quant tiers · checked ${DATE}`,
    back: 'Back to benchmark column',
    matrix: 'Open Quantization Matrix 4D',
    stats: [
      `${L.summary.officialScores} official-score values`,
      `${L.summary.officialScoreSources} official model cards`,
      `${L.summary.benchmarks} benchmarks`,
      `${L.summary.tiers} quant tiers / ${L.summary.tierPanels} panels`,
      `${L.summary.removedCells} restricted values removed`,
      `${L.summary.residualRiskItems} pending blockers`,
      `${L.summary.sameSizeSources || 0} same-size addendum sources`,
    ],
    noticeH: 'Bottom line: what changed and where the boundary is',
    noticeBody: [
      `Removed ${L.summary.removedCells} values found only on Artificial Analysis evaluation pages / mirrors (including HyperAI and BenchLeader), and deleted every artificialanalysis.ai, hyper.ai and benchleader.com source link from pages and data. All ${L.summary.officialScores} retained official-score values can be checked item-by-item on Qwen / Meta / Mistral official model cards (Qwen’s Qwen4-35B-A3B card also lists the 12 scores for all three Qwen models).`,
      'Model-card licences corrected one by one: Qwen4-35B-A3B, Qwen3.8-27B and Muse Glimmer 1.5 are Apache-2.0; Qwen3.8-Flash-Next is under the Qwen Community License 1.0 (previously mislabelled Apache-2.0); Mistral 5 Nano is under the Mistral 5 Ecosystem Open-Weight License. This site quotes individual factual values and benchmark names only, not full model cards or images.',
      'Layered licensing: this site’s original benchmark selection/grouping, normalisation and composite algorithm, original Chinese/English copy and chart visual design are CC BY 4.0; build scripts, templates, JS and stylesheets are MIT. Third-party raw scores, fidelity values, model names/trademarks and benchmark names are not relicensed by this site’s statement; reusers must also follow the original rights holders’ licences.',
      `${UNS_TIERS} quant-tier fidelity values come from Unsloth’s documentation site, where no explicit content licence was found, nor any clause prohibiting this site’s citation. Per the confirmed policy: absence of an explicit licence is not treated as a usage barrier and no separate permission is sought; only sources with an explicit licence that prohibits use are removed. This site extracts only individual public factual values, recomputes and charts them independently, with attribution and links; if an explicit prohibition or rights-holder objection appears, the affected tiers will be removed or replaced after verification and composites recalculated.`,
      'Data-accuracy recheck (2026-12-26): after rechecking every source, self-built geometric means in 27B GSQ/UD, KarLex KLX and Flash GSQ were replaced with source-published Recovery / task-mean retention; the Flash-Next Unsloth panel was changed from the single token Top-1 tier to four tiers of the official chart’s 12-benchmark average recovery, and Flash-Next’s unified reference tier became UD-IQ2_XS; the stale “Artificial Analysis evaluations” source footnote in the overview SVG was removed.',
      'Same-size best-quantization addendum (2026-12-26): added 5 addendum sources — QUASAR-QAT, Ora, ISTA-DASLab Muse GSQ-RCO, ISTA-DASLab Nano GSQ-RCO and STQ-Trellis Muse Basalt Packs (florian862-art, 4 tiers) — covering 24 size bands across the 5 flagship models. STQ appears only in the Muse same-size cards, explicitly labelled “BF16 token panel, needs the Basalt engine”, and is shown as a co-leader only because its panel differs from GSQ / Unsloth. No new tier is merged into the 67-tier composite scatter; the 67-tier scope and counts are unchanged. New-source licences: QUASAR-QAT, Ora, ISTA Muse GSQ and STQ are Apache-2.0 (STQ also carries Meta’s Muse Glimmer Usage Policy); ISTA Nano GSQ follows the base model under the Mistral 5 Ecosystem Open-Weight License.',
      'This ledger is not legal advice and does not promise “zero legal risk”. If you spot a source or attribution error, please contact us via GitHub Issues.',
    ],
    linkRow: 'Full texts: LICENSE-DATA.md · LICENSE · rights-ledger.json · verification log',
    secOfficial: '① Official-score sources and licences (3 official model cards)',
    thOfficial: '<tr><th>Source / publisher</th><th>Licence & terms</th><th>Copyright notice</th><th>Data used</th><th>Usage basis & boundaries</th></tr>',
    secFidelity: `② Quantization-fidelity sources and licences (${L.summary.tiers} tiers / ${L.summary.tierPanels} panels)`,
    thFidelity: '<tr><th>Source / publisher</th><th>Tiers / panels</th><th>Licence & terms</th><th>Copyright notice</th><th>Data used</th><th>Usage basis & boundaries</th></tr>',
    secSameSize: `③ Same-size best-quantization addendum sources (${L.summary.sameSizeBands || 0} size bands; not part of the 67-tier main data)`, 
    thSameSize: '<tr><th>Source / publisher</th><th>Tiers / panels</th><th>Licence & terms</th><th>Copyright notice</th><th>Data used</th><th>Usage basis & boundaries</th></tr>',
    secModels: '④ Models, weight licences and trademark notes',
    thModels: '<tr><th>Model</th><th>Developer</th><th>Weight licence</th><th>Copyright notice</th><th>Official source</th><th>Trademark & nominative use</th></tr>',
    secOriginal: '⑤ Original work and licence boundaries',
    codeScope: 'Code licence (MIT)',
    contentScope: 'Original-content licence (CC BY 4.0)',
    exclusions: 'Excluded / not relicensed',
    brand: 'Brand assets',
    benchNames: 'Benchmark names & definitions',
    secRisk: '⑥ Risk register and actions',
    thRisk: '<tr><th>ID</th><th>Item</th><th>Status</th><th>Action taken</th><th>Residual risk / next step</th></tr>',
    contact: 'Corrections & contact: file source, attribution or removal requests via GitHub Issues',
    checked: 'Checked',
    reopen: 'Source link',
    openLedger: 'Open the per-item source ledger in the benchmark column →',
    openHub: 'Open the benchmark column (24 standalone pages) →',
  },
};

function page(lang, { rel, title, desc, main }) {
  const en = lang === 'en';
  const tpl = read(`templates/matrix4d.${lang}.html`);
  const mainStart = tpl.indexOf('<main class="bw-wrap" id="main">');
  let head = tpl.slice(0, mainStart);
  let tail = tpl.slice(tpl.indexOf('</main>', mainStart));
  const zhPath = '/compliance/', enPath = '/en/compliance/';
  const zhUrl = SITE + zhPath, enUrl = SITE + enPath;
  const canonical = en ? enUrl : zhUrl;
  const ld = {
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: canonical,
    inLanguage: en ? 'en' : 'zh-CN',
    isPartOf: { '@type': 'WebSite', name: 'Specul Quant', url: SITE + '/' },
    about: { '@type': 'Dataset', name: 'LLM Quantization Benchmark', license: 'https://creativecommons.org/licenses/by/4.0/', sameAs: 'https://github.com/speai/local-llm-quantization-benchmark' },
    dateModified: DATE,
  };
  head = head.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  head = head.replace(/<meta content="[^"]*" name="description"\/>/, `<meta content="${attr(desc)}" name="description"/>`);
  head = head.replace(/<link href="https:\/\/quant\.specul\.com\/[^"]*" rel="canonical"\/>/, `<link href="${canonical}" rel="canonical"/>`);
  head = head.replace(/<meta content="[^"]*" property="og:site_name"\/>/, `<meta content="${en ? 'Data & Copyright Ledger · Specul' : '数据来源与版权台账 · Specul'}" property="og:site_name"/>`);
  head = head.replace(/<meta content="https:\/\/quant\.specul\.com\/[^"]*" property="og:url"\/>/, `<meta content="${canonical}" property="og:url"/>`);
  head = head.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${attr(title)}" property="og:title"/>`);
  head = head.replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${attr(desc)}" property="og:description"/>`);
  head = head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  head = head.replace(/<link rel="alternate" hreflang="zh-CN"[^>]*\/><link rel="alternate" hreflang="en"[^>]*\/><link rel="alternate" hreflang="x-default"[^>]*\/>/, `<link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/><link rel="alternate" hreflang="en" href="${enUrl}"/><link rel="alternate" hreflang="x-default" href="${zhUrl}"/>`);
  head = head.replace(/<link href="\/assets\/matrix4d\.css" rel="stylesheet"\/>/, `<link href="/benchmark/benchmark.css?v=${cssVer}" rel="stylesheet"/>`);
  const langPath = en ? zhPath : enPath;
  head = head.replace(/(id="langBtn"[^>]*href=")[^"]*(")/, `$1${langPath}$2`);
  head = head.replace(/(href=")[^"]*("[^>]*id="langBtn")/, `$1${langPath}$2`);
  tail = tail.replace(/<div id="pkTip"><\/div>\s*<!--PK_DATA-->\s*<script src="\/assets\/matrix4d\.js"><\/script>/, '');
  return head + main + tail;
}

function sourceCell(o, lang) {
  return `<b>${esc(o.name[lang])}</b><div class="lab-tiny">${esc(o.publisher)}</div>${ext(o.url || (o.urls && o.urls[0]), lang === 'en' ? 'Open source' : '打开来源')}<div class="lab-tiny">${lang === 'en' ? 'checked' : '核验'} ${esc(o.checked)}</div>`;
}
function licenceCell(o, lang) {
  const link = o.licenseUrl ? ext(o.licenseUrl, o.licenseName) : esc(o.licenseName);
  return `${link}<div style="margin-top:.4em">${badge(o, lang)}</div>`;
}
function badge(o, lang) {
  const r = riskOf(o.risk);
  return `<span class="bw-badge cp-badge cp-${r.cls}">${esc(r[lang])}</span>`;
}

for (const lang of ['zh', 'en']) {
  const en = lang === 'en';
  const t = T[lang];
  const offRows = L.officialScoreSources.map((o) => `<tr>
<td>${sourceCell(o, lang)}</td>
<td>${licenceCell(o, lang)}</td>
<td class="lab-tiny bw-wrapcell">${esc(o.copyright)}</td>
<td class="lab-tiny bw-wrapcell">${esc(o.dataUsed[lang])}</td>
<td class="lab-tiny bw-wrapcell"><b>${esc(o.usageBasis[lang])}</b><br>${esc(o.boundaries[lang])}</td>
</tr>`).join('');

  const fidRows = L.fidelitySources.map((o) => `<tr>
<td>${sourceCell(o, lang)}${o.urls && o.urls.length > 1 ? `<div class="lab-tiny">${o.urls.slice(1).map((u) => ext(u, u.replace('https://unsloth.ai/docs/models/', 'docs/'))).join(' · ')}</div>` : ''}</td>
<td class="num">${o.tiers}<div class="lab-tiny">${esc(o.panels.join(' · '))}</div></td>
<td>${licenceCell(o, lang)}</td>
<td class="lab-tiny bw-wrapcell">${esc(o.copyright)}</td>
<td class="lab-tiny bw-wrapcell">${esc(o.dataUsed[lang])}</td>
<td class="lab-tiny bw-wrapcell"><b>${esc(o.usageBasis[lang])}</b><br>${esc(o.boundaries[lang])}</td>
</tr>`).join('');

  const sameRows = (L.sameSizeSources || []).map((o) => `<tr>
<td>${sourceCell(o, lang)}</td>
<td class="num">${o.tiers}<div class="lab-tiny">${esc(o.panels.join(' · '))}</div></td>
<td>${licenceCell(o, lang)}</td>
<td class="lab-tiny bw-wrapcell">${esc(o.copyright)}</td>
<td class="lab-tiny bw-wrapcell">${esc(o.dataUsed[lang])}</td>
<td class="lab-tiny bw-wrapcell"><b>${esc(o.usageBasis[lang])}</b><br>${esc(o.boundaries[lang])}</td>
</tr>`).join('');

  const modelRows = L.models.map((m) => `<tr>
<td><b>${esc(m.name)}</b></td>
<td>${esc(m.developer)}</td>
<td>${ext(m.licenseUrl, m.licenseName)}</td>
<td class="lab-tiny">${esc(m.copyright)}</td>
<td>${ext(m.sourceUrl, en ? 'Model card' : '模型卡')}</td>
<td class="lab-tiny bw-wrapcell">${esc(m.trademarkNote[lang])}</td>
</tr>`).join('');

  const riskRows = L.riskRegister.map((r) => `<tr>
<td><b>${esc(r.id)}</b></td>
<td>${esc(r.item[lang])}</td>
<td><span class="bw-badge cp-badge cp-${riskOf(r.status).cls}">${esc(riskOf(r.status)[lang])}</span></td>
<td class="lab-tiny bw-wrapcell">${esc(r.action[lang])}</td>
<td class="lab-tiny bw-wrapcell">${esc(r.residual[lang])}</td>
</tr>`).join('');

  const main = `<main class="bw-wrap" id="main">
<link rel="stylesheet" href="/benchmark/benchmark.css?v=${cssVer}"/>
<style>
.cp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.55em;margin:.9em 0 .2em}
.cp-stat{border:1px solid var(--line);border-radius:10px;padding:.55em .75em;background:var(--plot-bg);font-size:.86em;font-weight:700;line-height:1.35}
.cp-badge{display:inline-block;white-space:normal;line-height:1.35;margin:.1em 0}
.cp-ok{background:#e6fcf5;color:#087f5b;border:1px solid #96f2d7}
.cp-warn{background:#fff4e6;color:#d9480f;border:1px solid #ffd8a8}
.cp-neutral{background:var(--plot-bg);color:var(--ink-dim);border:1px solid var(--line)}
[data-theme="dark"] .cp-ok{background:#0b3b2e;color:#8ce99a;border-color:#1f6f54}
[data-theme="dark"] .cp-warn{background:#4a2a10;color:#ffc078;border-color:#8a4b16}
.cp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8em;margin-top:.7em}
table.cp-tbl{min-width:1060px;table-layout:fixed}
table.cp-tbl td,table.cp-tbl th{vertical-align:top}
table.cp-tbl td a{overflow-wrap:anywhere;word-break:break-word;white-space:normal}
table.cp-tbl td:nth-child(1){min-width:170px}
.cp-box{border:1px solid var(--line);border-radius:10px;padding:.8em .95em;background:var(--plot-bg)}
.cp-box b{display:block;font-size:.92em;margin-bottom:.3em}
.cp-box p{margin:0 0 .4em;font-size:.84em;line-height:1.65;color:var(--ink-dim)}
@media(max-width:760px){.cp-grid{grid-template-columns:1fr}}
</style>
<div class="bw-crumb">${t.crumb} · <b>${en ? 'Data & Copyright Ledger' : '数据来源与版权台账'}</b></div>
<section class="bw-hero"><h1>${t.h1}</h1><p>${t.p}</p><span class="bw-badge">${esc(t.badge)}</span>
<a class="bw-sib" href="/${en ? 'en/' : ''}benchmark/#ledger">${t.openLedger}</a></section>
<nav class="bw-hubnav" aria-label="${en ? 'Section shortcuts' : '页内快捷导航'}">
<a class="bw-btn bw-btn-main" href="/${en ? 'en/' : ''}benchmark/">${t.openHub}</a>
<a class="bw-btn" href="#official">${en ? 'Official-score sources' : '官方分来源'}</a>
<a class="bw-btn" href="#fidelity">${en ? 'Fidelity sources' : '保真度来源'}</a>
<a class="bw-btn" href="#same-size">${en ? 'Same-size addendum' : '同尺寸补充来源'}</a>
<a class="bw-btn" href="#models">${en ? 'Models & marks' : '模型与商标'}</a>
<a class="bw-btn" href="#original">${en ? 'Original work' : '原创内容'}</a>
<a class="bw-btn" href="#risk">${en ? 'Risk register' : '风险登记'}</a>
</nav>

<section class="bw-card">
<h2>${t.noticeH}</h2>
<div class="cp-stats">${t.stats.map((s) => `<div class="cp-stat">${esc(s)}</div>`).join('')}</div>
${t.noticeBody.map((p) => `<p class="bw-sub" style="margin:.65em 0 0">${esc(p)}</p>`).join('')}
<p class="bw-note">${en ? 'Full texts:' : '完整文本：'} <a href="https://github.com/speai/local-llm-quantization-benchmark/blob/main/docs/LICENSE-DATA.md" rel="noopener" target="_blank">LICENSE-DATA.md</a> · <a href="https://github.com/speai/local-llm-quantization-benchmark/blob/main/docs/LICENSE" rel="noopener" target="_blank">LICENSE</a> · <a href="https://github.com/speai/local-llm-quantization-benchmark/blob/main/docs/data/rights-ledger.json" rel="noopener" target="_blank">rights-ledger.json</a> · <a href="/${en ? 'en/' : ''}benchmark/#ledger">${en ? 'verification log' : '差异与核验记录'}</a></p>
</section>

<section class="bw-card" id="official">
<h2>${t.secOfficial}</h2>
<p class="bw-scrollhint">${en ? '← Swipe left or right to view the full table →' : '← 左右滑动查看完整表格 →'}</p>
<div class="bw-tblwrap"><table class="bw-tbl bw-ledger cp-tbl"><colgroup><col style="width:160px"><col style="width:150px"><col style="width:160px"><col style="width:270px"><col style="width:320px"></colgroup><thead>${t.thOfficial}</thead><tbody>${offRows}</tbody></table></div>
</section>

<section class="bw-card" id="fidelity">
<h2>${t.secFidelity}</h2>
<p class="bw-scrollhint">${en ? '← Swipe left or right to view the full table →' : '← 左右滑动查看完整表格 →'}</p>
<div class="bw-tblwrap"><table class="bw-tbl bw-ledger cp-tbl"><colgroup><col style="width:160px"><col style="width:105px"><col style="width:150px"><col style="width:130px"><col style="width:215px"><col style="width:300px"></colgroup><thead>${t.thFidelity}</thead><tbody>${fidRows}</tbody></table></div>
</section>

<section class="bw-card" id="same-size">
<h2>${t.secSameSize}</h2>
<p class="bw-scrollhint">${en ? '← Swipe left or right to view the full table →' : '← 左右滑动查看完整表格 →'}</p>
<div class="bw-tblwrap"><table class="bw-tbl bw-ledger cp-tbl"><colgroup><col style="width:160px"><col style="width:105px"><col style="width:150px"><col style="width:130px"><col style="width:215px"><col style="width:300px"></colgroup><thead>${t.thSameSize}</thead><tbody>${sameRows}</tbody></table></div>
</section>

<section class="bw-card" id="models">
<h2>${t.secModels}</h2>
<p class="bw-scrollhint">${en ? '← Swipe left or right to view the full table →' : '← 左右滑动查看完整表格 →'}</p>
<div class="bw-tblwrap"><table class="bw-tbl bw-ledger cp-tbl"><colgroup><col style="width:130px"><col style="width:150px"><col style="width:170px"><col style="width:140px"><col style="width:120px"><col style="width:350px"></colgroup><thead>${t.thModels}</thead><tbody>${modelRows}</tbody></table></div>
</section>

<section class="bw-card" id="original">
<h2>${t.secOriginal}</h2>
<div class="cp-grid">
<div class="cp-box"><b>${t.codeScope}</b><p>${esc(L.originalWork.code.scope[lang])}</p>${ext(L.originalWork.code.licenseUrl, 'MIT')}</div>
<div class="cp-box"><b>${t.contentScope}</b><p>${esc(L.originalWork.originalContent.scope[lang])}</p>${ext(L.originalWork.originalContent.licenseUrl, 'CC BY 4.0')}</div>
<div class="cp-box"><b>${t.exclusions}</b><p>${esc(L.originalWork.originalContent.exclusions[lang])}</p></div>
<div class="cp-box"><b>${t.brand}</b><p>${esc(L.originalWork.brandAssets[lang])}</p></div>
</div>
<div class="cp-box" style="margin-top:.8em"><b>${t.benchNames}</b><p>${esc(L.benchmarkNames[lang])}</p></div>
</section>

<section class="bw-card" id="risk">
<h2>${t.secRisk}</h2>
<p class="bw-scrollhint">${en ? '← Swipe left or right to view the full table →' : '← 左右滑动查看完整表格 →'}</p>
<div class="bw-tblwrap"><table class="bw-tbl bw-ledger cp-tbl"><colgroup><col style="width:44px"><col style="width:150px"><col style="width:100px"><col style="width:340px"><col style="width:426px"></colgroup><thead>${t.thRisk}</thead><tbody>${riskRows}</tbody></table></div>
<p class="bw-note">${esc(L.disclaimer[lang])}</p>
<p class="bw-sub" style="margin:.6em 0 0"><a href="${attr(L.corrections.url)}" rel="noopener" target="_blank">${t.contact} ↗</a></p>
</section>
</main>`;
  const html = page(lang, { rel: en ? 'en/index.html' : 'index.html', title: t.title, desc: t.desc, main });
  write(en ? 'en/compliance/index.html' : 'compliance/index.html', html);
}
console.log(`compliance pages built: zh + en · ${L.officialScoreSources.length} official sources · ${L.fidelitySources.length} fidelity sources · ${(L.sameSizeSources || []).length} same-size sources · ${L.models.length} models · ${L.riskRegister.length} risks`);