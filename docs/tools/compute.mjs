/**
 * compute.mjs — 场景综合分（Composite）与统一对照档（Unified reference tier）统一计算，
 * 供 build_site / gen_overview / gen_bench_thumbs / build_readme / check 共用。
 *
 * 口径（2026-12-22 起，24 项 / 4 类使用场景）：
 *  1. 每项基准以全部收录模型中该基准的最高官方分 = 100 做归一化（Elo 项按比例折算，仅方向参考）。
 *  2. 24 项基准按使用目的划分为 4 个互不重叠、覆盖全部基准的场景：
 *       code      长程代码开发            5 项
 *       agent     Agent 与流程自动化       8 项
 *       knowledge 专业知识与多模态         6 项
 *       science   科研推理与事实校准       5 项
 *     场景分 = 该场景内模型已公布基准的归一化分等权平均（空白不补零，记录 cov/itemCount）。
 *  3. 综合分 compRaw = 4 个场景分的等权平均（有场景缺失时仅对可用场景平均，本站 5 模型 4 个场景均有分）。
 *     覆盖（2026-12-22 清理后）：Qwen4 24/24、Qwen3.8-27B 21/24、Qwen3.8-Flash-Next 18/24、Muse 14/24、Nano 9/24（共 86 个官方分数值）。
 *  4. 共同 3 项综合分 comp3 = 仅用 tb / fc / auto 三项的归一化均值 —— 5 个模型全覆盖、同口径可比。
 *  5. 估算综合分 = 综合分 × 保真度 ÷ 100（方向性估算）。
 *  6. 统一对照档：5 个模型统一取 Unsloth 2-bit 动态档（见 data.composite.unifiedRef）：
 *     Qwen4 / 27B / Muse / Nano 为 UD-Q2_K_XL；Flash-Next 因 Unsloth 仅对 UD-IQ2_XS 公布下游 12 项平均恢复率，
 *     改取同为 2-bit 的 UD-IQ2_XS（99.4%）。综合总览首图、散点图标签与结论表都按对应档位保真度计算估算分。
 */
export function officialOf(model, bench) {
  if (bench.elo) return model.elo && typeof model.elo[bench.key] === 'number' ? model.elo[bench.key] : null;
  return model.scores && typeof model.scores[bench.key] === 'number' ? model.scores[bench.key] : null;
}

export function computeComposites(data) {
  const max = {};
  for (const b of data.benchmarks) {
    const vals = data.models.map((m) => officialOf(m, b)).filter((v) => v != null);
    if (!vals.length) throw new Error('benchmark with no official scores: ' + b.key);
    max[b.key] = Math.max(...vals);
  }
  const common = (data.composite && data.composite.common) || ['tb', 'fc', 'auto'];
  const topicDefs = (data.composite && data.composite.topics) || [];
  const topics = {};
  const covered = new Set();
  for (const t of topicDefs) {
    if (!t.key || !t.name || !Array.isArray(t.items) || !t.items.length) throw new Error('bad composite topic definition: ' + (t.key || '?'));
    for (const k of t.items) {
      if (!(k in max)) throw new Error(`topic ${t.key} references unknown benchmark: ${k}`);
      if (covered.has(k)) throw new Error(`benchmark ${k} is assigned to more than one topic`);
      covered.add(k);
    }
    topics[t.key] = { key: t.key, items: t.items, models: {} };
  }
  const unassigned = data.benchmarks.map((b) => b.key).filter((k) => !covered.has(k));
  if (unassigned.length) throw new Error('benchmarks not assigned to any topic: ' + unassigned.join(','));

  const models = {};
  for (const m of data.models) {
    const norms = {};
    let sum = 0, cov = 0;
    for (const b of data.benchmarks) {
      const v = officialOf(m, b);
      if (v == null) { norms[b.key] = null; continue; }
      const n = 100 * v / max[b.key];
      norms[b.key] = n; sum += n; cov++;
    }
    const missingCommon = common.filter((k) => norms[k] == null);
    if (missingCommon.length) throw new Error(`model ${m.name} missing common benchmark(s): ${missingCommon.join(',')}`);

    for (const t of topicDefs) {
      let ts = 0, tc = 0;
      for (const k of t.items) {
        if (norms[k] != null) { ts += norms[k]; tc++; }
      }
      const raw = tc ? ts / tc : null;
      topics[t.key].models[m.name] = {
        raw,
        score: raw == null ? null : +raw.toFixed(1),
        cov: tc,
        itemCount: t.items.length,
        full: tc === t.items.length,
        missing: t.items.filter((k) => norms[k] == null),
      };
    }

    // 综合分 = 4 类使用场景等权（场景内已公布基准等权，空白不补零）
    const topicRaw = topicDefs.map((t) => topics[t.key].models[m.name].raw).filter((v) => v != null);
    if (!topicRaw.length) throw new Error(`model ${m.name} has no topic scores at all`);
    const compRaw = topicRaw.reduce((a, b) => a + b, 0) / topicRaw.length;
    const flatRaw = cov ? sum / cov : 0; // 参考值：全部已公布项直接等权（不用于展示口径）
    const comp3Raw = common.reduce((a, k) => a + norms[k], 0) / common.length;
    models[m.name] = {
      norms,
      compRaw, comp: +compRaw.toFixed(1),
      cov, topicsCovered: topicRaw.length, topicCount: topicDefs.length,
      flatRaw, flat: +flatRaw.toFixed(1),
      comp3Raw, comp3: +comp3Raw.toFixed(1),
      full: cov === data.benchmarks.length,
    };
  }
  return { max, common, models, topics };
}

/** 统一对照档：Unsloth 2-bit 动态档（默认 UD-Q2_K_XL；qByModel 可指定同名 2-bit 档，如 Flash-Next 的 UD-IQ2_XS） */
export function unifiedRefTier(data, modelName) {
  const ref = data.composite && data.composite.unifiedRef;
  if (!ref || !ref.tiers) throw new Error('data.composite.unifiedRef missing');
  const id = ref.tiers[modelName];
  const tier = data.tiers.find((t) => t.id === id);
  if (!tier) throw new Error(`unified reference tier not found for ${modelName}: ${id}`);
  if (tier.model !== modelName) throw new Error(`unified reference tier ${id} belongs to ${tier.model}, not ${modelName}`);
  const expectedQ = (ref.qByModel && ref.qByModel[modelName]) || ref.q;
  if (tier.q !== expectedQ) throw new Error(`unified reference tier ${id} quant is ${tier.q}, expected ${expectedQ}`);
  return tier;
}