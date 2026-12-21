#!/usr/bin/env node
/**
 * build_readme.mjs — 由 data/matrix4d.json 生成 README.md（英）与 README.zh.md（中）。
 * 数值表格、综合分、结论句、来源台账与核验记录全部从数据生成，避免手写数字与数据脱节。
 *
 * 用法：node tools/build_readme.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeComposites, unifiedRefTier, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/matrix4d.json'), 'utf8'));
const comp = computeComposites(data);
const NB = data.benchmarks.length;
const NM = data.models.length;
const SITE = 'https://quant.specul.com/';
const REPO_URL = data.repo;
const REPO_SHORT = 'speai/llm-quantization-benchmark';
const PRED = 'https://github.com/lifeidle/llm-quant-benchmarks';
const REFQ = data.composite.unifiedRef.q;
const SLUG = { tb: 'terminal-bench', ds: 'deepswe', fc: 'frontiercode', nl: 'nl2repo', apex: 'apex-agents', work: 'work360', auto: 'automationbench', health: 'healthbench', gpqa: 'gpqa', chart: 'chartography', video: 'videoindex', brief: 'aa-briefcase' };

const mod = (name) => data.models.find((m) => m.name === name);
const sn = (name) => (mod(name) || {}).short || name;
const fmt1 = (v) => v.toFixed(1);
const fmt2 = (v) => v.toFixed(2) + '%';
const pick = (name) => unifiedRefTier(data, name);
const estOf = (name) => comp.models[name].compRaw * pick(name).fidelity / 100;
const comp3Of = (name) => comp.models[name].comp3Raw * pick(name).fidelity / 100;
const model = (name) => ({ name, m: mod(name), c: comp.models[name], r: pick(name), est: estOf(name), est3: comp3Of(name), cov: comp.models[name].cov });

const fullNames = data.models.filter((m) => comp.models[m.name].full).map((m) => m.name);
const partialNames = data.models.filter((m) => !comp.models[m.name].full).map((m) => m.name);
const fullRanked = fullNames.map(model).sort((a, b) => b.est - a.est);
const partialRanked = partialNames.map(model).sort((a, b) => b.est - a.est);
const commonRanked = data.models.map((m) => model(m.name)).sort((a, b) => b.est3 - a.est3);
const fullByComp = fullNames.map(model).sort((a, b) => b.c.comp - a.c.comp);
const allMinGb = Math.min(...data.tiers.map((t) => t.gb));
const allMaxGb = Math.max(...data.tiers.map((t) => t.gb));
const pickSizes = data.models.map((m) => pick(m.name).gb);
const pickMinGb = Math.min(...pickSizes), pickMaxGb = Math.max(...pickSizes);
const officialCount = data.models.reduce((n, m) => n + data.benchmarks.filter((b) => officialOf(m, b) != null).length, 0);
const panelIds = [...new Set(data.tiers.map((t) => t.panel))];
const panels = panelIds.map((id) => {
  const ts = data.tiers.filter((t) => t.panel === id);
  const meta = (data.panelMeta || {})[id] || {};
  const urls = [...new Set(ts.map((t) => t.source).filter((u) => /^https?:\/\//.test(u || '')))];
  return { id, model: ts[0].model, count: ts.length, meta, urls };
});
const srcLink = (url, label) => `[${label}](${url})`;

/* ---------------- tables ---------------- */
function refTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? `| 模型 | 综合分（12 项） | 统一档 ${REFQ} | 体积 GB | 保真度 | 估算综合分 |\n|---|---:|---|---:|---:|---:|`
    : `| Model | Composite (12 items) | Unified tier ${REFQ} | Size GB | Fidelity | Est. composite |\n|---|---:|---|---:|---:|---:|`;
  const rows = fullRanked.map((x) => `| ${sn(x.name)} | ${fmt1(x.c.comp)} | ${x.r.q} | ${x.r.gb} | ${fmt2(x.r.fidelity)} | **${fmt1(x.est)}** |`);
  return head + '\n' + rows.join('\n');
}
function partialRefTable(lang) {
  const zh = lang === 'zh';
  const head2 = zh
    ? `| 模型 † | 覆盖 | 综合分（已公布项） | 统一档 ${REFQ} | 体积 GB | 保真度 | 估算综合分 |\n|---|---:|---:|---|---:|---:|---:|`
    : `| Model † | Coverage | Composite (reported items) | Unified tier ${REFQ} | Size GB | Fidelity | Est. composite |\n|---|---:|---:|---|---:|---:|---:|`;
  const rows2 = partialRanked.map((x) => `| ${sn(x.name)} † | ${x.c.cov}/${NB} | ${fmt1(x.c.comp)} | ${x.r.q} | ${x.r.gb} | ${fmt2(x.r.fidelity)} | **${fmt1(x.est)}** |`);
  return head2 + '\n' + rows2.join('\n');
}

function officialTable(lang) {
  const zh = lang === 'zh';
  const cols = data.models.map((m) => sn(m.name));
  const head = (zh ? '| 基准 | ' : '| Benchmark | ') + cols.join(' | ') + ' |';
  const sep = '|---|' + cols.map(() => '---:|').join('');
  const rows = data.benchmarks.map((b) => {
    const cells = data.models.map((m) => {
      const v = officialOf(m, b);
      return v == null ? '—' : String(v);
    });
    return `| ${b.name} | ${cells.join(' | ')} |`;
  });
  const compRow = '| ' + (zh ? '**综合分（覆盖）**' : '**Composite (coverage)**') + ' | ' + data.models.map((m) => `**${fmt1(comp.models[m.name].comp)}** (${comp.models[m.name].cov}/${NB})`).join(' | ') + ' |';
  return head + '\n' + sep + '\n' + rows.join('\n') + '\n' + compRow;
}

