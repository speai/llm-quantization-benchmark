/**
 * compute.mjs — 综合分（Composite）统一计算，供 build_site / gen_overview / build_readme / check 共用。
 *
 * 口径：
 *  1. 每项基准，以全部收录模型中该基准的最高官方分 = 100，做归一化（Elo 项按比例折算，仅方向参考）。
 *  2. 模型综合分 = 其已公布基准项的归一化分等权算术平均；coverage = 已公布项数（0–12）。
 *     - 旧 4 模型覆盖 12/12（全量综合，可互比、可横比）。
 *     - Muse 覆盖 5/12（TB / DeepSWE / FrontierCode / AutomationBench / Briefcase）。
 *     - Nano、M5-Flash 覆盖 3/12（TB / FrontierCode / AutomationBench，AA 官方同协议表）。
 *  3. 共同 3 项综合分 comp3 = 仅用 tb / fc / auto 三项的归一化均值 —— 7 个模型全覆盖、同口径可比。
 *  4. 估算综合分 = 综合分 × 保真度 ÷ 100（方向性估算）。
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
  }
  return { max, common, models };
}

/** 24GB 内最高保真度档（同分取更小体积）；无 24GB 内档位时取最小体积的入门档（与总览图「最小档标杆」一致） */
export function pickTier24(data, modelName) {
  const all = data.tiers.filter((t) => t.model === modelName);
  const fit = all.filter((t) => t.fits24);
  let tier;
  if (fit.length) tier = fit.slice().sort((a, b) => b.fidelity - a.fidelity || a.gb - b.gb)[0];
  else tier = all.slice().sort((a, b) => a.gb - b.gb || b.fidelity - a.fidelity)[0];
  return { tier, fits: fit.length > 0, fitCount: fit.length, total: all.length, minGb: Math.min(...all.map((t) => t.gb)), maxGb: Math.max(...all.map((t) => t.gb)) };
}