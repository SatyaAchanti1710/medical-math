/* Short lessons shown before practicing a topic. pre = topics to be comfortable with first. */
window.MM = window.MM || {};
window.MM.LESSONS = {
  /* ---------- Mathematical essentials ---------- */
  arith: {
    pre: [],
    rule: [
      'Decimal to percent: move the decimal 2 places right (× 100) and add %. Percent to decimal: drop the % and move it 2 places left (÷ 100).',
      'Add or subtract fractions: find a common denominator first. Multiply: top × top, bottom × bottom. Divide: flip the second fraction, then multiply.',
      'Fraction to decimal: divide the top by the bottom. A ratio a:b also means a ÷ b.',
      'Proportion: set up a/b = x/c, cross-multiply, then divide to get x.',
      'Multiply decimals: count the decimal places in both numbers and put that many in the answer. Divide decimals: move the divisor’s decimal until it is whole, and move the dividend’s the same number of places.',
      'Rounding: look at the digit to the right of the place you want. 5 or more rounds up; 4 or less stays.',
    ],
    traps: [
      'Adding fractions straight across: 1/2 + 1/3 is not 2/5. Get a common denominator first.',
      'Moving the decimal the wrong way: 0.25 is 25%, not 2.5%.',
      'Flipping the wrong fraction when dividing: flip the second one, not the first.',
      'Cutting digits off instead of rounding: 4.68 to the tenth is 4.7, not 4.6.',
    ],
    books: 'Simmers 13:1 · Craig Ch 1 · Rewald Ch 3',
  },

  rounding: {
    pre: ['arith'],
    rule: [
      'Round only the final answer. Keep every digit in the middle steps.',
      'Round to a whole number unless the question tells you otherwise.',
      'Find the place you are rounding to and look at the digit to its right: 5 or more rounds up, 4 or less stays.',
      'Pediatric doses always round <b>DOWN</b>, even when the next digit is 5 or more.',
      'Always write a leading zero: 0.5 mL, never .5 mL.',
      'Never write a trailing zero: 5 mg, never 5.0 mg.',
    ],
    traps: [
      'Rounding in the middle of a problem: a rounded kg weight changes the final dose.',
      'Rounding a child’s dose up: 12.8 mg becomes 12 mg, not 13 mg.',
      'Writing .5 mL: the decimal point can be missed and the dose read as 5 mL.',
      'Writing 5.0 mg: the decimal point can be missed and the dose read as 50 mg.',
    ],
    books: 'Simmers 13:1 · Rewald Ch 2 · HOSA guidelines',
  },

  roman: {
    pre: [],
    rule: [
      'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1,000.',
      'A smaller numeral AFTER a larger one is added: VI = 6. A smaller numeral BEFORE a larger one is subtracted: IV = 4, IX = 9, XL = 40, XC = 90.',
      'No numeral repeats more than 3 times in a row. Only I, X and C are used to subtract.',
      'Break a number into place values and write each part: 49 = 40 + 9 = XL + IX.',
      '<b>ss</b> means one-half, so iss = 1½. Lowercase numerals (i, ii, iv) on orders have the same values.',
    ],
    traps: [
      'Adding every numeral: XC is 90, not 110. Check for a smaller numeral in front.',
      'Writing 4 as IIII or 40 as XXXX: use IV and XL.',
      'Skipping ss: gr iss is 1½ grains, not 1 grain.',
    ],
    books: 'Simmers 13:3 · Craig Ch 1 · Rewald Ch 2',
  },

  algebra: {
    pre: ['arith'],
    rule: [
      'Whatever you do to one side of the equation, do to the other side.',
      'Undo in reverse order: add or subtract first to get the x term alone, then multiply or divide.',
      'For a fraction times x, multiply both sides by the reciprocal (flip the fraction).',
      'Estimate by rounding each number to the nearest ten, then multiply. The estimate catches a misplaced decimal.',
      'Average (mean): add the values, then divide by how many values there are.',
      'Tablet totals: tablets per dose × doses per day (24 ÷ hours between doses) × days.',
    ],
    traps: [
      'Doing a step to only one side, or dividing before you subtract.',
      'Dividing by the wrong count for an average: use the number of values, not one less.',
      'Using the hours between doses as doses per day: q6h is 4 doses a day (24 ÷ 6), not 6.',
      'Skipping the check: put your x back into the equation.',
    ],
    books: 'Simmers 13:2 · Rewald Ch 8',
  },

  angles: {
    pre: [],
    rule: [
      'For injections, the skin is the reference plane the angle is measured from.',
      'Intramuscular (IM) 90°, subcutaneous (SUBCU) 45°, intravenous (IV) 25°, intradermal (ID) 10° to 15°.',
      'Flat = 0°, perpendicular (straight up) = 90°, half circle = 180°, three-quarters = 270°, full circle = 360°.',
      'The head of the bed is commonly raised 30° to 45° to help breathing and prevent aspiration.',
      'Range of motion is measured in degrees. Physicians and physical therapists compare it to the normal range.',
    ],
    traps: [
      'Mixing up subcutaneous (45°) and IV (25°).',
      'Thinking intradermal is deep: it has the smallest angle, 10° to 15°.',
      'Calling a half circle 360°: half is 180°.',
    ],
    books: 'Simmers 13:4',
  },

  stats: {
    pre: ['arith'],
    rule: [
      'Mean: x̄ = sum of the values ÷ n.',
      'Sample standard deviation (HOSA formula sheet): s = √[ Σ(x − x̄)² ÷ (n − 1) ].',
      'Steps: find the mean, subtract it from each value, square each difference, add them, divide by n − 1, take the square root.',
      'The number under the square root is the variance. SD = √variance.',
      'Keep full digits until the last step, then round.',
    ],
    traps: [
      'Dividing by n instead of n − 1: that gives the population SD.',
      'Forgetting the square root: that leaves you with the variance.',
      'Rounding the mean early, which throws off every squared difference.',
    ],
    books: 'HOSA Reference Materials Summary (official formula sheet)',
  },

  /* ---------- Measurement & conversion ---------- */
  metric: {
    pre: ['arith'],
    rule: [
      '1 kg = 1,000 g; 1 g = 1,000 mg; 1 mg = 1,000 mcg.',
      '1 L = 1,000 mL = 10 dL; 1 cc = 1 mL. 1 m = 100 cm; 1 cm = 10 mm.',
      'Larger unit to smaller unit: the number gets bigger (move the decimal right). Smaller to larger: the number gets smaller (move it left).',
      'Each step of 1,000 moves the decimal 3 places.',
      'Prefixes: kilo 1,000, hecto 100, deca 10, deci 1/10, centi 1/100, milli 1/1,000, micro 1/1,000,000.',
      'Convert to the same unit before you add or subtract.',
    ],
    traps: [
      'Moving the decimal the wrong way: mg to g gets smaller, so 500 mg = 0.5 g.',
      'Using 100 instead of 1,000 between g, mg and mcg.',
      'Adding L and mL without converting first.',
      'Dropping the leading zero: write 0.5 g, never .5 g.',
    ],
    books: 'Simmers 13:5 · Craig Ch 2–3 · Rewald Ch 4',
  },

  household: {
    pre: ['arith', 'metric'],
    rule: [
      'HOSA values: 1 tsp = 5 mL; 1 tbsp = 15 mL = 3 tsp; 1 oz = 30 mL = 2 tbsp; 1 cup = 240 mL = 8 oz; 1 mL = 15 gtt.',
      '1 kg = 2.2 lb, so kg = lb ÷ 2.2. 1 lb = 16 oz.',
      '1 in = 2.54 cm; 1 m = 39.4 in; 1 ft = 12 in.',
      'Dimensional analysis: start with what you have, multiply by a fraction with the unit you want on top, and cancel units.',
      'Grains and pints differ by book: 1 gr = 60 mg (Simmers, Craig) or 65 mg (Rewald); 1 pt = 500 mL or 480 mL (Rewald). Use the value the question gives.',
    ],
    traps: [
      'Multiplying lb by 2.2 when you want kg: the kg number is always smaller.',
      'Treating ounces as tenths of a pound: 7 lb 8 oz is 7.5 lb, not 7.8 lb.',
      'Mixing up tsp and tbsp: 1 tsp is 5 mL, 1 tbsp is 15 mL.',
      'Forgetting to change feet to inches before converting a height to cm.',
    ],
    books: 'Simmers 13:5 · Craig Ch 2–3 · Rewald Ch 5',
  },

  temp: {
    pre: ['arith'],
    rule: [
      '°C = (°F − 32) × 5/9. Do the parentheses first.',
      '°F = (°C × 9/5) + 32. Multiply first, then add 32.',
      'With decimals: °C = (°F − 32) ÷ 1.8 and °F = (°C × 1.8) + 32.',
      'Landmarks: water freezes at 32 °F (0 °C) and boils at 212 °F (100 °C). Normal body temperature is 98.6 °F (37 °C).',
      'Refrigerated drugs such as insulin are stored at 2 to 8 °C.',
    ],
    traps: [
      'Multiplying before you subtract 32 when going to °C: subtract first.',
      'Using 5/9 when going to °F: it is 9/5 on the way to °F.',
      'Not checking your answer: a fever is a little above 37 °C, never 98 °C.',
    ],
    books: 'Simmers 13:6 · Craig Ch 2 · Rewald Ch 6',
  },

  time: {
    pre: ['arith'],
    rule: [
      'Military time uses 4 digits and no colon: 7:05 AM = 0705.',
      'From 1:00 PM on, add 1200. 12:xx PM stays 12xx. 12:xx AM becomes 00xx.',
      'Going back: from 1300 to 2359, subtract 1200 and add PM.',
      'Dose schedules: add the hours between doses each time. After 2400 the clock starts again at 0000.',
      'IV finish time: hours = volume ÷ rate. Change the decimal part of an hour to minutes (× 60), then add to the start time.',
      'An hour has 60 minutes, not 100, so do not just subtract the 4-digit numbers.',
    ],
    traps: [
      'Adding 1200 to 12:30 PM: it stays 1230.',
      'Reading 0.5 hr as 50 minutes: it is 30 minutes.',
      'Subtracting times like plain numbers: 0950 to 1410 is 4 hr 20 min, not 4 hr 60 min.',
    ],
    books: 'Simmers 13:7 · Craig Ch 2 · Rewald Ch 6',
  },

  io: {
    pre: ['household'],
    rule: [
      'Intake counts liquids and foods that are liquid at room temperature: Jell-O, ice cream, Popsicles, soup.',
      'For part of a container, multiply its full volume by the fraction taken (½, ¼, ¾).',
      'Change oz to mL (× 30). IV intake = mL/hr × hours.',
      'Net fluid balance = total intake − total output.',
      'A daily fluid restriction over three 8-hour shifts: daily amount ÷ 3. A 24-hour amount by pump: total mL ÷ 24 hr.',
    ],
    traps: [
      'Recording the full container when only part was taken.',
      'Adding ounces and mL together without converting.',
      'Leaving the IV fluid out of the intake total.',
      'Dividing a daily restriction by 8 or 24 instead of by 3 shifts.',
    ],
    books: 'Craig Ch 2 · Craig Sec 2–3',
  },

  /* ---------- Drug dosages & IV solutions ---------- */
  rx: {
    pre: ['roman', 'household'],
    rule: [
      'Common abbreviations: b.i.d. twice a day, t.i.d. three times, q.i.d. four times, p.o. by mouth, p.r.n. as needed, h.s. bedtime, stat immediately, NPO nothing by mouth.',
      'Doses per day for a q_h order = 24 ÷ the hours: q6h = 4, q8h = 3.',
      'Quantity to dispense = amount per dose × doses per day × days. For a range, use the largest dose and the most frequent schedule.',
      'Days supply = total ÷ amount used per day. Round DOWN to whole days.',
      'DEA check: (1st + 3rd + 5th digits) + 2 × (2nd + 4th + 6th digits). The last digit of that total must equal the 7th digit. The 2nd letter is the first letter of the prescriber’s last name.',
      'Do Not Use list: write out “unit” (not U or IU), “daily” (not qd), and “mL” (not cc).',
    ],
    traps: [
      'Mixing up eyes and ears: o.d., o.s., o.u. are eyes; a.d., a.s., a.u. are ears.',
      'Counting q4h as 4 doses a day: it is 6 (24 ÷ 4).',
      'Rounding days supply up: a partial day does not count.',
      'Forgetting to change tsp to mL (× 5) before finding the volume to dispense.',
    ],
    books: 'Simmers 6:2 · Rewald Ch 7 · Craig Ch 4',
  },

  oral: {
    pre: ['metric', 'household'],
    rule: [
      'Ratio and proportion: strength on hand : 1 tab = dose ordered : x tab. Solve for x.',
      'The formula D/H × Q (desired ÷ have × quantity) gives the same answer.',
      'Convert first so the order and the label use the same unit (g to mg, mcg to mg).',
      'Liquids: strength on hand : volume = dose ordered : x mL. For teaspoons, divide the mL by 5.',
      'Divided doses: daily amount ÷ number of doses, then find tablets per dose.',
      'Only scored tablets can be split in half.',
    ],
    traps: [
      'Dividing upside down: have ÷ ordered instead of ordered ÷ have.',
      'Skipping the unit conversion: 0.5 g is 500 mg, not 0.5 mg.',
      'Stopping at mL when the question asks for teaspoons.',
      'Giving the whole daily amount as one dose when the order says divided doses.',
    ],
    books: 'Craig Ch 4 · Rewald Ch 9–10',
  },

  inject: {
    pre: ['metric', 'oral'],
    rule: [
      'Find mL with ratio and proportion: label mg : 1 mL = ordered mg : x mL. D/H × Q gives the same answer.',
      'Change mcg to mg (÷ 1,000) when the order and the label use different units.',
      'Heparin and insulin are measured in units. U-100 insulin has 100 units per mL.',
      'Doses under 1 mL round to the hundredth (tuberculin syringe). Doses of 1 mL or more round to the tenth.',
      'Reconstitution: use the new concentration after mixing (mg per mL), not the vial’s total strength.',
      'Powder volume (displacement) = final volume − diluent added.',
    ],
    traps: [
      'Forgetting to change mcg to mg first.',
      'Using the vial’s total strength instead of the mixed concentration.',
      'Rounding up partial sliding-scale units: drop any partial unit.',
      'Writing “U” for units: it can be read as IV or the number 10. Write “units”.',
    ],
    books: 'Craig Ch 4–5 · Rewald Ch 10, 13',
  },

  weight: {
    pre: ['rounding', 'metric', 'household'],
    rule: [
      'Change lb to kg first: lb ÷ 2.2. Keep the full kg value until the end.',
      'Dose = mg/kg × kg. Then find mL from the label strength.',
      '“mg/kg/day” is the total for the whole day. Divide by the number of doses to get one dose.',
      'Safe dose: compare the daily total ordered with the daily safe range (low mg/kg/day × kg to high mg/kg/day × kg).',
      'BSA (m²) = √[cm × kg ÷ 3,600] or √[in × lb ÷ 3,131]. Dose = mg/m² × BSA.',
      'Pediatric doses always round <b>DOWN</b>.',
    ],
    traps: [
      'Multiplying the mg/kg dose by pounds instead of kilograms.',
      'Comparing a single dose with a daily range.',
      'Forgetting the square root in BSA, or mixing 3,600 (cm, kg) with 3,131 (in, lb).',
      'Rounding a child’s dose up: always round down.',
    ],
    books: 'Craig Ch 5–6 · Rewald Ch 10 · HOSA formula sheet',
  },

  iv: {
    pre: ['metric', 'time'],
    rule: [
      'Pump rate: mL/hr = total mL ÷ hours. For minutes, set up mL : min = x mL : 60 min.',
      'Drip rate: gtt/min = mL × drop factor ÷ minutes. Drops are always whole numbers.',
      'Macrodrip sets are 10, 15 or 20 gtt/mL. Microdrip is 60 gtt/mL, so gtt/min equals mL/hr.',
      'Infusion time: hours = volume ÷ mL/hr. Change the decimal part to minutes (× 60).',
      'Back from drops: mL/hr = gtt/min ÷ drop factor × 60.',
      'Drug rates: bag amount : bag mL = amount ordered per hr : x mL/hr.',
    ],
    traps: [
      'Forgetting to change hours to minutes in the drip formula.',
      'Using a drop factor from memory: use the one on the tubing in the question.',
      'Reading 0.75 hr as 75 minutes: it is 45 minutes.',
      'Flipping the concentration: units ordered ÷ units per mL, not the reverse.',
    ],
    books: 'Craig Ch 5 · Rewald Ch 13',
  },

  drips: {
    pre: ['weight', 'iv'],
    rule: [
      'Weight-based orders: mcg/kg/min × kg = mcg/min. × 60 = mcg/hr. ÷ 1,000 = mg/hr.',
      'Concentration: mg in the bag ÷ mL in the bag. × 1,000 for mcg/mL.',
      'mL/hr = dose per hour ÷ concentration, with both in the same units.',
      'Reverse: mL/hr × mg/mL = mg/hr. × 1,000 ÷ 60 = mcg/min. ÷ kg = mcg/kg/min.',
      'Or chain it in one dimensional analysis line and cancel units as you go.',
      'Critical-care pumps accept decimals. Follow the rounding note in each question.',
    ],
    traps: [
      'Forgetting × 60: the order is per minute, the pump runs per hour.',
      'Mixing mg and mcg: change one so both match (× or ÷ 1,000).',
      'Using the weight in lb instead of kg.',
    ],
    books: 'Craig Ch 6 · Craig Sec 2, 4 · Rewald Ch 13',
  },

  cases: {
    pre: ['inject', 'iv', 'drips'],
    rule: [
      'Read the whole scenario first: age, weight and the full list of orders.',
      'Pick out which orders need a calculation. Vital signs, oxygen, diet and activity orders are carried out as written.',
      'Work the steps in order: weight in kg, then dose, then volume in mL, then rate.',
      'Carry the unrounded value from one step to the next. Round only each final answer.',
      'Each order has its own concentration (mg/mL, units/mL, mEq/mL). Use the one that goes with that drug.',
      'Pediatric patients: round doses DOWN.',
    ],
    traps: [
      'Using the weight in lb for a mg/kg or units/kg order.',
      'Using one order’s concentration for a different drug.',
      'Rounding the weight early and carrying the error into every later part.',
    ],
    books: 'Craig Sec 3 (case studies)',
  },

  pedrules: {
    pre: ['household', 'rounding'],
    rule: [
      'Clark’s, Young’s and Fried’s rules are <b>not</b> in the HOSA guidelines or in the three textbooks (Simmers, Craig, Rewald). They show up on Quizlet, so this topic is practice only.',
      'Clark’s rule: child dose = (weight in lb ÷ 150) × adult dose. Change kg to lb first (× 2.2).',
      'Young’s rule: child dose = [age in years ÷ (age + 12)] × adult dose.',
      'Fried’s rule (under 2 years): infant dose = (age in months ÷ 150) × adult dose.',
      'BSA is the pediatric method that IS on the HOSA formula sheet.',
      'Pediatric doses always round <b>DOWN</b>.',
    ],
    traps: [
      'Using kg in Clark’s rule: it needs pounds.',
      'Using age ÷ 12 in Young’s rule: the bottom is age + 12.',
      'Using years in Fried’s rule: it needs months.',
    ],
    books: 'Not in HOSA guidelines or your textbooks · common on Quizlet',
  },

  /* ---------- Dilutions, solutions & concentrations ---------- */
  percent: {
    pre: ['arith', 'metric'],
    rule: [
      'Percent w/v = grams in 100 mL, so 5% = 5 g per 100 mL. w/w = g per 100 g. v/v = mL per 100 mL.',
      'Shortcut: 1% = 10 mg/mL.',
      'Ratio strength 1:1,000 means 1 g in 1,000 mL (1 mg/mL). As a percent: 100 ÷ the second number.',
      'Dilution: C₁V₁ = C₂V₂. Water to add = final volume − stock volume.',
      'Alligation: parts of the higher strength = desired − lower; parts of the lower strength = higher − desired.',
      'Adding water does not change the amount of drug, only the volume.',
    ],
    traps: [
      'Treating 5% as 5 g per mL or per 1,000 mL: it is per 100 mL.',
      'Giving the stock volume when the question asks how much water to add.',
      'Swapping the alligation parts: the higher strength gets (desired − lower).',
      'Forgetting 1 g = 1,000 mg in ratio strength problems.',
    ],
    books: 'Rewald Ch 11 · Simmers 13:1',
  },

  compound: {
    pre: ['arith', 'metric'],
    rule: [
      'Scaling a formula: factor = amount wanted ÷ amount the formula makes. Multiply every ingredient by the factor.',
      '“q.s. ad” means add enough to make up to the final volume: final volume − the sum of the other ingredients.',
      'Minimum weighable quantity: MWQ = (sensitivity requirement × 100) ÷ % error.',
      'Percent error = |measured − true| ÷ true × 100.',
      'Batches: number of units × amount in each, then change mg to g (÷ 1,000).',
    ],
    traps: [
      'Scaling only one ingredient: every ingredient gets the same factor.',
      'Dividing by the measured amount in percent error: divide by the true amount.',
      'Thinking a smaller allowed error means a smaller MWQ: it means a larger one.',
    ],
    books: 'Rewald Ch 12',
  },

  meq: {
    pre: ['metric', 'percent', 'iv'],
    rule: [
      '1 mEq = molecular weight (mg) ÷ valence.',
      'Grams from mEq: mEq × mg per mEq, then ÷ 1,000. mEq from grams: change g to mg, then ÷ mg per mEq.',
      'KCl vials: label mEq : 1 mL = ordered mEq : x mL.',
      'mEq per hour: bag mL : bag mEq = mL/hr : x.',
      'Values the questions give you: KCl 1 mEq = 74.5 mg; NaCl 1 mEq = 58.5 mg. Normal saline is 0.9% = 0.9 g per 100 mL.',
    ],
    traps: [
      'Multiplying by the valence instead of dividing.',
      'Leaving the answer in mg when the question asks for grams.',
      'Using the whole bag’s mEq as the hourly amount.',
    ],
    books: 'Rewald Ch 13 · Craig Sec 3',
  },
};