/* ---------------- source ledger tables ---------------- */
function officialSourcesTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? `| 模型 | 发布方 / 许可 | 官方原权重分来源 | 核验备注 |\n|---|---|---|---|`
    : `| Model | Publisher / license | Official-score source | Verification note |\n|---|---|---|---|`;
  const rows = data.models.map((m) => {
    const lbl = (m.officialLabel || {})[lang] || (m.officialLabel || {}).zh || 'source';
    const links = [srcLink(m.officialSource, lbl)];
    if (m.officialPrimary && m.officialPrimary !== m.officialSource) links.push(srcLink(m.officialPrimary, zh ? '原始页 ↗' : 'primary page ↗'));
    const note = (m.officialNote || {})[lang] || '';
    const lic = zh ? `${m.org || ''} · ${m.license || ''}` : `${m.org || ''} · ${m.license || ''}`;
    return `| **${sn(m.name)}**<br>${m.name} | ${lic} | ${links.join('<br>')} | ${note} |`;
  });
  return head + '\n' + rows.join('\n');
}

function benchmarkLedgerTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? `| 基准 | 衡量什么 | 口径 | 官方原分覆盖 | 官方来源 |\n|---|---|---|---:|---|`
    : `| Benchmark | What it measures | Scale | Official coverage | Official source(s) |\n|---|---|---|---:|---|`;
  const rows = data.benchmarks.map((b) => {
    const base = zh ? `${SITE}benchmark/${SLUG[b.key]}.html` : `${SITE}en/benchmark/${SLUG[b.key]}.html`;
    const links = (b.sources || []).map((s) => srcLink(s.url, (s.label || {})[lang] || s.url)).join('<br>');
    const cov = data.models.filter((m) => officialOf(m, b) != null).length;
    const desc = (b.desc || {})[lang] || '';
    const proto = (b.protocol || {})[lang] || '';
    return `| [${b.name}](${base}) | ${desc} | ${proto} | ${cov}/${NM} | ${links} |`;
  });
  return head + '\n' + rows.join('\n');
}

function panelLedgerTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? `| 模型 | 保真度面板（panel） | 档数 | 口径层级 | 来源 |\n|---|---|---:|---|---|`
    : `| Model | Fidelity panel | Tiers | Fidelity layer | Source |\n|---|---|---:|---|---|`;
  const loc = (obj, lang) => (obj ? (obj[lang] || obj.zh || obj.en || '') : '');
  const rows = panels.map((p) => {
    const label = loc(p.meta.label, lang) || p.id;
    const layer = loc(p.meta.fidelityClass, lang);
    const note = loc(p.meta.note, lang);
    const links = p.urls.map((u) => {
      const host = u.replace(/^https?:\/\//, '').split('/').slice(0, 2).join('/');
      return srcLink(u, host + ' ↗');
    }).join('<br>');
    return `| ${sn(p.model)} | ${label}${note ? `<br><sub>${note}</sub>` : ''} | ${p.count} | ${layer} | ${links} |`;
  });
  return head + '\n' + rows.join('\n');
}

function verificationList(lang) {
  const zh = lang === 'zh';
  return data.verification.discrepancies.map((d) => {
    const title = d.title[lang] || d.title.zh;
    const body = d.body[lang] || d.body.zh;
    const link = d.url ? ` ${srcLink(d.url, zh ? '来源页 ↗' : 'source ↗')}` : '';
    return `- **${title}**：${body}${link}`;
  }).join('\n').replace(/：/g, zh ? '：' : ': ');
}

function benchmarkColumnLinks(lang) {
  const zh = lang === 'zh';
  const base = zh ? `${SITE}benchmark/` : `${SITE}en/benchmark/`;
  return data.benchmarks.map((b) => `[${b.name}](${base}${SLUG[b.key]}.html)`).join(' · ');
}

