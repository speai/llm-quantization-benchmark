# Quant Selection Matrix 4D

English · [简体中文](README.zh.md) · **Live: <https://quant.specul.com/en/>** (Chinese: <https://quant.specul.com/>)

`GGUF` `quantization` `quantization-benchmark` `model-selection` `VRAM` `fidelity` `local-llm` `Qwen4` `Qwen3.8` `Inkling`

> How to choose a locally deployable quantized model? **Official score × quantisation fidelity = estimated score** — pick a model and a quant tier that fits your VRAM budget.

---

## What is this

The same model can lose very different amounts of capability depending on bit width and publisher. And "how much of the original score survives quantisation at my VRAM budget" rarely has a single place to look up.

This site stitches two layers of public numbers together:

> **Estimated score(M, Q, T) = Official score(M, T) × Fidelity(Q) ÷ 100**

- **Official score** — the original model (BF16) result on 12 benchmarks under one shared protocol at release
- **Fidelity** — each publisher's measured retention of its own quant tiers relative to the original model
- Narrow down layer by layer: **① model → ② VRAM tier → ③ quant family → ④ bit width → ⑤ publisher / protocol**. Scatter plot and table update live; click a dot to lock its source link.

## Overview (default benchmark: Terminal Bench 4.1)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview-en.png">
  <img src="assets/overview-en.png" alt="Quant selection matrix overview: size × estimated score for 54 quant tiers; dashed line marks the 24GB single-GPU budget" width="100%">
</picture>

**How to read it**: X = GGUF size in GB (log scale, further left saves VRAM) · Y = estimated score (higher is better) · each dot is one quant tier, colour = model · dashed vertical line = 24GB single-GPU budget · **green ring** = within 24GB and fidelity ≥ 98% · **large solid dot with inner dot** = recommended primary tier. Vector versions: [assets/overview-en.svg](assets/overview-en.svg) (light) / [assets/overview-en-dark.svg](assets/overview-en-dark.svg) (dark).

## Best tier per model within 24GB (Terminal Bench 4.1)

| Model | Official | Best tier within 24GB | Size GB | Fidelity | Est. score |
|---|---:|---|---:|---:|---:|
| Qwen4-35B-A3B | 21.2 | UD-IQ4_XS | 20.5 | 99.90% | 21.2 |
| Qwen3.8-Flash-Next ＊ | 24.2 | GSQ IQ3_S | 83.6 | 100.15% | 24.2 |
| Qwen3.8-27B | 5.6 | KLX IQ4_XS | 14.25 | 99.91% | 5.6 |
| Inkling2 Mini | 5.6 | LAMQ 12.8GB | 12.74 | 100.99% | 5.7 |

＊ All four tiers exceed 24GB (smallest 66.4GB); the highest-estimated tier overall is listed instead.

- **Qwen4-35B-A3B**: 18 of 25 tiers fit within 24GB; UD-IQ4_XS at 20.5GB keeps 99.90% fidelity → estimated 21.2, essentially lossless on a 24GB card.
- **Qwen3.8-Flash-Next**: highest official score (24.2), but all 4 tiers start at 66.4GB — none fits a 24GB card.
- **Qwen3.8-27B / Inkling2 Mini**: official score is only 5.6, estimated 3.6–5.7, but every tier is under 21.83GB (3.85–21.83GB) — the small-VRAM options.

## How the four filters work

| Layer | Values |
|---|---|
| ① Model | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini |
| ② VRAM tier | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ Quant family | UD-Q / UD-IQ / GSQ-RCO / KLX / LAMQ / IQ / Q3_K / Q4_K / Q5_K / Q6_K / FP8 |
| ④ Bit width | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit / FP / Custom |
| ⑤ Publisher / protocol | 6 publisher panels · 7 evaluation protocols |

Multiple picks within a layer = OR; across layers = AND. Two shortcuts — "recommended primary tiers only" and "within 24GB only" — narrow the set in one click.

## 12 benchmarks · official scores (BF16)

| Benchmark | Qwen4-35B-A3B | Qwen3.8-Flash-Next | Qwen3.8-27B | Inkling2 Mini |
|---|---:|---:|---:|---:|
| Terminal Bench 4.1 | 21.2 | 24.2 | 5.6 | 5.6 |
| DeepSWE v1.1 | 61.8 | 58.7 | 42.2 | 48.2 |
| FrontierCode 2.0 | 16.1 | 27.1 | 14.9 | 15.1 |
| NL2Repo | 51.7 | 48.1 | 42.3 | 41.8 |
| APEX Agents 1.1 | 59 | 61 | 47.5 | 50.9 |
| Work360 | 42.9 | 43.7 | 37.1 | 30.4 |
| AutomationBench-AA | 57.9 | 55.9 | 48.2 | 41.8 |
| HealthBench Pro | 47.4 | 34.8 | 29.8 | 45.7 |
| GPQA | 86.9 | 91.7 | 89.2 | 86.9 |
| Chartography | 27.8 | 24.6 | 27.8 | 22.1 |
| VideoIndex | 52.9 | 51.4 | 51.9 | 44 |
| AA-Briefcase (Elo) | 1486 | 1567 | 1391 | 1263 |

## Scope caveats

- Fidelity comes from each publisher's own panel; **protocols differ across models — use it for direction only, never cite the absolute score**. Values from different publishers for the same tier are not directly comparable.
- A share above 100% of official is variance around parity, **not evidence of surpassing the original weights**.
- Estimated scores are directional results stitched across protocols: official benchmarks and quantisation self-tests share no common task subset, so they are **not citable measured scores**.
- "Recommended tier" means the tier flagged as preferred within a model by the publisher or ledger — **not a cross-model ranking**.
- This site does not independently reproduce these scores; all are publisher self-tests or secondary processing of public data. **Data checked: 2026-12-06.**

## Data and repository

| Path | Contents |
|---|---|
| `data/matrix4d.json` | Single source of truth: 54 quant tiers, 4 models × 12 official scores, fidelity with source links, zh/en labels |
| `index.html` · `en/index.html` | Live interactive pages (Chinese / English), served straight from the repo root by GitHub Pages |
| `assets/overview*.svg` / `.png` | Static overview charts used by this README (zh/en × light/dark) |
| `templates/` · `tools/` | Page templates and generators (site / chart / README / brand sync / checks) |

```bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview*.{svg,png}
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # data consistency and asset checks
```

> Data upstream: the quantisation benchmark column at `models.specul.com/benchmark`; related repo: [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks).

## License

- Code (`tools/`, page scripts): **MIT**, see [LICENSE](LICENSE)
- Data (`data/`, `assets/overview*`): **CC BY 4.0**, see [LICENSE-DATA.md](LICENSE-DATA.md)
- Original model weights and benchmark datasets belong to their respective publishers; this repository only curates public numbers with per-tier source links.
