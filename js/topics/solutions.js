/* Dilutions, solutions & concentrations — percent/ratio strength, dilutions, alligation, compounding, mEq */
(function (MM) {
  'use strict';
  const { int, pick, chance, fmt, fmtR, numQ, textQ, explain } = MM;

  /* ================= Percent & ratio strength, dilutions, alligation ================= */
  const SRC_P = 'Rewald Ch 11 · Simmers 13:1';
  function gramsInSolution() {
    const [name, p] = pick([['sodium chloride', 0.9], ['sodium chloride', 5], ['dextrose', 5], ['dextrose', 10], ['dextrose', 50], ['potassium chloride', 10], ['lidocaine', 2], ['sodium chloride', 0.45], ['magnesium sulfate', 50], ['boric acid', 3], ['hydrocortisone', 1]]);
    const V = pick([50, 100, 250, 480, 500, 1000, 30, 240]);
    const v = (p / 100) * V;
    const places = v < 10 ? 2 : 1;
    return numQ({ stem: `How many grams of ${name} are needed to prepare ${V} mL of a ${fmt(p)}% (w/v) solution?`, correct: v, places, unit: 'g', wrongs: [p * V, V / p, (p * V) / 10, (p / 1000) * V], source: 'Rewald Ch 11 · HOSA sample question',
      explain: explain({ da: { factors: [`${V} mL`, [`${fmt(p)} g`, '100 mL']], result: `${fmtR(v, places)} g` }, rp: [`${fmt(p)}% w/v = ${fmt(p)} g in 100 mL`, `${fmt(p)} g : 100 mL = x g : ${V} mL → x = <b>${fmtR(v, places)} g</b>`] }) });
  }
  function percentFromAmount() {
    const g = pick([2.25, 4.5, 10, 25, 50, 0.5, 1.5, 12, 3]); const V = pick([250, 500, 100, 150, 1000, 60]);
    const v = (g / V) * 100;
    const places = v < 1 ? 2 : 1;
    return numQ({ stem: `${fmt(g)} g of drug is dissolved to make ${V} mL of solution. What is the percent strength (w/v)?`, correct: v, places, unit: '%', wrongs: [g / V, (V / g), (g / V) * 1000, (g * 100) / (V + g)], source: SRC_P, explain: explain({ rp: [`x g : 100 mL = ${fmt(g)} g : ${V} mL`, `x = ${fmt(g)} × 100 ÷ ${V} = <b>${fmtR(v, places)}%</b>`], steps: ['Percent w/v = grams of drug per 100 mL of solution.'] }) });
  }
  function mgMlPercent() {
    if (chance(0.5)) {
      const mgml = pick([1, 2, 4, 5, 10, 20, 25, 50, 60, 100]);
      const v = mgml / 10;
      return numQ({ stem: `A solution contains ${mgml} mg/mL. What is its percent strength?`, correct: v, places: 1, unit: '%', wrongs: [mgml, mgml / 100, mgml * 10], source: 'Rewald Ch 11', explain: explain({ steps: [`${mgml} mg/mL × 100 mL = ${mgml * 100} mg = ${fmt(mgml / 10)} g per 100 mL.`, `Percent = <b>${fmt(v)}%</b> (shortcut: 1% = 10 mg/mL)`] }) });
    }
    const p = pick([0.1, 0.5, 1, 2, 2.5, 5, 10, 0.25, 0.9]);
    const v = p * 10;
    return numQ({ stem: `How many mg per mL are in a ${fmt(p)}% (w/v) solution?`, correct: v, places: 1, unit: 'mg/mL', wrongs: [p, p * 100, p / 10, p * 1000], source: 'Rewald Ch 11', explain: explain({ da: { factors: [[`${fmt(p)} g`, '100 mL'], ['1000 mg', '1 g']], result: `${fmt(v)} mg/mL` }, rp: [`${fmt(p)} g/100 mL = ${fmt(p * 1000)} mg/100 mL`, `÷ 100 → <b>${fmt(v)} mg/mL</b>`] }) });
  }
  function ratioStrength() {
    const r = pick([1000, 10000, 2000, 5000, 200, 100]);
    const k = pick(['mgml', 'pct', 'mgIn']);
    if (k === 'mgml') { const v = 1000 / r; return numQ({ stem: `Epinephrine is labeled <b>1:${fmt(r)}</b> (w/v). How many mg per mL does it contain?`, correct: v, places: 2, unit: 'mg/mL', wrongs: [r / 1000, 100 / r, 10000 / r], source: 'Rewald Ch 9, 11', explain: explain({ steps: [`1:${fmt(r)} means 1 g in ${fmt(r)} mL.`, `1 g = 1,000 mg → 1,000 mg ÷ ${fmt(r)} mL = <b>${fmt(v)} mg/mL</b>`] }) }); }
    if (k === 'pct') { const v = 100 / r; return numQ({ stem: `Express the ratio strength <b>1:${fmt(r)}</b> as a percent.`, correct: v, places: 3, unit: '%', wrongs: [1000 / r, 1 / r, 10 / r], source: 'Rewald Ch 11', explain: explain({ rp: [`1 : ${fmt(r)} = x : 100`, `x = 100 ÷ ${fmt(r)} = <b>${fmt(v)}%</b>`] }) }); }
    const mL = pick([0.3, 0.5, 1, 2, 5, 10]); const v = (1000 / r) * mL;
    return numQ({ stem: `How many mg of drug are in ${fmt(mL)} mL of a <b>1:${fmt(r)}</b> solution?`, correct: v, places: 2, unit: 'mg', wrongs: [mL / r, (r / 1000) * mL, (100 / r) * mL], source: 'Rewald Ch 9', explain: explain({ rp: [`1 g (1,000 mg) : ${fmt(r)} mL = x mg : ${fmt(mL)} mL`, `x = <b>${fmt(v)} mg</b>`] }) });
  }
  function dilution() {
    const C1 = pick([10, 20, 25, 50, 70, 95, 5, 2]); const factor = pick([2, 4, 5, 10, 20]); const C2 = C1 / factor;
    const V2 = pick([100, 200, 250, 500, 1000, 240, 480]);
    const V1 = (C2 * V2) / C1;
    const k = pick(['V1', 'water', 'C2']);
    if (k === 'C2') {
      const v1 = pick([15, 20, 25, 50, 100]); const v2 = pick([250, 500, 1000]);
      const v = (C1 * v1) / v2;
      return numQ({ stem: `${v1} mL of a ${C1}% solution is diluted with water to a final volume of ${v2} mL. What is the new percent strength?`, correct: v, places: 2, unit: '%', wrongs: [(C1 * v2) / v1, (C1 * v1) / (v2 + v1), C1 / v1, (C1 * v1) / v2 * 10], source: 'Rewald Ch 11', explain: explain({ steps: [`Drug amount stays the same: ${C1}% of ${v1} mL = ${fmt((C1 / 100) * v1, 3)} g.`, `New strength = ${fmt((C1 / 100) * v1, 3)} g ÷ ${v2} mL × 100 = <b>${fmtR(v, 2)}%</b>`, `(Same as C₁V₁ = C₂V₂: ${C1} × ${v1} = C₂ × ${v2}.)`] }) });
    }
    if (k === 'water') {
      const v = V2 - V1;
      return numQ({ stem: `How many mL of water must be added to a ${C1}% stock solution to make ${V2} mL of a ${fmt(C2)}% solution?`, correct: v, places: 1, unit: 'mL of water', wrongs: [V1, V2, (C1 * V2) / C2 - V2, V2 + V1], source: 'Rewald Ch 11', explain: explain({ steps: [`Stock needed: C₁V₁ = C₂V₂ → ${C1} × V₁ = ${fmt(C2)} × ${V2} → V₁ = ${fmt(V1, 3)} mL.`, `Water = final volume − stock = ${V2} − ${fmt(V1, 3)} = <b>${fmtR(v, 1)} mL</b>`] }) });
    }
    return numQ({ stem: `How many mL of a ${C1}% stock solution are needed to prepare ${V2} mL of a ${fmt(C2)}% solution?`, correct: V1, places: 1, unit: 'mL', wrongs: [(C1 * V2) / C2, V2 - V1, (C2 * C1) / V2, V1 * 10], source: 'Rewald Ch 11', explain: explain({ steps: [`Grams needed in the final product: ${fmt(C2)}% × ${V2} mL = ${fmt((C2 / 100) * V2, 3)} g.`, `The stock has ${C1} g per 100 mL → ${fmt((C2 / 100) * V2, 3)} g ÷ ${C1} g × 100 mL = <b>${fmtR(V1, 1)} mL</b>.`], rp: [`C₁V₁ = C₂V₂`, `${C1} × V₁ = ${fmt(C2)} × ${V2}`, `V₁ = <b>${fmtR(V1, 1)} mL</b>`] }) });
  }
  function alligationAlt() {
    const sets = [[20, 5, 10, 500], [50, 20, 35, 500], [70, 5, 10, 1000], [0.1, 0.025, 0.05, 60], [10, 0, 2, 500], [95, 0, 70, 1000], [13, 6.5, 7.5, 100], [50, 5, 20, 450], [70, 10, 25, 600], [2.5, 0.5, 1, 120]];
    const [H, L, D, Q] = pick(sets);
    const pH = D - L, pL = H - D, tot = pH + pL;
    const askHigh = chance(0.5);
    const v = ((askHigh ? pH : pL) / tot) * Q;
    const unit = Q === 60 || Q === 120 ? 'g' : 'mL';
    const lowName = L === 0 ? 'water (0%)' : `${fmt(L)}%`;
    return numQ({ stem: `Using alligation, how many ${unit} of the <b>${askHigh ? fmt(H) + '%' : lowName}</b> product are needed to make ${Q} ${unit} of a ${fmt(D)}% product from ${fmt(H)}% and ${lowName}?`, correct: v, places: 1, unit, wrongs: [((askHigh ? pL : pH) / tot) * Q, Q / 2 === v ? v + Q / 10 : Q / 2, (D / H) * Q === v ? v * 1.5 : (D / H) * Q, Q - v + 10], source: 'Rewald Ch 11',
      explain: explain({ steps: [`Grid: higher ${fmt(H)}% (top left), lower ${fmt(L)}% (bottom left), desired ${fmt(D)}% (center).`, `Parts of ${fmt(H)}% = ${fmt(D)} − ${fmt(L)} = ${fmt(pH)}; parts of ${fmt(L)}% = ${fmt(H)} − ${fmt(D)} = ${fmt(pL)}; total = ${fmt(tot)} parts.`, `${askHigh ? fmt(H) : fmt(L)}%: ${fmt(askHigh ? pH : pL)}/${fmt(tot)} × ${Q} = <b>${fmtR(v, 1)} ${unit}</b>`, `Check: both amounts add up to ${Q} ${unit}.`] }) });
  }
  function alligationMed() {
    const a = pick([[30, 0.1], [50, 1], [100, 10], [200, 2.5], [473, 40]]), b = pick([[30, 0.025], [150, 0.5], [400, 5], [750, 12], [100, 0]]);
    const v = ((a[0] * a[1] + b[0] * b[1]) / (a[0] + b[0]));
    const unit = a[0] < 100 ? 'g' : 'mL';
    return numQ({ stem: `${a[0]} ${unit} of a ${fmt(a[1])}% product is mixed with ${b[0]} ${unit} of a ${fmt(b[1])}% product. What is the percent strength of the mixture?`, correct: v, places: 3, unit: '%', wrongs: [(a[1] + b[1]) / 2, (a[0] * a[1] + b[0] * b[1]) / 100, (a[0] * a[1] + b[0] * b[1]) / Math.max(a[0], b[0])], source: 'Rewald Ch 11', explain: explain({ steps: [`Drug in each: ${a[0]} × ${fmt(a[1])}% = ${fmt((a[0] * a[1]) / 100, 4)}; ${b[0]} × ${fmt(b[1])}% = ${fmt((b[0] * b[1]) / 100, 4)}.`, `Total drug ÷ total amount × 100 = ${fmt((a[0] * a[1] + b[0] * b[1]) / 100, 4)} ÷ ${a[0] + b[0]} × 100 = <b>${fmtR(v, 3)}%</b>`, 'Note: simply averaging the two percents is wrong unless the amounts are equal.'] }) });
  }
  function wwvv() {
    if (chance(0.5)) {
      const p = pick([1, 2, 2.5, 3, 0.5, 10]); const g = pick([15, 30, 45, 60, 454, 120]);
      const v = (p / 100) * g;
      return numQ({ stem: `How many grams of hydrocortisone are in ${g} g of a ${fmt(p)}% (w/w) cream?`, correct: v, places: 2, unit: 'g', wrongs: [p * g, g / p, (p / 10) * g], source: 'Rewald Ch 11', explain: explain({ rp: [`${fmt(p)}% w/w = ${fmt(p)} g per 100 g`, `${fmt(p)} g : 100 g = x : ${g} g → x = <b>${fmtR(v, 2)} g</b>`] }) });
    }
    const p = pick([70, 40, 12, 95, 5]); const mL = pick([500, 250, 100, 750]);
    const v = (p / 100) * mL;
    return numQ({ stem: `How many mL of alcohol are in ${mL} mL of a ${p}% (v/v) solution?`, correct: v, places: 1, unit: 'mL', wrongs: [mL - v, p * mL, mL / p], source: 'Rewald Ch 11', explain: explain({ rp: [`${p}% v/v = ${p} mL in 100 mL`, `${p} mL : 100 mL = x : ${mL} mL → x = <b>${fmt(v)} mL</b>`] }) });
  }
  function dextroseRate() {
    const p = pick([5, 10]); const rate = pick([50, 75, 100, 125, 150]);
    const k = chance(0.5);
    const v = k ? (p / 100) * rate : (p / 100) * rate * 24;
    return numQ({ stem: `D${p}W is infusing at ${rate} mL/hr. How many grams of dextrose does the patient receive ${k ? 'per hour' : 'in 24 hours'}?`, correct: v, places: 1, unit: 'g', wrongs: [p * rate, (p / 100) * rate * (k ? 24 : 1), (p / 1000) * rate * (k ? 1 : 24)], source: 'Rewald Ch 11', explain: explain({ steps: [`D${p}W = ${p}% dextrose = ${p} g per 100 mL.`, k ? `${rate} mL × ${p}/100 = ${fmt(v)} g/hr → <b>${fmtR(v, 1)} g/hr</b>` : `${rate} mL/hr × 24 hr = ${rate * 24} mL → × ${p}/100 = <b>${fmtR(v, 1)} g</b>`] }) });
  }
  MM.registerTopic({ id: 'percent', name: 'Percent & Ratio Strength, Dilutions, Alligation', icon: '🧪', category: 'solutions', sources: SRC_P, gens: [gramsInSolution, gramsInSolution, percentFromAmount, mgMlPercent, ratioStrength, dilution, dilution, alligationAlt, alligationMed, wwvv, dextroseRate] });

  /* ================= Compounding ================= */
  const SRC_C = 'Rewald Ch 12';
  function scaleFormula() {
    const makes = pick([100, 120, 240, 500, 1000]);
    const want = pick([60, 150, 200, 250, 360, 480, 2000].filter((w) => w !== makes));
    const [ing, amt, u] = pick([['menthol', 7.5, 'g'], ['methyl salicylate', 30, 'g'], ['glycerin', 50, 'mL'], ['zinc oxide', 20, 'g'], ['flavoring', 2, 'mL'], ['lidocaine', 4, 'g'], ['simple syrup', 30, 'mL']]);
    const f = want / makes;
    const v = amt * f;
    return numQ({ stem: `A formula makes ${makes} ${u === 'mL' ? 'mL' : 'g'} of product and contains ${fmt(amt)} ${u} of ${ing}. How much ${ing} is needed to make ${want} ${u === 'mL' ? 'mL' : 'g'}?`, correct: v, places: 2, unit: u, wrongs: [amt * (makes / want), amt + (want - makes), amt * want, amt / f / 2], source: SRC_C, explain: explain({ steps: [`Factor = amount wanted ÷ amount the formula makes = ${want} ÷ ${makes} = ${fmt(f, 4)}.`, `Multiply EVERY ingredient by the factor: ${fmt(amt)} × ${fmt(f, 4)} = <b>${fmtR(v, 2)} ${u}</b>`], rp: [`${fmt(amt)} ${u} : ${makes} = x : ${want}`, `x = <b>${fmtR(v, 2)} ${u}</b>`] }) });
  }
  function qsAd() {
    const final = pick([120, 240, 480, 100, 500]);
    const parts = [int(1, 10), int(10, 40), int(5, 60)];
    const sum = parts.reduce((a, b) => a + b, 0);
    if (sum >= final) return null;
    const v = final - sum;
    return numQ({ stem: `Rx: drug A ${parts[0]} mL, glycerin ${parts[1]} mL, cherry syrup ${parts[2]} mL, purified water q.s. ad ${final} mL. How much purified water is added?`, correct: v, places: 0, unit: 'mL', wrongs: [final, sum, final + sum, final - parts[2]], source: SRC_C, explain: explain({ steps: ['“q.s. ad” = a sufficient quantity to make UP TO the final volume.', `${final} − (${parts.join(' + ')}) = ${final} − ${sum} = <b>${v} mL</b>`] }) });
  }
  function mwq() {
    const sr = pick([2, 4, 5, 6, 10]); const err = pick([5, 4, 2.5, 3.5, 2, 1]);
    const v = (sr * 100) / err;
    return numQ({ stem: `A balance has a sensitivity requirement of ${sr} mg. What is the minimum weighable quantity (MWQ) if the acceptable error is ${fmt(err)}%?`, correct: v, places: 0, unit: 'mg', wrongs: [(sr * err) / 100, sr * err, (sr * 100) * err / 100, v / 10], source: SRC_C, explain: explain({ steps: ['MWQ = (sensitivity requirement × 100) ÷ % error', `(${sr} × 100) ÷ ${fmt(err)} = <b>${fmtR(v, 0)} mg</b>`, 'A smaller allowed error means a LARGER minimum weighable quantity.'] }) });
  }
  function pctError() {
    const k = pick([[100, 105], [500, 490], [264, 260], [240, 236], [50, 52], [1000, 1015], [30, 29.4]]);
    const [trueV, meas] = k;
    const v = (Math.abs(meas - trueV) / trueV) * 100;
    return numQ({ stem: `A graduate is used to measure what should be ${trueV} mL, but a more accurate device shows ${meas} mL was actually measured. What is the percent error?`, correct: v, places: 1, unit: '%', wrongs: [Math.abs(meas - trueV), (Math.abs(meas - trueV) / meas) * 100 * 1.3, (Math.abs(meas - trueV) / trueV) * 10], source: SRC_C, explain: explain({ steps: ['% error = |measured − true| ÷ true × 100', `|${meas} − ${trueV}| = ${fmt(Math.abs(meas - trueV))}`, `${fmt(Math.abs(meas - trueV))} ÷ ${trueV} × 100 = <b>${fmtR(v, 1)}%</b>`] }) });
  }
  function batch() {
    if (chance(0.5)) {
      const n = pick([60, 100, 250, 500, 1000]); const mg = pick([5, 10, 25, 200, 250, 325, 650]);
      const v = (n * mg) / 1000;
      return numQ({ stem: `How many grams of active drug are needed to make ${n} capsules containing ${mg} mg each?`, correct: v, places: 2, unit: 'g', wrongs: [n * mg, (n * mg) / 100, (n * mg) / 10000], source: SRC_C, explain: explain({ da: { factors: [`${n} caps`, [`${mg} mg`, '1 cap'], ['1 g', '1000 mg']], result: `${fmt(v)} g` }, rp: [`${n} × ${mg} mg = ${fmt(n * mg)} mg`, `÷ 1,000 = <b>${fmt(v)} g</b>`] }) });
    }
    const total = pick([60, 100, 120, 150]); const conc = pick([[30, 2], [25, 5], [10, 1], [50, 5]]); const cap = pick([75, 100, 150, 250, 50]);
    const drug = (conc[0] / conc[1]) * total;
    const v = drug / cap;
    if (!Number.isInteger(Math.round(v * 100) / 100)) return null;
    return numQ({ stem: `A pharmacy compounds ${total} mL of an oral suspension at ${conc[0]} mg/${conc[1] === 1 ? 'mL' : conc[1] + ' mL'} using ${cap}-mg capsules. How many capsules are needed?`, correct: v, places: 0, unit: 'capsules', wrongs: [(conc[0] * total) / cap, drug / 100, v * 2], source: SRC_C, explain: explain({ steps: [`Total drug = ${conc[0]} mg/${conc[1]} mL × ${total} mL = ${fmt(drug)} mg.`, `${fmt(drug)} mg ÷ ${cap} mg per capsule = <b>${fmt(v)} capsules</b>`] }) });
  }
  MM.registerTopic({ id: 'compound', name: 'Compounding & Formulas', icon: '⚗️', category: 'solutions', sources: SRC_C, gens: [scaleFormula, scaleFormula, qsAd, mwq, pctError, batch] });

  /* ================= Electrolytes (mEq) ================= */
  const SRC_E = 'Rewald Ch 13 · Craig Sec 3';
  const SALTS = [['sodium chloride (NaCl)', 58.5, 1], ['potassium chloride (KCl)', 74.5, 1], ['sodium bicarbonate (NaHCO₃)', 84, 1], ['sodium acetate', 82, 1], ['magnesium sulfate (MgSO₄·7H₂O)', 246, 2], ['calcium chloride (CaCl₂·2H₂O)', 147, 2]];
  function mEqToG() {
    const [n, mw, val] = pick(SALTS); const mEq = pick([10, 20, 30, 40, 50, 4, 8]);
    const per = mw / val; const v = (mEq * per) / 1000;
    return numQ({ stem: `How many grams of ${n} provide ${mEq} mEq? (Molecular weight ${mw}, valence ${val}.)`, correct: v, places: 2, unit: 'g', wrongs: [(mEq * mw) / 1000 === v ? v * 2 : (mEq * mw) / 1000, mEq * per, (mEq * val) / mw, (mEq * per) / 100], source: SRC_E, explain: explain({ steps: [`1 mEq = molecular weight (mg) ÷ valence = ${mw} ÷ ${val} = ${fmt(per)} mg.`, `${mEq} mEq × ${fmt(per)} mg = ${fmt(mEq * per)} mg`, `÷ 1,000 = <b>${fmtR(v, 2)} g</b>`], da: { factors: [`${mEq} mEq`, [`${fmt(per)} mg`, '1 mEq'], ['1 g', '1000 mg']], result: `${fmtR(v, 2)} g` } }) });
  }
  function gToMEq() {
    const [n, mw, val] = pick(SALTS); const g = pick([0.5, 1, 1.5, 2, 2.25, 4.5, 0.9]);
    const per = mw / val; const v = (g * 1000) / per;
    return numQ({ stem: `How many mEq are in ${fmt(g)} g of ${n}? (MW ${mw}, valence ${val}.)`, correct: v, places: 1, unit: 'mEq', wrongs: [(g * 1000) / mw === v ? v / 2 : (g * 1000) / mw, g / per, (g * 1000 * per) / 1000, (g * 100) / per], source: SRC_E, explain: explain({ steps: [`1 mEq = ${mw} ÷ ${val} = ${fmt(per)} mg.`, `${fmt(g)} g = ${fmt(g * 1000)} mg → ${fmt(g * 1000)} ÷ ${fmt(per)} = <b>${fmtR(v, 1)} mEq</b>`] }) });
  }
  function kclVial() {
    const c = pick([2, 2, 3]); const mEq = pick([10, 20, 30, 40, 60]);
    if (chance(0.5)) {
      const v = mEq / c;
      return numQ({ stem: `Add ${mEq} mEq of KCl to 1,000 mL D5W. The KCl vial is labeled ${c} mEq/mL. How many mL of KCl are added?`, correct: v, places: 1, unit: 'mL', wrongs: [mEq * c, c / mEq * 10, 1000 / mEq], source: 'Rewald Ch 13 · Craig Sec 2', explain: explain({ da: { factors: [`${mEq} mEq`, ['1 mL', `${c} mEq`]], result: `${fmtR(v, 1)} mL` }, rp: [`${c} mEq : 1 mL = ${mEq} mEq : x → x = <b>${fmtR(v, 1)} mL</b>`] }) });
    }
    const pct = pick([10, 20]); const want = pick([8, 10, 20, 30, 40]);
    const g = (want * 74.5) / 1000; const v = g / (pct / 100);
    return numQ({ stem: `How many mL of ${pct}% KCl oral solution provide ${want} mEq of potassium? (KCl: 1 mEq = 74.5 mg.)`, correct: v, places: 1, unit: 'mL', wrongs: [(want * 74.5) / pct, g, v * 10, want / pct * 10], source: 'Rewald Ch 13', explain: explain({ steps: [`${want} mEq × 74.5 mg = ${fmt(want * 74.5)} mg = ${fmt(g, 4)} g.`, `${pct}% = ${pct} g per 100 mL → ${fmt(g, 4)} g ÷ ${pct} g × 100 mL = <b>${fmtR(v, 1)} mL</b>`] }) });
  }
  function mEqHr() {
    const mEq = pick([20, 30, 40]); const V = pick([1000, 500, 250, 100]); const rate = pick([50, 75, 100, 125, 150]);
    const v = (mEq / V) * rate;
    return numQ({ stem: `An IV of ${V} mL contains ${mEq} mEq KCl and runs at ${rate} mL/hr. How many mEq of KCl does the patient receive per hour?`, correct: v, places: 1, unit: 'mEq/hr', wrongs: [(V / mEq) / rate, mEq * rate / 100, (mEq / V) * rate * 24, mEq / rate], source: 'Craig Sec 2–3 · Rewald Ch 13', explain: explain({ da: { factors: [[`${rate} mL`, 'hr'], [`${mEq} mEq`, `${V} mL`]], result: `${fmtR(v, 1)} mEq/hr` }, rp: [`${V} mL : ${mEq} mEq = ${rate} mL : x → x = <b>${fmtR(v, 1)} mEq/hr</b>`] }) });
  }
  function nsSodium() {
    const V = pick([100, 250, 500, 1000]);
    const g = 0.009 * V; const v = (g * 1000) / 58.5;
    return numQ({ stem: `How many mEq of sodium are in ${V} mL of 0.9% sodium chloride (normal saline)? (NaCl: 1 mEq = 58.5 mg.)`, correct: v, places: 1, unit: 'mEq', wrongs: [g, (g * 1000) / 23, (0.9 * V * 1000) / 58.5 / 10, v * 2], source: 'Rewald Ch 11, 13', explain: explain({ steps: [`0.9% = 0.9 g per 100 mL → ${V} mL contains ${fmt(g)} g = ${fmt(g * 1000)} mg NaCl.`, `${fmt(g * 1000)} ÷ 58.5 = <b>${fmtR(v, 1)} mEq</b>`] }) });
  }
  MM.registerTopic({ id: 'meq', name: 'Electrolytes (mEq)', icon: '⚡', category: 'solutions', sources: SRC_E, gens: [mEqToG, gToMEq, kclVial, kclVial, mEqHr, nsSodium] });
})(window.MM);
