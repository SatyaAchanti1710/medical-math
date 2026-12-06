/* Medical Math — core helpers shared by every topic generator.
   Classic script (no modules) so index.html works when opened straight from disk. */
window.MM = window.MM || {};
(function (MM) {
  'use strict';

  /* ---------- random helpers ---------- */
  MM.rand = Math.random;
  MM.int = (a, b) => a + Math.floor(MM.rand() * (b - a + 1));
  MM.pick = (arr) => arr[Math.floor(MM.rand() * arr.length)];
  MM.step = (a, b, s) => a + s * MM.int(0, Math.floor((b - a) / s));
  MM.chance = (p) => MM.rand() < p;
  MM.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(MM.rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  MM.sample = (arr, n) => MM.shuffle(arr).slice(0, n);

  /* ---------- number helpers ---------- */
  // HOSA rule: look at the digit to the right; 5 or more rounds up. Pediatric doses round DOWN.
  MM.roundTo = (x, places = 0, mode = 'nearest') => {
    const f = Math.pow(10, places);
    const sign = x < 0 ? -1 : 1;
    const scaled = Number((Math.abs(x) * f).toPrecision(12));
    const r = mode === 'down' ? Math.floor(scaled) : Math.round(scaled);
    return (sign * r) / f;
  };

  // Format: leading zero, no trailing zeros, thousands commas.
  MM.fmt = (x, maxPlaces = 6) => {
    if (typeof x === 'string') return x;
    if (!isFinite(x)) return String(x);
    let s = MM.roundTo(x, maxPlaces).toFixed(maxPlaces);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    const neg = s[0] === '-';
    if (neg) s = s.slice(1);
    let [i, d] = s.split('.');
    if (i.length > 3) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '−' : '') + i + (d ? '.' + d : '');
  };
  MM.fmtR = (x, places, mode) => MM.fmt(MM.roundTo(x, places, mode), places);

  MM.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  MM.reduce = (n, d) => { const g = MM.gcd(n, d); return [n / g, d / g]; };
  MM.fracStr = (n, d) => { // mixed number string, reduced
    [n, d] = MM.reduce(n, d);
    if (d < 0) { n = -n; d = -d; }
    if (d === 1) return String(n);
    const w = Math.trunc(n / d), r = Math.abs(n % d);
    if (w === 0) return `${n}/${d}`;
    return `${w} ${r}/${d}`;
  };

  MM.ROUND_WORDS = ['whole number', 'tenth', 'hundredth', 'thousandth'];
  MM.roundText = (places, mode) => {
    if (places === null || places === undefined) return '';
    const w = MM.ROUND_WORDS[places] || `${places} decimal places`;
    if (mode === 'down') return `Round DOWN to the nearest ${w} (pediatric dose).`;
    return `Round to the nearest ${w}.`;
  };

  /* ---------- explanation rendering ---------- */
  const esc = (s) => String(s);
  MM.frac = (n, d) => `<span class="frac"><span class="fn">${esc(n)}</span><span class="fd">${esc(d)}</span></span>`;
  // factors: array of strings or [num, den]; result string
  MM.daHTML = (factors, result) => {
    const parts = factors.map((f) => (Array.isArray(f) ? MM.frac(f[0], f[1]) : `<span class="fw">${esc(f)}</span>`));
    return `<div class="da-chain">${parts.join('<span class="op">×</span>')}${result ? `<span class="op">=</span><span class="fw res">${esc(result)}</span>` : ''}</div>`;
  };

  /* explain({ da:{factors, result, pre:[lines], post:[lines]}, rp:[lines], steps:[lines], note }) */
  MM.explain = (o) => {
    const ex = { steps: o.steps || null, note: o.note || null, da: null, rp: null };
    if (o.da) {
      const chains = Array.isArray(o.da) ? o.da : [o.da];
      ex.da = chains.map((c) => (c.text ? `<p>${c.text}</p>` : '') + MM.daHTML(c.factors, c.result)).join('');
    }
    if (o.rp) ex.rp = o.rp;
    return ex;
  };

  /* ---------- question builders ---------- */
  let QID = 0;
  // Numeric question. correct = unrounded value. wrongs = list of unrounded wrong values (common errors).
  MM.numQ = (o) => {
    const places = o.places === undefined ? 0 : o.places;
    const mode = o.mode || 'nearest';
    const fmtv = (v) => (o.format ? o.format(v) : MM.fmtR(v, places, mode));
    const unit = o.unit ? ' ' + o.unit : '';
    const correctStr = fmtv(o.correct);
    const seen = new Set([correctStr]);
    const wrong = [];
    const tryAdd = (v) => {
      if (wrong.length >= 3 || v === null || v === undefined || !isFinite(v)) return;
      if (!o.allowNegative && v <= 0) return;
      const s = fmtv(v);
      if (seen.has(s)) return;
      if (!o.allowNegative && /^−|^0$/.test(s)) return;
      seen.add(s); wrong.push(s);
    };
    (o.wrongs || []).forEach(tryAdd);
    const c = MM.roundTo(o.correct, places, mode);
    const unitStep = Math.pow(10, -places);
    const fillers = [c * 10, c / 10, c * 2, c / 2, c + unitStep, c - unitStep, c * 1.1, c * 0.9, c + 2 * unitStep, c - 2 * unitStep, c * 1.5, c * 0.75, c + 5 * unitStep, c * 100, c / 100, c + 10 * unitStep];
    MM.shuffle(fillers.slice(0, 4)).concat(fillers.slice(4)).forEach(tryAdd);
    let k = 3;
    while (wrong.length < 3 && k < 50) { tryAdd(c + k * unitStep); tryAdd(c - k * unitStep); k++; }
    const all = MM.shuffle([correctStr, ...wrong]);
    return finalize(o, all.map((s) => s + unit), all.indexOf(correctStr), places, mode);
  };

  // Text question: correct string, wrongs list of strings.
  MM.textQ = (o) => {
    const seen = new Set([o.correct]);
    const wrong = [];
    for (const w of MM.shuffle(o.wrongs || [])) {
      if (wrong.length >= 3) break;
      if (w === undefined || w === null || seen.has(w)) continue;
      seen.add(w); wrong.push(w);
    }
    let all = [o.correct, ...wrong];
    if (o.keepOrder) all = all.slice().sort(o.keepOrder === true ? undefined : o.keepOrder);
    else all = MM.shuffle(all);
    return finalize(o, all, all.indexOf(o.correct), null, null);
  };

  function finalize(o, choices, answer, places, mode) {
    const rt = o.noRound ? '' : (o.roundOverride !== undefined ? o.roundOverride : MM.roundText(places, mode));
    return {
      id: ++QID,
      topic: o.topic || null,
      stem: o.stem + (rt ? ` <span class="round-note">${rt}</span>` : ''),
      choices,
      answer,
      source: o.source || '',
      explain: o.explain || MM.explain({ steps: o.steps || [] }),
      context: o.context || null,
    };
  }

  /* ---------- unit-conversion facts (official HOSA reference sheet wins) ---------- */
  MM.K = {
    LB_PER_KG: 2.2, OZ_PER_LB: 16, ML_PER_OZ: 30, ML_PER_TBSP: 15, ML_PER_TSP: 5, ML_PER_CUP: 240,
    TSP_PER_TBSP: 3, TBSP_PER_OZ: 2, TSP_PER_OZ: 6, OZ_PER_CUP: 8, TBSP_PER_CUP: 16, GTT_PER_ML: 15,
    CM_PER_IN: 2.54, IN_PER_M: 39.4, IN_PER_FT: 12,
  };

  /* ---------- topic registry ---------- */
  MM.CATEGORIES = {
    essentials: { name: 'Mathematical essentials', weight: 5, examCount: 3, color: 'violet' },
    measurement: { name: 'Measurement & conversion', weight: 30, examCount: 15, color: 'sky' },
    dosage: { name: 'Drug dosages & IV solutions', weight: 35, examCount: 17, color: 'coral' },
    solutions: { name: 'Dilutions, solutions & concentrations', weight: 30, examCount: 15, color: 'mint' },
  };
  MM.TOPICS = [];
  MM.TOPIC = {};
  MM.registerTopic = (t) => { MM.TOPICS.push(t); MM.TOPIC[t.id] = t; };

  // Generate one question for a topic; retries a few times if a generator throws.
  // Every question remembers which generator ("question type") made it, so a missed question can be
  // retried later with new numbers, and Progress can show which types you haven't seen yet.
  MM.genKey = (t, g) => g.name || '#' + t.gens.indexOf(g);
  MM.genKeys = (topicId) => { const t = MM.TOPIC[topicId]; return [...new Set(t.gens.map((g) => MM.genKey(t, g)))]; };
  // only: optional list of generator keys to choose from (falls back to any generator if none match)
  MM.generate = (topicId, only) => {
    const t = MM.TOPIC[topicId];
    const pool = only && only.length ? t.gens.filter((g) => only.includes(MM.genKey(t, g))) : [];
    const gens = pool.length ? pool : t.gens;
    for (let i = 0; i < 8; i++) {
      try {
        const g = MM.pick(gens);
        const q = g();
        if (q) { q.topic = topicId; q.gen = MM.genKey(t, g); return q; }
      } catch (e) { if (i === 7) throw e; }
    }
    return null;
  };
})(window.MM);
