# LLM Quantization Benchmark · 官方分 × 保真度 = 估算分

简体中文 · [English](README.md) · **在线直接用：<https://quant.specul.com/>**（英文：<https://quant.specul.com/en/>） · **基准专栏：<https://quant.specul.com/benchmark/>** · **GitHub：<https://github.com/speai/llm-quantization-benchmark>**

`GGUF` `quantization` `quantization-benchmark` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5` `Inkling`

> 本地可部署的量化模型怎么选？**官方原模型分 × 量化保真度 = 估算分** —— 先看 12 项归一化后的**综合分**，再用统一对照档 Unsloth UD-Q2_K_XL 横向比较 6 个模型，在线页可按体积、量化族、位宽逐层筛选到具体档位。
>
> 本仓接棒 [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（同一作者）：自 2026-12-21 起，模型、基准与量化档数据统一在本仓更新。

---

## 这是什么

同一个模型，量化到不同位宽、不同发布方的档位，能力保留差很多；而「量化后到底能跑到原来多少分」，很少有一个地方直接给答案。

本仓把两层公开数字拼在一起，并汇总成一张综合总图：

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**
>
> **综合分(M) = 每项基准以全部收录模型的最高官方分 = 100 归一化后的等权算术平均**（只对模型已公布项取平均，标注覆盖 n/12）
>
> **综合估算分(M, Q) = 综合分(M) × 保真度(Q) ÷ 100**

- **覆盖 6 个本地可部署开放模型**：Qwen4-35B-A3B、Qwen3.8-Flash-Next、Qwen3.8-27B、Inkling2 Mini、Muse Glimmer 1.5-30B、Mistral 5 Nano 95B
- **78 个量化档** × **12 项基准官方分** × 五层筛选（模型 → 体积档位 → 量化族 → 位宽 → 发布方 / 评测口径），点阵图与明细表实时联动，点选任意一个点可锁定来源链接。
- 本仓同时是 **README 即看板** 与 **在线交互站**：仓根 `index.html` 直接由 GitHub Pages 托管在 <https://quant.specul.com/>。

## 综合总览（首图 · 6 模型 × 12 项基准）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="6 模型 · 12 项基准综合选型总览：每项基准最高官方分=100，柱高为统一对照档 Unsloth UD-Q2_K_XL 的估算达成率，底部为综合平均达成率" width="100%">
</picture>

**怎么读**：

- **统一对照档**：6 个模型唯一共同拥有的同名 Unsloth GGUF 档 **UD-Q2_K_XL**（体积从 9.14GB 到 78.9GB 不等）。每根柱 = 一个模型在该基准上的**估算达成率** = 官方分 × 统一档保真度 ÷ 100 ÷ 该基准最高官方分 × 100。最高的官方分记作 100；**缺项留空不补**（Muse 只公布 5 项同名同协议分，Nano 只公布 3 项 AA 同协议分）。
- **该档各模型保真度**：Qwen4 16.2GB (99.48%) · Flash-Next 78.9GB (82.72%) · 27B 9.8GB (95.52%) · Inkling 9.14GB (91.60%) · Muse 12.44GB (91.30%) · Nano 38.33GB (91.27%)。
- **口径提醒**：同一档位下保真度口径仍不同层——Qwen4 为汇总准确率（下游保持率），27B 为 ISTA 同协议复测，Flash-Next / Inkling / Muse / Nano 为 Unsloth Top-1 一致率；跨模型只比方向，不引用绝对分。
- **底部三段综合条**：① **综合平均达成率（全 12 项）**——只在 4 个 12/12 覆盖的模型之间互比横比；② **扩展模型 · 部分覆盖**——Muse（5/12）与 Nano（3/12），只按各自已公布项平均，不与①直接比较；③ **共同 3 项**（Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA）——6 个模型全覆盖、同口径可比。
- 矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 综合分怎么算

| 模型 | 覆盖 | 综合分（已公布项） | 归一化口径 |
|---|---:|---:|---|
| Qwen4 | 12/12 | 89.0 | 每项最高官方分 = 100，等权平均 |
| Flash-Next | 12/12 | 89.7 | 每项最高官方分 = 100，等权平均 |
| 27B | 12/12 | 73.8 | 每项最高官方分 = 100，等权平均 |
| Inkling | 12/12 | 71.9 | 每项最高官方分 = 100，等权平均 |
| Muse | 5/12 | 96.8 | 每项最高官方分 = 100，等权平均；缺项不补零 |
| Nano | 3/12 | 98.0 | 每项最高官方分 = 100，等权平均；缺项不补零 |

- **为什么不全员用 12 项？** 新增模型官方只公布了部分同名基准：Muse 公布 TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) 共 5 项；Nano 公布 TB 4.1 / FrontierCode 2.0 / AutomationBench-AA 共 3 项。缺的项**不补零、不估算**，因此部分覆盖模型的综合分只在自己已公布项内平均，标 †，不与 12/12 模型直接横比。
- **Elo 项**（AA-Briefcase）按比例折算（模型 Elo ÷ 最高 Elo × 100），只作方向参考，不作为等距分。
- **共同 3 项（同口径可比）**：Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA 的估算达成率均值（统一档 UD-Q2_K_XL）—— Nano 89.4 · Muse 86.9 · Flash-Next 67.6 · Qwen4 66.4 · 27B 43.8 · Inkling 39.4。
- 交互页默认指标即**综合分**；点任一单项基准按钮可切回该任务的估算分。

## 体积 × 综合估算分（散点总览）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png">
  <img src="assets/overview-scatter.png" alt="6 模型 78 个量化档的体积 × 综合估算分散点图" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算综合分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · **绿圈** = 保真度 ≥ 98% · **实心大点** = 推荐主档 · **虚线圈** = 部分覆盖模型（Muse† / Nano†，综合分只含已公布项）· **文字标注** = 各模型的统一对照档 UD-Q2_K_XL。矢量版：[assets/overview-scatter.svg](assets/overview-scatter.svg)（亮）/ [assets/overview-scatter-dark.svg](assets/overview-scatter-dark.svg)（暗）。

## 统一对照档 Unsloth UD-Q2_K_XL（按估算综合分）

**12/12 完整覆盖（4 模型，可互比横比）**

| 模型 | 综合分（12 项） | 统一档 UD-Q2_K_XL | 体积 GB | 保真度 | 估算综合分 |
|---|---:|---|---:|---:|---:|
| Qwen4 | 89.0 | UD-Q2_K_XL | 16.2 | 99.48% | **88.6** |
| Flash-Next | 89.7 | UD-Q2_K_XL | 78.9 | 82.72% | **74.2** |
| 27B | 73.8 | UD-Q2_K_XL | 9.8 | 95.52% | **70.5** |
| Inkling | 71.9 | UD-Q2_K_XL | 9.14 | 91.60% | **65.8** |

| 模型 | 覆盖 | 综合分（已公布项） | 统一档 UD-Q2_K_XL | 体积 GB | 保真度 | 估算综合分 |
|---|---:|---:|---|---:|---:|---:|
| Nano | 3/12 | 98.0 | UD-Q2_K_XL | 38.33 | 91.27% | **89.4** |
| Muse | 5/12 | 96.8 | UD-Q2_K_XL | 12.44 | 91.30% | **88.4** |

## 选型结论

- **12 项全量综合（4 模型）**：Flash-Next 综合分最高（89.7），但在统一档 UD-Q2_K_XL 下保真度 82.72%（78.9GB）→ 估算综合分 74.2；Qwen4 综合分 89.0，同档保真度 99.48%（16.2GB）→ 估算 88.6，是 12/12 模型中统一档估算最高。
- **统一对照档的代价**：同为 Unsloth UD-Q2_K_XL，Flash-Next 78.9GB 保真度只有 82.72% → 估算 74.2；Qwen4 16.2GB 保真度 99.48% → 估算 88.6。大 MoE 的低位量化损失在低比特档更明显，选型不能只看满血综合分。
- **Muse Glimmer 1.5-30B（5/12 部分覆盖）**：已公布项综合分 96.8；统一档 UD-Q2_K_XL 12.44GB（保真度 91.30%）→ 部分综合估算 88.4。只按已公布项平均，缺 7 项官方分，不与 12/12 模型直接横比。
- **Mistral 5 Nano 95B（3/12 部分覆盖）**：已公布项综合分 98.0；统一档 UD-Q2_K_XL 38.33GB（保真度 91.27%）→ 部分综合估算 89.4。覆盖仅 3 项，只作方向参考。
- **体积跨度**：收录 78 档覆盖 3.85–83.6GB；统一对照档 UD-Q2_K_XL 下最小是 Qwen4 16.2GB、最大是 Flash-Next 78.9GB。

## 筛选怎么用（在线页）

| 层 | 取值 |
|---|---|
| ① 模型 | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B |
| ② 体积档位 | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ 量化族 | UD-Q / UD-IQ / GSQ-RCO / KLX / LAMQ / IQ / Q3_K / Q4_K / Q5_K / Q6_K / Q8_0 / MXFP4 |
| ④ 位宽 | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit / 自定义 |
| ⑤ 发布方 / 评测口径 | 7 个发布方面板 · 12 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」快捷键一键收窄。

## 12 项基准 · 官方原模型分（BF16）

| 基准 | Qwen4 | Flash-Next | 27B | Inkling | Muse | Nano |
|---|---:|---:|---:|---:|---:|---:|
| Terminal Bench 4.1 | 21.2 | 24.2 | 5.6 | 5.6 | 34.9 | 32.8 |
| DeepSWE v1.1 | 61.8 | 58.7 | 42.2 | 48.2 | 74.1 | — |
| FrontierCode 2.0 | 16.1 | 27.1 | 14.9 | 15.1 | 26.2 | 28.2 |
| NL2Repo | 51.7 | 48.1 | 42.3 | 41.8 | — | — |
| APEX Agents 1.1 | 59 | 61 | 47.5 | 50.9 | — | — |
| Work360 | 42.9 | 43.7 | 37.1 | 30.4 | — | — |
| AutomationBench-AA | 57.9 | 55.9 | 48.2 | 41.8 | 65 | 70.2 |
| HealthBench Pro | 47.4 | 34.8 | 29.8 | 45.7 | — | — |
| GPQA | 86.9 | 91.7 | 89.2 | 86.9 | — | — |
| Chartography | 27.8 | 24.6 | 27.8 | 22.1 | — | — |
| VideoIndex | 52.9 | 51.4 | 51.9 | 44 | — | — |
| AA-Briefcase (Elo) | 1486 | 1567 | 1391 | 1263 | 1547 | — |
| **综合分（覆盖）** | **89.0** (12/12) | **89.7** (12/12) | **73.8** (12/12) | **71.9** (12/12) | **96.8** (5/12) | **98.0** (3/12) |

`—` = 该模型官方未公布该项同名同协议分（不补零、不拿别家口径凑数）。

## 模型扩展说明

- **新增模型（相对原始 4 模型估算口径）**
  - **Muse Glimmer 1.5-30B**（Meta，2026-12-18，Apache 2.0，30B 稠密）：13 个 Unsloth UD v3.1 档（10.74–29.61GB）；保真度 = Unsloth Top-1（vs BF16 GGUF）。
  - **Mistral 5 Nano 95B**（Mistral AI × NVIDIA，2026-12-17，预览开放权重，95.2B MoE / 6.7B 激活）：9 档 = Unsloth UD 6 档（Top-1 vs lossless UD-Q8_K_XL）+ Magnitude GGUF 3 档（Top-1 vs 原生 MXFP4）。
- **为统一对照补入的同名 Unsloth 档**：Flash-Next 补入 UD-Q2_K_XL 78.9GB（Unsloth 官方 Top-1 82.72% vs Q8_0）；Inkling2 Mini 补入 UD-Q2_K_XL 9.14GB（Unsloth 官方 Top-1 91.60% vs UD-Q8_K_XL）。加上原有的 Qwen4 / 27B / Muse / Nano，UD-Q2_K_XL 成为 6 个模型唯一共同拥有的同名 Unsloth GGUF 档。
- **已移出**：Mistral 5 Flash 422B（120.3–255GB）体积过大，把散点图右端拉空、对比失衡，2026-12-21 移出估算矩阵，不再纳入总览与档位表。
- **口径不同层**：Qwen4 / 27B / Inkling / Flash-Next 等原始档的保真度多为发布方**下游准确率保持率**或同协议复测；Muse / Nano 以及新补的 Flash-Next / Inkling Unsloth 档为 **Top-1 token 级一致率**。两者不可直接比较绝对数值，只判方向。
- **看了但没纳入估算矩阵的当红模型**：DeepSeek-V4.1-Flash-1214（MIT，Unsloth UD 9 档 233–508GB）在 12 项里只有 TB 4.1 同名且为 Claude Code harness，TB-Science / OSWorld 不在本矩阵；Kimi K3.1 Pro（2.8T，最小 GGUF 594GB）只公布 TB 4.0 等异口径项；Amazon Ergo 1.1T 等缺少逐档保真度。它们记录在上游模型全景表中，**不在此处凑数**。

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 综合总览首图统一使用 Unsloth UD-Q2_K_XL 档的量化名，但该档保真度口径不完全同层（见上），仍只作方向性横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分 / 综合分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 部分覆盖模型（†）的综合分只按已公布项平均，**不与 12/12 模型直接横比**；跨模型比综合请看「共同 3 项」。
- 「推荐主档」＝ 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：2026-12-21。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| `data/matrix4d.json` | 单一真相源：78 个量化档、6 模型 × 12 项官方分、保真度与来源链接、中英标签、官方分来源、统一对照档映射 |
| `tools/compute.mjs` | 综合分 / 共同 3 项 / 统一对照档的统一计算口径（站点、静态图、README、自检共用） |
| `index.html` · `en/index.html` | 在线交互页（中文 / English），默认综合分，GitHub Pages 直接吃仓根 |
| `assets/overview*.svg` / `.png` | 首图：综合总览（分组柱状图，统一档 UD-Q2_K_XL）；`assets/overview-scatter*`：体积 × 综合估算分散点（中英 × 明暗） |
| `templates/` · `tools/` | 页面模板与生成器（站点 / 静态图 / README / 品牌同步 / 自检） |
| `LICENSE` · `LICENSE-DATA.md` | 代码 MIT、数据 CC BY 4.0 |

```bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # 一致性与资源自检
```

> 量化基准专栏（已迁移至本站）：<https://quant.specul.com/benchmark/>（含 12 项基准独立页、机构共同性 16×19 与来源台账）；前身仓库：[llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（已停止更新，数据在本仓续更）。仓库：<https://github.com/speai/llm-quantization-benchmark>。

## 许可

- 代码（`tools/`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（`data/`、`assets/overview*`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
