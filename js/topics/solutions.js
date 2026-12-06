/* Dilutions, solutions & concentrations; percent/ratio strength, dilutions, alligation, compounding, mEq */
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
    return numQ({ stem: `How many grams of ${name} are needed to prepare ${V} mL of a ${fmt(p)}% (w/v) solution?`, correct: v, places, unit: 'g', wrongs: [[p * V, `You skipped dividing by 100: ${fmt(p)}% means ${fmt(p)} g per 100 mL.`, 'conversion'], [V / p, 'You divided the volume by the percent instead of multiplying.', 'setup'], [(p * V) / 10, 'You divided by 10 instead of 100: percent means grams per 100 mL.', 'conversion'], [(p / 1000) * V, 'You divided by 1,000 instead of 100: percent means grams per 100 mL.', 'conversion']], source: 'Rewald Ch 11 · HOSA sample question',
      explain: explain({ da: { factors: [`${V} mL`, [`${fmt(p)} g`, '100 mL']], result: `${fmtR(v, places)} g` }, rp: [`${fmt(p)}% w/v = ${fmt(p)} g in 100 mL`, `${fmt(p)} g : 100 mL = x g : ${V} mL → x = <b>${fmtR(v, places)} g</b>`] }) });
  }
  function percentFromAmount() {
    const g = pick([2.25, 4.5, 10, 25, 50, 0.5, 1.5, 12, 3]); const V = pick([250, 500, 100, 150, 1000, 60]);
    const v = (g / V) * 100;
    const places = v < 1 ? 2 : 1;
    return numQ({ stem: `${fmt(g)} g of drug is dissolved to make ${V} mL of solution. What is the percent strength (w/v)?`, correct: v, places, unit: '%', wrongs: [[g / V, 'You found grams per mL but did not multiply by 100 to get percent.', 'conversion'], [(V / g), 'You divided the volume by the grams: the ratio is upside down.', 'setup'], [(g / V) * 1000, 'You multiplied by 1,000 instead of 100: percent is grams per 100 mL.', 'conversion'], [(g * 100) / (V + g), `You added the drug to the volume, but ${V} mL is already the final volume.`, 'setup']], calc: `${fmt(g)} ÷ ${V} × 100`, source: SRC_P, explain: explain({ rp: [`x g : 100 mL = ${fmt(g)} g : ${V} mL`, `x = ${fmt(g)} × 100 ÷ ${V} = <b>${fmtR(v, places)}%</b>`], steps: ['Percent w/v = grams of drug per 100 mL of solution.'] }) });
  }
  function mgMlPercent() {
    if (chance(0.5)) {
      const mgml = pick([1, 2, 4, 5, 10, 20, 25, 50, 60, 100]);
      const v = mgml / 10;
      return numQ({ stem: `A solution contains ${mgml} mg/mL. What is its percent strength?`, correct: v, places: 1, unit: '%', wrongs: [[mgml, 'You treated mg/mL as percent: 1% is 10 mg/mL, so divide by 10.', 'conversion'], [mgml / 100, 'You divided by 100 instead of 10: 1% is 10 mg/mL.', 'conversion'], [mgml * 10, 'You multiplied by 10 instead of dividing: 1% is 10 mg/mL.', 'conversion']], calc: `${mgml} ÷ 10`, source: 'Rewald Ch 11', explain: explain({ steps: [`${mgml} mg/mL × 100 mL = ${mgml * 100} mg = ${fmt(mgml / 10)} g per 100 mL.`, `Percent = <b>${fmt(v)}%</b> (shortcut: 1% = 10 mg/mL)`] }) });
    }
    const p = pick([0.1, 0.5, 1, 2, 2.5, 5, 10, 0.25, 0.9]);
    const v = p * 10;
    return numQ({ stem: `How many mg per mL are in a ${fmt(p)}% (w/v) solution?`, correct: v, places: 1, unit: 'mg/mL', wrongs: [[p, 'You left the percent as is: 1% is 10 mg/mL, so multiply by 10.', 'conversion'], [p * 100, 'You multiplied by 100 instead of 10: 1% is 10 mg/mL.', 'conversion'], [p / 10, 'You divided by 10 instead of multiplying: 1% is 10 mg/mL.', 'conversion'], [p * 1000, 'You found mg per 100 mL and did not divide by 100 mL.', 'misread']], source: 'Rewald Ch 11', explain: explain({ da: { factors: [[`${fmt(p)} g`, '100 mL'], ['1000 mg', '1 g']], result: `${fmt(v)} mg/mL` }, rp: [`${fmt(p)} g/100 mL = ${fmt(p * 1000)} mg/100 mL`, `÷ 100 → <b>${fmt(v)} mg/mL</b>`] }) });
  }
  function ratioStrength() {
    const r = pick([1000, 10000, 2000, 5000, 200, 100]);
    const k = pick(['mgml', 'pct', 'mgIn']);
    if (k === 'mgml') { const v = 1000 / r; return numQ({ stem: `Epinephrine is labeled <b>1:${fmt(r)}</b> (w/v). How many mg per mL does it contain?`, correct: v, places: 2, unit: 'mg/mL', wrongs: [[r / 1000, `You flipped the ratio: divide 1,000 mg by ${fmt(r)} mL.`, 'setup'], [100 / r, 'You found the percent strength, not mg/mL: 1 g is 1,000 mg.', 'misread'], [10000 / r, 'You used 10,000 mg per gram: 1 g is 1,000 mg.', 'conversion']], calc: `1000 ÷ ${fmt(r)}`, source: 'Rewald Ch 9, 11', explain: explain({ steps: [`1:${fmt(r)} means 1 g in ${fmt(r)} mL.`, `1 g = 1,000 mg → 1,000 mg ÷ ${fmt(r)} mL = <b>${fmt(v)} mg/mL</b>`] }) }); }
    if (k === 'pct') { const v = 100 / r; return numQ({ stem: `Express the ratio strength <b>1:${fmt(r)}</b> as a percent.`, correct: v, places: 3, unit: '%', wrongs: [[1000 / r, 'You found mg/mL, not percent: percent is parts per 100.', 'misread'], [1 / r, 'You left the ratio as a fraction: multiply by 100 to get percent.', 'conversion'], [10 / r, 'You multiplied by 10 instead of 100 to get percent.', 'conversion']], calc: `100 ÷ ${fmt(r)}`, source: 'Rewald Ch 11', explain: explain({ rp: [`1 : ${fmt(r)} = x : 100`, `x = 100 ÷ ${fmt(r)} = <b>${fmt(v)}%</b>`] }) }); }
    const mL = pick([0.3, 0.5, 1, 2, 5, 10]); const v = (1000 / r) * mL;
    return numQ({ stem: `How many mg of drug are in ${fmt(mL)} mL of a <b>1:${fmt(r)}</b> solution?`, correct: v, places: 2, unit: 'mg', wrongs: [[mL / r, `You got grams, not mg: 1:${fmt(r)} is 1,000 mg in ${fmt(r)} mL.`, 'conversion'], [(r / 1000) * mL, `You flipped the ratio: use 1,000 mg ÷ ${fmt(r)} mL.`, 'setup'], [(100 / r) * mL, 'You used 100 mg per gram: 1 g is 1,000 mg.', 'conversion']], calc: `1000 ÷ ${fmt(r)} × ${fmt(mL)}`, source: 'Rewald Ch 9', explain: explain({ rp: [`1 g (1,000 mg) : ${fmt(r)} mL = x mg : ${fmt(mL)} mL`, `x = <b>${fmt(v)} mg</b>`] }) });
  }
  function dilution() {
    const C1 = pick([10, 20, 25, 50, 70, 95, 5, 2]); const factor = pick([2, 4, 5, 10, 20]); const C2 = C1 / factor;
    const V2 = pick([100, 200, 250, 500, 1000, 240, 480]);
    const V1 = (C2 * V2) / C1;
    const k = pick(['V1', 'water', 'C2']);
    if (k === 'C2') {
      const v1 = pick([15, 20, 25, 50, 100]); const v2 = pick([250, 500, 1000]);
      const v = (C1 * v1) / v2;
      return numQ({ stem: `${v1} mL of a ${C1}% solution is diluted with water to a final volume of ${v2} mL. What is the new percent strength?`, correct: v, places: 2, unit: '%', wrongs: [[(C1 * v2) / v1, 'You flipped the volumes in C1V1 = C2V2.', 'setup'], [(C1 * v1) / (v2 + v1), `You added ${v1} mL to ${v2} mL, but ${v2} mL is already the final volume.`, 'setup'], [C1 / v1, 'You divided the percent by the starting volume and skipped the final volume.', 'setup'], [(C1 * v1) / v2 * 10, 'You slipped a decimal: your answer is 10 times too big.', 'calc']], calc: `${C1} × ${v1} ÷ ${v2}`, source: 'Rewald Ch 11', explain: explain({ steps: [`Drug amount stays the same: ${C1}% of ${v1} mL = ${fmt((C1 / 100) * v1, 3)} g.`, `New strength = ${fmt((C1 / 100) * v1, 3)} g ÷ ${v2} mL × 100 = <b>${fmtR(v, 2)}%</b>`, `(Same as C₁V₁ = C₂V₂: ${C1} × ${v1} = C₂ × ${v2}.)`] }) });
    }
    if (k === 'water') {
      const v = V2 - V1;
      return numQ({ stem: `How many mL of water must be added to a ${C1}% stock solution to make ${V2} mL of a ${fmt(C2)}% solution?`, correct: v, places: 1, unit: 'mL of water', wrongs: [[V1, 'You found the amount of stock, not the water to add.', 'misread'], [V2, 'You gave the final volume, not the water: subtract the stock volume.', 'misread'], [(C1 * V2) / C2 - V2, 'You flipped C1V1 = C2V2 before subtracting.', 'setup'], [V2 + V1, 'You added the stock to the final volume instead of subtracting it.', 'setup']], calc: `${C1} − ${fmt(C2)} = × ${V2} ÷ ${C1} =`, source: 'Rewald Ch 11', explain: explain({ steps: [`Stock needed: C₁V₁ = C₂V₂ → ${C1} × V₁ = ${fmt(C2)} × ${V2} → V₁ = ${fmt(V1, 3)} mL.`, `Water = final volume − stock = ${V2} − ${fmt(V1, 3)} = <b>${fmtR(v, 1)} mL</b>`] }) });
    }
    return numQ({ stem: `How many mL of a ${C1}% stock solution are needed to prepare ${V2} mL of a ${fmt(C2)}% solution?`, correct: V1, places: 1, unit: 'mL', wrongs: [[(C1 * V2) / C2, 'You flipped C1V1 = C2V2 and put the strengths upside down.', 'setup'], [V2 - V1, 'You found the water to add, not the amount of stock.', 'misread'], [(C2 * C1) / V2, `You multiplied the two strengths: set up ${C1} × V1 = ${fmt(C2)} × ${V2}.`, 'setup'], [V1 * 10, 'You slipped a decimal: your answer is 10 times too big.', 'calc']], calc: `${fmt(C2)} × ${V2} ÷ ${C1}`, source: 'Rewald Ch 11', explain: explain({ steps: [`Grams needed in the final product: ${fmt(C2)}% × ${V2} mL = ${fmt((C2 / 100) * V2, 3)} g.`, `The stock has ${C1} g per 100 mL → ${fmt((C2 / 100) * V2, 3)} g ÷ ${C1} g × 100 mL = <b>${fmtR(V1, 1)} mL</b>.`], rp: [`C₁V₁ = C₂V₂`, `${C1} × V₁ = ${fmt(C2)} × ${V2}`, `V₁ = <b>${fmtR(V1, 1)} mL</b>`] }) });
  }
  function alligationAlt() {
    const sets = [[20, 5, 10, 500], [50, 20, 35, 500], [70, 5, 10, 1000], [0.1, 0.025, 0.05, 60], [10, 0, 2, 500], [95, 0, 70, 1000], [13, 6.5, 7.5, 100], [50, 5, 20, 450], [70, 10, 25, 600], [2.5, 0.5, 1, 120]];
    const [H, L, D, Q] = pick(sets);
    const pH = D - L, pL = H - D, tot = pH + pL;
    const askHigh = chance(0.5);
    const v = ((askHigh ? pH : pL) / tot) * Q;
    const unit = Q === 60 || Q === 120 ? 'g' : 'mL';
    const lowName = L === 0 ? 'water (0%)' : `${fmt(L)}%`;
    return numQ({ stem: `Using alligation, how many ${unit} of the <b>${askHigh ? fmt(H) + '%' : lowName}</b> product are needed to make ${Q} ${unit} of a ${fmt(D)}% product from ${fmt(H)}% and ${lowName}?`, correct: v, places: 1, unit, wrongs: [[((askHigh ? pL : pH) / tot) * Q, `You swapped the parts: that is the amount of the ${askHigh ? lowName : fmt(H) + '%'} product.`, 'misread'], Q / 2 === v ? v + Q / 10 : [Q / 2, 'You split the total in half, but the parts are not equal.', 'setup'], (D / H) * Q === v ? v * 1.5 : [(D / H) * Q, L === 0 && !askHigh ? `You found the amount of the ${fmt(H)}% product, not the water.` : `You used ${fmt(D)} ÷ ${fmt(H)} × ${Q} and ignored the ${fmt(L)}% product.`, L === 0 && !askHigh ? 'misread' : 'setup'], Q - v + 10], calc: `${fmt(askHigh ? pH : pL)} ÷ ${fmt(tot)} × ${Q}`, source: 'Rewald Ch 11',
      explain: explain({ steps: [`Grid: higher ${fmt(H)}% (top left), lower ${fmt(L)}% (bottom left), desired ${fmt(D)}% (center).`, `Parts of ${fmt(H)}% = ${fmt(D)} − ${fmt(L)} = ${fmt(pH)}; parts of ${fmt(L)}% = ${fmt(H)} − ${fmt(D)} = ${fmt(pL)}; total = ${fmt(tot)} parts.`, `${askHigh ? fmt(H) : fmt(L)}%: ${fmt(askHigh ? pH : pL)}/${fmt(tot)} × ${Q} = <b>${fmtR(v, 1)} ${unit}</b>`, `Check: both amounts add up to ${Q} ${unit}.`] }) });
  }
  function alligationMed() {
    const a = pick([[30, 0.1], [50, 1], [100, 10], [200, 2.5], [473, 40]]), b = pick([[30, 0.025], [150, 0.5], [400, 5], [750, 12], [100, 0]]);
    const v = ((a[0] * a[1] + b[0] * b[1]) / (a[0] + b[0]));
    const unit = a[0] < 100 ? 'g' : 'mL';
    return numQ({ stem: `${a[0]} ${unit} of a ${fmt(a[1])}% product is mixed with ${b[0]} ${unit} of a ${fmt(b[1])}% product. What is the percent strength of the mixture?`, correct: v, places: 3, unit: '%', wrongs: [[(a[1] + b[1]) / 2, 'You averaged the two percents, but the amounts are not equal.', 'setup'], [(a[0] * a[1] + b[0] * b[1]) / 100, `You found the total drug, not the percent: divide by the total ${a[0] + b[0]} ${unit}.`, 'misread'], [(a[0] * a[1] + b[0] * b[1]) / Math.max(a[0], b[0]), `You divided by only the larger amount: divide by the total ${a[0] + b[0]} ${unit}.`, 'setup']], calc: `${fmt(a[0] * a[1])} + ${fmt(b[0] * b[1])} = ÷ ${a[0] + b[0]} =`, source: 'Rewald Ch 11', explain: explain({ steps: [`Drug in each: ${a[0]} × ${fmt(a[1])}% = ${fmt((a[0] * a[1]) / 100, 4)}; ${b[0]} × ${fmt(b[1])}% = ${fmt((b[0] * b[1]) / 100, 4)}.`, `Total drug ÷ total amount × 100 = ${fmt((a[0] * a[1] + b[0] * b[1]) / 100, 4)} ÷ ${a[0] + b[0]} × 100 = <b>${fmtR(v, 3)}%</b>`, 'Note: simply averaging the two percents is wrong unless the amounts are equal.'] }) });
  }
  function wwvv() {
    if (chance(0.5)) {
      const p = pick([1, 2, 2.5, 3, 0.5, 10]); const g = pick([15, 30, 45, 60, 454, 120]);
      const v = (p / 100) * g;
      return numQ({ stem: `How many grams of hydrocortisone are in ${g} g of a ${fmt(p)}% (w/w) cream?`, correct: v, places: 2, unit: 'g', wrongs: [[p * g, `You skipped dividing by 100: ${fmt(p)}% w/w is ${fmt(p)} g per 100 g.`, 'conversion'], [g / p, 'You divided the weight by the percent instead of multiplying.', 'setup'], [(p / 10) * g, 'You divided by 10 instead of 100: percent means per 100 g.', 'conversion']], calc: `${fmt(p)} ÷ 100 × ${g}`, source: 'Rewald Ch 11', explain: explain({ rp: [`${fmt(p)}% w/w = ${fmt(p)} g per 100 g`, `${fmt(p)} g : 100 g = x : ${g} g → x = <b>${fmtR(v, 2)} g</b>`] }) });
    }
    const p = pick([70, 40, 12, 95, 5]); const mL = pick([500, 250, 100, 750]);
    const v = (p / 100) * mL;
    return numQ({ stem: `How many mL of alcohol are in ${mL} mL of a ${p}% (v/v) solution?`, correct: v, places: 1, unit: 'mL', wrongs: [[mL - v, 'You found the volume of everything except the alcohol.', 'misread'], [p * mL, `You skipped dividing by 100: ${p}% v/v is ${p} mL per 100 mL.`, 'conversion'], [mL / p, 'You divided the volume by the percent instead of multiplying.', 'setup']], calc: `${p} ÷ 100 × ${mL}`, source: 'Rewald Ch 11', explain: explain({ rp: [`${p}% v/v = ${p} mL in 100 mL`, `${p} mL : 100 mL = x : ${mL} mL → x = <b>${fmt(v)} mL</b>`] }) });
  }
  function dextroseRate() {
    const p = pick([5, 10]); const rate = pick([50, 75, 100, 125, 150]);
    const k = chance(0.5);
    const v = k ? (p / 100) * rate : (p / 100) * rate * 24;
    return numQ({ stem: `D${p}W is infusing at ${rate} mL/hr. How many grams of dextrose does the patient receive ${k ? 'per hour' : 'in 24 hours'}?`, correct: v, places: 1, unit: 'g', wrongs: [[p * rate, `You skipped dividing by 100: D${p}W is ${p} g per 100 mL.`, 'conversion'], [(p / 100) * rate * (k ? 24 : 1), k ? 'You found grams for 24 hours, not per hour.' : 'You found grams per hour: multiply by 24 hours.', 'misread'], [(p / 1000) * rate * (k ? 1 : 24), `You divided by 1,000 instead of 100: D${p}W is ${p} g per 100 mL.`, 'conversion']], calc: k ? `${p} ÷ 100 × ${rate}` : `${p} ÷ 100 × ${rate} × 24`, source: 'Rewald Ch 11', explain: explain({ steps: [`D${p}W = ${p}% dextrose = ${p} g per 100 mL.`, k ? `${rate} mL × ${p}/100 = ${fmt(v)} g/hr → <b>${fmtR(v, 1)} g/hr</b>` : `${rate} mL/hr × 24 hr = ${rate * 24} mL → × ${p}/100 = <b>${fmtR(v, 1)} g</b>`] }) });
  }
  MM.registerTopic({ id: 'percent', name: 'Percent & Ratio Strength, Dilutions, Alligation', category: 'solutions', sources: SRC_P, gens: [gramsInSolution, gramsInSolution, percentFromAmount, mgMlPercent, ratioStrength, dilution, dilution, alligationAlt, alligationMed, wwvv, dextroseRate] });

  /* ================= Compounding ================= */
  const SRC_C = 'Rewald Ch 12';
  function scaleFormula() {
    const makes = pick([100, 120, 240, 500, 1000]);
    const want = pick([60, 150, 200, 250, 360, 480, 2000].filter((w) => w !== makes));
    const [ing, amt, u] = pick([['menthol', 7.5, 'g'], ['methyl salicylate', 30, 'g'], ['glycerin', 50, 'mL'], ['zinc oxide', 20, 'g'], ['flavoring', 2, 'mL'], ['lidocaine', 4, 'g'], ['simple syrup', 30, 'mL']]);
    const f = want / makes;
    const v = amt * f;
    return numQ({ stem: `A formula makes ${makes} ${u === 'mL' ? 'mL' : 'g'} of product and contains ${fmt(amt)} ${u} of ${ing}. How much ${ing} is needed to make ${want} ${u === 'mL' ? 'mL' : 'g'}?`, correct: v, places: 2, unit: u, wrongs: [[amt * (makes / want), `You flipped the factor: use ${want} ÷ ${makes}, not ${makes} ÷ ${want}.`, 'setup'], [amt + (want - makes), 'You added the difference in batch size instead of multiplying by a factor.', 'setup'], [amt * want, `You multiplied by ${want} but did not divide by ${makes}.`, 'setup'], amt / f / 2], calc: `${fmt(amt)} × ${want} ÷ ${makes}`, source: SRC_C, explain: explain({ steps: [`Factor = amount wanted ÷ amount the formula makes = ${want} ÷ ${makes} = ${fmt(f, 4)}.`, `Multiply EVERY ingredient by the factor: ${fmt(amt)} × ${fmt(f, 4)} = <b>${fmtR(v, 2)} ${u}</b>`], rp: [`${fmt(amt)} ${u} : ${makes} = x : ${want}`, `x = <b>${fmtR(v, 2)} ${u}</b>`] }) });
  }
  function qsAd() {
    const final = pick([120, 240, 480, 100, 500]);
    const parts = [int(1, 10), int(10, 40), int(5, 60)];
    const sum = parts.reduce((a, b) => a + b, 0);
    if (sum >= final) return null;
    const v = final - sum;
    return numQ({ stem: `Rx: drug A ${parts[0]} mL, glycerin ${parts[1]} mL, cherry syrup ${parts[2]} mL, purified water q.s. ad ${final} mL. How much purified water is added?`, correct: v, places: 0, unit: 'mL', wrongs: [[final, 'You gave the final volume: subtract the other ingredients first.', 'misread'], [sum, 'You gave the total of the other ingredients, not the water.', 'misread'], [final + sum, 'You added the ingredients to the final volume instead of subtracting.', 'setup'], [final - parts[2], 'You subtracted only the cherry syrup: subtract all three ingredients.', 'setup']], calc: `${final} − ${parts[0]} − ${parts[1]} − ${parts[2]}`, source: SRC_C, explain: explain({ steps: ['“q.s. ad” = a sufficient quantity to make UP TO the final volume.', `${final} − (${parts.join(' + ')}) = ${final} − ${sum} = <b>${v} mL</b>`] }) });
  }
  function mwq() {
    const sr = pick([2, 4, 5, 6, 10]); const err = pick([5, 4, 2.5, 3.5, 2, 1]);
    const v = (sr * 100) / err;
    return numQ({ stem: `A balance has a sensitivity requirement of ${sr} mg. What is the minimum weighable quantity (MWQ) if the acceptable error is ${fmt(err)}%?`, correct: v, places: 0, unit: 'mg', wrongs: [[(sr * err) / 100, 'You flipped the formula: MWQ = sensitivity × 100 ÷ % error.', 'setup'], [sr * err, 'You multiplied by the % error instead of dividing by it.', 'setup'], [(sr * 100) * err / 100, 'You multiplied by the % error instead of dividing by it.', 'setup'], [v / 10, 'You slipped a decimal: your answer is 10 times too small.', 'calc']], calc: `${sr} × 100 ÷ ${fmt(err)}`, source: SRC_C, explain: explain({ steps: ['MWQ = (sensitivity requirement × 100) ÷ % error', `(${sr} × 100) ÷ ${fmt(err)} = <b>${fmtR(v, 0)} mg</b>`, 'A smaller allowed error means a LARGER minimum weighable quantity.'] }) });
  }
  function pctError() {
    const k = pick([[100, 105], [500, 490], [264, 260], [240, 236], [50, 52], [1000, 1015], [30, 29.4]]);
    const [trueV, meas] = k;
    const v = (Math.abs(meas - trueV) / trueV) * 100;
    return numQ({ stem: `A graduate is used to measure what should be ${trueV} mL, but a more accurate device shows ${meas} mL was actually measured. What is the percent error?`, correct: v, places: 1, unit: '%', wrongs: [[Math.abs(meas - trueV), `You gave the error in mL, not percent: divide by ${trueV} and multiply by 100.`, 'misread'], (Math.abs(meas - trueV) / meas) * 100 * 1.3, [(Math.abs(meas - trueV) / trueV) * 10, 'You multiplied by 10 instead of 100 to get percent.', 'conversion']], calc: `${fmt(Math.max(meas, trueV))} − ${fmt(Math.min(meas, trueV))} = ÷ ${trueV} × 100 =`, source: SRC_C, explain: explain({ steps: ['% error = |measured − true| ÷ true × 100', `|${meas} − ${trueV}| = ${fmt(Math.abs(meas - trueV))}`, `${fmt(Math.abs(meas - trueV))} ÷ ${trueV} × 100 = <b>${fmtR(v, 1)}%</b>`] }) });
  }
  function batch() {
    if (chance(0.5)) {
      const n = pick([60, 100, 250, 500, 1000]); const mg = pick([5, 10, 25, 200, 250, 325, 650]);
      const v = (n * mg) / 1000;
      return numQ({ stem: `How many grams of active drug are needed to make ${n} capsules containing ${mg} mg each?`, correct: v, places: 2, unit: 'g', wrongs: [[n * mg, 'You left the answer in mg: divide by 1,000 to get grams.', 'conversion'], [(n * mg) / 100, 'You divided by 100 instead of 1,000 mg per g.', 'conversion'], [(n * mg) / 10000, 'You divided by 10,000 instead of 1,000 mg per g.', 'conversion']], source: SRC_C, explain: explain({ da: { factors: [`${n} caps`, [`${mg} mg`, '1 cap'], ['1 g', '1000 mg']], result: `${fmt(v)} g` }, rp: [`${n} × ${mg} mg = ${fmt(n * mg)} mg`, `÷ 1,000 = <b>${fmt(v)} g</b>`] }) });
    }
    const total = pick([60, 100, 120, 150]); const conc = pick([[30, 2], [25, 5], [10, 1], [50, 5]]); const cap = pick([75, 100, 150, 250, 50]);
    const drug = (conc[0] / conc[1]) * total;
    const v = drug / cap;
    if (!Number.isInteger(Math.round(v * 100) / 100)) return null;
    return numQ({ stem: `A pharmacy compounds ${total} mL of an oral suspension at ${conc[0]} mg/${conc[1] === 1 ? 'mL' : conc[1] + ' mL'} using ${cap}-mg capsules. How many capsules are needed?`, correct: v, places: 0, unit: 'capsules', wrongs: [[(conc[0] * total) / cap, `You read ${conc[0]} mg/${conc[1]} mL as ${conc[0]} mg per 1 mL.`, 'misread'], [drug / 100, `You divided by 100 instead of the ${cap} mg capsule strength.`, 'setup'], v * 2], calc: `${conc[0]} ÷ ${conc[1]} × ${total} ÷ ${cap}`, source: SRC_C, explain: explain({ steps: [`Total drug = ${conc[0]} mg/${conc[1]} mL × ${total} mL = ${fmt(drug)} mg.`, `${fmt(drug)} mg ÷ ${cap} mg per capsule = <b>${fmt(v)} capsules</b>`] }) });
  }
  MM.registerTopic({ id: 'compound', name: 'Compounding & Formulas', category: 'solutions', sources: SRC_C, gens: [scaleFormula, scaleFormula, qsAd, mwq, pctError, batch] });

  /* ================= Electrolytes (mEq) ================= */
  const SRC_E = 'Rewald Ch 13 · Craig Sec 3';
  const SALTS = [['sodium chloride (NaCl)', 58.5, 1], ['potassium chloride (KCl)', 74.5, 1], ['sodium bicarbonate (NaHCO₃)', 84, 1], ['sodium acetate', 82, 1], ['magnesium sulfate (MgSO₄·7H₂O)', 246, 2], ['calcium chloride (CaCl₂·2H₂O)', 147, 2]];
  function mEqToG() {
    const [n, mw, val] = pick(SALTS); const mEq = pick([10, 20, 30, 40, 50, 4, 8]);
    const per = mw / val; const v = (mEq * per) / 1000;
    return numQ({ stem: `How many grams of ${n} provide ${mEq} mEq? (Molecular weight ${mw}, valence ${val}.)`, correct: v, places: 2, unit: 'g', wrongs: [(mEq * mw) / 1000 === v ? v * 2 : [(mEq * mw) / 1000, `You used the molecular weight without dividing by the valence of ${val}.`, 'setup'], [mEq * per, 'You left the answer in mg: divide by 1,000 to get grams.', 'conversion'], [(mEq * val) / mw, 'You divided by the mg per mEq instead of multiplying.', 'setup'], [(mEq * per) / 100, 'You divided by 100 instead of 1,000 mg per g.', 'conversion']], source: SRC_E, explain: explain({ steps: [`1 mEq = molecular weight (mg) ÷ valence = ${mw} ÷ ${val} = ${fmt(per)} mg.`, `${mEq} mEq × ${fmt(per)} mg = ${fmt(mEq * per)} mg`, `÷ 1,000 = <b>${fmtR(v, 2)} g</b>`], da: { factors: [`${mEq} mEq`, [`${fmt(per)} mg`, '1 mEq'], ['1 g', '1000 mg']], result: `${fmtR(v, 2)} g` } }) });
  }
  function gToMEq() {
    const [n, mw, val] = pick(SALTS); const g = pick([0.5, 1, 1.5, 2, 2.25, 4.5, 0.9]);
    const per = mw / val; const v = (g * 1000) / per;
    return numQ({ stem: `How many mEq are in ${fmt(g)} g of ${n}? (MW ${mw}, valence ${val}.)`, correct: v, places: 1, unit: 'mEq', wrongs: [(g * 1000) / mw === v ? v / 2 : [(g * 1000) / mw, `You divided by the molecular weight without dividing it by the valence of ${val}.`, 'setup'], [g / per, `You did not change ${fmt(g)} g to mg first.`, 'conversion'], [(g * 1000 * per) / 1000, 'You multiplied by the mg per mEq instead of dividing.', 'setup'], [(g * 100) / per, 'You used 100 mg per gram: 1 g is 1,000 mg.', 'conversion']], calc: `${fmt(g)} × 1000 × ${val} ÷ ${mw}`, source: SRC_E, explain: explain({ steps: [`1 mEq = ${mw} ÷ ${val} = ${fmt(per)} mg.`, `${fmt(g)} g = ${fmt(g * 1000)} mg → ${fmt(g * 1000)} ÷ ${fmt(per)} = <b>${fmtR(v, 1)} mEq</b>`] }) });
  }
  function kclVial() {
    const c = pick([2, 2, 3]); const mEq = pick([10, 20, 30, 40, 60]);
    if (chance(0.5)) {
      const v = mEq / c;
      return numQ({ stem: `Add ${mEq} mEq of KCl to 1,000 mL D5W. The KCl vial is labeled ${c} mEq/mL. How many mL of KCl are added?`, correct: v, places: 1, unit: 'mL', wrongs: [[mEq * c, `You multiplied by ${c} mEq/mL instead of dividing.`, 'setup'], c / mEq * 10, [1000 / mEq, 'You divided the bag volume by the mEq: the bag size does not matter here.', 'setup']], source: 'Rewald Ch 13 · Craig Sec 2', explain: explain({ da: { factors: [`${mEq} mEq`, ['1 mL', `${c} mEq`]], result: `${fmtR(v, 1)} mL` }, rp: [`${c} mEq : 1 mL = ${mEq} mEq : x → x = <b>${fmtR(v, 1)} mL</b>`] }) });
    }
    const pct = pick([10, 20]); const want = pick([8, 10, 20, 30, 40]);
    const g = (want * 74.5) / 1000; const v = g / (pct / 100);
    return numQ({ stem: `How many mL of ${pct}% KCl oral solution provide ${want} mEq of potassium? (KCl: 1 mEq = 74.5 mg.)`, correct: v, places: 1, unit: 'mL', wrongs: [[(want * 74.5) / pct, 'You mixed up mg and g: your answer is 10 times too big.', 'conversion'], [g, 'You found the grams of KCl, not the mL of solution.', 'misread'], [v * 10, 'You slipped a decimal: your answer is 10 times too big.', 'calc'], want / pct * 10], calc: `${want} × 74.5 ÷ 1000 ÷ ${pct} × 100`, source: 'Rewald Ch 13', explain: explain({ steps: [`${want} mEq × 74.5 mg = ${fmt(want * 74.5)} mg = ${fmt(g, 4)} g.`, `${pct}% = ${pct} g per 100 mL → ${fmt(g, 4)} g ÷ ${pct} g × 100 mL = <b>${fmtR(v, 1)} mL</b>`] }) });
  }
  function mEqHr() {
    const mEq = pick([20, 30, 40]); const V = pick([1000, 500, 250, 100]); const rate = pick([50, 75, 100, 125, 150]);
    const v = (mEq / V) * rate;
    return numQ({ stem: `An IV of ${V} mL contains ${mEq} mEq KCl and runs at ${rate} mL/hr. How many mEq of KCl does the patient receive per hour?`, correct: v, places: 1, unit: 'mEq/hr', wrongs: [[(V / mEq) / rate, 'You flipped the concentration and divided by the rate.', 'setup'], [mEq * rate / 100, `You treated the bag as 100 mL, but it is ${V} mL.`, 'setup'], [(mEq / V) * rate * 24, 'You found mEq per 24 hours, not per hour.', 'misread'], [mEq / rate, `You divided the mEq by the rate: use ${mEq} ÷ ${V} × ${rate}.`, 'setup']], source: 'Craig Sec 2–3 · Rewald Ch 13', explain: explain({ da: { factors: [[`${rate} mL`, 'hr'], [`${mEq} mEq`, `${V} mL`]], result: `${fmtR(v, 1)} mEq/hr` }, rp: [`${V} mL : ${mEq} mEq = ${rate} mL : x → x = <b>${fmtR(v, 1)} mEq/hr</b>`] }) });
  }
  function nsSodium() {
    const V = pick([100, 250, 500, 1000]);
    const g = 0.009 * V; const v = (g * 1000) / 58.5;
    return numQ({ stem: `How many mEq of sodium are in ${V} mL of 0.9% sodium chloride (normal saline)? (NaCl: 1 mEq = 58.5 mg.)`, correct: v, places: 1, unit: 'mEq', wrongs: [[g, 'You found the grams of NaCl, not the mEq of sodium.', 'misread'], [(g * 1000) / 23, 'You used sodium’s weight of 23: the question gives 58.5 mg per mEq of NaCl.', 'setup'], [(0.9 * V * 1000) / 58.5 / 10, 'You used 0.9 g per 10 mL: 0.9% is 0.9 g per 100 mL.', 'conversion'], v * 2], calc: `0.9 ÷ 100 × ${V} × 1000 ÷ 58.5`, source: 'Rewald Ch 11, 13', explain: explain({ steps: [`0.9% = 0.9 g per 100 mL → ${V} mL contains ${fmt(g)} g = ${fmt(g * 1000)} mg NaCl.`, `${fmt(g * 1000)} ÷ 58.5 = <b>${fmtR(v, 1)} mEq</b>`] }) });
  }
  MM.registerTopic({ id: 'meq', name: 'Electrolytes (mEq)', category: 'solutions', sources: SRC_E, gens: [mEqToG, gToMEq, kclVial, kclVial, mEqHr, nsSodium] });
})(window.MM);
