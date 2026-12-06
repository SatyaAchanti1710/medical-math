/* Case studies (practice only) — multi-step patient scenarios modeled on Craig Section 3 */
(function (MM) {
  'use strict';
  const { int, pick, fmt, fmtR, numQ, textQ, explain, K } = MM;
  const SRC = 'Craig Sec 3 (case studies)';

  const orderList = (orders) => `<ul class="orders">${orders.map((o) => `<li>${o}</li>`).join('')}</ul>`;
  const whichCalc = (orders, calcIdx) => {
    const correct = orders[calcIdx];
    const nonCalc = orders.filter((_, i) => !orders.calcSet.has(i)).concat(['Notify the provider if heart rate is below 60', 'Head of bed elevated 30°']);
    return textQ({ stem: 'Which one of these orders requires a dosage calculation before it can be carried out?', correct, wrongs: nonCalc, source: SRC, noRound: true, explain: explain({ steps: [`<b>${correct}</b>: the ordered amount is not the same as what is on hand, so you must calculate.`, 'Orders like vital signs, oxygen, diet or activity are carried out as written.'] }) });
  };

  function pediatric() {
    const lb = int(22, 66); const kg = lb / K.LB_PER_KG; const age = lb < 35 ? int(1, 3) : int(4, 9);
    const dx = pick(['pneumonia', 'otitis media with fever', 'cellulitis', 'bronchiolitis']);
    const ivRate = pick([40, 45, 50, 55, 60]);
    const cef = pick([50, 75]);
    const apap = 15;
    const orders = [`Vital signs every 4 hours`, `O₂ 2 L/min by nasal cannula to keep SpO₂ above 92%`, `D5 ½NS at ${ivRate} mL/hr`, `Ceftriaxone ${cef} mg/kg IV every 24 hours (reconstituted to 100 mg/mL)`, `Acetaminophen ${apap} mg/kg p.o. every 4 hours as needed for temp over 101 °F (160 mg/5 mL)`, `Strict intake and output`];
    orders.calcSet = new Set([3, 4]);
    const mg = cef * kg; const mL = mg / 100; const apMg = apap * kg; const apMl = (apMg * 5) / 160;
    const parts = [
      whichCalc(orders, pick([3, 4])),
      numQ({ stem: `What is the child’s weight in kilograms?`, correct: kg, places: 1, unit: 'kg', wrongs: [[lb * 2.2, 'You multiplied by 2.2: divide pounds by 2.2 to get kg.', 'conversion'], [lb / 2, 'You divided by 2 instead of 2.2 lb per kg.', 'conversion'], kg + 1], source: SRC, explain: explain({ da: { factors: [`${lb} lb`, ['1 kg', '2.2 lb']], result: `${fmtR(kg, 1)} kg` }, rp: [`2.2 lb : 1 kg = ${lb} lb : x → <b>${fmtR(kg, 1)} kg</b>`] }) }),
      numQ({ stem: `How many mg of ceftriaxone should be given?`, correct: mg, places: 0, mode: 'down', unit: 'mg', wrongs: [[cef * lb, 'You used the weight in pounds: convert to kg first.', 'conversion'], mg * 2, [cef * kg / 24, 'You divided by 24, but the dose is given once every 24 hours.', 'misread']], source: SRC, explain: explain({ da: { factors: [[`${cef} mg`, 'kg'], ['1 kg', '2.2 lb'], `${lb} lb`], result: `${fmt(mg, 3)} mg` }, rp: [`${cef} mg × ${fmt(kg, 3)} kg = ${fmt(mg, 3)} mg`, `Pediatric → round DOWN: <b>${fmtR(mg, 0, 'down')} mg</b>`] }) }),
      numQ({ stem: `How many mL of the reconstituted ceftriaxone (100 mg/mL) is that?`, correct: mL, places: 1, mode: 'down', unit: 'mL', wrongs: [[mL * 10, 'You slipped a decimal: your answer is 10 times too big.', 'calc'], [(cef * lb) / 100, 'You used the weight in pounds: convert to kg first.', 'conversion'], [mg / 1000, 'You divided by 1,000 instead of the 100 mg/mL concentration.', 'setup']], source: SRC, explain: explain({ da: { factors: [[`${cef} mg`, 'kg'], ['1 kg', '2.2 lb'], `${lb} lb`, ['1 mL', '100 mg']], result: `${fmt(mL, 3)} mL` }, rp: [`100 mg : 1 mL = ${fmt(mg, 3)} mg : x → ${fmt(mL, 3)}`, `Round DOWN: <b>${fmtR(mL, 1, 'down')} mL</b>`] }) }),
      numQ({ stem: `The child’s temperature is 102.4 °F. How many mL of acetaminophen (160 mg/5 mL) should be given?`, correct: apMl, places: 1, mode: 'down', unit: 'mL', wrongs: [[apMg / 160, 'You divided by 160 mg but did not multiply by the 5 mL it comes in.', 'setup'], [(apap * lb * 5) / 160, 'You used the weight in pounds: convert to kg first.', 'conversion'], apMl * 2], source: SRC, explain: explain({ da: { factors: [[`${apap} mg`, 'kg'], ['1 kg', '2.2 lb'], `${lb} lb`, ['5 mL', '160 mg']], result: `${fmt(apMl, 3)} mL` }, rp: [`Dose: 15 × ${fmt(kg, 3)} = ${fmt(apMg, 3)} mg`, `160 mg : 5 mL = ${fmt(apMg, 3)} mg : x → ${fmt(apMl, 3)}`, `Round DOWN: <b>${fmtR(apMl, 1, 'down')} mL</b>`] }) }),
      numQ({ stem: `How many mL of D5 ½NS will the child receive in one 8-hour shift?`, correct: ivRate * 8, places: 0, unit: 'mL', wrongs: [[ivRate * 24, 'You found the 24-hour volume, not one 8-hour shift.', 'misread'], [ivRate / 8, 'You divided by 8 hours instead of multiplying.', 'setup'], [ivRate * 12, 'You used a 12-hour shift: this shift is 8 hours.', 'misread']], source: SRC, explain: explain({ da: { factors: [[`${ivRate} mL`, 'hr'], '8 hr'], result: `${ivRate * 8} mL` } }) }),
    ];
    return { isCase: true, title: `Pediatric ${dx}`, scenario: `${age === 8 ? 'An' : 'A'} ${age}-year-old is admitted with ${dx}. The child weighs <b>${lb} lb</b>. Admission orders:${orderList(orders)}`, parts, source: SRC };
  }

  function chf() {
    const lb = int(150, 240); const furo = pick([20, 40, 80]); const dig = pick([0.125, 0.25]); const k = pick([20, 40]); const restr = pick([1200, 1500, 1800]);
    const orders = [`Daily weight before breakfast`, `Furosemide ${furo} mg IV push now (10 mg/mL)`, `Digoxin ${fmt(dig)} mg p.o. daily (0.25-mg tablets on hand)`, `Potassium chloride ${k} mEq p.o. daily (20 mEq/15 mL)`, `Fluid restriction ${fmt(restr)} mL/day, divided equally over 3 shifts`, `Low-sodium diet`, `Bed rest with bathroom privileges`];
    orders.calcSet = new Set([1, 2, 3, 4]);
    const parts = [
      whichCalc(orders, pick([1, 3])),
      numQ({ stem: 'How many mL of furosemide (10 mg/mL) should be given?', correct: furo / 10, places: 1, unit: 'mL', wrongs: [[10 / furo, `You flipped the ratio: divide ${furo} mg by 10 mg/mL.`, 'setup'], [furo, 'You gave the dose in mg, not mL.', 'misread'], [furo / 100, 'You divided by 100 instead of 10 mg/mL.', 'calc']], source: SRC, explain: explain({ da: { factors: [`${furo} mg`, ['1 mL', '10 mg']], result: `${fmt(furo / 10)} mL` }, rp: [`10 mg : 1 mL = ${furo} mg : x → <b>${fmt(furo / 10)} mL</b>`] }) }),
      numQ({ stem: 'How many digoxin tablets (0.25 mg each) should be given?', correct: dig / 0.25, noRound: true, format: (x) => fmt(x), unit: 'tablet(s)', wrongs: [0.25 / dig === dig / 0.25 ? 2 : [0.25 / dig, 'You flipped the ratio: divide the dose by 0.25 mg per tablet.', 'setup'], dig * 4 * 2, 1.5], source: SRC, explain: explain({ da: { factors: [`${fmt(dig)} mg`, ['1 tab', '0.25 mg']], result: `${fmt(dig / 0.25)} tab` } }) }),
      numQ({ stem: 'How many mL of potassium chloride (20 mEq/15 mL) should be given?', correct: (k * 15) / 20, places: 1, unit: 'mL', wrongs: [[k / 20, 'You counted 15 mL doses, not mL: multiply by 15 mL.', 'setup'], [(k * 20) / 15, 'You flipped the concentration: use 15 mL per 20 mEq.', 'setup'], [k * 15, 'You multiplied by 15 mL but did not divide by 20 mEq.', 'setup']], source: SRC, explain: explain({ da: { factors: [`${k} mEq`, ['15 mL', '20 mEq']], result: `${fmt((k * 15) / 20)} mL` }, rp: [`20 mEq : 15 mL = ${k} mEq : x → <b>${fmt((k * 15) / 20)} mL</b>`] }) }),
      numQ({ stem: 'How many mL of fluid may the patient have each shift?', correct: restr / 3, places: 0, unit: 'mL', wrongs: [[restr / 8, 'You divided by 8 hours: divide by the 3 shifts.', 'setup'], [restr / 24, 'You found mL per hour, not per shift.', 'misread'], [restr / 2, 'You divided by 2: the day has 3 shifts.', 'setup']], calc: `${fmt(restr)} ÷ 3`, source: SRC, explain: explain({ steps: [`${fmt(restr)} mL ÷ 3 shifts = <b>${fmtR(restr / 3, 0)} mL</b> per shift`] }) }),
      numQ({ stem: `The patient weighed ${lb} lb yesterday and ${lb - 4} lb today. How many kilograms were lost?`, correct: 4 / 2.2, places: 1, unit: 'kg', wrongs: [[4 * 2.2, 'You multiplied by 2.2: divide pounds by 2.2 to get kg.', 'conversion'], [4, 'You gave the loss in pounds, not kilograms.', 'misread'], 0.4], source: SRC, explain: explain({ da: { factors: ['4 lb', ['1 kg', '2.2 lb']], result: `${fmtR(4 / 2.2, 1)} kg` } }) }),
    ];
    return { isCase: true, title: 'Congestive heart failure', scenario: `A 72-year-old is admitted with congestive heart failure and shortness of breath. Weight on admission: <b>${lb} lb</b>. Orders:${orderList(orders)}`, parts, source: SRC };
  }

  function dvt() {
    const kg = int(60, 115); const bolus = 80; const inf = 18; const [U, V] = pick([[25000, 250], [25000, 500]]);
    const orders = [`Heparin bolus ${bolus} units/kg IV now (heparin 5,000 units/mL)`, `Heparin infusion ${inf} units/kg/hr (${fmt(U)} units in ${V} mL D5W)`, `aPTT 6 hours after bolus`, `Elevate the affected leg`, `Ambulate as tolerated after 24 hours`];
    orders.calcSet = new Set([0, 1]);
    const bU = bolus * kg; const rateU = inf * kg; const ml = (rateU * V) / U;
    const ml2 = pick([12, 15, 18, 20, 25]);
    const parts = [
      numQ({ stem: 'How many units of heparin are in the bolus?', correct: bU, noRound: true, format: (x) => fmt(Math.round(x)), unit: 'units', wrongs: [[bolus * kg * 2.2, 'You multiplied by 2.2, but the weight is already in kg.', 'conversion'], [bolus * kg / 2.2, 'You divided by 2.2, but the weight is already in kg.', 'conversion'], [bU / 10, 'You slipped a decimal: your answer is 10 times too small.', 'calc']], source: SRC, explain: explain({ da: { factors: [[`${bolus} units`, 'kg'], `${kg} kg`], result: `${fmt(bU)} units` } }) }),
      numQ({ stem: 'How many mL of heparin 5,000 units/mL is the bolus?', correct: bU / 5000, places: 2, unit: 'mL', wrongs: [[5000 / bU, 'You flipped the ratio: divide the units by 5,000 units/mL.', 'setup'], [bU / 500, 'You divided by 500 instead of 5,000 units/mL.', 'calc'], [bU / 50000, 'You divided by 50,000 instead of 5,000 units/mL.', 'calc']], source: SRC, explain: explain({ da: { factors: [[`${bolus} units`, 'kg'], `${kg} kg`, ['1 mL', '5000 units']], result: `${fmtR(bU / 5000, 2)} mL` }, rp: [`5,000 units : 1 mL = ${fmt(bU)} units : x → <b>${fmtR(bU / 5000, 2)} mL</b>`] }) }),
      numQ({ stem: 'What rate (mL/hr) should the infusion pump be set at?', correct: ml, places: 1, unit: 'mL/hr', wrongs: [[rateU / V, `You divided units/hr by ${V} mL instead of by the units per mL.`, 'setup'], (inf * kg * U) / V / 1000, ml * 2], source: SRC, explain: explain({ da: { factors: [[`${inf} units`, 'kg·hr'], `${kg} kg`, [`${V} mL`, `${fmt(U)} units`]], result: `${fmtR(ml, 1)} mL/hr` }, rp: [`${inf} × ${kg} = ${fmt(rateU)} units/hr`, `${fmt(U)} units : ${V} mL = ${fmt(rateU)} units : x → <b>${fmtR(ml, 1)} mL/hr</b>`] }) }),
      numQ({ stem: `After an aPTT result the rate is changed to ${ml2} mL/hr. How many units/hr is the patient now receiving?`, correct: (ml2 * U) / V, places: 0, unit: 'units/hr', wrongs: [(ml2 * V) / U * 1000, [ml2 * 100, `You assumed 100 units/mL: this bag is ${fmt(U / V)} units/mL.`, 'setup'], [(ml2 * U) / V / kg, 'You divided by weight: the question asks units/hr, not units/kg/hr.', 'misread']], source: SRC, explain: explain({ da: { factors: [[`${ml2} mL`, 'hr'], [`${fmt(U)} units`, `${V} mL`]], result: `${fmt((ml2 * U) / V)} units/hr` } }) }),
    ];
    return { isCase: true, title: 'Deep vein thrombosis', scenario: `A 54-year-old with a deep vein thrombosis in the left leg weighs <b>${kg} kg</b>. Orders:${orderList(orders)}`, parts, source: SRC };
  }

  function icu() {
    const lb = int(140, 250); const kg = lb / 2.2; const dopa = pick([3, 5, 8, 10]); const ntg = pick([10, 20, 30]);
    const amp = pick([500, 1000]); const df = pick([10, 15, 20]); const ivpbMin = 30; const bag = 100;
    const orders = [`Dopamine ${dopa} mcg/kg/min IV (400 mg in 250 mL D5W)`, `Nitroglycerin ${ntg} mcg/min IV (50 mg in 250 mL D5W)`, `Ampicillin ${amp} mg IVPB in ${bag} mL NS over ${ivpbMin} minutes every 6 hours`, `Continuous cardiac monitoring`, `Keep NPO`];
    orders.calcSet = new Set([0, 1, 2]);
    const dmlhr = (dopa * kg * 60 * 250) / 400000;
    const nmlhr = (ntg * 60 * 250) / 50000;
    const gtt = (bag * df) / ivpbMin;
    const parts = [
      numQ({ stem: `Weight in kg?`, correct: kg, places: 1, unit: 'kg', wrongs: [[lb * 2.2, 'You multiplied by 2.2: divide pounds by 2.2 to get kg.', 'conversion'], [lb / 2, 'You divided by 2 instead of 2.2 lb per kg.', 'conversion'], kg + 2], source: SRC, explain: explain({ da: { factors: [`${lb} lb`, ['1 kg', '2.2 lb']], result: `${fmtR(kg, 1)} kg` } }) }),
      numQ({ stem: 'Dopamine pump rate in mL/hr?', correct: dmlhr, places: 1, unit: 'mL/hr', wrongs: [[(dopa * lb * 60 * 250) / 400000, 'You used the weight in pounds: convert to kg first.', 'conversion'], [(dopa * kg * 250) / 400000, 'You left out × 60 min/hr, so this is mL per minute.', 'conversion'], [dmlhr * 1000 / 100, 'You slipped a decimal: your answer is 10 times too big.', 'calc']], source: SRC, explain: explain({ da: { factors: [[`${dopa} mcg`, 'kg·min'], ['1 kg', '2.2 lb'], `${lb} lb`, ['60 min', '1 hr'], ['1 mg', '1000 mcg'], ['250 mL', '400 mg']], result: `${fmtR(dmlhr, 1)} mL/hr` } }) }),
      numQ({ stem: 'Nitroglycerin pump rate in mL/hr?', correct: nmlhr, places: 1, unit: 'mL/hr', wrongs: [[(ntg * 250) / 50000, 'You left out × 60 min/hr, so this is mL per minute.', 'conversion'], [(ntg * 60 * 250) / 50, 'You did not change 50 mg to 50,000 mcg.', 'conversion'], nmlhr * 2], source: SRC, explain: explain({ da: { factors: [[`${ntg} mcg`, 'min'], ['60 min', '1 hr'], ['1 mg', '1000 mcg'], ['250 mL', '50 mg']], result: `${fmtR(nmlhr, 1)} mL/hr` }, rp: [`50 mg/250 mL = 200 mcg/mL`, `${ntg} × 60 = ${ntg * 60} mcg/hr ÷ 200 = <b>${fmtR(nmlhr, 1)} mL/hr</b>`] }) }),
      numQ({ stem: `If the ampicillin piggyback runs by gravity with ${df} gtts/mL tubing, what is the drip rate?`, correct: gtt, places: 0, unit: 'gtts/min', wrongs: [[bag / ivpbMin, `You found mL/min: multiply by the ${df} gtts/mL drop factor.`, 'setup'], [(bag * df) / 60, `You divided by 60 minutes, but it runs over ${ivpbMin} minutes.`, 'setup'], [(bag / ivpbMin) * 60, 'You found the pump rate in mL/hr, not gtts/min.', 'misread']], source: SRC, explain: explain({ da: { factors: [[`${bag} mL`, `${ivpbMin} min`], [`${df} gtts`, '1 mL']], result: `${fmtR(gtt, 0)} gtts/min` } }) }),
      numQ({ stem: 'If the ampicillin piggyback runs on a pump instead, what mL/hr should be set?', correct: (bag / ivpbMin) * 60, places: 0, unit: 'mL/hr', wrongs: [[bag / ivpbMin, 'You found mL per minute: multiply by 60 min/hr.', 'conversion'], [bag, `You gave the bag volume, but it runs over ${ivpbMin} minutes, not an hour.`, 'setup'], [(bag * df) / ivpbMin, 'You found the drip rate in gtts/min, not mL/hr.', 'misread']], source: SRC, explain: explain({ da: { factors: [[`${bag} mL`, `${ivpbMin} min`], ['60 min', '1 hr']], result: `${(bag / ivpbMin) * 60} mL/hr` } }) }),
    ];
    return { isCase: true, title: 'Cardiac ICU', scenario: `A 61-year-old in cardiogenic shock is transferred to the cardiac ICU. Weight: <b>${lb} lb</b>. Orders:${orderList(orders)}`, parts, source: SRC };
  }

  function postop() {
    const morph = pick([2, 4, 6]); const cefG = pick([1, 2]); const lr = pick([1000]); const hrs = pick([8, 10, 12]); const df = pick([15, 20]); const enox = pick([30, 40]);
    const orders = [`Morphine ${morph} mg IV every 2 hours as needed for pain (morphine 10 mg/mL)`, `Cefazolin ${cefG} g IVPB in 50 mL NS over 30 minutes every 8 hours × 3 doses`, `Lactated Ringer’s ${lr} mL over ${hrs} hours (gravity, ${df} gtts/mL tubing)`, `Enoxaparin ${enox} mg subcut every 12 hours (prefilled syringe 40 mg/0.4 mL)`, `Physical therapy evaluation`, `Incentive spirometer 10 times per hour while awake`];
    orders.calcSet = new Set(enox === 40 ? [0, 1, 2] : [0, 1, 2, 3]);
    const gtt = (lr * df) / (hrs * 60);
    const parts = [
      whichCalc(orders, pick(enox === 40 ? [0, 2] : [0, 2, 3])),
      numQ({ stem: 'How many mL of morphine should be given?', correct: morph / 10, places: 1, unit: 'mL', wrongs: [[10 / morph, `You flipped the ratio: divide ${morph} mg by 10 mg/mL.`, 'setup'], [morph, 'You gave the dose in mg, not mL.', 'misread'], [morph / 100, 'You divided by 100 instead of 10 mg/mL.', 'calc']], source: SRC, explain: explain({ da: { factors: [`${morph} mg`, ['1 mL', '10 mg']], result: `${fmt(morph / 10)} mL` } }) }),
      numQ({ stem: 'Cefazolin piggyback pump rate (mL/hr)?', correct: 100, places: 0, unit: 'mL/hr', wrongs: [[50 / 30, 'You found mL per minute: multiply by 60 min/hr.', 'conversion'], [50, 'You gave the bag volume, but it runs over 30 minutes, not an hour.', 'setup'], 200], source: SRC, explain: explain({ da: { factors: [['50 mL', '30 min'], ['60 min', '1 hr']], result: '100 mL/hr' } }) }),
      numQ({ stem: 'Lactated Ringer’s drip rate (gtts/min)?', correct: gtt, places: 0, unit: 'gtts/min', wrongs: [[lr / (hrs * 60), `You found mL/min: multiply by the ${df} gtts/mL drop factor.`, 'setup'], [(lr * df) / hrs, 'You left out ÷ 60 min/hr, so this is gtts per hour.', 'conversion'], [lr / hrs, 'You found mL/hr, not gtts/min.', 'misread']], source: SRC, explain: explain({ da: { factors: [[`${lr} mL`, `${hrs} hr`], ['1 hr', '60 min'], [`${df} gtts`, '1 mL']], result: `${fmtR(gtt, 0)} gtts/min` } }) }),
      numQ({ stem: 'How many mL of enoxaparin (40 mg/0.4 mL) should be given? (Expel any extra from the syringe.)', correct: (enox * 0.4) / 40, places: 1, unit: 'mL', wrongs: [[enox / 40, 'You treated the syringe as 1 mL: 40 mg is in 0.4 mL.', 'setup'], [enox * 0.4, 'You multiplied by 0.4 mL but did not divide by 40 mg.', 'setup'], [(40 * 0.4) / enox, 'You flipped the ratio: dose ÷ 40 mg × 0.4 mL.', 'setup']], source: SRC, explain: explain({ da: { factors: [`${enox} mg`, ['0.4 mL', '40 mg']], result: `${fmt((enox * 0.4) / 40)} mL` } }) }),
      numQ({ stem: 'How many total grams of cefazolin will the patient receive for the full order?', correct: cefG * 3, noRound: true, format: (x) => fmt(x), unit: 'g', wrongs: [[cefG, 'You gave one dose: the order is for 3 doses.', 'misread'], [cefG * 8, 'You multiplied by 8 hours: multiply by the 3 doses.', 'setup'], cefG * 9], calc: `${cefG} × 3`, source: SRC, explain: explain({ steps: [`${cefG} g × 3 doses = <b>${cefG * 3} g</b>`] }) }),
    ];
    return { isCase: true, title: 'Total hip replacement', scenario: `A 68-year-old is recovering after a right total hip replacement. Post-op orders:${orderList(orders)}`, parts, source: SRC };
  }

  MM.registerTopic({ id: 'cases', name: 'Case Studies', category: 'dosage', practiceOnly: true, sources: SRC, gens: [pediatric, chf, dvt, icu, postop] });
})(window.MM);
