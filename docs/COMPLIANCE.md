# quant.specul.com 全站数据来源、授权链与版权合规核查报告

**核验日：2026-12-22** · 仓库：`speai/local-llm-quantization-benchmark` · 站点：<https://quant.specul.com/>  
机器台账：`data/rights-ledger.json` · 页面台账：<https://quant.specul.com/compliance/> · 许可说明：`LICENSE-DATA.md`

> 本报告是对公开来源、许可文本与使用边界的内部核查记录，**不构成律师意见，也不承诺“零法律风险”**；第三方条款可能更新，以原权利方最新文本为准。

## 1. 核查范围与结论摘要

核查对象为 `docs/` 下站点展示的全部内容：24 项基准定义与说明、5 个模型 × 24 项中的全部官方分数值、67 个量化档的保真度数值与体积、模型名称/商标、图表、页面文字、脚本与样式。

| 项目 | 核查后状态 |
|---|---|
| 官方分数值 | **86 个**，全部可逐项追溯到 **3 份官方模型卡**（Qwen / Meta / Mistral），均在开放或公开模型许可下发布 |
| 量化档 | **67 档 / 10 个面板**，其中 23 档来自 Apache-2.0 / Mistral 5 许可的 HF 仓库，44 档为 Unsloth 文档事实数值（无明确内容许可，亦无禁止条款；按事实数据引用处理，非阻塞） |
| 基准名称 | 24 项，仅使用名称与一句事实性说明并链接原发布方，不复制题目/选项/评分脚本 |
| 图像与素材 | 全部为本地生成 SVG/PNG 或自有品牌资产，无外部字体、CDN、外链图片、模型厂商 Logo |
| 已清除受限来源 | Artificial Analysis 评测页 / 镜像（HyperAI、BenchLeader）的 **9 个数值**及全部相关来源链接 |
| 许可文件 | 已拆分原创内容 CC BY 4.0 与第三方内容排除范围，修正 Qwen3.8-Flash-Next / Mistral 5 Nano 许可字段与 CSS 覆盖范围 |
| 剩余风险 | 无待确认阻塞项（Unsloth 文档 44 档按事实数据引用处理，无需单独申请授权；仅明确许可且禁止使用时才移除）；商标均为名义使用；不承诺零风险 |

## 2. 发现的问题与已完成的整改

### 2.1 Artificial Analysis（AA）条款冲突 —— 已解决

- **原问题**：站点 20 个模型-基准对直接引用 `artificialanalysis.ai` 评测页或 FAQ。AA `Terms of Use` §2.1 仅授予个人、非商业使用许可；§2.2(a) 禁止分发与商业利用网站内容；§2.2(c) 禁止访问其网站以构建类似或竞争性服务；§2.2(d) 禁止以任何方式复制、传播、转载或展示任何部分内容；§2.5 明确全部知识产权归 AA 或其供应商且无默示许可。本站是公开的基准对比站，直接触发合同与反不正当竞争风险，仅靠署名无法消除。
- **整改**：不再直接引用 AA 页面或镜像；将官方分全部切换到 Qwen / Meta / Mistral 官方模型卡，并移除 9 个仅见于 AA 页面或镜像的数值（下表）。清洗后全站数据、页面、README 中 `artificialanalysis.ai` 引用为 0。

| 基准 | 被移除的模型-数值 | 仅保留的官方模型卡来源 |
|---|---|---|
| CritPt v2 Hard | Muse 38.5；Qwen3.8-27B 4.0 | Mistral 官方卡：Qwen4 13.5 / Flash-Next 24.5 / Nano 40.0 |
| MMMU-Pro | Flash-Next 78.6；Nano 78.4 | Meta 官方卡：Muse 80 / 27B 76 / Qwen4 76 |
| AA-Omniscience Accuracy | Muse 20.9；27B 17.3 | Mistral 官方卡：Qwen4 18.9 / Flash-Next 23.5 / Nano 19.7 |
| AA-Omniscience Non-Hallucination | Muse 66.1；27B 71.4 | Mistral 官方卡：Qwen4 79.6 / Flash-Next 53.2 / Nano 82.4 |
| MLCR-AA | Flash-Next 20.6 | Meta 官方卡：Muse 23.3 / 27B 22.8 / Qwen4 5.6 |

覆盖变为：Qwen4-35B-A3B 24/24、Qwen3.8-27B 21/24、Qwen3.8-Flash-Next 18/24、Muse Glimmer 1.5-30B 14/24、Mistral 5 Nano 95B 9/24；空白不补零，综合分自动按已公布项重算。

