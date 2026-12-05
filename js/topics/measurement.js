/* Measurement & conversion — metric, household/apothecary, temperature, military time, intake & output */
(function (MM) {
  'use strict';
  const { int, pick, step, chance, fmt, fmtR, roundTo, numQ, textQ, explain, K } = MM;

  /* ================= Metric ================= */
  const SRC_MET = 'Simmers 13:5 · Craig Ch 2–3 · Rewald Ch 4';
  const FAM = {
    mass: { units: { kg: 1000, g: 1, mg: 0.001, mcg: 0.000001 }, order: ['kg', 'g', 'mg', 'mcg'] },
    volume: { units: { L: 1, dL: 0.1, mL: 0.001 }, order: ['L', 'dL', 'mL'] },
    length: { units: { m: 1, cm: 0.01, mm: 0.001 }, order: ['m', 'cm', 'mm'] },
  };
  const NICE = [0.25, 0.5, 0.75, 1.5, 2, 2.5, 3.5, 4, 5, 7.5, 12, 15, 25, 35, 40, 60, 75, 125, 250, 350, 375, 500, 650, 750, 1500, 2340, 5000];
  function metricConvert() {
    const famKey = pick(['mass', 'mass', 'mass', 'volume', 'length']);
    const fam = FAM[famKey];
    let i = int(0, fam.order.length - 1), j;
    do { j = int(0, fam.order.length - 1); } while (j === i || Math.abs(j - i) > 2);
    const from = fam.order[i], to = fam.order[j];
    const val = pick(NICE);
    const factor = fam.units[from] / fam.units[to];
    const v = val * factor;
    if (v < 0.0001 || v > 50000000) return null;
    const big = factor >= 1;
    const ratio = big ? factor : 1 / factor;
    const ratioStr = fmt(ratio);
    return numQ({
      stem: `Convert <b>${fmt(val)} ${from}</b> to <b>${to}</b>.`, correct: v, noRound: true, format: (x) => fmt(x, 7), unit: to,
      wrongs: [val / factor, v * 10, v / 10, big ? v / 1000 : v * 1000], source: SRC_MET,
      explain: explain({
        da: { factors: [`${fmt(val)} ${from}`, big ? [`${ratioStr} ${to}`, `1 ${from}`] : [`1 ${to}`, `${ratioStr} ${from}`]], result: `${fmt(v, 7)} ${to}` },
        rp: [big ? `1 ${from} : ${ratioStr} ${to} = ${fmt(val)} ${from} : x ${to}` : `${ratioStr} ${from} : 1 ${to} = ${fmt(val)} ${from} : x ${to}`, `x = <b>${fmt(v, 7)} ${to}</b>`],
        note: big ? `Going from a larger unit to a smaller unit → the number gets bigger (move the decimal ${Math.log10(ratio)} place(s) right).` : `Going from a smaller unit to a larger unit → the number gets smaller (move the decimal ${Math.log10(ratio)} place(s) left).`,
      }),
    });
  }
  function metricMixed() {
    if (chance(0.5)) {
      const L = pick([1.75, 0.5, 2.25, 1.2, 3]), mL = pick([375, 250, 125, 600, 80]);
      const v = L * 1000 + mL;
      return numQ({ stem: `A patient receives ${fmt(L)} L of IV fluid and ${mL} mL of oral fluid. What is the total in mL?`, correct: v, noRound: true, format: (x) => fmt(x), unit: 'mL', wrongs: [L + mL, L * 100 + mL, L * 1000 - mL], source: 'Rewald Ch 4', explain: explain({ steps: ['Convert to the SAME unit before adding.', `${fmt(L)} L × 1,000 mL/L = ${fmt(L * 1000)} mL`, `${fmt(L * 1000)} + ${mL} = <b>${fmt(v)} mL</b>`] }) });
    }
    const mg = pick([576, 250, 1.5, 12, 40]), mcg = pick([4432, 125, 300, 750, 2500]);
    if (mg * 1000 <= mcg) return null;
    const v = mg - mcg / 1000;
    return numQ({ stem: `Subtract: ${fmt(mg)} mg − ${fmt(mcg)} mcg = ? mg`, correct: v, places: 3, unit: 'mg', wrongs: [mg - mcg, mg - mcg / 100, mg * 1000 - mcg], source: 'Rewald Ch 4', explain: explain({ steps: ['Convert to the same unit first.', `${fmt(mcg)} mcg ÷ 1,000 = ${fmt(mcg / 1000)} mg`, `${fmt(mg)} − ${fmt(mcg / 1000)} = <b>${fmtR(v, 3)} mg</b>`] }) });
  }
  function metricEquiv() {
    const pairs = [['0.125 mg', '125 mcg', ['12.5 mcg', '1.25 mcg', '1,250 mcg']], ['0.5 g', '500 mg', ['50 mg', '5 mg', '5,000 mg']], ['1 cc', '1 mL', ['10 mL', '0.1 mL', '100 mL']], ['250 mL', '0.25 L', ['2.5 L', '0.025 L', '25 L']], ['1 dL', '100 mL', ['10 mL', '1,000 mL', '1 mL']], ['0.03 g', '30 mg', ['3 mg', '300 mg', '0.3 mg']], ['2.5 cm', '25 mm', ['250 mm', '0.25 mm', '2.5 mm']], ['1.5 kg', '1,500 g', ['150 g', '15 g', '15,000 g']]];
    const [a, c, w] = pick(pairs);
    return textQ({ stem: `Which amount is equal to <b>${a}</b>?`, correct: c, wrongs: w, source: SRC_MET, noRound: true, explain: explain({ steps: ['Metric facts: 1 kg = 1,000 g; 1 g = 1,000 mg; 1 mg = 1,000 mcg; 1 L = 1,000 mL = 10 dL; 1 cc = 1 mL; 1 cm = 10 mm.', `${a} = <b>${c}</b>`] }) });
  }
  MM.registerTopic({ id: 'metric', name: 'Metric Conversions', icon: '⚖️', category: 'measurement', sources: SRC_MET, gens: [metricConvert, metricConvert, metricConvert, metricMixed, metricEquiv] });

  /* ================= Household / apothecary / lb-kg ================= */
  const SRC_HH = 'Simmers 13:5 · Craig Ch 2–3 · Rewald Ch 5';
  function lbToKg() {
    const half = chance(0.3);
    const lb = half ? int(6, 260) + 0.5 : int(6, 300);
    const v = lb / K.LB_PER_KG;
    return numQ({ stem: `A patient weighs <b>${half ? `${Math.floor(lb)}½` : lb} lb</b>. What is the weight in kilograms?`, correct: v, places: 1, unit: 'kg', wrongs: [lb * K.LB_PER_KG, lb / 2, Math.floor(lb) / K.LB_PER_KG - 0.3, lb * 0.454 * 2], source: 'Simmers 13:5 · Craig Ch 2 · HOSA sample',
      explain: explain({ da: { factors: [`${fmt(lb)} lb`, ['1 kg', '2.2 lb']], result: `${fmt(v, 4)} kg` }, rp: [`2.2 lb : 1 kg = ${fmt(lb)} lb : x kg`, `2.2x = ${fmt(lb)} → x = ${fmt(v, 4)}`, `Rounded: <b>${fmtR(v, 1)} kg</b>`], note: 'Check: the kg number is always SMALLER than the lb number (less than half of it).' }) });
  }
  function lbOzToKg() {
    const lb = int(4, 12), oz = pick([2, 4, 6, 8, 10, 12, 14]);
    const totalLb = lb + oz / 16;
    const v = totalLb / K.LB_PER_KG;
    return numQ({ stem: `A newborn weighs <b>${lb} lb ${oz} oz</b>. What is the weight in kilograms?`, correct: v, places: 2, unit: 'kg', wrongs: [(lb + oz / 10) / K.LB_PER_KG, lb / K.LB_PER_KG, totalLb * K.LB_PER_KG, (lb + oz / 100) / K.LB_PER_KG], source: 'Simmers 13:5 · Rewald Ch 5',
      explain: explain({ steps: [`Change ounces to pounds: ${oz} oz ÷ 16 oz/lb = ${fmt(oz / 16, 4)} lb → total ${fmt(totalLb, 4)} lb.`, `Then ÷ 2.2: ${fmt(totalLb, 4)} ÷ 2.2 = ${fmt(v, 4)} kg → <b>${fmtR(v, 2)} kg</b>`], da: { factors: [`${fmt(totalLb, 4)} lb`, ['1 kg', '2.2 lb']], result: `${fmtR(v, 2)} kg` }, note: '1 lb = 16 oz — not 10 oz. “7 lb 8 oz” is 7.5 lb, not 7.8 lb.' }) });
  }
  function kgToLb() {
    const kg = chance(0.5) ? int(3, 120) : int(30, 1200) / 10;
    const v = kg * K.LB_PER_KG;
    return numQ({ stem: `Convert <b>${fmt(kg)} kg</b> to pounds.`, correct: v, places: 1, unit: 'lb', wrongs: [kg / K.LB_PER_KG, kg * 2, kg * 2.2 * 16], source: 'Simmers 13:5 · Craig Ch 3', explain: explain({ da: { factors: [`${fmt(kg)} kg`, ['2.2 lb', '1 kg']], result: `${fmt(v, 3)} lb` }, rp: [`1 kg : 2.2 lb = ${fmt(kg)} kg : x lb`, `x = <b>${fmtR(v, 1)} lb</b>`] }) });
  }
  const HV = [
    // from, to, factor (to per from), fact text
    ['tsp', 'mL', K.ML_PER_TSP, '1 tsp = 5 mL'], ['tbsp', 'mL', K.ML_PER_TBSP, '1 tbsp = 15 mL'], ['oz', 'mL', K.ML_PER_OZ, '1 oz = 30 mL'], ['cup', 'mL', K.ML_PER_CUP, '1 cup = 240 mL'],
    ['mL', 'tsp', 1 / K.ML_PER_TSP, '1 tsp = 5 mL'], ['mL', 'tbsp', 1 / K.ML_PER_TBSP, '1 tbsp = 15 mL'], ['mL', 'oz', 1 / K.ML_PER_OZ, '1 oz = 30 mL'], ['mL', 'cup', 1 / K.ML_PER_CUP, '1 cup = 240 mL'],
    ['tbsp', 'tsp', 3, '1 tbsp = 3 tsp'], ['oz', 'tbsp', 2, '1 oz = 2 tbsp'], ['oz', 'tsp', 6, '1 oz = 6 tsp'], ['cup', 'oz', 8, '1 cup = 8 oz'], ['cup', 'tbsp', 16, '1 cup = 16 tbsp'], ['tsp', 'tbsp', 1 / 3, '1 tbsp = 3 tsp'],
    ['mL', 'gtt', K.GTT_PER_ML, '1 mL = 15 gtts'], ['gtt', 'mL', 1 / K.GTT_PER_ML, '1 mL = 15 gtts'], ['lb', 'oz', 16, '1 lb = 16 oz'],
  ];
  const HV_VALS = { tsp: [1, 2, 3, 4, 1.5, 0.5, 6, 9], tbsp: [1, 2, 3, 1.5, 4, 0.5, 5], oz: [1, 2, 3, 4, 6, 8, 0.5, 1.5, 12], cup: [1, 2, 0.5, 1.5, 3, 0.25], mL: [5, 10, 15, 20, 30, 45, 60, 75, 90, 120, 180, 240, 360, 500, 750, 25, 7.5, 2.5], gtt: [15, 30, 45, 60, 90, 20, 10], lb: [1.5, 2, 3, 0.25, 0.75, 5] };
  function household() {
    const [from, to, f, fact] = pick(HV);
    const val = pick(HV_VALS[from]);
    const v = val * f;
    if (v < 0.1) return null;
    const places = to === 'gtt' || Number.isInteger(roundTo(v, 4)) ? 0 : v < 1 ? 2 : 1;
    const num = f >= 1 ? `${fmt(f)} ${to}` : `1 ${to}`, den = f >= 1 ? `1 ${from}` : `${fmt(1 / f)} ${from}`;
    return numQ({ stem: `Convert <b>${fmt(val)} ${from}</b> to <b>${to}</b>.`, correct: v, places, unit: to, wrongs: [val / f, v * 2, v / 2, val * (f >= 1 ? f + 1 : 1 / (1 / f - 1))], source: SRC_HH,
      explain: explain({ da: { factors: [`${fmt(val)} ${from}`, [num, den]], result: `${fmtR(v, places)} ${to}` }, rp: [`${den} : ${num} = ${fmt(val)} ${from} : x ${to}`, `x = <b>${fmtR(v, places)} ${to}</b>`], note: `Fact used: ${fact} (HOSA reference sheet).` }) });
  }
  function householdChain() {
    const cups = pick([0.5, 1, 1.5, 2, 3]);
    if (chance(0.5)) {
      const v = cups * 16 * 3; // tsp
      return numQ({ stem: `How many teaspoons are in <b>${fmt(cups)} cup(s)</b>?`, correct: v, noRound: true, format: (x) => fmt(x), unit: 'tsp', wrongs: [cups * 16, cups * 8 * 6 / 2, cups * 48 * 2, cups * 240 / 15], source: SRC_HH, explain: explain({ da: { factors: [`${fmt(cups)} cup`, ['16 tbsp', '1 cup'], ['3 tsp', '1 tbsp']], result: `${fmt(v)} tsp` }, rp: [`1 cup : 16 tbsp → ${fmt(cups)} cup = ${fmt(cups * 16)} tbsp`, `1 tbsp : 3 tsp → ${fmt(cups * 16)} tbsp = <b>${fmt(v)} tsp</b>`] }) });
    }
    const tsp = pick([1, 2, 1.5]); const times = pick([3, 4]); const days = pick([5, 7, 10, 14]);
    const mL = tsp * 5 * times * days; const oz = mL / 30;
    return numQ({ stem: `A patient takes ${fmt(tsp)} tsp of cough syrup ${times === 3 ? 'three' : 'four'} times a day for ${days} days. How many ounces of syrup are needed?`, correct: oz, places: 1, unit: 'oz', wrongs: [mL, oz * 2, tsp * times * days / 2, mL / 15], source: 'Simmers 13:5 · Rewald Ch 5', explain: explain({ da: { factors: [[`${fmt(tsp)} tsp`, 'dose'], [`${times} doses`, 'day'], `${days} days`, ['5 mL', '1 tsp'], ['1 oz', '30 mL']], result: `${fmtR(oz, 1)} oz` }, rp: [`Total tsp = ${fmt(tsp)} × ${times} × ${days} = ${fmt(tsp * times * days)} tsp = ${fmt(mL)} mL`, `30 mL : 1 oz = ${fmt(mL)} mL : x oz → x = <b>${fmtR(oz, 1)} oz</b>`] }) });
  }
  function length() {
    const kind = pick(['in2cm', 'cm2in', 'height', 'm2in', 'in2ft']);
    if (kind === 'in2cm') { const inch = pick([2, 4, 6, 8.5, 12, 19, 24, 30]); const v = inch * K.CM_PER_IN; return numQ({ stem: `A wound measures <b>${fmt(inch)} in</b>. What is this in centimeters?`, correct: v, places: 1, unit: 'cm', wrongs: [inch / K.CM_PER_IN, inch * 2.5 * 10, inch * 25.4], source: 'Simmers 13:5 · HOSA reference sheet', explain: explain({ da: { factors: [`${fmt(inch)} in`, ['2.54 cm', '1 in']], result: `${fmtR(v, 1)} cm` }, rp: [`1 in : 2.54 cm = ${fmt(inch)} in : x cm`, `x = <b>${fmtR(v, 1)} cm</b>`], note: 'The HOSA reference sheet uses 1 in = 2.54 cm.' }) }); }
    if (kind === 'cm2in') { const cm = pick([10, 15, 30, 45, 50, 66, 100, 120]); const v = cm / K.CM_PER_IN; return numQ({ stem: `An infant’s length is <b>${cm} cm</b>. What is this in inches?`, correct: v, places: 1, unit: 'in', wrongs: [cm * K.CM_PER_IN, cm / 2.5 * 10, cm / 25.4], source: 'Simmers 13:5 · HOSA reference sheet', explain: explain({ da: { factors: [`${cm} cm`, ['1 in', '2.54 cm']], result: `${fmtR(v, 1)} in` }, rp: [`2.54 cm : 1 in = ${cm} cm : x in`, `x = <b>${fmtR(v, 1)} in</b>`] }) }); }
    if (kind === 'height') { const ft = int(4, 6), inch = int(0, 11); const tot = ft * 12 + inch; const v = tot * K.CM_PER_IN; return numQ({ stem: `A patient is <b>${ft} ft ${inch} in</b> tall. What is the height in centimeters?`, correct: v, places: 1, unit: 'cm', wrongs: [(ft + inch / 10) * 12 * K.CM_PER_IN, tot / K.CM_PER_IN, ft * 30.48], source: 'Simmers 13:5 · Rewald Ch 10', explain: explain({ steps: [`Change to inches: ${ft} ft × 12 in/ft + ${inch} in = ${tot} in.`], da: { factors: [`${tot} in`, ['2.54 cm', '1 in']], result: `${fmtR(v, 1)} cm` }, rp: [`1 in : 2.54 cm = ${tot} in : x cm → x = <b>${fmtR(v, 1)} cm</b>`] }) }); }
    if (kind === 'm2in') { const m = pick([1.5, 1.2, 0.5, 1.75, 2, 1.6]); const v = m * K.IN_PER_M; return numQ({ stem: `Convert <b>${fmt(m)} m</b> to inches.`, correct: v, places: 1, unit: 'in', wrongs: [m / K.IN_PER_M, m * 100 / 2.5, m * 12], source: 'Simmers 13:5 · HOSA reference sheet', explain: explain({ da: { factors: [`${fmt(m)} m`, ['39.4 in', '1 m']], result: `${fmtR(v, 1)} in` }, rp: [`1 m : 39.4 in = ${fmt(m)} m : x in → x = <b>${fmtR(v, 1)} in</b>`] }) }); }
    const tot = int(30, 79); const ft = Math.floor(tot / 12), r = tot % 12;
    const c = `${ft} ft ${r} in`;
    return textQ({ stem: `A child is <b>${tot} inches</b> tall. Express this in feet and inches.`, correct: c, wrongs: [`${ft} ft ${r + 1} in`, `${fmt(tot / 12, 1)} ft 0 in`.replace(/\.(\d)/, '.$1'), `${ft - 1} ft ${r + 2} in`, `${ft + 1} ft ${Math.max(0, r - 2)} in`, `${Math.floor(tot / 10)} ft ${tot % 10} in`], source: 'Simmers 13:1', noRound: true, explain: explain({ steps: [`${tot} ÷ 12 = ${ft} with a remainder of ${r}.`, `The remainder is the inches: <b>${c}</b>.`] }) });
  }
  function grains() {
    const book = pick([{ f: 60, src: 'Craig Ch 2–4 / Simmers 13:5' }, { f: 65, src: 'Rewald Ch 5' }]);
    const toMg = chance(0.65);
    if (toMg) {
      const gr = pick([[1, '1'], [5, 'v'], [10, 'x'], [0.5, 'ss'], [0.25, '1/4'], [1 / 150, '1/150'], [1 / 4, '1/4'], [15, 'xv'], [1.5, 'iss'], [2, 'ii']]);
      const v = gr[0] * book.f;
      const places = v < 1 ? 1 : 0;
      return numQ({ stem: `An order reads <b>gr ${gr[1]}</b>. How many milligrams is this? (Use 1 gr = ${book.f} mg.)`, correct: v, places, unit: 'mg', wrongs: [gr[0] * (book.f === 60 ? 65 : 60), gr[0] / book.f, gr[0] * 1000 / 15, v * 10], source: book.src,
        explain: explain({ da: { factors: [`${fmt(gr[0], 5)} gr`, [`${book.f} mg`, '1 gr']], result: `${fmtR(v, places)} mg` }, rp: [`1 gr : ${book.f} mg = ${gr[1]} gr : x mg`, `x = <b>${fmtR(v, places)} mg</b>`], note: 'Craig and Simmers use 1 gr = 60 mg; Rewald (pharmacy) uses 1 gr = 65 mg. The question tells you which to use.' }) });
    }
    const mg = pick([30, 120, 300, 600, 650, 325, 1000, 15]);
    const v = mg / book.f;
    return numQ({ stem: `Convert <b>${mg} mg</b> to grains. (Use 1 gr = ${book.f} mg.)`, correct: v, places: 2, unit: 'gr', wrongs: [mg * book.f, mg / (book.f === 60 ? 65 : 60), mg / 15], source: book.src, explain: explain({ da: { factors: [`${mg} mg`, ['1 gr', `${book.f} mg`]], result: `${fmtR(v, 2)} gr` }, rp: [`${book.f} mg : 1 gr = ${mg} mg : x gr → x = <b>${fmtR(v, 2)} gr</b>`] }) });
  }
  function pints() {
    const b = pick([{ pt: 480, qt: 960, src: 'Rewald Ch 5' }, { pt: 500, qt: 1000, src: 'Simmers 13:5 · Craig Ch 2' }]);
    const k = pick(['pt2mL', 'mL2qt', 'qt2mL', 'mL2pt']);
    const u = k.includes('pt') ? 'pt' : 'qt';
    const per = b[u];
    if (k.endsWith('mL')) { const val = pick([0.5, 1, 1.5, 2, 3]); const v = val * per; return numQ({ stem: `Convert <b>${fmt(val)} ${u}</b> to mL. (Use 1 ${u} = ${per} mL.)`, correct: v, noRound: true, format: (x) => fmt(x), unit: 'mL', wrongs: [v * 2, v / 2, val * (u === 'pt' ? b.qt : b.pt), val * 1000 + 1], source: b.src, explain: explain({ da: { factors: [`${fmt(val)} ${u}`, [`${per} mL`, `1 ${u}`]], result: `${fmt(v)} mL` }, rp: [`1 ${u} : ${per} mL = ${fmt(val)} ${u} : x → x = <b>${fmt(v)} mL</b>`], note: 'Rewald uses 1 pt = 480 mL and 1 qt = 960 mL; Simmers and Craig use 500 mL and 1,000 mL.' }) }); }
    const mL = pick([240, 750, 1200, 1500, 2000, 3000, 360]);
    const v = mL / per;
    return numQ({ stem: `Convert <b>${fmt(mL)} mL</b> to ${u === 'pt' ? 'pints' : 'quarts'}. (Use 1 ${u} = ${per} mL.)`, correct: v, places: 2, unit: u, wrongs: [mL * per / 1000, mL / (u === 'pt' ? b.qt : b.pt), v * 2], source: b.src, explain: explain({ da: { factors: [`${fmt(mL)} mL`, [`1 ${u}`, `${per} mL`]], result: `${fmtR(v, 2)} ${u}` }, rp: [`${per} mL : 1 ${u} = ${fmt(mL)} mL : x → x = <b>${fmtR(v, 2)} ${u}</b>`] }) });
  }
  function kgToOz() {
    const kg = pick([2.5, 3, 3.2, 3.6, 4, 1.8, 60]);
    const v = kg * 2.2 * 16;
    return numQ({ stem: `Convert <b>${fmt(kg)} kg</b> to ounces.`, correct: v, places: 1, unit: 'oz', wrongs: [kg * 2.2, (kg / 2.2) * 16, kg * 16], source: 'Simmers 13:5', explain: explain({ da: { factors: [`${fmt(kg)} kg`, ['2.2 lb', '1 kg'], ['16 oz', '1 lb']], result: `${fmtR(v, 1)} oz` }, rp: [`1 kg : 2.2 lb → ${fmt(kg)} kg = ${fmt(kg * 2.2, 3)} lb`, `1 lb : 16 oz → ${fmt(kg * 2.2, 3)} lb = <b>${fmtR(v, 1)} oz</b>`], note: 'Two-step conversion: kg → lb → oz.' }) });
  }
  MM.registerTopic({ id: 'household', name: 'Household, Apothecary & lb ↔ kg', icon: '🥄', category: 'measurement', sources: SRC_HH, gens: [lbToKg, lbToKg, lbOzToKg, kgToLb, household, household, household, householdChain, length, length, grains, pints, kgToOz] });

  /* ================= Temperature ================= */
  const SRC_T = 'Simmers 13:6 · Craig Ch 2 · Rewald Ch 6';
  function fToC() {
    const F = chance(0.75) ? pick([95, 96.8, 97.6, 98.6, 99.7, 100.4, 101, 101.6, 102.2, 103, 104, 105.2, 99.4, 100]) + (chance(0.3) ? int(1, 9) / 10 : 0) : pick([36, 46, 68, 77, 32, 212, -4, 14, 50, 70]);
    const v = ((F - 32) * 5) / 9;
    return numQ({ stem: `Convert <b>${fmt(F)} °F</b> to degrees Celsius.`, correct: v, places: 1, unit: '°C', allowNegative: true, wrongs: [(F * 5) / 9 - 32, ((F + 32) * 5) / 9, ((F - 32) * 9) / 5, F - 32], source: SRC_T,
      explain: explain({ steps: ['°C = (°F − 32) × 5/9 &nbsp;(do the parentheses first)', `(${fmt(F)} − 32) = ${fmt(F - 32, 3)}`, `${fmt(F - 32, 3)} × 5/9 = ${fmt(v, 4)} → <b>${fmtR(v, 1)} °C</b>`], note: 'Same as (°F − 32) ÷ 1.8 (Craig, Rewald).' }) });
  }
  function cToF() {
    const C = chance(0.75) ? pick([35, 35.5, 36.2, 36.8, 37, 37.5, 38, 38.3, 38.9, 39.4, 40, 40.5, 41]) : pick([2, 8, 20, 25, -10, -20, 0, 100, 4, 28]);
    const v = (C * 9) / 5 + 32;
    return numQ({ stem: `Convert <b>${fmt(C)} °C</b> to degrees Fahrenheit.`, correct: v, places: 1, unit: '°F', allowNegative: true, wrongs: [(C * 5) / 9 + 32, ((C + 32) * 9) / 5, (C * 9) / 5, (C - 32) * 5 / 9], source: SRC_T,
      explain: explain({ steps: ['°F = (°C × 9/5) + 32', `${fmt(C)} × 9/5 = ${fmt((C * 9) / 5, 4)}`, `${fmt((C * 9) / 5, 4)} + 32 = <b>${fmtR(v, 1)} °F</b>`], note: 'Same as (°C × 1.8) + 32.' }) });
  }
  function storage() {
    const F = pick([34, 38, 42, 46, 50, 55, 30, 40]);
    const C = ((F - 32) * 5) / 9;
    const ok = C >= 2 && C <= 8;
    const correct = ok ? `Yes — ${fmtR(C, 1)} °C is within 2–8 °C` : C > 8 ? `No — ${fmtR(C, 1)} °C is too warm` : `No — ${fmtR(C, 1)} °C is too cold`;
    const wrongs = [`Yes — ${fmtR(C, 1)} °C is within 2–8 °C`, `No — ${fmtR(C, 1)} °C is too warm`, `No — ${fmtR(C, 1)} °C is too cold`, `Yes — ${F} °F is within 2–8 °C`, `No — ${fmtR((F * 9) / 5 + 32, 1)} °C is too warm`];
    return textQ({ stem: `Insulin must be refrigerated at 2–8 °C. The refrigerator thermometer reads <b>${F} °F</b>. Is the insulin stored correctly?`, correct, wrongs: wrongs.filter((w) => w !== correct), source: 'Rewald Ch 6', noRound: true, explain: explain({ steps: [`Convert: (${F} − 32) × 5/9 = ${fmtR(C, 1)} °C.`, `Compare with 2–8 °C: <b>${correct}</b>.`] }) });
  }
  MM.registerTopic({ id: 'temp', name: 'Temperature °F ↔ °C', icon: '🌡️', category: 'measurement', sources: SRC_T, gens: [fToC, fToC, cToF, cToF, storage] });

  /* ================= Military time ================= */
  const SRC_MIL = 'Simmers 13:7 · Craig Ch 2 · Rewald Ch 6';
  const pad = (n) => String(n).padStart(2, '0');
  const mil = (mins) => { mins = ((mins % 1440) + 1440) % 1440; return pad(Math.floor(mins / 60)) + pad(mins % 60); };
  const std = (mins) => { mins = ((mins % 1440) + 1440) % 1440; const h = Math.floor(mins / 60), m = mins % 60; const ap = h < 12 ? 'AM' : 'PM'; const hh = h % 12 === 0 ? 12 : h % 12; return `${hh}:${pad(m)} ${ap}`; };
  MM.mil = mil; MM.std = std;
  const randMins = () => { let t; do { t = int(0, 23) * 60 + pick([0, 0, 15, 30, 45, int(1, 59)]); } while (t === 0); return t; };
  function stdToMil() {
    const t = randMins();
    const c = mil(t);
    const h = Math.floor(t / 60), m = t % 60;
    const wrongs = [mil(h >= 12 ? t - 720 : t + 720), `${h % 12 === 0 ? 12 : h % 12}${pad(m)}`, mil(t + 60), `${pad(h)}:${pad(m)}`, mil(t - 60), mil(t + 120)].filter((w) => w !== c && w !== '0000' && w !== '2400');
    return textQ({ stem: `Write <b>${std(t)}</b> in military (24-hour) time.`, correct: c, wrongs, source: SRC_MIL, noRound: true, explain: explain({ steps: ['Military time always uses 4 digits and no colon.', h >= 12 ? `For PM times from 1:00 PM on, add 1200 (12:xx PM stays 12xx).` : 'AM times keep the same digits (add a leading zero if needed); 12:xx AM becomes 00xx.', `<b>${std(t)} = ${c}</b>`] }) });
  }
  function milToStd() {
    const t = randMins();
    const c = std(t);
    const h = Math.floor(t / 60);
    const flip = std(t >= 720 ? t - 720 : t + 720);
    return textQ({ stem: `What is <b>${mil(t)}</b> in standard (12-hour) time?`, correct: c, wrongs: [flip, std(t + 120), std(t - 60), `${h}:${pad(t % 60)} PM`].filter((w) => w !== c), source: SRC_MIL, noRound: true, explain: explain({ steps: ['From 1300 to 2359, subtract 1200 and add PM.', '0000–1159 are AM (00xx is 12:xx AM); 1200–1259 is 12:xx PM.', `<b>${mil(t)} = ${c}</b>`] }) });
  }
  function doseSchedule() {
    const q = pick([4, 6, 8, 12]);
    const start = int(0, 23) * 60;
    const n = int(2, 5);
    const ans = start + (n - 1) * q * 60;
    if (ans % 1440 === 0 || start === 0) return null;
    const c = mil(ans);
    const list = Array.from({ length: n }, (_, i) => mil(start + i * q * 60));
    return textQ({ stem: `A medication is ordered every ${q} hours (q${q}h). The first dose is given at <b>${mil(start)}</b>. At what time is dose number ${n} due?`, correct: c, wrongs: [mil(ans + q * 60), mil(ans - q * 60), mil(start + n * q * 60 - 720), mil(start + (n - 1) * q * 100), mil(ans + 60), mil(ans - 120), mil(ans + 360)].filter((w) => w !== c && w !== '0000'), source: 'Rewald Ch 6', noRound: true, explain: explain({ steps: [`Add ${q} hours for each dose: ${list.join(' → ')}`, `After 2400 the clock starts again at 0000.`, `Dose ${n}: <b>${c}</b>`] }) });
  }
  function elapsed() {
    const a = randMins(), dur = int(1, 13) * 60 + pick([0, 15, 30, 45, int(1, 59)]);
    const b = a + dur;
    const c = `${Math.floor(dur / 60)} hr ${dur % 60} min`;
    const w = (d) => `${Math.floor(d / 60)} hr ${d % 60} min`;
    return textQ({ stem: `A surgery started at <b>${mil(a)}</b> and ended at <b>${mil(b)}</b> the same night/day. How long did it last?`, correct: c, wrongs: [w(dur + 60), w(Math.max(1, dur - 40)), w(dur + 40), w(Math.abs(Number(mil(b)) - Number(mil(a))))].filter((x) => x !== c), source: SRC_MIL, noRound: true, explain: explain({ steps: [`Count the hours and minutes from ${mil(a)} to ${mil(b)}${b >= 1440 ? ' (passing midnight, 2400/0000)' : ''}.`, `Elapsed time: <b>${c}</b>`, 'Tip: do not just subtract the 4-digit numbers — an hour has 60 minutes, not 100.'] }) });
  }
  function endTime() {
    const vol = pick([250, 500, 1000, 100, 750]);
    const rate = pick([50, 75, 100, 125, 150, 200]);
    const start = randMins();
    const hours = vol / rate;
    const mins = Math.round(hours * 60);
    const c = mil(start + mins);
    if (c === '0000') return null;
    return textQ({ stem: `An IV of ${vol} mL is started at <b>${mil(start)}</b> and runs at ${rate} mL/hr. At what time (24-hour clock) will it finish?`, correct: c, wrongs: [mil(start + Math.ceil(hours + 0.01) * 60), mil(start + Math.floor(hours) * 60 + Math.round((hours % 1) * 100)), mil(start + mins + 60), mil(start + mins - 30), mil(start + mins + 720), mil(start + mins + 120), mil(start + mins - 60)].filter((w) => w !== c && w !== '0000'), source: 'Craig Ch 4–5 · Rewald Ch 13', noRound: true, explain: explain({ steps: [`Time = volume ÷ rate = ${vol} ÷ ${rate} = ${fmt(hours, 4)} hr.`, `${fmt(Math.floor(hours))} hr + ${fmt((hours % 1) * 60, 2)} min (the decimal part × 60).`, `${mil(start)} + ${Math.floor(mins / 60)} hr ${mins % 60} min = <b>${c}</b>`], note: 'Convert the decimal part of an hour to minutes by × 60 — 2.5 hr is 2 hr 30 min, not 2 hr 50 min.' }) });
  }
  MM.registerTopic({ id: 'time', name: 'Military Time & Schedules', icon: '🕐', category: 'measurement', sources: SRC_MIL, gens: [stdToMil, stdToMil, milToStd, doseSchedule, elapsed, endTime] });

  /* ================= Intake & Output ================= */
  const CONT = [['large glass of water', 240], ['water glass of juice', 180], ['juice glass of juice', 120], ['coffee cup of coffee', 240], ['Styrofoam cup of tea', 180], ['large milk carton', 240], ['small milk carton', 120], ['Jell-O cup', 120], ['large bowl of soup', 200], ['small bowl of soup', 100], ['bowl of hot cereal', 100], ['dish of ice cream', 90], ['Popsicle', 80], ['can of soda', 355]];
  const FR = [[1, 'all of'], [0.5, '½ of'], [0.25, '¼ of'], [0.75, '¾ of']];
  function tray() {
    const items = MM.sample(CONT, int(3, 5)).map((c) => ({ c, f: pick(FR) }));
    const total = items.reduce((s, x) => s + x.c[1] * x.f[0], 0);
    const full = items.reduce((s, x) => s + x.c[1], 0);
    const list = items.map((x) => `${x.f[1]} a ${x.c[0]} (${x.c[1]} mL)`).join('; ');
    return numQ({ stem: `Record the patient’s oral intake at lunch. The patient had: ${list}. What is the total intake in mL?`, correct: total, places: 0, unit: 'mL', wrongs: [full, total - items[0].c[1] * items[0].f[0], total + 60, total / 30], source: 'Craig Ch 2', explain: explain({ steps: items.map((x) => `${x.c[0]}: ${x.c[1]} mL × ${fmt(x.f[0])} = ${fmt(x.c[1] * x.f[0])} mL`).concat([`Total = <b>${fmt(total)} mL</b>`]), note: 'Only liquids and foods that are liquid at room temperature (Jell-O, ice cream, Popsicles, soup) count as intake.' }) });
  }
  function balance() {
    const ozCoffee = pick([6, 8, 4]), water = pick([240, 360, 480]), ivRate = pick([50, 75, 100, 125]), hrs = 8;
    const voids = [int(150, 400), int(150, 400), int(100, 350)];
    const intake = ozCoffee * 30 + water + ivRate * hrs;
    const output = voids.reduce((a, b) => a + b, 0);
    const v = intake - output;
    if (v <= 0) return null;
    return numQ({ stem: `During an 8-hour shift a patient drank ${ozCoffee} oz of coffee and ${water} mL of water, and an IV ran the whole shift at ${ivRate} mL/hr. Urine output was ${voids.join(' mL, ')} mL. What is intake minus output (net fluid balance)?`, correct: v, places: 0, unit: 'mL', wrongs: [ozCoffee + water + ivRate * hrs - output, intake, ozCoffee * 30 + water - output, intake - output + ivRate * hrs], source: 'Craig Ch 2, 5', explain: explain({ steps: [`Coffee: ${ozCoffee} oz × 30 mL/oz = ${ozCoffee * 30} mL`, `IV: ${ivRate} mL/hr × 8 hr = ${ivRate * 8} mL`, `Intake = ${ozCoffee * 30} + ${water} + ${ivRate * 8} = ${intake} mL`, `Output = ${voids.join(' + ')} = ${output} mL`, `Balance = ${intake} − ${output} = <b>${v} mL</b>`] }) });
  }
  function restriction() {
    const daily = pick([1000, 1200, 1500, 1800, 2000]);
    const kind = chance(0.5);
    if (kind) {
      const v = daily / 3;
      return numQ({ stem: `A patient has a fluid restriction of ${fmt(daily)} mL per day, divided equally over three 8-hour shifts. How many mL may the patient have each shift?`, correct: v, places: 0, unit: 'mL', wrongs: [daily / 8, daily / 24, daily / 2], source: 'Craig Sec 2–3', explain: explain({ da: { factors: [[`${fmt(daily)} mL`, 'day'], ['1 day', '3 shifts']], result: `${fmtR(v, 0)} mL/shift` }, rp: [`${fmt(daily)} mL : 3 shifts = x mL : 1 shift → x = <b>${fmtR(v, 0)} mL</b>`] }) });
    }
    const oz = pick([24, 30, 32, 36]);
    const v = (oz * 30) / 24;
    return numQ({ stem: `An infant is to receive ${oz} oz of Pedialyte evenly over 24 hours by pump. What is the rate in mL/hr?`, correct: v, places: 0, unit: 'mL/hr', wrongs: [oz / 24, (oz * 30) / 8, oz * 30], source: 'Craig Sec 3', explain: explain({ da: { factors: [[`${oz} oz`, '24 hr'], ['30 mL', '1 oz']], result: `${fmtR(v, 0)} mL/hr` }, rp: [`${oz} oz × 30 = ${oz * 30} mL`, `${oz * 30} mL : 24 hr = x : 1 hr → x = <b>${fmtR(v, 0)} mL/hr</b>`] }) });
  }
  MM.registerTopic({ id: 'io', name: 'Intake & Output', icon: '🥤', category: 'measurement', sources: 'Craig Ch 2 · Craig Sec 2–3', gens: [tray, tray, balance, restriction] });
})(window.MM);
