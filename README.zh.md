# LLM 量化基准矩阵 · 官方分 × 保真度 = 估算分

简体中文 · [English](README.md) · **在线直接用：<https://quant.specul.com/>**（英文：<https://quant.specul.com/en/>） · **GitHub：<https://github.com/speai/llm-quant-benchmark-matrix>**

`GGUF` `quantization` `quantization-benchmark` `llm-quant-benchmarks` `model-selection` `VRAM` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5` `Inkling`

> 本地可部署的量化模型怎么选？**官方原模型分 × 量化保真度 = 估算分** —— 先看 12 项归一化后的**综合分**，再按显存预算挑模型、挑量化档。
>
> 本仓接棒 [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（同一作者）：自 2026-12-21 起，模型、基准与量化档数据统一在本仓更新。

---

## 这是什么

同一个模型，量化到不同位宽、不同发布方的档位，能力保留差很多；而「量化后到底能跑到原来多少分」，很少有一个地方按显存预算直接给答案。

本仓把两层公开数字拼在一起，并汇总成一张综合总图：

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**
>
> **综合分(M) = 每项基准以全部收录模型的最高官方分 = 100 归一化后的等权算术平均**（只对模型已公布项取平均，标注覆盖 n/12）
>
> **综合估算分(M, Q) = 综合分(M) × 保真度(Q) ÷ 100**

- **覆盖 7 个本地可部署开放模型**：Qwen4-35B-A3B、Qwen3.8-Flash-Next、Qwen3.8-27B、Inkling2 Mini、Muse Glimmer 1.5-30B、Mistral 5 Nano 95B、Mistral 5 Flash 422B
- **81 个量化档** × **12 项基准官方分** × ⑤ 层筛选（模型 → 显存档位 → 量化族 → 位宽 → 发布方 / 评测口径），点阵图与明细表实时联动，点选任意一个点可锁定来源链接。
- 本仓同时是 **README 即看板** 与 **在线交互站**：仓根 `index.html` 直接由 GitHub Pages 托管在 <https://quant.specul.com/>。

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
| Qwen4 | 12/12 | 87.8 | 每项最高官方分 = 100，等权平均 |
| Flash-Next | 12/12 | 88.4 | 每项最高官方分 = 100，等权平均 |
| 27B | 12/12 | 73.5 | 每项最高官方分 = 100，等权平均 |
| Inkling | 12/12 | 71.5 | 每项最高官方分 = 100，等权平均 |
| Muse | 5/12 | 92.3 | 每项最高官方分 = 100，等权平均；缺项不补零 |
| Nano | 3/12 | 90.7 | 每项最高官方分 = 100，等权平均；缺项不补零 |
| M5-Flash | 3/12 | 96.1 | 每项最高官方分 = 100，等权平均；缺项不补零 |

- **为什么不全员用 12 项？** 新增模型官方只公布了部分同名基准：Muse 公布 TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) 共 5 项；Nano 与 M5-Flash 公布 TB 4.1 / FrontierCode 2.0 / AutomationBench-AA 共 3 项。缺的项**不补零、不估算**，因此部分覆盖模型的综合分只在自己已公布项内平均，标 †，不与 12/12 模型直接横比。
- **Elo 项**（AA-Briefcase）按比例折算（模型 Elo ÷ 最高 Elo × 100），只作方向参考，不作为等距分。
- **共同 3 项（同口径可比）**：Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA 的估算达成率均值 —— Muse 85.3 · Nano 74.3 · Flash-Next 72.9 · M5-Flash 67.7 · Qwen4 61.9 · 27B 44.3 · Inkling 42.0。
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

| 模型 | 综合分（12 项） | 24GB 内首选档 | 体积 GB | 保真度 | 估算综合分 |
|---|---:|---|---:|---:|---:|
| Qwen4 | 87.8 | UD-IQ4_XS | 20.5 | 99.90% | **87.7** |
| Flash-Next | 88.4 | GSQ Q2_0 | 66.4 | 95.58% | **84.4** |
| 27B | 73.5 | KLX IQ4_XS | 14.25 | 99.91% | **73.4** |
| Inkling | 71.5 | LAMQ 12.8GB | 12.74 | 100.99% | **72.2** |

| 模型 | 覆盖 | 综合分（已公布项） | 24GB 内首档 ＊ | 体积 GB | 保真度 | 估算综合分 |
|---|---:|---:|---|---:|---:|---:|
| Muse | 5/12 | 92.3 | UD-Q5_K_XL | 21.78 | 97.49% | **89.9** |
| Nano | 3/12 | 90.7 | UD-IQ2_XXS | 26.76 | 81.84% | **74.3** |
| M5-Flash | 3/12 | 96.1 | IQ2_XXS | 120.3 | 70.43% | **67.7** |

＊ 无 ≤24GB 档位的模型取**最小档**作为入门标杆：Nano（26.76GB）、M5-Flash（120.3GB）；Flash-Next 同理（66.4GB，列在上表）。

## 选型结论

- **12 项全量综合（4 模型）**：Flash-Next 综合分最高（88.4），但 24GB 内无档、最小档 GSQ Q2_0 66.4GB（保真度 95.58%）→ 估算 84.4；Qwen4 综合分 87.8 紧随，24GB 内 UD-IQ4_XS（20.5GB，保真度 99.90%）→ 估算 87.7，按 24GB 内估算反超为第一。
- **24GB 单卡最优解**：Qwen4 的 UD-IQ4_XS（20.5GB，保真度 99.90%）→ 估算综合分 87.7，是 12/12 模型里 24GB 内最高的一档。
- **Muse Glimmer 1.5-30B（5/12 部分覆盖）**：已公布项综合分 92.3；24GB 内最优 UD-Q5_K_XL（21.78GB，保真度 97.49%）→ 部分综合估算 89.9。覆盖项内是 24GB 最强，但缺 7 项官方分，只作方向参考。
- **扩展模型门槛**：Mistral 5 Nano 95B 最小档 UD-IQ2_XXS 26.76GB（保真度 81.84%，估算 74.3）；Mistral 5 Flash 422B 最小档 IQ2_XXS 120.3GB（保真度 70.43%，估算 67.7），两者都超出 24GB 单卡。
- **小显存（≤16GB）**：Inkling2 Mini LAMQ 12.8GB 12.74GB → 估算 72.2；Qwen3.8-27B KLX IQ4_XS 14.25GB → 估算 73.4。

## 四维筛选怎么用（在线页）

| 层 | 取值 |
|---|---|
| ① 模型 | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B / Mistral 5 Flash 422B |
| ② 显存档位 | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ 量化族 | UD-Q / UD-IQ / GSQ-RCO / KLX / LAMQ / IQ / Q3_K / Q4_K / Q5_K / Q6_K / FP8 / Q8_0 / MXFP4 |
| ④ 位宽 | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit / FP / 自定义 |
| ⑤ 发布方 / 评测口径 | 9 个发布方面板 · 12 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」「只看 24GB 内」两个快捷键一键收窄。

## 12 项基准 · 官方原模型分（BF16）

| 基准 | Qwen4 | Flash-Next | 27B | Inkling | Muse | Nano | M5-Flash |
|---|---:|---:|---:|---:|---:|---:|---:|
| Terminal Bench 4.1 | 21.2 | 24.2 | 5.6 | 5.6 | 34.9 | 32.8 | 44.4 |
| DeepSWE v1.1 | 61.8 | 58.7 | 42.2 | 48.2 | 74.1 | — | — |
| FrontierCode 2.0 | 16.1 | 27.1 | 14.9 | 15.1 | 26.2 | 28.2 | 24.9 |
| NL2Repo | 51.7 | 48.1 | 42.3 | 41.8 | — | — | — |
| APEX Agents 1.1 | 59 | 61 | 47.5 | 50.9 | — | — | — |
| Work360 | 42.9 | 43.7 | 37.1 | 30.4 | — | — | — |
| AutomationBench-AA | 57.9 | 55.9 | 48.2 | 41.8 | 65 | 70.2 | 71.4 |
| HealthBench Pro | 47.4 | 34.8 | 29.8 | 45.7 | — | — | — |
| GPQA | 86.9 | 91.7 | 89.2 | 86.9 | — | — | — |
| Chartography | 27.8 | 24.6 | 27.8 | 22.1 | — | — | — |
| VideoIndex | 52.9 | 51.4 | 51.9 | 44 | — | — | — |
| AA-Briefcase (Elo) | 1486 | 1567 | 1391 | 1263 | 1547 | — | — |
| **综合分（覆盖）** | **87.8** (12/12) | **88.4** (12/12) | **73.5** (12/12) | **71.5** (12/12) | **92.3** (5/12) | **90.7** (3/12) | **96.1** (3/12) |

`—` = 该模型官方未公布该项同名同协议分（不补零、不拿别家口径凑数）。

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
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：2026-12-21。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| `data/matrix4d.json` | 单一真相源：81 个量化档、7 模型 × 12 项官方分、保真度与来源链接、中英标签、官方分来源 |
| `tools/compute.mjs` | 综合分 / 共同 3 项 / 24GB 代表档的统一计算口径（站点、静态图、README、自检共用） |
| `index.html` · `en/index.html` | 在线交互页（中文 / English），默认综合分，GitHub Pages 直接吃仓根 |
| `assets/overview*.svg` / `.png` | 首图：综合总览（分组柱状图）；`assets/overview-scatter*`：体积 × 综合估算分散点（中英 × 明暗） |
| `templates/` · `tools/` | 页面模板与生成器（站点 / 静态图 / README / 品牌同步 / 自检） |
| `LICENSE` · `LICENSE-DATA.md` | 代码 MIT、数据 CC BY 4.0 |

```bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # 一致性与资源自检
```

> 数据上游：`models.specul.com/benchmark` 量化基准专栏；前身仓库：[llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（已停止更新，数据在本仓续更）。

## 许可

- 代码（`tools/`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（`data/`、`assets/overview*`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