> 说明：Qwen4 / Meta / Mistral 官方模型卡自身列有 AA-* 评测项并公开作为官方对照表；本站引用的是模型卡中已公开的单个事实数值，来源栏明确标注为模型卡，不再抓取或转载 AA 页面，也不再引用 AA 名称作为数据来源链接。部分基准名称本身含 `AA-`（Artificial Analysis 的评测名称），仅作事实性名称指代，不复制其题目或定义文本。

### 2.2 HyperAI / BenchLeader 二次转载 —— 已解决

- HyperAI 条款仅授予个人、不可转让、非商业使用平台服务的许可，并称平台内容（含数据、评估）受版权保护，未经事先授权不得复制、分发、商业利用或复用；BenchLeader 条款亦限制大量转载第三方数字。
- **整改**：删除全部 `hyper.ai`、`benchleader.com` 来源链接及对应二手中转数值（已包含在 2.1 移除的 9 个数值中）。

### 2.3 模型许可标注错误 —— 已修正

- `Qwen3.8-Flash-Next` 原标为 `Apache 2.0`，实际 HF 仓库为 `qwen-community-1.0`（Qwen Community License 1.0）→ 已改为 `Qwen Community License 1.0` 并附原仓库 `LICENSE` 链接。
- `Mistral 5 Nano 95B` 原标为 `Open weights (preview)`，实际为 `Mistral 5 Ecosystem Open-Weight License` → 已改为正式许可名并附 `LICENSE.md` 链接。
- 其余：Qwen4-35B-A3B、Qwen3.8-27B、Muse Glimmer 1.5-30B 确认为 Apache-2.0。
- Mistral 5 Nano 原 `source` 字段指向 `unsloth/Mistral-5-Nano-95B-A7B-Preview-GGUF`（API 返回 401），已删除该无效字段，统一使用 Mistral 官方模型卡。

### 2.4 Unsloth 文档站保真度 —— 按事实数据引用处理（非阻塞）

- 67 个量化档中 **44 档**（Qwen4 21、Muse 13、Nano 6、Flash-Next 4）的保真度百分比取自 `unsloth.ai/docs/models/*`。截至 2026-12-22 未检索到该文档站明确的内容许可或可引用 ToS，亦未检索到明确禁止本站引用的条款；Unsloth 代码包（Apache-2.0 / AGPL-3.0）与 HF GGUF 仓库许可（Apache-2.0 / Qwen Community License 1.0）不自动覆盖文档站文本。
- **处理**：仅提取公开的单个事实数值（非整表版式、非图片、非文案），独立制图与重算，署名并链接原站，在页面、README、`LICENSE-DATA.md`、`rights-ledger.json` 中单列。按《著作权法》第五条，单纯事实数据本身不受著作权保护，且本站未与 Unsloth 建立受其网站条款约束的账户关系，此路径属事实数据引用。
- **口径**：按站长确认口径，无明确许可不视为使用障碍、无需另行申请授权；只有存在明确许可且禁止本站使用的来源才移除。风险登记 R2 状态改为 `accepted-factual-citation`（非阻塞）；如出现明确禁止条款或权利方提出异议，核实后删除 / 替换对应档位并同步重算综合分与统一对照档。

### 2.5 许可范围表述 —— 已修正

- 原 `LICENSE-DATA.md` 将 `data/matrix4d.json` 及页面内嵌数据整体声明为 CC BY 4.0，会把第三方官方分与保真度数值一并“再许可”，属于越权许可与错误归属。
- 现已分层：本站原创的基准选择/分组、归一化与综合分算法、原创中英文文字、图表视觉设计及生成的图表为 CC BY 4.0；build 脚本、模板、JS 与**全部样式表**（补上此前遗漏的 CSS）为 MIT；第三方原始数值、模型名称/商标、基准名称明确排除在 CC BY 4.0 之外。
- 新增 `/compliance/` 与 `/en/compliance/` 中英文台账页、`data/rights-ledger.json` 机器台账，并更新 `/benchmark/#ledger`、首页方法说明、README 与页脚链接。

### 2.6 数据源笔误与许可不可核验项 —— 已修正

- 上轮曾把 MMMU-Pro 的 Nano 78.4 标注为来自 Mistral 官方模型卡；复查官方卡并无 MMMU-Pro 行。该数值仅来自二手中转，已随 2.1 移除。
- `Mistral 5 Nano` 官方卡中的 AA-Briefcase 54.6 为 0–100 指数而非 Elo，继续留空不混用。
- `Qwen3.8-27B` 的 3 个 Unsloth UD 档沿用 ISTA-DASLab 同协议复测值，已改为按 3 项任务均分相对 BF16 91.87 的保持率计算，并在差异记录中说明。

### 2.7 数据准确性复核与修正（2026-12-22）

