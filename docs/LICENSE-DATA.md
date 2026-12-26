# 数据与内容许可 · Data & Content Licence（分层说明）

**核验日：2026-12-26**（同尺寸补充来源复核，含 STQ；主数据复核见 2026-12-22 记录） · 详细逐项台账：<https://quant.specul.com/compliance/> · 机器可读台账：`data/rights-ledger.json` · 审计说明：`COMPLIANCE.md`

本仓库（`speai/local-llm-quantization-benchmark` / <https://quant.specul.com/>）的内容分为**本站原创部分**与**第三方来源数据 / 名称**两类，适用不同许可。此前版本把 `data/matrix4d.json` 及页面内嵌数据整体标为 CC BY 4.0 的表述已过宽，现更正如下。

## 1. 本站原创内容 — CC BY 4.0

以下**由本站原创**的部分采用 [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/legalcode)：

- 基准的选择、使用场景分组、归一化方法、综合分与估算分算法；
- 原创的中英文说明、图注、方法论文字与页面编排；
- 图表视觉设计及由此生成的 `assets/overview*.svg` / `assets/overview*.png`、`assets/same-size*.svg` / `assets/same-size*.png` 与 `assets/bench/**` 静态图表；
- 对公开数值的独立整理、复算与结构化字段（`data/matrix4d.json`、`data/rights-ledger.json` 中属于本站原创的编排与计算结果）。

**署名要求**：复用上述原创内容时，请保留 `speai/local-llm-quantization-benchmark`（<https://github.com/speai/local-llm-quantization-benchmark> / <https://quant.specul.com/>）、许可链接，并注明是否修改。

## 2. 不包含在 CC BY 4.0 内、不再许可的第三方内容

以下内容**不因本仓库的 CC BY 4.0 声明而被再许可**，权利仍归各自权利方；复用者必须同时遵守原权利方的许可与条款：

- **第三方官方基准分数值**：取自 Qwen / Meta / Mistral 官方模型卡的事实数值（86 个值）。来源与许可见下表及 `data/rights-ledger.json`。
- **第三方量化保真度测量值**：取自 Unsloth 文档、ISTA-DASLab、KarLexAI、Magnitude 等发布方的实测值（67 个量化档）。其中 44 档来自 Unsloth 文档站的单个百分比事实数值，未检索到明确内容许可或禁止性条款；按事实数据引用处理，无明确许可不视为障碍、无需另行申请授权，详见 `COMPLIANCE.md` 风险 R2。
- **同尺寸最高质量量化补充数据**：取自 QUASAR-QAT、Ora、ISTA-DASLab Muse GSQ-RCO、ISTA-DASLab Nano GSQ-RCO、STQ-Trellis Muse Basalt Packs 的 28 个补充量化档（13 + 2 + 4 + 5 + 4）及 24 个尺寸带的同尺寸对比结论；这些数值仅用于首页/README 的同尺寸对照区，**不并入 67 档综合散点主数据**。来源与许可见第 4b 节及 `data/rights-ledger.json` 的 `sameSizeSources`。
- **模型权重**：Qwen4-35B-A3B、Qwen3.8-27B、Qwen3.8-Flash-Next、Muse Glimmer 1.5-30B、Mistral 5 Nano 95B 的权重与模型卡内容，归各发布方，遵循其自身许可。
- **基准名称、题目与评测定义**：Terminal Bench、DeepSWE、FrontierCode、GPQA、HLE、OSWorld、VideoMME、MMMU-Pro 等归各自作者或发布机构；本站只引用名称与一句事实性说明，不复制题目、选项或评分脚本。
- **商标与标识**：Qwen、Meta、Muse Glimmer、Mistral、NemoChonk、Unsloth、ISTA-DASLab、KarLexAI、Magnitude 等名称与标识归各自权利人；本站仅作事实识别与对比中的名义使用，不暗示合作或背书，且全站不使用模型厂商 Logo。

## 3. 官方分来源与许可（86 个值）

