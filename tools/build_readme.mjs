#!/usr/bin/env node
/**
 * build_readme.mjs — 由 data/matrix4d.json 生成 README.md（英）与 README.zh.md（中）。
 * 数值表格、综合分与结论句全部从数据计算，避免手写数字与数据脱节。
 *
 * 用法：node tools/build_readme.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeComposites, pickTier24, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/matrix4d.json'), 'utf8'));
const comp = computeComposites(data);
const NB = data.benchmarks.length;
const SITE = 'https://quant.specul.com/';
const REPO_URL = data.repo;
const REPO_SHORT = 'speai/llm-quant-benchmark-matrix';
const PRED = 'https://github.com/lifeidle/llm-quant-benchmarks';

const mod = (name) => data.models.find((m) => m.name === name);
const sn = (name) => (mod(name) || {}).short || name;
const fmt1 = (v) => v.toFixed(1);
const fmt2 = (v) => v.toFixed(2) + '%';
const pick = (name) => pickTier24(data, name);
const estOf = (name) => comp.models[name].compRaw * pick(name).tier.fidelity / 100;
const comp3Of = (name) => comp.models[name].comp3Raw * pick(name).tier.fidelity / 100;
const model = (name) => ({ name, m: mod(name), c: comp.models[name], r: pick(name), est: estOf(name), est3: comp3Of(name), cov: comp.models[name].cov });

const fullNames = data.models.filter((m) => comp.models[m.name].full).map((m) => m.name);
const partialNames = data.models.filter((m) => !comp.models[m.name].full).map((m) => m.name);
const fullRanked = fullNames.map(model).sort((a, b) => b.est - a.est);
const partialRanked = partialNames.map(model).sort((a, b) => b.est - a.est);
const commonRanked = data.models.map((m) => model(m.name)).sort((a, b) => b.est3 - a.est3);

/* ---------------- tables ---------------- */
function pickTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? '| 模型 | 综合分（12 项） | 24GB 内首选档 | 体积 GB | 保真度 | 估算综合分 |\n|---|---:|---|---:|---:|---:|'
    : '| Model | Composite (12 items) | Best tier within 24GB | Size GB | Fidelity | Est. composite |\n|---|---:|---|---:|---:|---:|';
  const rows = fullRanked.map((x) => `| ${sn(x.name)} | ${fmt1(x.c.comp)} | ${x.r.tier.q} | ${x.r.tier.gb} | ${fmt2(x.r.tier.fidelity)} | **${fmt1(x.est)}** |`);
  const head2 = zh
    ? '| 模型 | 覆盖 | 综合分（已公布项） | 24GB 内首档 ＊ | 体积 GB | 保真度 | 估算综合分 |\n|---|---:|---:|---|---:|---:|---:|'
    : '| Model | Coverage | Composite (reported items) | First tier ＊ | Size GB | Fidelity | Est. composite |\n|---|---:|---:|---|---:|---:|---:|';
  const rows2 = partialRanked.map((x) => `| ${sn(x.name)} | ${x.c.cov}/${NB} | ${fmt1(x.c.comp)} | ${x.r.tier.q} | ${x.r.tier.gb} | ${fmt2(x.r.tier.fidelity)} | **${fmt1(x.est)}** |`);
  return head + '\n' + rows.join('\n') + '\n\n' + head2 + '\n' + rows2.join('\n');
}

