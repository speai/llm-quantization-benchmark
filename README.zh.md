<div align="center">

# LLM Quantization Benchmark

**官方原模型分 × 量化保真度 = 估算分 · 5 模型 / 64 档 / 12 项基准**

[![Live site](https://img.shields.io/badge/Live%20site-quant.specul.com-4c6ef5?style=flat-square)](https://quant.specul.com/)
[![Benchmark column](https://img.shields.io/badge/Benchmark%20column-12%20pages-0ca678?style=flat-square)](https://quant.specul.com/benchmark/)
[![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026--12--21-e8590c?style=flat-square)](https://quant.specul.com/benchmark/#ledger)
[![Models](https://img.shields.io/badge/Models-5-1c7ed6?style=flat-square)](#overview)
[![Tiers](https://img.shields.io/badge/Quant%20tiers-64-7048e8?style=flat-square)](#scatter)
[![Data](https://img.shields.io/badge/Data-CC%20BY%204.0-868e96?style=flat-square)](LICENSE-DATA.md)

简体中文 · [English](README.md) · [在线站](https://quant.specul.com/) · [英文站](https://quant.specul.com/en/) · [基准专栏](https://quant.specul.com/benchmark/) · [来源台账](https://quant.specul.com/benchmark/#ledger) · [GitHub](https://github.com/speai/llm-quantization-benchmark)

</div>

`GGUF` `quantization` `quantization-benchmark` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5`

> [!TIP]
> **30 秒选型**
> - **满覆盖 12/12（3 款，可互比综合分）**：Qwen4 / Flash-Next / 27B。
> - **部分覆盖**：Muse Glimmer 1.5-30B（5/12）、Mistral 5 Nano 95B（3/12）——缺项不补零，只与同覆盖模型比。
> - **统一对照档**：Unsloth `UD-Q2_K_XL`——5 款唯一共同拥有的同名 Unsloth GGUF 档；综合总览与估算综合分都按这一档计算。
> - **本仓接棒** [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（同一作者）：自 2026-12-21 起，模型、基准、量化档与来源台账统一在本仓更新。

---

<a id="overview"></a>
## 综合总览（首图 · 5 模型 × 12 项基准）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="5 模型 · 12 项基准综合选型总览：每项基准最高官方分=100，柱高为统一对照档 Unsloth UD-Q2_K_XL 的估算达成率，底部为综合平均达成率" width="100%">
</picture>

**怎么读这张图**

- **每根柱** = 一个模型在该基准上的**估算达成率** = 官方分 × 统一档保真度 ÷ 100 ÷ 该基准最高官方分 × 100。每项基准的最高官方分记作 100；**缺项留空不补**。
- **统一对照档**：5 个模型唯一共同拥有的同名 Unsloth GGUF 档 **UD-Q2_K_XL**（各模型该档体积 9.8–78.9GB 不等）。
- **该档各模型保真度**：Qwen4 16.2GB (99.48%) · Flash-Next 78.9GB (82.72%) · 27B 9.8GB (95.52%) · Muse 12.44GB (91.30%) · Nano 38.33GB (91.27%)。
- **口径提醒**：同一档位下保真度口径仍不同层——Qwen4 为 4-Bench 准确率保持率；27B 为任务 + PPL 几何平均；Flash-Next 的 GSQ 档为任务保持率、UD 档为 Top-1；Muse / Nano 为 Top-1 一致率；跨模型只比方向，不引用绝对分。
- **底部三段综合条**：① **综合平均达成率（全 12 项）**——只在 3 个 12/12 覆盖模型之间互比；② **扩展模型 · 部分覆盖**——Muse（5/12）与 Nano（3/12），只按各自已公布项平均；③ **共同 3 项**（Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA）——5 个模型全覆盖、同口径可比。
- 矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 一眼看结果（统一档 Unsloth UD-Q2_K_XL）

**① 12/12 满覆盖（3 款，可相互比较）**

| 模型 | 综合分（12 项） | 统一档 UD-Q2_K_XL | 体积 GB | 保真度 | 估算综合分 |
|---|---:|---|---:|---:|---:|
| Qwen4 | 89.0 | UD-Q2_K_XL | 16.2 | 99.48% | **88.6** |
| Flash-Next | 89.7 | UD-Q2_K_XL | 78.9 | 82.72% | **74.2** |
| 27B | 73.8 | UD-Q2_K_XL | 9.8 | 95.52% | **70.5** |

**② 部分覆盖（† 不与上表直接横比）**

| 模型 † | 覆盖 | 综合分（已公布项） | 统一档 UD-Q2_K_XL | 体积 GB | 保真度 | 估算综合分 |
|---|---:|---:|---|---:|---:|---:|
| Nano † | 3/12 | 98.0 | UD-Q2_K_XL | 38.33 | 91.27% | **89.4** |
| Muse † | 5/12 | 96.8 | UD-Q2_K_XL | 12.44 | 91.30% | **88.4** |

只对已公布项平均、缺项不补零。跨模型同口径比较请看下方「共同 3 项」。

## 12 项基准综合分怎么算

| 模型 | 覆盖 | 综合分（已公布项） | 归一化口径 |
|---|---:|---:|---|
| Qwen4 | 12/12 | 89.0 | 每项最高官方分 = 100，等权平均 |
| Flash-Next | 12/12 | 89.7 | 每项最高官方分 = 100，等权平均 |
| 27B | 12/12 | 73.8 | 每项最高官方分 = 100，等权平均 |
| Muse † | 5/12 | 96.8 | 每项最高官方分 = 100，等权平均；缺项不补零 |
| Nano † | 3/12 | 98.0 | 每项最高官方分 = 100，等权平均；缺项不补零 |

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**
> **综合分(M) = 每项基准以全部收录模型的最高官方分 = 100 归一化后的等权算术平均**
> **综合估算分(M, Q) = 综合分(M) × 保真度(Q) ÷ 100**

- **为什么不全员用 12 项？** 新增模型官方只公布了部分同名基准：Muse 公布 TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) 共 5 项；Nano 公布 TB 4.1 / FrontierCode 2.0 / AutomationBench-AA 共 3 项。缺的项**不补零、不估算**，部分覆盖模型标 †，不与 12/12 模型直接横比。
- **Elo 项**（AA-Briefcase）按比例折算（模型 Elo ÷ 最高 Elo × 100），只作方向参考，不作为等距分。
- **共同 3 项（同口径可比）**：Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA 的估算达成率均值（统一档 UD-Q2_K_XL）—— Nano 89.4 · Muse 86.9 · Flash-Next 67.6 · Qwen4 66.4 · 27B 43.8。
- 交互页默认指标即**综合分**；点任一单项基准按钮可切回该任务的估算分。

<a id="scatter"></a>
## 体积 × 综合估算分（散点总览）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png">
  <img src="assets/overview-scatter.png" alt="5 模型 64 个量化档的体积 × 综合估算分散点图" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算综合分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · **绿圈** = 保真度 ≥ 98% · **实心大点** = 推荐主档 · **虚线圈** = 部分覆盖模型（Muse† / Nano†，综合分只含已公布项）· **文字标注** = 各模型的统一对照档 UD-Q2_K_XL。矢量版：[assets/overview-scatter.svg](assets/overview-scatter.svg)（亮）/ [assets/overview-scatter-dark.svg](assets/overview-scatter-dark.svg)（暗）。

## 选型结论

- **12 项全量综合（3 款满覆盖）**：Flash-Next 综合分最高（89.7），但在统一档 UD-Q2_K_XL 下保真度 82.72%（78.9GB）→ 估算综合分 74.2；Qwen4 综合分 89.0，同档保真度 99.48%（16.2GB）→ 估算 88.6，是 12/12 模型中统一档估算最高。
- **统一对照档的代价**：同为 Unsloth UD-Q2_K_XL，Flash-Next 78.9GB 保真度只有 82.72% → 估算 74.2；Qwen4 16.2GB 保真度 99.48% → 估算 88.6。大模型在低比特档的损失更明显，选型不能只看满血综合分。
- **Muse Glimmer 1.5-30B（5/12 部分覆盖）**：已公布项综合分 96.8；统一档 UD-Q2_K_XL 12.44GB（保真度 91.30%）→ 部分综合估算 88.4。只按已公布项平均，缺 7 项官方分，不与 12/12 模型直接横比。
- **Mistral 5 Nano 95B（3/12 部分覆盖）**：已公布项综合分 98.0；统一档 UD-Q2_K_XL 38.33GB（保真度 91.27%）→ 部分综合估算 89.4。覆盖仅 3 项，只作方向参考。
- **体积跨度**：收录 64 档覆盖 6.19–83.6GB；统一对照档 UD-Q2_K_XL 下最小是 Qwen4 16.2GB、最大是 Flash-Next 78.9GB。

## 数据来源与核验（2026-12-21）

> [!IMPORTANT]
> **核验口径**：官方原分共 44 个数值（5 模型 × 12 项中已公布项），逐项对照发布方页面；保真度 64 档来自 10 个发布方面板，主面板逐行复核；全部来源链接均在 2026-12-21 实际打开核对。核验只保证转录与口径标注一致，不代表本站独立复现。
>
> **台账规模**：5 个模型 · 12 项基准 · 44 个官方原分数值 · 64 个量化档 · 10 个保真度面板 · 0 个补零。

**① 官方原权重分来源（按模型）**

| 模型 | 发布方 / 许可 | 官方原权重分来源 | 核验备注 |
|---|---|---|---|
| **Qwen4**<br>Qwen4-35B-A3B | Qwen (Alibaba) · Apache 2.0 | [Qwen 官方原权重基准表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[原始页 ↗](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF#benchmark-results) | 12 项逐项对照 2026-12-21；与 Meta 对照表存在 2 项版本差异（DeepSWE / AA-Briefcase），本矩阵以 Qwen 原表为准。 |
| **Flash-Next**<br>Qwen3.8-Flash-Next | Qwen (Alibaba) · Apache 2.0 | [Qwen 官方原权重基准表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[原始页 ↗](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF#benchmark-results) | 12 项逐项对照 2026-12-21；与 Qwen4 / 27B 同一张同协议表。 |
| **27B**<br>Qwen3.8-27B | Qwen (Alibaba) · Apache 2.0 | [Qwen 官方原权重基准表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[原始页 ↗](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF#benchmark-results) | 12 项逐项对照 2026-12-21；DeepSWE 取 Qwen 原表 42.2（Meta 对照表为 49.1，属不同版本口径）。 |
| **Muse**<br>Muse Glimmer 1.5-30B | Meta · Apache 2.0 | [Meta 官方基准表（Unsloth 转载）](https://unsloth.ai/docs/models/muse-glimmer)<br>[原始页 ↗](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B) | 5 项同名项已对照 2026-12-21；AA-Briefcase 为 Meta 同表 Elo；其余 7 项官方未公布，不补零。 |
| **Nano**<br>Mistral 5 Nano 95B | Mistral AI × NVIDIA · Open weights (preview) | [Mistral AI 官方模型卡（Hugging Face）](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)<br>[原始页 ↗](https://unsloth.ai/docs/models/mistral-5-nemochonk) | 3 项主表 AA 同协议项已核对 2026-12-21；模型卡上的 AA-Briefcase 54.6 是 0–100 指数而非 Elo（且与 Elo 量纲不同），故不纳入。 |

**② 保真度来源（按发布方面板）**

| 模型 | 保真度面板（panel） | 档数 | 口径层级 | 来源 |
|---|---|---:|---|---|
| Qwen4 | Unsloth Dynamic v3.1 · Qwen4 全档<br><sub>4-Bench 300 题汇总准确率（GSM8K / MATH-500 / CRUXEval-O / MMLU-Pro，thinking on）相对 BF16 基线；该面板 Top-1 与视觉为 token/视觉指标，未混入。</sub> | 21 | 下游准确率保持率 | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/qwen4) |
| Qwen4 | ISTA-DASLab GSQ-RCO · Qwen4<br><sub>AIME25 / GPQA-Diamond / LiveCodeBench v6 三项相对 BF16 的保持率；体积为 GPU 权重，n-gram 表另驻留系统内存。</sub> | 4 | 下游任务保持率 | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF) |
| 27B | ISTA-DASLab GSQ-RCO · Qwen3.8-27B<br><sub>AIME25 / GPQA-D / LCB v6 三项任务 + WikiText-2 / C4 / FineWeb-Edu 三项 PPL，共 6 项相对 BF16 比值的几何平均；逐档已按卡片原表复核。</sub> | 4 | 任务 + PPL 保持率（几何平均） | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF) |
| 27B | Unsloth Dynamic v3.1 · 27B（ISTA 同协议复测）<br><sub>ISTA 在同协议下复测的 3 个 UD 档；Unsloth 官方逐档表为图片，故取 ISTA 卡片原表计算。</sub> | 3 | 同协议复测（6 项几何平均） | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF) |
| 27B | KarLexAI KLX · Qwen3.8-27B（个人仓库）<br><sub>AIME / IFEval / MATH-500 三项相对 BF16；个人仓库样本较窄，标为非主档，仅作参照。</sub> | 5 | 下游任务保持率（小样本） | [huggingface.co/KarLexAI ↗](https://huggingface.co/KarLexAI/Qwen3.8-27B-GGUF) |
| Flash-Next | ISTA-DASLab GSQ-RCO · Flash-Next<br><sub>AIME25 / GPQA-D / LCB v6 及任务均分相对 BF16；已对照 ISTA 卡片原表。</sub> | 4 | 下游任务保持率 | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF) |
| Muse | Unsloth Dynamic v3.1 · Muse Glimmer 1.5<br><sub>10 个任务域约 695K tokens，相对 BF16 GGUF；13 档已逐行对照 Unsloth 表。</sub> | 13 | Top-1 token 一致率 | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/muse-glimmer) |
| Nano | Unsloth Dynamic v3.1 · Mistral 5 Nano<br><sub>10 个任务域，相对 lossless UD-Q8_K_XL；6 档已逐行对照 Unsloth 表。</sub> | 6 | Top-1 token 一致率 | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/mistral-5-nemochonk) |
| Nano | Magnitude GGUF · Mistral 5 Nano<br><sub>34 prompts / 24,325 token 位置，参考为原生 MXFP4（非 BF16），并与 Forward KL 一同公布；跨参考基线不可直接比绝对值。</sub> | 3 | Top-1 token 一致率（参考原生 MXFP4） | [huggingface.co/magnitudedev ↗](https://huggingface.co/magnitudedev/NemoChonk-Nano-95B-A7B-Preview-GGUF) |
| Flash-Next | Unsloth Dynamic v3.1 · Flash-Next UD-Q2_K_XL<br><sub>Unsloth 官方逐档表 UD-Q2_K_XL：Top-1 一致率 82.715% vs Q8_0 参考（188.2GB）；token 级指标，与下游准确率保持率不同层。</sub> | 1 | Top-1 token 一致率（单档） | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/qwen3.8-next) |

**③ 12 项基准定义与来源**

| 基准 | 衡量什么 | 口径 | 官方原分覆盖 | 官方来源 |
|---|---|---|---:|---|
| [Terminal Bench 4.1](https://quant.specul.com/benchmark/terminal-bench.html) | 在终端环境中完成多步骤 agentic 工程任务，按任务完成情况评分。 | agentic 终端任务分数（越高越好） | 5/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[Mistral AI 官方模型卡](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) |
| [DeepSWE v1.1](https://quant.specul.com/benchmark/deepswe.html) | 软件工程修复与实现类任务，衡量真实代码仓库中的端到端解决能力。 | 软件工程任务分数（越高越好） | 4/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[Meta 官方基准表（Unsloth 转载）](https://unsloth.ai/docs/models/muse-glimmer) |
| [FrontierCode 2.0](https://quant.specul.com/benchmark/frontiercode.html) | 前沿代码生成任务，考察复杂约束下的代码正确性。 | 代码生成任务分数（越高越好） | 5/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[Mistral AI 官方模型卡](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) |
| [NL2Repo](https://quant.specul.com/benchmark/nl2repo.html) | 从自然语言需求生成或修改仓库级代码。 | 仓库级代码生成分数（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [APEX Agents 1.1](https://quant.specul.com/benchmark/apex-agents.html) | 多类 agentic 任务的综合基准，官方直接发布综合分。 | agentic 综合分（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [Work360](https://quant.specul.com/benchmark/work360.html) | 贴近真实工作流的多步骤任务评测。 | 工作流任务分数（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [AutomationBench-AA](https://quant.specul.com/benchmark/automationbench.html) | Artificial Analysis 的自动化与业务流程任务评测，按任务成功率计分。 | 自动化任务成功率（越高越好） | 5/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[Meta 官方基准表（Unsloth 转载）](https://unsloth.ai/docs/models/muse-glimmer)<br>[Mistral AI 官方模型卡](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) |
| [HealthBench Pro](https://quant.specul.com/benchmark/healthbench.html) | 专业医学问答与临床推理评测。 | 医学问答分数（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [GPQA](https://quant.specul.com/benchmark/gpqa.html) | 研究生水平的科学问答（物理、化学、生物等），由领域专家出题。 | 科学问答准确率（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [Chartography](https://quant.specul.com/benchmark/chartography.html) | 图表理解与视觉数据读取评测。 | 图表理解分数（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [VideoIndex](https://quant.specul.com/benchmark/videoindex.html) | 视频内容理解与检索评测。 | 视频理解分数（越高越好） | 3/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4) |
| [AA-Briefcase (Elo)](https://quant.specul.com/benchmark/aa-briefcase.html) | Artificial Analysis 的多步骤专业办公任务评测，以 Elo 计分。 | Elo 分（量纲不同，仅按比例折算作方向参考） | 4/5 | [Qwen 官方原权重表（Unsloth 转载）](https://unsloth.ai/docs/models/qwen4)<br>[Meta 官方基准表（Unsloth 转载）](https://unsloth.ai/docs/models/muse-glimmer) |

**④ 核验记录与已处理的口径差异**

- **Qwen 官方表 vs Meta 对照表**：Meta 的 Muse Glimmer 对照表列出 Qwen4 DeepSWE 63.0（Qwen 原表 61.8）、27B DeepSWE 49.1（原表 42.2）、Qwen4 AA-Briefcase 1485（原表 1486）。本矩阵对 Qwen 系模型统一采用 Qwen 官方同协议表，并在 Muse 行保留 Meta 自己的分数。 [来源页 ↗](https://unsloth.ai/docs/models/muse-glimmer)
- **Mistral 5 Nano 的 AA-Briefcase 口径不同**：Mistral AI 官方模型卡给出 AA-Briefcase 54.6，但该列是 0–100 指数刻度，不是本矩阵使用的 Elo；因此 Nano 的 AA-Briefcase 留空，不参与估算。同时模型卡另有“Coding Agent Index Terminal Bench 25.8”，与主表 32.8 口径不同，本矩阵取主表 32.8。 [来源页 ↗](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)
- **27B 的 Unsloth UD 档为 ISTA 同协议复测**：Unsloth 官方 27B 逐档表为图片，不能稳定转录；本矩阵的 3 个 UD 档（T30–T32）取 ISTA-DASLab GSQ-RCO 卡片同场同协议复测值，按 6 项相对 BF16 比值几何平均。 [来源页 ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF)
- **部分覆盖不补零**：Muse 官方只公布 5 项同名分，Nano 只公布 3 项 AA 同协议分；其余 7 / 9 项保持空白，综合分只对已公布项平均并标覆盖 5/12、3/12，不与 12/12 模型直接横比。

- 全部来源链接在 2026-12-21 实际打开核对；完整台账与逐档来源列见 [基准专栏 · 来源台账](https://quant.specul.com/benchmark/#ledger)。

## 基准专栏（12 项基准独立页）

在线专栏：[quant.specul.com/benchmark/](https://quant.specul.com/benchmark/) · [English](https://quant.specul.com/en/benchmark/) · 来源台账：[`/benchmark/#ledger`](https://quant.specul.com/benchmark/#ledger)

- [Terminal Bench 4.1](https://quant.specul.com/benchmark/terminal-bench.html) · [DeepSWE v1.1](https://quant.specul.com/benchmark/deepswe.html) · [FrontierCode 2.0](https://quant.specul.com/benchmark/frontiercode.html) · [NL2Repo](https://quant.specul.com/benchmark/nl2repo.html) · [APEX Agents 1.1](https://quant.specul.com/benchmark/apex-agents.html) · [Work360](https://quant.specul.com/benchmark/work360.html) · [AutomationBench-AA](https://quant.specul.com/benchmark/automationbench.html) · [HealthBench Pro](https://quant.specul.com/benchmark/healthbench.html) · [GPQA](https://quant.specul.com/benchmark/gpqa.html) · [Chartography](https://quant.specul.com/benchmark/chartography.html) · [VideoIndex](https://quant.specul.com/benchmark/videoindex.html) · [AA-Briefcase (Elo)](https://quant.specul.com/benchmark/aa-briefcase.html)
- 每个独立页含：基准定义、口径、模型覆盖、指标柱图 + 散点、逐档明细表（每行附发布方来源链接）与口径说明。
- 专栏还包含：**方法论**、**12 项基准卡片**、**显存档位矩阵**、**机构共同性 16×19**、**来源台账**。

## 筛选怎么用（在线页）

| 层 | 取值 |
|---|---|
| ① 模型 | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B |
| ② 体积档位 | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ 量化族 | UD-IQ / UD-Q / GSQ-RCO / KLX / Q8_0 / IQ / MXFP4 |
| ④ 位宽 | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit |
| ⑤ 发布方 / 评测口径 | 5 个发布方面板 · 9 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」快捷键一键收窄。点图上任意一个点 = 锁定并在下方显示该档详情与来源链接；再点空白处解除锁定。

## 12 项基准 · 官方原模型分（BF16）

| 基准 | Qwen4 | Flash-Next | 27B | Muse | Nano |
|---|---:|---:|---:|---:|---:|
| Terminal Bench 4.1 | 21.2 | 24.2 | 5.6 | 34.9 | 32.8 |
| DeepSWE v1.1 | 61.8 | 58.7 | 42.2 | 74.1 | — |
| FrontierCode 2.0 | 16.1 | 27.1 | 14.9 | 26.2 | 28.2 |
| NL2Repo | 51.7 | 48.1 | 42.3 | — | — |
| APEX Agents 1.1 | 59 | 61 | 47.5 | — | — |
| Work360 | 42.9 | 43.7 | 37.1 | — | — |
| AutomationBench-AA | 57.9 | 55.9 | 48.2 | 65 | 70.2 |
| HealthBench Pro | 47.4 | 34.8 | 29.8 | — | — |
| GPQA | 86.9 | 91.7 | 89.2 | — | — |
| Chartography | 27.8 | 24.6 | 27.8 | — | — |
| VideoIndex | 52.9 | 51.4 | 51.9 | — | — |
| AA-Briefcase (Elo) | 1486 | 1567 | 1391 | 1547 | — |
| **综合分（覆盖）** | **89.0** (12/12) | **89.7** (12/12) | **73.8** (12/12) | **96.8** (5/12) | **98.0** (3/12) |

`—` = 该模型官方未公布该项同名同协议分（不补零、不拿别家口径凑数）。

## 模型与数据更新

- **当前收录（5 款）**：Qwen4-35B-A3B（Qwen (Alibaba)）；Qwen3.8-Flash-Next（Qwen (Alibaba)）；Qwen3.8-27B（Qwen (Alibaba)）；Muse Glimmer 1.5-30B（Meta）；Mistral 5 Nano 95B（Mistral AI × NVIDIA）。
- **收录范围**：2026-12-21 起仅保留上述 5 款模型进入总览、估算矩阵与档位表；此前因体积过大导致散点图右端拉空、对比失衡的 400B+ 超大模型已移出。
- **扩展模型**
  - **Muse Glimmer 1.5-30B**（Meta，2026-12-18，Apache 2.0，30B 稠密）：13 个 Unsloth UD v3.1 档（10.74–29.61GB）；保真度 = Unsloth Top-1（vs BF16 GGUF）。
  - **Mistral 5 Nano 95B**（Mistral AI × NVIDIA，2026-12-17，预览开放权重，95.2B MoE / 6.7B 激活）：9 档 = Unsloth UD 6 档（Top-1 vs lossless UD-Q8_K_XL）+ Magnitude GGUF 3 档（Top-1 vs 原生 MXFP4）。
- **为统一对照补入的同名 Unsloth 档**：Flash-Next 补入 UD-Q2_K_XL 78.9GB（Unsloth 官方 Top-1 82.72% vs Q8_0）。加上 Qwen4 / 27B / Muse / Nano 原有档位，UD-Q2_K_XL 成为 5 个模型唯一共同拥有的同名 Unsloth GGUF 档。
- **口径不同层**：Qwen4 为 4-Bench 准确率保持率；27B 为任务 + PPL 几何平均（GSQ 与 UD 同协议复测）；Flash-Next 的 GSQ 档为任务保持率、UD 档为 Top-1；Muse / Nano 为 Top-1 一致率。不同层不可直接比较绝对数值，只判方向。
- **看了但没纳入估算矩阵的当红模型**：DeepSeek-V4.1-Flash-1214（MIT，Unsloth UD 9 档 233–508GB）在 12 项里只有 TB 4.1 同名且为 Claude Code harness，TB-Science / OSWorld 不在本矩阵；Kimi K3.1 Pro（2.8T，最小 GGUF 594GB）只公布 TB 4.0 等异口径项；Amazon Ergo 1.1T 等缺少逐档保真度。它们记录在上游模型全景表中，**不在此处凑数**。

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 综合总览首图统一使用 Unsloth UD-Q2_K_XL 档的量化名，但该档保真度口径不完全同层（见上），仍只作方向性横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分 / 综合分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 部分覆盖模型（†）的综合分只按已公布项平均，**不与 12/12 模型直接横比**；跨模型比综合请看「共同 3 项」。
- 「推荐主档」= 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：2026-12-21。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| `data/matrix4d.json` | 单一真相源：64 个量化档、5 模型 × 12 项官方分、保真度与来源链接、中英标签、官方分来源、面板说明、核验记录、统一对照档映射 |
| `tools/compute.mjs` | 综合分 / 共同 3 项 / 统一对照档的统一计算口径（站点、静态图、README、自检共用） |
| `tools/build_benchmark.mjs` | 生成 `benchmark/` 与 `en/benchmark/` 专栏首页 + 12 个独立基准页，含动态来源台账 |
| `tools/build_readme.mjs` | 由数据生成中英文 README（表格、结论、来源台账、差异记录） |
| `index.html` · `en/index.html` | 在线交互页（中文 / English），默认综合分；仓库根目录即 GitHub Pages 站点 |
| `assets/overview*.svg` / `.png` | 综合总览（分组柱状图，统一档 UD-Q2_K_XL）；`assets/overview-scatter*`：体积 × 综合估算分散点（中英 × 明暗） |
| `templates/` · `tools/` | 页面模板与生成器（站点 / 静态图 / README / 基准专栏 / 自检） |
| `LICENSE` · `LICENSE-DATA.md` | 代码 MIT、数据 CC BY 4.0 |

```bash
node tools/build_site.mjs       # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs     # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_benchmark.mjs  # data + templates -> benchmark/ & en/benchmark/
node tools/build_readme.mjs     # data -> README.md / README.zh.md
node tools/check.mjs            # 数据、页面、资源与来源一致性自检
```

> 前身仓库：[llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（已停止更新，数据在本仓续更）。仓库：<https://github.com/speai/llm-quantization-benchmark>。

## 许可

- 代码（`tools/`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（`data/`、`assets/overview*`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
