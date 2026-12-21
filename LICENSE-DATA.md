# 数据许可 · Data License — CC BY 4.0

本仓库中以下内容的许可为 **Creative Commons Attribution 4.0 International (CC BY 4.0)**，而非 MIT：

- `data/matrix4d.json` 数据文件
- `assets/overview*.svg` 与 `assets/overview*.png` 静态图表
- `README.md` / `README.zh.md` 中的数值表格
- 页面中内嵌的量化档、官方分、保真度数据（`index.html` / `en/index.html`）

## 你可以做什么

- **共享** — 复制、分发、展示这些数据
- **改编** — 修改、重组、用于你自己的分析或产品
- **商用** — 包括商业用途，无需额外许可

## 条件

- **署名（Attribution）** — 必须给出适当信用、提供许可链接、说明是否做了修改。
- **无额外限制** — 不得用法律条款或技术手段阻止他人行使上述权利。

完整法律文本：<https://creativecommons.org/licenses/by/4.0/legalcode>

## 署名要求（针对本仓库）

引用任意数字时，请同时给出：

1. 本仓库出处：`speai/llm-quant-benchmark-matrix`（<https://github.com/speai/llm-quant-benchmark-matrix>）
2. **原始发布方** — 具体见 `data/matrix4d.json` 每个量化档的 `source` 字段（Unsloth、QUASAR-QAT、ISTA-DASLab、KarLexAI、LookAtMyQuant、Magnitude、Xylolabs、ggml-org 等），以及官方分来源（Qwen 官方模型卡、Meta / Mistral 官方模型卡、AA 评测表）
3. 协议与采集日期 — 同一发布方、同一协议下的数字才可比；数据核验日见 `meta.dataChecked`（2026-12-21）

示例：

> 数据来源：speai/llm-quant-benchmark-matrix（<https://quant.specul.com/>），原始发布方 Unsloth Dynamic v3.1（<https://unsloth.ai/docs/models/qwen4>），采集于 2026-12-21。

## 不在许可范围内

- **原始模型权重**（Qwen4-35B-A3B、Qwen3.8-27B、Qwen3.8-Flash-Next、Inkling-2-Mini、Muse Glimmer 1.5-30B、Mistral 5 Nano 95B、Mistral 5 Flash 422B）— 版权归各自发布方，遵循其模型卡声明的 license。
- **Benchmark 题目与数据集**（Terminal Bench、DeepSWE、GPQA 等）— 版权归各自数据集作者。
- 上述内容的商标、名称与标识。

本仓库只是对**公开数字**的整理、核对与可视化，不对原始内容主张权利。