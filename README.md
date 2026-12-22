<div align="center">

# LLM Quantization Benchmark

**Official original-weight score × quantization fidelity = estimated score · 5 models / 64 tiers / 15 benchmarks**

[![Live site](https://img.shields.io/badge/Live%20site-quant.specul.com-4c6ef5?style=flat-square)](https://quant.specul.com/en/) [![Benchmark column](https://img.shields.io/badge/Benchmark%20column-15%20pages-0ca678?style=flat-square)](https://quant.specul.com/en/benchmark/) [![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026-12-22-e8590c?style=flat-square)](https://quant.specul.com/en/benchmark/#ledger) [![Models](https://img.shields.io/badge/Models-5-1c7ed6?style=flat-square)](#lead-chart) [![Quant tiers](https://img.shields.io/badge/Quant%20tiers-64-7048e8?style=flat-square)](#size-composite) [![Data](https://img.shields.io/badge/Data-CC%20BY%204.0-868e96?style=flat-square)](docs/LICENSE-DATA.md)

English · [简体中文](docs/README.zh.md) · [Live site](https://quant.specul.com/en/) · [Chinese site](https://quant.specul.com/) · [Benchmark column](https://quant.specul.com/en/benchmark/) · [Source ledger](https://quant.specul.com/en/benchmark/#ledger) · [GitHub](https://github.com/speai/llm-quantization-benchmark)

</div>

`GGUF` `quantization` `quantization-benchmark` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5`

---

<a id="lead-chart"></a>
## Lead chart · 5 models × 15 benchmarks

<p align="center">
<a href="https://quant.specul.com/en/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-en-dark.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/overview-en.png"><img src="docs/assets/overview-en.png" alt="5-model 15-benchmark composite selection overview at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</p>

Click the chart to open the interactive site · [Open the 15 benchmark pages](https://quant.specul.com/en/benchmark/) · [Source ledger](https://quant.specul.com/en/benchmark/#ledger)

<a id="size-composite"></a>
## Size × estimated composite

<p align="center">
<a href="https://quant.specul.com/en/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-scatter-en-dark.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/overview-scatter-en.png"><img src="docs/assets/overview-scatter-en.png" alt="64 quantization tiers across 5 models: size GB (log) × estimated composite score" width="100%"></picture></a>
</p>

Click the chart to open the live matrix and lock any tier.

## 15 benchmarks · small charts

Each small chart uses the unified tier **Unsloth `UD-Q2_K_XL`**: bar = estimated score ÷ the benchmark's top official score (= 100). Click any chart to open its standalone page for parameters, all 64 tier rows and official sources. Missing official scores stay blank, never zero-filled.

<table>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/terminal-bench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/terminal-bench.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/terminal-bench.png"><img src="docs/assets/bench/en-light/terminal-bench.png" alt="Terminal Bench 4.1 — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/deepswe.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/deepswe.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/deepswe.png"><img src="docs/assets/bench/en-light/deepswe.png" alt="DeepSWE v1.1 — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/frontiercode.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/frontiercode.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/frontiercode.png"><img src="docs/assets/bench/en-light/frontiercode.png" alt="FrontierCode 2.0 — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/nl2repo.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/nl2repo.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/nl2repo.png"><img src="docs/assets/bench/en-light/nl2repo.png" alt="NL2Repo — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/apex-agents.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/apex-agents.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/apex-agents.png"><img src="docs/assets/bench/en-light/apex-agents.png" alt="APEX Agents 1.1 — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/work360.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/work360.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/work360.png"><img src="docs/assets/bench/en-light/work360.png" alt="Work360 — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/automationbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/automationbench.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/automationbench.png"><img src="docs/assets/bench/en-light/automationbench.png" alt="AutomationBench-AA — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/healthbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/healthbench.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/healthbench.png"><img src="docs/assets/bench/en-light/healthbench.png" alt="HealthBench Pro — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/gpqa.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/gpqa.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/gpqa.png"><img src="docs/assets/bench/en-light/gpqa.png" alt="GPQA — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/chartography.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/chartography.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/chartography.png"><img src="docs/assets/bench/en-light/chartography.png" alt="Chartography — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/videoindex.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/videoindex.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/videoindex.png"><img src="docs/assets/bench/en-light/videoindex.png" alt="VideoIndex — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/aa-briefcase.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/aa-briefcase.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/aa-briefcase.png"><img src="docs/assets/bench/en-light/aa-briefcase.png" alt="AA-Briefcase (Elo) — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/gdp-pdf.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/gdp-pdf.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/gdp-pdf.png"><img src="docs/assets/bench/en-light/gdp-pdf.png" alt="GDP.pdf — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/terminal-bench-science.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/terminal-bench-science.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/terminal-bench-science.png"><img src="docs/assets/bench/en-light/terminal-bench-science.png" alt="Terminal-Bench-Science 0.1 — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/hle-diamond.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/hle-diamond.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/hle-diamond.png"><img src="docs/assets/bench/en-light/hle-diamond.png" alt="HLE-Diamond — 5-model estimated score and achievement at unified tier Unsloth UD-Q2_K_XL" width="100%"></picture></a>
</td>
<td></td>
</tr>
</table>

## Explore

- **[Interactive matrix](https://quant.specul.com/en/)** — switch benchmark / model, apply 4D filters and lock any tier.
- **[Benchmark column](https://quant.specul.com/en/benchmark/)** — 15 standalone pages, VRAM matrix, commonality and the [source ledger](https://quant.specul.com/en/benchmark/#ledger).
- **[Data sources & verification](https://quant.specul.com/en/benchmark/#ledger)** — every official score and fidelity panel traced to its publisher URL; verification date 2026-12-22; 5 documented discrepancies.
- **[Raw dataset](docs/data/matrix4d.json)** · [Build scripts](docs/tools/) · [Data license](docs/LICENSE-DATA.md) · [Code license](docs/LICENSE).

## Read the chart correctly

- **Estimated score(M, Q, T) = official score(M, T) × fidelity(Q) ÷ 100.**
- **Composite** = equal-weight mean of 15 benchmarks normalised to the top official score = 100; partial-coverage models are marked † and never zero-filled.
- **Directional only:** panels differ across publishers (accuracy retention, task+PPL, Top-1), so compare direction — not citable measured scores. [Read the full method and the 5 discrepancy notes](https://quant.specul.com/en/benchmark/#ledger).

## Models & updates

Qwen4-35B-A3B · Qwen3.8-Flash-Next · Qwen3.8-27B · Muse Glimmer 1.5-30B · Mistral 5 Nano 95B

Data checked **2026-12-22** · This repo continues [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (same author); since 2026-12-22, model, benchmark, tier and source-ledger updates land here.
