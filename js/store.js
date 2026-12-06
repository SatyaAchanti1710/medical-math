/* Progress storage (this device only, localStorage).
   Holds: answers per topic, an answer log (for readiness, confidence and coverage), the Review list of missed
   questions, flashcard scheduling, reasons for misses, settings, and mock exam history. */
(function (MM) {
  'use strict';
  const KEY = 'mm_progress_v1';
  const EXAM_KEY = 'mm_exam_active_v1';
  const MAX_MISSES = 200, MAX_LOG = 1500, NEW_CARDS_PER_DAY = 15;
  const HOSA_SECONDS_PER_Q = 108; // 90 minutes / 50 questions
  const DEFAULT_SETTINGS = { examDate: '2027-02-20', minutes: 30, hideChoices: false, askConf: true, answerStyle: 'mc', estimate: 'some' };
  const blank = () => ({
    answered: 0, correct: 0, days: [], topics: {}, exams: [], created: Date.now(),
    log: [], misses: [], reasons: {}, seen: {}, cards: {}, cardDefs: {}, newCards: { date: '', n: 0 },
    weeks: {}, est: { n: 0, ok: 0 }, explain: { n: 0, ok: 0 },
    settings: { ...DEFAULT_SETTINGS },
  });
  let P;
  const normalize = (raw) => {
    const p = Object.assign(blank(), raw || {});
    p.settings = Object.assign({ ...DEFAULT_SETTINGS }, p.settings || {});
    ['log', 'misses', 'exams', 'days'].forEach((k) => { if (!Array.isArray(p[k])) p[k] = []; });
    ['topics', 'reasons', 'seen', 'cards', 'cardDefs', 'weeks'].forEach((k) => { if (!p[k] || typeof p[k] !== 'object' || Array.isArray(p[k])) p[k] = {}; });
    if (!p.newCards || typeof p.newCards !== 'object') p.newCards = { date: '', n: 0 };
    ['est', 'explain'].forEach((k) => { if (!p[k] || typeof p[k] !== 'object') p[k] = { n: 0, ok: 0 }; });
    delete p.xp; delete p.badges; delete p.bestStreak; // left over from the old XP/badge version
    return p;
  };
  const load = () => { try { P = normalize(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { P = blank(); } return P; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage full or unavailable */ } };
  load();
  // local calendar date (YYYY-MM-DD), so "a different day" means a different day where the student lives
  // the Monday that starts the week, as YYYY-MM-DD
  const weekOf = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return today(x); };
  const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const median = (xs) => { if (!xs.length) return null; const a = xs.slice().sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  const examTopic = (id) => MM.TOPIC[id] && !MM.TOPIC[id].practiceOnly;

  /* ---------- FSRS-4.5 flashcard scheduler (default weights; aims for 90% recall at review time) ---------- */
  const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  const DECAY = -0.5, FACTOR = 19 / 81, RETENTION = 0.9, DAY = 86400000;
  const clampD = (d) => Math.min(10, Math.max(1, d));
  const initD = (g) => clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);
  const recall = (elapsedDays, s) => Math.pow(1 + (FACTOR * elapsedDays) / s, DECAY);
  const interval = (s) => Math.max(1, Math.min(3650, Math.round((s / FACTOR) * (Math.pow(RETENTION, 1 / DECAY) - 1))));
  // grade: 1 Again, 2 Hard, 3 Good, 4 Easy. Returns the new card state.
  function fsrs(card, grade, now = Date.now()) {
    const c = Object.assign({ reps: 0, lapses: 0 }, card);
    if (!c.s) { // first review
      c.s = W[grade - 1]; c.d = initD(grade);
    } else {
      const elapsed = Math.max(0, (now - c.last) / DAY);
      const r = recall(elapsed, c.s);
      const d0 = c.d;
      c.d = clampD(W[7] * initD(4) + (1 - W[7]) * (d0 - W[6] * (grade - 3)));
      if (grade === 1) {
        c.s = Math.min(c.s, W[11] * Math.pow(d0, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
        c.lapses++;
      } else {
        const hard = grade === 2 ? W[15] : 1, easy = grade === 4 ? W[16] : 1;
        c.s = c.s * (Math.exp(W[8]) * (11 - d0) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
      }
    }
    c.s = Math.max(0.1, c.s);
    c.reps++; c.last = now;
    // "Again" comes back in 10 minutes; everything else at the interval that keeps recall near 90%
    c.due = grade === 1 ? now + 10 * 60000 : now + interval(c.s) * DAY;
    return c;
  }

  // Strip a question down to what is needed to show it again
  const slim = (q) => ({ stem: q.stem, choices: q.choices, answer: q.answer, explain: q.explain, source: q.source, topic: q.topic, gen: q.gen || null, context: q.context || null });

  const S = {
    get: () => P,
    today,
    reset: () => { const keep = P.settings; P = blank(); P.settings = keep; save(); try { localStorage.removeItem(EXAM_KEY); } catch (e) {} },
    topic: (id) => (P.topics[id] = P.topics[id] || { attempts: 0, correct: 0, recent: [] }),
    saveSettings(patch) { Object.assign(P.settings, patch); save(); },

    /* record one answered question. meta: { secs, conf, assisted, mode, gen } */
    record(topicId, isCorrect, meta = {}) {
      const t = S.topic(topicId);
      t.attempts++; if (isCorrect) t.correct++;
      t.recent.push(isCorrect ? 1 : 0); if (t.recent.length > 20) t.recent.shift();
      P.answered++; if (isCorrect) P.correct++;
      const d = today(); if (!P.days.includes(d)) { P.days.push(d); if (P.days.length > 400) P.days.shift(); }
      const e = { t: topicId, ok: isCorrect ? 1 : 0, d, m: meta.mode || 'practice' };
      if (meta.gen) e.g = meta.gen;
      if (meta.secs) e.s = Math.round(meta.secs);
      if (meta.conf) e.c = meta.conf;
      if (meta.assisted) e.a = 1;
      P.log.push(e); if (P.log.length > MAX_LOG) P.log.splice(0, P.log.length - MAX_LOG);
      // weekly totals per topic (kept past the log limit) for the trend lines on Progress
      const wk = weekOf(new Date()); const tw = (P.weeks[topicId] = P.weeks[topicId] || {}); const cell = (tw[wk] = tw[wk] || [0, 0]); cell[0]++; if (isCorrect) cell[1]++;
      if (meta.gen) { const s = (P.seen[topicId] = P.seen[topicId] || {}); s[meta.gen] = (s[meta.gen] || 0) + 1; }
      save();
      return P.log.length - 1;
    },
    // add Sure/Unsure/Guess to an answer already in the log
    setConf(logIndex, conf) { const e = P.log[logIndex]; if (e) { if (conf) e.c = conf; else delete e.c; save(); } },
    recordExam(result) { P.exams.push(result); save(); },
    recordEstimate(ok) { P.est.n++; if (ok) P.est.ok++; save(); },
    recordExplain(ok) { P.explain.n++; if (ok) P.explain.ok++; save(); },
    // automatic difficulty for a topic: Easy until 8 answers or under 60%, Hard at 85% or better
    level(id) { const t = P.topics[id]; if (!t || t.attempts < 8) return 1; const acc = S.accuracy(id); return acc < 0.6 ? 1 : acc < 0.85 ? 2 : 3; },
    // weekly accuracy for the last n weeks (oldest first); null for weeks with no answers
    trend(id, n = 8) {
      const tw = P.weeks[id] || {}; const out = []; const d = new Date();
      for (let i = n - 1; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - 7 * i); const c = tw[weekOf(x)]; out.push(c ? { n: c[0], acc: c[1] / c[0] } : null); }
      return out;
    },

    // accuracy over the last 20 answers in a topic, or null if not started
    accuracy(id) { const t = P.topics[id]; if (!t || !t.recent.length) return null; return t.recent.reduce((a, b) => a + b, 0) / t.recent.length; },
    mastery(id) {
      const t = P.topics[id]; if (!t) return { tier: 'new', label: 'Not started' };
      const acc = S.accuracy(id) || 0;
      if (t.attempts >= 30 && acc >= 0.9) return { tier: 'mastered', label: 'Mastered' };
      if (t.attempts >= 20 && acc >= 0.75) return { tier: 'solid', label: 'Solid' };
      if (t.attempts >= 10 && acc >= 0.6) return { tier: 'learning', label: 'Getting there' };
      return { tier: 'started', label: 'Started' };
    },

    /* ---------- Review list: a miss leaves after it is answered right on two different days ---------- */
    addMiss(q, mode) {
      const dup = P.misses.find((m) => m.q.stem === q.stem);
      if (dup) return dup.id;
      const m = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), topic: q.topic, gen: q.gen || null, q: slim(q), added: Date.now(), wins: [], tries: 0, reason: null, from: mode || 'practice' };
      P.misses.push(m);
      if (P.misses.length > MAX_MISSES) P.misses.splice(0, P.misses.length - MAX_MISSES);
      save();
      return m.id;
    },
    miss: (id) => P.misses.find((m) => m.id === id),
    // result of retrying a miss: 'cleared' (gone), 'once' (one more day to go), or 'reset'
    missResult(id, ok, newQ) {
      const m = S.miss(id); if (!m) return null;
      m.tries++;
      if (newQ) m.q = slim(newQ);
      let out;
      if (ok) {
        const d = today();
        if (!m.wins.includes(d)) m.wins.push(d);
        if (m.wins.length >= 2) { P.misses = P.misses.filter((x) => x.id !== id); out = 'cleared'; } else out = 'once';
      } else { m.wins = []; out = 'reset'; }
      save();
      return out;
    },
    removeMiss(id) { P.misses = P.misses.filter((x) => x.id !== id); save(); },
    // misses that can be practiced today (one right answer per day counts)
    dueMisses: () => P.misses.filter((m) => !m.wins.includes(today())),
    tagReason(missId, reason) {
      const m = S.miss(missId); if (!m) return;
      if (m.reason) P.reasons[m.reason] = Math.max(0, (P.reasons[m.reason] || 1) - 1);
      m.reason = reason || null;
      if (reason) P.reasons[reason] = (P.reasons[reason] || 0) + 1;
      save();
    },

    /* ---------- flashcards ---------- */
    deck() {
      const vocab = (MM.VOCAB || []).map((c) => ({ id: 'v' + hash(c.q), front: c.q, back: c.a, note: c.e, group: c.g }));
      const mine = Object.entries(P.cardDefs).map(([id, c]) => ({ id, front: c.front, back: c.back, note: c.note || '', group: 'My missed questions', topic: c.topic }));
      return vocab.concat(mine);
    },
    addCard(front, back, note, topic) {
      const exists = Object.values(P.cardDefs).some((c) => c.front === front);
      if (exists) return false;
      const id = 'c' + hash(front + Date.now());
      P.cardDefs[id] = { front, back, note: note || '', topic: topic || null, added: Date.now() };
      save(); return id;
    },
    deleteCard(id) { delete P.cardDefs[id]; delete P.cards[id]; save(); },
    cardState: (id) => P.cards[id] || null,
    newLeftToday() { if (P.newCards.date !== today()) return NEW_CARDS_PER_DAY; return Math.max(0, NEW_CARDS_PER_DAY - P.newCards.n); },
    // cards to review now: everything due, then up to today's allowance of new cards (your own cards first)
    cardQueue(group) {
      const now = Date.now();
      const deck = S.deck().filter((c) => !group || c.group === group);
      const due = deck.filter((c) => P.cards[c.id] && !P.cards[c.id].susp && P.cards[c.id].due <= now).sort((a, b) => P.cards[a.id].due - P.cards[b.id].due);
      const fresh = deck.filter((c) => !P.cards[c.id]).sort((a, b) => (a.id[0] === 'c' ? -1 : 0) - (b.id[0] === 'c' ? -1 : 0));
      return due.concat(fresh.slice(0, S.newLeftToday()));
    },
    gradeCard(id, grade) {
      const isNew = !P.cards[id];
      P.cards[id] = fsrs(P.cards[id], grade);
      if (isNew) { if (P.newCards.date !== today()) P.newCards = { date: today(), n: 0 }; P.newCards.n++; }
      save();
      return P.cards[id];
    },
    suspendCard(id, on) {
      if (!on && P.cards[id] && !P.cards[id].s) delete P.cards[id]; // never reviewed: back to new
      else { if (!P.cards[id]) P.cards[id] = { reps: 0, lapses: 0, due: Infinity }; P.cards[id].susp = !!on; }
      save();
    },
    cardCounts() {
      const now = Date.now(); const deck = S.deck();
      let due = 0, learned = 0, mature = 0, unseen = 0;
      for (const c of deck) { const st = P.cards[c.id]; if (!st || !st.s) { if (!st || !st.susp) unseen++; continue; } if (st.susp) continue; learned++; if (st.due <= now) due++; if (interval(st.s) >= 21) mature++; }
      return { total: deck.length, due, learned, mature, unseen, newToday: Math.min(unseen, S.newLeftToday()) };
    },
    nextIntervalLabel(id, grade) { const st = fsrs(P.cards[id], grade); const days = (st.due - Date.now()) / DAY; return days < 1 ? `${Math.max(1, Math.round(days * 1440))} min` : `${Math.round(days)} d`; },

    /* ---------- readiness: 0–10 from test-plan-weighted accuracy and pace, clean answers only ---------- */
    readiness() {
      const clean = P.log.filter((e) => !e.a && examTopic(e.t)).slice(-150);
      if (clean.length < 10) return { score: null, n: clean.length };
      let wsum = 0, acc = 0, thin = false;
      for (const [k, c] of Object.entries(MM.CATEGORIES)) {
        const xs = clean.filter((e) => MM.TOPIC[e.t].category === k);
        if (xs.length < 5) thin = true;
        if (!xs.length) continue;
        wsum += c.weight; acc += c.weight * (xs.reduce((a, e) => a + e.ok, 0) / xs.length);
      }
      acc = wsum ? acc / wsum : 0;
      const med = median(clean.filter((e) => e.s).map((e) => e.s));
      const speed = med ? Math.min(1, Math.max(0.5, HOSA_SECONDS_PER_Q / med)) : 1;
      const score = Math.round(10 * acc * (0.75 + 0.25 * speed) * 10) / 10;
      const conf = clean.length < 20 ? 'low' : clean.length < 50 || thin ? 'medium' : 'good';
      return { score, n: clean.length, acc, median: med, speed, conf, thin };
    },
    daysToExam() {
      const [y, m, d] = (P.settings.examDate || '').split('-').map(Number);
      if (!y) return null;
      const t = new Date(y, m - 1, d); const now = new Date(); now.setHours(0, 0, 0, 0);
      return Math.round((t - now) / DAY);
    },
    calibration() {
      const out = {};
      for (const c of ['sure', 'unsure', 'guess']) { const xs = P.log.filter((e) => e.c === c); out[c] = { n: xs.length, ok: xs.reduce((a, e) => a + e.ok, 0) }; }
      return out;
    },
    coverage(topicId) {
      const keys = MM.genKeys(topicId); const seen = P.seen[topicId] || {};
      return { keys, seen: keys.filter((k) => seen[k]), unseen: keys.filter((k) => !seen[k]) };
    },

    /* ---------- backup ---------- */
    exportData: () => ({ app: 'medical-math-prep', version: 2, exported: new Date().toISOString(), progress: P }),
    importData(obj) {
      if (!obj || obj.app !== 'medical-math-prep' || !obj.progress || typeof obj.progress !== 'object') throw new Error('This file is not a Medical Math Prep backup.');
      const p = obj.progress;
      if (typeof p.answered !== 'number' || typeof p.topics !== 'object') throw new Error('The backup is missing its progress data.');
      P = normalize(p); save();
      return { answered: P.answered, misses: P.misses.length, exams: P.exams.length };
    },

    // exam persistence so a refresh doesn't lose an in-progress test
    saveExam(e) { try { localStorage.setItem(EXAM_KEY, JSON.stringify(e)); } catch (x) {} },
    loadExam() { try { return JSON.parse(localStorage.getItem(EXAM_KEY) || 'null'); } catch (x) { return null; } },
    clearExam() { try { localStorage.removeItem(EXAM_KEY); } catch (x) {} },
  };
  S._fsrs = fsrs; S._interval = interval; // exposed for tests
  MM.store = S;
})(window.MM);
