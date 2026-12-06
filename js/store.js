/* Progress storage (this browser only, localStorage): answers per topic, mastery, and mock exam history */
(function (MM) {
  'use strict';
  const KEY = 'mm_progress_v1';
  const EXAM_KEY = 'mm_exam_active_v1';
  const blank = () => ({ answered: 0, correct: 0, days: [], topics: {}, exams: [], created: Date.now() });
  let P;
  const load = () => {
    try { P = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { P = blank(); }
    delete P.xp; delete P.badges; delete P.bestStreak; // left over from the old XP/badge version
    return P;
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage unavailable */ } };
  load();
  const today = () => new Date().toISOString().slice(0, 10);

  const S = {
    get: () => P,
    reset: () => { P = blank(); save(); try { localStorage.removeItem(EXAM_KEY); } catch (e) {} },
    topic: (id) => (P.topics[id] = P.topics[id] || { attempts: 0, correct: 0, recent: [] }),
    // record one answered question
    record(topicId, isCorrect) {
      const t = S.topic(topicId);
      t.attempts++; if (isCorrect) t.correct++;
      t.recent.push(isCorrect ? 1 : 0); if (t.recent.length > 20) t.recent.shift();
      P.answered++; if (isCorrect) P.correct++;
      const d = today(); if (!P.days.includes(d)) { P.days.push(d); if (P.days.length > 400) P.days.shift(); }
      save();
    },
    recordExam(result) { P.exams.push(result); save(); },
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
    // exam persistence so a refresh doesn't lose an in-progress test
    saveExam(e) { try { localStorage.setItem(EXAM_KEY, JSON.stringify(e)); } catch (x) {} },
    loadExam() { try { return JSON.parse(localStorage.getItem(EXAM_KEY) || 'null'); } catch (x) { return null; } },
    clearExam() { try { localStorage.removeItem(EXAM_KEY); } catch (x) {} },
  };
  MM.store = S;
})(window.MM);
