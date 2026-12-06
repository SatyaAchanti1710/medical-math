/* Drug dosages & IV solutions; prescriptions/abbreviations, oral, injections, weight-based/BSA, IV rates, critical-care drips */
(function (MM) {
  'use strict';
  const { int, pick, step, chance, shuffle, fmt, fmtR, roundTo, numQ, textQ, explain, K } = MM;

  /* ================= Abbreviations & prescriptions ================= */
  const SRC_RX = 'Simmers 6:2 · Rewald Ch 7 · Craig Ch 4';
  const LATIN = [
    ['a.c.', 'before meals'], ['p.c.', 'after meals'], ['b.i.d.', 'twice a day'], ['t.i.d.', 'three times a day'], ['q.i.d.', 'four times a day'], ['h.s.', 'at bedtime'], ['p.r.n.', 'as needed'], ['stat', 'immediately'], ['q4h', 'every 4 hours'], ['p.o.', 'by mouth'], ['NPO', 'nothing by mouth'],
    ['a.d.', 'right ear'], ['a.s.', 'left ear'], ['a.u.', 'both ears'], ['o.d.', 'right eye'], ['o.s.', 'left eye'], ['o.u.', 'both eyes'], ['p.r.', 'by rectum'], ['IM', 'intramuscular'], ['IVPB', 'IV piggyback'], ['IVP', 'IV push'], ['SL', 'sublingual (under the tongue)'],
    ['gtt', 'drop'], ['susp.', 'suspension'], ['supp.', 'suppository'], ['ung.', 'ointment'], ['q.s.', 'a sufficient quantity'], ['aa', 'of each'], ['ad', 'up to'], ['disp.', 'dispense'], ['non rep.', 'do not repeat (no refills)'], ['ut. dict.', 'as directed'], ['ss', 'one-half'], ['ad lib.', 'as desired'], ['DC', 'discontinue'], ['NKA', 'no known allergies'],
  ];
  function abbrevMeaning() {
    const pool = (MM.ABBREVIATIONS && MM.ABBREVIATIONS.length && chance(0.6)) ? MM.ABBREVIATIONS.filter((a) => a.meaning.length < 60) : null;
    if (pool) {
      const a = pick(pool);
      const same = pool.filter((b) => b.group === a.group && b.meaning !== a.meaning);
      const wrongs = MM.sample(same.length >= 3 ? same : pool.filter((b) => b.meaning !== a.meaning), 6).map((b) => [b.meaning, `That is what ${b.abbr} means.`, 'misread']);
      const reverse = chance(0.3);
      if (reverse) {
        const wa = MM.sample(same.length >= 3 ? same : pool, 6).filter((b) => b.abbr !== a.abbr).map((b) => [b.abbr, `${b.abbr} means ${b.meaning}.`, 'misread']);
        return textQ({ stem: `Which abbreviation means “<b>${a.meaning}</b>”?`, correct: a.abbr, wrongs: wa, source: 'Simmers 6:2', noRound: true, explain: explain({ steps: [`<b>${a.abbr}</b> = ${a.meaning}.`] }) });
      }
      return textQ({ stem: `What does the abbreviation <b>${a.abbr}</b> mean?`, correct: a.meaning, wrongs, source: 'Simmers 6:2', noRound: true, explain: explain({ steps: [`<b>${a.abbr}</b> = ${a.meaning}.`] }) });
    }
    const [ab, m] = pick(LATIN);
    return textQ({ stem: `On a prescription, what does <b>${ab}</b> mean?`, correct: m, wrongs: MM.sample(LATIN.filter((x) => x[1] !== m), 5).map((x) => [x[1], `That is what ${x[0]} means.`, 'misread']), source: 'Rewald Ch 7 · Craig Ch 4', noRound: true, explain: explain({ steps: [`<b>${ab}</b> = ${m}.`] }) });
  }
  function doNotUse() {
    if (!MM.DO_NOT_USE || !MM.DO_NOT_USE.length) return null;
    const d = pick(MM.DO_NOT_USE);
    const others = MM.DO_NOT_USE.filter((x) => x !== d).map((x) => [x.use, `That is what to write instead of “${x.abbr}”.`, 'misread']);
    return textQ({ stem: `“${d.abbr}” is on the Joint Commission <b>Do Not Use</b> list. ${d.problem}. What should be written instead?`, correct: d.use, wrongs: MM.sample(others, 5), source: 'Simmers 6:2', noRound: true, explain: explain({ steps: [`<b>${d.use}</b>.`, `Problem with “${d.abbr}”: ${d.problem}.`] }) });
  }
  const SIG_FORMS = [['tab', 'tablet'], ['cap', 'capsule'], ['gtts', 'drops'], ['tsp', 'teaspoonful']];
  const SIG_ROUTES = [['p.o.', 'by mouth'], ['o.d.', 'in the right eye'], ['o.s.', 'in the left eye'], ['o.u.', 'in both eyes'], ['a.d.', 'in the right ear'], ['a.s.', 'in the left ear'], ['a.u.', 'in both ears']];
  const SIG_FREQ = [['b.i.d.', 'twice a day'], ['t.i.d.', 'three times a day'], ['q.i.d.', 'four times a day'], ['q6h', 'every 6 hours'], ['h.s.', 'at bedtime'], ['a.c.', 'before meals'], ['q4h p.r.n.', 'every 4 hours as needed']];
  const NUMS = [['i', 'one'], ['ii', 'two'], ['iii', 'three'], ['ss', 'one-half'], ['iss', 'one and one-half']];
  function sig() {
    const form = pick(SIG_FORMS);
    const route = form[0] === 'gtts' ? pick(SIG_ROUTES.slice(1)) : SIG_ROUTES[0];
    const freq = pick(SIG_FREQ);
    const n = form[0] === 'gtts' ? pick(NUMS.slice(0, 3)) : pick(NUMS);
    const verb = form[0] === 'gtts' ? 'Instill' : 'Take';
    const mk = (nn, ff, rr, qq) => `${verb} ${nn[1]} ${ff[1]}${nn[0] === 'i' || nn[0] === 'ss' ? '' : 's'} ${rr[1]} ${qq[1]}`.replace('dropss', 'drops').replace(/^(\w+) one drops/, '$1 one drop');
    const correct = mk(n, form, route, freq);
    const wr = [];
    const sw = (nn, rr, qq) => { const p = []; if (nn !== n) p.push(`${n[0]} means ${n[1]}`); if (rr !== route) p.push(`${route[0]} means ${route[1]}`); if (qq !== freq) p.push(`${freq[0]} means ${freq[1]}`); return p.length ? [mk(nn, form, rr, qq), `Check it: ${p.join('; ')}.`, 'misread'] : null; };
    const otherRoute = form[0] === 'gtts' ? pick(SIG_ROUTES.slice(1).filter((r) => r !== route)) : route;
    if (otherRoute !== route) wr.push(sw(n, otherRoute, freq));
    wr.push(sw(n, route, pick(SIG_FREQ.filter((f) => f !== freq))));
    wr.push(sw(pick(NUMS.filter((x) => x !== n && (form[0] !== 'gtts' || NUMS.indexOf(x) < 3))), route, freq));
    for (let i = 0; i < 12; i++) wr.push(sw(pick(NUMS.slice(0, form[0] === 'gtts' ? 3 : 5)), form[0] === 'gtts' ? pick(SIG_ROUTES.slice(1)) : route, pick(SIG_FREQ)));
    return textQ({ stem: `Translate the directions (sig): <b>${n[0]} ${form[0]} ${route[0]} ${freq[0]}</b>`, correct, wrongs: wr, source: 'Rewald Ch 7 · Simmers 6:2', noRound: true, explain: explain({ steps: [`${n[0]} = ${n[1]}; ${form[0]} = ${form[1]}; ${route[0]} = ${route[1]}; ${freq[0]} = ${freq[1]}.`, `<b>${correct}</b>`] }) });
  }
  const FREQ_N = [['b.i.d.', 2], ['t.i.d.', 3], ['q.i.d.', 4], ['q4h', 6], ['q6h', 4], ['q8h', 3], ['q12h', 2], ['daily', 1]];
  function quantity() {
    if (chance(0.4)) { // liquid
      const tsp = pick([1, 1.5, 2, 0.5]); const [fr, per] = pick(FREQ_N.slice(0, 7)); const days = pick([5, 7, 10, 14]);
      const v = tsp * 5 * per * days;
      return numQ({ stem: `Rx: amoxicillin suspension, ${fmt(tsp)} tsp p.o. ${fr} × ${days} days. How many mL should be dispensed?`, correct: v, noRound: true, format: (x) => fmt(x), unit: 'mL', wrongs: [[tsp * per * days, 'You counted teaspoons, not mL. Multiply by 5 mL per tsp.', 'conversion'], [tsp * 15 * per * days, 'You used 15 mL per tsp; that is a tablespoon. 1 tsp = 5 mL.', 'conversion'], [tsp * 5 * days, `You left out the ${per} doses per day.`, 'misread'], [tsp * 5 * (per + 1) * days, `You used ${per + 1} doses per day; ${fr} is ${per}.`, 'misread']], source: 'Rewald Ch 7', explain: explain({ da: { factors: [[`${fmt(tsp)} tsp`, 'dose'], ['5 mL', '1 tsp'], [`${per} doses`, 'day'], `${days} days`], result: `${fmt(v)} mL` }, rp: [`Per dose: ${fmt(tsp)} tsp × 5 = ${fmt(tsp * 5)} mL`, `${fmt(tsp * 5)} mL × ${per} doses/day × ${days} days = <b>${fmt(v)} mL</b>`] }) });
    }
    const prn = chance(0.35);
    if (prn) {
      const lo = 1, hi = 2; const qlo = pick([4, 6]); const qhi = qlo + 2; const days = pick([5, 7, 10]);
      const v = hi * (24 / qlo) * days;
      return numQ({ stem: `Rx: ${lo}–${hi} tabs p.o. q${qlo}–${qhi}h p.r.n. pain × ${days} days. Dispense enough for the maximum use. How many tablets?`, correct: v, noRound: true, format: (x) => fmt(x), unit: 'tablets', wrongs: [[lo * (24 / qhi) * days, `You used the minimum (${lo} tab every ${qhi} hr). Dispense for the maximum use.`, 'misread'], [hi * (24 / qhi) * days, `You used every ${qhi} hr; every ${qlo} hr gives more doses per day.`, 'misread'], [lo * (24 / qlo) * days, `You used ${lo} tab per dose; the maximum is ${hi}.`, 'misread'], [hi * days, `You left out the doses per day: 24 ÷ ${qlo} = ${24 / qlo}.`, 'misread']], calc: `${hi} × 24 ÷ ${qlo} × ${days}`, source: 'Rewald Ch 7', explain: explain({ steps: ['For a range, use the MAXIMUM units per dose and the MAXIMUM doses per day.', `Max per dose = ${hi}; most frequent = every ${qlo} hr → ${24 / qlo} doses/day.`, `${hi} × ${24 / qlo} × ${days} = <b>${v} tablets</b>`] }) });
    }
    const n = pick([1, 2]); const [fr, per] = pick(FREQ_N); const days = pick([7, 10, 14, 30, 90]);
    const v = n * per * days;
    return numQ({ stem: `Rx: ${n === 1 ? 'i' : 'ii'} tab p.o. ${fr} × ${days} days. How many tablets should be dispensed?`, correct: v, noRound: true, format: (x) => fmt(x), unit: 'tablets', wrongs: [[n * days, `You left out the ${per} doses per day.`, 'misread'], [per * days, `You left out the ${n} tablets per dose.`, 'misread'], [n * per * (days - 1), `You counted ${days - 1} days instead of ${days}.`, 'calc'], [n * (per + 1) * days, `You used ${per + 1} doses per day; ${fr} is ${per}.`, 'misread']], calc: `${n} × ${per} × ${days}`, source: 'Rewald Ch 7 · Simmers 13:1', explain: explain({ steps: [`${fr} = ${per} dose(s) per day.`, `${n} tab × ${per} doses/day × ${days} days = <b>${v} tablets</b>`] }) });
  }
  function daysSupply() {
    if (chance(0.5)) {
      const n = pick([1, 2]); const [fr, per] = pick(FREQ_N.slice(0, 7)); const qty = pick([30, 45, 60, 90, 100, 120]);
      const v = qty / (n * per);
      return numQ({ stem: `A patient receives #${qty} tablets with directions “${n === 1 ? 'i' : 'ii'} tab p.o. ${fr.replace(/\.$/, '')}.” How many days will the supply last? (Whole days only; round down.)`, correct: v, places: 0, mode: 'down', roundOverride: '', unit: 'days', wrongs: [[qty / per, `You left out the ${n} tablets per dose.`, 'misread'], [qty / n, `You found doses, not days. Also divide by ${per} doses per day.`, 'misread'], [qty * n / per, `You multiplied by the ${n} tablets per dose instead of dividing.`, 'setup'], [v + 1, 'One day too many. Round down: a partial day does not count.', 'rounding']], calc: `${qty} ÷ ${n} ÷ ${per}`, source: 'Rewald Ch 7', explain: explain({ steps: [`Tablets per day = ${n} × ${per} = ${n * per}.`, `${qty} ÷ ${n * per} = ${fmt(v, 2)} → <b>${Math.floor(v)} days</b> (a partial day cannot be counted).`] }) });
    }
    const mL = pick([100, 150, 200, 240, 480]); const tsp = pick([1, 2, 1.5]); const [fr, per] = pick(FREQ_N.slice(0, 3));
    const v = mL / (tsp * 5 * per);
    return numQ({ stem: `A bottle holds ${mL} mL of suspension. Directions: ${fmt(tsp)} tsp p.o. ${fr.replace(/\.$/, '')}. How many full days will the bottle last? (Round down.)`, correct: v, places: 0, mode: 'down', roundOverride: '', unit: 'days', wrongs: [[mL / (tsp * per), 'You treated teaspoons as mL. Multiply by 5 mL per tsp.', 'conversion'], [mL / (tsp * 5), `You found doses, not days. Also divide by ${per} doses per day.`, 'misread'], [mL / (tsp * 15 * per), 'You used 15 mL per tsp; that is a tablespoon. 1 tsp = 5 mL.', 'conversion'], [v + 1, 'One day too many. Round down: a partial day does not count.', 'rounding']], calc: `${mL} ÷ ${fmt(tsp)} ÷ 5 ÷ ${per}`, source: 'Rewald Ch 7', explain: explain({ steps: [`Per day: ${fmt(tsp)} tsp × 5 mL × ${per} = ${fmt(tsp * 5 * per)} mL/day.`, `${mL} ÷ ${fmt(tsp * 5 * per)} = ${fmt(v, 2)} → <b>${Math.floor(v)} days</b>`] }) });
  }
  const LAST = ['Doolittle', 'Martinez', 'Nguyen', 'Brooks', 'Kapoor', 'Okafor', 'Reyes', 'Lindqvist', 'Tanaka', 'Hughes'];
  const deaCheck = (d) => ((d[0] + d[2] + d[4]) + 2 * (d[1] + d[3] + d[5])) % 10;
  function dea() {
    const last = pick(LAST);
    const mkDigits = () => Array.from({ length: 6 }, () => int(0, 9));
    const d = mkDigits();
    const cd = deaCheck(d);
    const first = pick(['A', 'B', 'F']);
    const good = `${first}${last[0]}${d.join('')}${cd}`;
    if (chance(0.5)) {
      const s1 = d[0] + d[2] + d[4], s2 = d[1] + d[3] + d[5];
      return numQ({ stem: `Dr. ${last}'s DEA number begins <b>${first}${last[0]}${d.join('')}_</b>. What must the final check digit be for the number to be valid?`, correct: cd === 0 ? 10 : cd, noRound: true, format: (x) => String(Math.round(x) % 10), wrongs: [[(s1 + s2) % 10 || 10, 'You forgot to double the sum of the 2nd, 4th and 6th digits.', 'setup'], [(2 * s1 + s2) % 10 || 10, 'You doubled the 1st, 3rd, 5th digits; double the 2nd, 4th, 6th instead.', 'setup'], [(s1 * 2) % 10 || 10, 'You doubled the 1st, 3rd, 5th digits and left out the 2nd, 4th, 6th.', 'setup'], [(cd + 1) % 10 || 10, 'Off by one. Recheck your addition.', 'calc'], [(cd + 9) % 10 || 10, 'Off by one. Recheck your addition.', 'calc']], source: 'Rewald Ch 7',
        explain: explain({ steps: [`Add the 1st, 3rd, 5th digits: ${d[0]} + ${d[2]} + ${d[4]} = ${s1}.`, `Add the 2nd, 4th, 6th digits: ${d[1]} + ${d[3]} + ${d[5]} = ${s2}; double it: ${2 * s2}.`, `${s1} + ${2 * s2} = ${s1 + 2 * s2}. The last digit, <b>${cd}</b>, is the check digit.`] }) });
    }
    const bads = [];
    const b1 = d.slice(); b1[5] = (b1[5] + 1) % 10; bads.push([`${first}${last[0]}${d.join('')}${(cd + 1) % 10}`, `The check digit is wrong: the checksum ends in ${cd}.`, 'calc']);
    bads.push([`${first}${pick(LAST.filter((l) => l[0] !== last[0]))[0]}${d.join('')}${cd}`, `The 2nd letter must be ${last[0]}, the first letter of the last name.`, 'misread']);
    const d2 = d.slice(); [d2[0], d2[1]] = [d2[1], d2[0]]; if (deaCheck(d2) !== cd) bads.push([`${first}${last[0]}${d2.join('')}${cd}`, `Two digits are swapped, so the checksum ends in ${deaCheck(d2)}, not ${cd}.`, 'calc']);
    bads.push([`${first}${last[0]}${d.join('')}${(cd + 5) % 10}`, `The check digit is wrong: the checksum ends in ${cd}.`, 'calc']);
    return textQ({ stem: `Which DEA number could be valid for <b>Dr. ${last}</b>?`, correct: good, wrongs: bads, source: 'Rewald Ch 7', noRound: true,
      explain: explain({ steps: ['The 2nd letter must be the first letter of the prescriber’s LAST name.', 'Checksum: (1st + 3rd + 5th digits) + 2 × (2nd + 4th + 6th digits); the last digit of that total must equal the 7th digit.', `${good}: (${d[0]}+${d[2]}+${d[4]}) + 2×(${d[1]}+${d[3]}+${d[5]}) = ${d[0] + d[2] + d[4] + 2 * (d[1] + d[3] + d[5])} → ends in ${cd} ✓`] }) });
  }
  function dosesPerDay() {
    const [fr, per] = pick([['q4h', 6], ['q6h', 4], ['q8h', 3], ['q12h', 2], ['q3h', 8], ['q2h', 12], ['t.i.d.', 3], ['q.i.d.', 4]]);
    return numQ({ stem: `How many doses per day are given for an order written <b>${fr}</b> (around the clock)?`, correct: per, noRound: true, format: (x) => fmt(Math.round(x)), unit: 'doses', wrongs: [per + 1, per - 1, per * 2, fr.startsWith('q') ? [Number(fr.replace(/\D/g, '')), `You used the interval itself. Divide 24 hours by ${fr.replace(/\D/g, '')}.`, 'setup'] : per + 2], calc: fr.startsWith('q') ? `24 ÷ ${fr.replace(/\D/g, '')}` : undefined, source: 'Rewald Ch 7', explain: explain({ steps: [fr.startsWith('q') ? `24 hours ÷ ${fr.replace(/\D/g, '')} hours = <b>${per}</b> doses.` : `${fr} = <b>${per}</b> times a day.`] }) });
  }
  MM.registerTopic({ id: 'rx', name: 'Abbreviations & Prescriptions', category: 'dosage', sources: SRC_RX, gens: [abbrevMeaning, abbrevMeaning, doNotUse, sig, quantity, quantity, daysSupply, dea, dosesPerDay] });

  /* ================= Oral doses ================= */
  const SRC_ORAL = 'Craig Ch 4 · Rewald Ch 9–10';
  const TABS = [['metoprolol', [25, 50, 100]], ['furosemide', [20, 40, 80]], ['lisinopril', [5, 10, 20]], ['atenolol', [25, 50]], ['acetaminophen', [325, 500]], ['prednisone', [5, 10, 20]], ['hydrochlorothiazide', [12.5, 25, 50]], ['allopurinol', [100, 300]], ['digoxin', [0.125, 0.25]], ['levothyroxine', [0.025, 0.05, 0.1]], ['ibuprofen', [200, 400, 600]], ['cimetidine', [200, 300, 400]], ['diazepam', [2, 5, 10]], ['sertraline', [25, 50, 100]]];
  const tabDA = (dose, du, conv, S, su, v) => ({ factors: [`${fmt(dose)} ${du}`].concat(conv ? [conv] : []).concat([['1 tab', `${fmt(S)} ${su}`]]), result: `${fmt(v)} tab` });
  function tabletsSame() {
    const [drug, ss] = pick(TABS); const S = pick(ss); const mult = pick([0.5, 1, 1.5, 2, 2, 3]);
    const dose = S * mult;
    return numQ({ stem: `Order: ${drug} ${fmt(dose)} mg p.o. daily. Available: ${drug} ${fmt(S)}-mg scored tablets. How many tablets should be given?`, correct: mult, noRound: true, format: (x) => fmt(x), unit: 'tablet(s)', wrongs: [[S / dose, 'You flipped D/H: divide what is ordered by what you have.', 'setup'], mult * 2, mult + 1, mult / 2], source: SRC_ORAL,
      explain: explain({ da: tabDA(dose, 'mg', null, S, 'mg', mult), rp: [`${fmt(S)} mg : 1 tab = ${fmt(dose)} mg : x tab`, `x = ${fmt(dose)} ÷ ${fmt(S)} = <b>${fmt(mult)} tablet(s)</b>`], note: mult > 2 ? 'Craig: if more than 2 tablets are needed, re-check the math and consider asking the pharmacy for a different strength.' : null }) });
  }
  function tabletsConvert() {
    const k = pick(['g', 'mcg', 'gr']);
    if (k === 'g') { const S = pick([250, 500, 125]); const mult = pick([0.5, 1, 2]); const dose = (S * mult) / 1000; return numQ({ stem: `Order: amoxicillin ${fmt(dose)} g p.o. q8h. Available: ${S}-mg ${mult === 0.5 ? 'scored tablets' : 'capsules'}. How many should be given per dose?`, correct: mult, noRound: true, format: (x) => fmt(x), unit: mult === 0.5 ? 'tablet' : 'capsule(s)', wrongs: [[dose / S, `You skipped g to mg. ${fmt(dose)} g = ${fmt(dose * 1000)} mg.`, 'conversion'], [mult * 10, 'Off by a factor of 10. 1 g = 1000 mg.', 'conversion'], mult * 2, S / (dose * 1000) * 4], source: 'Craig Ch 4', explain: explain({ da: tabDA(dose, 'g', ['1000 mg', '1 g'], S, 'mg', mult), rp: [`Convert first: ${fmt(dose)} g = ${fmt(dose * 1000)} mg`, `${S} mg : 1 = ${fmt(dose * 1000)} mg : x → x = <b>${fmt(mult)}</b>`] }) }); }
    if (k === 'mcg') { const S = pick([0.125, 0.25, 0.05, 0.1, 0.5]); const mult = pick([0.5, 1, 2]); const dose = S * mult * 1000; return numQ({ stem: `Order: ${S < 0.2 ? 'levothyroxine' : 'digoxin'} ${fmt(dose)} mcg p.o. daily. Available: ${fmt(S)}-mg scored tablets. How many tablets?`, correct: mult, noRound: true, format: (x) => fmt(x), unit: 'tablet(s)', wrongs: [[dose / S, `You skipped mcg to mg. ${fmt(dose)} mcg = ${fmt(dose / 1000)} mg.`, 'conversion'], [mult * 10, 'Off by a factor of 10. 1 mg = 1000 mcg.', 'conversion'], mult * 4, [mult / 10, 'Off by a factor of 10. 1 mg = 1000 mcg.', 'conversion']], source: 'Craig Ch 4 · Rewald Ch 4, 10', explain: explain({ da: tabDA(dose, 'mcg', ['1 mg', '1000 mcg'], S, 'mg', mult), rp: [`Convert first: ${fmt(dose)} mcg = ${fmt(dose / 1000)} mg`, `${fmt(S)} mg : 1 tab = ${fmt(dose / 1000)} mg : x → x = <b>${fmt(mult)}</b>`] }) }); }
    const book = pick([{ f: 60, src: 'Craig Ch 4' }, { f: 65, src: 'Rewald Ch 5, 10' }]);
    const [gr, grStr] = pick([[10, 'x'], [5, 'v'], [1, 'i'], [0.5, 'ss']]);
    const S = book.f === 65 ? pick([325, 65, 32.5]) : pick([300, 60, 30, 325]);
    const v = (gr * book.f) / S;
    return numQ({ stem: `Order: aspirin gr ${grStr} p.o. Available: ${fmt(S)}-mg tablets. How many tablets? (Use 1 gr = ${book.f} mg.)`, correct: v, places: 1, unit: 'tablet(s)', wrongs: [[gr / S, `You skipped grains to mg. Multiply by ${book.f} mg per gr first.`, 'conversion'], [(gr * (book.f === 60 ? 65 : 60)) / S, `You used 1 gr = ${book.f === 60 ? 65 : 60} mg; this question uses ${book.f} mg.`, 'conversion'], [S / (gr * book.f), 'You flipped D/H: divide what is ordered by what you have.', 'setup'], v * 2], source: book.src, explain: explain({ da: { factors: [`${fmt(gr)} gr`, [`${book.f} mg`, '1 gr'], ['1 tab', `${fmt(S)} mg`]], result: `${fmtR(v, 1)} tab` }, rp: [`gr ${grStr} = ${fmt(gr)} × ${book.f} = ${fmt(gr * book.f)} mg`, `${fmt(S)} mg : 1 tab = ${fmt(gr * book.f)} mg : x → x = <b>${fmtR(v, 1)}</b>`], note: 'If the answer is not a whole or half tablet (e.g., 1.8), a nurse would give the nearest measurable amount; Craig rounds 1.8 caplets to 2.' }) });
  }
  const LIQ = [['amoxicillin', 125, 5], ['amoxicillin', 250, 5], ['amoxicillin', 400, 5], ['acetaminophen', 160, 5], ['ibuprofen', 100, 5], ['cephalexin', 250, 5], ['furosemide', 10, 1], ['prednisolone', 15, 5], ['phenytoin', 125, 5], ['cetirizine', 5, 5], ['potassium chloride', 20, 15], ['erythromycin', 200, 5], ['lactulose', 10, 15]];
  function liquid() {
    const [drug, C, V] = pick(LIQ);
    const unit = drug === 'potassium chloride' ? 'mEq' : drug === 'lactulose' ? 'g' : 'mg';
    const dose = C * pick([0.5, 0.75, 1, 1.25, 1.5, 2, 2.4, 3, 0.6, 1.8]);
    const v = (dose * V) / C;
    const asTsp = V === 5 && chance(0.25) && Number.isInteger(v / 5 * 2);
    if (asTsp) {
      const t = v / 5;
      return numQ({ stem: `Order: ${drug} ${fmt(dose)} ${unit} p.o. Available: ${drug} ${C} ${unit}/${V} mL. How many teaspoons should be given?`, correct: t, noRound: true, format: (x) => fmt(x), unit: 'tsp', wrongs: [[v, 'You stopped at mL. Divide by 5 mL per tsp.', 'misread'], dose / C, t * 3, [t / 3, 'You divided by 15 mL; that is a tablespoon. 1 tsp = 5 mL.', 'conversion']], source: SRC_ORAL, explain: explain({ da: { factors: [`${fmt(dose)} ${unit}`, [`${V} mL`, `${C} ${unit}`], ['1 tsp', '5 mL']], result: `${fmt(t)} tsp` }, rp: [`${C} ${unit} : ${V} mL = ${fmt(dose)} ${unit} : x mL → x = ${fmt(v)} mL`, `5 mL : 1 tsp = ${fmt(v)} mL : x tsp → <b>${fmt(t)} tsp</b>`] }) });
    }
    return numQ({ stem: `Order: ${drug} ${fmt(dose)} ${unit} p.o. Available: ${drug} ${C} ${unit}/${V} mL. How many mL should be given?`, correct: v, places: 1, unit: 'mL', wrongs: [[dose / C, `You left out the volume: the label is per ${V} mL.`, 'setup'], [(C * V) / dose, 'You flipped D/H: divide what is ordered by what you have.', 'setup'], dose * V * C / 100, v * 2], source: SRC_ORAL,
      explain: explain({ da: { factors: [`${fmt(dose)} ${unit}`, [`${V} mL`, `${C} ${unit}`]], result: `${fmtR(v, 1)} mL` }, rp: [`${C} ${unit} : ${V} mL = ${fmt(dose)} ${unit} : x mL`, `${C}x = ${fmt(dose * V)} → x = <b>${fmtR(v, 1)} mL</b>`], note: V !== 1 ? `Don’t forget the volume: the label is per ${V} mL, not per 1 mL.` : null }) });
  }
  function divided() {
    const [drug, ss] = pick([['cimetidine', [200, 300, 400]], ['bupropion SR', [150]], ['niacin', [500]], ['ranitidine', [150, 300]], ['metformin', [500, 1000]]]);
    const S = pick(ss); const n = pick([2, 3, 4]); const per = pick([1, 2, 0.5]);
    const daily = S * per * n;
    const inG = daily >= 1000 && chance(0.5);
    return numQ({ stem: `Order: ${drug} ${inG ? fmt(daily / 1000) + ' g' : fmt(daily) + ' mg'} per day p.o. in ${n} divided doses. Available: ${S}-mg ${per === 0.5 ? 'scored tablets' : 'tablets'}. How many tablets per dose?`, correct: per, noRound: true, format: (x) => fmt(x), unit: 'tablet(s)', wrongs: [[per * n, `You found tablets per day, not per dose. Divide by ${n} doses.`, 'misread'], [daily / S, `You found tablets per day, not per dose. Divide by ${n} doses.`, 'misread'], per * 2, [(daily / S) / (n + 1), `You divided by ${n + 1} doses instead of ${n}.`, 'misread']], source: 'Craig Sec 2 · Craig Ch 6',
      explain: explain({ da: { factors: [inG ? `${fmt(daily / 1000)} g` : `${fmt(daily)} mg`].concat(inG ? [['1000 mg', '1 g']] : []).concat([['1 day', `${n} doses`], ['1 tab', `${S} mg`]]), result: `${fmt(per)} tab/dose` }, rp: [`mg per dose = ${fmt(daily)} ÷ ${n} = ${fmt(daily / n)} mg`, `${S} mg : 1 tab = ${fmt(daily / n)} mg : x → x = <b>${fmt(per)}</b>`] }) });
  }
  MM.registerTopic({ id: 'oral', name: 'Oral Doses: Tablets & Liquids', category: 'dosage', sources: SRC_ORAL, gens: [tabletsSame, tabletsSame, tabletsConvert, tabletsConvert, liquid, liquid, liquid, divided] });

  /* ================= Injections, units & reconstitution ================= */
  const SRC_INJ = 'Craig Ch 4–5 · Rewald Ch 10, 13';
  const VIALS = [['morphine', 10, 'mg', 'mL'], ['morphine', 4, 'mg', 'mL'], ['furosemide', 10, 'mg', 'mL'], ['ondansetron', 2, 'mg', 'mL'], ['gentamicin', 40, 'mg', 'mL'], ['promethazine', 25, 'mg', 'mL'], ['dexamethasone', 4, 'mg', 'mL'], ['hydralazine', 20, 'mg', 'mL'], ['methylprednisolone', 40, 'mg', 'mL'], ['diphenhydramine', 50, 'mg', 'mL'], ['meperidine', 50, 'mg', 'mL'], ['ketorolac', 30, 'mg', 'mL']];
  function injMl() {
    const [drug, C] = pick(VIALS);
    const dose = roundTo(C * pick([0.25, 0.4, 0.5, 0.6, 0.75, 1, 1.2, 1.5, 2, 2.5, 0.3]), 2);
    const v = dose / C;
    const places = v < 1 ? 2 : 1;
    const route = pick(['IM', 'IV push', 'IM', 'subcut']);
    return numQ({ stem: `Order: ${drug} ${fmt(dose)} mg ${route} now. Available: ${drug} ${C} mg/mL. How many mL should be given?`, correct: v, places, unit: 'mL', wrongs: [[C / dose, 'You flipped D/H: divide what is ordered by what you have.', 'setup'], dose * C / 10, [v * 10, 'Decimal slip: your answer is 10 times too big.', 'calc'], v + 1], source: SRC_INJ, explain: explain({ da: { factors: [`${fmt(dose)} mg`, ['1 mL', `${C} mg`]], result: `${fmtR(v, places)} mL` }, rp: [`${C} mg : 1 mL = ${fmt(dose)} mg : x mL`, `x = <b>${fmtR(v, places)} mL</b>`] }) });
  }
  function injMcg() {
    const [drug, Cmg, dose] = pick([['naloxone', 0.4, 100], ['naloxone', 0.4, 200], ['glycopyrrolate', 0.2, 100], ['atropine', 0.4, 300], ['fentanyl', 0.05, 25], ['fentanyl', 0.05, 75], ['digoxin', 0.25, 125]]);
    const v = dose / (Cmg * 1000);
    return numQ({ stem: `Order: ${drug} ${dose} mcg IV. Available: ${drug} ${fmt(Cmg)} mg/mL. How many mL?`, correct: v, places: 2, unit: 'mL', wrongs: [[dose / Cmg, `You skipped mcg to mg. ${dose} mcg = ${fmt(dose / 1000)} mg.`, 'conversion'], [v * 10, 'Off by a factor of 10. 1 mg = 1000 mcg.', 'conversion'], [v / 10, 'Off by a factor of 10. 1 mg = 1000 mcg.', 'conversion'], [Cmg * 1000 / dose, 'You flipped D/H: divide what is ordered by what you have.', 'setup']], source: 'Craig Ch 4 · Craig Sec 3', explain: explain({ da: { factors: [`${dose} mcg`, ['1 mg', '1000 mcg'], ['1 mL', `${fmt(Cmg)} mg`]], result: `${fmtR(v, 2)} mL` }, rp: [`Convert: ${dose} mcg = ${fmt(dose / 1000)} mg`, `${fmt(Cmg)} mg : 1 mL = ${fmt(dose / 1000)} mg : x → x = <b>${fmtR(v, 2)} mL</b>`], note: 'Watch the units: order in mcg, label in mg; convert first (×/÷ 1,000).' }) });
  }
  function heparinSQ() {
    const C = pick([5000, 10000]);
    const dose = pick([2500, 5000, 7500, 8000, 3000, 6000]);
    const v = dose / C;
    return numQ({ stem: `Order: heparin ${fmt(dose)} units subcut q12h. Available: heparin ${fmt(C)} units/mL. How many mL?`, correct: v, places: 2, unit: 'mL', wrongs: [[C / dose, 'You flipped D/H: divide what is ordered by what you have.', 'setup'], [v * 10, 'Decimal slip: your answer is 10 times too big.', 'calc'], [v / 10, 'Decimal slip: your answer is 10 times too small.', 'calc'], [dose / 1000, `You divided by 1,000 instead of the ${fmt(C)} units/mL on the label.`, 'setup']], source: 'Craig Ch 4 · Rewald Ch 10', explain: explain({ da: { factors: [`${fmt(dose)} units`, ['1 mL', `${fmt(C)} units`]], result: `${fmtR(v, 2)} mL` }, rp: [`${fmt(C)} units : 1 mL = ${fmt(dose)} units : x → x = <b>${fmtR(v, 2)} mL</b>`], note: 'Small volumes like this are drawn up in a tuberculin (1-mL) syringe marked in hundredths.' }) });
  }
  function insulin() {
    if (chance(0.6)) {
      const u = int(4, 60);
      const v = u / 100;
      return numQ({ stem: `How many mL of U-100 insulin (100 units/mL) contain <b>${u} units</b>?`, correct: v, places: 2, unit: 'mL', wrongs: [[u / 10, 'You used 10 units per mL. U-100 means 100 units per mL.', 'conversion'], [u / 1000, 'You divided by 1,000. U-100 means 100 units per mL.', 'conversion'], [100 / u, 'You flipped the ratio: divide the units ordered by 100 units/mL.', 'setup'], [u / 50, 'You used 50 units per mL. U-100 means 100 units per mL.', 'conversion']], source: 'Rewald Ch 10 · Craig Ch 4', explain: explain({ da: { factors: [`${u} units`, ['1 mL', '100 units']], result: `${fmtR(v, 2)} mL` }, rp: [`100 units : 1 mL = ${u} units : x → x = <b>${fmtR(v, 2)} mL</b>`], note: 'With an insulin syringe the units ordered = units drawn up; no conversion is needed.' }) });
    }
    const target = pick([100, 110, 120, 150]); const per = pick([20, 25, 30, 40, 50]); const base = int(2, 8);
    const read = target + per * int(1, 5) + pick([0, 0, int(1, per - 1)]);
    const corr = Math.floor((read - target) / per);
    const v = base + corr;
    return numQ({ stem: `Sliding scale: give ${base} units of regular insulin plus 1 unit for every ${per} mg/dL that blood glucose is above ${target} mg/dL (drop any partial unit). The reading is <b>${read} mg/dL</b>. How many units in total?`, correct: v, noRound: true, format: (x) => fmt(Math.round(x)), unit: 'units', wrongs: [[corr, `You left out the ${base} base units.`, 'misread'], ((read - target) % per) ? [v + 1, 'You rounded the partial unit up. Drop any partial unit.', 'rounding'] : v + 1, [base + Math.round(read / per), `You divided the whole reading by ${per}. Subtract the target ${target} first.`, 'setup'], base + Math.ceil((read - target) / per) + (((read - target) % per) ? 0 : 1)], source: 'Rewald Ch 10', explain: explain({ steps: [`Amount above target: ${read} − ${target} = ${read - target} mg/dL.`, `${read - target} ÷ ${per} = ${fmt((read - target) / per, 2)} → ${corr} correction unit(s).`, `${base} + ${corr} = <b>${v} units</b>`] }) });
  }
  function reconst() {
    const [drug, vialG, dil] = pick([['ceftriaxone', 1, 10], ['cefazolin', 1, 10], ['ampicillin', 1, 10], ['vancomycin', 0.5, 10], ['cefazolin', 1, 2.5], ['nafcillin', 2, 8], ['ceftazidime', 2, 10], ['erythromycin', 1, 20], ['acyclovir', 0.5, 10]]);
    const conc = (vialG * 1000) / dil;
    const dose = pick([0.25, 0.4, 0.5, 0.75, 1]) * vialG * 1000;
    const v = dose / conc;
    const showG = dose >= 1000 && chance(0.6);
    return numQ({ stem: `Order: ${drug} ${showG ? fmt(dose / 1000) + ' g' : fmt(dose) + ' mg'} IV. The ${fmt(vialG)}-g vial is reconstituted with ${dil} mL of sterile water to give ${fmt(conc)} mg/mL. How many mL should be drawn up?`, correct: v, places: 1, unit: 'mL', wrongs: [[dose / (vialG * 1000), `You found the fraction of the vial; multiply by the ${dil} mL of diluent.`, 'setup'], [dil, 'You gave the diluent volume, not the volume of the dose.', 'misread'], [v * 10, 'Decimal slip: your answer is 10 times too big.', 'calc'], (dose / 1000) * dil * 10, [conc / dose, 'You flipped D/H: divide what is ordered by what you have.', 'setup']], source: 'Craig Ch 5 · Rewald Ch 13',
      explain: explain({ da: { factors: [showG ? `${fmt(dose / 1000)} g` : `${fmt(dose)} mg`].concat(showG ? [['1000 mg', '1 g']] : []).concat([[`${dil} mL`, `${fmt(vialG * 1000)} mg`]]), result: `${fmtR(v, 1)} mL` }, rp: [`${fmt(vialG * 1000)} mg : ${dil} mL = ${fmt(dose)} mg : x mL`, `x = <b>${fmtR(v, 1)} mL</b>`], note: 'After reconstitution, use the NEW concentration (mg per mL of mixed solution), not the vial’s total strength.' }) });
  }
  function displacement() {
    const final = pick([5, 10, 30, 50, 100, 150]);
    const disp = pick([0.4, 0.6, 1, 2, 4, 8, 33].filter((x) => x < final * 0.4));
    const added = final - disp;
    const v = disp;
    return numQ({ stem: `A powdered antibiotic is reconstituted by adding ${fmt(added)} mL of diluent. The final volume of the suspension is ${final} mL. What is the powder volume (displacement)?`, correct: v, places: 1, unit: 'mL', wrongs: [[final + added, 'You added the diluent to the final volume. Subtract it instead.', 'setup'], [added, 'You gave the diluent added, not the powder volume.', 'misread'], [final, 'You gave the final volume, not the powder volume.', 'misread'], [final / added, 'You divided instead of subtracting: final volume − diluent.', 'setup']], calc: `${final} − ${fmt(added)}`, source: 'Rewald Ch 13', explain: explain({ steps: ['Powder volume (displacement) = final volume − diluent added.', `${final} − ${fmt(added)} = <b>${fmtR(v, 1)} mL</b>`] }) });
  }
  MM.registerTopic({ id: 'inject', name: 'Injections, Units & Reconstitution', category: 'dosage', sources: SRC_INJ, gens: [injMl, injMl, injMcg, heparinSQ, insulin, reconst, reconst, displacement] });

  /* ================= Weight-based, divided, safe-dose & BSA ================= */
  const SRC_WT = 'Craig Ch 5–6 · Rewald Ch 10';
  const childLb = () => int(14, 88);
  function mgPerKg() {
    const child = chance(0.6);
    const lb = child ? childLb() : int(110, 260);
    const [drug, r] = child ? pick([['acetaminophen', 15], ['ibuprofen', 10], ['cefazolin', 25], ['gentamicin', 2.5], ['diphenhydramine', 1], ['morphine', 0.1], ['ondansetron', 0.15], ['amoxicillin', 20], ['ceftriaxone', 50]]) : pick([['gentamicin', 5], ['diltiazem', 0.25], ['enoxaparin', 1], ['tobramycin', 3], ['heparin', 80], ['vancomycin', 15]]);
    const unit = drug === 'heparin' ? 'units' : 'mg';
    const kg = lb / K.LB_PER_KG;
    const v = r * kg;
    const places = v < 10 ? 1 : 0;
    const mode = child ? 'down' : 'nearest';
    return numQ({ stem: `Order: ${drug} ${fmt(r)} ${unit}/kg ${child ? 'for a child' : 'for a patient'} weighing <b>${lb} lb</b>. How many ${unit} should be given?`, correct: v, places, mode, unit, wrongs: [[r * lb, `You used pounds. Convert ${lb} lb to kg (÷ 2.2) first.`, 'conversion'], [r * lb * K.LB_PER_KG, 'You multiplied by 2.2 instead of dividing. Pounds to kilograms divides.', 'conversion'], v * 2, r * Math.round(kg) + (places ? 0.6 : 3)], source: SRC_WT,
      explain: explain({ da: { factors: [[`${fmt(r)} ${unit}`, 'kg'], ['1 kg', '2.2 lb'], `${lb} lb`], result: `${fmt(v, 3)} ${unit}` }, rp: [`2.2 lb : 1 kg = ${lb} lb : x kg → ${fmt(kg, 3)} kg`, `${fmt(r)} ${unit} : 1 kg = x : ${fmt(kg, 3)} kg → x = ${fmt(v, 3)}`, `${child ? 'Pediatric dose → round DOWN' : 'Round'}: <b>${fmtR(v, places, mode)} ${unit}</b>`], note: 'Round only the final answer; keep the full kg value in the calculation.' }) });
  }
  function mgPerKgMl() {
    const lb = childLb(); const kg = lb / K.LB_PER_KG;
    const [drug, r, C, V] = pick([['cefazolin', 25, 100, 1], ['gentamicin', 2.5, 40, 1], ['acetaminophen', 15, 160, 5], ['ibuprofen', 10, 100, 5], ['amoxicillin', 15, 250, 5], ['morphine', 0.1, 4, 1], ['ondansetron', 0.15, 2, 1], ['phenobarbital', 5, 65, 1]]);
    const mg = r * kg; const v = (mg * V) / C;
    return numQ({ stem: `Order: ${drug} ${fmt(r)} mg/kg for a child weighing <b>${lb} lb</b>. Available: ${C} mg/${V === 1 ? 'mL' : V + ' mL'}. How many mL should be given?`, correct: v, places: 1, mode: 'down', unit: 'mL', wrongs: [[(r * lb * V) / C, `You used pounds. Convert ${lb} lb to kg (÷ 2.2) first.`, 'conversion'], (mg * C) / V / 100, v * 2, [(r * kg) / C, `You left out the volume: the label is per ${V} mL.`, 'setup']], source: 'Craig Ch 5',
      explain: explain({ da: { factors: [[`${fmt(r)} mg`, 'kg'], ['1 kg', '2.2 lb'], `${lb} lb`, [`${V} mL`, `${C} mg`]], result: `${fmt(v, 3)} mL` }, rp: [`Weight: ${lb} ÷ 2.2 = ${fmt(kg, 3)} kg`, `Dose: ${fmt(r)} × ${fmt(kg, 3)} = ${fmt(mg, 3)} mg`, `${C} mg : ${V} mL = ${fmt(mg, 3)} mg : x → x = ${fmt(v, 3)}`, `Pediatric → round DOWN: <b>${fmtR(v, 1, 'down')} mL</b>`] }) });
  }
  function perDay() {
    const lb = childLb(); const kg = lb / K.LB_PER_KG;
    const [drug, r] = pick([['cefazolin', 40], ['cimetidine', 30], ['clindamycin', 10], ['amoxicillin', 45], ['furosemide', 2], ['phenytoin', 6], ['ceftriaxone', 80], ['gabapentin', 10]]);
    const [fr, n] = pick([['q6h', 4], ['q8h', 3], ['q12h', 2], ['in 4 divided doses', 4], ['in 3 divided doses', 3]]);
    const v = (r * kg) / n;
    const places = v < 20 ? 1 : 0;
    return numQ({ stem: `Order: ${drug} ${r} mg/kg/day ${fr} for a child weighing <b>${lb} lb</b>. How many mg per dose?`, correct: v, places, mode: 'down', unit: 'mg/dose', wrongs: [[r * kg, `You found the daily dose, not the dose per administration. Divide by ${n}.`, 'misread'], [(r * lb) / n, `You used pounds. Convert ${lb} lb to kg (÷ 2.2) first.`, 'conversion'], [(r * kg) / (n + 1), `You divided by ${n + 1} doses instead of ${n}.`, 'misread'], [(r * kg * n), `You multiplied by ${n} doses instead of dividing.`, 'setup']], source: 'Craig Ch 6 · Rewald Ch 10',
      explain: explain({ da: { factors: [[`${r} mg`, 'kg·day'], ['1 kg', '2.2 lb'], `${lb} lb`, ['1 day', `${n} doses`]], result: `${fmt(v, 3)} mg/dose` }, rp: [`${lb} lb ÷ 2.2 = ${fmt(kg, 3)} kg`, `Daily: ${r} × ${fmt(kg, 3)} = ${fmt(r * kg, 3)} mg/day`, `Per dose: ÷ ${n} = ${fmt(v, 3)} → round DOWN: <b>${fmtR(v, places, 'down')} mg</b>`], note: '“mg/kg/day” is the TOTAL for the day; divide by the number of doses. ' }) });
  }
  function safeDose() {
    const lb = childLb(); const kg = lb / K.LB_PER_KG;
    const lo = pick([10, 20, 25, 30, 40]); const hi = lo + pick([10, 15, 20, 30]);
    const [fr, n] = pick([['q6h', 4], ['q8h', 3], ['q12h', 2]]);
    const status = pick(['safe', 'high', 'low']);
    const target = status === 'safe' ? (lo + hi) / 2 : status === 'high' ? hi * pick([1.2, 1.4, 1.6]) : lo * pick([0.5, 0.65, 0.8]);
    const dose = Math.max(5, Math.round((target * kg) / n / 5) * 5);
    const mgkgday = (dose * n) / kg;
    const realStatus = mgkgday > hi ? 'high' : mgkgday < lo ? 'low' : 'safe';
    const txt = { safe: 'Safe: within the recommended range', high: 'Not safe: exceeds the maximum (overdose)', low: 'Not safe: below the minimum (underdose)' };
    return textQ({ stem: `A child weighs <b>${lb} lb</b>. Order: ${dose} mg p.o. ${fr}. The recommended range is ${lo}–${hi} mg/kg/day. Is the order safe?`, correct: txt[realStatus], wrongs: Object.values(txt).filter((t) => t !== txt[realStatus]).map((t) => [t, `The order is ${fmt(mgkgday, 1)} mg/kg/day; compare that daily total with ${lo}–${hi}.`]).concat([['Cannot be determined without the child’s height', 'Height is not needed: the range is per kg of body weight.', 'misread']]), source: 'Craig Ch 6 · Craig Sec 3', noRound: true,
      explain: explain({ steps: [`Weight: ${lb} ÷ 2.2 = ${fmt(kg, 2)} kg.`, `Safe range per day: ${lo} × ${fmt(kg, 2)} = ${fmt(lo * kg, 1)} mg to ${hi} × ${fmt(kg, 2)} = ${fmt(hi * kg, 1)} mg.`, `Ordered per day: ${dose} mg × ${n} doses = ${dose * n} mg (= ${fmt(mgkgday, 1)} mg/kg/day).`, `<b>${txt[realStatus]}</b>.`], note: 'Compare a DAILY total with a DAILY range, not a single dose with a daily range.' }) });
  }
  function bsaMetric() {
    const child = chance(0.4);
    const cm = child ? int(85, 150) : int(150, 195); const kg = child ? int(12, 45) : int(48, 120);
    const v = Math.sqrt((cm * kg) / 3600);
    return numQ({ stem: `Use the formula BSA (m²) = √[height (cm) × weight (kg) ÷ 3,600]. A patient is <b>${cm} cm</b> tall and weighs <b>${kg} kg</b>. What is the BSA?`, correct: v, places: 2, unit: 'm²', wrongs: [[Math.sqrt((cm * kg) / 3131), 'You used 3,131; that is for inches and pounds. cm and kg use 3,600.', 'setup'], [(cm * kg) / 3600, 'You forgot the square root.', 'setup'], Math.sqrt((cm / 100) * kg / 3600) * 10, [Math.sqrt((cm * kg * 2.2) / 3600), 'You converted kg to lb; this formula uses kg as given.', 'conversion']], calc: `${cm} × ${kg} ÷ 3600 = √`, source: 'HOSA formula sheet · Rewald Ch 10',
      explain: explain({ steps: [`${cm} × ${kg} = ${fmt(cm * kg)}`, `÷ 3,600 = ${fmt((cm * kg) / 3600, 4)}`, `√${fmt((cm * kg) / 3600, 4)} = ${fmt(v, 4)} → <b>${fmtR(v, 2)} m²</b>`], note: 'Don’t forget the square root (√ key on the calculator).' }) });
  }
  function bsaEnglish() {
    const inch = int(40, 76); const lb = int(30, 260);
    const v = Math.sqrt((inch * lb) / 3131);
    return numQ({ stem: `Use the formula BSA (m²) = √[height (in) × weight (lb) ÷ 3,131]. A patient is <b>${inch} in</b> tall and weighs <b>${lb} lb</b>. What is the BSA?`, correct: v, places: 2, unit: 'm²', wrongs: [[Math.sqrt((inch * lb) / 3600), 'You used 3,600; that is for cm and kg. Inches and pounds use 3,131.', 'setup'], [(inch * lb) / 3131, 'You forgot the square root.', 'setup'], [Math.sqrt((inch * lb) / 313.1), 'Decimal slip: you divided by 313.1, not 3,131.', 'calc'], [Math.sqrt((inch * (lb / 2.2)) / 3131), 'You converted pounds to kg; this formula uses pounds.', 'conversion']], calc: `${inch} × ${lb} ÷ 3131 = √`, source: 'HOSA formula sheet · Rewald Ch 10',
      explain: explain({ steps: [`${inch} × ${lb} = ${fmt(inch * lb)}`, `÷ 3,131 = ${fmt((inch * lb) / 3131, 4)}`, `√ → ${fmt(v, 4)} → <b>${fmtR(v, 2)} m²</b>`], note: 'Inches & pounds use 3,131; centimeters & kilograms use 3,600.' }) });
  }
  function bsaDose() {
    const cm = int(140, 190), kg = int(45, 110);
    const bsa = Math.sqrt((cm * kg) / 3600);
    const [drug, r] = pick([['vincristine', 1.4], ['vinblastine', 4], ['doxorubicin', 60], ['cisplatin', 75], ['methotrexate', 30], ['carboplatin', 300], ['paclitaxel', 175]]);
    const v = r * bsa;
    const places = v < 10 ? 1 : 0;
    return numQ({ stem: `Order: ${drug} ${fmt(r)} mg/m². The patient is ${cm} cm tall and weighs ${kg} kg. Using BSA = √[cm × kg ÷ 3,600], what dose in mg should be given?`, correct: v, places, unit: 'mg', wrongs: [[r * (cm * kg) / 3600, 'You forgot the square root when finding the BSA.', 'setup'], [r * Math.sqrt((cm * kg) / 3131), 'You used 3,131 in the BSA; cm and kg use 3,600.', 'setup'], [r * kg, 'You multiplied by weight in kg, not by BSA in m².', 'setup'], [r / bsa, 'You divided by the BSA instead of multiplying.', 'setup']], calc: `${cm} × ${kg} ÷ 3600 = √ × ${fmt(r)}`, source: 'Rewald Ch 10 · HOSA formula sheet',
      explain: explain({ steps: [`BSA = √(${cm} × ${kg} ÷ 3,600) = ${fmt(bsa, 4)} m² (keep all digits; round only at the end).`, `Dose = ${fmt(r)} mg/m² × ${fmt(bsa, 4)} m² = ${fmt(v, 4)}`, `<b>${fmtR(v, places)} mg</b>`] }) });
  }
  MM.registerTopic({ id: 'weight', name: 'Weight-Based, Safe-Dose & BSA', category: 'dosage', sources: SRC_WT + ' · HOSA formula sheet', gens: [mgPerKg, mgPerKg, mgPerKgMl, mgPerKgMl, perDay, perDay, safeDose, bsaMetric, bsaEnglish, bsaDose] });

  /* ================= IV rates ================= */
  const SRC_IV = 'Craig Ch 5 · Rewald Ch 13';
  const FLUIDS = ['0.9% NS', 'D5W', 'lactated Ringer’s', 'D5 ½NS', '0.45% NS'];
  function mlHr() {
    if (chance(0.35)) { // IVPB minutes
      const vol = pick([50, 100, 150, 250]); const min = pick([15, 20, 30, 45, 60, 90]);
      const v = (vol / min) * 60;
      return numQ({ stem: `Infuse ${pick(['cefazolin', 'vancomycin', 'ceftriaxone', 'metronidazole'])} in ${vol} mL of NS over ${min} minutes by IV piggyback. Set the pump at how many mL/hr?`, correct: v, places: 0, unit: 'mL/hr', wrongs: [[vol / min, 'You found mL per minute. Multiply by 60 for mL/hr.', 'misread'], [(vol * min) / 60, 'You multiplied by the minutes instead of dividing.', 'setup'], [vol, 'You gave the bag volume, not the hourly rate.', 'misread'], v / 2], source: 'Craig Ch 5', explain: explain({ da: { factors: [[`${vol} mL`, `${min} min`], ['60 min', '1 hr']], result: `${fmtR(v, 0)} mL/hr` }, rp: [`${vol} mL : ${min} min = x mL : 60 min`, `x = <b>${fmtR(v, 0)} mL/hr</b>`] }) });
    }
    const vol = pick([500, 1000, 250, 1500, 2000, 3000, 750]); const hr = pick([4, 6, 8, 10, 12, 24, 3, 5]);
    const v = vol / hr;
    return numQ({ stem: `Infuse ${vol} mL ${pick(FLUIDS)} IV over ${hr} hours. Calculate the pump rate in mL/hr.`, correct: v, places: 0, unit: 'mL/hr', wrongs: [[vol / (hr * 60), 'You found mL per minute; the pump runs in mL/hr.', 'misread'], hr * vol / 100, [vol / hr / 60 * 15, 'You found gtts/min with a 15 gtt set; the pump needs mL/hr.', 'misread'], v + 10], source: SRC_IV, explain: explain({ da: { factors: [[`${vol} mL`, `${hr} hr`]], result: `${fmtR(v, 0)} mL/hr` }, rp: [`${vol} mL : ${hr} hr = x mL : 1 hr`, `x = ${fmt(v, 3)} → <b>${fmtR(v, 0)} mL/hr</b>`] }) });
  }
  function gttMin() {
    const df = pick([10, 15, 20, 60]);
    const vol = pick([100, 250, 500, 1000, 50, 150]);
    const useMin = vol <= 250 && chance(0.6);
    const time = useMin ? pick([20, 30, 45, 60, 90]) : pick([2, 4, 6, 8, 10, 12]);
    const mins = useMin ? time : time * 60;
    const v = (vol * df) / mins;
    return numQ({ stem: `Infuse ${vol} mL over ${time} ${useMin ? 'minutes' : 'hours'} using tubing with a drop factor of ${df} gtts/mL. How many drops per minute?`, correct: v, places: 0, unit: 'gtts/min', wrongs: [[vol / mins, `You found mL/min and forgot the drop factor of ${df}.`, 'misread'], [(vol * df) / time, 'You divided by hours. Drops per minute needs minutes (hours × 60).', 'conversion'], [(vol / df) / mins * 60, 'You divided by the drop factor and multiplied by 60.', 'setup'], (vol * 15) / mins === v ? v + 5 : [(vol * 15) / mins, `You used a 15 gtts/mL set; this tubing is ${df} gtts/mL.`, 'misread']], source: SRC_IV,
      explain: explain({ da: { factors: [[`${vol} mL`, `${time} ${useMin ? 'min' : 'hr'}`]].concat(useMin ? [] : [['1 hr', '60 min']]).concat([[`${df} gtts`, '1 mL']]), result: `${fmt(v, 3)} gtts/min` }, rp: [`mL per minute = ${vol} ÷ ${mins} = ${fmt(vol / mins, 4)}`, `× ${df} gtts/mL = ${fmt(v, 3)}`, `Drops must be whole: <b>${fmtR(v, 0)} gtts/min</b>`], note: df === 60 ? 'Microdrip (60 gtts/mL): gtts/min equals mL/hr.' : 'Macrodrip sets are 10, 15 or 20 gtts/mL; microdrip is 60 gtts/mL.' }) });
  }
  function infTime() {
    const vol = pick([250, 500, 1000, 750, 100]);
    if (chance(0.5)) {
      const rate = pick([30, 50, 75, 80, 100, 125, 150, 200]);
      const v = vol / rate;
      return numQ({ stem: `${vol} mL of IV fluid is infusing at ${rate} mL/hr. How many hours will it take to infuse?`, correct: v, places: 1, unit: 'hr', wrongs: [rate / vol * 10, [(vol / rate) * 60, 'You found minutes, not hours.', 'misread'], vol / rate / 60 * 100, v + 1], source: SRC_IV, explain: explain({ da: { factors: [`${vol} mL`, ['1 hr', `${rate} mL`]], result: `${fmtR(v, 1)} hr` }, rp: [`${rate} mL : 1 hr = ${vol} mL : x hr → x = <b>${fmtR(v, 1)} hr</b>`] }) });
    }
    const df = pick([10, 15, 20]); const gtt = pick([21, 25, 31, 42, 50, 60, 38]);
    const v = (vol * df) / gtt / 60;
    return numQ({ stem: `${vol} mL is infusing at ${gtt} gtts/min with a ${df} gtts/mL set. How many hours will it take?`, correct: v, places: 1, unit: 'hr', wrongs: [[(vol * df) / gtt, 'You found minutes, not hours. Divide by 60.', 'misread'], [vol / gtt / 60, `You left out the drop factor of ${df} gtts/mL.`, 'setup'], [(vol * gtt) / df / 60, 'You swapped the drip rate and the drop factor.', 'setup'], [(vol / df) * gtt / 60, 'You swapped the drip rate and the drop factor.', 'setup']], source: 'Craig Ch 5', explain: explain({ da: { factors: [`${vol} mL`, [`${df} gtts`, '1 mL'], ['1 min', `${gtt} gtts`], ['1 hr', '60 min']], result: `${fmtR(v, 1)} hr` }, rp: [`mL/min = ${gtt} ÷ ${df} = ${fmt(gtt / df, 4)}`, `mL/hr = × 60 = ${fmt((gtt / df) * 60, 3)}`, `Hours = ${vol} ÷ ${fmt((gtt / df) * 60, 3)} = <b>${fmtR(v, 1)} hr</b>`] }) });
  }
  function endTimeGtt() { // modeled on the HOSA sample question
    const vol = pick([250, 500, 1000]); const df = pick([10, 15, 20]); const gtt = pick([21, 25, 28, 31, 38, 42, 50]);
    const start = int(0, 23) * 60 + pick([0, 0, 30, 15]);
    const mlhr = (gtt / df) * 60; const hrs = vol / mlhr;
    let whole = Math.floor(hrs); let mins = Math.round((hrs - whole) * 60); if (mins === 60) { whole++; mins = 0; }
    const total = whole * 60 + mins;
    const c = MM.mil(start + total);
    if (c === '0000' || start === 0) return null;
    return textQ({ stem: `An IV bag of ${vol} mL is started at <b>${MM.mil(start)}</b>. The flow rate is ${gtt} gtts/min and the drop factor is ${df} gtts/mL. At what time (24-hour clock) will the infusion finish?`, correct: c, wrongs: [[MM.mil(start + whole * 60 + Math.round((hrs - whole) * 100)), 'You read the decimal hours as minutes. Multiply the decimal by 60.', 'conversion'], [MM.mil(start + Math.round(((vol * gtt) / df / 60) % 1440)), 'You swapped the drip rate and the drop factor.', 'setup'], [MM.mil(start + total + 60)], [MM.mil(start + total + 720), 'You are 12 hours off. Check the 24-hour clock.', 'misread'], [MM.mil(start + total - 30)]].filter((w) => w[0] !== c && w[0] !== '0000'), source: 'Craig Ch 5 · HOSA sample question', noRound: true,
      explain: explain({ da: { factors: [[`${gtt} gtts`, '1 min'], ['1 mL', `${df} gtts`], ['60 min', '1 hr']], result: `${fmt(mlhr, 3)} mL/hr` }, steps: [`Hours = ${vol} mL ÷ ${fmt(mlhr, 3)} mL/hr = ${fmt(hrs, 4)} hr`, `${fmt(hrs - whole, 4)} hr × 60 = ${fmt((hrs - whole) * 60, 2)} min → ${mins} min`, `${MM.mil(start)} + ${whole} hr ${mins} min = <b>${c}</b>`] }) });
  }
  const HEP = [[25000, 250], [25000, 500], [20000, 500], [25000, 1000]];
  function unitsHr() {
    const [U, V] = pick(HEP); const rateU = pick([800, 900, 1000, 1100, 1200, 1300, 1500, 1600, 1800]);
    if (chance(0.6)) {
      const v = (rateU * V) / U;
      return numQ({ stem: `Order: heparin ${fmt(rateU)} units/hr IV. Available: heparin ${fmt(U)} units in ${V} mL D5W. Set the pump at how many mL/hr?`, correct: v, places: 0, unit: 'mL/hr', wrongs: [[U / rateU, 'You divided the bag units by the hourly dose; that gives hours, not mL/hr.', 'misread'], (rateU * U) / V / 1000, [rateU / V, `You divided by ${V} mL; use the concentration, ${fmt(U)} units per ${V} mL.`, 'setup'], v * 2], source: 'Craig Ch 5 · Rewald Ch 13', explain: explain({ da: { factors: [[`${fmt(rateU)} units`, 'hr'], [`${V} mL`, `${fmt(U)} units`]], result: `${fmt(v, 3)} mL/hr` }, rp: [`${fmt(U)} units : ${V} mL = ${fmt(rateU)} units : x mL`, `x = <b>${fmtR(v, 0)} mL/hr</b>`] }) });
    }
    const ml = pick([8, 10, 12, 14, 15, 18, 20, 25, 30]);
    const v = (ml * U) / V;
    return numQ({ stem: `A heparin drip of ${fmt(U)} units in ${V} mL is infusing at ${ml} mL/hr. How many units per hour is the patient receiving?`, correct: v, places: 0, unit: 'units/hr', wrongs: [[(ml * V) / U * 1000, 'You flipped the concentration: use units per mL, not mL per unit.', 'setup'], U / ml, [v / 10, 'Decimal slip: your answer is 10 times too small.', 'calc'], (ml * U) / (V * 2)], source: 'Craig Ch 5', explain: explain({ da: { factors: [[`${ml} mL`, 'hr'], [`${fmt(U)} units`, `${V} mL`]], result: `${fmtR(v, 0)} units/hr` }, rp: [`${V} mL : ${fmt(U)} units = ${ml} mL : x units → x = <b>${fmtR(v, 0)} units/hr</b>`] }) });
  }
  function mgHr() {
    const [drug, A, V, r] = pick([['aminophylline', 1000, 250, pick([20, 30, 35, 40, 44, 50])], ['diltiazem', 125, 125, pick([5, 10, 15])], ['insulin regular (units)', 100, 100, pick([4, 5, 6, 8, 10])], ['magnesium sulfate (g)', 20, 500, pick([1, 2, 3])]]);
    const isIns = drug.startsWith('insulin'), isMg = drug.startsWith('magnesium');
    const u = isIns ? 'units' : isMg ? 'g' : 'mg';
    const v = (r * V) / A;
    return numQ({ stem: `Order: ${drug.replace(/ \(.*\)/, '')} ${r} ${u}/hr IV. Available: ${fmt(A >= 1000 && !isIns && !isMg ? A / 1000 : A)} ${A >= 1000 && !isIns && !isMg ? 'g' : u} in ${V} mL. How many mL/hr?`, correct: v, places: 1, unit: 'mL/hr', wrongs: [[A / (r * V), 'You flipped the ratio: divide the dose by the concentration.', 'setup'], [(r * V) / (A / 1000), 'You mixed up mg and g: off by a factor of 1,000.', 'conversion'], [r / V, `You divided by ${V} mL; use the concentration, ${fmt(A)} per ${V} mL.`, 'setup'], v * 2], source: 'Craig Ch 5 · Rewald Ch 13',
      explain: explain({ da: { factors: [[`${r} ${u}`, 'hr'], [`${V} mL`, `${fmt(A)} ${u}`]], result: `${fmtR(v, 1)} mL/hr` }, rp: [`${fmt(A)} ${u} : ${V} mL = ${r} ${u} : x mL`, `x = <b>${fmtR(v, 1)} mL/hr</b>`], note: A >= 1000 && !isIns && !isMg ? `Convert the bag first: ${A / 1000} g = ${A} mg.` : null }) });
  }
  function gttToMlHr() {
    const df = pick([10, 15, 20, 60]); const gtt = pick([15, 20, 25, 30, 40, 45, 50]);
    const v = (gtt / df) * 60;
    return numQ({ stem: `A gravity IV is running at ${gtt} gtts/min with a ${df} gtts/mL set. What is the rate in mL/hr?`, correct: v, places: 0, unit: 'mL/hr', wrongs: [[gtt * df / 60, 'You multiplied by the drop factor and divided by 60; do the reverse.', 'setup'], [gtt / df, 'You found mL per minute. Multiply by 60 for mL/hr.', 'misread'], gtt * 60 * df / 100, v / 2], source: 'Rewald Ch 13 · Craig Ch 5', explain: explain({ da: { factors: [[`${gtt} gtts`, 'min'], ['1 mL', `${df} gtts`], ['60 min', '1 hr']], result: `${fmtR(v, 0)} mL/hr` }, rp: [`${df} gtts : 1 mL = ${gtt} gtts : x → ${fmt(gtt / df, 4)} mL/min`, `× 60 = <b>${fmtR(v, 0)} mL/hr</b>`] }) });
  }
  MM.registerTopic({ id: 'iv', name: 'IV Flow Rates & Infusion Time', category: 'dosage', sources: SRC_IV, gens: [mlHr, mlHr, gttMin, gttMin, infTime, endTimeGtt, unitsHr, mgHr, gttToMlHr] });

  /* ================= Critical-care drips ================= */
  const SRC_CC = 'Craig Ch 6 · Craig Sec 2, 4 · Rewald Ch 13';
  const DRIPS = [['dopamine', 400, 250, [2, 3, 5, 8, 10, 15]], ['dopamine', 400, 500, [3, 5, 10]], ['dobutamine', 250, 250, [2.5, 5, 7.5, 10]], ['dobutamine', 500, 250, [5, 10]], ['nitroprusside', 50, 250, [0.5, 1, 2, 3]], ['milrinone', 20, 100, [0.375, 0.5, 0.75]], ['amiodarone', 450, 250, [5, 7]], ['esmolol', 2500, 250, [50, 100, 150]]];
  function mcgKgMin() {
    const [drug, A, V, rates] = pick(DRIPS); const r = pick(rates);
    const lbGiven = chance(0.6); const w = lbGiven ? int(110, 260) : int(50, 120); const kg = lbGiven ? w / K.LB_PER_KG : w;
    const v = (r * kg * 60 * V) / (A * 1000);
    return numQ({ stem: `Order: ${drug} ${fmt(r)} mcg/kg/min IV. The patient weighs <b>${w} ${lbGiven ? 'lb' : 'kg'}</b>. Available: ${drug} ${fmt(A)} mg in ${V} mL. Set the pump at how many mL/hr?`, correct: v, places: 1, unit: 'mL/hr', wrongs: [[(r * kg * V) / (A * 1000), 'You left out × 60 min/hr: that is mL per minute.', 'misread'], (r * w * 60 * V) / (A * 1000) === v ? v * 2.2 : [(r * w * 60 * V) / (A * 1000), `You used pounds. Convert ${w} lb to kg (÷ 2.2) first.`, 'conversion'], [(r * kg * 60 * V) / A, 'You skipped mcg to mg (÷ 1,000).', 'conversion'], (r * kg * 60 * V) / (A * 1000) * 2.2 * 2.2], source: SRC_CC,
      explain: explain({ da: { factors: [[`${fmt(r)} mcg`, 'kg·min']].concat(lbGiven ? [['1 kg', '2.2 lb'], `${w} lb`] : [`${w} kg`]).concat([['60 min', '1 hr'], ['1 mg', '1000 mcg'], [`${V} mL`, `${fmt(A)} mg`]]), result: `${fmt(v, 3)} mL/hr` },
        rp: [lbGiven ? `Weight: ${w} ÷ 2.2 = ${fmt(kg, 3)} kg` : `Weight: ${w} kg`, `mcg/min = ${fmt(r)} × ${fmt(kg, 3)} = ${fmt(r * kg, 3)}; mcg/hr = × 60 = ${fmt(r * kg * 60, 2)}`, `mg/hr = ÷ 1,000 = ${fmt((r * kg * 60) / 1000, 4)}`, `${fmt(A)} mg : ${V} mL = ${fmt((r * kg * 60) / 1000, 4)} mg : x mL → x = <b>${fmtR(v, 1)} mL/hr</b>`], note: 'Critical-care pumps accept decimals; Craig leaves these to the tenth.' }) });
  }
  function reverseMcg() {
    const [drug, A, V] = pick(DRIPS); const kg = int(55, 110); const ml = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 25]);
    const v = (ml * A * 1000) / V / 60 / kg;
    return numQ({ stem: `A ${drug} drip (${fmt(A)} mg in ${V} mL) is running at ${ml} mL/hr. The patient weighs ${kg} kg. What dose is the patient receiving in mcg/kg/min?`, correct: v, places: 1, unit: 'mcg/kg/min', wrongs: [[(ml * A * 1000) / V / kg, 'You left out ÷ 60: that is per hour, not per minute.', 'conversion'], [(ml * A) / V / 60 / kg, 'You skipped mg to mcg (× 1,000).', 'conversion'], [(ml * A * 1000) / V / 60, `You did not divide by the ${kg} kg weight.`, 'setup'], [v * 2.2, 'You multiplied by 2.2; the weight is already in kg.', 'conversion']], source: 'Craig Ch 6',
      explain: explain({ da: { factors: [[`${ml} mL`, 'hr'], [`${fmt(A)} mg`, `${V} mL`], ['1000 mcg', '1 mg'], ['1 hr', '60 min'], ['1', `${kg} kg`]], result: `${fmt(v, 3)} mcg/kg/min` }, rp: [`mg/hr = ${ml} × ${fmt(A)}/${V} = ${fmt((ml * A) / V, 4)}`, `mcg/min = × 1,000 ÷ 60 = ${fmt((ml * A * 1000) / V / 60, 3)}`, `÷ ${kg} kg = <b>${fmtR(v, 1)} mcg/kg/min</b>`] }) });
  }
  function mcgMin() {
    const [drug, A, V, rates] = pick([['nitroglycerin', 50, 250, [5, 10, 20, 30, 40]], ['nitroglycerin', 25, 250, [10, 15, 20]], ['epinephrine', 1, 250, [1, 2, 4]], ['norepinephrine', 4, 250, [2, 4, 8, 10]], ['isoproterenol', 2, 500, [2, 5, 10]]]);
    const r = pick(rates);
    const v = (r * 60 * V) / (A * 1000);
    return numQ({ stem: `Order: ${drug} ${r} mcg/min IV. Available: ${fmt(A)} mg in ${V} mL. How many mL/hr?`, correct: v, places: 1, unit: 'mL/hr', wrongs: [[(r * V) / (A * 1000), 'You left out × 60 min/hr: that is mL per minute.', 'misread'], [(r * 60 * V) / A, 'You skipped mcg to mg (÷ 1,000).', 'conversion'], [(r * 60 * V) / (A * 100), 'Off by a factor of 10: 1 mg = 1,000 mcg, not 100.', 'conversion'], v * 2], source: 'Craig Sec 2, 4 · Rewald Ch 13',
      explain: explain({ da: { factors: [[`${r} mcg`, 'min'], ['60 min', '1 hr'], ['1 mg', '1000 mcg'], [`${V} mL`, `${fmt(A)} mg`]], result: `${fmtR(v, 1)} mL/hr` }, rp: [`Concentration: ${fmt(A)} mg ÷ ${V} mL = ${fmt((A * 1000) / V, 3)} mcg/mL`, `${r} mcg/min × 60 = ${r * 60} mcg/hr`, `${fmt((A * 1000) / V, 3)} mcg : 1 mL = ${r * 60} mcg : x → x = <b>${fmtR(v, 1)} mL/hr</b>`] }) });
  }
  function mgMin() {
    const [drug, A, V, rates] = pick([['lidocaine', 2000, 500, [1, 2, 3, 4]], ['lidocaine', 1000, 250, [1, 2, 3]], ['procainamide', 1000, 250, [2, 3, 4]], ['procainamide', 1000, 50, [2, 4]]]);
    const r = pick(rates);
    const v = (r * 60 * V) / A;
    return numQ({ stem: `Order: ${drug} ${r} mg/min IV. Available: ${fmt(A / 1000)} g in ${V} mL D5W. How many mL/hr?`, correct: v, places: 0, unit: 'mL/hr', wrongs: [[(r * V) / A, 'You left out × 60 min/hr: that is mL per minute.', 'misread'], [(r * 60 * V) / (A / 1000), `You left the bag in g. ${fmt(A / 1000)} g = ${fmt(A)} mg.`, 'conversion'], (r * 60 * V) / A / 60 * 100, v / 2], source: 'Craig Ch 6 · Craig Sec 4',
      explain: explain({ da: { factors: [[`${r} mg`, 'min'], ['60 min', '1 hr'], [`${V} mL`, `${fmt(A / 1000)} g`], ['1 g', '1000 mg']], result: `${fmtR(v, 0)} mL/hr` }, rp: [`${fmt(A / 1000)} g = ${fmt(A)} mg; ${fmt(A)} mg ÷ ${V} mL = ${fmt(A / V)} mg/mL`, `${r} mg/min × 60 = ${r * 60} mg/hr`, `${fmt(A / V)} mg : 1 mL = ${r * 60} mg : x → x = <b>${fmtR(v, 0)} mL/hr</b>`] }) });
  }
  MM.registerTopic({ id: 'drips', name: 'Critical-Care Drips (mcg/kg/min)', category: 'dosage', sources: SRC_CC, gens: [mcgKgMin, mcgKgMin, reverseMcg, mcgMin, mgMin] });
})(window.MM);