| 来源（官方模型卡） | 发布方 | 许可 | 版权声明 | 用于数据 |
|---|---|---|---|---|
| [Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) | Qwen Team / Alibaba Group | Apache-2.0 | © 2026 Qwen Team / Alibaba Group | 36 个值：Qwen4 / Qwen3.8-Flash-Next / Qwen3.8-27B 的前 12 项基准图数值 |
| [Muse Glimmer 1.5-30B](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B) | Meta Platforms, Inc. | Apache-2.0 | © 2026 Meta Platforms, Inc. | 29 个值：Muse 14 项 + 同表 Qwen3.8-27B / Qwen4 15 项 |
| [Mistral 5 Nano 95B](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) | Mistral AI | [Mistral 5 Ecosystem Open-Weight License](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/blob/main/LICENSE.md) | © 2026 Mistral AI | 21 个值：Nano 9 项 + 同表 Qwen4 / Qwen3.8-Flash-Next 12 项 |

说明：`Qwen3.8-Flash-Next` 自身仓库许可为 [Qwen Community License 1.0](https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/LICENSE)（不是 Apache-2.0）；`Qwen3.8-27B` 自身仓库为 Apache-2.0。本站仅引用单个事实数值与基准名称，不复制模型卡全文或图片。

## 4. 量化保真度来源与许可（67 档 / 10 个面板）