/* ---------------- insights ---------------- */
function insights(lang) {
  const zh = lang === 'zh';
  const topComp = fullByComp[0];
  const topEst = fullRanked[0];
  const flash = model('Qwen3.8-Flash-Next'), q4 = model('Qwen4-35B-A3B');
  const muse = model('Muse Glimmer 1.5-30B'), nano = model('Mistral 5 Nano 95B');
  if (zh) {
    return [
      `- **12 项全量综合（${fullNames.length} 款满覆盖）**：${sn(topComp.name)} 综合分最高（${fmt1(topComp.c.comp)}），但在统一档 ${REFQ} 下保真度 ${fmt2(topComp.r.fidelity)}（${topComp.r.gb}GB）→ 估算综合分 ${fmt1(topComp.est)}；${sn(topEst.name)} 综合分 ${fmt1(topEst.c.comp)}，同档保真度 ${fmt2(topEst.r.fidelity)}（${topEst.r.gb}GB）→ 估算 ${fmt1(topEst.est)}，是 12/12 模型中统一档估算最高。`,
      `- **统一对照档的代价**：同为 Unsloth ${REFQ}，${sn(flash.name)} ${flash.r.gb}GB 保真度只有 ${fmt2(flash.r.fidelity)} → 估算 ${fmt1(flash.est)}；${sn(q4.name)} ${q4.r.gb}GB 保真度 ${fmt2(q4.r.fidelity)} → 估算 ${fmt1(q4.est)}。大模型在低比特档的损失更明显，选型不能只看满血综合分。`,
      `- **Muse Glimmer 1.5-30B（${muse.c.cov}/${NB} 部分覆盖）**：已公布项综合分 ${fmt1(muse.c.comp)}；统一档 ${muse.r.q} ${muse.r.gb}GB（保真度 ${fmt2(muse.r.fidelity)}）→ 部分综合估算 ${fmt1(muse.est)}。只按已公布项平均，缺 ${NB - muse.c.cov} 项官方分，不与 12/12 模型直接横比。`,
      `- **Mistral 5 Nano 95B（${nano.c.cov}/${NB} 部分覆盖）**：已公布项综合分 ${fmt1(nano.c.comp)}；统一档 ${nano.r.q} ${nano.r.gb}GB（保真度 ${fmt2(nano.r.fidelity)}）→ 部分综合估算 ${fmt1(nano.est)}。覆盖仅 ${nano.c.cov} 项，只作方向参考。`,
      `- **体积跨度**：收录 ${data.counts.tiers} 档覆盖 ${allMinGb}–${allMaxGb}GB；统一对照档 ${REFQ} 下最小是 ${sn(q4.name)} ${q4.r.gb}GB、最大是 ${sn(flash.name)} ${flash.r.gb}GB。`,
    ].join('\n');
  }
  return [
    `- **Full 12-item composite (${fullNames.length} full-coverage models)**: ${sn(topComp.name)} has the highest composite (${fmt1(topComp.c.comp)}), but at the unified tier ${REFQ} its fidelity is ${fmt2(topComp.r.fidelity)} (${topComp.r.gb}GB) → estimated composite ${fmt1(topComp.est)}; ${sn(topEst.name)} has composite ${fmt1(topEst.c.comp)} with tier fidelity ${fmt2(topEst.r.fidelity)} (${topEst.r.gb}GB) → estimated ${fmt1(topEst.est)}, the highest unified-tier estimate among 12/12 models.`,
    `- **The cost of a common tier**: at the same Unsloth ${REFQ}, ${sn(flash.name)} is ${flash.r.gb}GB with only ${fmt2(flash.r.fidelity)} fidelity → estimated ${fmt1(flash.est)}; ${sn(q4.name)} is ${q4.r.gb}GB with ${fmt2(q4.r.fidelity)} → estimated ${fmt1(q4.est)}. Low-bit loss is heavier for large models, so full-precision composite alone does not decide selection.`,
    `- **Muse Glimmer 1.5-30B (${muse.c.cov}/${NB} partial coverage)**: composite over reported items ${fmt1(muse.c.comp)}; unified tier ${muse.r.q} ${muse.r.gb}GB (fidelity ${fmt2(muse.r.fidelity)}) → partial estimated composite ${fmt1(muse.est)}. Averaged over reported items only; ${NB - muse.c.cov} benchmarks are unreported, so it is not directly comparable with 12/12 models.`,
    `- **Mistral 5 Nano 95B (${nano.c.cov}/${NB} partial coverage)**: composite over reported items ${fmt1(nano.c.comp)}; unified tier ${nano.r.q} ${nano.r.gb}GB (fidelity ${fmt2(nano.r.fidelity)}) → partial estimated composite ${fmt1(nano.est)}. Only ${nano.c.cov} items reported — direction only.`,
    `- **Size span**: the ${data.counts.tiers} tiers cover ${allMinGb}–${allMaxGb}GB; at the unified tier ${REFQ} the smallest is ${sn(q4.name)} ${q4.r.gb}GB and the largest is ${sn(flash.name)} ${flash.r.gb}GB.`,
  ].join('\n');
}

const commonLine = (zh) => commonRanked.map((x) => `${sn(x.name)} ${fmt1(x.est3)}`).join(' · ');
const refLine = (zh) => data.models.map((m) => `${sn(m.name)} ${pick(m.name).gb}GB (${fmt2(pick(m.name).fidelity)})`).join(' · ');
const counts = data.counts;
const facets = data.facets;
const nProto = facets.protocol.length;
const commonNames = data.composite.common.map((k) => data.benchmarks.find((b) => b.key === k).name).join(' / ');

