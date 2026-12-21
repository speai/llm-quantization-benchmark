#!/usr/bin/env node
/**
 * build_readme.mjs — 由 data/matrix4d.json 生成 README.md（英）与 README.zh.md（中）。
 * 数值表格与结论句全部从数据计算，避免手写数字与数据脱节。
 *
 * 用法：node tools/build_readme.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/matrix4d.json'), 'utf8'));

const METRIC = 'tb';
const baseOf = (m, k = METRIC) => data.models.find((x) => x.name === m).scores[k];
const estOf = (t) => baseOf(t.model) * t.fidelity / 100;
const fmtEst = (v) => v.toFixed(1);
const fmtFid = (v) => v.toFixed(2) + '%';
const fmtGb = (v) => String(v);

const EN_NAME = {
  'Qwen4-35B-A3B': 'Qwen4-35B-A3B',
  'Qwen3.8-Flash-Next': 'Qwen3.8-Flash-Next',
  'Qwen3.8-27B': 'Qwen3.8-27B',
  'Inkling2 Mini': 'Inkling2 Mini',
};

// ---- per-model 24GB picks
function pick24(model) {
  const all = data.tiers.filter((t) => t.model === model);
  const fit = all.filter((t) => t.fits24);
  const pool = fit.length ? fit : all;
  const best = pool.slice().sort((a, b) => estOf(b) - estOf(a) || a.gb - b.gb)[0];
  return { best, overflow: fit.length === 0, total: all.length, fitCount: fit.length, minGb: Math.min(...all.map((t) => t.gb)) };
}

// ---- tables
function pickTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? '| 模型 | 官方分 | 24GB 内最高估算档 | 体积 GB | 保真度 | 估算分 |\n|---|---:|---|---:|---:|---:|'
    : '| Model | Official | Best tier within 24GB | Size GB | Fidelity | Est. score |\n|---|---:|---|---:|---:|---:|';
  const rows = data.models.map((m) => {
    const p = pick24(m.name);
    const t = p.best;
    const name = EN_NAME[m.name] + (p.overflow ? ' ＊' : '');
    return `| ${name} | ${baseOf(m.name)} | ${t.q} | ${fmtGb(t.gb)} | ${fmtFid(t.fidelity)} | ${fmtEst(estOf(t))} |`;
  });
  return head + '\n' + rows.join('\n');
}

function officialTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? `| 基准 | ${data.models.map((m) => m.name).join(' | ')} |\n|---|---:|---:|---:|---:|`
    : `| Benchmark | ${data.models.map((m) => m.name).join(' | ')} |\n|---|---:|---:|---:|---:|`;
  const rows = data.benchmarks.map((b) => {
    const cells = data.models.map((m) => (b.elo ? m.elo[b.key] : m.scores[b.key]));
    return `| ${b.name} | ${cells.join(' | ')} |`;
  });
  return head + '\n' + rows.join('\n');
}

// ---- derived sentences
function insights(lang) {
  const zh = lang === 'zh';
  const q4 = pick24('Qwen4-35B-A3B');
  const fl = pick24('Qwen3.8-Flash-Next');
  const p27 = pick24('Qwen3.8-27B');
  const ink = pick24('Inkling2 Mini');
  const low = data.tiers.filter((t) => t.model === 'Qwen3.8-27B' || t.model === 'Inkling2 Mini');
  const lowMin = Math.min(...low.map(estOf)), lowMax = Math.max(...low.map(estOf));
  const lowGbMin = Math.min(...low.map((t) => t.gb)), lowGbMax = Math.max(...low.map((t) => t.gb));
  if (zh) {
    return [
      `- **Qwen4-35B-A3B**：${q4.total} 档里 ${q4.fitCount} 档 ≤ 24GB；${q4.best.gb}GB 的 ${q4.best.q} 保真度 ${fmtFid(q4.best.fidelity)}，估算 ${fmtEst(estOf(q4.best))} 分 —— 24GB 单卡上几乎无损。`,
      `- **Qwen3.8-Flash-Next**：官方分全场最高（${baseOf('Qwen3.8-Flash-Next')}），但 ${fl.total} 个档全部 ${fl.minGb}GB 起，24GB 单卡装不下。`,
      `- **Qwen3.8-27B / Inkling2 Mini**：官方分只有 ${baseOf('Qwen3.8-27B')}，估算 ${fmtEst(lowMin)}–${fmtEst(lowMax)} 分，但体积都压在 ${lowGbMax}GB 以内（${lowGbMin}–${lowGbMax}GB），小显存可选。`,
    ].join('\n');
  }
  return [
    `- **Qwen4-35B-A3B**: ${q4.fitCount} of ${q4.total} tiers fit within 24GB; ${q4.best.q} at ${q4.best.gb}GB keeps ${fmtFid(q4.best.fidelity)} fidelity → estimated ${fmtEst(estOf(q4.best))}, essentially lossless on a 24GB card.`,
    `- **Qwen3.8-Flash-Next**: highest official score (${baseOf('Qwen3.8-Flash-Next')}), but all ${fl.total} tiers start at ${fl.minGb}GB — none fits a 24GB card.`,
    `- **Qwen3.8-27B / Inkling2 Mini**: official score is only ${baseOf('Qwen3.8-27B')}, estimated ${fmtEst(lowMin)}–${fmtEst(lowMax)}, but every tier is under ${lowGbMax}GB (${lowGbMin}–${lowGbMax}GB) — the small-VRAM options.`,
  ].join('\n');
}

const counts = data.counts;
const facets = data.facets;

// ---------------- README.zh.md ----------------
const zh = `# 量化选型矩阵 4D

简体中文 · [English](README.md) · **在线直接用：<https://quant.specul.com/>**（英文：<https://quant.specul.com/en/>）

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`model-selection\` \`VRAM\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Qwen3.8\` \`Inkling\`

> 本地可部署的量化模型怎么选？**官方原模型分 × 量化保真度 = 估算分** —— 按你的显存预算，挑模型、挑量化档。

---

## 这是什么

同一个模型，量化到不同位宽、不同发布方的档位，能力保留差很多；而「量化后到底能跑到原来多少分」，很少有一个地方按显存预算直接给答案。

这个站把两层公开数字拼在一起：

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**

- **官方分** —— 原模型（BF16）发布时在 12 项基准上的同协议成绩
- **保真度** —— 各量化发布方对自己量化档实测的「相对原模型保持率」
- 按 **① 模型 → ② 显存档位 → ③ 量化族 → ④ 位宽 → ⑤ 发布方 / 评测口径** 逐层收窄，点阵图与明细表实时联动；点选任意一个点，可以锁定它的来源链接。

## 选型总览（默认基准：Terminal Bench 4.1）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="量化选型矩阵总览：54 个量化档的体积 × 估算分；竖虚线为 24GB 单卡预算" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · 竖虚线 = 24GB 单卡预算 · **绿圈** = 24GB 内且保真度 ≥ 98% · **带内点的实心大点** = 推荐主档。矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 24GB 内每模型首选档（Terminal Bench 4.1）

${pickTable('zh')}

＊ 全系 4 档均超过 24GB（最小 ${pick24('Qwen3.8-Flash-Next').minGb}GB），此处给出全系估算分最高档。

${insights('zh')}

## 四维筛选怎么用

| 层 | 取值 |
|---|---|
| ① 模型 | ${data.models.map((m) => m.name).join(' / ')} |
| ② 显存档位 | ${facets.vramTier.join(' / ')} |
| ③ 量化族 | ${facets.quantFamily.join(' / ')} |
| ④ 位宽 | ${facets.bits.join(' / ')} |
| ⑤ 发布方 / 评测口径 | ${facets.provider.length} 个发布方面板 · ${facets.protocol.length} 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」「只看 24GB 内」两个快捷键一键收窄。

## 12 项基准 · 官方原模型分（BF16）

${officialTable('zh')}

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 「推荐主档」＝ 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：${data.dataChecked}。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| \`data/matrix4d.json\` | 单一真相源：${counts.tiers} 个量化档、${counts.models} 模型 × ${counts.benchmarks} 项官方分、保真度与来源链接、中英标签 |
| \`index.html\` · \`en/index.html\` | 在线交互页（中文 / English），GitHub Pages 直接吃仓根 |
| \`assets/overview*.svg\` / \`.png\` | 本 README 用的静态总览图（中英 × 明暗） |
| \`templates/\` · \`tools/\` | 页面模板与生成器（站点 / 静态图 / README / 品牌同步 / 自检） |

\`\`\`bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview*.{svg,png}
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # 一致性与资源自检
\`\`\`

> 数据上游：\`models.specul.com/benchmark\` 量化基准专栏；相关仓库 [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)。

## 许可

- 代码（\`tools/\`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（\`data/\`、\`assets/overview*\`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
`;

// ---------------- README.md (English) ----------------
const en = `# Quant Selection Matrix 4D

English · [简体中文](README.zh.md) · **Live: <https://quant.specul.com/en/>** (Chinese: <https://quant.specul.com/>)

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`model-selection\` \`VRAM\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Qwen3.8\` \`Inkling\`

> How to choose a locally deployable quantized model? **Official score × quantisation fidelity = estimated score** — pick a model and a quant tier that fits your VRAM budget.

---

## What is this

The same model can lose very different amounts of capability depending on bit width and publisher. And "how much of the original score survives quantisation at my VRAM budget" rarely has a single place to look up.

This site stitches two layers of public numbers together:

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**

- **Official score** — the original model (BF16) result on 12 benchmarks under one shared protocol at release
- **Fidelity** — each publisher's measured retention of its own quant tiers relative to the original model
- Narrow down layer by layer: **① model → ② VRAM tier → ③ quant family → ④ bit width → ⑤ publisher / protocol**. Scatter plot and table update live; click a dot to lock its source link.

## Overview (default benchmark: Terminal Bench 4.1)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="Quant selection matrix overview: size × estimated score for 54 quant tiers; dashed line marks the 24GB single-GPU budget" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated score (higher is better) · each dot is one quant tier, colour = model · dashed vertical line = 24GB single-GPU budget · **green ring** = within 24GB and fidelity ≥ 98% · **large solid dot with inner dot** = recommended primary tier. Vector versions: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## Best tier per model within 24GB (Terminal Bench 4.1)

${pickTable('en')}

＊ All four tiers exceed 24GB (smallest ${pick24('Qwen3.8-Flash-Next').minGb}GB); the highest-estimated tier overall is listed instead.

${insights('en')}

## How the four filters work

| Layer | Values |
|---|---|
| ① Model | ${data.models.map((m) => m.name).join(' / ')} |
| ② VRAM tier | ${facets.vramTier.join(' / ')} |
| ③ Quant family | ${facets.quantFamily.join(' / ')} |
| ④ Bit width | ${facets.bitsEn.join(' / ')} |
| ⑤ Publisher / protocol | ${facets.providerEn.length} publisher panels · ${facets.protocolEn.length} evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. Two shortcuts — "recommended primary tiers only" and "within 24GB only" — narrow the set in one click.

## 12 benchmarks · official scores (BF16)

${officialTable('en')}

## Scope caveats

- Fidelity comes from each publisher's own panel; **protocols differ across models — use it for direction only, never cite the absolute score**. Values from different publishers for the same tier are not directly comparable.
- A share above 100% of official is variance around parity, **not evidence of surpassing the original weights**.
- Estimated scores are directional results stitched across protocols: official benchmarks and quantisation self-tests share no common task subset, so they are **not citable measured scores**.
- "Recommended tier" means the tier flagged as preferred within a model by the publisher or ledger — **not a cross-model ranking**.
- This site does not independently reproduce these scores; all are publisher self-tests or secondary processing of public data. **Data checked: ${data.dataChecked}.**

## Data and repository

| Path | Contents |
|---|---|
| \`data/matrix4d.json\` | Single source of truth: ${counts.tiers} quant tiers, ${counts.models} models × ${counts.benchmarks} official scores, fidelity with source links, zh/en labels |
| \`index.html\` · \`en/index.html\` | Live interactive pages (Chinese / English), served straight from the repo root by GitHub Pages |
| \`assets/overview*.svg\` / \`.png\` | Static overview charts used by this README (zh/en × light/dark) |
| \`templates/\` · \`tools/\` | Page templates and generators (site / chart / README / brand sync / checks) |

\`\`\`bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview*.{svg,png}
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # data consistency and asset checks
\`\`\`

> Data upstream: the quantisation benchmark column at \`models.specul.com/benchmark\`; related repo: [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks).

## License

- Code (\`tools/\`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (\`data/\`, \`assets/overview*\`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
`;

fs.writeFileSync(path.join(ROOT, 'README.zh.md'), zh);
fs.writeFileSync(path.join(ROOT, 'README.md'), en);
console.log('README.zh.md', (Buffer.byteLength(zh) / 1024).toFixed(1) + ' KB');
console.log('README.md', (Buffer.byteLength(en) / 1024).toFixed(1) + ' KB');