- **86 个官方分数值**逐项复对三份官方模型卡，数值与覆盖（24/24、21/24、18/24、14/24、9/24）无变化；Qwen4 UD（21 档）、Muse（13 档）、Nano（6 档）、Magnitude（3 档）逐项核对源表一致，无需改动。
- **Qwen4 GSQ（T22–T25）**：改用 ISTA README 官方 Recovery 列 95.3 / 96.0 / 100.2 / 98.4（原为自算 3 项均值 96.78 / 97.73 / 99.6 / 99.27）。
- **27B GSQ（T26–T29）与 UD 复测（T30–T32）**：改用 3 项任务（AIME25 / GPQA-D / LCB v6）均分相对 BF16 91.87 的保持率：93.64 / 97.47 / 99.22 / 99.81 与 85.24 / 97.66 / 98.17（原为自建 6 项几何平均）。
- **KarLex KLX（T33–T37）**：改用 3 项均分 ÷ BF16 96.2：66.56 / 93.42 / 97.26 / 99.62 / 99.90（原为比值几何平均 64.49 起）。
- **Flash GSQ（T44–T47）**：改用任务均分 ÷ BF16 93.12：95.65 / 95.75 / 99.41 / 100.15；不混入 zero-shot recovery。
- **Flash-Next Unsloth 面板（T88–T91）**：原 T88 `UD-Q2_K_XL` 的 82.72 取自 token 级 Top-1（82.715% vs Q8_0），与同面板 GSQ 4 档的下游保持率（95–100）不同层，造成图上“假断崖”。现改为 Unsloth 官方对比图 Average recovery over 12 benchmarks 的 4 个 UD 档：`UD-IQ1_S` 97.9%（66.38GB）、`UD-IQ1_M` 97.4%（68.01GB）、`UD-IQ2_XS` 99.4%（75.83GB）、`UD-IQ3_XXS` 99.9%（83.63GB）；体积取自 Hugging Face 仓库含 n-gram 分片的完整下载体积。全站档数由 64 改为 **67**（Unsloth 由 41 改为 **44**）。
- **统一对照档**：五个模型统一取 Unsloth 2-bit 动态档；Qwen4 / 27B / Muse / Nano 仍取 `UD-Q2_K_XL`，Flash-Next 改取 `UD-IQ2_XS`（99.4%，因 Unsloth 未公布 `UD-Q2_K_XL` 的 12 项平均恢复率）。
- **来源文案**：总览 SVG 脚注残留的“Artificial Analysis 同协议评测页 / shared-protocol Artificial Analysis evaluations”已删除，改为实际来源（官方模型卡 + ISTA / Unsloth / KarLexAI / Magnitude）。

## 3. 权利状态总表

| 内容类别 | 数量 / 范围 | 权利方 | 许可 / 状态 | 使用依据 |
|---|---|---|---|---|
| Qwen 官方模型卡数值 | 36 个值（Qwen4 / Flash-Next / 27B × 12 项） | Qwen Team / Alibaba Group | Apache-2.0（Flash-Next 自身仓库为 Qwen Community License 1.0） | 开放许可；单个事实数值引用，保留署名 |
| Meta 官方模型卡数值 | 29 个值（Muse 14 + Qwen 对照 15） | Meta Platforms, Inc. | Apache-2.0 | 开放许可；对照表内方向比较 |
| Mistral 官方模型卡数值 | 21 个值（Nano 9 + Qwen 对照 12） | Mistral AI | Mistral 5 Ecosystem Open-Weight License | 修改版 MIT 风格开放权重许可；单个事实数值引用 |
| ISTA-DASLab 保真度 | 15 档 | ISTA-DASLab | Apache-2.0 | 引用官方 Recovery / 任务均分保持率口径 |
| KarLexAI 保真度 | 5 档 | KarLexAI | Apache-2.0 | 引用数值，注明小样本局限 |
| Magnitude 保真度 | 3 档 | Magnitude | Mistral 5 Ecosystem Open-Weight License | 引用 Top-1 数值，注明基线不同 |
| Unsloth 文档保真度 | 44 档 | Unsloth AI | 无明确内容许可（事实引用，非阻塞） | 单个事实数值引用 + 独立制图 + 署名链接；无需单独授权 |
| 本站原创整理/算法/图表/文字 | 全站 | specul.com / speai | CC BY 4.0 | 原创内容 |
| 本站代码/模板/样式 | 全站 | specul.com / speai | MIT | 原创代码 |
| 模型名称、基准名称、商标 | 全站文字 | 各权利人 | 不适用再许可；名义使用 | 事实识别与对比，无 Logo、无背书暗示 |

