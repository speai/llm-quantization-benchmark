# LLM Quant Benchmark Matrix · Official score × fidelity = estimated score

English · [简体中文](README.zh.md) · **Live: <https://quant.specul.com/en/>** (Chinese: <https://quant.specul.com/>) · **GitHub: <https://github.com/speai/llm-quant-benchmark-matrix>**

`GGUF` `quantization` `quantization-benchmark` `llm-quant-benchmarks` `model-selection` `VRAM` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5` `Inkling`

> How to choose a locally deployable quantized model? **Official score × quantisation fidelity = estimated score** — look at the 12-benchmark normalised **composite** first, then pick a model and quant tier that fits your VRAM budget.
>
> This repo succeeds [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (same author): since 2026-12-21, all model, benchmark and quant-tier updates land here.

---

## What is this

The same model can lose very different amounts of capability depending on bit width and publisher. And "how much of the original score survives quantisation at my VRAM budget" rarely has a single place to look up.

This repo stitches two layers of public numbers together and rolls them into one composite overview:

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**
>
> **Composite(M) = equal-weight arithmetic mean of per-benchmark scores normalised to the highest official score among all covered models (=100)** (only over the items a model reports; coverage n/12 is shown)
>
> **Estimated composite(M, Q) = Composite(M) × Fidelity(Q) ÷ 100**

- **7 locally deployable open models**: Qwen4-35B-A3B, Qwen3.8-Flash-Next, Qwen3.8-27B, Inkling2 Mini, Muse Glimmer 1.5-30B, Mistral 5 Nano 95B, Mistral 5 Flash 422B
- **81 quant tiers** × **12 official benchmark scores** × 5 filter layers (model → VRAM tier → quant family → bit width → publisher / protocol), with live scatter plot, detail table and click-to-lock source links.
- One repo, two faces: **README as dashboard** and **live interactive site** — the root `index.html` is served by GitHub Pages at <https://quant.specul.com/en/>.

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
| Qwen4 | 12/12 | 87.8 | per-benchmark max official = 100, equal-weight mean |
| Flash-Next | 12/12 | 88.4 | per-benchmark max official = 100, equal-weight mean |
| 27B | 12/12 | 73.5 | per-benchmark max official = 100, equal-weight mean |
| Inkling | 12/12 | 71.5 | per-benchmark max official = 100, equal-weight mean |
| Muse | 5/12 | 92.3 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |
| Nano | 3/12 | 90.7 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |
| M5-Flash | 3/12 | 96.1 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |

- **Why not 12 items for every model?** The new models only publish some same-name benchmarks: Muse reports TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) (5 items); Nano and M5-Flash report TB 4.1 / FrontierCode 2.0 / AutomationBench-AA (3 items). Missing items are **not zero-filled and not estimated**, so partial-coverage composites average only reported items, are marked †, and are not directly comparable with 12/12 models.
- **Elo items** (AA-Briefcase) are ratio-scaled (model Elo ÷ top Elo × 100) for direction only, not as an interval score.
- **Common 3 items (same-protocol comparable)**: mean estimated achievement on Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA — Muse 85.3 · Nano 74.3 · Flash-Next 72.9 · M5-Flash 67.7 · Qwen4 61.9 · 27B 44.3 · Inkling 42.0.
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

| Model | Composite (12 items) | Best tier within 24GB | Size GB | Fidelity | Est. composite |
|---|---:|---|---:|---:|---:|
| Qwen4 | 87.8 | UD-IQ4_XS | 20.5 | 99.90% | **87.7** |
| Flash-Next | 88.4 | GSQ Q2_0 | 66.4 | 95.58% | **84.4** |
| 27B | 73.5 | KLX IQ4_XS | 14.25 | 99.91% | **73.4** |
| Inkling | 71.5 | LAMQ 12.8GB | 12.74 | 100.99% | **72.2** |

| Model | Coverage | Composite (reported items) | First tier ＊ | Size GB | Fidelity | Est. composite |
|---|---:|---:|---|---:|---:|---:|
| Muse | 5/12 | 92.3 | UD-Q5_K_XL | 21.78 | 97.49% | **89.9** |
| Nano | 3/12 | 90.7 | UD-IQ2_XXS | 26.76 | 81.84% | **74.3** |
| M5-Flash | 3/12 | 96.1 | IQ2_XXS | 120.3 | 70.43% | **67.7** |

＊ Models with no tier ≤24GB list their **smallest tier** as the entry benchmark: Nano (26.76GB), M5-Flash (120.3GB); Flash-Next likewise (66.4GB, in the table above).

## Takeaways

- **Full 12-item composite (4 models)**: Flash-Next has the highest composite (88.4), but no tier fits 24GB — its smallest tier GSQ Q2_0 66.4GB (fidelity 95.58%) → est. 84.4; Qwen4 follows at 87.8 and with UD-IQ4_XS (20.5GB, fidelity 99.90%) → est. 87.7 it overtakes as the best estimate within 24GB.
- **Best 24GB pick**: Qwen4 UD-IQ4_XS (20.5GB, fidelity 99.90%) → estimated composite 87.7, the highest among 12/12 models within 24GB.
- **Muse Glimmer 1.5-30B (5/12 partial coverage)**: composite over reported items 92.3; best within 24GB is UD-Q5_K_XL (21.78GB, fidelity 97.49%) → partial estimated composite 89.9. The strongest 24GB option on its covered items, but 7 benchmarks are unreported — direction only.
- **Entry threshold of the extended models**: Mistral 5 Nano 95B starts at UD-IQ2_XXS 26.76GB (fidelity 81.84%, est. 74.3); Mistral 5 Flash 422B starts at IQ2_XXS 120.3GB (fidelity 70.43%, est. 67.7). Both exceed a 24GB single card.
- **Small VRAM (≤16GB)**: Inkling2 Mini LAMQ 12.8GB 12.74GB → est. 72.2; Qwen3.8-27B KLX IQ4_XS 14.25GB → est. 73.4.

## How the four filters work (live page)

| Layer | Values |
|---|---|
| ① Model | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B / Mistral 5 Flash 422B |
| ② VRAM tier | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ Quant family | UD-Q / UD-IQ / GSQ-RCO / KLX / LAMQ / IQ / Q3_K / Q4_K / Q5_K / Q6_K / FP8 / Q8_0 / MXFP4 |
| ④ Bit width | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit / FP / Custom |
| ⑤ Publisher / protocol | 9 publisher panels · 12 evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. Two shortcuts — "recommended primary tiers only" and "within 24GB only" — narrow the set in one click.

## 12 benchmarks · official scores (BF16)

| Benchmark | Qwen4 | Flash-Next | 27B | Inkling | Muse | Nano | M5-Flash |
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
| **Composite (coverage)** | **87.8** (12/12) | **88.4** (12/12) | **73.5** (12/12) | **71.5** (12/12) | **92.3** (5/12) | **90.7** (3/12) | **96.1** (3/12) |

`—` = the model has not published a same-name same-protocol score for this item (no zero-fill, no substituting other protocols).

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
- This site does not independently reproduce these scores; all are publisher self-tests or secondary processing of public data. **Data checked: 2026-12-21.**

## Data and repository

| Path | Contents |
|---|---|
| `data/matrix4d.json` | Single source of truth: 81 quant tiers, 7 models × 12 official scores, fidelity with source links, zh/en labels, official-score provenance |
| `tools/compute.mjs` | Shared composite / common-3 / 24GB representative-tier logic (site, charts, README, checks) |
| `index.html` · `en/index.html` | Live interactive pages (Chinese / English), composite as default metric, served from repo root by GitHub Pages |
| `assets/overview*.svg` / `.png` | Lead chart: composite overview (grouped bars); `assets/overview-scatter*`: size × estimated composite scatter (zh/en × light/dark) |
| `templates/` · `tools/` | Page templates and generators (site / charts / README / brand sync / checks) |
| `LICENSE` · `LICENSE-DATA.md` | Code MIT, data CC BY 4.0 |

```bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # data consistency and asset checks
```

> Data upstream: the quantisation benchmark column at `models.specul.com/benchmark`; predecessor repo: [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (frozen; data continues here).

## License

- Code (`tools/`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (`data/`, `assets/overview*`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
