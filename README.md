<div align="center">

# LLM Quantization Benchmark

**Find the highest-quality quantization at the same size · official original-weight score × quantization fidelity = estimated score · 5 models / 67 tiers / 24 benchmarks / 4 use cases**

[![Live site](https://img.shields.io/badge/Live%20site-quant.specul.com-4c6ef5?style=flat-square)](https://quant.specul.com/en/) [![Benchmark column](https://img.shields.io/badge/Benchmark%20column-24%20pages-0ca678?style=flat-square)](https://quant.specul.com/en/benchmark/) [![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026.12.26-e8590c?style=flat-square)](https://quant.specul.com/en/benchmark/#ledger) [![Same-size bands](https://img.shields.io/badge/Same-size%20bands-24-0ca678?style=flat-square)](#same-size) [![Models](https://img.shields.io/badge/Models-5-1c7ed6?style=flat-square)](#lead-chart) [![Quant tiers](https://img.shields.io/badge/Quant%20tiers-67-7048e8?style=flat-square)](#size-composite) [![Data](https://img.shields.io/badge/Data-Original%20CC%20BY%204.0-868e96?style=flat-square)](docs/LICENSE-DATA.md)

English · [简体中文](docs/README.zh.md) · [Live site](https://quant.specul.com/en/) · [Chinese site](https://quant.specul.com/) · [Benchmark column](https://quant.specul.com/en/benchmark/) · [Source ledger](https://quant.specul.com/en/benchmark/#ledger) · [Rights ledger](https://quant.specul.com/en/compliance/) · [GitHub](https://github.com/speai/local-llm-quantization-benchmark)

</div>

`GGUF` `quantization` `quantization-benchmark` `same-size-quantization` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5`

---

<a id="same-size"></a>
## Best quantization at the same size

<p align="center">
<a href="https://quant.specul.com/en/#same-size"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/same-size-en-dark.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/same-size-en.png"><img src="docs/assets/same-size-en.png" alt="Same-size highest-quality quantization picks across the 5 flagship models and 24 size bands" width="100%"></picture></a>
</p>

How to read: lock a size band, then read the pick and its evidence type (green = head-to-head same protocol; orange = cross-panel / co-leaders; blue = publisher panel / QAT). Cross-protocol values are shown as ties or reference only, never subtracted directly. STQ uses a 417-conversation BF16 token panel and needs the Basalt engine (not GGUF), so it is listed as a co-leader only. Click the chart for full evidence, comparisons, licences and sources on the [live site](https://quant.specul.com/en/#same-size).

<a id="lead-chart"></a>
## Lead chart · 5 models × 24 benchmarks

<p align="center">
<a href="https://quant.specul.com/en/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-en-dark.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/overview-en.png"><img src="docs/assets/overview-en.png" alt="5-model 24-benchmark composite selection overview at unified Unsloth 2-bit tiers (UD-Q2_K_XL; Flash-Next UD-IQ2_XS)" width="100%"></picture></a>
</p>

Click the chart to open the interactive site · [Open the 24 benchmark pages](https://quant.specul.com/en/benchmark/) · [Source ledger](https://quant.specul.com/en/benchmark/#ledger)

<a id="size-composite"></a>
## Size × estimated composite

<p align="center">
<a href="https://quant.specul.com/en/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-scatter-en-dark.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/overview-scatter-en.png"><img src="docs/assets/overview-scatter-en.png" alt="67 quantization tiers across 5 models: size GB (log) × estimated composite score" width="100%"></picture></a>
</p>

Click the chart to open the live matrix and lock any tier.

## 24 benchmarks · small charts

Each small chart uses the unified Unsloth 2-bit tier (**`UD-Q2_K_XL`**, Flash-Next **`UD-IQ2_XS`**): bar = estimated score ÷ the benchmark's top official score (= 100), grouped by the four use cases used in the composite. Click any chart to open its standalone page for parameters, all 67 tier rows and official sources. Missing official scores stay blank, never zero-filled.

<table>
<tr>
<td colspan="2" align="left"><b>Long-horizon coding · 5</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/terminal-bench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/terminal-bench.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/terminal-bench.png"><img src="docs/assets/bench/en-light/terminal-bench.png" alt="Terminal Bench 4.1 · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/deepswe.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/deepswe.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/deepswe.png"><img src="docs/assets/bench/en-light/deepswe.png" alt="DeepSWE v1.1 · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/frontiercode.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/frontiercode.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/frontiercode.png"><img src="docs/assets/bench/en-light/frontiercode.png" alt="FrontierCode 2.0 · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/nl2repo.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/nl2repo.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/nl2repo.png"><img src="docs/assets/bench/en-light/nl2repo.png" alt="NL2Repo · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/terminal-bench-science.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/terminal-bench-science.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/terminal-bench-science.png"><img src="docs/assets/bench/en-light/terminal-bench-science.png" alt="Terminal-Bench-Science 0.1 · chart" width="100%"></picture></a>
</td>
<td></td>
</tr>
<tr>
<td colspan="2" align="left"><b>Agents &amp; workflow automation · 8</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/apex-agents.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/apex-agents.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/apex-agents.png"><img src="docs/assets/bench/en-light/apex-agents.png" alt="APEX Agents 1.1 · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/work360.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/work360.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/work360.png"><img src="docs/assets/bench/en-light/work360.png" alt="Work360 · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/automationbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/automationbench.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/automationbench.png"><img src="docs/assets/bench/en-light/automationbench.png" alt="AutomationBench-AA · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/aa-briefcase.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/aa-briefcase.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/aa-briefcase.png"><img src="docs/assets/bench/en-light/aa-briefcase.png" alt="AA-Briefcase (Elo) · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/gdp-pdf.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/gdp-pdf.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/gdp-pdf.png"><img src="docs/assets/bench/en-light/gdp-pdf.png" alt="GDP.pdf · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/osworld-v2-1.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/osworld-v2-1.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/osworld-v2-1.png"><img src="docs/assets/bench/en-light/osworld-v2-1.png" alt="OSWorld v2.1 · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/agents-last-exam-v1-1.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/agents-last-exam-v1-1.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/agents-last-exam-v1-1.png"><img src="docs/assets/bench/en-light/agents-last-exam-v1-1.png" alt="Agents' Last Exam v1.1 · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/omnilingual-gaia.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/omnilingual-gaia.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/omnilingual-gaia.png"><img src="docs/assets/bench/en-light/omnilingual-gaia.png" alt="Omnilingual GAIA (non-English) · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td colspan="2" align="left"><b>Knowledge &amp; multimodal · 6</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/healthbench.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/healthbench.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/healthbench.png"><img src="docs/assets/bench/en-light/healthbench.png" alt="HealthBench Pro · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/gpqa.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/gpqa.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/gpqa.png"><img src="docs/assets/bench/en-light/gpqa.png" alt="GPQA · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/chartography.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/chartography.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/chartography.png"><img src="docs/assets/bench/en-light/chartography.png" alt="Chartography · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/videoindex.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/videoindex.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/videoindex.png"><img src="docs/assets/bench/en-light/videoindex.png" alt="VideoIndex · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/mmmu-pro.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/mmmu-pro.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/mmmu-pro.png"><img src="docs/assets/bench/en-light/mmmu-pro.png" alt="MMMU-Pro · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/videomme-v2.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/videomme-v2.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/videomme-v2.png"><img src="docs/assets/bench/en-light/videomme-v2.png" alt="VideoMME v2 · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td colspan="2" align="left"><b>Scientific reasoning &amp; factuality · 5</b></td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/critpt-v2.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/critpt-v2.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/critpt-v2.png"><img src="docs/assets/bench/en-light/critpt-v2.png" alt="CritPt v2 (Hard Subset) · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/hle-diamond.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/hle-diamond.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/hle-diamond.png"><img src="docs/assets/bench/en-light/hle-diamond.png" alt="HLE-Diamond · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/mlcr-aa.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/mlcr-aa.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/mlcr-aa.png"><img src="docs/assets/bench/en-light/mlcr-aa.png" alt="MLCR-AA · chart" width="100%"></picture></a>
</td>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/aa-omniscience-accuracy.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/aa-omniscience-accuracy.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/aa-omniscience-accuracy.png"><img src="docs/assets/bench/en-light/aa-omniscience-accuracy.png" alt="AA-Omniscience v1.1 Accuracy · chart" width="100%"></picture></a>
</td>
</tr>
<tr>
<td align="center" width="50%">
<a href="https://quant.specul.com/en/benchmark/aa-omniscience-non-hallucination.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/bench/en-dark/aa-omniscience-non-hallucination.png"><source media="(prefers-color-scheme: light)" srcset="docs/assets/bench/en-light/aa-omniscience-non-hallucination.png"><img src="docs/assets/bench/en-light/aa-omniscience-non-hallucination.png" alt="AA-Omniscience v1.1 Non-Hallucination · chart" width="100%"></picture></a>
</td>
<td></td>
</tr>
</table>

## Explore

- **[Interactive matrix](https://quant.specul.com/en/)** — switch benchmark / model, apply 4D filters and lock any tier.
- **[Benchmark column](https://quant.specul.com/en/benchmark/)** — 24 standalone pages, VRAM matrix, commonality and the [source ledger](https://quant.specul.com/en/benchmark/#ledger).
- **[Data sources & verification](https://quant.specul.com/en/benchmark/#ledger)** — every official score and fidelity panel traced to its publisher URL; checked 2026-12-26; 11 discrepancy notes.
- **[Rights ledger](https://quant.specul.com/en/compliance/)** — per-source licence, copyright, usage boundaries and risk register (86 official values from 3 model cards; 9 third-party-only cells removed).
- **[Raw dataset](docs/data/matrix4d.json)** · [Rights JSON](docs/data/rights-ledger.json) · [Scripts](docs/tools/) · [Data licence](docs/LICENSE-DATA.md) · [Code](docs/LICENSE).

## Read the chart correctly

- **Estimated score(M, Q, T) = official score(M, T) × fidelity(Q) ÷ 100.**
- **Scores:** all 86 official values come from three official model cards — Qwen4-35B-A3B (Qwen, 36 values), Muse Glimmer 1.5 (Meta, 29 values) and Mistral 5 Nano 95B (Mistral AI, 21 values). Nine third-party-only values were removed; blanks are never zero-filled.
- **Composite:** 24 benchmarks grouped into 4 use cases; each normalised to top official = 100, averaged within each use case, then equal-weight across 4 use cases. Coverage: Qwen4 24/24 · 27B 21/24 · Flash-Next 18/24 · Muse 14/24 · Nano 9/24 († = partial).
- **Directional only:** panels differ across publishers (downstream accuracy retention vs Top-1 agreement), so never cite as measured scores. [Method, licences & 11 discrepancy notes](https://quant.specul.com/en/benchmark/#ledger) · [Rights](https://quant.specul.com/en/compliance/).

## Models & updates

Qwen4-35B-A3B · Qwen3.8-Flash-Next · Qwen3.8-27B · Muse Glimmer 1.5-30B · Mistral 5 Nano 95B

Data checked **2026-12-26** · This repo continues [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (same author); since 2026-12-26, model, benchmark, tier and source-ledger updates land here.
