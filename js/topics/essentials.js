/* Mathematical essentials; arithmetic, Roman numerals, estimating/algebra, angles, standard deviation */
(function (MM) {
  'use strict';
  const { int, pick, step, chance, shuffle, fmt, fmtR, roundTo, fracStr, reduce, numQ, textQ, explain, frac } = MM;

  /* ================= 1. Fractions, decimals, percents, ratios, rounding ================= */
  const SRC_ARITH = 'Simmers 13:1 · Craig Ch 1 · Rewald Ch 3';

  function fractionOps() {
    const dens = [2, 3, 4, 5, 6, 8, 9, 10, 12];
    let d1 = pick(dens), n1 = int(1, d1 - 1), d2 = pick(dens), n2 = int(1, d2 - 1);
    const op = pick(['+', '−', '×', '÷']);
    if (op === '−' && n1 / d1 < n2 / d2) [n1, d1, n2, d2] = [n2, d2, n1, d1];
    if (n1 * d2 === n2 * d1) return null; // equal fractions make trivial items
    let N, D;
    const L = (d1 * d2) / MM.gcd(d1, d2);
    if (op === '+') { N = n1 * (L / d1) + n2 * (L / d2); D = L; }
    if (op === '−') { N = n1 * (L / d1) - n2 * (L / d2); D = L; }
    if (op === '×') { N = n1 * n2; D = d1 * d2; }
    if (op === '÷') { N = n1 * d2; D = d1 * n2; }
    const correct = fracStr(N, D);
    const wrongs = [];
    if (op === '+') wrongs.push([fracStr(n1 + n2, d1 + d2), 'You added the tops and the bottoms. Use a common denominator first.', 'setup'], [fracStr(n1 * n2, d1 * d2), 'You multiplied the fractions instead of adding them.', 'setup'], fracStr(N + 1, D));
    if (op === '−') wrongs.push(n1 - n2 > 0 && d1 !== d2 ? [fracStr(n1 - n2, Math.abs(d1 - d2) || 1), 'You subtracted the tops and the bottoms. Use a common denominator first.', 'setup'] : fracStr(N + 1, D), [fracStr(n1 * (L / d1) + n2 * (L / d2), L), 'You added the fractions instead of subtracting.', 'setup'], fracStr(N + D, D));
    if (op === '×') wrongs.push([fracStr(n1 * d2, d1 * n2), `You inverted ${n2}/${d2}. Only division flips the second fraction.`, 'setup'], [fracStr(n1 * (L / d1) + n2 * (L / d2), L), 'You added the fractions instead of multiplying.', 'setup'], fracStr(N * 2, D));
    if (op === '÷') wrongs.push([fracStr(n1 * n2, d1 * d2), `You multiplied straight across. Flip the divisor to ${d2}/${n2} first.`, 'setup'], [fracStr(d1 * n2, n1 * d2), `You flipped ${n1}/${d1}. Flip the second fraction, the divisor, instead.`, 'setup'], fracStr(N + D, D));
    wrongs.push(fracStr(N + 1, D), fracStr(Math.max(1, N - 1), D), fracStr(N, D + 1));
    let steps;
    if (op === '+' || op === '−') steps = [
      `Find a common denominator: ${L}.`,
      `${n1}/${d1} = ${n1 * (L / d1)}/${L} and ${n2}/${d2} = ${n2 * (L / d2)}/${L}.`,
      `${op === '+' ? 'Add' : 'Subtract'} the numerators: ${n1 * (L / d1)} ${op} ${n2 * (L / d2)} = ${N}, so the answer is ${N}/${L}.`,
      `Reduce / change to a mixed number: <b>${correct}</b>.`];
    else if (op === '×') steps = [`Multiply numerators: ${n1} × ${n2} = ${N}. Multiply denominators: ${d1} × ${d2} = ${D}.`, `${N}/${D} reduces to <b>${correct}</b>.`];
    else steps = [`Invert the second fraction (the divisor): ${n2}/${d2} → ${d2}/${n2}.`, `Multiply: ${n1}/${d1} × ${d2}/${n2} = ${N}/${D}.`, `Reduce: <b>${correct}</b>.`];
    return textQ({ stem: `Solve and reduce to lowest terms: <b>${n1}/${d1} ${op} ${n2}/${d2}</b>`, correct, wrongs, source: SRC_ARITH, noRound: true, explain: explain({ steps }) });
  }

  function fractionToDecimal() {
    const d = pick([3, 6, 7, 8, 9, 11, 12, 16]);
    const n = int(1, d - 1);
    const places = pick([1, 2, 2, 3]);
    const v = n / d;
    return numQ({
      stem: `Convert the fraction <b>${n}/${d}</b> to a decimal.`, correct: v, places,
      wrongs: [[d / n, `You divided ${d} by ${n}. Divide the top by the bottom: ${n} ÷ ${d}.`, 'setup'], [Math.floor(v * Math.pow(10, places)) / Math.pow(10, places), 'You cut off the extra digits instead of rounding.', 'rounding'], [v * 10, 'You moved the decimal point one place too far right.', 'calc'], [v / 10, 'You moved the decimal point one place too far left.', 'calc']],
      calc: `${n} ÷ ${d}`,
      source: 'Craig Ch 1 · Rewald Ch 3',
      explain: explain({ steps: [`Divide the numerator by the denominator: ${n} ÷ ${d} = ${fmt(v, 6)}…`, `Look at the digit to the right of the ${MM.ROUND_WORDS[places]} place: 5 or more rounds up, 4 or less stays.`, `Answer: <b>${fmtR(v, places)}</b>`] }),
    });
  }

  function percents() {
    const kind = pick(['d2p', 'p2d', 'f2p', 'pOf', 'p2f', 'r2p']);
    if (kind === 'd2p') {
      const v = pick([0.375, 1.25, 0.05, 0.6, 0.875, 0.025, 2.5, 0.125, 0.45, 0.005]);
      const c = fmt(v * 100) + '%';
      return textQ({ stem: `Write the decimal <b>${fmt(v)}</b> as a percent.`, correct: c, wrongs: [[fmt(v * 10) + '%', 'You moved the decimal 1 place. Move it 2 places right (× 100).', 'conversion'], [fmt(v) + '%', 'You added % without moving the decimal point 2 places right.', 'conversion'], [fmt(v * 1000) + '%', 'You moved the decimal 3 places. Move it 2 places right (× 100).', 'conversion'], [fmt(v / 100) + '%', 'You moved the decimal left. Decimal to percent moves it 2 places right.', 'conversion']], source: 'Simmers 13:1 · Rewald Ch 11', noRound: true, explain: explain({ steps: ['To change a decimal to a percent, move the decimal point 2 places to the RIGHT (× 100) and add %.', `${fmt(v)} × 100 = <b>${c}</b>`] }) });
    }
    if (kind === 'p2d') {
      const p = pick([125.5, 7.5, 0.9, 45, 0.45, 12.5, 3, 150, 0.25]);
      const c = fmt(p / 100);
      return textQ({ stem: `Write <b>${fmt(p)}%</b> as a decimal.`, correct: c, wrongs: [[fmt(p / 10), 'You moved the decimal 1 place. Move it 2 places left (÷ 100).', 'conversion'], [fmt(p / 1000), 'You moved the decimal 3 places. Move it 2 places left (÷ 100).', 'conversion'], [fmt(p * 100), 'You moved the decimal right. Percent to decimal moves it 2 places left.', 'conversion'], [fmt(p), 'You dropped the % without moving the decimal 2 places left.', 'conversion']], source: 'Simmers 13:1 · Rewald Ch 11', noRound: true, explain: explain({ steps: ['To change a percent to a decimal, drop the % and move the decimal point 2 places to the LEFT (÷ 100).', `${fmt(p)} ÷ 100 = <b>${c}</b>`] }) });
    }
    if (kind === 'f2p') {
      const [n, d] = pick([[7, 8], [3, 8], [3, 5], [1, 4], [2, 5], [1, 8], [5, 16], [3, 20], [9, 25], [1, 3], [2, 3], [5, 6]]);
      const v = (n / d) * 100;
      return numQ({ stem: `Express <b>${n}/${d}</b> as a percent.`, correct: v, places: 1, unit: '%', wrongs: [[(d / n) * 100, `You divided ${d} by ${n}. Divide the top by the bottom: ${n} ÷ ${d}.`, 'setup'], [n / d, 'You forgot to multiply by 100 to make a percent.', 'conversion'], [(n / d) * 10, 'You multiplied by 10. A percent needs × 100.', 'conversion']], calc: `${n} ÷ ${d} × 100`, source: 'Simmers 13:1 · Rewald Ch 3', explain: explain({ steps: [`Divide: ${n} ÷ ${d} = ${fmt(n / d, 5)}`, `Multiply by 100 and add %: <b>${fmtR(v, 1)}%</b>`] }) });
    }
    if (kind === 'pOf') {
      const p = pick([12, 26.1, 36, 15, 8.5, 42, 64, 7.2]);
      const N = step(150, 9000, 1) ;
      const v = (p / 100) * N;
      const what = pick(['patients were seen at the clinic', 'employees work at the hospital', 'students took the health screening', 'residents live in the care facility']);
      return numQ({ stem: `${fmt(N)} ${what}. ${fmt(p)}% of them had their flu vaccine. How many people is that?`, correct: v, places: 0, wrongs: [[p * N, `You multiplied by ${fmt(p)}, not ${fmt(p / 100)}. Change the percent to a decimal first.`, 'conversion'], [N / p, 'You divided by the percent instead of multiplying by it.', 'setup'], [(p / 10) * N, `You moved the decimal only 1 place. ${fmt(p)}% = ${fmt(p / 100)}.`, 'conversion'], [N - v, 'You found the people who did NOT get the vaccine.', 'misread']], calc: `${fmt(p)} ÷ 100 × ${fmt(N)}`, source: 'Simmers 13:1', explain: explain({ steps: [`Change the percent to a decimal: ${fmt(p)}% = ${fmt(p / 100)}.`, `Multiply: ${fmt(p / 100)} × ${fmt(N)} = ${fmt(v, 4)}.`, `Counts of people are rounded to a whole number: <b>${fmtR(v, 0)}</b>.`] }) });
    }
    if (kind === 'p2f') {
      const p = pick([5, 20, 25, 40, 75, 12.5, 2, 60, 35, 8]);
      const [n, d] = p === 12.5 ? [1, 8] : reduce(p, 100);
      const c = `${n}/${d}`;
      return textQ({ stem: `Write <b>${fmt(p)}%</b> as a fraction in lowest terms.`, correct: c, wrongs: [[`${p}/10`, 'You put the number over 10. A percent is the number over 100.', 'conversion'], [`${d}/${n}`, 'You flipped the fraction upside down.', 'setup'], [`1/${p}`, 'A percent is the number over 100, not 1 over the number.', 'setup'], [`${n}/${d * 10}`, 'You used 1,000 as the denominator. A percent is over 100.', 'conversion']].filter((w) => w[0] !== c), source: 'Simmers 13:1', noRound: true, explain: explain({ steps: [`Put the number over 100: ${fmt(p)}/100.`, `Reduce to lowest terms: <b>${c}</b>.`] }) });
    }
    const [a, b] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 8], [3, 10], [1, 20], [7, 10]]);
    const v = (a / b) * 100;
    return numQ({ stem: `Express the ratio <b>${a}:${b}</b> as a percent.`, correct: v, places: 1, unit: '%', wrongs: [[(b / a) * 100, `You divided ${b} by ${a}. The ratio ${a}:${b} means ${a} ÷ ${b}.`, 'setup'], [a / b, 'You forgot to multiply by 100 to make a percent.', 'conversion'], [(a / (a + b)) * 100, `You divided by the total ${a + b}. The ratio ${a}:${b} means ${a} ÷ ${b}.`, 'setup']], calc: `${a} ÷ ${b} × 100`, source: 'Simmers 13:1 · Rewald Ch 9', explain: explain({ steps: [`A ratio a:b means a ÷ b.`, `${a} ÷ ${b} = ${fmt(a / b)}`, `× 100 → <b>${fmtR(v, 1)}%</b>`] }) });
  }

  function proportion() {
    const sets = [
      () => { const ft = int(2, 9); return { stem: `Use a proportion: 1 ft : 12 in = x ft : ${ft * 12} in. Solve for x.`, a: 1, b: 12, c: ft * 12, unit: 'ft' }; },
      () => { const b = pick([4, 5, 6, 8, 10, 12, 25]); const a = int(1, 9); const k = int(2, 12); return { stem: `Solve for x: <b>${a}/${b} = x/${b * k}</b>`, a, b, c: b * k, unit: '' }; },
      () => { const per = pick([2, 3, 4, 5]); const k = int(2, 9); return { stem: `A solution contains ${per} g of drug in 100 mL. How many grams are in ${100 * k} mL? (Set up ${per} g : 100 mL = x g : ${100 * k} mL)`, a: per, b: 100, c: 100 * k, unit: 'g' }; },
    ];
    const s = pick(sets)();
    const x = (s.a * s.c) / s.b;
    return numQ({ stem: s.stem, correct: x, places: 1, unit: s.unit, wrongs: [[(s.b * s.c) / s.a, `You flipped one ratio. Multiply ${s.a} × ${fmt(s.c)}, then divide by ${s.b}.`, 'setup'], [s.c / s.a, `You divided ${fmt(s.c)} by ${s.a} and skipped the ${s.b}. Cross-multiply.`, 'setup'], [(s.a * s.b) / s.c, `You multiplied the wrong pair. Multiply ${s.a} × ${fmt(s.c)}, then divide by ${s.b}.`, 'setup'], [s.c - s.b + s.a, 'You added and subtracted. A proportion is solved by multiplying and dividing.', 'setup']], calc: `${s.a} × ${fmt(s.c)} ÷ ${s.b}`, source: 'Simmers 13:1 · Rewald Ch 9', explain: explain({ rp: [`${s.a}/${s.b} = x/${fmt(s.c)}`, `Cross-multiply: ${s.b} × x = ${s.a} × ${fmt(s.c)}`, `x = ${fmt(s.a * s.c)} ÷ ${s.b} = <b>${fmtR(x, 1)}${s.unit ? ' ' + s.unit : ''}</b>`] }) });
  }

  function roundingDrill() {
    const v = int(1000, 99999) + (int(100, 999) * 10 + int(1, 9)) / 10000;
    const target = pick([{ p: 0, w: 'whole number' }, { p: 1, w: 'tenth' }, { p: 2, w: 'hundredth' }, { p: 3, w: 'thousandth' }, { p: -1, w: 'ten' }, { p: -2, w: 'hundred' }]);
    const r = (p) => (p >= 0 ? roundTo(v, p) : Math.round(v / Math.pow(10, -p)) * Math.pow(10, -p));
    const fm = (x) => fmt(x, 4);
    const correct = fm(r(target.p));
    const trunc = target.p >= 0 ? Math.floor(v * Math.pow(10, target.p)) / Math.pow(10, target.p) : Math.floor(v / Math.pow(10, -target.p)) * Math.pow(10, -target.p);
    const u = Math.pow(10, -target.p);
    const PW = { 4: 'ten-thousandth', 3: 'thousandth', 2: 'hundredth', 1: 'tenth', 0: 'whole number', '-1': 'ten', '-2': 'hundred', '-3': 'thousand' };
    const PWX = { 4: 'ten-thousandth', 5: 'hundred-thousandth', [-1]: 'ten', [-2]: 'hundred', [-3]: 'thousand' };
    const wrongs = [[fm(trunc), 'You cut off the digits instead of rounding. Check the next digit.', 'rounding'], [fm(r(target.p + 1)), `You rounded to the nearest ${PW[target.p + 1] || PWX[target.p + 1]}, not the ${target.w}.`, 'rounding'], [fm(r(target.p - 1)), `You rounded to the nearest ${PW[target.p - 1] || PWX[target.p - 1]}, not the ${target.w}.`, 'rounding'], [fm(r(target.p + 2)), `You rounded to the nearest ${PW[target.p + 2] || PWX[target.p + 2]}, not the ${target.w}.`, 'rounding'], fm(r(target.p) + u), fm(r(target.p) - u), fm(trunc - u), fm(r(target.p) + 2 * u), fm(r(target.p) + 3 * u)];
    return textQ({ stem: `Round <b>${fmt(v, 4)}</b> to the nearest <b>${target.w}</b>.`, correct, wrongs, source: 'Simmers 13:1 · Rewald Ch 2', noRound: true, explain: explain({ steps: [`Find the ${target.w}s place, then look at the digit immediately to its right.`, `5 or more → round up; 4 or less → leave it and drop the rest.`, `Answer: <b>${correct}</b>`] }) });
  }

  function decimalOps() {
    if (chance(0.5)) {
      const a = pick([2.75, 4.5, 0.35, 1.25, 3.6, 0.125, 12.4, 0.06]), b = pick([1.25, 0.75, 0.4, 2.5, 0.08, 1.5, 3.2]);
      const v = a * b;
      return numQ({ stem: `Multiply: <b>${fmt(a)} × ${fmt(b)}</b>`, correct: v, format: (x) => fmt(x, 6), noRound: true, wrongs: [[v * 10, 'You placed the decimal 1 place too far right. Count the decimal places in both numbers.', 'calc'], [v / 10, 'You placed the decimal 1 place too far left. Count the decimal places in both numbers.', 'calc'], [a + b, 'You added the numbers instead of multiplying.', 'setup'], [v / 100, 'You placed the decimal 2 places too far left. Count the decimal places in both numbers.', 'calc']], calc: `${fmt(a)} × ${fmt(b)}`, source: 'Simmers 13:1 · Craig Ch 1', explain: explain({ steps: ['Multiply as if they were whole numbers.', 'Count the total digits to the right of the decimal point in both numbers, and place the decimal point that many places from the right.', `${fmt(a)} × ${fmt(b)} = <b>${fmt(v, 6)}</b>`] }) });
    }
    const a = pick([10.5, 0.25, 1.5, 7.2, 3.75, 0.9, 12.6, 4.25]), b = pick([4.5, 0.4, 0.75, 0.3, 1.2, 0.06, 2.5]);
    const v = a / b;
    return numQ({ stem: `Divide: <b>${fmt(a)} ÷ ${fmt(b)}</b>`, correct: v, places: 1, wrongs: [[b / a, `You divided ${fmt(b)} by ${fmt(a)}. Divide ${fmt(a)} by ${fmt(b)}.`, 'setup'], [v * 10, 'You placed the decimal 1 place too far right.', 'calc'], [v / 10, 'You placed the decimal 1 place too far left.', 'calc'], [a * b, 'You multiplied instead of dividing.', 'setup']], calc: `${fmt(a)} ÷ ${fmt(b)}`, source: 'Simmers 13:1 · Craig Ch 1', explain: explain({ steps: ['Move the divisor’s decimal point to the right until it is a whole number; move the dividend’s decimal point the same number of places.', `${fmt(a)} ÷ ${fmt(b)} = ${fmt(v, 5)}`, `Rounded: <b>${fmtR(v, 1)}</b>`] }) });
  }

  function courseTablets() {
    const tabs = pick([0.5, 1, 1.5, 2, 2.5]);
    const q = pick([4, 6, 8, 12]);
    let days = int(3, 14);
    const perDay = 24 / q;
    if (!Number.isInteger(tabs * perDay * days)) days += 1; // keep the total a whole number of tablets
    const v = tabs * perDay * days;
    return numQ({ stem: `An order reads: ${fracStr(tabs * 2, 2)} tablet(s) every ${q} hours for ${days} days. How many tablets are needed for the full course?`, correct: v, places: 0, unit: 'tablets', wrongs: [[tabs * days, `You gave one dose a day. Every ${q} hours is ${perDay} doses a day.`, 'setup'], [tabs * q * days, `You multiplied by ${q} hours. Doses per day = 24 ÷ ${q} = ${perDay}.`, 'setup'], [tabs * (perDay - 1) * days, `You counted ${perDay - 1} doses a day. 24 ÷ ${q} = ${perDay}.`, 'calc'], [tabs * perDay, `You found one day of tablets, not the full ${days}-day course.`, 'misread']], source: 'Simmers 13:1 · Rewald Ch 3',
      explain: explain({ da: { factors: [[`${fmt(tabs)} tab`, 'dose'], [`${perDay} doses`, 'day'], `${days} days`], result: `${fmt(v)} tablets` }, rp: [`Doses per day = 24 hr ÷ ${q} hr = ${perDay}`, `Tablets per day = ${fmt(tabs)} × ${perDay} = ${fmt(tabs * perDay)}`, `${fmt(tabs * perDay)} tab : 1 day = x tab : ${days} days → x = <b>${fmt(v)}</b>`] }) });
  }

  MM.registerTopic({ id: 'arith', name: 'Fractions, Decimals, Percents & Rounding', category: 'essentials', sources: SRC_ARITH, gens: [fractionOps, fractionToDecimal, percents, percents, proportion, roundingDrill, decimalOps, courseTablets] });

  /* ================= 2. Roman numerals ================= */
  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const toRoman = (n) => { let s = ''; for (const [v, r] of ROM) while (n >= v) { s += r; n -= v; } return s; };
  const additive = (n) => { let s = ''; for (const [v, r] of [[1000, 'M'], [500, 'D'], [100, 'C'], [50, 'L'], [10, 'X'], [5, 'V'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
  MM.toRoman = toRoman;
  const romanN = () => (chance(0.55) ? int(1, 39) : chance(0.6) ? int(40, 150) : pick([400, 450, 500, 900, 990, 1000, 1500, 1990, 2024, 1949, 640]));
  const SRC_ROM = 'Simmers 13:3 · Craig Ch 1 · Rewald Ch 2';
  const romSteps = (n) => {
    const parts = []; let m = n;
    for (const [v, r] of ROM) while (m >= v) { parts.push(`${r} = ${v}`); m -= v; }
    return [`Break the number into place values: ${parts.join(', ')}.`, 'A smaller numeral BEFORE a larger one is subtracted (IV = 4, IX = 9, XL = 40, XC = 90); a smaller numeral AFTER a larger one is added (VI = 6).', 'No numeral repeats more than 3 times in a row; only I, X and C are used to subtract.'];
  };

  function arabicToRoman() {
    const n = romanN();
    const c = toRoman(n);
    const wrongs = [additive(n), toRoman(n + 1), toRoman(Math.max(1, n - 1)), toRoman(n + 10), c.split('').reverse().join(''), toRoman(n + 2), toRoman(n + 5), toRoman(n + 50)].filter((w) => w !== c);
    return textQ({ stem: `Write <b>${fmt(n)}</b> as a Roman numeral.`, correct: c, wrongs, source: SRC_ROM, noRound: true, explain: explain({ steps: romSteps(n).concat([`Answer: <b>${c}</b>`]) }) });
  }
  function romanToArabic() {
    const n = romanN();
    const r = toRoman(n);
    const misread = r.split('').reduce((s, ch) => s + { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }[ch], 0);
    const lower = n <= 39 && chance(0.4);
    return numQ({ stem: `What is the value of the Roman numeral <b>${lower ? r.toLowerCase() : r}</b>?`, correct: n, noRound: true, format: (x) => fmt(Math.round(x)), wrongs: [[misread, 'You added every numeral. A smaller numeral before a larger one is subtracted.', 'setup'], n + 1, n - 1, n + 10, n - 10], source: SRC_ROM, explain: explain({ steps: romSteps(n).concat(lower ? ['Lowercase numerals (i, v, x) are often used with medication doses; they have the same values.'] : []).concat([`Answer: <b>${fmt(n)}</b>`]) }) });
  }
  function romanSS() {
    const whole = int(0, 4);
    const r = whole ? toRoman(whole).toLowerCase() + 'ss' : 'ss';
    const v = whole + 0.5;
    const item = pick(['grains', 'tablets', 'teaspoonfuls', 'fluid ounces']);
    return numQ({ stem: `A medication order reads <b>${item === 'grains' ? 'gr ' + r : r + ' ' + item}</b>. How many ${item} is this?`, correct: v, noRound: true, format: (x) => fmt(x), wrongs: [whole + 2, [whole, 'You left out the ss. ss means one-half.', 'misread'], [whole + 1, 'You read ss as 1. ss means one-half.', 'misread'], whole * 2 + 0.5, whole + 5].filter((x) => x !== v), source: 'Simmers 13:3, 13:5 · Rewald Ch 2', explain: explain({ steps: ['“ss” means one-half (½).', `${whole ? toRoman(whole).toLowerCase() + ' = ' + whole + ', plus ' : ''}ss = ½ → <b>${fmt(v)}</b> ${item}.`] }) });
  }
  function romanArith() {
    const a = int(4, 49); let b = int(2, 29); if (b === a) b++;
    const op = pick(['+', '−']);
    const x = op === '+' ? a + b : Math.max(a, b) - Math.min(a, b);
    const [p, q] = op === '+' ? [a, b] : [Math.max(a, b), Math.min(a, b)];
    return numQ({ stem: `A supply closet had <b>${toRoman(p)}</b> boxes of gloves. ${op === '+' ? `<b>${toRoman(q)}</b> more boxes were delivered.` : `<b>${toRoman(q)}</b> boxes were used.`} How many boxes are there now? (answer in Arabic numerals)`, correct: x, noRound: true, format: (v) => fmt(Math.round(v)), wrongs: [x + 2, x - 2, op === '+' ? [p - q, 'You subtracted. More boxes were delivered, so add.', 'misread'] : [p + q, 'You added. Boxes were used, so subtract.', 'misread'], x + 10], calc: `${p} ${op} ${q}`, source: SRC_ROM, explain: explain({ steps: [`${toRoman(p)} = ${p} and ${toRoman(q)} = ${q}.`, `${p} ${op} ${q} = <b>${x}</b>`] }) });
  }
  function romanDisp() {
    const n = pick([12, 14, 18, 24, 28, 30, 36, 40, 44, 45, 49, 56, 60, 90, 99, 120]);
    const r = toRoman(n);
    return numQ({ stem: `A prescription says “Disp #<b>${r}</b> capsules.” How many capsules should be dispensed?`, correct: n, noRound: true, format: (v) => fmt(Math.round(v)), wrongs: [[r.split('').reduce((s, ch) => s + { I: 1, V: 5, X: 10, L: 50, C: 100 }[ch], 0), 'You added every numeral. A smaller numeral before a larger one is subtracted.', 'setup'], n + 10, n - 1, n + 1], source: 'Rewald Ch 2, 7', explain: explain({ steps: romSteps(n).concat([`Dispense <b>${n}</b> capsules.`]) }) });
  }
  MM.registerTopic({ id: 'roman', name: 'Roman Numerals', category: 'essentials', sources: SRC_ROM, gens: [arabicToRoman, romanToArabic, romanSS, romanArith, romanDisp] });

  /* ================= 3. Estimating & solving for x ================= */
  const SRC_ALG = 'Simmers 13:2 · Rewald Ch 8';
  function solveX() {
    const x = int(2, 60);
    const forms = [
      () => { const a = int(2, 15); return { eq: `${a}x = ${a * x}`, steps: [`Divide both sides by ${a}.`], calc: `${a * x} ÷ ${a}`, wr: [[a * x * a, `You multiplied by ${a}. Undo multiplication by dividing both sides by ${a}.`, 'setup'], [a * x - a, `You subtracted ${a}. ${a}x means ${a} times x, so divide by ${a}.`, 'setup'], [a, `You gave the number in front of x. Divide ${a * x} by ${a} to find x.`, 'misread']] }; },
      () => { const a = pick([2, 3, 4, 5, 10].filter((d) => x % d === 0).concat([1]).filter((d) => d > 1)); if (!a) return null; return { eq: `x ÷ ${a} = ${fmt(x / a)}`, steps: [`Multiply both sides by ${a}.`], calc: `${fmt(x / a)} × ${a}`, wr: [[x / a / a, `You divided by ${a} again. Undo division by multiplying both sides by ${a}.`, 'setup'], [x / a + a, `You added ${a}. Undo division by multiplying both sides by ${a}.`, 'setup'], x + a] }; },
      () => { const a = int(5, 400); return { x: x + a, eq: `x − ${a} = ${x}`, steps: [`Add ${a} to both sides: x = ${x} + ${a}.`], calc: `${x} + ${a}`, wr: [[x - a, `You subtracted ${a}. Undo subtraction by adding ${a} to both sides.`, 'setup'], [x, `You copied the right side. Add ${a} to both sides to get x alone.`, 'setup'], x + a + 1] }; },
      () => { const a = int(2, 30), b = int(5, 99); return { eq: `${a}x + ${b} = ${a * x + b}`, steps: [`Subtract ${b} from both sides: ${a}x = ${a * x}.`, `Divide by ${a}.`], calc: `${a * x + b} − ${b} = ÷ ${a} =`, wr: [[(a * x + b + b) / a, `You added ${b} instead of subtracting it from both sides.`, 'setup'], [a * x, `You stopped at ${a}x = ${a * x}. Divide by ${a} to finish.`, 'setup'], [(a * x + b) / a, `You divided by ${a} before subtracting ${b}.`, 'setup']] }; },
      () => { const p = pick([2, 3, 4]), q = pick([3, 5, 7]); const xx = q * int(2, 12); if (p >= q) return null; return { x: xx, eq: `(${p}/${q})x = ${(p * xx) / q}`, steps: [`Multiply both sides by the reciprocal ${q}/${p}.`], calc: `${fmt((p * xx) / q)} × ${q} ÷ ${p}`, wr: [[(p * xx) / q * p / q, `You multiplied by ${p}/${q}. Multiply by its reciprocal, ${q}/${p}.`, 'setup'], [(p * xx) / q / q, `You divided by ${q}. Multiply by the reciprocal ${q}/${p}.`, 'setup'], [(p * xx) / q, `You copied the right side. Multiply by ${q}/${p} to get x alone.`, 'setup']] }; },
      () => { const a = pick([0.1, 0.01, 0.5, 0.25]); return { eq: `${fmt(a)}x = ${fmt(a * x)}`, steps: [`Divide both sides by ${fmt(a)} (same as multiplying by ${fmt(1 / a)}).`], calc: `${fmt(a * x)} ÷ ${fmt(a)}`, wr: [[a * a * x, `You multiplied by ${fmt(a)}. Divide both sides by ${fmt(a)} instead.`, 'setup'], [x * 10, 'Decimal slip: your answer is 10 times too big.', 'calc'], [x / 10, 'Decimal slip: your answer is 10 times too small.', 'calc']] }; },
    ];
    let f = null; while (!f) f = pick(forms)();
    const ans = f.x || x;
    return numQ({ stem: `Solve for x: <b>${f.eq}</b>`, correct: ans, places: 2, roundOverride: '', wrongs: f.wr, calc: f.calc, source: SRC_ALG, explain: explain({ steps: ['Whatever you do to one side of the equation, do to the other side.'].concat(f.steps).concat([`x = <b>${fmt(ans)}</b>`, `Check: substitute ${fmt(ans)} back into the equation.`]) }) });
  }
  function estimate() {
    const a = int(12, 98), b = int(12, 98);
    const ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10;
    if (ra === 0 || rb === 0) return null;
    const v = ra * rb;
    return numQ({ stem: `Estimate <b>${a} × ${b}</b> by first rounding each number to the nearest ten.`, correct: v, noRound: true, format: (x) => fmt(Math.round(x)), wrongs: [[v / 10, 'You dropped a zero. Two numbers ending in 0 give two zeros.', 'calc'], [v * 10, 'You added an extra zero. Two numbers ending in 0 give two zeros.', 'calc'], a * b === v ? v + 100 : [a * b, `That is the exact product. Round to ${ra} and ${rb} first.`, 'misread']], source: 'Simmers 13:2 · Rewald Ch 8', explain: explain({ steps: [`Round: ${a} → ${ra}, ${b} → ${rb}.`, `${ra} × ${rb}: multiply ${ra / 10} × ${rb / 10} = ${(ra / 10) * (rb / 10)}, then add the two zeros → <b>${fmt(v)}</b>.`, `The exact answer (${fmt(a * b)}) should be close to the estimate, which is a good check for misplaced decimals.`] }) });
  }
  function average() {
    const n = int(4, 6);
    const kind = pick([{ l: 'pulse readings', u: 'beats/min', lo: 62, hi: 104 }, { l: 'slides stained per hour', u: 'slides', lo: 9, hi: 18 }, { l: 'blood glucose readings', u: 'mg/dL', lo: 80, hi: 190 }]);
    const vals = Array.from({ length: n }, () => int(kind.lo, kind.hi));
    const sum = vals.reduce((a, b) => a + b, 0);
    const v = sum / n;
    const sorted = vals.slice().sort((a, b) => a - b);
    return numQ({ stem: `Find the average (mean) of these ${kind.l}: ${vals.join(', ')}.`, correct: v, places: 1, unit: kind.u, wrongs: [[sum / (n - 1), `You divided by ${n - 1}. There are ${n} values, so divide by ${n}.`, 'setup'], [sum / (n + 1), `You divided by ${n + 1}. There are ${n} values, so divide by ${n}.`, 'setup'], [(sorted[0] + sorted[n - 1]) / 2, 'You averaged only the highest and lowest values. Add all of them.', 'setup']], calc: `${vals.join(' + ')} = ÷ ${n} =`, source: 'Simmers 13:2 · Rewald Ch 3', explain: explain({ steps: [`Add the values: ${vals.join(' + ')} = ${sum}.`, `Divide by the number of values (${n}): ${sum} ÷ ${n} = ${fmt(v, 4)}.`, `Rounded: <b>${fmtR(v, 1)}</b>`] }) });
  }
  function stockWord() {
    const per = pick([30, 60, 90]);
    const filled = int(2, 5);
    const bottles = int(6, 40);
    const stock = per * filled + per * bottles;
    return numQ({ stem: `A pharmacy has ${fmt(stock)} tablets in stock. After filling ${filled} prescriptions of ${per} tablets each, the rest are repackaged into bottles of ${per}. How many bottles can be filled?`, correct: bottles, noRound: true, format: (x) => fmt(Math.round(x)), wrongs: [[stock / per, `You forgot to take out the ${filled} filled prescriptions first.`, 'setup'], [(stock - per) / per, `You took out only one prescription. ${filled} were filled.`, 'misread'], bottles - 1, bottles + filled], calc: `${fmt(stock)} ÷ ${per} − ${filled} =`, source: 'Rewald Ch 8', explain: explain({ steps: [`Let n = number of ${per}-tablet bottles.`, `Tablets left: ${fmt(stock)} − (${filled} × ${per}) = ${fmt(stock - filled * per)}.`, `n = ${fmt(stock - filled * per)} ÷ ${per} = <b>${bottles}</b>`] }) });
  }
  function maxDose() {
    const tab = pick([250, 325, 500]);
    const tabs = pick([1, 2]);
    const q = pick([4, 6, 8]);
    const days = int(3, 10);
    const v = tabs * (24 / q) * days;
    return numQ({ stem: `An order reads ${tabs * tab} mg every ${q} hours around the clock for ${days} days. Only ${tab}-mg tablets are available. How many tablets are needed in total?`, correct: v, noRound: true, format: (x) => fmt(Math.round(x)), unit: 'tablets', wrongs: [[tabs * days, `You gave one dose a day. Every ${q} hours is ${24 / q} doses a day.`, 'setup'], [(24 / q) * days, `You used 1 tablet per dose. ${tabs * tab} mg needs ${tabs} tablets each dose.`, 'setup'], [tabs * q * days, `You multiplied by ${q} hours. Doses per day = 24 ÷ ${q} = ${24 / q}.`, 'setup'], v / 2], source: 'Rewald Ch 8', explain: explain({ da: { factors: [[`${tabs * tab} mg`, 'dose'], ['1 tab', `${tab} mg`], [`${24 / q} doses`, 'day'], `${days} days`], result: `${v} tablets` }, rp: [`${tab} mg : 1 tab = ${tabs * tab} mg : x → x = ${tabs} tablet(s) per dose`, `${tabs} × ${24 / q} doses/day × ${days} days = <b>${v}</b>`] }) });
  }
  MM.registerTopic({ id: 'algebra', name: 'Estimating & Solving for x', category: 'essentials', sources: SRC_ALG, gens: [solveX, solveX, estimate, average, stockWord, maxDose] });

  /* ================= 4. Angles (Simmers 13:4) ================= */
  const ANG = [
    ['At what angle to the skin is an <b>intramuscular (IM)</b> injection given?', '90°', ['45°', '25°', '10° to 15°']],
    ['At what angle to the skin is a <b>subcutaneous (SUBCU)</b> injection given?', '45°', ['90°', '25°', '10° to 15°']],
    ['At what angle to the skin is an <b>intravenous (IV)</b> injection given?', '25°', ['90°', '45°', '10° to 15°']],
    ['At what angle to the skin is an <b>intradermal (ID)</b> injection given?', '10° to 15°', ['90°', '45°', '25°']],
    ['A needle enters the skin at 45°. Which type of injection is this most likely to be?', 'Subcutaneous', ['Intramuscular', 'Intravenous', 'Intradermal']],
    ['Which injection is given at the <b>smallest</b> angle to the skin?', 'Intradermal', ['Intramuscular', 'Subcutaneous', 'Intravenous']],
    ['Which injection is given straight in, perpendicular to the skin?', 'Intramuscular', ['Intradermal', 'Subcutaneous', 'Intravenous']],
    ['To help breathing and prevent aspiration, the head of the bed is commonly raised to what angle?', '30° to 45°', ['90°', '10° to 15°', '0°']],
    ['A bed that is completely flat is at what angle to the reference plane?', '0°', ['90°', '180°', '45°']],
    ['How many degrees are in a full circle?', '360°', ['180°', '90°', '270°']],
    ['An object pointing straight up from a flat surface (perpendicular) makes what angle?', '90°', ['45°', '180°', '0°']],
    ['An angle halfway between flat (0°) and straight up (90°) is:', '45°', ['30°', '60°', '135°']],
    ['A person stands upright and raises one arm straight out to the side. The arm is at about what angle to the body?', '90°', ['45°', '180°', '135°']],
    ['Halfway around a circle is how many degrees?', '180°', ['90°', '360°', '270°']],
    ['Three-quarters of the way around a circle is how many degrees?', '270°', ['225°', '315°', '180°']],
    ['After hip surgery an order limits hip flexion to “no more than 90°.” What does the 90° describe?', 'The maximum movement allowed at the joint', ['The injection angle for pain medicine', 'The head-of-bed elevation', 'The minimum exercise required']],
    ['Which health care workers compare a patient’s range of motion (in degrees) to the normal range?', 'Physicians and physical therapists', ['Pharmacy technicians', 'Medical coders', 'Dietitians']],
    ['What do we call the real or imaginary flat surface that an angle is measured from?', 'The reference plane', ['The vertex', 'The protractor', 'The baseline vital']],
  ];
  const ANGLE_ROUTE = { '90°': 'intramuscular (IM)', '45°': 'subcutaneous (SUBCU)', '25°': 'intravenous (IV)', '10° to 15°': 'intradermal (ID)' };
  const ROUTE_ANGLE = { Intramuscular: '90°', Subcutaneous: '45°', Intravenous: '25°', Intradermal: '10° to 15°' };
  const angleWhy = (w) => (ANGLE_ROUTE[w] ? [w, `${w} is the angle for ${ANGLE_ROUTE[w]} injections.`, 'misread'] : ROUTE_ANGLE[w] ? [w, `${w} injections are given at ${ROUTE_ANGLE[w]}.`, 'misread'] : w);
  const angleGens = [() => { const i = int(0, ANG.length - 1); const [s, c, w] = ANG[i]; return textQ({ stem: s, correct: c, wrongs: i < 7 ? w.map(angleWhy) : w, source: 'Simmers 13:4', noRound: true, explain: explain({ steps: [`<b>${c}</b>.`, 'Injection angles (skin = reference plane): IM 90°, SUBCU 45°, IV 25°, ID 10°–15°. Flat = 0°, perpendicular = 90°, half circle = 180°, full circle = 360°.'] }) }); }];
  MM.registerTopic({ id: 'angles', name: 'Angles', category: 'essentials', sources: 'Simmers 13:4', gens: angleGens });

  /* ================= 5. Standard deviation (official HOSA formula sheet) ================= */
  const SRC_SD = 'HOSA Reference Materials Summary (official formula sheet)';
  const SETS = [
    { l: 'resting heart rates (beats/min)', lo: 60, hi: 96, dp: 0 },
    { l: 'oral temperatures (°F)', lo: 97.4, hi: 99.8, dp: 1 },
    { l: 'fasting blood glucose values (mg/dL)', lo: 78, hi: 122, dp: 0 },
    { l: 'systolic blood pressures (mm Hg)', lo: 104, hi: 146, dp: 0 },
    { l: 'respiratory rates (breaths/min)', lo: 12, hi: 22, dp: 0 },
  ];
  function sdData() {
    const s = pick(SETS); const n = int(4, 6);
    const f = Math.pow(10, s.dp);
    const vals = Array.from({ length: n }, () => Math.round((s.lo + MM.rand() * (s.hi - s.lo)) * f) / f);
    const mean = vals.reduce((a, b) => a + b, 0) / n;
    const ss = vals.reduce((a, v) => a + (v - mean) * (v - mean), 0);
    return { s, n, vals, mean, ss, sd: Math.sqrt(ss / (n - 1)), psd: Math.sqrt(ss / n) };
  }
  function sdQ() {
    const d = sdData();
    if (d.sd === 0) return null;
    const places = pick([1, 2]);
    return numQ({ stem: `A nurse records these ${d.s.l}: <b>${d.vals.map((v) => fmt(v)).join(', ')}</b>. Find the <b>sample standard deviation</b>.`, correct: d.sd, places, wrongs: [[d.psd, `You divided by n = ${d.n}. Sample SD divides by n − 1 = ${d.n - 1}.`, 'setup'], [d.ss / (d.n - 1), 'That is the variance. Take its square root to get the SD.', 'misread'], [d.ss / d.n, `You divided by n = ${d.n} and skipped the square root.`, 'setup'], [Math.sqrt(d.ss), `You took the square root without dividing by n − 1 = ${d.n - 1}.`, 'setup']], calc: `${fmt(d.ss, 4)} ÷ ${d.n - 1} = √`, source: SRC_SD,
      explain: explain({ steps: [
        `Formula (sample data): s = √[ Σ(x − x̄)² ÷ (n − 1) ]`,
        `Mean: x̄ = ${fmt(d.vals.reduce((a, b) => a + b, 0), 4)} ÷ ${d.n} = ${fmt(d.mean, 4)}`,
        `Squared deviations: ${d.vals.map((v) => `(${fmt(v)} − ${fmt(d.mean, 3)})² = ${fmt((v - d.mean) * (v - d.mean), 3)}`).join('; ')}`,
        `Sum Σ(x − x̄)² = ${fmt(d.ss, 4)}`,
        `Divide by n − 1 = ${d.n - 1}: ${fmt(d.ss / (d.n - 1), 4)} (this is the variance)`,
        `Square root: <b>${fmtR(d.sd, places)}</b>`,
      ], note: 'Common traps: dividing by n instead of n − 1 (population SD), or forgetting the square root (variance).' }) });
  }
  function meanQ() {
    const d = sdData();
    return numQ({ stem: `Find the mean (x̄) of these ${d.s.l}: <b>${d.vals.map((v) => fmt(v)).join(', ')}</b>.`, correct: d.mean, places: 1, wrongs: [[d.vals.reduce((a, b) => a + b, 0) / (d.n - 1), `You divided by ${d.n - 1}. There are ${d.n} values, so divide by ${d.n}.`, 'setup'], [(Math.max(...d.vals) + Math.min(...d.vals)) / 2, 'You averaged only the highest and lowest values. Add all of them.', 'setup'], d.mean + 1], calc: `${d.vals.map((v) => fmt(v)).join(' + ')} = ÷ ${d.n} =`, source: SRC_SD, explain: explain({ steps: [`Add all values and divide by n = ${d.n}.`, `x̄ = ${fmt(d.mean, 4)} → <b>${fmtR(d.mean, 1)}</b>`] }) });
  }
  function varianceQ() {
    const variance = pick([4, 9, 16, 2.25, 6.25, 12.96, 20.25, 30.25, 0.64]);
    const sd = Math.sqrt(variance);
    return numQ({ stem: `A set of lab values has a sample variance of <b>${fmt(variance)}</b>. What is the standard deviation?`, correct: sd, places: 1, wrongs: [[variance / 2, 'You divided by 2. SD is the square root of the variance.', 'setup'], [variance * variance, 'You squared the variance. SD is its square root.', 'setup'], [variance, 'That is the variance itself. SD is its square root.', 'misread']], calc: `√${fmt(variance)}`, source: SRC_SD, explain: explain({ steps: ['Standard deviation is the square root of the variance.', `√${fmt(variance)} = <b>${fmt(sd)}</b>`] }) });
  }
  MM.registerTopic({ id: 'stats', name: 'Standard Deviation', category: 'essentials', sources: SRC_SD, gens: [sdQ, sdQ, meanQ, varianceQ] });
})(window.MM);
