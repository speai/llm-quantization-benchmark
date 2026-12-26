<div align="center">

# LLM Quantization Benchmark

**在每个主打模型的相同体积下找最高质量量化 · 官方原权重分 × 量化保真度 = 估算分 · 5 模型 / 67 个量化档 / 24 项基准 / 4 类使用场景**

[![Live site](https://img.shields.io/badge/Live%20site-quant.specul.com-4c6ef5?style=flat-square)](https://quant.specul.com/) [![Benchmark pages](https://img.shields.io/badge/Benchmark%20pages-24%20pages-0ca678?style=flat-square)](https://quant.specul.com/benchmark/) [![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026.12.26-e8590c?style=flat-square)](https://quant.specul.com/benchmark/#ledger) [![同尺寸档位](https://img.shields.io/badge/%E5%90%8C%E5%B0%BA%E5%AF%B8%E6%A1%A3%E4%BD%8D-24-0ca678?style=flat-square)](#same-size) [![Models](https://img.shields.io/badge/Models-5-1c7ed6?style=flat-square)](#lead-chart) [![Quant tiers](https://img.shields.io/badge/Quant%20tiers-67-7048e8?style=flat-square)](#size-composite) [![Data](https://img.shields.io/badge/Data-Original%20CC%20BY%204.0-868e96?style=flat-square)](LICENSE-DATA.md)

[English](../README.md) · 简体中文 · [在线站](https://quant.specul.com/) · [英文站](https://quant.specul.com/en/) · [基准专栏](https://quant.specul.com/benchmark/) · [来源台账](https://quant.specul.com/benchmark/#ledger) · [版权台账](https://quant.specul.com/compliance/) · [GitHub](https://github.com/speai/local-llm-quantization-benchmark)

</div>

`GGUF` `量化` `量化基准` `同尺寸最优量化` `llm-quantization-benchmark` `llm-quant-benchmarks` `本地部署` `模型选型` `保真度` `Qwen4` `Muse-Glimmer` `Mistral-5`

---

<a id="same-size"></a>
## 同尺寸最高质量量化

<p align="center">
<a href="https://quant.specul.com/#same-size"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/same-size-dark.png"><source media="(prefers-color-scheme: light)" srcset="assets/same-size.png"><img src="assets/same-size.png" alt="5 个主打模型、24 个尺寸带的同尺寸最高质量量化首选" width="100%"></picture></a>
</p>

读图：先锁定体积档位，再看该档首选与证据类型（绿 = 同协议头对头；橙 = 跨口径 / 并列候选；蓝 = 发布方面板 / QAT 路线）；跨口径只列并列或参考，不直接相减。STQ 为 417 段对话 BF16 token 口径且需 Basalt 引擎（非 GGUF），因此只列为同尺寸并列候选。点击图片进入[在线站看完整证据、对比与来源](https://quant.specul.com/#same-size)。

<a id="lead-chart"></a>
## 首图 · 5 模型 × 24 项基准综合总览

<p align="center">
<a href="https://quant.specul.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png"><source media="(prefers-color-scheme: light)" srcset="assets/overview.png"><img src="assets/overview.png" alt="5 模型 24 项基准综合选型总览，统一 Unsloth 2-bit 动态档（UD-Q2_K_XL；Flash-Next 为 UD-IQ2_XS）" width="100%"></picture></a>
</p>

点图进入在线交互版 · [打开 24 项基准独立页](https://quant.specul.com/benchmark/) · [来源台账](https://quant.specul.com/benchmark/#ledger)

<a id="size-composite"></a>
## 体积 × 综合估算分

<p align="center">
<a href="https://quant.specul.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png"><source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png"><img src="assets/overview-scatter.png" alt="5 个模型 67 个量化档：体积 GB（对数轴）× 综合估算分" width="100%"></picture></a>
</p>

点图进入在线矩阵，点任意圆点锁定该档位明细。

## 24 项基准 · 小图一览

每张小图统一用 Unsloth 2-bit 动态档（**`UD-Q2_K_XL`**；**Flash-Next 为 `UD-IQ2_XS`**）：柱长 = 估算分 ÷ 该基准最高官方分（= 100），按综合分使用的 4 类场景分组。点任意小图进入对应基准独立页，查看参数细节、全部 67 档明细与官方来源。官方未公布的项留空，不补零。

<table>
<tr>
<td colspan="2" align="left"><b>长程代码开发 · 5</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/terminal-bench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/terminal-bench.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/terminal-bench.png"><img src="assets/bench/zh-light/terminal-bench.png" alt="Terminal Bench 4.1 · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/deepswe.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/deepswe.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/deepswe.png"><img src="assets/bench/zh-light/deepswe.png" alt="DeepSWE v1.1 · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/frontiercode.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/frontiercode.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/frontiercode.png"><img src="assets/bench/zh-light/frontiercode.png" alt="FrontierCode 2.0 · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/nl2repo.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/nl2repo.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/nl2repo.png"><img src="assets/bench/zh-light/nl2repo.png" alt="NL2Repo · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/terminal-bench-science.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/terminal-bench-science.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/terminal-bench-science.png"><img src="assets/bench/zh-light/terminal-bench-science.png" alt="Terminal-Bench-Science 0.1 · 小图" width="100%"></picture></a>
</td>
<td></td>
</tr>
<tr>
<td colspan="2" align="left"><b>Agent 与流程自动化 · 8</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/apex-agents.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/apex-agents.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/apex-agents.png"><img src="assets/bench/zh-light/apex-agents.png" alt="APEX Agents 1.1 · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/work360.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/work360.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/work360.png"><img src="assets/bench/zh-light/work360.png" alt="Work360 · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/automationbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/automationbench.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/automationbench.png"><img src="assets/bench/zh-light/automationbench.png" alt="AutomationBench-AA · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/aa-briefcase.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/aa-briefcase.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/aa-briefcase.png"><img src="assets/bench/zh-light/aa-briefcase.png" alt="AA-Briefcase (Elo) · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/gdp-pdf.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/gdp-pdf.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/gdp-pdf.png"><img src="assets/bench/zh-light/gdp-pdf.png" alt="GDP.pdf · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/osworld-v2-1.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/osworld-v2-1.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/osworld-v2-1.png"><img src="assets/bench/zh-light/osworld-v2-1.png" alt="OSWorld v2.1 · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/agents-last-exam-v1-1.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/agents-last-exam-v1-1.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/agents-last-exam-v1-1.png"><img src="assets/bench/zh-light/agents-last-exam-v1-1.png" alt="Agents' Last Exam v1.1 · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/omnilingual-gaia.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/omnilingual-gaia.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/omnilingual-gaia.png"><img src="assets/bench/zh-light/omnilingual-gaia.png" alt="Omnilingual GAIA (non-English) · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td colspan="2" align="left"><b>专业知识与多模态 · 6</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/healthbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/healthbench.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/healthbench.png"><img src="assets/bench/zh-light/healthbench.png" alt="HealthBench Pro · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/gpqa.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/gpqa.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/gpqa.png"><img src="assets/bench/zh-light/gpqa.png" alt="GPQA · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/chartography.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/chartography.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/chartography.png"><img src="assets/bench/zh-light/chartography.png" alt="Chartography · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/videoindex.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/videoindex.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/videoindex.png"><img src="assets/bench/zh-light/videoindex.png" alt="VideoIndex · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/mmmu-pro.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/mmmu-pro.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/mmmu-pro.png"><img src="assets/bench/zh-light/mmmu-pro.png" alt="MMMU-Pro · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/videomme-v2.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/videomme-v2.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/videomme-v2.png"><img src="assets/bench/zh-light/videomme-v2.png" alt="VideoMME v2 · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td colspan="2" align="left"><b>科研推理与事实校准 · 5</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/critpt-v2.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/critpt-v2.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/critpt-v2.png"><img src="assets/bench/zh-light/critpt-v2.png" alt="CritPt v2 (Hard Subset) · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/hle-diamond.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/hle-diamond.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/hle-diamond.png"><img src="assets/bench/zh-light/hle-diamond.png" alt="HLE-Diamond · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/mlcr-aa.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/mlcr-aa.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/mlcr-aa.png"><img src="assets/bench/zh-light/mlcr-aa.png" alt="MLCR-AA · 小图" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/aa-omniscience-accuracy.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/aa-omniscience-accuracy.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/aa-omniscience-accuracy.png"><img src="assets/bench/zh-light/aa-omniscience-accuracy.png" alt="AA-Omniscience v1.1 Accuracy · 小图" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/aa-omniscience-non-hallucination.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/aa-omniscience-non-hallucination.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/aa-omniscience-non-hallucination.png"><img src="assets/bench/zh-light/aa-omniscience-non-hallucination.png" alt="AA-Omniscience v1.1 Non-Hallucination · 小图" width="100%"></picture></a>
</td>
<td></td>
</tr>
</table>

## 入口

- **[在线交互首页](https://quant.specul.com/)** — 切换基准任务 / 模型，4D 筛选并锁定任意量化档。
- **[基准专栏](https://quant.specul.com/benchmark/)** — 24 项独立页、显存矩阵、机构共同性与[来源台账](https://quant.specul.com/benchmark/#ledger)。
- **[数据来源与核验](https://quant.specul.com/benchmark/#ledger)** — 每个官方分与保真度面板逐条对应发布方 URL；核验日 2026-12-26；含 11 条差异记录。
- **[数据来源、许可与版权台账](https://quant.specul.com/compliance/)** — 逐来源许可、版权声明、使用边界与风险登记；官方分全部来自 Qwen / Meta / Mistral 官方模型卡（86 个值），已移除 9 个仅见第三方页面的数值。
- **[原始数据](data/matrix4d.json)** · [版权台账 JSON](data/rights-ledger.json) · [构建脚本](tools/) · [数据许可](LICENSE-DATA.md) · [代码许可](LICENSE)。

## 读图口径

- **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100。**
- **官方分来源**：全部 86 个值来自三份官方模型卡——Qwen4-35B-A3B 官方卡（Qwen 官方，三款 Qwen 模型共 36 个值）、Muse Glimmer 1.5 官方卡（Meta 官方，29 个值）、Mistral 5 Nano 95B 官方卡（Mistral AI 官方，21 个值）。原仅见第三方评测页/镜像的 9 个数值已移除以符合转载许可；空白不补零。
- **场景综合分**：24 项基准按使用目的分为 4 类场景；每项以最高官方分 = 100 归一化，场景内对已公布项等权平均，综合分 = 4 个场景分等权平均。覆盖：Qwen4 24/24 · 27B 21/24 · Flash-Next 18/24 · Muse 14/24 · Nano 9/24；部分覆盖模型标 †。
- **只判方向**：各发布方面板不同（下游任务保持率 / Top-1 一致率），不引用绝对分。 [查看完整方法、许可与 11 条差异记录](https://quant.specul.com/benchmark/#ledger) · [版权台账](https://quant.specul.com/compliance/)。

## 模型与更新

Qwen4-35B-A3B · Qwen3.8-Flash-Next · Qwen3.8-27B · Muse Glimmer 1.5-30B · Mistral 5 Nano 95B

数据核验 **2026-12-26** · 本仓接续 [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（同一作者）；自 2026-12-26 起，模型、基准、量化档与来源台账均在本仓更新。
