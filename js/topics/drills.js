/* Rounding and zeros drill (practice only): the HOSA rounding rules and how doses are written.
   Rules from the HOSA Medical Math guidelines: round only the final answer, to a whole number unless the
   question says otherwise; 5 or more rounds up; pediatric doses round down. Leading/trailing zero rules
   follow the Joint Commission Do Not Use list (Simmers 6:2). */
(function (MM) {
  'use strict';
  const { int, pick, chance, fmt, roundTo, numQ, textQ, explain } = MM;
  const SRC = 'HOSA Medical Math guidelines · Simmers 13:1';
  const PLACE = ['whole number', 'tenth', 'hundredth', 'thousandth'];

  function roundPlace() {
    const places = pick([0, 1, 1, 2, 2, 3]);
    // build a number whose next digit is close to the 5 boundary half the time
    const base = int(1, 999) + int(0, 9999) / 10000;
    let x = roundTo(base, places + 2);
    if (chance(0.5)) { const f = Math.pow(10, places + 1); x = (Math.floor(x * f) + 0.5) / f; x = roundTo(x, places + 2); }
    const up = roundTo(x, places); const f = Math.pow(10, places);
    const down = Math.floor(x * f + 1e-9) / f;
    const next = Math.round((x * f * 10) % 10) % 10;
    return numQ({
      stem: `Round <b>${fmt(x)}</b> to the nearest ${PLACE[places]}.`, correct: x, places, roundOverride: '', typed: true,
      wrongs: [
        [up === down ? down + 1 / f : down, `You cut off the extra digits. The next digit is ${next}, so it rounds ${next >= 5 ? 'up' : 'down'}.`, 'rounding'],
        [roundTo(x, Math.min(places + 1, 3)), `That is rounded to the ${PLACE[Math.min(places + 1, 3)]}, one place too many.`, 'rounding'],
        [places > 0 ? roundTo(x, places - 1) : roundTo(x, -1), places > 0 ? `That is rounded to the ${PLACE[places - 1]}, one place too few.` : 'That is rounded to the nearest ten.', 'rounding'],
      ],
      source: SRC,
      explain: explain({ steps: [`The ${PLACE[places]} place is the ${places === 0 ? 'ones digit' : `${places === 1 ? '1st' : places === 2 ? '2nd' : '3rd'} digit after the decimal point`}.`, `Look at the digit to its right: <b>${next}</b>. ${next >= 5 ? '5 or more rounds up.' : 'Less than 5 stays the same.'}`, `<b>${fmt(up)}</b>`] }),
      calc: null,
    });
  }

  function pedDown() {
    const places = pick([0, 0, 1]); const f = Math.pow(10, places);
    const x = roundTo(int(2, 400) / f + int(5, 9) / (10 * f) + int(0, 9) / (100 * f), places + 2); // next digit is 5 or more
    const down = Math.floor(x * f + 1e-9) / f;
    return numQ({
      stem: `A pediatric dose works out to <b>${fmt(x)} mg</b>. What dose do you give? <span class="round-note">Round to the nearest ${PLACE[places]}.</span>`,
      correct: x, places, mode: 'down', roundOverride: '', unit: 'mg', typed: true,
      wrongs: [[roundTo(x, places), 'You rounded up. Pediatric doses always round DOWN so the child never gets more than ordered.', 'rounding'], [roundTo(x, places + 1), 'That keeps an extra decimal place.', 'rounding'], [down + 1 / f, 'You rounded up. Pediatric doses round down.', 'rounding']],
      source: SRC,
      explain: explain({ steps: ['Pediatric doses always round <b>down</b>, even when the next digit is 5 or more.', `${fmt(x)} → <b>${fmt(down)} mg</b>`] }),
    });
  }

  const DRUGS = ['digoxin', 'morphine', 'warfarin', 'levothyroxine', 'lorazepam', 'furosemide', 'atropine', 'heparin'];
  function zeros() {
    const d = pick(DRUGS);
    if (chance(0.5)) { // leading zero
      const v = pick([0.5, 0.25, 0.125, 0.1, 0.4, 0.75, 0.2]); const u = pick(['mg', 'mL']);
      const s = fmt(v).replace(/^0/, '');
      return textQ({
        stem: `Which is the correct way to write a ${d} dose of ${fmt(v)} ${u}?`, correct: `${fmt(v)} ${u}`,
        wrongs: [[`${s} ${u}`, 'No leading zero. A missed decimal point turns .5 into 5, a tenfold overdose.', 'misread'], [`${fmt(v)}0 ${u}`, 'Trailing zero. Never write a zero after the last nonzero digit.', 'misread'], [`${s}0 ${u}`, 'Both errors: no leading zero and a trailing zero.', 'misread']],
        source: 'Simmers 6:2 (Do Not Use list)', noRound: true,
        explain: explain({ steps: ['Always put a zero before a decimal point when the number is less than 1.', `Write <b>${fmt(v)} ${u}</b>, never ${s} ${u}. If the decimal point is missed, ${s} reads as ${s.replace('.', '')}.`] }),
      });
    }
    const v = pick([1, 2, 5, 10, 20, 25, 40]); const u = pick(['mg', 'mL', 'units']);
    return textQ({
      stem: `Which is the correct way to write a ${d} dose of ${v} ${u}?`, correct: `${v} ${u}`,
      wrongs: [[`${v}.0 ${u}`, `Trailing zero. If the decimal point is missed, ${v}.0 reads as ${v}0, a tenfold overdose.`, 'misread'], [`${v}.00 ${u}`, 'Trailing zeros are on the Do Not Use list.', 'misread'], [`0${v}.0 ${u}`, 'Extra zeros on both sides. Write the plain whole number.', 'misread']],
      source: 'Simmers 6:2 (Do Not Use list)', noRound: true,
      explain: explain({ steps: ['Never write a trailing zero after a whole number.', `Write <b>${v} ${u}</b>, never ${v}.0 ${u}.`] }),
    });
  }

  // when to round: rounding a middle step changes the final answer
  function whenRound() {
    for (let i = 0; i < 40; i++) {
      const lb = int(31, 99) + pick([0.3, 0.6, 0.7, 0.8]); const mgkg = pick([1.5, 2.5, 3, 4, 7.5]);
      const kg = lb / 2.2; const right = kg * mgkg; const early = Math.round(kg) * mgkg;
      if (Math.round(right) === Math.round(early)) continue;
      return numQ({
        stem: `A patient weighs ${fmt(lb)} lb. The order is ${fmt(mgkg)} mg/kg. How many mg is the dose?`, correct: right, places: 0, unit: 'mg', typed: true,
        wrongs: [[early, `You rounded the weight to ${Math.round(kg)} kg first. Keep ${fmt(kg, 4)} kg and round only the final answer.`, 'rounding'], [lb * mgkg, 'You used pounds. Divide by 2.2 to get kilograms first.', 'conversion'], [kg * 2.2 * 2.2 * mgkg, 'You multiplied by 2.2 instead of dividing.', 'conversion']],
        source: SRC,
        explain: explain({ steps: [`${fmt(lb)} lb ÷ 2.2 = ${fmt(kg, 4)} kg (keep every digit).`, `${fmt(kg, 4)} × ${fmt(mgkg)} = ${fmt(right, 3)} → <b>${fmt(Math.round(right))} mg</b>.`, `Rounding the weight to ${Math.round(kg)} kg first gives ${fmt(early)} mg, which is wrong.`] }),
        calc: `${fmt(lb)} ÷ 2.2 × ${fmt(mgkg)} =`,
      });
    }
    return null;
  }

  MM.registerTopic({ id: 'rounding', name: 'Rounding & Zeros Drill', category: 'essentials', sources: 'HOSA guidelines · Simmers 6:2, 13:1', practiceOnly: true, gens: [roundPlace, pedDown, zeros, whenRound] });
})(window.MM);
