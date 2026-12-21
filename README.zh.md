# 量化选型矩阵 4D

简体中文 · [English](README.md) · **在线直接用：<https://quant.specul.com/>**（英文：<https://quant.specul.com/en/>）

`GGUF` `quantization` `quantization-benchmark` `model-selection` `VRAM` `fidelity` `local-llm` `Qwen4` `Qwen3.8` `Inkling`

> 本地可部署的量化模型怎么选？**官方原模型分 × 量化保真度 = 估算分** —— 按你的显存预算，挑模型、挑量化档。

---

## 这是什么

同一个模型，量化到不同位宽、不同发布方的档位，能力保留差很多；而「量化后到底能跑到原来多少分」，很少有一个地方按显存预算直接给答案。

这个站把两层公开数字拼在一起：

> **估算分(M, Q, T) = 官方分(M, T) × 保真度(Q) ÷ 100**

- **官方分** —— 原模型（BF16）发布时在 12 项基准上的同协议成绩
- **保真度** —— 各量化发布方对自己量化档实测的「相对原模型保持率」
- 按 **① 模型 → ② 显存档位 → ③ 量化族 → ④ 位宽 → ⑤ 发布方 / 评测口径** 逐层收窄，点阵图与明细表实时联动；点选任意一个点，可以锁定它的来源链接。

## 选型总览（默认基准：Terminal Bench 4.1）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/overview.png">
  <img src="assets/overview.png" alt="量化选型矩阵总览：54 个量化档的体积 × 估算分；竖虚线为 24GB 单卡预算" width="100%">
</picture>

**怎么读**：横轴 = GGUF 体积 GB（对数轴，越左越省显存）· 纵轴 = 估算分（越高越强）· 每个点 = 一个量化档，颜色 = 模型 · 竖虚线 = 24GB 单卡预算 · **绿圈** = 24GB 内且保真度 ≥ 98% · **带内点的实心大点** = 推荐主档。矢量版：[assets/overview.svg](assets/overview.svg)（亮）/ [assets/overview-dark.svg](assets/overview-dark.svg)（暗）。

## 24GB 内每模型首选档（Terminal Bench 4.1）

| 模型 | 官方分 | 24GB 内最高估算档 | 体积 GB | 保真度 | 估算分 |
|---|---:|---|---:|---:|---:|
| Qwen4-35B-A3B | 21.2 | UD-IQ4_XS | 20.5 | 99.90% | 21.2 |
| Qwen3.8-Flash-Next ＊ | 24.2 | GSQ IQ3_S | 83.6 | 100.15% | 24.2 |
| Qwen3.8-27B | 5.6 | KLX IQ4_XS | 14.25 | 99.91% | 5.6 |
| Inkling2 Mini | 5.6 | LAMQ 12.8GB | 12.74 | 100.99% | 5.7 |

＊ 全系 4 档均超过 24GB（最小 66.4GB），此处给出全系估算分最高档。

- **Qwen4-35B-A3B**：25 档里 18 档 ≤ 24GB；20.5GB 的 UD-IQ4_XS 保真度 99.90%，估算 21.2 分 —— 24GB 单卡上几乎无损。
- **Qwen3.8-Flash-Next**：官方分全场最高（24.2），但 4 个档全部 66.4GB 起，24GB 单卡装不下。
- **Qwen3.8-27B / Inkling2 Mini**：官方分只有 5.6，估算 3.6–5.7 分，但体积都压在 21.83GB 以内（3.85–21.83GB），小显存可选。

## 四维筛选怎么用

| 层 | 取值 |
|---|---|
| ① 模型 | Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini |
| ② 显存档位 | ≤8GB / 8–12GB / 12–16GB / 16–24GB / 24–32GB / 32–66GB / ≥66GB |
| ③ 量化族 | UD-Q / UD-IQ / GSQ-RCO / KLX / LAMQ / IQ / Q3_K / Q4_K / Q5_K / Q6_K / FP8 |
| ④ 位宽 | 1-bit / 2-bit / 3-bit / 4-bit / 5-bit / 6-bit / 8-bit / FP / 自定义 |
| ⑤ 发布方 / 评测口径 | 6 个发布方面板 · 7 种评测口径 |

同一层多选 =「或」，跨层 =「且」；「只看推荐主档」「只看 24GB 内」两个快捷键一键收窄。

## 12 项基准 · 官方原模型分（BF16）

| 基准 | Qwen4-35B-A3B | Qwen3.8-Flash-Next | Qwen3.8-27B | Inkling2 Mini |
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

## 口径红线

- 保真度来自各发布方自己的面板，**跨模型口径不同，只判方向、不引用绝对分**；同一档位跨发布方数值不可横比。
- 「占官方」> 100% 按“追平基线的方差”读，**不表示超越原权重**。
- 估算分是跨口径拼接的方向性结果：官方基准与量化自测没有公共任务子集，**不可当可引用的实测分**。
- 「推荐主档」＝ 发布方 / 台账在同一模型内标注的优先档，**不是跨模型总排名**。
- 本站未独立复现这些分数，均为发布方自测或基于公开数据的二次加工。**数据核验日：2026-12-06。**

## 数据与仓库

| 路径 | 内容 |
|---|---|
| `data/matrix4d.json` | 单一真相源：54 个量化档、4 模型 × 12 项官方分、保真度与来源链接、中英标签 |
| `index.html` · `en/index.html` | 在线交互页（中文 / English），GitHub Pages 直接吃仓根 |
| `assets/overview*.svg` / `.png` | 本 README 用的静态总览图（中英 × 明暗） |
| `templates/` · `tools/` | 页面模板与生成器（站点 / 静态图 / README / 品牌同步 / 自检） |

```bash
node tools/build_site.mjs     # data + templates -> index.html / en/index.html
node tools/gen_overview.mjs   # data -> assets/overview*.{svg,png}
node tools/build_readme.mjs   # data -> README.md / README.zh.md
node tools/check.mjs          # 一致性与资源自检
```

> 数据上游：`models.specul.com/benchmark` 量化基准专栏；相关仓库 [llm-quant-benchmarks](https://github.com/lifeidle/llm-quant-benchmarks)。

## 许可

- 代码（`tools/`、页面脚本）：**MIT**，见 [LICENSE](LICENSE)
- 数据（`data/`、`assets/overview*`）：**CC BY 4.0**，见 [LICENSE-DATA.md](LICENSE-DATA.md)
- 原始模型权重与评测数据集归各自发布方所有；本仓库只整理公开数字并逐条给出出处链接。