function officialTable(lang) {
  const zh = lang === 'zh';
  const cols = data.models.map((m) => sn(m.name));
  const head = (zh ? '| 基准 | ' : '| Benchmark | ') + cols.join(' | ') + ' |';
  const sep = (zh ? '|---|' : '|---|') + cols.map(() => '---:|').join('');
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

/* ---------------- insights ---------------- */
function insights(lang) {
  const zh = lang === 'zh';
  const f1 = fullRanked[0], f2 = fullRanked[1];
  const topComp = fullNames.map(model).sort((a, b) => b.c.comp - a.c.comp)[0];
  const q4 = model('Qwen4-35B-A3B'), p27 = model('Qwen3.8-27B'), ink = model('Inkling2 Mini');
  const muse = model('Muse Glimmer 1.5-30B'), nano = model('Mistral 5 Nano 95B'), m5 = model('Mistral 5 Flash 422B');
  if (zh) {
    return [
      `- **12 项全量综合（4 模型）**：${sn(topComp.name)} 综合分最高（${fmt1(topComp.c.comp)}），但 24GB 内无档、最小档 ${topComp.r.tier.q} ${topComp.r.tier.gb}GB（保真度 ${fmt2(topComp.r.tier.fidelity)}）→ 估算 ${fmt1(topComp.est)}；${sn(f1.name)} 综合分 ${fmt1(f1.c.comp)} 紧随，24GB 内 ${f1.r.tier.q}（${f1.r.tier.gb}GB，保真度 ${fmt2(f1.r.tier.fidelity)}）→ 估算 ${fmt1(f1.est)}，按 24GB 内估算反超为第一。${sn(f2.name) === sn(f1.name) ? '' : ''}`,
      `- **24GB 单卡最优解**：${sn(q4.name)} 的 ${q4.r.tier.q}（${q4.r.tier.gb}GB，保真度 ${fmt2(q4.r.tier.fidelity)}）→ 估算综合分 ${fmt1(q4.est)}，是 12/12 模型里 24GB 内最高的一档。`,
      `- **Muse Glimmer 1.5-30B（${muse.c.cov}/12 部分覆盖）**：已公布项综合分 ${fmt1(muse.c.comp)}；24GB 内最优 ${muse.r.tier.q}（${muse.r.tier.gb}GB，保真度 ${fmt2(muse.r.tier.fidelity)}）→ 部分综合估算 ${fmt1(muse.est)}。覆盖项内是 24GB 最强，但缺 ${NB - muse.c.cov} 项官方分，只作方向参考。`,
      `- **扩展模型门槛**：Mistral 5 Nano 95B 最小档 ${nano.r.tier.q} ${nano.r.tier.gb}GB（保真度 ${fmt2(nano.r.tier.fidelity)}，估算 ${fmt1(nano.est)}）；Mistral 5 Flash 422B 最小档 ${m5.r.tier.q} ${m5.r.tier.gb}GB（保真度 ${fmt2(m5.r.tier.fidelity)}，估算 ${fmt1(m5.est)}），两者都超出 24GB 单卡。`,
      `- **小显存（≤16GB）**：Inkling2 Mini ${ink.r.tier.q} ${ink.r.tier.gb}GB → 估算 ${fmt1(ink.est)}；Qwen3.8-27B ${p27.r.tier.q} ${p27.r.tier.gb}GB → 估算 ${fmt1(p27.est)}。`,
    ].join('\n');
  }
  return [
    `- **Full 12-item composite (4 models)**: ${sn(topComp.name)} has the highest composite (${fmt1(topComp.c.comp)}), but no tier fits 24GB — its smallest tier ${topComp.r.tier.q} ${topComp.r.tier.gb}GB (fidelity ${fmt2(topComp.r.tier.fidelity)}) → est. ${fmt1(topComp.est)}; ${sn(f1.name)} follows at ${fmt1(f1.c.comp)} and with ${f1.r.tier.q} (${f1.r.tier.gb}GB, fidelity ${fmt2(f1.r.tier.fidelity)}) → est. ${fmt1(f1.est)} it overtakes as the best estimate within 24GB.`,
    `- **Best 24GB pick**: ${sn(q4.name)} ${q4.r.tier.q} (${q4.r.tier.gb}GB, fidelity ${fmt2(q4.r.tier.fidelity)}) → estimated composite ${fmt1(q4.est)}, the highest among 12/12 models within 24GB.`,
    `- **Muse Glimmer 1.5-30B (${muse.c.cov}/12 partial coverage)**: composite over reported items ${fmt1(muse.c.comp)}; best within 24GB is ${muse.r.tier.q} (${muse.r.tier.gb}GB, fidelity ${fmt2(muse.r.tier.fidelity)}) → partial estimated composite ${fmt1(muse.est)}. The strongest 24GB option on its covered items, but ${NB - muse.c.cov} benchmarks are unreported — direction only.`,
    `- **Entry threshold of the extended models**: Mistral 5 Nano 95B starts at ${nano.r.tier.q} ${nano.r.tier.gb}GB (fidelity ${fmt2(nano.r.tier.fidelity)}, est. ${fmt1(nano.est)}); Mistral 5 Flash 422B starts at ${m5.r.tier.q} ${m5.r.tier.gb}GB (fidelity ${fmt2(m5.r.tier.fidelity)}, est. ${fmt1(m5.est)}). Both exceed a 24GB single card.`,
    `- **Small VRAM (≤16GB)**: Inkling2 Mini ${ink.r.tier.q} ${ink.r.tier.gb}GB → est. ${fmt1(ink.est)}; Qwen3.8-27B ${p27.r.tier.q} ${p27.r.tier.gb}GB → est. ${fmt1(p27.est)}.`,
  ].join('\n');
}

const commonLine = (zh) => commonRanked.map((x) => `${sn(x.name)} ${fmt1(x.est3)}`).join(' · ');
const counts = data.counts;
const facets = data.facets;
const nProto = facets.protocol.length;

/* ---------------- README.zh.md ---------------- */
const zh = `# LLM 量化基准矩阵 · 官方分 × 保真度 = 估算分

简体中文 · [English](README.md) · **在线直接用：<${SITE}>**（英文：<${SITE}en/>） · **GitHub：<${REPO_URL}>**

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`llm-quant-benchmarks\` \`model-selection\` \`VRAM\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Muse-Glimmer\` \`Mistral-5\` \`Inkling\`

> 本地可部署的量化模型怎么选？**官方原模型分 × 量化保真度 = 估算分** —— 先看 12 项归一化后的**综合分**，再按显存预算挑模型、挑量化档。
>
> 本仓接棒 [lifeidle/llm-quant-benchmarks](${PRED})（同一作者）：自 2026-12-21 起，模型、基准与量化档数据统一在本仓更新。

---

## 这是什么

同一个模型，量化到不同位宽、不同发布方的档位，能力保留差很多；而「量化后到底能跑到原来多少分」，很少有一个地方按显存预算直接给答案。

本仓把两层公开数字拼在一起，并汇总成一张综合总图：

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**
>
> **综合分(M) = 每项基准以全部收录模型的最高官方分 = 100 归一化后的等权算术平均**（只对模型已公布项取平均，标注覆盖 n/${NB}）
>
> **综合估算分(M, Q) = 综合分(M) × 保真度(Q) ÷ 100**

- **覆盖 ${counts.models} 个本地可部署开放模型**：${data.models.map((m) => m.name).join('、')}
- **${counts.tiers} 个量化档** × **${NB} 项基准官方分** × ⑤ 层筛选（模型 → 显存档位 → 量化族 → 位宽 → 发布方 / 评测口径），点阵图与明细表实时联动，点选任意一个点可锁定来源链接。
- 本仓同时是 **README 即看板** 与 **在线交互站**：仓根 \`index.html\` 直接由 GitHub Pages 托管在 <${SITE}>。

## 综合总览（首图 · 7 模型 × 12 项基准）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="七模型 · 12 项基准综合选型总览：每项基准最高官方分=100，柱高为 24GB 内最优档的估算达成率，底部为综合平均达成率" width="100%">
</picture>

**怎么读**：

- **上半部分（分组柱状图）**：每根柱 = 一个模型在该基准上的**估算达成率** = 官方分 × 24GB 内最优档保真度 ÷ 100 ÷ 该基准最高官方分 × 100。最高的官方分记作 100；**缺项留空不补**（Muse 只公布 5 项同名同协议分，Nano / M5-Flash 只公布 3 项 AA 同协议分）。
- **标 ＊** 的模型没有 ≤24GB 的档位（Flash-Next 66.4GB 起、Nano 26.76GB 起、M5-Flash 120.3GB 起），柱高用**最小档**作入门标杆。
- **底部三段综合条**：① **综合平均达成率（全 12 项）**——只在 4 个 12/12 覆盖的模型之间互比横比；② **扩展模型 · 部分覆盖**——只按各自已公布项平均，不与①直接比较；③ **共同 3 项**（Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA）——7 个模型全覆盖、同口径可比。
- 矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 综合分怎么算

| 模型 | 覆盖 | 综合分（已公布项） | 归一化口径 |
|---|---:|---:|---|
${data.models.map((m) => `| ${sn(m.name)} | ${comp.models[m.name].cov}/${NB} | ${fmt1(comp.models[m.name].comp)} | 每项最高官方分 = 100，等权平均${comp.models[m.name].full ? '' : '；缺项不补零'} |`).join('\n')}

- **为什么不全员用 12 项？** 新增模型官方只公布了部分同名基准：Muse 公布 TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) 共 5 项；Nano 与 M5-Flash 公布 TB 4.1 / FrontierCode 2.0 / AutomationBench-AA 共 3 项。缺的项**不补零、不估算**，因此部分覆盖模型的综合分只在自己已公布项内平均，标 †，不与 12/12 模型直接横比。
- **Elo 项**（AA-Briefcase）按比例折算（模型 Elo ÷ 最高 Elo × 100），只作方向参考，不作为等距分。
- **共同 3 项（同口径可比）**：${data.composite.common.map((k) => data.benchmarks.find((b) => b.key === k).name).join(' / ')} 的估算达成率均值 —— ${commonLine(true)}。
- 交互页默认指标即**综合分**；点任一单项基准按钮可切回该任务的估算分。

## 体积 × 综合估算分（散点总览）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png">
  <img src="assets/overview-scatter.png" alt="七模型 81 个量化档的体积 × 综合估算分散点图；竖虚线为 24GB 单卡预算" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算综合分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · 竖虚线 = 24GB 单卡预算 · **绿圈** = 24GB 内且保真度 ≥ 98% · **实心大点** = 推荐主档 · **虚线圈** = 部分覆盖模型（Muse† / Nano† / M5-Flash†，综合分只含已公布项）。矢量版：[assets/overview-scatter.svg](assets/overview-scatter.svg)（亮）/ [assets/overview-scatter-dark.svg](assets/overview-scatter-dark.svg)（暗）。

## 24GB 内每模型首选档（按综合分）

**12/12 完整覆盖（4 模型，可互比横比）**

${pickTable('zh')}

＊ 无 ≤24GB 档位的模型取**最小档**作为入门标杆：Nano（26.76GB）、M5-Flash（120.3GB）；Flash-Next 同理（66.4GB，列在上表）。

## 选型结论

${insights('zh')}

## 四维筛选怎么用（在线页）

| 层 | 取值 |
|---|---|
| ① 模型 | ${data.models.map((m) => m.name).join(' / ')} |
| ② 显存档位 | ${facets.vramTier.join(' / ')} |
| ③ 量化族 | ${facets.quantFamily.join(' / ')} |
| ④ 位宽 | ${facets.bits.join(' / ')} |
| ⑤ 发布方 / 评测口径 | ${facets.provider.length} 个发布方面板 · ${nProto} 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」「只看 24GB 内」两个快捷键一键收窄。

## ${NB} 项基准 · 官方原模型分（BF16）

${officialTable('zh')}

\`—\` = 该模型官方未公布该项同名同协议分（不补零、不拿别家口径凑数）。

## 模型扩展说明

- **新增 3 个模型（比上游 llm-quant-benchmarks 的估算口径多 1 个）**
  - **Muse Glimmer 1.5-30B**（Meta，2026-12-18，Apache 2.0，30B 稠密）：13 个 Unsloth UD v3.1 档（10.74–29.61GB）；保真度 = Unsloth Top-1（vs BF16 GGUF）。
  - **Mistral 5 Nano 95B**（Mistral AI × NVIDIA，2026-12-17，预览开放权重，95.2B MoE / 6.7B 激活）：9 档 = Unsloth UD 6 档（Top-1 vs lossless UD-Q8_K_XL）+ Magnitude GGUF 3 档（Top-1 vs 原生 MXFP4）。
  - **Mistral 5 Flash 422B**（Mistral AI × NVIDIA，2026-12-17，预览开放权重，422B MoE / 24.1B 激活）：5 档 = Xylolabs Model Zoo 4 档（Top-1 vs MXFP4 参考）+ ggml-org MXFP4 无损参考档（255.0GB）。
- **口径不同层**：旧 4 模型的保真度是发布方**下游准确率保持率**；Muse / Nano / M5-Flash 的保真度是 **Top-1 token 级一致率**（Magnitude 为 Forward-KL 同表 Top-1；Xylolabs 为第三方面板）。两者不可直接比较绝对数值，只判方向。
- **看了但没纳入估算矩阵的当红模型**：DeepSeek-V4.1-Flash-1214（MIT，Unsloth UD 9 档 233–508GB）在 12 项里只有 TB 4.1 同名且为 Claude Code harness，TB-Science / OSWorld 不在本矩阵；Kimi K3.1 Pro（2.8T，最小 GGUF 594GB）只公布 TB 4.0 等异口径项；Mistral 5 Flash 522B/Amazon Ergo 1.1T 等缺少逐档保真度或为闭源口径。它们记录在上游模型全景表中，**不在此处凑数**。

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分 / 综合分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 部分覆盖模型（†）的综合分只按已公布项平均，**不与 12/12 模型直接横比**；跨模型比综合请看「共同 3 项」。
- 「推荐主档」＝ 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：${data.dataChecked}。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| \`data/matrix4d.json\` | 单一真相源：${counts.tiers} 个量化档、${counts.models} 模型 × ${counts.benchmarks} 项官方分、保真度与来源链接、中英标签、官方分来源 |
| \`tools/compute.mjs\` | 综合分 / 共同 3 项 / 24GB 代表档的统一计算口径（站点、静态图、README、自检共用） |
| \`index.html\` · \`en/index.html\` | 在线交互页（中文 / English），默认综合分，GitHub Pages 直接吃仓根 |
| \`assets/overview*.svg\` / \`.png\` | 首图：综合总览（分组柱状图）；\`assets/overview-scatter*\`：体积 × 综合估算分散点（中英 × 明暗） |
| \`templates/\` · \`tools/\` | 页面模板与生成器（站点 / 静态图 / README / 品牌同步 / 自检） |
| \`LICENSE\` · \`LICENSE-DATA.md\` | 代码 MIT、数据 CC BY 4.0 |

\`\`\`bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # 一致性与资源自检
\`\`\`

> 数据上游：\`models.specul.com/benchmark\` 量化基准专栏；前身仓库：[llm-quant-benchmarks](${PRED})（已停止更新，数据在本仓续更）。

## 许可

- 代码（\`tools/\`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（\`data/\`、\`assets/overview*\`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
`;

/* ---------------- README.md (English) ---------------- */
const en = `# LLM Quant Benchmark Matrix · Official score × fidelity = estimated score

English · [简体中文](README.zh.md) · **Live: <${SITE}en/>** (Chinese: <${SITE}>) · **GitHub: <${REPO_URL}>**

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`llm-quant-benchmarks\` \`model-selection\` \`VRAM\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Muse-Glimmer\` \`Mistral-5\` \`Inkling\`

> How to choose a locally deployable quantized model? **Official score × quantisation fidelity = estimated score** — look at the 12-benchmark normalised **composite** first, then pick a model and quant tier that fits your VRAM budget.
>
> This repo succeeds [lifeidle/llm-quant-benchmarks](${PRED}) (same author): since 2026-12-21, all model, benchmark and quant-tier updates land here.

---

## What is this

The same model can lose very different amounts of capability depending on bit width and publisher. And "how much of the original score survives quantisation at my VRAM budget" rarely has a single place to look up.

This repo stitches two layers of public numbers together and rolls them into one composite overview:

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**
>
> **Composite(M) = equal-weight arithmetic mean of per-benchmark scores normalised to the highest official score among all covered models (=100)** (only over the items a model reports; coverage n/${NB} is shown)
>
> **Estimated composite(M, Q) = Composite(M) × Fidelity(Q) ÷ 100**

- **${counts.models} locally deployable open models**: ${data.models.map((m) => m.name).join(', ')}
- **${counts.tiers} quant tiers** × **${NB} official benchmark scores** × 5 filter layers (model → VRAM tier → quant family → bit width → publisher / protocol), with live scatter plot, detail table and click-to-lock source links.
- One repo, two faces: **README as dashboard** and **live interactive site** — the root \`index.html\` is served by GitHub Pages at <${SITE}en/>.

## Composite overview (lead chart · 7 models × 12 benchmarks)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="Seven-model 12-benchmark composite selection overview: each benchmark normalised to top official score = 100, bars show estimated achievement of the best tier within 24GB, composite bars at the bottom" width="100%">
</picture>

**How to read it**:

- **Top (grouped bars)**: each bar = a model's **estimated achievement** on that benchmark = official × best-tier-within-24GB fidelity ÷ 100 ÷ top official score × 100. The top official score is 100; **missing items are left blank, never filled** (Muse reports only 5 same-protocol items; Nano / M5-Flash only 3 AA same-protocol items).
- **Marked ＊** models have no tier ≤24GB (Flash-Next from 66.4GB, Nano from 26.76GB, M5-Flash from 120.3GB); the bar uses the **smallest tier** as the entry benchmark.
- **Bottom composite bars**: ① **composite mean achievement (all 12 items)** — comparable only among the four 12/12 models; ② **extended models · partial coverage** — averaged over reported items only, not directly comparable with ①; ③ **common 3 items** (Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA) — covered by all 7 models, same-protocol comparable.
- Vector: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## How the composite is computed

| Model | Coverage | Composite (reported items) | Normalisation |
|---|---:|---:|---|
${data.models.map((m) => `| ${sn(m.name)} | ${comp.models[m.name].cov}/${NB} | ${fmt1(comp.models[m.name].comp)} | per-benchmark max official = 100, equal-weight mean${comp.models[m.name].full ? '' : '; missing items are not zero-filled'} |`).join('\n')}

- **Why not 12 items for every model?** The new models only publish some same-name benchmarks: Muse reports TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) (5 items); Nano and M5-Flash report TB 4.1 / FrontierCode 2.0 / AutomationBench-AA (3 items). Missing items are **not zero-filled and not estimated**, so partial-coverage composites average only reported items, are marked †, and are not directly comparable with 12/12 models.
- **Elo items** (AA-Briefcase) are ratio-scaled (model Elo ÷ top Elo × 100) for direction only, not as an interval score.
- **Common 3 items (same-protocol comparable)**: mean estimated achievement on ${data.composite.common.map((k) => data.benchmarks.find((b) => b.key === k).name).join(' / ')} — ${commonLine(false)}.
- The interactive page defaults to the **composite** metric; click any single-benchmark button to switch back to that task's estimated score.

## Size × estimated composite (scatter overview)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter-en.png">
  <img src="assets/overview-scatter-en.png" alt="Size × estimated composite scatter for 81 quant tiers of seven models; dashed vertical line marks the 24GB single-GPU budget" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated composite (higher is better) · each dot is one quant tier, colour = model · dashed vertical line = 24GB single-GPU budget · **green ring** = within 24GB and fidelity ≥ 98% · **large solid dot** = recommended primary tier · **dashed ring** = partial-coverage model (Muse† / Nano† / M5-Flash†; composite over reported items only). Vector: [assets/overview-scatter-en.svg](assets/overview-scatter-en.svg) (light) / [assets/overview-scatter-en-dark.svg](assets/overview-scatter-en-dark.svg) (dark).

## Best tier per model within 24GB (by composite)

**12/12 full coverage (4 models, mutually comparable)**

${pickTable('en')}

＊ Models with no tier ≤24GB list their **smallest tier** as the entry benchmark: Nano (26.76GB), M5-Flash (120.3GB); Flash-Next likewise (66.4GB, in the table above).

## Takeaways

${insights('en')}

## How the four filters work (live page)

| Layer | Values |
|---|---|
| ① Model | ${data.models.map((m) => m.name).join(' / ')} |
| ② VRAM tier | ${facets.vramTier.join(' / ')} |
| ③ Quant family | ${facets.quantFamily.join(' / ')} |
| ④ Bit width | ${facets.bitsEn.join(' / ')} |
| ⑤ Publisher / protocol | ${facets.providerEn.length} publisher panels · ${nProto} evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. Two shortcuts — "recommended primary tiers only" and "within 24GB only" — narrow the set in one click.

## ${NB} benchmarks · official scores (BF16)

${officialTable('en')}

\`—\` = the model has not published a same-name same-protocol score for this item (no zero-fill, no substituting other protocols).

## Model expansion notes

- **Three new models (one more than the upstream llm-quant-benchmarks estimate set)**
  - **Muse Glimmer 1.5-30B** (Meta, 2026-12-18, Apache 2.0, 30B dense): 13 Unsloth UD v3.1 tiers (10.74–29.61GB); fidelity = Unsloth Top-1 (vs BF16 GGUF).
  - **Mistral 5 Nano 95B** (Mistral AI × NVIDIA, 2026-12-17, preview open weights, 95.2B MoE / 6.7B active): 9 tiers = 6 Unsloth UD (Top-1 vs lossless UD-Q8_K_XL) + 3 Magnitude GGUF (Top-1 vs native MXFP4).
  - **Mistral 5 Flash 422B** (Mistral AI × NVIDIA, 2026-12-17, preview open weights, 422B MoE / 24.1B active): 5 tiers = 4 Xylolabs Model Zoo (Top-1 vs MXFP4 reference) + ggml-org MXFP4 lossless reference (255.0GB).
- **Different fidelity layers**: the legacy four models use publisher **downstream accuracy retention**; Muse / Nano / M5-Flash use **Top-1 token-level agreement** (Magnitude reports Top-1 alongside forward KL; Xylolabs is a third-party panel). Absolute values are not directly comparable across layers — direction only.
- **Notable models considered but not in the estimate matrix**: DeepSeek-V4.1-Flash-1214 (MIT, Unsloth UD 9 tiers 233–508GB) only shares TB 4.1 among the 12 (and via a Claude Code harness), while TB-Science / OSWorld are outside this matrix; Kimi K3.1 Pro (2.8T, smallest GGUF 594GB) publishes TB 4.0 and other non-matching protocols; Mistral 5 Flash 522B / Amazon Ergo 1.1T etc. lack per-tier fidelity or are closed. They stay in the upstream model universe table — **no padding here**.

## Scope caveats

- Fidelity comes from each publisher's own panel; **protocols differ across models — use it for direction only, never cite the absolute score**. Values from different publishers for the same tier are not directly comparable.
- A share above 100% of official is variance around parity, **not evidence of surpassing the original weights**.
- Estimated scores and composites are directional results stitched across protocols: official benchmarks and quantisation self-tests share no common task subset, so they are **not citable measured scores**.
- Partial-coverage models (†) average only reported items and are **not directly comparable with 12/12 models**; use the common-3 composite for cross-model comparison.
- "Recommended tier" means the tier flagged as preferred within a model by the publisher or ledger — **not a cross-model ranking**.
- This site does not independently reproduce these scores; all are publisher self-tests or secondary processing of public data. **Data checked: ${data.dataChecked}.**

## Data and repository

| Path | Contents |
|---|---|
| \`data/matrix4d.json\` | Single source of truth: ${counts.tiers} quant tiers, ${counts.models} models × ${counts.benchmarks} official scores, fidelity with source links, zh/en labels, official-score provenance |
| \`tools/compute.mjs\` | Shared composite / common-3 / 24GB representative-tier logic (site, charts, README, checks) |
| \`index.html\` · \`en/index.html\` | Live interactive pages (Chinese / English), composite as default metric, served from repo root by GitHub Pages |
| \`assets/overview*.svg\` / \`.png\` | Lead chart: composite overview (grouped bars); \`assets/overview-scatter*\`: size × estimated composite scatter (zh/en × light/dark) |
| \`templates/\` · \`tools/\` | Page templates and generators (site / charts / README / brand sync / checks) |
| \`LICENSE\` · \`LICENSE-DATA.md\` | Code MIT, data CC BY 4.0 |

\`\`\`bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # data consistency and asset checks
\`\`\`

> Data upstream: the quantisation benchmark column at \`models.specul.com/benchmark\`; predecessor repo: [llm-quant-benchmarks](${PRED}) (frozen; data continues here).

## License

- Code (\`tools/\`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (\`data/\`, \`assets/overview*\`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
`;

fs.writeFileSync(path.join(ROOT, 'README.zh.md'), zh);
fs.writeFileSync(path.join(ROOT, 'README.md'), en);
console.log('README.zh.md', (Buffer.byteLength(zh) / 1024).toFixed(1) + ' KB');
console.log('README.md', (Buffer.byteLength(en) / 1024).toFixed(1) + ' KB');