<div align="center">

# LLM Quantization Benchmark

**Official original-weight score × quantization fidelity = estimated score · 5 models / 64 tiers / 12 benchmarks**

[![Live site](https://img.shields.io/badge/Live-quant.specul.com-4c6ef5?style=flat-square)](https://quant.specul.com/en/)
[![Benchmark column](https://img.shields.io/badge/Benchmark%20column-12%20pages-0ca678?style=flat-square)](https://quant.specul.com/en/benchmark/)
[![Source ledger](https://img.shields.io/badge/Source%20ledger-checked%202026--12--21-e8590c?style=flat-square)](https://quant.specul.com/en/benchmark/#ledger)
[![Models](https://img.shields.io/badge/Models-5-1c7ed6?style=flat-square)](#overview)
[![Tiers](https://img.shields.io/badge/Quant%20tiers-64-7048e8?style=flat-square)](#scatter)
[![Data](https://img.shields.io/badge/Data-CC%20BY%204.0-868e96?style=flat-square)](LICENSE-DATA.md)

English · [简体中文](README.zh.md) · [Live site](https://quant.specul.com/en/) · [Chinese site](https://quant.specul.com/) · [Benchmark column](https://quant.specul.com/en/benchmark/) · [Source ledger](https://quant.specul.com/en/benchmark/#ledger) · [GitHub](https://github.com/speai/llm-quantization-benchmark)

</div>

`GGUF` `quantization` `quantization-benchmark` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5`

> [!TIP]
> **Choose in 30 seconds**
> - **Full 12/12 coverage (3 models, mutually comparable)**: Qwen4 / Flash-Next / 27B.
> - **Partial coverage**: Muse Glimmer 1.5-30B (5/12) and Mistral 5 Nano 95B (3/12) — never zero-filled; compare only with models of the same coverage.
> - **Unified reference tier**: Unsloth `UD-Q2_K_XL` — the only same-name Unsloth GGUF tier shared by all 5 models; both the composite overview and the estimated composite use this tier.
> - **Successor repo**: this repo continues [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (same author); since 2026-12-21, model, benchmark, tier and source-ledger updates land here.

---

<a id="overview"></a>
## Composite overview (lead chart · 5 models × 12 benchmarks)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="5-model 12-benchmark composite selection overview: each benchmark normalised to top official score = 100, bars show estimated achievement at the unified Unsloth UD-Q2_K_XL tier, composite bars at the bottom" width="100%">
</picture>

**How to read it**

- **Each bar** = a model's **estimated achievement** on that benchmark = official × unified-tier fidelity ÷ 100 ÷ top official score × 100. The top official score is 100; **missing items are left blank, never filled**.
- **Unified reference tier**: **UD-Q2_K_XL**, the only same-name Unsloth GGUF tier shared by all 5 models (this tier ranges 9.8–78.9GB across the five models).
- **Fidelity at this tier**: Qwen4 16.2GB (99.48%) · Flash-Next 78.9GB (82.72%) · 27B 9.8GB (95.52%) · Muse 12.44GB (91.30%) · Nano 38.33GB (91.27%).
- **Layer caveat**: even at the same tier the fidelity layer differs — Qwen4 uses 4-Bench accuracy retention; 27B uses task + PPL geometric mean; Flash-Next GSQ uses task retention and its UD tier uses Top-1; Muse / Nano use Top-1 agreement; compare direction only, never cite absolute values.
- **Bottom composite bars**: ① **composite mean achievement (all 12 items)** — comparable only among the 3 full-coverage models; ② **extended models · partial coverage** — Muse (5/12) and Nano (3/12), averaged over reported items only; ③ **common 3 items** (Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA) — covered by all 5 models.
- Vector: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## At a glance (unified tier Unsloth UD-Q2_K_XL)

**① 12/12 full coverage (3 models, mutually comparable)**

| Model | Composite (12 items) | Unified tier UD-Q2_K_XL | Size GB | Fidelity | Est. composite |
|---|---:|---|---:|---:|---:|
| Qwen4 | 89.0 | UD-Q2_K_XL | 16.2 | 99.48% | **88.6** |
| Flash-Next | 89.7 | UD-Q2_K_XL | 78.9 | 82.72% | **74.2** |
| 27B | 73.8 | UD-Q2_K_XL | 9.8 | 95.52% | **70.5** |

**② Partial coverage († not directly comparable with the table above)**

| Model † | Coverage | Composite (reported items) | Unified tier UD-Q2_K_XL | Size GB | Fidelity | Est. composite |
|---|---:|---:|---|---:|---:|---:|
| Nano † | 3/12 | 98.0 | UD-Q2_K_XL | 38.33 | 91.27% | **89.4** |
| Muse † | 5/12 | 96.8 | UD-Q2_K_XL | 12.44 | 91.30% | **88.4** |

Averages over reported items only, never zero-filled. For a same-protocol cross-model comparison use the common-3 composite below.

## How the 12-benchmark composite is computed

| Model | Coverage | Composite (reported items) | Normalisation |
|---|---:|---:|---|
| Qwen4 | 12/12 | 89.0 | per-benchmark max official = 100, equal-weight mean |
| Flash-Next | 12/12 | 89.7 | per-benchmark max official = 100, equal-weight mean |
| 27B | 12/12 | 73.8 | per-benchmark max official = 100, equal-weight mean |
| Muse † | 5/12 | 96.8 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |
| Nano † | 3/12 | 98.0 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**
> **Composite(M) = equal-weight arithmetic mean of per-benchmark scores normalised to the highest official score among all covered models (= 100)**
> **Estimated composite(M, Q) = Composite(M) × Fidelity(Q) ÷ 100**

- **Why not 12 items for every model?** The extended models only publish some same-name benchmarks: Muse reports TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) (5 items); Nano reports TB 4.1 / FrontierCode 2.0 / AutomationBench-AA (3 items). Missing items are **not zero-filled and not estimated**; partial-coverage composites average only reported items, are marked †, and are not directly comparable with 12/12 models.
- **Elo items** (AA-Briefcase) are ratio-scaled (model Elo ÷ top Elo × 100) for direction only, not as an interval score.
- **Common 3 items (same-protocol comparable)**: mean estimated achievement on Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA at the unified tier UD-Q2_K_XL — Nano 89.4 · Muse 86.9 · Flash-Next 67.6 · Qwen4 66.4 · 27B 43.8.
- The interactive page defaults to the **composite** metric; click any single-benchmark button to switch to that task's estimated score.

<a id="scatter"></a>
## Size × estimated composite (scatter overview)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter-en.png">
  <img src="assets/overview-scatter-en.png" alt="Size × estimated composite scatter for 64 quant tiers of 5 models" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated composite (higher is better) · each dot is one quant tier, colour = model · **green ring** = fidelity ≥ 98% · **large solid dot** = recommended primary tier · **dashed ring** = partial-coverage model (Muse† / Nano†; composite over reported items only) · **text label** = each model's unified reference tier UD-Q2_K_XL. Vector: [assets/overview-scatter-en.svg](assets/overview-scatter-en.svg) (light) / [assets/overview-scatter-en-dark.svg](assets/overview-scatter-en-dark.svg) (dark).

## Takeaways

- **Full 12-item composite (3 full-coverage models)**: Flash-Next has the highest composite (89.7), but at the unified tier UD-Q2_K_XL its fidelity is 82.72% (78.9GB) → estimated composite 74.2; Qwen4 has composite 89.0 with tier fidelity 99.48% (16.2GB) → estimated 88.6, the highest unified-tier estimate among 12/12 models.
- **The cost of a common tier**: at the same Unsloth UD-Q2_K_XL, Flash-Next is 78.9GB with only 82.72% fidelity → estimated 74.2; Qwen4 is 16.2GB with 99.48% → estimated 88.6. Low-bit loss is heavier for large models, so full-precision composite alone does not decide selection.
- **Muse Glimmer 1.5-30B (5/12 partial coverage)**: composite over reported items 96.8; unified tier UD-Q2_K_XL 12.44GB (fidelity 91.30%) → partial estimated composite 88.4. Averaged over reported items only; 7 benchmarks are unreported, so it is not directly comparable with 12/12 models.
- **Mistral 5 Nano 95B (3/12 partial coverage)**: composite over reported items 98.0; unified tier UD-Q2_K_XL 38.33GB (fidelity 91.27%) → partial estimated composite 89.4. Only 3 items reported — direction only.
- **Size span**: the 64 tiers cover 6.19–83.6GB; at the unified tier UD-Q2_K_XL the smallest is Qwen4 16.2GB and the largest is Flash-Next 78.9GB.

## Data sources and verification (2026-12-21)

> [!IMPORTANT]
> **Verification scope**: 44 official-score values (published cells across 5 models × 12 benchmarks) were checked against publisher pages; 64 fidelity tiers come from 10 publisher panels, with primary panels verified row-by-row; every source link was opened and checked on 2026-12-21. Verification means accurate transcription and labeling, not independent reproduction.
>
> **Ledger size**: 5 models · 12 benchmarks · 44 official-score values · 64 quant tiers · 10 fidelity panels · 0 zero-filled cells.

**① Official original-weight score sources (by model)**

| Model | Publisher / license | Official-score source | Verification note |
|---|---|---|---|
| **Qwen4**<br>Qwen4-35B-A3B | Qwen (Alibaba) · Apache 2.0 | [Qwen official original-weight table (reproduced by Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[primary page ↗](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF#benchmark-results) | All 12 values checked 2026-12-21; Meta's comparison table differs on two items (DeepSWE / AA-Briefcase), so Qwen's own table is authoritative here. |
| **Flash-Next**<br>Qwen3.8-Flash-Next | Qwen (Alibaba) · Apache 2.0 | [Qwen official original-weight table (reproduced by Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[primary page ↗](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF#benchmark-results) | All 12 values checked 2026-12-21 on the same shared-protocol table as Qwen4 / 27B. |
| **27B**<br>Qwen3.8-27B | Qwen (Alibaba) · Apache 2.0 | [Qwen official original-weight table (reproduced by Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[primary page ↗](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF#benchmark-results) | All 12 values checked 2026-12-21; DeepSWE uses Qwen's 42.2 (Meta's table lists 49.1 under different settings). |
| **Muse**<br>Muse Glimmer 1.5-30B | Meta · Apache 2.0 | [Meta official benchmark table (reproduced by Unsloth)](https://unsloth.ai/docs/models/muse-glimmer)<br>[primary page ↗](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B) | 5 same-name items checked 2026-12-21; AA-Briefcase Elo is from the same Meta table; 7 unreported items are left blank. |
| **Nano**<br>Mistral 5 Nano 95B | Mistral AI × NVIDIA · Open weights (preview) | [Mistral AI official model card (Hugging Face)](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)<br>[primary page ↗](https://unsloth.ai/docs/models/mistral-5-nemochonk) | 3 AA shared-protocol items from the main table checked 2026-12-21; the card's AA-Briefcase 54.6 is a 0–100 index, not Elo, so it is excluded. |

**② Fidelity sources (by publisher panel)**

| Model | Fidelity panel | Tiers | Fidelity layer | Source |
|---|---|---:|---|---|
| Qwen4 | Unsloth Dynamic v3.1 · Qwen4<br><sub>4-Bench aggregate accuracy (GSM8K / MATH-500 / CRUXEval-O / MMLU-Pro, thinking on) relative to BF16; panel Top-1 and vision metrics are excluded.</sub> | 21 | Downstream accuracy retention | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/qwen4) |
| Qwen4 | ISTA-DASLab GSQ-RCO · Qwen4<br><sub>Retention on AIME25 / GPQA-Diamond / LiveCodeBench v6 vs BF16; size is GPU weights only (n-gram table stays in system RAM).</sub> | 4 | Downstream task retention | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF) |
| 27B | ISTA-DASLab GSQ-RCO · Qwen3.8-27B<br><sub>Geometric mean of six ratios vs BF16: AIME25 / GPQA-D / LCB v6 plus WikiText-2 / C4 / FineWeb-Edu PPL; verified row-by-row against the card table.</sub> | 4 | Task + PPL retention (geometric mean) | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF) |
| 27B | Unsloth Dynamic v3.1 · 27B (ISTA same-protocol re-test)<br><sub>Three UD tiers re-tested by ISTA under the same protocol; used because Unsloth's own per-tier table is an image.</sub> | 3 | Same-protocol re-test (6-way geometric mean) | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF) |
| 27B | KarLexAI KLX · Qwen3.8-27B (personal repo)<br><sub>AIME / IFEval / MATH-500 retention vs BF16; narrow personal-repo sample, non-primary reference only.</sub> | 5 | Downstream task retention (small sample) | [huggingface.co/KarLexAI ↗](https://huggingface.co/KarLexAI/Qwen3.8-27B-GGUF) |
| Flash-Next | ISTA-DASLab GSQ-RCO · Flash-Next<br><sub>AIME25 / GPQA-D / LCB v6 task mean retention vs BF16; checked against the ISTA card.</sub> | 4 | Downstream task retention | [huggingface.co/ISTA-DASLab ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF) |
| Muse | Unsloth Dynamic v3.1 · Muse Glimmer 1.5<br><sub>10 task areas, ~695K tokens, vs BF16 GGUF; all 13 rows checked against the Unsloth table.</sub> | 13 | Top-1 token agreement | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/muse-glimmer) |
| Nano | Unsloth Dynamic v3.1 · Mistral 5 Nano<br><sub>10 task areas vs lossless UD-Q8_K_XL; all 6 rows checked against the Unsloth table.</sub> | 6 | Top-1 token agreement | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/mistral-5-nemochonk) |
| Nano | Magnitude GGUF · Mistral 5 Nano<br><sub>34 prompts / 24,325 token positions vs native MXFP4 (not BF16), published with Forward KL; reference differs, so absolute values are not directly comparable.</sub> | 3 | Top-1 token agreement (vs native MXFP4) | [huggingface.co/magnitudedev ↗](https://huggingface.co/magnitudedev/NemoChonk-Nano-95B-A7B-Preview-GGUF) |
| Flash-Next | Unsloth Dynamic v3.1 · Flash-Next UD-Q2_K_XL<br><sub>Unsloth table for UD-Q2_K_XL: Top-1 agreement 82.715% vs Q8_0 reference (188.2GB); token-level metric, a different layer from downstream retention.</sub> | 1 | Top-1 token agreement (single tier) | [unsloth.ai/docs ↗](https://unsloth.ai/docs/models/qwen3.8-next) |

**③ 12 benchmark definitions and sources**

| Benchmark | What it measures | Scale | Official coverage | Official source(s) |
|---|---|---|---:|---|
| [Terminal Bench 4.1](https://quant.specul.com/en/benchmark/terminal-bench.html) | Multi-step agentic engineering tasks executed in a terminal, graded on task completion. | Agentic terminal-task score (higher is better) | 5/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[Mistral AI official model card](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) |
| [DeepSWE v1.1](https://quant.specul.com/en/benchmark/deepswe.html) | End-to-end software engineering fixes and implementations in real repositories. | Software-engineering task score (higher is better) | 4/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[Meta official benchmark table (via Unsloth)](https://unsloth.ai/docs/models/muse-glimmer) |
| [FrontierCode 2.0](https://quant.specul.com/en/benchmark/frontiercode.html) | Frontier code-generation tasks testing correctness under complex constraints. | Code-generation task score (higher is better) | 5/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[Mistral AI official model card](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) |
| [NL2Repo](https://quant.specul.com/en/benchmark/nl2repo.html) | Turning natural-language requirements into repository-level code changes. | Repo-level code-generation score (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [APEX Agents 1.1](https://quant.specul.com/en/benchmark/apex-agents.html) | Agentic composite benchmark covering multiple task families. | Agentic composite score (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [Work360](https://quant.specul.com/en/benchmark/work360.html) | Multi-step tasks grounded in realistic workflows. | Workflow-task score (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [AutomationBench-AA](https://quant.specul.com/en/benchmark/automationbench.html) | Artificial Analysis automation and business-workflow tasks, scored by task success rate. | Automation task success rate (higher is better) | 5/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[Meta official benchmark table (via Unsloth)](https://unsloth.ai/docs/models/muse-glimmer)<br>[Mistral AI official model card](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) |
| [HealthBench Pro](https://quant.specul.com/en/benchmark/healthbench.html) | Professional medical QA and clinical reasoning. | Medical QA score (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [GPQA](https://quant.specul.com/en/benchmark/gpqa.html) | Graduate-level science QA (physics, chemistry, biology, etc.) written by domain experts. | Science QA accuracy (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [Chartography](https://quant.specul.com/en/benchmark/chartography.html) | Chart understanding and visual data reading. | Chart-understanding score (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [VideoIndex](https://quant.specul.com/en/benchmark/videoindex.html) | Video content understanding and retrieval. | Video-understanding score (higher is better) | 3/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4) |
| [AA-Briefcase (Elo)](https://quant.specul.com/en/benchmark/aa-briefcase.html) | Artificial Analysis multi-step professional work tasks, reported as Elo. | Elo (different scale; ratio-scaled for direction only) | 4/5 | [Qwen official original-weight table (via Unsloth)](https://unsloth.ai/docs/models/qwen4)<br>[Meta official benchmark table (via Unsloth)](https://unsloth.ai/docs/models/muse-glimmer) |

**④ Verification notes and handled discrepancies**

- **Qwen official table vs Meta comparison table**: Meta's Muse Glimmer comparison lists Qwen4 DeepSWE 63.0 (Qwen table: 61.8), 27B DeepSWE 49.1 (42.2), and Qwen4 AA-Briefcase 1485 (1486). This matrix uses Qwen's own shared-protocol table for Qwen models and keeps Meta's own scores for Muse. [source ↗](https://unsloth.ai/docs/models/muse-glimmer)
- **Mistral 5 Nano AA-Briefcase uses a different scale**: Mistral's official card lists AA-Briefcase 54.6 on a 0–100 index scale, not the Elo scale used here, so Nano is left blank for AA-Briefcase. Its separate Coding Agent Index Terminal Bench of 25.8 is a different protocol; we use 32.8 from the main table. [source ↗](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)
- **27B Unsloth UD tiers use ISTA same-protocol re-test**: Unsloth's official 27B per-tier table is an image and cannot be transcribed reliably; the three UD tiers (T30–T32) use ISTA-DASLab's same-run, same-protocol re-test, computed as the geometric mean of six ratios vs BF16. [source ↗](https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF)
- **Partial coverage is never zero-filled**: Muse publishes 5 same-name scores and Nano 3 AA shared-protocol scores; the remaining 7 / 9 cells stay blank. Composite averages only reported items and marks 5/12 or 3/12 coverage, never compared head-to-head with 12/12 models.

- Every source link was opened and checked on 2026-12-21; see the full ledger and per-tier source column at [Benchmark column · Source ledger](https://quant.specul.com/en/benchmark/#ledger).

## Benchmark column (12 standalone benchmark pages)

Live column: [quant.specul.com/en/benchmark/](https://quant.specul.com/en/benchmark/) · [中文](https://quant.specul.com/benchmark/) · Source ledger: [`/en/benchmark/#ledger`](https://quant.specul.com/en/benchmark/#ledger)

- [Terminal Bench 4.1](https://quant.specul.com/en/benchmark/terminal-bench.html) · [DeepSWE v1.1](https://quant.specul.com/en/benchmark/deepswe.html) · [FrontierCode 2.0](https://quant.specul.com/en/benchmark/frontiercode.html) · [NL2Repo](https://quant.specul.com/en/benchmark/nl2repo.html) · [APEX Agents 1.1](https://quant.specul.com/en/benchmark/apex-agents.html) · [Work360](https://quant.specul.com/en/benchmark/work360.html) · [AutomationBench-AA](https://quant.specul.com/en/benchmark/automationbench.html) · [HealthBench Pro](https://quant.specul.com/en/benchmark/healthbench.html) · [GPQA](https://quant.specul.com/en/benchmark/gpqa.html) · [Chartography](https://quant.specul.com/en/benchmark/chartography.html) · [VideoIndex](https://quant.specul.com/en/benchmark/videoindex.html) · [AA-Briefcase (Elo)](https://quant.specul.com/en/benchmark/aa-briefcase.html)
- Each standalone page includes: benchmark definition, scale, model coverage, bar + scatter charts, a per-tier detail table (with a publisher source link on every row) and scope notes.
- The column hub also includes: **methodology**, **12 benchmark cards**, **VRAM-tier matrix**, **16×19 institutional commonality** and the **source ledger**.

## How the filters work (live page)

| Layer | Values |
|---|---|
| ① Model | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B |
| ② Size tier | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ Quant family | UD-IQ / UD-Q / GSQ-RCO / KLX / Q8_0 / IQ / MXFP4 |
| ④ Bit width | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit |
| ⑤ Publisher / protocol | 5 publisher panels · 9 evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. The "recommended primary tiers only" shortcut narrows the set in one click. Clicking any dot locks it and shows its detail strip with a source link; clicking blank space unlocks.

## 12 benchmarks · official original-model scores (BF16)

| Benchmark | Qwen4 | Flash-Next | 27B | Muse | Nano |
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
| **Composite (coverage)** | **89.0** (12/12) | **89.7** (12/12) | **73.8** (12/12) | **96.8** (5/12) | **98.0** (3/12) |

`—` = the model has not published a same-name same-protocol score for this item (no zero-fill, no substituting other protocols).

## Model and data updates

- **Included models (5)**: Qwen4-35B-A3B (Qwen (Alibaba)); Qwen3.8-Flash-Next (Qwen (Alibaba)); Qwen3.8-27B (Qwen (Alibaba)); Muse Glimmer 1.5-30B (Meta); Mistral 5 Nano 95B (Mistral AI × NVIDIA).
- **Included scope**: from 2026-12-21 only the 5 models above enter the overview, estimate matrix and tier table; earlier 400B+ models that stretched the scatter plot and unbalanced the comparison were removed.
- **Extended models**
  - **Muse Glimmer 1.5-30B** (Meta, 2026-12-18, Apache 2.0, 30B dense): 13 Unsloth UD v3.1 tiers (10.74–29.61GB); fidelity = Unsloth Top-1 (vs BF16 GGUF).
  - **Mistral 5 Nano 95B** (Mistral AI × NVIDIA, 2026-12-17, preview open weights, 95.2B MoE / 6.7B active): 9 tiers = 6 Unsloth UD (Top-1 vs lossless UD-Q8_K_XL) + 3 Magnitude GGUF (Top-1 vs native MXFP4).
- **Same-name Unsloth tiers added for the unified comparison**: Flash-Next adds UD-Q2_K_XL 78.9GB (Unsloth official Top-1 82.72% vs Q8_0). Together with the existing Qwen4 / 27B / Muse / Nano tiers, UD-Q2_K_XL is the only same-name Unsloth GGUF tier shared by all 5 models.
- **Different fidelity layers**: Qwen4 uses 4-Bench accuracy retention; 27B uses task + PPL geometric mean (GSQ and same-protocol UD re-test); Flash-Next GSQ uses task retention and its UD tier uses Top-1; Muse / Nano use Top-1 agreement. Absolute values are not directly comparable across layers — direction only.
- **Notable models considered but not in the estimate matrix**: DeepSeek-V4.1-Flash-1214 (MIT, Unsloth UD 9 tiers 233–508GB) only shares TB 4.1 among the 12 (and via a Claude Code harness), while TB-Science / OSWorld are outside this matrix; Kimi K3.1 Pro (2.8T, smallest GGUF 594GB) publishes TB 4.0 and other non-matching protocols; Amazon Ergo 1.1T etc. lack per-tier fidelity. They stay in the upstream model universe table — **no padding here**.

## Scope caveats

- Fidelity comes from each publisher's own panel; **protocols differ across models — use it for direction only, never cite the absolute score**. Values from different publishers for the same tier are not directly comparable.
- The lead composite overview uses one quantisation name (Unsloth UD-Q2_K_XL) for every model, but the fidelity layer of that tier is not fully identical across models (see above); still a directional cross-model comparison only.
- A share above 100% of official is variance around parity, **not evidence of surpassing the original weights**.
- Estimated scores and composites are directional results stitched across protocols: official benchmarks and quantisation self-tests share no common task subset, so they are **not citable measured scores**.
- Partial-coverage models (†) average only reported items and are **not directly comparable with 12/12 models**; use the common-3 composite for cross-model comparison.
- "Recommended tier" means the tier flagged as preferred within a model by the publisher or ledger — **not a cross-model ranking**.
- This site does not independently reproduce these scores; all are publisher self-tests or secondary processing of public data. **Data checked: 2026-12-21.**

## Data and repository

| Path | Contents |
|---|---|
| `data/matrix4d.json` | Single source of truth: 64 quant tiers, 5 models × 12 official scores, fidelity with source links, zh/en labels, official-score provenance, panel notes, verification notes, unified-reference tier mapping |
| `tools/compute.mjs` | Shared composite / common-3 / unified-reference-tier logic (site, charts, README, checks) |
| `tools/build_benchmark.mjs` | Generates `benchmark/` and `en/benchmark/` hub pages + 12 standalone benchmark pages with a dynamic source ledger |
| `tools/build_readme.mjs` | Generates both READMEs from data (tables, takeaways, source ledger, discrepancy notes) |
| `index.html` · `en/index.html` | Live interactive pages (Chinese / English), composite as default metric, served from repo root by GitHub Pages |
| `assets/overview*.svg` / `.png` | Composite overview (grouped bars at unified tier UD-Q2_K_XL); `assets/overview-scatter*`: size × estimated composite scatter (zh/en × light/dark) |
| `templates/` · `tools/` | Page templates and generators (site / charts / README / benchmark column / checks) |
| `LICENSE` · `LICENSE-DATA.md` | Code MIT, data CC BY 4.0 |

```bash
node tools/build_site.mjs       # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs     # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_benchmark.mjs  # data + templates -> benchmark/ & en/benchmark/
node tools/build_readme.mjs     # data -> README.md / README.zh.md
node tools/check.mjs            # data, pages, assets and source-ledger consistency checks
```

> Predecessor repo: [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (frozen; data continues here). Repository: <https://github.com/speai/llm-quantization-benchmark>.

## License

- Code (`tools/`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (`data/`, `assets/overview*`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