## 4. 法律依据与风险分析摘要（非律师意见）

- **《著作权法》（2020 修正）第五条**：不适用于单纯事实消息、通用数表等；单个 benchmark 分数与测量值本身更接近事实数据，著作权保护弱。但**第十五条**：汇编不构成作品的数据/材料，其选择或编排具有独创性的可作为汇编作品保护，行使不得侵犯原作品权利——因此本站不复制第三方表格版式与完整汇编，只做独立选择、归一化与重绘。
- **《著作权法》第二十四条**：为介绍、评论、说明适当引用须指明作者与作品名称，且不得影响作品正常使用或不合理损害权利人合法权益。本站所有来源均署名并链接；对 AA 页面不再直接转载，避免实质性替代。
- **合同 / 网站条款**：AA、HyperAI、BenchLeader 的条款对访问其网站的用户形成合同约束；本站已停止直接访问/引用其受限页面内容并删除相关数据，消除合同与“类似/竞争性服务”条款风险。
- **《反不正当竞争法》（2025 修订）第十三条、第二十九条**与最高法第 47 批指导性案例：未经许可获取并向公众提供实质性替代他人服务的数据集合可能构成不正当竞争；删除 AA 直接数据并改用官方模型卡公开事实后，该风险显著降低。
- **《民法典》合同编与《数据安全法》第五十一条**：提示应遵守合法数据来源与合同约定；本站不绕过技术措施、不抓取登录后数据。

## 5. 复核与更正渠道

- 逐项页面台账：<https://quant.specul.com/compliance/>（中文）/ <https://quant.specul.com/en/compliance/>（英文）
- 机器台账：`docs/data/rights-ledger.json`
- 差异与核验记录：<https://quant.specul.com/benchmark/#ledger>
- 更正、署名或删除请求：<https://github.com/speai/local-llm-quantization-benchmark/issues>

**核验日：2026-12-22。**

## 8. 2026-12-26 同尺寸补充来源复核

- 为落实“在每个主打模型的相同体积下找最高质量量化”，首轮复核并新增 4 个补充来源：QUASAR-QAT Qwen4-35B-A3B GGUF（13 档，Apache-2.0）、Ora Qwen4-35B-A3B GGUF（2 档，Apache-2.0）、ISTA-DASLab Muse Glimmer 1.5-30B GSQ-RCO GGUF（4 档，Apache-2.0）、ISTA-DASLab NemoChonk Nano 95B GSQ-RCO GGUF（5 档，Mistral 5 Ecosystem Open-Weight License）。
- 首轮新增数据仅用于首页/README 的“同尺寸最高质量量化”对照区，共覆盖 5 个模型 22 个尺寸带（随后追加 STQ，见第 9 节，合计 5 个补充来源 / 24 个尺寸带）；未并入 67 档综合散点主数据，不改变原 67 档计数、保真度面板与风险登记。
- 逐项来源、版权声明、许可链接、使用依据与边界已写入 `data/rights-ledger.json` 的 `sameSizeSources`，并在 `/compliance/` 与 `/en/compliance/` 第 ③ 节展示；`check.mjs` 新增数据完整性、许可状态、页面/README/图片一致性的断言。
- 原 Unsloth 文档站 44 档事实引用口径不变；同尺寸区引用其数据时沿用原有署名与边界说明。

## 9. 2026-12-26 追加：STQ-Trellis Muse Basalt Packs 复核

- 追加来源：`florian862-art/Muse-Glimmer-1.5-30B-STQ-Basalt`（STQ-Trellis Muse Glimmer 1.5-30B Basalt Packs，4 档：2.00 / 2.50 / 3.00 / 3.50bpw，Apache-2.0，随附 Meta Muse Glimmer Usage Policy）。
- 使用数据：4 档文本主权重 / 整包大小、417 段对话 BF16 对照的 KLD / Top-1 / PPL 比，以及同面板官方 NVFP4 参考数值；仅用于首页/README 的 Muse 同尺寸卡片与静态图，不并入 67 档综合散点主数据。
- 口径边界：STQ 为 BF16 token 级口径（417 段对话），GSQ-RCO 为 3 项下游任务保持率，Unsloth 为 10 域 token Top-1；三者不可直接相减，Muse 的 10.5–13.5GB 两档只标“并列候选（口径不同）”。STQ 的 `.basalt` 需要 Basalt 引擎（非 GGUF/llama.cpp）。
- 台账更新：`data/rights-ledger.json` 新增 `stq-basalt-muse-samesize`，`sameSizeSources` 由 4 增至 5，`sameSizeBands` 由 22 增至 24（Muse 5→7 档）；原 67 档保真度与账本计数保持不变。
