# LLM Quantization Benchmark · Official score × fidelity = estimated score

English · [简体中文](README.zh.md) · **Live: <https://quant.specul.com/en/>** (Chinese: <https://quant.specul.com/>) · **Benchmark column: <https://quant.specul.com/en/benchmark/>** · **GitHub: <https://github.com/speai/llm-quantization-benchmark>**

`GGUF` `quantization` `quantization-benchmark` `llm-quantization-benchmark` `llm-quant-benchmarks` `model-selection` `fidelity` `local-llm` `Qwen4` `Muse-Glimmer` `Mistral-5` `Inkling`

> How to choose a locally deployable quantized model? **Official score × quantization fidelity = estimated score** — look at the 12-benchmark normalised **composite** first, then compare the 6 models at one unified reference tier, Unsloth UD-Q2_K_XL; the live page narrows down to individual tiers by size, quant family and bit width.
>
> This repo succeeds [lifeidle/llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (same author): since 2026-12-21, all model, benchmark and quant-tier updates land here.

---

## What is this

The same model can lose very different amounts of capability depending on bit width and publisher. And "how much of the original score survives quantisation" rarely has a single place to look up.

This repo stitches two layers of public numbers together and rolls them into one composite overview:

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**
>
> **Composite(M) = equal-weight arithmetic mean of per-benchmark scores normalised to the highest official score among all covered models (=100)** (only over the items a model reports; coverage n/12 is shown)
>
> **Estimated composite(M, Q) = Composite(M) × Fidelity(Q) ÷ 100**

- **6 locally deployable open models**: Qwen4-35B-A3B, Qwen3.8-Flash-Next, Qwen3.8-27B, Inkling2 Mini, Muse Glimmer 1.5-30B, Mistral 5 Nano 95B
- **78 quant tiers** × **12 official benchmark scores** × five filter layers (model → size tier → quant family → bit width → publisher / protocol), with live scatter plot, detail table and click-to-lock source links.
- One repo, two faces: **README as dashboard** and **live interactive site** — the root `index.html` is served by GitHub Pages at <https://quant.specul.com/en/>.

## Composite overview (lead chart · 6 models × 12 benchmarks)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="6-model 12-benchmark composite selection overview: each benchmark normalised to top official score = 100, bars show estimated achievement at the unified Unsloth UD-Q2_K_XL tier, composite bars at the bottom" width="100%">
</picture>

**How to read it**:

- **Unified reference tier**: **UD-Q2_K_XL**, the only same-name Unsloth GGUF tier shared by all 6 models (sizes range from 9.14GB to 78.9GB). Each bar = a model's **estimated achievement** on that benchmark = official × unified-tier fidelity ÷ 100 ÷ top official score × 100. The top official score is 100; **missing items are left blank, never filled** (Muse reports only 5 same-protocol items; Nano only 3 AA same-protocol items).
- **Fidelity at this tier**: Qwen4 16.2GB (99.48%) · Flash-Next 78.9GB (82.72%) · 27B 9.8GB (95.52%) · Inkling 9.14GB (91.60%) · Muse 12.44GB (91.30%) · Nano 38.33GB (91.27%).
- **Layer caveat**: even at the same tier the fidelity layer differs — Qwen4 uses aggregate accuracy retention, 27B uses the ISTA same-protocol re-test, Flash-Next / Inkling / Muse / Nano use Unsloth Top-1 agreement; compare direction only, never cite absolute values.
- **Bottom composite bars**: ① **composite mean achievement (all 12 items)** — comparable only among the four 12/12 models; ② **extended models · partial coverage** — Muse (5/12) and Nano (3/12), averaged over reported items only, not directly comparable with ①; ③ **common 3 items** (Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA) — covered by all 6 models, same-protocol comparable.
- Vector: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## How the composite is computed

| Model | Coverage | Composite (reported items) | Normalisation |
|---|---:|---:|---|
| Qwen4 | 12/12 | 89.0 | per-benchmark max official = 100, equal-weight mean |
| Flash-Next | 12/12 | 89.7 | per-benchmark max official = 100, equal-weight mean |
| 27B | 12/12 | 73.8 | per-benchmark max official = 100, equal-weight mean |
| Inkling | 12/12 | 71.9 | per-benchmark max official = 100, equal-weight mean |
| Muse | 5/12 | 96.8 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |
| Nano | 3/12 | 98.0 | per-benchmark max official = 100, equal-weight mean; missing items are not zero-filled |

- **Why not 12 items for every model?** The new models only publish some same-name benchmarks: Muse reports TB 4.1 / DeepSWE v1.1 / FrontierCode 2.0 / AutomationBench-AA / AA-Briefcase (Elo) (5 items); Nano reports TB 4.1 / FrontierCode 2.0 / AutomationBench-AA (3 items). Missing items are **not zero-filled and not estimated**, so partial-coverage composites average only reported items, are marked †, and are not directly comparable with 12/12 models.
- **Elo items** (AA-Briefcase) are ratio-scaled (model Elo ÷ top Elo × 100) for direction only, not as an interval score.
- **Common 3 items (same-protocol comparable)**: mean estimated achievement on Terminal Bench 4.1 / FrontierCode 2.0 / AutomationBench-AA at the unified tier UD-Q2_K_XL — Nano 89.4 · Muse 86.9 · Flash-Next 67.6 · Qwen4 66.4 · 27B 43.8 · Inkling 39.4.
- The interactive page defaults to the **composite** metric; click any single-benchmark button to switch back to that task's estimated score.

## Size × estimated composite (scatter overview)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-scatter-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-scatter-en.png">
  <img src="assets/overview-scatter-en.png" alt="Size × estimated composite scatter for 78 quant tiers of 6 models" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated composite (higher is better) · each dot is one quant tier, colour = model · **green ring** = fidelity ≥ 98% · **large solid dot** = recommended primary tier · **dashed ring** = partial-coverage model (Muse† / Nano†; composite over reported items only) · **text label** = each model's unified reference tier UD-Q2_K_XL. Vector: [assets/overview-scatter-en.svg](assets/overview-scatter-en.svg) (light) / [assets/overview-scatter-en-dark.svg](assets/overview-scatter-en-dark.svg) (dark).

## Unified reference tier Unsloth UD-Q2_K_XL (by estimated composite)

**12/12 full coverage (4 models, mutually comparable)**

| Model | Composite (12 items) | Unified tier UD-Q2_K_XL | Size GB | Fidelity | Est. composite |
|---|---:|---|---:|---:|---:|
| Qwen4 | 89.0 | UD-Q2_K_XL | 16.2 | 99.48% | **88.6** |
| Flash-Next | 89.7 | UD-Q2_K_XL | 78.9 | 82.72% | **74.2** |
| 27B | 73.8 | UD-Q2_K_XL | 9.8 | 95.52% | **70.5** |
| Inkling | 71.9 | UD-Q2_K_XL | 9.14 | 91.60% | **65.8** |

| Model | Coverage | Composite (reported items) | Unified tier UD-Q2_K_XL | Size GB | Fidelity | Est. composite |
|---|---:|---:|---|---:|---:|---:|
| Nano | 3/12 | 98.0 | UD-Q2_K_XL | 38.33 | 91.27% | **89.4** |
| Muse | 5/12 | 96.8 | UD-Q2_K_XL | 12.44 | 91.30% | **88.4** |

## Takeaways

- **Full 12-item composite (4 models)**: Flash-Next has the highest composite (89.7), but at the unified tier UD-Q2_K_XL its fidelity is 82.72% (78.9GB) → estimated composite 74.2; Qwen4 has composite 89.0 with tier fidelity 99.48% (16.2GB) → estimated 88.6, the highest unified-tier estimate among 12/12 models.
- **The cost of a common tier**: at the same Unsloth UD-Q2_K_XL, Flash-Next is 78.9GB with only 82.72% fidelity → estimated 74.2; Qwen4 is 16.2GB with 99.48% → estimated 88.6. Low-bit loss is heavier for the large MoE, so full-precision composite alone does not decide selection.
- **Muse Glimmer 1.5-30B (5/12 partial coverage)**: composite over reported items 96.8; unified tier UD-Q2_K_XL 12.44GB (fidelity 91.30%) → partial estimated composite 88.4. Averaged over reported items only; 7 benchmarks are unreported, so it is not directly comparable with 12/12 models.
- **Mistral 5 Nano 95B (3/12 partial coverage)**: composite over reported items 98.0; unified tier UD-Q2_K_XL 38.33GB (fidelity 91.27%) → partial estimated composite 89.4. Only 3 items reported — direction only.
- **Size span**: the 78 tiers cover 3.85–83.6GB; at the unified tier UD-Q2_K_XL the smallest is Qwen4 16.2GB and the largest is Flash-Next 78.9GB.

## How the filters work (live page)

| Layer | Values |
|---|---|
| ① Model | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B |
| ② Size tier | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ Quant family | UD-Q / UD-IQ / GSQ-RCO / KLX / LAMQ / IQ / Q3_K / Q4_K / Q5_K / Q6_K / Q8_0 / MXFP4 |
| ④ Bit width | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit / Custom |
| ⑤ Publisher / protocol | 7 publisher panels · 12 evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. The "recommended primary tiers only" shortcut narrows the set in one click.

## 12 benchmarks · official scores (BF16)

| Benchmark | Qwen4 | Flash-Next | 27B | Inkling | Muse | Nano |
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
| **Composite (coverage)** | **89.0** (12/12) | **89.7** (12/12) | **73.8** (12/12) | **71.9** (12/12) | **96.8** (5/12) | **98.0** (3/12) |

`—` = the model has not published a same-name same-protocol score for this item (no zero-fill, no substituting other protocols).

## Model expansion notes

- **New models (relative to the original 4-model estimate set)**
  - **Muse Glimmer 1.5-30B** (Meta, 2026-12-18, Apache 2.0, 30B dense): 13 Unsloth UD v3.1 tiers (10.74–29.61GB); fidelity = Unsloth Top-1 (vs BF16 GGUF).
  - **Mistral 5 Nano 95B** (Mistral AI × NVIDIA, 2026-12-17, preview open weights, 95.2B MoE / 6.7B active): 9 tiers = 6 Unsloth UD (Top-1 vs lossless UD-Q8_K_XL) + 3 Magnitude GGUF (Top-1 vs native MXFP4).
- **Same-name Unsloth tiers added for the unified comparison**: Flash-Next adds UD-Q2_K_XL 78.9GB (Unsloth official Top-1 82.72% vs Q8_0); Inkling2 Mini adds UD-Q2_K_XL 9.14GB (Unsloth official Top-1 91.60% vs UD-Q8_K_XL). Together with the existing Qwen4 / 27B / Muse / Nano tiers, UD-Q2_K_XL is the only same-name Unsloth GGUF tier shared by all six models.
- **Removed**: Mistral 5 Flash 422B (120.3–255GB) was too large — it stretched the scatter plot and left the right side empty — so it was removed from the estimate matrix on 2026-12-21 (no longer in the overview or tier table).
- **Different fidelity layers**: original tiers of Qwen4 / 27B / Inkling / Flash-Next mostly use publisher **downstream accuracy retention** or same-protocol re-tests; Muse / Nano and the newly added Unsloth tiers for Flash-Next / Inkling use **Top-1 token-level agreement**. Absolute values are not directly comparable across layers — direction only.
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
| `data/matrix4d.json` | Single source of truth: 78 quant tiers, 6 models × 12 official scores, fidelity with source links, zh/en labels, official-score provenance, unified-reference tier mapping |
| `tools/compute.mjs` | Shared composite / common-3 / unified-reference-tier logic (site, charts, README, checks) |
| `index.html` · `en/index.html` | Live interactive pages (Chinese / English), composite as default metric, served from repo root by GitHub Pages |
| `assets/overview*.svg` / `.png` | Lead chart: composite overview (grouped bars at unified tier UD-Q2_K_XL); `assets/overview-scatter*`: size × estimated composite scatter (zh/en × light/dark) |
| `templates/` · `tools/` | Page templates and generators (site / charts / README / brand sync / checks) |
| `LICENSE` · `LICENSE-DATA.md` | Code MIT, data CC BY 4.0 |

```bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview* & overview-scatter* (svg + png)
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # data consistency and asset checks
```

> Benchmark column (migrated onto this site): <https://quant.specul.com/en/benchmark/> (12 standalone benchmark pages, 16×19 institutional commonality and source ledger); predecessor repo: [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks) (frozen; data continues here). Repository: <https://github.com/speai/llm-quantization-benchmark>.

## License

- Code (`tools/`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (`data/`, `assets/overview*`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