/* ---------------- README.zh.md ---------------- */
const zh = `<div align="center">

# LLM Quantization Benchmark

**官方原模型分 × 量化保真度 = 估算分 · ${counts.models} 模型 / ${counts.tiers} 档 / ${NB} 项基准**

[![Live site](https://img.shields.io/badge/Live%20site-quant.specul.com-4c6ef5?style=flat-square)](${SITE})
[![Benchmark column](https://img.shields.io/badge/Benchmark%20column-12%20pages-0ca678?style=flat-square)](${SITE}benchmark/)
[![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026--12--21-e8590c?style=flat-square)](${SITE}benchmark/#ledger)
[![Models](https://img.shields.io/badge/Models-${counts.models}-1c7ed6?style=flat-square)](#overview)
[![Tiers](https://img.shields.io/badge/Quant%20tiers-${counts.tiers}-7048e8?style=flat-square)](#scatter)
[![Data](https://img.shields.io/badge/Data-CC%20BY%204.0-868e96?style=flat-square)](LICENSE-DATA.md)

简体中文 · [English](README.md) · [在线站](${SITE}) · [英文站](${SITE}en/) · [基准专栏](${SITE}benchmark/) · [来源台账](${SITE}benchmark/#ledger) · [GitHub](${REPO_URL})

</div>

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`llm-quantization-benchmark\` \`llm-quant-benchmarks\` \`model-selection\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Muse-Glimmer\` \`Mistral-5\`

> [!TIP]
> **30 秒选型**
> - **满覆盖 12/12（${fullNames.length} 款，可互比综合分）**：${fullNames.map((n) => sn(n)).join(' / ')}。
> - **部分覆盖**：Muse Glimmer 1.5-30B（${comp.models['Muse Glimmer 1.5-30B'].cov}/${NB}）、Mistral 5 Nano 95B（${comp.models['Mistral 5 Nano 95B'].cov}/${NB}）——缺项不补零，只与同覆盖模型比。
> - **统一对照档**：Unsloth \`${REFQ}\`——${counts.models} 款唯一共同拥有的同名 Unsloth GGUF 档；综合总览与估算综合分都按这一档计算。
> - **本仓接棒** [lifeidle/llm-quant-benchmarks](${PRED})（同一作者）：自 2026-12-21 起，模型、基准、量化档与来源台账统一在本仓更新。

---

<a id="overview"></a>
## 综合总览（首图 · ${counts.models} 模型 × ${NB} 项基准）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="${counts.models} 模型 · ${NB} 项基准综合选型总览：每项基准最高官方分=100，柱高为统一对照档 Unsloth ${REFQ} 的估算达成率，底部为综合平均达成率" width="100%">
</picture>

**怎么读这张图**

- **每根柱** = 一个模型在该基准上的**估算达成率** = 官方分 × 统一档保真度 ÷ 100 ÷ 该基准最高官方分 × 100。每项基准的最高官方分记作 100；**缺项留空不补**。
- **统一对照档**：${counts.models} 个模型唯一共同拥有的同名 Unsloth GGUF 档 **${REFQ}**（各模型该档体积 ${pickMinGb}–${pickMaxGb}GB 不等）。
- **该档各模型保真度**：${refLine(true)}。
- **口径提醒**：同一档位下保真度口径仍不同层——Qwen4 为 4-Bench 准确率保持率；27B 为任务 + PPL 几何平均；Flash-Next 的 GSQ 档为任务保持率、UD 档为 Top-1；Muse / Nano 为 Top-1 一致率；跨模型只比方向，不引用绝对分。
- **底部三段综合条**：① **综合平均达成率（全 ${NB} 项）**——只在 ${fullNames.length} 个 12/12 覆盖模型之间互比；② **扩展模型 · 部分覆盖**——Muse（${comp.models['Muse Glimmer 1.5-30B'].cov}/${NB}）与 Nano（${comp.models['Mistral 5 Nano 95B'].cov}/${NB}），只按各自已公布项平均；③ **共同 3 项**（${commonNames}）——${counts.models} 个模型全覆盖、同口径可比。
- 矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 一眼看结果（统一档 Unsloth ${REFQ}）

**① 12/12 满覆盖（${fullNames.length} 款，可相互比较）**

${refTable('zh')}

**② 部分覆盖（† 不与上表直接横比）**

${partialRefTable('zh')}

只对已公布项平均、缺项不补零。跨模型同口径比较请看下方「共同 3 项」。

## 12 项基准综合分怎么算

| 模型 | 覆盖 | 综合分（已公布项） | 归一化口径 |
|---|---:|---:|---|
${data.models.map((m) => `| ${sn(m.name)}${comp.models[m.name].full ? '' : ' †'} | ${comp.models[m.name].cov}/${NB} | ${fmt1(comp.models[m.name].comp)} | 每项最高官方分 = 100，等权平均${comp.models[m.name].full ? '' : '；缺项不补零'} |`).join('\n')}

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**
> **综合分(M) = 每项基准以全部收录模型的最高官方分 = 100 归一化后的等权算术平均**
> **综合估算分(M, Q) = 综合分(M) × 保真度(Q) ÷ 100**

- **为什么不全员用 12 项？** 新增模型官方只公布了部分同名基准：Muse 公布 TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) 共 5 项；Nano 公布 TB 4.1 / FrontierCode 2.0 / AutomationBench-AA 共 3 项。缺的项**不补零、不估算**，部分覆盖模型标 †，不与 12/12 模型直接横比。
- **Elo 项**（AA-Briefcase）按比例折算（模型 Elo ÷ 最高 Elo × 100），只作方向参考，不作为等距分。
- **共同 3 项（同口径可比）**：${commonNames} 的估算达成率均值（统一档 ${REFQ}）—— ${commonLine(true)}。
- 交互页默认指标即**综合分**；点任一单项基准按钮可切回该任务的估算分。

<a id="scatter"></a>
## 体积 × 综合估算分（散点总览）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png">
  <img src="assets/overview-scatter.png" alt="${counts.models} 模型 ${counts.tiers} 个量化档的体积 × 综合估算分散点图" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算综合分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · **绿圈** = 保真度 ≥ 98% · **实心大点** = 推荐主档 · **虚线圈** = 部分覆盖模型（Muse† / Nano†，综合分只含已公布项）· **文字标注** = 各模型的统一对照档 ${REFQ}。矢量版：[assets/overview-scatter.svg](assets/overview-scatter.svg)（亮）/ [assets/overview-scatter-dark.svg](assets/overview-scatter-dark.svg)（暗）。

## 选型结论

${insights('zh')}

## 数据来源与核验（${data.verification.date}）

> [!IMPORTANT]
> **核验口径**：${data.verification.summary.zh}
>
> **台账规模**：${counts.models} 个模型 · ${NB} 项基准 · ${officialCount} 个官方原分数值 · ${counts.tiers} 个量化档 · ${panels.length} 个保真度面板 · 0 个补零。

**① 官方原权重分来源（按模型）**

${officialSourcesTable('zh')}

**② 保真度来源（按发布方面板）**

${panelLedgerTable('zh')}

**③ ${NB} 项基准定义与来源**

${benchmarkLedgerTable('zh')}

**④ 核验记录与已处理的口径差异**

${verificationList('zh')}

- 全部来源链接在 ${data.verification.date} 实际打开核对；完整台账与逐档来源列见 [基准专栏 · 来源台账](${SITE}benchmark/#ledger)。

## 基准专栏（${NB} 项基准独立页）

在线专栏：[quant.specul.com/benchmark/](${SITE}benchmark/) · [English](${SITE}en/benchmark/) · 来源台账：[\`/benchmark/#ledger\`](${SITE}benchmark/#ledger)

- ${benchmarkColumnLinks('zh')}
- 每个独立页含：基准定义、口径、模型覆盖、指标柱图 + 散点、逐档明细表（每行附发布方来源链接）与口径说明。
- 专栏还包含：**方法论**、**12 项基准卡片**、**显存档位矩阵**、**机构共同性 16×19**、**来源台账**。

## 筛选怎么用（在线页）

| 层 | 取值 |
|---|---|
| ① 模型 | ${data.models.map((m) => m.name).join(' / ')} |
| ② 体积档位 | ${facets.vramTier.join(' / ')} |
| ③ 量化族 | ${facets.quantFamily.join(' / ')} |
| ④ 位宽 | ${facets.bits.join(' / ')} |
| ⑤ 发布方 / 评测口径 | ${facets.provider.length} 个发布方面板 · ${nProto} 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」快捷键一键收窄。点图上任意一个点 = 锁定并在下方显示该档详情与来源链接；再点空白处解除锁定。

## ${NB} 项基准 · 官方原模型分（BF16）

${officialTable('zh')}

\`—\` = 该模型官方未公布该项同名同协议分（不补零、不拿别家口径凑数）。

## 模型与数据更新

- **当前收录（${counts.models} 款）**：${data.models.map((m) => `${m.name}（${m.org}）`).join('；')}。
- **收录范围**：2026-12-21 起仅保留上述 ${counts.models} 款模型进入总览、估算矩阵与档位表；此前因体积过大导致散点图右端拉空、对比失衡的 400B+ 超大模型已移出。
- **扩展模型**
  - **Muse Glimmer 1.5-30B**（Meta，2026-12-18，Apache 2.0，30B 稠密）：13 个 Unsloth UD v3.1 档（10.74–29.61GB）；保真度 = Unsloth Top-1（vs BF16 GGUF）。
  - **Mistral 5 Nano 95B**（Mistral AI × NVIDIA，2026-12-17，预览开放权重，95.2B MoE / 6.7B 激活）：9 档 = Unsloth UD 6 档（Top-1 vs lossless UD-Q8_K_XL）+ Magnitude GGUF 3 档（Top-1 vs 原生 MXFP4）。
- **为统一对照补入的同名 Unsloth 档**：Flash-Next 补入 ${REFQ} 78.9GB（Unsloth 官方 Top-1 82.72% vs Q8_0）。加上 Qwen4 / 27B / Muse / Nano 原有档位，${REFQ} 成为 ${counts.models} 个模型唯一共同拥有的同名 Unsloth GGUF 档。
- **口径不同层**：Qwen4 为 4-Bench 准确率保持率；27B 为任务 + PPL 几何平均（GSQ 与 UD 同协议复测）；Flash-Next 的 GSQ 档为任务保持率、UD 档为 Top-1；Muse / Nano 为 Top-1 一致率。不同层不可直接比较绝对数值，只判方向。
- **看了但没纳入估算矩阵的当红模型**：DeepSeek-V4.1-Flash-1214（MIT，Unsloth UD 9 档 233–508GB）在 12 项里只有 TB 4.1 同名且为 Claude Code harness，TB-Science / OSWorld 不在本矩阵；Kimi K3.1 Pro（2.8T，最小 GGUF 594GB）只公布 TB 4.0 等异口径项；Amazon Ergo 1.1T 等缺少逐档保真度。它们记录在上游模型全景表中，**不在此处凑数**。

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 综合总览首图统一使用 Unsloth ${REFQ} 档的量化名，但该档保真度口径不完全同层（见上），仍只作方向性横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分 / 综合分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 部分覆盖模型（†）的综合分只按已公布项平均，**不与 12/12 模型直接横比**；跨模型比综合请看「共同 3 项」。
- 「推荐主档」= 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：${data.dataChecked}。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| \`data/matrix4d.json\` | 单一真相源：${counts.tiers} 个量化档、${counts.models} 模型 × ${counts.benchmarks} 项官方分、保真度与来源链接、中英标签、官方分来源、面板说明、核验记录、统一对照档映射 |
| \`tools/compute.mjs\` | 综合分 / 共同 3 项 / 统一对照档的统一计算口径（站点、静态图、README、自检共用） |
| \`tools/build_benchmark.mjs\` | 生成 \`benchmark/\` 与 \`en/benchmark/\` 专栏首页 + ${NB} 个独立基准页，含动态来源台账 |
| \`tools/build_readme.mjs\` | 由数据生成中英文 README（表格、结论、来源台账、差异记录） |
| \`index.html\` · \`en/index.html\` | 在线交互页（中文 / English），默认综合分；仓库根目录即 GitHub Pages 站点 |
| \`assets/overview*.svg\` / \`.png\` | 综合总览（分组柱状图，统一档 ${REFQ}）；\`assets/overview-scatter*\`：体积 × 综合估算分散点（中英 × 明暗） |
| \`templates/\` · \`tools/\` | 页面模板与生成器（站点 / 静态图 / README / 基准专栏 / 自检） |
| \`LICENSE\` · \`LICENSE-DATA.md\` | 代码 MIT、数据 CC BY 4.0 |

\`\`\`bash
node tools/build_site.mjs       # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs     # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_benchmark.mjs  # data + templates -> benchmark/ & en/benchmark/
node tools/build_readme.mjs     # data -> README.md / README.zh.md
node tools/check.mjs            # 数据、页面、资源与来源一致性自检
\`\`\`

> 前身仓库：[llm-quant-benchmarks](${PRED})（已停止更新，数据在本仓续更）。仓库：<https://github.com/${REPO_SHORT}>。

## 许可

- 代码（\`tools/\`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（\`data/\`、\`assets/overview*\`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
`;

