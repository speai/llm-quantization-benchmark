#!/usr/bin/env node
/**
 * build_readme.mjs — 图优先的 GitHub 仓库首页 README：
 *   ../README.md（英文，仓库根）与 README.zh.md（中文，docs/）
 *
 * 说明、公式、来源台账、逐档明细全部链接到在线站点；README 只保留：
 * 2 张主图 + 每项基准小图（每张点进独立页）+ 少量入口链接。
 * 用法：node tools/build_readme.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeComposites } from './compute.mjs';

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = path.resolve(SITE_ROOT, '..');
const data = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'data/matrix4d.json'), 'utf8'));
const NB = data.benchmarks.length;
const NM = data.models.length;
const NT = data.tiers.length;
const NDISC = (data.verification && data.verification.discrepancies ? data.verification.discrepancies.length : 0);
const CHECKED = data.dataChecked;
const REFQ = data.composite.unifiedRef.q;
const REF_FLASH_Q = (data.composite.unifiedRef.qByModel && data.composite.unifiedRef.qByModel['Qwen3.8-Flash-Next']) || REFQ;
const REF_LABEL = REF_FLASH_Q !== REFQ ? `${REFQ} (Flash-Next: ${REF_FLASH_Q})` : REFQ;
const REF_LABEL_ZH = REF_FLASH_Q !== REFQ ? `${REFQ}（Flash-Next 为 ${REF_FLASH_Q}）` : REFQ;
const PRED = 'https://github.com/lifeidle/llm-quant-benchmarks';
const SLUG = {
  tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents',
  work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography',
  video: 'videoindex', brief: 'aa-briefcase', gdp: 'gdp-pdf', tbs: 'terminal-bench-science', hle: 'hle-diamond',
  critpt: 'critpt-v2', mmmu: 'mmmu-pro', omni_acc: 'aa-omniscience-accuracy', omni_nh: 'aa-omniscience-non-hallucination',
  mlcr: 'mlcr-aa', osworld: 'osworld-v2-1', ale: 'agents-last-exam-v1-1', videomme: 'videomme-v2', omnigaia: 'omnilingual-gaia',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ZH = 'https://quant.specul.com/';
const EN = 'https://quant.specul.com/en/';

const meta = {
  en: {
    out: path.join(REPO_ROOT, 'README.md'),
    img: 'docs/assets',
    site: EN,
    licenseData: 'docs/LICENSE-DATA.md',
    licenseCode: 'docs/LICENSE',
    dataFile: 'docs/data/matrix4d.json',
    toolsDir: 'docs/tools/',
    page: (slug) => `${EN}benchmark/${slug}.html`,
    title: 'LLM Quantization Benchmark',
    subtitle: `Find the highest-quality quantization at the same size · official original-weight score × quantization fidelity = estimated score · ${NM} models / ${NT} tiers / ${NB} benchmarks / 4 use cases`,
    badges: [
      ['Live site', 'quant.specul.com', '4c6ef5', EN],
      ['Benchmark column', `${NB} pages`, '0ca678', `${EN}benchmark/`],
      ['Source ledger', `checked ${CHECKED.replace(/-/g, '.')}`, 'e8590c', `${EN}benchmark/#ledger`],
      ['Same-size bands', `${data.sameSize ? data.sameSize.models.reduce((a, m) => a + m.bands.length, 0) : 0}`, '0ca678', '#same-size'],
      ['Models', String(NM), '1c7ed6', '#lead-chart'],
      ['Quant tiers', String(NT), '7048e8', '#size-composite'],
      ['Data', 'Original CC BY 4.0', '868e96', 'docs/LICENSE-DATA.md'],
    ],
    topLinks: `English · [简体中文](docs/README.zh.md) · [Live site](${EN}) · [Chinese site](${ZH}) · [Benchmark column](${EN}benchmark/) · [Source ledger](${EN}benchmark/#ledger) · [Rights ledger](${EN}compliance/) · [GitHub](https://github.com/speai/local-llm-quantization-benchmark)`,
    tags: '`GGUF` `quantization` `quantization-benchmark` `same-size-quantization` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5`',
    sameId: 'same-size',
    sameH: 'Best quantization at the same size',
    sameAlt: 'Same-size highest-quality quantization picks across the 5 flagship models and 24 size bands',
    sameCap: `How to read: lock a size band, then read the pick and its evidence type (green = head-to-head same protocol; orange = cross-panel / co-leaders; blue = publisher panel / QAT). Cross-protocol values are shown as ties or reference only, never subtracted directly. STQ uses a 417-conversation BF16 token panel and needs the Basalt engine (not GGUF), so it is listed as a co-leader only. Click the chart for full evidence, comparisons, licences and sources on the [live site](${EN}#same-size).`,
    leadId: 'lead-chart',
    leadH: `Lead chart · ${NM} models × ${NB} benchmarks`,
    leadAlt: `${NM}-model ${NB}-benchmark composite selection overview at unified Unsloth 2-bit tiers (${REFQ}; Flash-Next ${REF_FLASH_Q})`,
    leadCap: `Click the chart to open the interactive site · [Open the ${NB} benchmark pages](${EN}benchmark/) · [Source ledger](${EN}benchmark/#ledger)`,
    scatterId: 'size-composite',
    scatterH: 'Size × estimated composite',
    scatterAlt: `${NT} quantization tiers across ${NM} models: size GB (log) × estimated composite score`,
    scatterCap: 'Click the chart to open the live matrix and lock any tier.',
    smallH: `${NB} benchmarks · small charts`,
    smallLead: `Each small chart uses the unified Unsloth 2-bit tier (**\`${REFQ}\`**, Flash-Next **\`${REF_FLASH_Q}\`**): bar = estimated score ÷ the benchmark's top official score (= 100), grouped by the four use cases used in the composite. Click any chart to open its standalone page for parameters, all ${NT} tier rows and official sources. Missing official scores stay blank, never zero-filled.`,
    exploreH: 'Explore',
    explore: `- **[Interactive matrix](${EN})** — switch benchmark / model, apply 4D filters and lock any tier.\n- **[Benchmark column](${EN}benchmark/)** — ${NB} standalone pages, VRAM matrix, commonality and the [source ledger](${EN}benchmark/#ledger).\n- **[Data sources & verification](${EN}benchmark/#ledger)** — every official score and fidelity panel traced to its publisher URL; checked ${CHECKED}; ${NDISC} discrepancy notes.\n- **[Rights ledger](${EN}compliance/)** — per-source licence, copyright, usage boundaries and risk register (${data.counts.officialScores} official values from 3 model cards; 9 third-party-only cells removed).\n- **[Raw dataset](docs/data/matrix4d.json)** · [Rights JSON](docs/data/rights-ledger.json) · [Scripts](docs/tools/) · [Data licence](docs/LICENSE-DATA.md) · [Code](docs/LICENSE).`,
    methodH: 'Read the chart correctly',
    method: `- **Estimated score(M, Q, T) = official score(M, T) × fidelity(Q) ÷ 100.**\n- **Scores:** all ${data.counts.officialScores} official values come from three official model cards — Qwen4-35B-A3B (Qwen, 36 values), Muse Glimmer 1.5 (Meta, 29 values) and Mistral 5 Nano 95B (Mistral AI, 21 values). Nine third-party-only values were removed; blanks are never zero-filled.\n- **Composite:** ${NB} benchmarks grouped into 4 use cases; each normalised to top official = 100, averaged within each use case, then equal-weight across 4 use cases. Coverage: Qwen4 24/24 · 27B 21/24 · Flash-Next 18/24 · Muse 14/24 · Nano 9/24 († = partial).\n- **Directional only:** panels differ across publishers (downstream accuracy retention vs Top-1 agreement), so never cite as measured scores. [Method, licences & ${NDISC} discrepancy notes](${EN}benchmark/#ledger) · [Rights](${EN}compliance/).`,
    modelsH: 'Models & updates',
    modelsLine: data.models.map((m) => m.name).join(' · '),
    update: `Data checked **${CHECKED}** · This repo continues [lifeidle/llm-quant-benchmarks](${PRED}) (same author); since ${CHECKED}, model, benchmark, tier and source-ledger updates land here.`,
  },
  zh: {
    out: path.join(SITE_ROOT, 'README.zh.md'),
    img: 'assets',
    site: ZH,
    licenseData: 'LICENSE-DATA.md',
    licenseCode: 'LICENSE',
    dataFile: 'data/matrix4d.json',
    toolsDir: 'tools/',
    page: (slug) => `${ZH}benchmark/${slug}.html`,
    title: 'LLM Quantization Benchmark',
    subtitle: `在每个主打模型的相同体积下找最高质量量化 · 官方原权重分 × 量化保真度 = 估算分 · ${NM} 模型 / ${NT} 个量化档 / ${NB} 项基准 / 4 类使用场景`,
    badges: [
      ['Live site', 'quant.specul.com', '4c6ef5', ZH],
      ['Benchmark pages', `${NB} pages`, '0ca678', `${ZH}benchmark/`],
      ['Source ledger', `checked ${CHECKED.replace(/-/g, '.')}`, 'e8590c', `${ZH}benchmark/#ledger`],
      ['同尺寸档位', `${data.sameSize ? data.sameSize.models.reduce((a, m) => a + m.bands.length, 0) : 0}`, '0ca678', '#same-size'],
      ['Models', String(NM), '1c7ed6', '#lead-chart'],
      ['Quant tiers', String(NT), '7048e8', '#size-composite'],
      ['Data', 'Original CC BY 4.0', '868e96', 'LICENSE-DATA.md'],
    ],
    topLinks: `[English](../README.md) · 简体中文 · [在线站](${ZH}) · [英文站](${EN}) · [基准专栏](${ZH}benchmark/) · [来源台账](${ZH}benchmark/#ledger) · [版权台账](${ZH}compliance/) · [GitHub](https://github.com/speai/local-llm-quantization-benchmark)`,
    tags: '`GGUF` `量化` `量化基准` `同尺寸最优量化` `llm-quantization-benchmark` `llm-quant-benchmarks` `本地部署` `模型选型` `保真度` `Qwen4` `Muse-Glimmer` `Mistral-5`',
    sameId: 'same-size',
    sameH: '同尺寸最高质量量化',
    sameAlt: '5 个主打模型、24 个尺寸带的同尺寸最高质量量化首选',
    sameCap: `读图：先锁定体积档位，再看该档首选与证据类型（绿 = 同协议头对头；橙 = 跨口径 / 并列候选；蓝 = 发布方面板 / QAT 路线）；跨口径只列并列或参考，不直接相减。STQ 为 417 段对话 BF16 token 口径且需 Basalt 引擎（非 GGUF），因此只列为同尺寸并列候选。点击图片进入[在线站看完整证据、对比与来源](${ZH}#same-size)。`,
    leadId: 'lead-chart',
    leadH: `首图 · ${NM} 模型 × ${NB} 项基准综合总览`,
    leadAlt: `${NM} 模型 ${NB} 项基准综合选型总览，统一 Unsloth 2-bit 动态档（${REFQ}；Flash-Next 为 ${REF_FLASH_Q}）`,
    leadCap: `点图进入在线交互版 · [打开 ${NB} 项基准独立页](${ZH}benchmark/) · [来源台账](${ZH}benchmark/#ledger)`,
    scatterId: 'size-composite',
    scatterH: '体积 × 综合估算分',
    scatterAlt: `${NM} 个模型 ${NT} 个量化档：体积 GB（对数轴）× 综合估算分`,
    scatterCap: '点图进入在线矩阵，点任意圆点锁定该档位明细。',
    smallH: `${NB} 项基准 · 小图一览`,
    smallLead: `每张小图统一用 Unsloth 2-bit 动态档（**\`${REFQ}\`**；**Flash-Next 为 \`${REF_FLASH_Q}\`**）：柱长 = 估算分 ÷ 该基准最高官方分（= 100），按综合分使用的 4 类场景分组。点任意小图进入对应基准独立页，查看参数细节、全部 ${NT} 档明细与官方来源。官方未公布的项留空，不补零。`,
    exploreH: '入口',
    explore: `- **[在线交互首页](${ZH})** — 切换基准任务 / 模型，4D 筛选并锁定任意量化档。\n- **[基准专栏](${ZH}benchmark/)** — ${NB} 项独立页、显存矩阵、机构共同性与[来源台账](${ZH}benchmark/#ledger)。\n- **[数据来源与核验](${ZH}benchmark/#ledger)** — 每个官方分与保真度面板逐条对应发布方 URL；核验日 ${CHECKED}；含 ${NDISC} 条差异记录。\n- **[数据来源、许可与版权台账](${ZH}compliance/)** — 逐来源许可、版权声明、使用边界与风险登记；官方分全部来自 Qwen / Meta / Mistral 官方模型卡（${data.counts.officialScores} 个值），已移除 9 个仅见第三方页面的数值。\n- **[原始数据](data/matrix4d.json)** · [版权台账 JSON](data/rights-ledger.json) · [构建脚本](tools/) · [数据许可](LICENSE-DATA.md) · [代码许可](LICENSE)。`,
    methodH: '读图口径',
    method: `- **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100。**\n- **官方分来源**：全部 ${data.counts.officialScores} 个值来自三份官方模型卡——Qwen4-35B-A3B 官方卡（Qwen 官方，三款 Qwen 模型共 36 个值）、Muse Glimmer 1.5 官方卡（Meta 官方，29 个值）、Mistral 5 Nano 95B 官方卡（Mistral AI 官方，21 个值）。原仅见第三方评测页/镜像的 9 个数值已移除以符合转载许可；空白不补零。\n- **场景综合分**：${NB} 项基准按使用目的分为 4 类场景；每项以最高官方分 = 100 归一化，场景内对已公布项等权平均，综合分 = 4 个场景分等权平均。覆盖：Qwen4 24/24 · 27B 21/24 · Flash-Next 18/24 · Muse 14/24 · Nano 9/24；部分覆盖模型标 †。\n- **只判方向**：各发布方面板不同（下游任务保持率 / Top-1 一致率），不引用绝对分。 [查看完整方法、许可与 ${NDISC} 条差异记录](${ZH}benchmark/#ledger) · [版权台账](${ZH}compliance/)。`,
    modelsH: '模型与更新',
    modelsLine: data.models.map((m) => m.name).join(' · '),
    update: `数据核验 **${CHECKED}** · 本仓接续 [lifeidle/llm-quant-benchmarks](${PRED})（同一作者）；自 ${CHECKED} 起，模型、基准、量化档与来源台账均在本仓更新。`,
  },
};

function picture(m, lang, slug, alt) {
  const dark = `${m.img}/bench/${lang}-dark/${slug}.png`;
  const light = `${m.img}/bench/${lang}-light/${slug}.png`;
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}"><source media="(prefers-color-scheme: light)" srcset="${light}"><img src="${light}" alt="${esc(alt)}" width="100%"></picture>`;
}

function thumbTable(m, lang) {
  const cell = (b) => {
    const slug = SLUG[b.key];
    const alt = `${b.name} · ${lang === 'zh' ? '小图' : 'chart'}`;
    return `<td align="center" width="50%">\n<a href="${m.page(slug)}">${picture(m, lang, slug, alt)}</a>\n</td>`;
  };
  let rows = '';
  const topics = (data.composite && data.composite.topics) || [];
  const assigned = new Set();
  for (const t of topics) {
    const items = t.items.map((k) => data.benchmarks.find((b) => b.key === k)).filter(Boolean);
    items.forEach((b) => assigned.add(b.key));
    rows += `<tr>\n<td colspan="2" align="left"><b>${esc(t.name[lang])} · ${items.length}</b></td>\n</tr>\n`;
    for (let i = 0; i < items.length; i += 2) rows += `<tr>\n${cell(items[i])}\n${items[i + 1] ? cell(items[i + 1]) : '<td></td>'}\n</tr>\n`;
  }
  const rest = data.benchmarks.filter((b) => !assigned.has(b.key));
  for (let i = 0; i < rest.length; i += 2) rows += `<tr>\n${cell(rest[i])}\n${rest[i + 1] ? cell(rest[i + 1]) : '<td></td>'}\n</tr>\n`;
  return `<table>\n${rows}</table>`;
}

function build(m, lang) {
  const ovD = `${m.img}/overview${lang === 'en' ? '-en' : ''}-dark.png`;
  const ovL = `${m.img}/overview${lang === 'en' ? '-en' : ''}.png`;
  const scD = `${m.img}/overview-scatter${lang === 'en' ? '-en' : ''}-dark.png`;
  const scL = `${m.img}/overview-scatter${lang === 'en' ? '-en' : ''}.png`;
  const ssD = `${m.img}/same-size${lang === 'en' ? '-en' : ''}-dark.png`;
  const ssL = `${m.img}/same-size${lang === 'en' ? '-en' : ''}.png`;
  const badgeStr = m.badges.map(([label, msg, color, link]) => {
    const l = encodeURIComponent(label).replace(/%20/g, '%20');
    const v = encodeURIComponent(msg).replace(/%20/g, '%20');
    return `[![${label}](https://img.shields.io/badge/${l}-${v}-${color}?style=flat-square)](${link})`;
  }).join(' ');

  return `<div align="center">

# ${m.title}

**${m.subtitle}**

${badgeStr}

${m.topLinks}

</div>

${m.tags}

---

<a id="${m.sameId}"></a>
## ${m.sameH}

<p align="center">
<a href="${m.site}#same-size"><picture><source media="(prefers-color-scheme: dark)" srcset="${ssD}"><source media="(prefers-color-scheme: light)" srcset="${ssL}"><img src="${ssL}" alt="${esc(m.sameAlt)}" width="100%"></picture></a>
</p>

${m.sameCap}

<a id="${m.leadId}"></a>
## ${m.leadH}

<p align="center">
<a href="${m.site}"><picture><source media="(prefers-color-scheme: dark)" srcset="${ovD}"><source media="(prefers-color-scheme: light)" srcset="${ovL}"><img src="${ovL}" alt="${esc(m.leadAlt)}" width="100%"></picture></a>
</p>

${m.leadCap}

<a id="${m.scatterId}"></a>
## ${m.scatterH}

<p align="center">
<a href="${m.site}"><picture><source media="(prefers-color-scheme: dark)" srcset="${scD}"><source media="(prefers-color-scheme: light)" srcset="${scL}"><img src="${scL}" alt="${esc(m.scatterAlt)}" width="100%"></picture></a>
</p>

${m.scatterCap}

## ${m.smallH}

${m.smallLead}

${thumbTable(m, lang)}

## ${m.exploreH}

${m.explore}

## ${m.methodH}

${m.method}

## ${m.modelsH}

${m.modelsLine}

${m.update}
`;
}

const en = build(meta.en, 'en');
const zh = build(meta.zh, 'zh');
fs.writeFileSync(meta.en.out, en);
fs.writeFileSync(meta.zh.out, zh);
console.log('wrote', path.relative(REPO_ROOT, meta.en.out), (en.length / 1024).toFixed(1) + ' KB');
console.log('wrote', path.relative(REPO_ROOT, meta.zh.out), (zh.length / 1024).toFixed(1) + ' KB');