/* Extra questions for topics that public Quizlet HOSA Medical Math sets cover and the app didn't yet.
   The in-scope ones are checked against the textbooks and join existing topics:
     metric prefixes (Simmers Table 13-7), English length (Simmers 13:5), temperature landmarks (Simmers 13:6),
     drug label names (Craig Ch 4).
   The pediatric dose rules (Clark's, Young's, Fried's) are NOT in the HOSA guidelines or the three textbooks,
   so they get their own practice-only topic, tagged as such, and never appear in the mock exam. */
(function (MM) {
  const { int, pick, numQ, textQ, explain, fmt, fmtR } = MM;

  /* ================= Metric prefixes (Simmers Table 13-7) ================= */
  const PREFIXES = [
    ['kilo', '1,000 times', 1000], ['hecto', '100 times', 100], ['deca (deka)', '10 times', 10],
    ['deci', '1/10', 0.1], ['centi', '1/100', 0.01], ['milli', '1/1,000', 0.001], ['micro', '1/1,000,000', 0.000001],
  ];
  function prefixMeaning() {
    const [p, mean] = pick(PREFIXES);
    const others = PREFIXES.filter((x) => x[1] !== mean).map((x) => [x[1], `That is what ${x[0]}- means, not ${p}-.`, 'misread']);
    return textQ({ stem: `What does the metric prefix <b>${p}-</b> mean?`, correct: mean, wrongs: others, source: 'Simmers 13:5 (Table 13-7)', noRound: true,
      explain: explain({ steps: [`${p}- means <b>${mean}</b> the base unit (gram, liter or meter).`, 'Largest to smallest: kilo (1,000), hecto (100), deca (10), base unit, deci (1/10), centi (1/100), milli (1/1,000), micro (1/1,000,000).'], note: 'Memory aid: King Henry Died By Drinking Chocolate Milk (kilo, hecto, deca, base, deci, centi, milli).' }) });
  }
  function prefixConvert() {
    const kind = pick(['hg2g', 'dag2g', 'daL2L', 'dL2L', 'g2hg', 'L2daL']);
    if (kind === 'hg2g') { const n = pick([2, 3, 4.5, 6, 0.8, 12]); const v = n * 100; return numQ({ stem: `Convert <b>${fmt(n)} hectograms (hg)</b> to grams.`, correct: v, places: 0, unit: 'g', wrongs: [[n * 10, 'You used 10 g per hg; that is deca-. Hecto- means 100.', 'conversion'], [n * 1000, 'You used 1,000 g per hg; that is kilo-. Hecto- means 100.', 'conversion'], [n / 100, 'You divided. Going to a smaller unit (g) multiplies by 100.', 'conversion']], source: 'Simmers 13:5 (Table 13-7)', explain: explain({ da: { factors: [`${fmt(n)} hg`, ['100 g', '1 hg']], result: `${fmt(v)} g` }, rp: [`1 hg : 100 g = ${fmt(n)} hg : x g → x = <b>${fmt(v)} g</b>`], note: 'hecto- = 100 times. Move the decimal 2 places right.' }) }); }
    if (kind === 'dag2g') { const n = pick([3, 5, 7.5, 12, 0.4, 25]); const v = n * 10; return numQ({ stem: `Convert <b>${fmt(n)} decagrams (dag)</b> to grams.`, correct: v, places: 0, unit: 'g', wrongs: [[n * 100, 'You used 100 g per dag; that is hecto-. Deca- means 10.', 'conversion'], [n / 10, 'You divided. Going to a smaller unit (g) multiplies by 10.', 'conversion'], [n * 1000, 'You used 1,000 g per dag; that is kilo-. Deca- means 10.', 'conversion']], source: 'Simmers 13:5 (Table 13-7)', explain: explain({ da: { factors: [`${fmt(n)} dag`, ['10 g', '1 dag']], result: `${fmt(v)} g` }, rp: [`1 dag : 10 g = ${fmt(n)} dag : x g → x = <b>${fmt(v)} g</b>`], note: 'deca- = 10 times. Move the decimal 1 place right.' }) }); }
    if (kind === 'daL2L') { const n = pick([2, 4, 6.5, 15, 0.9]); const v = n * 10; return numQ({ stem: `A tank holds <b>${fmt(n)} decaliters (daL)</b>. How many liters is that?`, correct: v, places: 0, unit: 'L', wrongs: [[n / 10, 'You divided. Going to a smaller unit (L) multiplies by 10.', 'conversion'], [n * 100, 'You used 100 L per daL; that is hecto-. Deca- means 10.', 'conversion'], [n * 1000, 'You used 1,000 L per daL; that is kilo-. Deca- means 10.', 'conversion']], source: 'Simmers 13:5 (Table 13-7)', explain: explain({ da: { factors: [`${fmt(n)} daL`, ['10 L', '1 daL']], result: `${fmt(v)} L` }, rp: [`1 daL : 10 L = ${fmt(n)} daL : x L → x = <b>${fmt(v)} L</b>`] }) }); }
    if (kind === 'dL2L') { const n = pick([5, 8, 15, 25, 32, 4]); const v = n / 10; return numQ({ stem: `Convert <b>${n} deciliters (dL)</b> to liters.`, correct: v, places: 1, unit: 'L', wrongs: [[n * 10, 'You multiplied. 10 dL make 1 L, so divide by 10.', 'conversion'], [n / 100, 'You used 100 per liter; that is centi-. 10 dL = 1 L.', 'conversion'], [n / 1000, 'You used 1,000 per liter; that is milli-. 10 dL = 1 L.', 'conversion']], source: 'Simmers 13:5 · HOSA reference sheet', explain: explain({ da: { factors: [`${n} dL`, ['1 L', '10 dL']], result: `${fmtR(v, 1)} L` }, rp: [`10 dL : 1 L = ${n} dL : x L → x = <b>${fmtR(v, 1)} L</b>`], note: 'deci- = 1/10, so 10 dL = 1 L (on the HOSA reference sheet).' }) }); }
    if (kind === 'g2hg') { const n = pick([300, 450, 1200, 850, 50]); const v = n / 100; return numQ({ stem: `Convert <b>${fmt(n)} g</b> to hectograms (hg).`, correct: v, places: 1, unit: 'hg', wrongs: [[n / 10, 'You used 10 g per hg; that is deca-. 1 hg = 100 g.', 'conversion'], [n / 1000, 'You used 1,000 g per hg; that is kilo-. 1 hg = 100 g.', 'conversion'], [n * 100, 'You multiplied. Going to a larger unit (hg) divides by 100.', 'conversion']], source: 'Simmers 13:5 (Table 13-7)', explain: explain({ da: { factors: [`${fmt(n)} g`, ['1 hg', '100 g']], result: `${fmtR(v, 1)} hg` }, rp: [`100 g : 1 hg = ${fmt(n)} g : x hg → x = <b>${fmtR(v, 1)} hg</b>`] }) }); }
    const n = pick([40, 75, 120, 5, 230]); const v = n / 10;
    return numQ({ stem: `Convert <b>${n} L</b> to decaliters (daL).`, correct: v, places: 1, unit: 'daL', wrongs: [[n * 10, 'You multiplied. Going to a larger unit (daL) divides by 10.', 'conversion'], [n / 100, 'You used 100 L per daL; that is hecto-. 1 daL = 10 L.', 'conversion'], [n / 1000, 'You used 1,000 L per daL; that is kilo-. 1 daL = 10 L.', 'conversion']], source: 'Simmers 13:5 (Table 13-7)', explain: explain({ da: { factors: [`${n} L`, ['1 daL', '10 L']], result: `${fmtR(v, 1)} daL` }, rp: [`10 L : 1 daL = ${n} L : x daL → x = <b>${fmtR(v, 1)} daL</b>`] }) });
  }

  /* ================= English length: in, ft, yd, mi (Simmers 13:5) ================= */
  function englishLength() {
    const kind = pick(['in2ft', 'yd2ft', 'ft2yd', 'yd2in', 'mi2yd', 'yd2m']);
    if (kind === 'in2ft') { const n = pick([63, 45, 27, 90, 54, 33]); const v = n / 12; return numQ({ stem: `A roll of gauze is <b>${n} inches</b> long. How many feet is that?`, correct: v, places: 2, unit: 'ft', wrongs: [[n * 12, 'You multiplied by 12. Inches to feet divides by 12.', 'conversion'], [n / 3, 'You used 3; that is feet per yard. 1 ft = 12 in.', 'conversion'], [n / 10, 'You used 10. 1 ft = 12 in.', 'conversion']], source: 'Simmers 13:5', explain: explain({ da: { factors: [`${n} in`, ['1 ft', '12 in']], result: `${fmtR(v, 2)} ft` }, rp: [`12 in : 1 ft = ${n} in : x ft → x = <b>${fmtR(v, 2)} ft</b>`] }) }); }
    if (kind === 'yd2ft') { const n = pick([4, 7, 12, 2.5, 15]); const v = n * 3; return numQ({ stem: `A hallway is <b>${fmt(n)} yards</b> long. How many feet is that?`, correct: v, places: 1, unit: 'ft', wrongs: [[n / 3, 'You divided by 3. Yards to feet multiplies by 3.', 'conversion'], [n * 12, 'You used 12; that is inches per foot. 1 yd = 3 ft.', 'conversion'], [n * 36, 'You found inches, not feet. 1 yd = 3 ft.', 'misread']], source: 'Simmers 13:5', explain: explain({ da: { factors: [`${fmt(n)} yd`, ['3 ft', '1 yd']], result: `${fmtR(v, 1)} ft` }, rp: [`1 yd : 3 ft = ${fmt(n)} yd : x ft → x = <b>${fmtR(v, 1)} ft</b>`] }) }); }
    if (kind === 'ft2yd') { const n = pick([24, 15, 40, 9, 100]); const v = n / 3; return numQ({ stem: `Convert <b>${n} ft</b> to yards.`, correct: v, places: 1, unit: 'yd', wrongs: [[n * 3, 'You multiplied by 3. Feet to yards divides by 3.', 'conversion'], [n / 12, 'You used 12; that is inches per foot. 1 yd = 3 ft.', 'conversion'], [n / 36, 'You divided by 36; that is inches per yard. 1 yd = 3 ft.', 'conversion']], source: 'Simmers 13:5', explain: explain({ da: { factors: [`${n} ft`, ['1 yd', '3 ft']], result: `${fmtR(v, 1)} yd` }, rp: [`3 ft : 1 yd = ${n} ft : x yd → x = <b>${fmtR(v, 1)} yd</b>`] }) }); }
    if (kind === 'yd2in') { const n = pick([2, 3, 0.5, 1.5, 5]); const v = n * 36; return numQ({ stem: `How many inches are in <b>${fmt(n)} yards</b>?`, correct: v, places: 0, unit: 'in', wrongs: [[n * 12, 'You used 12 in per yard; that is per foot. 1 yd = 36 in.', 'conversion'], [n * 3, 'You found feet, not inches. 1 yd = 36 in.', 'misread'], [n * 39.4, 'You used 39.4 in; that is one meter. 1 yd = 36 in.', 'conversion']], source: 'Simmers 13:5', explain: explain({ da: { factors: [`${fmt(n)} yd`, ['3 ft', '1 yd'], ['12 in', '1 ft']], result: `${fmt(v)} in` }, rp: [`1 yd = 3 ft = 36 in`, `${fmt(n)} × 36 = <b>${fmt(v)} in</b>`] }) }); }
    if (kind === 'mi2yd') { const n = pick([2, 0.5, 3, 1.5, 0.25]); const v = n * 1760; return numQ({ stem: `A patient walks <b>${fmt(n)} miles</b>. How many yards is that?`, correct: v, places: 0, unit: 'yd', wrongs: [[n * 5280, 'You found feet, not yards. 1 mi = 1,760 yd.', 'misread'], [n * 1000, 'You used 1,000, a metric factor. 1 mi = 1,760 yd.', 'conversion'], [n * 1609, 'You used 1,609; that is meters per mile. 1 mi = 1,760 yd.', 'conversion']], source: 'Simmers 13:5', explain: explain({ da: { factors: [`${fmt(n)} mi`, ['1,760 yd', '1 mi']], result: `${fmt(v)} yd` }, rp: [`1 mi : 1,760 yd = ${fmt(n)} mi : x yd → x = <b>${fmt(v)} yd</b>`], note: '1 mile = 1,760 yards = 5,280 feet.' }) }); }
    const n = pick([2, 5, 10, 1.5, 8]); const v = (n * 36) / 39.4;
    return numQ({ stem: `Convert <b>${fmt(n)} yards</b> to meters, using the HOSA value 1 m = 39.4 in.`, correct: v, places: 2, unit: 'm', wrongs: [[(n * 36) * 39.4 / 100, 'You multiplied by 39.4 instead of dividing, then moved the decimal.', 'setup'], n * 3 / 3.281 * 1.1, [(n * 12) / 39.4, 'You used 12 in per yard; that is per foot. 1 yd = 36 in.', 'conversion']], source: 'Simmers 13:5 · HOSA reference sheet', explain: explain({ da: { factors: [`${fmt(n)} yd`, ['36 in', '1 yd'], ['1 m', '39.4 in']], result: `${fmtR(v, 2)} m` }, rp: [`${fmt(n)} yd × 36 = ${fmt(n * 36)} in`, `39.4 in : 1 m = ${fmt(n * 36)} in : x m → x = <b>${fmtR(v, 2)} m</b>`], note: 'Round only at the end. Some books use 1 yd = 0.914 m, which gives nearly the same answer.' }) });
  }

  /* ================= Temperature landmarks (Simmers 13:6) ================= */
  const LANDMARKS = [
    ['the freezing point of water', '32 °F = 0 °C'],
    ['the boiling point of water', '212 °F = 100 °C'],
    ['normal body temperature', '98.6 °F = 37 °C'],
  ];
  function tempLandmarks() {
    const [what, correct] = pick(LANDMARKS);
    const wrongs = LANDMARKS.filter((x) => x[1] !== correct).map((x) => [x[1], `That pair is ${x[0]}.`, 'misread']).concat(['100 °F = 37.8 °C', ['0 °F = 32 °C', 'You swapped the scales. Water freezes at 32 °F = 0 °C.', 'misread'], ['212 °F = 0 °C', 'You paired boiling in °F (212) with freezing in °C (0).', 'misread'], ['37 °F = 98.6 °C', 'You swapped the scales. Body temperature is 98.6 °F = 37 °C.', 'misread']]);
    return textQ({ stem: `Which pair gives <b>${what}</b> on both scales?`, correct, wrongs, source: 'Simmers 13:6', noRound: true,
      explain: explain({ steps: ['Water freezes at 32 °F (0 °C) and boils at 212 °F (100 °C). Normal body temperature is 98.6 °F (37 °C).', `Check with the formula: °C = (°F − 32) × 5/9. For example, (212 − 32) × 5/9 = 100 °C.`], note: 'Use these to sanity-check a conversion: a fever is a little above 37 °C, never 98 °C.' }) });
  }

  /* ================= Drug label: trade vs generic name (Craig Ch 4) ================= */
  const DRUGS = [
    ['Zantac', 'ranitidine'], ['Tylenol', 'acetaminophen'], ['Lasix', 'furosemide'], ['Coumadin', 'warfarin'],
    ['Lipitor', 'atorvastatin'], ['Synthroid', 'levothyroxine'], ['Amoxil', 'amoxicillin'], ['Motrin', 'ibuprofen'],
    ['Lanoxin', 'digoxin'], ['Glucophage', 'metformin'], ['Zofran', 'ondansetron'], ['Keflex', 'cephalexin'],
  ];
  function drugLabel() {
    const [trade, generic] = pick(DRUGS);
    const kind = pick(['generic', 'trade', 'part']);
    const others = DRUGS.filter((d) => d[0] !== trade);
    if (kind === 'generic') return textQ({ stem: `A label reads <b>${trade}®</b> (${generic}) 20 mg tablets. Which is the <b>generic</b> name?`, correct: generic, wrongs: [[trade, 'That is the trade name. It has the ® symbol.', 'misread'], ['20 mg', 'That is the dosage strength, not a name.', 'misread'], ['tablets', 'That is the form of the drug, not a name.', 'misread']].concat(others.slice(0, 2).map((d) => [d[1], `That is the generic name for ${d[0]}, not ${trade}.`, 'misread'])), source: 'Craig Ch 4', noRound: true, explain: explain({ steps: [`The trade (brand) name has a ® or ™ symbol and is capitalized: ${trade}.`, `The generic name is the drug’s chemical name, usually lowercase: <b>${generic}</b>.`] }) });
    if (kind === 'trade') return textQ({ stem: `A label lists <b>${generic}</b> and <b>${trade}®</b>. Which is the <b>trade</b> name?`, correct: trade, wrongs: [[generic, 'That is the generic name. The trade name has the ® symbol.', 'misread']].concat(others.slice(0, 3).map((d) => [d[0], `${d[0]} is the trade name for ${d[1]}, not ${generic}.`, 'misread'])), source: 'Craig Ch 4', noRound: true, explain: explain({ steps: [`The trade name is the name the drug company gives the product, marked with ® or ™: <b>${trade}</b>.`, `${generic} is the generic name.`] }) });
    const PARTS = [['how long the drug stays stable and safe to give', 'Expiration date'], ['the manufacturer’s batch series', 'Lot number'], ['the amount of drug in each tablet, capsule or mL', 'Dosage strength'], ['the name given by the drug company, with a ® symbol', 'Trade name']];
    const [desc, part] = pick(PARTS);
    return textQ({ stem: `On a drug label, which part tells you <b>${desc}</b>?`, correct: part, wrongs: PARTS.filter((p) => p[1] !== part).map((p) => [p[1], `The ${p[1].toLowerCase()} tells you ${p[0]}.`, 'misread']).concat([['Generic name', 'The generic name is the drug’s own name, usually lowercase.', 'misread'], ['Form', 'The form tells you tablet, capsule, liquid and so on.', 'misread']]), source: 'Craig Ch 4', noRound: true, explain: explain({ steps: [`<b>${part}</b>: ${desc}.`, 'A label shows the trade and generic names, dosage strength, form, expiration date, lot number and manufacturer.'], note: 'Giving a drug after its expiration date counts as a medication error.' }) });
  }

  MM.TOPIC.metric.gens.push(prefixMeaning, prefixConvert);
  MM.TOPIC.household.gens.push(englishLength);
  MM.TOPIC.temp.gens.push(tempLandmarks);
  MM.TOPIC.rx.gens.push(drugLabel);

  /* ================= Pediatric dose rules: NOT in HOSA guidelines ================= */
  const SRC_PED = 'Not in HOSA guidelines or your textbooks · common on Quizlet';
  const NOTE_PED = 'Not in the HOSA guidelines or your three textbooks, so it is unlikely on the test. HOSA does say pediatric doses always round DOWN.';
  const ADULT = [250, 325, 400, 500, 600, 750, 1000];
  const an = (n) => ([8, 11, 18].includes(n) || String(n)[0] === "8" ? "an" : "a");

  function clark() {
    const adult = pick(ADULT);
    const inKg = Math.random() < 0.35;
    const lb = int(18, 95), kg = int(10, 40);
    const w = inKg ? kg * 2.2 : lb;
    const v = (w / 150) * adult;
    return numQ({ stem: `Use <b>Clark’s rule</b>. An adult dose is ${adult} mg. What is the dose for a child who weighs <b>${inKg ? kg + ' kg' : lb + ' lb'}</b>?`, correct: v, places: 0, mode: 'down', unit: 'mg', wrongs: [inKg ? [(kg / 150) * adult, `You used ${kg} kg. Clark’s rule needs pounds: ${kg} × 2.2 = ${fmt(w)} lb.`, 'conversion'] : [(lb / 2.2 / 150) * adult, 'You changed pounds to kilograms. Clark’s rule uses pounds.', 'conversion'], [(w / 100) * adult, 'You divided by 100. Clark’s rule divides by 150.', 'setup'], Math.abs(v - Math.round(v)) < 1e-9 ? v + 1 : [v + 1, 'You rounded up. Pediatric doses always round down.', 'rounding'], adult - w], calc: inKg ? `${kg} × 2.2 ÷ 150 × ${adult}` : `${lb} ÷ 150 × ${adult}`, source: SRC_PED,
      explain: explain({ steps: (inKg ? [`Clark’s rule uses pounds: ${kg} kg × 2.2 = ${fmt(w)} lb.`] : []).concat([`Child dose = (weight in lb ÷ 150) × adult dose.`, `(${fmt(w)} ÷ 150) × ${adult} = ${fmt(v, 3)} mg.`, `Round DOWN (pediatric): <b>${fmtR(v, 0, 'down')} mg</b>.`]), note: NOTE_PED }) });
  }
  function young() {
    const adult = pick(ADULT), age = int(2, 12);
    const v = (age / (age + 12)) * adult;
    return numQ({ stem: `Use <b>Young’s rule</b>. An adult dose is ${adult} mg. What is the dose for ${an(age)} <b>${age}-year-old</b> child?`, correct: v, places: 0, mode: 'down', unit: 'mg', wrongs: [[(age / 12) * adult, `You divided by 12. Young’s rule divides by age + 12 = ${age + 12}.`, 'setup'], [(age / 150) * adult, 'You divided by 150; that is Clark’s rule. Use age ÷ (age + 12).', 'setup'], [((age + 12) / age) * adult, 'You flipped the fraction. It is age ÷ (age + 12).', 'setup'], [(age / (age + 10)) * adult, 'You added 10. Young’s rule adds 12 to the age.', 'setup']], calc: `${age} × ${adult} ÷ ${age + 12}`, source: SRC_PED,
      explain: explain({ steps: ['Child dose = [age in years ÷ (age + 12)] × adult dose.', `[${age} ÷ (${age} + 12)] × ${adult} = (${age} ÷ ${age + 12}) × ${adult} = ${fmt(v, 3)} mg.`, `Round DOWN (pediatric): <b>${fmtR(v, 0, 'down')} mg</b>.`], note: NOTE_PED }) });
  }
  function fried() {
    const adult = pick(ADULT), months = int(1, 23);
    const v = (months / 150) * adult;
    return numQ({ stem: `Use <b>Fried’s rule</b>. An adult dose is ${adult} mg. What is the dose for ${an(months)} <b>${months}-month-old</b> infant?`, correct: v, places: 0, mode: 'down', unit: 'mg', wrongs: [[(months / 12 / 150) * adult, 'You changed months to years. Fried’s rule uses the age in months.', 'conversion'], [(months / (months + 12)) * adult, 'You used Young’s rule. Fried’s rule is months ÷ 150.', 'setup'], [(months / 100) * adult, 'You divided by 100. Fried’s rule divides by 150.', 'setup'], [(months / 15) * adult, 'You divided by 15. Fried’s rule divides by 150.', 'calc']], calc: `${months} ÷ 150 × ${adult}`, source: SRC_PED,
      explain: explain({ steps: ['Infant dose = (age in months ÷ 150) × adult dose.', `(${months} ÷ 150) × ${adult} = ${fmt(v, 3)} mg.`, `Round DOWN (pediatric): <b>${fmtR(v, 0, 'down')} mg</b>.`], note: NOTE_PED + ' Fried’s rule is for children under 2.' }) });
  }
  function whichRule() {
    const R = [['the child’s weight in pounds', 'Clark’s rule'], ['the child’s age in years', 'Young’s rule'], ['an infant’s age in months', 'Fried’s rule'], ['the child’s body surface area', 'BSA method']];
    const [uses, rule] = pick(R);
    return textQ({ stem: `Which pediatric dose method is based on <b>${uses}</b>?`, correct: rule, wrongs: R.filter((r) => r[1] !== rule).map((r) => [r[1], `${r[1]} is based on ${r[0]}.`, 'misread']).concat([['Alligation', 'Alligation is for mixing two solution strengths, not child doses.', 'misread']]), source: SRC_PED, noRound: true,
      explain: explain({ steps: ['Clark’s: (weight in lb ÷ 150) × adult dose.', 'Young’s: [age ÷ (age + 12)] × adult dose.', 'Fried’s: (age in months ÷ 150) × adult dose.', 'BSA: dose per m² × BSA. This one IS on the HOSA formula sheet.'], note: NOTE_PED }) });
  }
  MM.registerTopic({ id: 'pedrules', name: 'Pediatric Dose Rules (not in guidelines)', category: 'dosage', practiceOnly: true, sources: SRC_PED, gens: [clark, clark, young, young, fried, whichRule] });
})(window.MM);