/* ---------------- README.md (English) ---------------- */
const en = `<div align="center">

# LLM Quantization Benchmark

**Official original-weight score × quantization fidelity = estimated score · ${counts.models} models / ${counts.tiers} tiers / ${NB} benchmarks**

[![Live site](https://img.shields.io/badge/Live-quant.specul.com-4c6ef5?style=flat-square)](${SITE}en/)
[![Benchmark column](https://img.shields.io/badge/Benchmark%20column-12%20pages-0ca678?style=flat-square)](${SITE}en/benchmark/)
[![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026--12--21-e8590c?style=flat-square)](${SITE}en/benchmark/#ledger)
[![Models](https://img.shields.io/badge/Models-${counts.models}-1c7ed6?style=flat-square)](#overview)
[![Tiers](https://img.shields.io/badge/Quant%20tiers-${counts.tiers}-7048e8?style=flat-square)](#scatter)
[![Data](https://img.shields.io/badge/Data-CC%20BY%204.0-868e96?style=flat-square)](LICENSE-DATA.md)

English · [简体中文](README.zh.md) · [Live site](${SITE}en/) · [Chinese site](${SITE}) · [Benchmark column](${SITE}en/benchmark/) · [Source ledger](${SITE}en/benchmark/#ledger) · [GitHub](${REPO_URL})

</div>

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`llm-quantization-benchmark\` \`llm-quant-benchmarks\` \`model-selection\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Muse-Glimmer\` \`Mistral-5\`

> [!TIP]
> **Choose in 30 seconds**
> - **Full 12/12 coverage (${fullNames.length} models, mutually comparable)**: ${fullNames.map((n) => sn(n)).join(' / ')}.
> - **Partial coverage**: Muse Glimmer 1.5-30B (${comp.models['Muse Glimmer 1.5-30B'].cov}/${NB}) and Mistral 5 Nano 95B (${comp.models['Mistral 5 Nano 95B'].cov}/${NB}) — never zero-filled; compare only with models of the same coverage.
> - **Unified reference tier**: Unsloth \`${REFQ}\` — the only same-name Unsloth GGUF tier shared by all ${counts.models} models; both the composite overview and the estimated composite use this tier.
> - **Successor repo**: this repo continues [lifeidle/llm-quant-benchmarks](${PRED}) (same author); since 2026-12-21, model, benchmark, tier and source-ledger updates land here.

---

<a id="overview"></a>
## Composite overview (lead chart · ${counts.models} models × ${NB} benchmarks)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="${counts.models}-model ${NB}-benchmark composite selection overview: each benchmark normalised to top official score = 100, bars show estimated achievement at the unified Unsloth ${REFQ} tier, composite bars at the bottom" width="100%">
</picture>

**How to read it**

- **Each bar** = a model's **estimated achievement** on that benchmark = official × unified-tier fidelity ÷ 100 ÷ top official score × 100. The top official score is 100; **missing items are left blank, never filled**.
- **Unified reference tier**: **${REFQ}**, the only same-name Unsloth GGUF tier shared by all ${counts.models} models (this tier ranges ${pickMinGb}–${pickMaxGb}GB across the five models).
- **Fidelity at this tier**: ${refLine(false)}.
- **Layer caveat**: even at the same tier the fidelity layer differs — Qwen4 uses 4-Bench accuracy retention; 27B uses task + PPL geometric mean; Flash-Next GSQ uses task retention and its UD tier uses Top-1; Muse / Nano use Top-1 agreement; compare direction only, never cite absolute values.
- **Bottom composite bars**: ① **composite mean achievement (all ${NB} items)** — comparable only among the ${fullNames.length} full-coverage models; ② **extended models · partial coverage** — Muse (${comp.models['Muse Glimmer 1.5-30B'].cov}/${NB}) and Nano (${comp.models['Mistral 5 Nano 95B'].cov}/${NB}), averaged over reported items only; ③ **common 3 items** (${commonNames}) — covered by all ${counts.models} models.
- Vector: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## At a glance (unified tier Unsloth ${REFQ})

**① 12/12 full coverage (${fullNames.length} models, mutually comparable)**

${refTable('en')}

**② Partial coverage († not directly comparable with the table above)**

${partialRefTable('en')}

Averages over reported items only, never zero-filled. For a same-protocol cross-model comparison use the common-3 composite below.

## How the 12-benchmark composite is computed

| Model | Coverage | Composite (reported items) | Normalisation |
|---|---:|---:|---|
${data.models.map((m) => `| ${sn(m.name)}${comp.models[m.name].full ? '' : ' †'} | ${comp.models[m.name].cov}/${NB} | ${fmt1(comp.models[m.name].comp)} | per-benchmark max official = 100, equal-weight mean${comp.models[m.name].full ? '' : '; missing items are not zero-filled'} |`).join('\n')}

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**
> **Composite(M) = equal-weight arithmetic mean of per-benchmark scores normalised to the highest official score among all covered models (= 100)**
> **Estimated composite(M, Q) = Composite(M) × Fidelity(Q) ÷ 100**

- **Why not 12 items for every model?** The extended models only publish some same-name benchmarks: Muse reports TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) (5 items); Nano reports TB 4.1 / FrontierCode 2.0 / AutomationBench-AA (3 items). Missing items are **not zero-filled and not estimated**; partial-coverage composites average only reported items, are marked †, and are not directly comparable with 12/12 models.
- **Elo items** (AA-Briefcase) are ratio-scaled (model Elo ÷ top Elo × 100) for direction only, not as an interval score.
- **Common 3 items (same-protocol comparable)**: mean estimated achievement on ${commonNames} at the unified tier ${REFQ} — ${commonLine(false)}.
- The interactive page defaults to the **composite** metric; click any single-benchmark button to switch to that task's estimated score.

<a id="scatter"></a>
## Size × estimated composite (scatter overview)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter-en.png">
  <img src="assets/overview-scatter-en.png" alt="Size × estimated composite scatter for ${counts.tiers} quant tiers of ${counts.models} models" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated composite (higher is better) · each dot is one quant tier, colour = model · **green ring** = fidelity ≥ 98% · **large solid dot** = recommended primary tier · **dashed ring** = partial-coverage model (Muse† / Nano†; composite over reported items only) · **text label** = each model's unified reference tier ${REFQ}. Vector: [assets/overview-scatter-en.svg](assets/overview-scatter-en.svg) (light) / [assets/overview-scatter-en-dark.svg](assets/overview-scatter-en-dark.svg) (dark).

## Takeaways

${insights('en')}

## Data sources and verification (${data.verification.date})

> [!IMPORTANT]
> **Verification scope**: ${data.verification.summary.en}
>
> **Ledger size**: ${counts.models} models · ${NB} benchmarks · ${officialCount} official-score values · ${counts.tiers} quant tiers · ${panels.length} fidelity panels · 0 zero-filled cells.

**① Official original-weight score sources (by model)**

${officialSourcesTable('en')}

**② Fidelity sources (by publisher panel)**

${panelLedgerTable('en')}

**③ ${NB} benchmark definitions and sources**

${benchmarkLedgerTable('en')}

**④ Verification notes and handled discrepancies**

${verificationList('en')}

- Every source link was opened and checked on ${data.verification.date}; see the full ledger and per-tier source column at [Benchmark column · Source ledger](${SITE}en/benchmark/#ledger).

## Benchmark column (${NB} standalone benchmark pages)

Live column: [quant.specul.com/en/benchmark/](${SITE}en/benchmark/) · [中文](${SITE}benchmark/) · Source ledger: [\`/en/benchmark/#ledger\`](${SITE}en/benchmark/#ledger)

- ${benchmarkColumnLinks('en')}
- Each standalone page includes: benchmark definition, scale, model coverage, bar + scatter charts, a per-tier detail table (with a publisher source link on every row) and scope notes.
- The column hub also includes: **methodology**, **${NB} benchmark cards**, **VRAM-tier matrix**, **16×19 institutional commonality** and the **source ledger**.

## How the filters work (live page)

| Layer | Values |
|---|---|
| ① Model | ${data.models.map((m) => m.name).join(' / ')} |
| ② Size tier | ${facets.vramTier.join(' / ')} |
| ③ Quant family | ${facets.quantFamily.join(' / ')} |
| ④ Bit width | ${facets.bitsEn.join(' / ')} |
| ⑤ Publisher / protocol | ${facets.providerEn.length} publisher panels · ${nProto} evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. The "recommended primary tiers only" shortcut narrows the set in one click. Clicking any dot locks it and shows its detail strip with a source link; clicking blank space unlocks.

## ${NB} benchmarks · official original-model scores (BF16)

${officialTable('en')}

\`—\` = the model has not published a same-name same-protocol score for this item (no zero-fill, no substituting other protocols).

## Model and data updates

- **Included models (${counts.models})**: ${data.models.map((m) => `${m.name} (${m.org})`).join('; ')}.
- **Included scope**: from 2026-12-21 only the ${counts.models} models above enter the overview, estimate matrix and tier table; earlier 400B+ models that stretched the scatter plot and unbalanced the comparison were removed.
- **Extended models**
  - **Muse Glimmer 1.5-30B** (Meta, 2026-12-18, Apache 2.0, 30B dense): 13 Unsloth UD v3.1 tiers (10.74–29.61GB); fidelity = Unsloth Top-1 (vs BF16 GGUF).
  - **Mistral 5 Nano 95B** (Mistral AI × NVIDIA, 2026-12-17, preview open weights, 95.2B MoE / 6.7B active): 9 tiers = 6 Unsloth UD (Top-1 vs lossless UD-Q8_K_XL) + 3 Magnitude GGUF (Top-1 vs native MXFP4).
- **Same-name Unsloth tiers added for the unified comparison**: Flash-Next adds ${REFQ} 78.9GB (Unsloth official Top-1 82.72% vs Q8_0). Together with the existing Qwen4 / 27B / Muse / Nano tiers, ${REFQ} is the only same-name Unsloth GGUF tier shared by all ${counts.models} models.
- **Different fidelity layers**: Qwen4 uses 4-Bench accuracy retention; 27B uses task + PPL geometric mean (GSQ and same-protocol UD re-test); Flash-Next GSQ uses task retention and its UD tier uses Top-1; Muse / Nano use Top-1 agreement. Absolute values are not directly comparable across layers — direction only.
- **Notable models considered but not in the estimate matrix**: DeepSeek-V4.1-Flash-1214 (MIT, Unsloth UD 9 tiers 233–508GB) only shares TB 4.1 among the 12 (and via a Claude Code harness), while TB-Science / OSWorld are outside this matrix; Kimi K3.1 Pro (2.8T, smallest GGUF 594GB) publishes TB 4.0 and other non-matching protocols; Amazon Ergo 1.1T etc. lack per-tier fidelity. They stay in the upstream model universe table — **no padding here**.

## Scope caveats

- Fidelity comes from each publisher's own panel; **protocols differ across models — use it for direction only, never cite the absolute score**. Values from different publishers for the same tier are not directly comparable.
- The lead composite overview uses one quantisation name (Unsloth ${REFQ}) for every model, but the fidelity layer of that tier is not fully identical across models (see above); still a directional cross-model comparison only.
- A share above 100% of official is variance around parity, **not evidence of surpassing the original weights**.
- Estimated scores and composites are directional results stitched across protocols: official benchmarks and quantisation self-tests share no common task subset, so they are **not citable measured scores**.
- Partial-coverage models (†) average only reported items and are **not directly comparable with 12/12 models**; use the common-3 composite for cross-model comparison.
- "Recommended tier" means the tier flagged as preferred within a model by the publisher or ledger — **not a cross-model ranking**.
- This site does not independently reproduce these scores; all are publisher self-tests or secondary processing of public data. **Data checked: ${data.dataChecked}.**

## Data and repository

| Path | Contents |
|---|---|
| \`data/matrix4d.json\` | Single source of truth: ${counts.tiers} quant tiers, ${counts.models} models × ${counts.benchmarks} official scores, fidelity with source links, zh/en labels, official-score provenance, panel notes, verification notes, unified-reference tier mapping |
| \`tools/compute.mjs\` | Shared composite / common-3 / unified-reference-tier logic (site, charts, README, checks) |
| \`tools/build_benchmark.mjs\` | Generates \`benchmark/\` and \`en/benchmark/\` hub pages + ${NB} standalone benchmark pages with a dynamic source ledger |
| \`tools/build_readme.mjs\` | Generates both READMEs from data (tables, takeaways, source ledger, discrepancy notes) |
| \`index.html\` · \`en/index.html\` | Live interactive pages (Chinese / English), composite as default metric, served from repo root by GitHub Pages |
| \`assets/overview*.svg\` / \`.png\` | Composite overview (grouped bars at unified tier ${REFQ}); \`assets/overview-scatter*\`: size × estimated composite scatter (zh/en × light/dark) |
| \`templates/\` · \`tools/\` | Page templates and generators (site / charts / README / benchmark column / checks) |
| \`LICENSE\` · \`LICENSE-DATA.md\` | Code MIT, data CC BY 4.0 |

\`\`\`bash
node tools/build_site.mjs       # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs     # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_benchmark.mjs  # data + templates -> benchmark/ & en/benchmark/
node tools/build_readme.mjs     # data -> README.md / README.zh.md
node tools/check.mjs            # data, pages, assets and source-ledger consistency checks
\`\`\`

> Predecessor repo: [llm-quant-benchmarks](${PRED}) (frozen; data continues here). Repository: <https://github.com/${REPO_SHORT}>.

## License

- Code (\`tools/\`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (\`data/\`, \`assets/overview*\`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
`;

fs.writeFileSync(path.join(ROOT, 'README.zh.md'), zh);
fs.writeFileSync(path.join(ROOT, 'README.md'), en);
console.log('README.zh.md', (Buffer.byteLength(zh) / 1024).toFixed(1) + ' KB');
console.log('README.md', (Buffer.byteLength(en) / 1024).toFixed(1) + ' KB');