/**
 * compute.mjs — 综合分（Composite）与统一对照档（Unified reference tier）统一计算，
 * 供 build_site / gen_overview / build_readme / check 共用。
 *
 * 口径：
 *  1. 每项基准，以全部收录模型中该基准的最高官方分 = 100，做归一化（Elo 项按比例折算，仅方向参考）。
 *  2. 模型综合分 = 其已公布基准项的归一化分等权算术平均；coverage = 已公布项数（0–15）。
 *     - 3 个模型覆盖 15/15（Qwen4 / Flash-Next / 27B，可互比、可横比）。
 *     - Muse 覆盖 8/15（TB / DeepSWE / FrontierCode / AutomationBench / Briefcase / GDP.pdf / TBS 0.1 / HLE-Diamond）。
 *     - Nano 覆盖 6/15（TB / FrontierCode / AutomationBench / GDP.pdf / TBS 0.1 / HLE-Diamond，AA 官方同协议表）。
 *  3. 共同 3 项综合分 comp3 = 仅用 tb / fc / auto 三项的归一化均值 —— 5 个模型全覆盖、同口径可比。
 *  4. 估算综合分 = 综合分 × 保真度 ÷ 100（方向性估算）。
 *  5. 统一对照档：5 个模型唯一共同拥有的同名 Unsloth GGUF 档 UD-Q2_K_XL（见 data.composite.unifiedRef），
 *     综合总览首图、散点图标签与结论表都按这一档的保真度计算估算分。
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
  for (const t of topicDefs) {
    if (!t.key || !t.name || !Array.isArray(t.items) || !t.items.length) throw new Error('bad composite topic definition: ' + (t.key || '?'));
    const seen = new Set();
    for (const k of t.items) {
      if (!(k in max)) throw new Error(`topic ${t.key} references unknown benchmark: ${k}`);
      if (seen.has(k)) throw new Error(`topic ${t.key} repeats benchmark: ${k}`);
      seen.add(k);
    }
    topics[t.key] = { key: t.key, items: t.items, models: {} };
  }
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
    const compRaw = sum / cov;
    const comp3Raw = common.reduce((a, k) => a + norms[k], 0) / common.length;
    models[m.name] = {
      norms, compRaw, comp: +compRaw.toFixed(1), cov,
      comp3Raw, comp3: +comp3Raw.toFixed(1),
      full: cov === data.benchmarks.length,
    };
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
  }
  return { max, common, models, topics };
}

/** 统一对照档：Unsloth UD-Q2_K_XL（5 模型唯一共同同名 Unsloth 档），返回该模型的 tier 对象 */
export function unifiedRefTier(data, modelName) {
  const ref = data.composite && data.composite.unifiedRef;
  if (!ref || !ref.tiers) throw new Error('data.composite.unifiedRef missing');
  const id = ref.tiers[modelName];
  const tier = data.tiers.find((t) => t.id === id);
  if (!tier) throw new Error(`unified reference tier not found for ${modelName}: ${id}`);
  if (tier.model !== modelName) throw new Error(`unified reference tier ${id} belongs to ${tier.model}, not ${modelName}`);
  if (tier.q !== ref.q) throw new Error(`unified reference tier ${id} quant is ${tier.q}, expected ${ref.q}`);
  return tier;
}