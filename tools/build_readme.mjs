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
import { computeComposites, unifiedRefTier, officialOf } from './compute.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/matrix4d.json'), 'utf8'));
const comp = computeComposites(data);
const NB = data.benchmarks.length;
const SITE = 'https://quant.specul.com/';
const REPO_URL = data.repo;
const REPO_SHORT = 'speai/llm-quantization-benchmark';
const PRED = 'https://github.com/lifeidle/llm-quant-benchmarks';
const REFQ = data.composite.unifiedRef.q;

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

/* ---------------- tables ---------------- */
function refTable(lang) {
  const zh = lang === 'zh';
  const head = zh
    ? `| 模型 | 综合分（12 项） | 统一档 ${REFQ} | 体积 GB | 保真度 | 估算综合分 |\n|---|---:|---|---:|---:|---:|`
    : `| Model | Composite (12 items) | Unified tier ${REFQ} | Size GB | Fidelity | Est. composite |\n|---|---:|---|---:|---:|---:|`;
  const rows = fullRanked.map((x) => `| ${sn(x.name)} | ${fmt1(x.c.comp)} | ${x.r.q} | ${x.r.gb} | ${fmt2(x.r.fidelity)} | **${fmt1(x.est)}** |`);
  const head2 = zh
    ? `| 模型 | 覆盖 | 综合分（已公布项） | 统一档 ${REFQ} | 体积 GB | 保真度 | 估算综合分 |\n|---|---:|---:|---|---:|---:|---:|`
    : `| Model | Coverage | Composite (reported items) | Unified tier ${REFQ} | Size GB | Fidelity | Est. composite |\n|---|---:|---:|---|---:|---:|---:|`;
  const rows2 = partialRanked.map((x) => `| ${sn(x.name)} | ${x.c.cov}/${NB} | ${fmt1(x.c.comp)} | ${x.r.q} | ${x.r.gb} | ${fmt2(x.r.fidelity)} | **${fmt1(x.est)}** |`);
  return head + '\n' + rows.join('\n') + '\n\n' + head2 + '\n' + rows2.join('\n');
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

/* ---------------- insights ---------------- */
function insights(lang) {
  const zh = lang === 'zh';
  const topComp = fullByComp[0];
  const topEst = fullRanked[0];
  const flash = model('Qwen3.8-Flash-Next'), q4 = model('Qwen4-35B-A3B');
  const muse = model('Muse Glimmer 1.5-30B'), nano = model('Mistral 5 Nano 95B');
  if (zh) {
    return [
      `- **12 项全量综合（4 模型）**：${sn(topComp.name)} 综合分最高（${fmt1(topComp.c.comp)}），但在统一档 ${REFQ} 下保真度 ${fmt2(topComp.r.fidelity)}（${topComp.r.gb}GB）→ 估算综合分 ${fmt1(topComp.est)}；${sn(topEst.name)} 综合分 ${fmt1(topEst.c.comp)}，同档保真度 ${fmt2(topEst.r.fidelity)}（${topEst.r.gb}GB）→ 估算 ${fmt1(topEst.est)}，是 12/12 模型中统一档估算最高。`,
      `- **统一对照档的代价**：同为 Unsloth ${REFQ}，${sn(flash.name)} ${flash.r.gb}GB 保真度只有 ${fmt2(flash.r.fidelity)} → 估算 ${fmt1(flash.est)}；${sn(q4.name)} ${q4.r.gb}GB 保真度 ${fmt2(q4.r.fidelity)} → 估算 ${fmt1(q4.est)}。大 MoE 的低位量化损失在低比特档更明显，选型不能只看满血综合分。`,
      `- **Muse Glimmer 1.5-30B（${muse.c.cov}/${NB} 部分覆盖）**：已公布项综合分 ${fmt1(muse.c.comp)}；统一档 ${muse.r.q} ${muse.r.gb}GB（保真度 ${fmt2(muse.r.fidelity)}）→ 部分综合估算 ${fmt1(muse.est)}。只按已公布项平均，缺 ${NB - muse.c.cov} 项官方分，不与 12/12 模型直接横比。`,
      `- **Mistral 5 Nano 95B（${nano.c.cov}/${NB} 部分覆盖）**：已公布项综合分 ${fmt1(nano.c.comp)}；统一档 ${nano.r.q} ${nano.r.gb}GB（保真度 ${fmt2(nano.r.fidelity)}）→ 部分综合估算 ${fmt1(nano.est)}。覆盖仅 ${nano.c.cov} 项，只作方向参考。`,
      `- **体积跨度**：收录 ${data.counts.tiers} 档覆盖 ${allMinGb}–${allMaxGb}GB；统一对照档 ${REFQ} 下最小是 ${sn(q4.name)} ${q4.r.gb}GB、最大是 ${sn(flash.name)} ${flash.r.gb}GB。`,
    ].join('\n');
  }
  return [
    `- **Full 12-item composite (4 models)**: ${sn(topComp.name)} has the highest composite (${fmt1(topComp.c.comp)}), but at the unified tier ${REFQ} its fidelity is ${fmt2(topComp.r.fidelity)} (${topComp.r.gb}GB) → estimated composite ${fmt1(topComp.est)}; ${sn(topEst.name)} has composite ${fmt1(topEst.c.comp)} with tier fidelity ${fmt2(topEst.r.fidelity)} (${topEst.r.gb}GB) → estimated ${fmt1(topEst.est)}, the highest unified-tier estimate among 12/12 models.`,
    `- **The cost of a common tier**: at the same Unsloth ${REFQ}, ${sn(flash.name)} is ${flash.r.gb}GB with only ${fmt2(flash.r.fidelity)} fidelity → estimated ${fmt1(flash.est)}; ${sn(q4.name)} is ${q4.r.gb}GB with ${fmt2(q4.r.fidelity)} → estimated ${fmt1(q4.est)}. Low-bit loss is heavier for the large MoE, so full-precision composite alone does not decide selection.`,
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

/* ---------------- README.zh.md ---------------- */
const zh = `# LLM Quantization Benchmark · 官方分 × 保真度 = 估算分

简体中文 · [English](README.md) · **在线直接用：<${SITE}>**（英文：<${SITE}en/>） · **基准专栏：<${SITE}benchmark/>** · **GitHub：<${REPO_URL}>**

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`llm-quantization-benchmark\` \`llm-quant-benchmarks\` \`model-selection\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Muse-Glimmer\` \`Mistral-5\` \`Inkling\`

> 本地可部署的量化模型怎么选？**官方原模型分 × 量化保真度 = 估算分** —— 先看 12 项归一化后的**综合分**，再用统一对照档 Unsloth ${REFQ} 横向比较 ${counts.models} 个模型，在线页可按体积、量化族、位宽逐层筛选到具体档位。
>
> 本仓接棒 [lifeidle/llm-quant-benchmarks](${PRED})（同一作者）：自 2026-12-21 起，模型、基准与量化档数据统一在本仓更新。

---

## 这是什么

同一个模型，量化到不同位宽、不同发布方的档位，能力保留差很多；而「量化后到底能跑到原来多少分」，很少有一个地方直接给答案。

本仓把两层公开数字拼在一起，并汇总成一张综合总图：

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**
>
> **综合分(M) = 每项基准以全部收录模型的最高官方分 = 100 归一化后的等权算术平均**（只对模型已公布项取平均，标注覆盖 n/${NB}）
>
> **综合估算分(M, Q) = 综合分(M) × 保真度(Q) ÷ 100**

- **覆盖 ${counts.models} 个本地可部署开放模型**：${data.models.map((m) => m.name).join('、')}
- **${counts.tiers} 个量化档** × **${NB} 项基准官方分** × 五层筛选（模型 → 体积档位 → 量化族 → 位宽 → 发布方 / 评测口径），点阵图与明细表实时联动，点选任意一个点可锁定来源链接。
- 本仓同时是 **README 即看板** 与 **在线交互站**：仓根 \`index.html\` 直接由 GitHub Pages 托管在 <${SITE}>。

## 综合总览（首图 · ${counts.models} 模型 × ${NB} 项基准）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="${counts.models} 模型 · ${NB} 项基准综合选型总览：每项基准最高官方分=100，柱高为统一对照档 Unsloth ${REFQ} 的估算达成率，底部为综合平均达成率" width="100%">
</picture>

**怎么读**：

- **统一对照档**：${counts.models} 个模型唯一共同拥有的同名 Unsloth GGUF 档 **${REFQ}**（体积从 9.14GB 到 78.9GB 不等）。每根柱 = 一个模型在该基准上的**估算达成率** = 官方分 × 统一档保真度 ÷ 100 ÷ 该基准最高官方分 × 100。最高的官方分记作 100；**缺项留空不补**（Muse 只公布 5 项同名同协议分，Nano 只公布 3 项 AA 同协议分）。
- **该档各模型保真度**：${refLine(true)}。
- **口径提醒**：同一档位下保真度口径仍不同层——Qwen4 为汇总准确率（下游保持率），27B 为 ISTA 同协议复测，Flash-Next / Inkling / Muse / Nano 为 Unsloth Top-1 一致率；跨模型只比方向，不引用绝对分。
- **底部三段综合条**：① **综合平均达成率（全 12 项）**——只在 4 个 12/12 覆盖的模型之间互比横比；② **扩展模型 · 部分覆盖**——Muse（5/${NB}）与 Nano（3/${NB}），只按各自已公布项平均，不与①直接比较；③ **共同 3 项**（Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA）——${counts.models} 个模型全覆盖、同口径可比。
- 矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 综合分怎么算

| 模型 | 覆盖 | 综合分（已公布项） | 归一化口径 |
|---|---:|---:|---|
${data.models.map((m) => `| ${sn(m.name)} | ${comp.models[m.name].cov}/${NB} | ${fmt1(comp.models[m.name].comp)} | 每项最高官方分 = 100，等权平均${comp.models[m.name].full ? '' : '；缺项不补零'} |`).join('\n')}

- **为什么不全员用 12 项？** 新增模型官方只公布了部分同名基准：Muse 公布 TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) 共 5 项；Nano 公布 TB 4.1 / FrontierCode 2.0 / AutomationBench-AA 共 3 项。缺的项**不补零、不估算**，因此部分覆盖模型的综合分只在自己已公布项内平均，标 †，不与 12/12 模型直接横比。
- **Elo 项**（AA-Briefcase）按比例折算（模型 Elo ÷ 最高 Elo × 100），只作方向参考，不作为等距分。
- **共同 3 项（同口径可比）**：${data.composite.common.map((k) => data.benchmarks.find((b) => b.key === k).name).join(' / ')} 的估算达成率均值（统一档 ${REFQ}）—— ${commonLine(true)}。
- 交互页默认指标即**综合分**；点任一单项基准按钮可切回该任务的估算分。

## 体积 × 综合估算分（散点总览）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png">
  <img src="assets/overview-scatter.png" alt="${counts.models} 模型 ${counts.tiers} 个量化档的体积 × 综合估算分散点图" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算综合分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · **绿圈** = 保真度 ≥ 98% · **实心大点** = 推荐主档 · **虚线圈** = 部分覆盖模型（Muse† / Nano†，综合分只含已公布项）· **文字标注** = 各模型的统一对照档 ${REFQ}。矢量版：[assets/overview-scatter.svg](assets/overview-scatter.svg)（亮）/ [assets/overview-scatter-dark.svg](assets/overview-scatter-dark.svg)（暗）。

## 统一对照档 Unsloth ${REFQ}（按估算综合分）

**12/12 完整覆盖（4 模型，可互比横比）**

${refTable('zh')}

## 选型结论

${insights('zh')}

## 筛选怎么用（在线页）

| 层 | 取值 |
|---|---|
| ① 模型 | ${data.models.map((m) => m.name).join(' / ')} |
| ② 体积档位 | ${facets.vramTier.join(' / ')} |
| ③ 量化族 | ${facets.quantFamily.join(' / ')} |
| ④ 位宽 | ${facets.bits.join(' / ')} |
| ⑤ 发布方 / 评测口径 | ${facets.provider.length} 个发布方面板 · ${nProto} 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」快捷键一键收窄。

## ${NB} 项基准 · 官方原模型分（BF16）

${officialTable('zh')}

\`—\` = 该模型官方未公布该项同名同协议分（不补零、不拿别家口径凑数）。

## 模型扩展说明

- **新增模型（相对原始 4 模型估算口径）**
  - **Muse Glimmer 1.5-30B**（Meta，2026-12-18，Apache 2.0，30B 稠密）：13 个 Unsloth UD v3.1 档（10.74–29.61GB）；保真度 = Unsloth Top-1（vs BF16 GGUF）。
  - **Mistral 5 Nano 95B**（Mistral AI × NVIDIA，2026-12-17，预览开放权重，95.2B MoE / 6.7B 激活）：9 档 = Unsloth UD 6 档（Top-1 vs lossless UD-Q8_K_XL）+ Magnitude GGUF 3 档（Top-1 vs 原生 MXFP4）。
- **为统一对照补入的同名 Unsloth 档**：Flash-Next 补入 ${REFQ} 78.9GB（Unsloth 官方 Top-1 82.72% vs Q8_0）；Inkling2 Mini 补入 ${REFQ} 9.14GB（Unsloth 官方 Top-1 91.60% vs UD-Q8_K_XL）。加上原有的 Qwen4 / 27B / Muse / Nano，${REFQ} 成为 6 个模型唯一共同拥有的同名 Unsloth GGUF 档。
- **已移出**：Mistral 5 Flash 422B（120.3–255GB）体积过大，把散点图右端拉空、对比失衡，2026-12-21 移出估算矩阵，不再纳入总览与档位表。
- **口径不同层**：Qwen4 / 27B / Inkling / Flash-Next 等原始档的保真度多为发布方**下游准确率保持率**或同协议复测；Muse / Nano 以及新补的 Flash-Next / Inkling Unsloth 档为 **Top-1 token 级一致率**。两者不可直接比较绝对数值，只判方向。
- **看了但没纳入估算矩阵的当红模型**：DeepSeek-V4.1-Flash-1214（MIT，Unsloth UD 9 档 233–508GB）在 12 项里只有 TB 4.1 同名且为 Claude Code harness，TB-Science / OSWorld 不在本矩阵；Kimi K3.1 Pro（2.8T，最小 GGUF 594GB）只公布 TB 4.0 等异口径项；Amazon Ergo 1.1T 等缺少逐档保真度。它们记录在上游模型全景表中，**不在此处凑数**。

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 综合总览首图统一使用 Unsloth ${REFQ} 档的量化名，但该档保真度口径不完全同层（见上），仍只作方向性横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分 / 综合分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 部分覆盖模型（†）的综合分只按已公布项平均，**不与 12/12 模型直接横比**；跨模型比综合请看「共同 3 项」。
- 「推荐主档」＝ 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：${data.dataChecked}。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| \`data/matrix4d.json\` | 单一真相源：${counts.tiers} 个量化档、${counts.models} 模型 × ${counts.benchmarks} 项官方分、保真度与来源链接、中英标签、官方分来源、统一对照档映射 |
| \`tools/compute.mjs\` | 综合分 / 共同 3 项 / 统一对照档的统一计算口径（站点、静态图、README、自检共用） |
| \`index.html\` · \`en/index.html\` | 在线交互页（中文 / English），默认综合分，GitHub Pages 直接吃仓根 |
| \`assets/overview*.svg\` / \`.png\` | 首图：综合总览（分组柱状图，统一档 ${REFQ}）；\`assets/overview-scatter*\`：体积 × 综合估算分散点（中英 × 明暗） |
| \`templates/\` · \`tools/\` | 页面模板与生成器（站点 / 静态图 / README / 品牌同步 / 自检） |
| \`LICENSE\` · \`LICENSE-DATA.md\` | 代码 MIT、数据 CC BY 4.0 |

\`\`\`bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # 一致性与资源自检
\`\`\`

> 量化基准专栏（已迁移至本站）：<${SITE}benchmark/>（含 12 项基准独立页、机构共同性 16×19 与来源台账）；前身仓库：[llm-quant-benchmarks](${PRED})（已停止更新，数据在本仓续更）。仓库：<https://github.com/${REPO_SHORT}>。

## 许可

- 代码（\`tools/\`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（\`data/\`、\`assets/overview*\`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
`;

/* ---------------- README.md (English) ---------------- */
const en = `# LLM Quantization Benchmark · Official score × fidelity = estimated score

English · [简体中文](README.zh.md) · **Live: <${SITE}en/>** (Chinese: <${SITE}>) · **Benchmark column: <${SITE}en/benchmark/>** · **GitHub: <${REPO_URL}>**

\`GGUF\` \`quantization\` \`quantization-benchmark\` \`llm-quantization-benchmark\` \`llm-quant-benchmarks\` \`model-selection\` \`fidelity\` \`local-llm\` \`Qwen4\` \`Muse-Glimmer\` \`Mistral-5\` \`Inkling\`

> How to choose a locally deployable quantized model? **Official score × quantization fidelity = estimated score** — look at the 12-benchmark normalised **composite** first, then compare the ${counts.models} models at one unified reference tier, Unsloth ${REFQ}; the live page narrows down to individual tiers by size, quant family and bit width.
>
> This repo succeeds [lifeidle/llm-quant-benchmarks](${PRED}) (same author): since 2026-12-21, all model, benchmark and quant-tier updates land here.

---

## What is this

The same model can lose very different amounts of capability depending on bit width and publisher. And "how much of the original score survives quantisation" rarely has a single place to look up.

This repo stitches two layers of public numbers together and rolls them into one composite overview:

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**
>
> **Composite(M) = equal-weight arithmetic mean of per-benchmark scores normalised to the highest official score among all covered models (=100)** (only over the items a model reports; coverage n/${NB} is shown)
>
> **Estimated composite(M, Q) = Composite(M) × Fidelity(Q) ÷ 100**

- **${counts.models} locally deployable open models**: ${data.models.map((m) => m.name).join(', ')}
- **${counts.tiers} quant tiers** × **${NB} official benchmark scores** × five filter layers (model → size tier → quant family → bit width → publisher / protocol), with live scatter plot, detail table and click-to-lock source links.
- One repo, two faces: **README as dashboard** and **live interactive site** — the root \`index.html\` is served by GitHub Pages at <${SITE}en/>.

## Composite overview (lead chart · ${counts.models} models × ${NB} benchmarks)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="${counts.models}-model ${NB}-benchmark composite selection overview: each benchmark normalised to top official score = 100, bars show estimated achievement at the unified Unsloth ${REFQ} tier, composite bars at the bottom" width="100%">
</picture>

**How to read it**:

- **Unified reference tier**: **${REFQ}**, the only same-name Unsloth GGUF tier shared by all ${counts.models} models (sizes range from 9.14GB to 78.9GB). Each bar = a model's **estimated achievement** on that benchmark = official × unified-tier fidelity ÷ 100 ÷ top official score × 100. The top official score is 100; **missing items are left blank, never filled** (Muse reports only 5 same-protocol items; Nano only 3 AA same-protocol items).
- **Fidelity at this tier**: ${refLine(false)}.
- **Layer caveat**: even at the same tier the fidelity layer differs — Qwen4 uses aggregate accuracy retention, 27B uses the ISTA same-protocol re-test, Flash-Next / Inkling / Muse / Nano use Unsloth Top-1 agreement; compare direction only, never cite absolute values.
- **Bottom composite bars**: ① **composite mean achievement (all 12 items)** — comparable only among the four 12/12 models; ② **extended models · partial coverage** — Muse (5/${NB}) and Nano (3/${NB}), averaged over reported items only, not directly comparable with ①; ③ **common 3 items** (Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA) — covered by all ${counts.models} models, same-protocol comparable.
- Vector: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## How the composite is computed

| Model | Coverage | Composite (reported items) | Normalisation |
|---|---:|---:|---|
${data.models.map((m) => `| ${sn(m.name)} | ${comp.models[m.name].cov}/${NB} | ${fmt1(comp.models[m.name].comp)} | per-benchmark max official = 100, equal-weight mean${comp.models[m.name].full ? '' : '; missing items are not zero-filled'} |`).join('\n')}

- **Why not 12 items for every model?** The new models only publish some same-name benchmarks: Muse reports TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) (5 items); Nano reports TB 4.1 / FrontierCode 2.0 / AutomationBench-AA (3 items). Missing items are **not zero-filled and not estimated**, so partial-coverage composites average only reported items, are marked †, and are not directly comparable with 12/12 models.
- **Elo items** (AA-Briefcase) are ratio-scaled (model Elo ÷ top Elo × 100) for direction only, not as an interval score.
- **Common 3 items (same-protocol comparable)**: mean estimated achievement on ${data.composite.common.map((k) => data.benchmarks.find((b) => b.key === k).name).join(' / ')} at the unified tier ${REFQ} — ${commonLine(false)}.
- The interactive page defaults to the **composite** metric; click any single-benchmark button to switch back to that task's estimated score.

## Size × estimated composite (scatter overview)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter-en.png">
  <img src="assets/overview-scatter-en.png" alt="Size × estimated composite scatter for ${counts.tiers} quant tiers of ${counts.models} models" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated composite (higher is better) · each dot is one quant tier, colour = model · **green ring** = fidelity ≥ 98% · **large solid dot** = recommended primary tier · **dashed ring** = partial-coverage model (Muse† / Nano†; composite over reported items only) · **text label** = each model's unified reference tier ${REFQ}. Vector: [assets/overview-scatter-en.svg](assets/overview-scatter-en.svg) (light) / [assets/overview-scatter-en-dark.svg](assets/overview-scatter-en-dark.svg) (dark).

## Unified reference tier Unsloth ${REFQ} (by estimated composite)

**12/12 full coverage (4 models, mutually comparable)**

${refTable('en')}

## Takeaways

${insights('en')}

## How the filters work (live page)

| Layer | Values |
|---|---|
| ① Model | ${data.models.map((m) => m.name).join(' / ')} |
| ② Size tier | ${facets.vramTier.join(' / ')} |
| ③ Quant family | ${facets.quantFamily.join(' / ')} |
| ④ Bit width | ${facets.bitsEn.join(' / ')} |
| ⑤ Publisher / protocol | ${facets.providerEn.length} publisher panels · ${nProto} evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. The "recommended primary tiers only" shortcut narrows the set in one click.

## ${NB} benchmarks · official scores (BF16)

${officialTable('en')}

\`—\` = the model has not published a same-name same-protocol score for this item (no zero-fill, no substituting other protocols).

## Model expansion notes

- **New models (relative to the original 4-model estimate set)**
  - **Muse Glimmer 1.5-30B** (Meta, 2026-12-18, Apache 2.0, 30B dense): 13 Unsloth UD v3.1 tiers (10.74–29.61GB); fidelity = Unsloth Top-1 (vs BF16 GGUF).
  - **Mistral 5 Nano 95B** (Mistral AI × NVIDIA, 2026-12-17, preview open weights, 95.2B MoE / 6.7B active): 9 tiers = 6 Unsloth UD (Top-1 vs lossless UD-Q8_K_XL) + 3 Magnitude GGUF (Top-1 vs native MXFP4).
- **Same-name Unsloth tiers added for the unified comparison**: Flash-Next adds ${REFQ} 78.9GB (Unsloth official Top-1 82.72% vs Q8_0); Inkling2 Mini adds ${REFQ} 9.14GB (Unsloth official Top-1 91.60% vs UD-Q8_K_XL). Together with the existing Qwen4 / 27B / Muse / Nano tiers, ${REFQ} is the only same-name Unsloth GGUF tier shared by all six models.
- **Removed**: Mistral 5 Flash 422B (120.3–255GB) was too large — it stretched the scatter plot and left the right side empty — so it was removed from the estimate matrix on 2026-12-21 (no longer in the overview or tier table).
- **Different fidelity layers**: original tiers of Qwen4 / 27B / Inkling / Flash-Next mostly use publisher **downstream accuracy retention** or same-protocol re-tests; Muse / Nano and the newly added Unsloth tiers for Flash-Next / Inkling use **Top-1 token-level agreement**. Absolute values are not directly comparable across layers — direction only.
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
| \`data/matrix4d.json\` | Single source of truth: ${counts.tiers} quant tiers, ${counts.models} models × ${counts.benchmarks} official scores, fidelity with source links, zh/en labels, official-score provenance, unified-reference tier mapping |
| \`tools/compute.mjs\` | Shared composite / common-3 / unified-reference-tier logic (site, charts, README, checks) |
| \`index.html\` · \`en/index.html\` | Live interactive pages (Chinese / English), composite as default metric, served from repo root by GitHub Pages |
| \`assets/overview*.svg\` / \`.png\` | Lead chart: composite overview (grouped bars at unified tier ${REFQ}); \`assets/overview-scatter*\`: size × estimated composite scatter (zh/en × light/dark) |
| \`templates/\` · \`tools/\` | Page templates and generators (site / charts / README / brand sync / checks) |
| \`LICENSE\` · \`LICENSE-DATA.md\` | Code MIT, data CC BY 4.0 |

\`\`\`bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # data consistency and asset checks
\`\`\`

> Benchmark column (migrated onto this site): <${SITE}en/benchmark/> (12 standalone benchmark pages, 16×19 institutional commonality and source ledger); predecessor repo: [llm-quant-benchmarks](${PRED}) (frozen; data continues here). Repository: <https://github.com/${REPO_SHORT}>.

## License

- Code (\`tools/\`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (\`data/\`, \`assets/overview*\`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
`;

fs.writeFileSync(path.join(ROOT, 'README.zh.md'), zh);
fs.writeFileSync(path.join(ROOT, 'README.md'), en);
console.log('README.zh.md', (Buffer.byteLength(zh) / 1024).toFixed(1) + ' KB');
console.log('README.md', (Buffer.byteLength(en) / 1024).toFixed(1) + ' KB');