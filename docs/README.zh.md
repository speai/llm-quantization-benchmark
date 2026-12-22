<div align="center">

# LLM Quantization Benchmark

**官方原权重分 × 量化保真度 = 估算分 · 5 模型 / 64 个量化档 / 15 项基准**

[![Live site](https://img.shields.io/badge/Live%20site-quant.specul.com-4c6ef5?style=flat-square)](https://quant.specul.com/) [![Benchmark pages](https://img.shields.io/badge/Benchmark%20pages-15%20pages-0ca678?style=flat-square)](https://quant.specul.com/benchmark/) [![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026-12-22-e8590c?style=flat-square)](https://quant.specul.com/benchmark/#ledger) [![Models](https://img.shields.io/badge/Models-5-1c7ed6?style=flat-square)](#lead-chart) [![Quant tiers](https://img.shields.io/badge/Quant%20tiers-64-7048e8?style=flat-square)](#size-composite) [![Data](https://img.shields.io/badge/Data-CC%20BY%204.0-868e96?style=flat-square)](LICENSE-DATA.md)

[English](../README.md) · 简体中文 · [在线站](https://quant.specul.com/) · [英文站](https://quant.specul.com/en/) · [基准专栏](https://quant.specul.com/benchmark/) · [来源台账](https://quant.specul.com/benchmark/#ledger) · [GitHub](https://github.com/speai/llm-quantization-benchmark)

</div>

`GGUF` `量化` `量化基准` `llm-quantization-benchmark` `llm-quant-benchmarks` `本地部署` `模型选型` `保真度` `Qwen4` `Muse-Glimmer` `Mistral-5`

---

<a id="lead-chart"></a>
## 首图 · 5 模型 × 15 项基准综合总览

<p align="center">
<a href="https://quant.specul.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png"><source media="(prefers-color-scheme: light)" srcset="assets/overview.png"><img src="assets/overview.png" alt="5 模型 15 项基准综合选型总览，统一档 Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</p>

点图进入在线交互版 · [打开 15 项基准独立页](https://quant.specul.com/benchmark/) · [来源台账](https://quant.specul.com/benchmark/#ledger)

<a id="size-composite"></a>
## 体积 × 综合估算分

<p align="center">
<a href="https://quant.specul.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-dark.png"><source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter.png"><img src="assets/overview-scatter.png" alt="5 个模型 64 个量化档：体积 GB（对数轴）× 综合估算分" width="100%"></picture></a>
</p>

点图进入在线矩阵，点任意圆点锁定该档位明细。

## 15 项基准 · 小图一览

每张小图统一用 **Unsloth `UD-Q2_K_XL`** 档：柱长 = 估算分 ÷ 该基准最高官方分（= 100）。点任意小图进入对应基准独立页，查看参数细节、全部 64 档明细与官方来源。官方未公布的项留空，不补零。

<table>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/terminal-bench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/terminal-bench.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/terminal-bench.png"><img src="assets/bench/zh-light/terminal-bench.png" alt="Terminal Bench 4.1 — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/deepswe.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/deepswe.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/deepswe.png"><img src="assets/bench/zh-light/deepswe.png" alt="DeepSWE v1.1 — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/frontiercode.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/frontiercode.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/frontiercode.png"><img src="assets/bench/zh-light/frontiercode.png" alt="FrontierCode 2.0 — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/nl2repo.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/nl2repo.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/nl2repo.png"><img src="assets/bench/zh-light/nl2repo.png" alt="NL2Repo — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/apex-agents.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/apex-agents.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/apex-agents.png"><img src="assets/bench/zh-light/apex-agents.png" alt="APEX Agents 1.1 — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/work360.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/work360.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/work360.png"><img src="assets/bench/zh-light/work360.png" alt="Work360 — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/automationbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/automationbench.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/automationbench.png"><img src="assets/bench/zh-light/automationbench.png" alt="AutomationBench-AA — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/healthbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/healthbench.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/healthbench.png"><img src="assets/bench/zh-light/healthbench.png" alt="HealthBench Pro — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/gpqa.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/gpqa.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/gpqa.png"><img src="assets/bench/zh-light/gpqa.png" alt="GPQA — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/chartography.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/chartography.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/chartography.png"><img src="assets/bench/zh-light/chartography.png" alt="Chartography — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/videoindex.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/videoindex.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/videoindex.png"><img src="assets/bench/zh-light/videoindex.png" alt="VideoIndex — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/aa-briefcase.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/aa-briefcase.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/aa-briefcase.png"><img src="assets/bench/zh-light/aa-briefcase.png" alt="AA-Briefcase (Elo) — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/gdp-pdf.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/gdp-pdf.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/gdp-pdf.png"><img src="assets/bench/zh-light/gdp-pdf.png" alt="GDP.pdf — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/terminal-bench-science.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/terminal-bench-science.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/terminal-bench-science.png"><img src="assets/bench/zh-light/terminal-bench-science.png" alt="Terminal-Bench-Science 0.1 — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/benchmark/hle-diamond.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/bench/zh-dark/hle-diamond.png"><source media="(prefers-color-scheme: light)" srcset="assets/bench/zh-light/hle-diamond.png"><img src="assets/bench/zh-light/hle-diamond.png" alt="HLE-Diamond — 5 模型在统一档 Unsloth UD-Q2_K_XL 的估算分与达成率" width="100%"></picture></a>
</td>
<td></td>
</tr>
</table>

## 入口

- **[在线交互首页](https://quant.specul.com/)** — 切换基准任务 / 模型，4D 筛选并锁定任意量化档。
- **[基准专栏](https://quant.specul.com/benchmark/)** — 15 项独立页、显存矩阵、机构共同性与[来源台账](https://quant.specul.com/benchmark/#ledger)。
- **[数据来源与核验](https://quant.specul.com/benchmark/#ledger)** — 每个官方分与保真度面板逐条对应发布方 URL；核验日 2026-12-22；含 5 条差异记录。
- **[原始数据](data/matrix4d.json)** · [构建脚本](tools/) · [数据许可](LICENSE-DATA.md) · [代码许可](LICENSE)。

## 读图口径

- **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100。**
- **综合分** = 15 项基准各自以最高官方分 = 100 归一化后的等权平均；部分覆盖模型标 †，缺项不补零。
- **只判方向**：各发布方面板不同（准确率保持率 / 任务+PPL / Top-1），不引用绝对分。 [查看完整方法与 5 条差异记录](https://quant.specul.com/benchmark/#ledger)。

## 模型与更新

Qwen4-35B-A3B · Qwen3.8-Flash-Next · Qwen3.8-27B · Muse Glimmer 1.5-30B · Mistral 5 Nano 95B

数据核验 **2026-12-22** · 本仓接续 [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)（同一作者）；自 2026-12-22 起，模型、基准、量化档与来源台账均在本仓更新。
