/* Progress storage (this browser only, localStorage) + XP, levels, mastery and badges */
(function (MM) {
  'use strict';
  const KEY = 'mm_progress_v1';
  const EXAM_KEY = 'mm_exam_active_v1';
  const blank = () => ({ xp: 0, answered: 0, correct: 0, bestStreak: 0, days: [], topics: {}, exams: [], badges: {}, created: Date.now() });
  let P;
  const load = () => { try { P = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { P = blank(); } return P; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage unavailable */ } };
  load();
  const today = () => new Date().toISOString().slice(0, 10);

  const S = {
    get: () => P,
    reset: () => { P = blank(); save(); try { localStorage.removeItem(EXAM_KEY); } catch (e) {} },
    topic: (id) => (P.topics[id] = P.topics[id] || { attempts: 0, correct: 0, recent: [] }),
    // record a single answered question; returns {xpGained, newBadges}
    record(topicId, isCorrect, streak, opts = {}) {
      const t = S.topic(topicId);
      t.attempts++; if (isCorrect) t.correct++;
      t.recent.push(isCorrect ? 1 : 0); if (t.recent.length > 20) t.recent.shift();
      P.answered++; if (isCorrect) P.correct++;
      if (streak > P.bestStreak) P.bestStreak = streak;
      const d = today(); if (!P.days.includes(d)) { P.days.push(d); if (P.days.length > 400) P.days.shift(); }
      let xp = 0;
      if (!opts.noXp && isCorrect) xp = 10 + Math.min(streak - 1, 10) * 2;
      P.xp += xp;
      const newBadges = S.checkBadges({ streak });
      save();
      return { xp, newBadges };
    },
    recordExam(result) { P.exams.push(result); P.xp += Math.round(result.score * 4); const nb = S.checkBadges({ exam: result }); save(); return nb; },
    level() { const xp = P.xp; const lvl = Math.floor((Math.sqrt(1 + (8 * xp) / 100) - 1) / 2) + 1; const base = (100 * (lvl - 1) * lvl) / 2; const next = (100 * lvl * (lvl + 1)) / 2; return { lvl, xp, base, next, pct: (xp - base) / (next - base) }; },
    dayStreak() {
      const set = new Set(P.days); let n = 0; const d = new Date();
      if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
      while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    accuracy(id) { const t = P.topics[id]; if (!t || !t.recent.length) return null; return t.recent.reduce((a, b) => a + b, 0) / t.recent.length; },
    mastery(id) {
      const t = P.topics[id]; if (!t) return { tier: 'new', label: 'Not started' };
      const acc = S.accuracy(id) || 0;
      if (t.attempts >= 30 && acc >= 0.9) return { tier: 'gold', label: 'Gold' };
      if (t.attempts >= 20 && acc >= 0.75) return { tier: 'silver', label: 'Silver' };
      if (t.attempts >= 10 && acc >= 0.6) return { tier: 'bronze', label: 'Bronze' };
      return { tier: 'started', label: 'In progress' };
    },
    // exam persistence so a refresh doesn't lose an in-progress test
    saveExam(e) { try { localStorage.setItem(EXAM_KEY, JSON.stringify(e)); } catch (x) {} },
    loadExam() { try { return JSON.parse(localStorage.getItem(EXAM_KEY) || 'null'); } catch (x) { return null; } },
    clearExam() { try { localStorage.removeItem(EXAM_KEY); } catch (x) {} },
  };

  MM.BADGES = [
    { id: 'first', icon: '🌱', name: 'First Dose', desc: 'Answer your first question correctly', test: () => P.correct >= 1 },
    { id: 'streak5', icon: '🔥', name: 'On Fire', desc: '5 correct in a row', test: (c) => P.bestStreak >= 5 },
    { id: 'streak10', icon: '⚡', name: 'Unstoppable', desc: '10 correct in a row', test: () => P.bestStreak >= 10 },
    { id: 'streak25', icon: '🌟', name: 'Flawless Shift', desc: '25 correct in a row', test: () => P.bestStreak >= 25 },
    { id: 'c100', icon: '💯', name: 'Century', desc: '100 correct answers', test: () => P.correct >= 100 },
    { id: 'c500', icon: '🏥', name: 'Charge Nurse', desc: '500 correct answers', test: () => P.correct >= 500 },
    { id: 'allTopics', icon: '🧭', name: 'Explorer', desc: 'Practice every topic at least once', test: () => MM.TOPICS.every((t) => P.topics[t.id]) },
    { id: 'units', icon: '📏', name: 'Unit Wrangler', desc: 'Silver in Metric and Household', test: () => ['metric', 'household'].every((id) => ['silver', 'gold'].includes(S.mastery(id).tier)) },
    { id: 'drip', icon: '💧', name: 'Drip Master', desc: 'Silver in IV Rates and Critical-Care Drips', test: () => ['iv', 'drips'].every((id) => ['silver', 'gold'].includes(S.mastery(id).tier)) },
    { id: 'chem', icon: '🧪', name: 'Solution Specialist', desc: 'Silver in Percent/Dilutions and mEq', test: () => ['percent', 'meq'].every((id) => ['silver', 'gold'].includes(S.mastery(id).tier)) },
    { id: 'gold1', icon: '🥇', name: 'Gold Standard', desc: 'Reach Gold in any topic', test: () => MM.TOPICS.some((t) => S.mastery(t.id).tier === 'gold') },
    { id: 'gold5', icon: '👑', name: 'Department Head', desc: 'Reach Gold in 5 topics', test: () => MM.TOPICS.filter((t) => S.mastery(t.id).tier === 'gold').length >= 5 },
    { id: 'days3', icon: '📅', name: 'Habit Forming', desc: 'Practice 3 days in a row', test: () => S.dayStreak() >= 3 },
    { id: 'days7', icon: '🗓️', name: 'Week Warrior', desc: 'Practice 7 days in a row', test: () => S.dayStreak() >= 7 },
    { id: 'exam1', icon: '📋', name: 'Test Day', desc: 'Finish a full mock exam', test: () => P.exams.length >= 1 },
    { id: 'exam80', icon: '🎯', name: 'Sharpshooter', desc: 'Score 80% or higher on a mock exam', test: () => P.exams.some((e) => e.score / e.total >= 0.8) },
    { id: 'exam90', icon: '🏆', name: 'ILC Ready', desc: 'Score 90% or higher on a mock exam', test: () => P.exams.some((e) => e.score / e.total >= 0.9) },
    { id: 'speed', icon: '⏱️', name: 'Beat the Clock', desc: '80%+ on a mock exam in under 60 minutes', test: () => P.exams.some((e) => e.score / e.total >= 0.8 && e.seconds < 3600) },
  ];
  S.checkBadges = () => {
    const out = [];
    for (const b of MM.BADGES) { if (!P.badges[b.id] && b.test()) { P.badges[b.id] = Date.now(); out.push(b); } }
    return out;
  };
  MM.store = S;
})(window.MM);