| 来源 | 档数 | 许可 / 条款状态 | 使用边界 |
|---|---|---|---|
| [Unsloth 文档站](https://unsloth.ai/docs/models/qwen4)（另有 qwen3.8-next / muse-glimmer / mistral-5-nemochonk） | 44 | 截至 2026-12-22 未检索到明确内容许可或可引用 ToS，亦无明确禁止条款 | 仅提取公开的单个事实数值并独立重算制图、署名与链接；按事实数据引用处理，无需单独申请授权（风险 R2 非阻塞）；出现明确禁止条款或异议时核实后删除或替换 |
| [ISTA-DASLab GSQ-RCO 仓库](https://huggingface.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF)（3 个） | 15 | Apache-2.0 | 引用 README 官方 Recovery 与任务均分保持率口径，保留署名 |
| [KarLexAI Qwen3.8-27B GGUF](https://huggingface.co/KarLexAI/Qwen3.8-27B-GGUF) | 5 | Apache-2.0 | 引用三项均分保持率，注明小样本局限 |
| [magnitudedev NemoChonk Nano GGUF](https://huggingface.co/magnitudedev/NemoChonk-Nano-95B-A7B-Preview-GGUF) | 3 | Mistral 5 Ecosystem Open-Weight License | 引用 Top-1 保真度并注明参考基线不同 |

## 4b. 同尺寸最高质量量化补充来源（2026-12-26，24 个尺寸带 / 28 个补充档，不计入 67 档主数据）

| 来源 | 补充档数 | 许可 | 版权声明 | 用于哪些数据 |
|---|---|---|---|---|
| [QUASAR-QAT Qwen4-35B-A3B GGUF](https://huggingface.co/QUASAR-QAT/Qwen4-35B-A3B-GGUF) | 13 | Apache-2.0 | © 2026 QUASAR-QAT；Qwen 名称归 Qwen Team / Alibaba Group | Size / On GPU、Wiki-512 / Wiki-2048 / Chat KLD、Chat top-1，以及与同尺寸 ISTA GSQ / Unsloth UD 的成对 KLD / AIME25 / GPQA-D 对比 |
| [Ora Qwen4-35B-A3B GGUF](https://huggingface.co/oracomputing/Qwen4-35B-A3B-Ora-GGUF) | 2 | Apache-2.0 | © 2026 oracomputing；Qwen 名称归 Qwen Team / Alibaba Group | 2.6bpw（11.87GB）/ 3.5bpw（15.49GB）的 5 基准平均保持率，及与同尺寸 Unsloth / ISTA GSQ 的成对分数 |
| [ISTA-DASLab Muse Glimmer 1.5-30B GSQ-RCO GGUF](https://huggingface.co/ISTA-DASLab/Muse-Glimmer-1.5-30B-GSQ-RCO-GGUF) | 4 | Apache-2.0 | © 2026 ISTA-DASLab；Muse / Meta 名称归 Meta | Muse GSQ-RCO 4 档 Size / On GPU、AIME25 / GPQA-D / LCB v6 任务均分、官方 Recovery 及单次 DeepSWE 参考 |
| [ISTA-DASLab NemoChonk Nano 95B GSQ-RCO GGUF](https://huggingface.co/ISTA-DASLab/NemoChonk-Nano-95B-A7B-Preview-GSQ-RCO-GGUF) | 5 | Mistral 5 Ecosystem Open-Weight License | © 2026 ISTA-DASLab；NemoChonk / Mistral 名称与权重归 Mistral AI | Nano GSQ-RCO 5 档 Size / On GPU / Embedding、五项任务均分与相对发布时 MXFP4 基线的官方 Recovery |
| [STQ-Trellis Muse Glimmer 1.5-30B Basalt Packs](https://huggingface.co/florian862-art/Muse-Glimmer-1.5-30B-STQ-Basalt) | 4 | Apache-2.0（随附 Meta Muse Glimmer Usage Policy） | © 2026 florian862-art；STQ / Basalt 工具署名 beamivalice / Sushi、jesdga95；Muse / Meta 名称与权重归 Meta | 4 档文本/整包大小、417 段对话 BF16 对照的 KLD / Top-1 / PPL 比、同面板官方 NVFP4 参考；`.basalt` 需 Basalt 引擎，非 GGUF |

说明：本表数值只用于同尺寸档位比较与证据等级标注，未并入 67 档综合散点主数据，不改变原 67 档统计与许可分层。Unsloth、KarLexAI、Magnitude、ISTA GSQ 在原 67 档中已列出的来源，在同尺寸区沿用同一署名与边界（详见 `rights-ledger.json` 的 `fidelitySources` 与 `sameSizeSources`）。STQ 使用 417 段对话的 BF16 token 级口径，与 GSQ 下游任务保持率、Unsloth 10 域 token 口径均不能直接相减，本站只将其列为 Muse 同尺寸并列候选；其 `.basalt` 格式需 Basalt 引擎，并非 GGUF。

## 5. 已移除的受限来源

已于 2026-12-22 从全站数据与页面中移除 Artificial Analysis 评测页及其镜像（HyperAI、BenchLeader）的 **9 个数值** 与全部 `artificialanalysis.ai` / `hyper.ai` / `benchleader.com` 来源链接，原因与明细见 `COMPLIANCE.md` 与 `/compliance/` 风险登记 R1。

## 6. 数据核验与免责声明

- 本站未独立复现任何官方基准或量化保真度数值；均为发布方公开自测或基于公开数据的二次加工，估算分是跨口径拼接的方向性结果，不可当作可引用的实测分。
- 主数据许可状态基于 2026-12-22 可访问的公开文本；同尺寸补充来源复核于 2026-12-26。第三方条款可能更新，以原权利方最新文本为准。
- 本说明不构成律师意见，也不承诺“零法律风险”。如认为本站使用不当或署名有误，请通过 [GitHub Issues](https://github.com/speai/local-llm-quantization-benchmark/issues) 联系，我们将在核实后更正、删除或替换。

## 7. 示例署名

> 数据整理：speai/local-llm-quantization-benchmark（https://quant.specul.com/），原创整理与图表 CC BY 4.0。官方分数值来源：Qwen4-35B-A3B / Muse Glimmer 1.5-30B / Mistral 5 Nano 95B 官方模型卡；量化保真度来源：Unsloth 文档、ISTA-DASLab、KarLexAI、Magnitude（详见 https://quant.specul.com/compliance/ ）。第三方数据与商标不适用本站 CC BY 4.0 再许可，主数据采集核验日 2026-12-22；同尺寸补充来源复核 2026-12-26。