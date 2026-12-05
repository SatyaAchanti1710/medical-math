/* Medical Math Prep — UI: home, topic practice (playful), mock exam (clean), progress dashboard (playful) */
(function (MM) {
  'use strict';
  const S = MM.store;
  const $app = document.getElementById('app');
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const EXAM_SECONDS = 90 * 60;
  const EXAM_TOPICS = () => MM.TOPICS.filter((t) => !t.practiceOnly);

  /* ---------------- theme ---------------- */
  const THEME_KEY = 'mm_theme';
  const applyTheme = (t) => { if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); };
  try { applyTheme(localStorage.getItem(THEME_KEY)); } catch (e) {}
  document.getElementById('themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    applyTheme(next); try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });

  /* ---------------- chrome ---------------- */
  function setMode(mode) { document.body.className = 'mode-' + mode; }
  function updateChip() {
    const L = S.level();
    document.getElementById('xpChip').innerHTML = `<b>Lv ${L.lvl}</b> · ${L.xp.toLocaleString()} XP`;
  }
  function setNav(key) { document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === key)); }
  function toast(html, kind = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + kind; t.innerHTML = html;
    document.getElementById('toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3800);
  }
  const badgeToasts = (list) => list.forEach((b) => toast(`<span class="toast-ico">${b.icon}</span><div><b>Badge unlocked: ${b.name}</b><br>${b.desc}</div>`, 'badge'));

  /* ---------------- explanation block ---------------- */
  function explainHTML(q) {
    const ex = q.explain || {};
    const blocks = [];
    if (ex.da) blocks.push(`<div class="ex-col"><h4>Dimensional analysis</h4>${ex.da}</div>`);
    if (ex.rp && ex.rp.length) blocks.push(`<div class="ex-col"><h4>Ratio &amp; proportion</h4><ol class="rp">${ex.rp.map((l) => `<li>${l}</li>`).join('')}</ol></div>`);
    if (ex.steps && ex.steps.length) blocks.push(`<div class="ex-col"><h4>${blocks.length ? 'Steps' : 'Explanation'}</h4><ol class="rp">${ex.steps.map((l) => `<li>${l}</li>`).join('')}</ol></div>`);
    return `<div class="explain"><div class="ex-grid">${blocks.join('')}</div>${ex.note ? `<p class="ex-note">💡 ${ex.note}</p>` : ''}<p class="ex-src">Based on: ${esc(q.source || '')}</p></div>`;
  }

  /* ================================================================ HOME */
  function renderHome() {
    setMode('play'); setNav('home'); updateChip();
    const P = S.get(); const L = S.level(); const streak = S.dayStreak();
    const acc = P.answered ? Math.round((P.correct / P.answered) * 100) : 0;
    const weak = weakestTopics(3);
    const lastExam = P.exams[P.exams.length - 1];
    const active = S.loadExam();
    $app.innerHTML = `
      <section class="hero">
        <div class="hero-text">
          <p class="eyebrow">HOSA Medical Math · ILC 2026–2027</p>
          <h1>Ready for your next <span class="hl">dose</span> of math?</h1>
          <p class="lede">Practice built from the medical math chapters of Simmers DHO, Craig <i>Clinical Calculations Made Easy</i>, and Rewald <i>Pharmacy Calculations</i>, with timed 50-question mock exams that follow the official HOSA test plan.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" data-act="quick">⚡ Quick 10 (mixed)</button>
            <a class="btn btn-ghost btn-lg" href="#/exam">${active ? '⏳ Resume mock exam' : '📋 Take a mock exam'}</a>
          </div>
        </div>
        <div class="hero-card">
          <div class="ring" style="--p:${L.pct}"><div class="ring-in"><b>Lv ${L.lvl}</b><small>${L.xp - L.base}/${L.next - L.base} XP</small></div></div>
          <div class="hero-stats">
            <div><b>${streak}</b><span>day streak ${streak ? '🔥' : ''}</span></div>
            <div><b>${P.correct.toLocaleString()}</b><span>correct</span></div>
            <div><b>${acc}%</b><span>accuracy</span></div>
            <div><b>${P.bestStreak}</b><span>best run</span></div>
          </div>
        </div>
      </section>
      <section class="tiles">
        <a class="tile tile-sky" href="#/practice"><span class="tile-ico">🎯</span><h3>Practice by topic</h3><p>20 topics with instant feedback, worked solutions both ways, XP, and badges.</p></a>
        <a class="tile tile-coral" href="#/exam"><span class="tile-ico">📋</span><h3>Mock exam</h3><p>50 questions · 90 minutes · test-plan mix · on-screen calculator.${lastExam ? `<br><b>Last: ${lastExam.score}/${lastExam.total}</b>` : ''}</p></a>
        <a class="tile tile-mint" href="#/progress"><span class="tile-ico">📈</span><h3>Progress</h3><p>Mastery medals, weak spots, exam history, and ${Object.keys(P.badges).length}/${MM.BADGES.length} badges earned.</p></a>
      </section>
      ${weak.length ? `<section class="panel"><h2>Work on these next</h2><div class="weak-row">${weak.map((w) => `<button class="weak" data-act="topic" data-id="${w.t.id}"><span>${w.t.icon}</span><b>${esc(w.t.name)}</b><small>${w.acc === null ? 'Not started yet' : Math.round(w.acc * 100) + '% recent accuracy'}</small></button>`).join('')}</div></section>` : ''}
      <section class="panel rules">
        <h2>Test-day rules to remember</h2>
        <ul>
          <li><b>Round only the final answer.</b> Unless a question says otherwise, round to the nearest whole number.</li>
          <li><b>Pediatric doses always round DOWN</b> to avoid an overdose.</li>
          <li>Use a <b>leading zero</b> (0.5 mL) and <b>never a trailing zero</b> (5 mg, not 5.0 mg).</li>
          <li>HOSA reference values: 1 kg = 2.2 lb · 1 in = 2.54 cm · 1 oz = 30 mL · 1 tsp = 5 mL · 1 tbsp = 15 mL · 1 cup = 240 mL · 1 mL = 15 gtts. You must memorize these; no reference sheet is allowed during the test.</li>
        </ul>
      </section>`;
  }
  function weakestTopics(n) {
    const list = MM.TOPICS.map((t) => ({ t, acc: S.accuracy(t.id), att: (S.get().topics[t.id] || {}).attempts || 0 }));
    const started = list.filter((x) => x.acc !== null).sort((a, b) => a.acc - b.acc);
    const fresh = list.filter((x) => x.acc === null);
    return started.filter((x) => x.acc < 0.85).concat(MM.shuffle(fresh)).slice(0, n);
  }

  /* ================================================================ PRACTICE: topic grid */
  function renderPracticeHome() {
    setMode('play'); setNav('practice'); updateChip();
    const cats = Object.entries(MM.CATEGORIES);
    $app.innerHTML = `
      <section class="page-head"><h1>Practice by topic</h1><p>Pick a topic for a set of 10 multiple-choice questions. Every answer comes with a worked solution.</p>
        <div class="head-actions"><button class="btn btn-primary" data-act="quick">⚡ Mixed set (all topics)</button><button class="btn btn-ghost" data-act="weakset">🎯 Weak-spot set</button></div></section>
      ${cats.map(([key, c]) => {
        const topics = MM.TOPICS.filter((t) => t.category === key);
        return `<section class="cat cat-${c.color}"><div class="cat-head"><h2>${c.name}</h2><span class="cat-w">${c.weight}% of the test</span></div>
          <div class="topic-grid">${topics.map(topicCard).join('')}</div></section>`;
      }).join('')}`;
  }
  function topicCard(t) {
    const m = S.mastery(t.id); const acc = S.accuracy(t.id); const st = S.get().topics[t.id];
    return `<button class="topic-card" data-act="topic" data-id="${t.id}">
      <span class="tc-ico">${t.icon}</span>
      <span class="medal medal-${m.tier}" title="${m.label}">${{ gold: '🥇', silver: '🥈', bronze: '🥉' }[m.tier] || ''}</span>
      <b class="tc-name">${esc(t.name)}${t.practiceOnly ? ' <i class="tag">practice only</i>' : ''}</b>
      <small class="tc-src">${esc(t.sources)}</small>
      <span class="tc-bar"><span style="width:${acc === null ? 0 : Math.round(acc * 100)}%"></span></span>
      <small class="tc-stat">${st ? `${st.attempts} answered · ${Math.round((acc || 0) * 100)}% recent` : 'New'}</small>
    </button>`;
  }

  /* ================================================================ PRACTICE: session */
  let sess = null;
  function startSession(topicIds, label, count = 10) {
    sess = { topicIds, label, count, i: 0, streak: 0, right: 0, xp: 0, badges: [], q: null, answered: false, caseObj: null, casePart: 0, log: [] };
    nextQuestion();
  }
  function nextQuestion() {
    if (sess.i >= sess.count && !sess.caseObj) return renderSessionEnd();
    if (sess.caseObj && sess.casePart < sess.caseObj.parts.length) {
      sess.q = sess.caseObj.parts[sess.casePart]; sess.q.topic = 'cases';
    } else {
      sess.caseObj = null;
      if (sess.i >= sess.count) return renderSessionEnd();
      const tid = MM.pick(sess.topicIds);
      const q = MM.generate(tid);
      if (q.isCase) { sess.caseObj = q; sess.casePart = 0; sess.q = q.parts[0]; sess.q.topic = 'cases'; sess.count = Math.max(sess.count, sess.i + q.parts.length); }
      else sess.q = q;
    }
    sess.answered = false;
    renderPracticeQ();
  }
  function renderPracticeQ() {
    setMode('play'); setNav('practice');
    const q = sess.q; const t = MM.TOPIC[q.topic];
    const total = sess.count;
    $app.innerHTML = `
      <section class="session">
        <div class="sess-top">
          <a class="link-back" href="#/practice">← Topics</a>
          <div class="sess-title">${t.icon} ${esc(sess.label)}</div>
          <div class="sess-meta"><span class="streak ${sess.streak >= 3 ? 'hot' : ''}">🔥 ${sess.streak}</span><span class="xp-gain">+${sess.xp} XP</span></div>
        </div>
        <div class="progress-dots">${Array.from({ length: total }, (_, k) => `<span class="${k < sess.log.length ? (sess.log[k] ? 'ok' : 'no') : k === sess.i ? 'cur' : ''}"></span>`).join('')}</div>
        ${sess.caseObj ? `<div class="case-box"><div class="case-title">🩺 Case study: ${esc(sess.caseObj.title)} <small>part ${sess.casePart + 1} of ${sess.caseObj.parts.length}</small></div><div class="case-body">${sess.caseObj.scenario}</div></div>` : ''}
        <div class="q-card">
          <div class="q-num">Question ${sess.i + 1}${t.id !== 'cases' ? ` · <span class="q-topic">${esc(t.name)}</span>` : ''}</div>
          <div class="q-stem">${q.stem}</div>
          <div class="choices">${q.choices.map((c, k) => `<button class="choice" data-act="pick" data-k="${k}"><span class="letter">${LETTERS[k]}</span><span class="ctext">${esc(c)}</span></button>`).join('')}</div>
          <div id="feedback"></div>
        </div>
        <div class="sess-tools"><button class="btn btn-ghost btn-sm" data-act="calc">🧮 Calculator</button></div>
      </section>`;
  }
  function pickPractice(k) {
    if (sess.answered) return;
    sess.answered = true;
    const q = sess.q; const ok = k === q.answer;
    sess.streak = ok ? sess.streak + 1 : 0;
    if (ok) sess.right++;
    sess.log.push(ok);
    const r = S.record(q.topic, ok, sess.streak);
    sess.xp += r.xp; badgeToasts(r.newBadges); sess.badges.push(...r.newBadges);
    document.querySelectorAll('.choice').forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (i === k) b.classList.add('wrong'); });
    const cheers = ['Nice work!', 'Nailed it!', 'Exactly right!', 'Spot on!', 'Textbook!', 'Great calculating!'];
    const isLast = sess.i + 1 >= sess.count && !(sess.caseObj && sess.casePart + 1 < sess.caseObj.parts.length);
    $('#feedback').innerHTML = `
      <div class="fb ${ok ? 'fb-ok' : 'fb-no'}">
        <div class="fb-head">${ok ? `🎉 ${MM.pick(cheers)} <span class="fb-xp">+${r.xp} XP</span>${sess.streak >= 3 ? ` <span class="fb-streak">🔥 ${sess.streak} in a row</span>` : ''}` : `Not quite. The answer is <b>${LETTERS[q.answer]}: ${esc(q.choices[q.answer])}</b>`}</div>
        ${explainHTML(q)}
        <div class="fb-actions"><button class="btn btn-primary" data-act="next">${isLast ? 'See results →' : 'Next question →'}</button></div>
      </div>`;
    updateChip();
    const meta = $('.sess-meta'); if (meta) meta.innerHTML = `<span class="streak ${sess.streak >= 3 ? 'hot' : ''}">🔥 ${sess.streak}</span><span class="xp-gain">+${sess.xp} XP</span>`;
    const dot = document.querySelectorAll('.progress-dots span')[sess.i]; if (dot) dot.className = ok ? 'ok' : 'no';
    $('#feedback [data-act=next]').focus({ preventScroll: true });
    if (ok) burst();
  }
  function nextPractice() {
    sess.i++;
    if (sess.caseObj) sess.casePart++;
    nextQuestion();
  }
  function renderSessionEnd() {
    setMode('play'); updateChip();
    const pct = Math.round((sess.right / sess.log.length) * 100);
    const msg = pct === 100 ? 'Perfect set! 🏆' : pct >= 80 ? 'Excellent work! 🌟' : pct >= 60 ? 'Solid progress! 💪' : 'Keep going — every miss is a lesson. 📚';
    const ids = sess.topicIds;
    $app.innerHTML = `
      <section class="end-card">
        <div class="end-score" style="--p:${pct / 100}"><div><b>${sess.right}/${sess.log.length}</b><small>${pct}%</small></div></div>
        <h1>${msg}</h1>
        <p class="end-xp">+${sess.xp} XP earned${sess.badges.length ? ` · ${sess.badges.length} new badge${sess.badges.length > 1 ? 's' : ''}` : ''}</p>
        ${sess.badges.length ? `<div class="badge-row">${sess.badges.map((b) => `<div class="badge got"><span>${b.icon}</span><b>${b.name}</b></div>`).join('')}</div>` : ''}
        <div class="end-actions">
          <button class="btn btn-primary btn-lg" data-act="again">↻ Another set</button>
          <a class="btn btn-ghost btn-lg" href="#/practice">Choose topic</a>
          <a class="btn btn-ghost btn-lg" href="#/progress">View progress</a>
        </div>
      </section>`;
    sess.again = () => startSession(ids, sess.label, 10);
  }
  function burst() {
    const card = $('.q-card'); if (!card) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span'); s.className = 'confetti';
      s.style.left = 50 + (Math.random() * 40 - 20) + '%'; s.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px'); s.style.setProperty('--dy', (-80 - Math.random() * 160) + 'px'); s.style.setProperty('--h', Math.floor(Math.random() * 360));
      card.appendChild(s); setTimeout(() => s.remove(), 900);
    }
  }

  /* ================================================================ MOCK EXAM (clean) */
  let exam = null; let timerId = null;
  function buildExam() {
    const qs = []; const stems = new Set();
    for (const [cat, c] of Object.entries(MM.CATEGORIES)) {
      const topics = MM.shuffle(EXAM_TOPICS().filter((t) => t.category === cat));
      let k = 0, guard = 0;
      while (k < c.examCount && guard < 400) {
        guard++;
        const t = topics[(k + guard) % topics.length];
        const q = MM.generate(t.id);
        const key = q.stem.replace(/\d+/g, '#');
        if (stems.has(q.stem) || (guard < 200 && stems.has(key))) continue;
        stems.add(q.stem); stems.add(key);
        q.category = cat; qs.push(q); k++;
      }
    }
    return { questions: MM.shuffle(qs), answers: qs.map(() => null), flags: qs.map(() => false), current: 0, startedAt: Date.now(), seconds: EXAM_SECONDS, done: false };
  }
  function renderExamIntro() {
    setMode('exam'); setNav('exam'); stopTimer();
    const active = S.loadExam();
    const cats = Object.values(MM.CATEGORIES);
    $app.innerHTML = `
      <section class="exam-intro">
        <h1>Medical Math — Mock Exam</h1>
        <p class="muted">Set up like Round One at ILC: 50 multiple-choice questions, 90 minutes, basic calculator provided.</p>
        <table class="plan"><thead><tr><th>Test plan area</th><th>Weight</th><th>Questions</th></tr></thead>
          <tbody>${cats.map((c) => `<tr><td>${c.name}</td><td>${c.weight}%</td><td>${c.examCount}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>100%</td><td>50</td></tr></tbody></table>
        <ul class="exam-rules">
          <li>The timer runs on its own. There are no time warnings, just like the Testing Center. The exam submits itself at 0:00.</li>
          <li>Round only the final answer. Round to a whole number unless the question says otherwise, and always round pediatric doses down.</li>
          <li>You can flag questions and move freely between them. Answers are checked only after you submit.</li>
          <li>Your progress is saved in this browser, so refreshing the page will not lose the exam.</li>
        </ul>
        <div class="exam-start">
          ${active && !active.done ? `<button class="btn-exam primary" data-act="resume">Resume exam in progress</button><button class="btn-exam" data-act="newexam">Discard &amp; start new</button>` : `<button class="btn-exam primary" data-act="newexam">Begin exam</button>`}
        </div>
      </section>`;
  }
  /* Mac app bridge: lets the native shell go full screen during an exam (no-op in a browser) */
  const native = (msg) => { try { window.webkit.messageHandlers.native.postMessage(msg); } catch (e) {} };
  function beginExam(fresh) {
    native({ fullscreen: true });
    if (fresh) { exam = buildExam(); S.saveExam(exam); } else exam = S.loadExam();
    if (!exam) { exam = buildExam(); S.saveExam(exam); }
    startTimer(); renderExamQ();
  }
  const remaining = () => Math.max(0, exam.seconds - Math.floor((Date.now() - exam.startedAt) / 1000));
  const clock = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  function startTimer() { stopTimer(); timerId = setInterval(() => { const r = remaining(); const el = $('#examClock'); if (el) el.textContent = clock(r); if (r <= 0) submitExam(true); }, 1000); }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
  function renderExamQ() {
    setMode('exam'); setNav('exam');
    const i = exam.current; const q = exam.questions[i];
    const answered = exam.answers.filter((a) => a !== null).length;
    $app.innerHTML = `
      <section class="exam">
        <div class="exam-bar">
          <div class="exam-title">Medical Math · Round One</div>
          <div class="exam-clock" title="Time remaining">⏱ <span id="examClock">${clock(remaining())}</span></div>
          <div class="exam-bar-r"><button class="btn-exam sm" data-act="calc">Calculator</button><button class="btn-exam sm primary" data-act="submit">Submit</button></div>
        </div>
        <div class="exam-body">
          <div class="exam-main">
            <div class="exam-qhead"><span>Question ${i + 1} of ${exam.questions.length}</span><button class="flag ${exam.flags[i] ? 'on' : ''}" data-act="flag">⚑ ${exam.flags[i] ? 'Flagged' : 'Flag for review'}</button></div>
            <div class="exam-stem">${q.stem}</div>
            <div class="exam-choices">${q.choices.map((c, k) => `<label class="echoice ${exam.answers[i] === k ? 'sel' : ''}"><input type="radio" name="ans" value="${k}" ${exam.answers[i] === k ? 'checked' : ''} data-act="eanswer" data-k="${k}"><span class="eletter">${LETTERS[k]}</span><span>${esc(c)}</span></label>`).join('')}</div>
            <div class="exam-nav"><button class="btn-exam" data-act="prev" ${i === 0 ? 'disabled' : ''}>← Previous</button><span class="muted">${answered} of ${exam.questions.length} answered</span><button class="btn-exam" data-act="nextq" ${i === exam.questions.length - 1 ? 'disabled' : ''}>Next →</button></div>
          </div>
          <aside class="exam-grid-wrap"><div class="grid-label">Questions</div><div class="exam-grid">${exam.questions.map((_, k) => `<button class="gcell ${k === i ? 'cur' : ''} ${exam.answers[k] !== null ? 'ans' : ''} ${exam.flags[k] ? 'flg' : ''}" data-act="goto" data-k="${k}">${k + 1}</button>`).join('')}</div>
            <div class="legend"><span><i class="lg ans"></i>Answered</span><span><i class="lg flg"></i>Flagged</span><span><i class="lg"></i>Blank</span></div></aside>
        </div>
      </section>`;
  }
  function submitExam(auto) {
    if (!exam || exam.done) return;
    if (!auto) {
      const blank = exam.answers.filter((a) => a === null).length; const fl = exam.flags.filter(Boolean).length;
      if (!confirm(`Submit your exam?${blank ? `\n• ${blank} question(s) are blank.` : ''}${fl ? `\n• ${fl} question(s) are flagged.` : ''}\nYou cannot change answers after submitting.`)) return;
    }
    stopTimer();
    exam.done = true;
    const used = Math.min(EXAM_SECONDS, Math.floor((Date.now() - exam.startedAt) / 1000));
    let score = 0; const byCat = {};
    exam.questions.forEach((q, k) => {
      const ok = exam.answers[k] === q.answer; if (ok) score++;
      byCat[q.category] = byCat[q.category] || { right: 0, total: 0 }; byCat[q.category].total++; if (ok) byCat[q.category].right++;
      S.record(q.topic, ok, 0, { noXp: true });
    });
    const result = { date: Date.now(), score, total: exam.questions.length, seconds: used, byCat, auto: !!auto };
    const nb = S.recordExam(result);
    exam.result = result;
    S.clearExam();
    renderExamResults();
    if (auto) toast('⏰ Time is up — your exam was submitted automatically.');
    badgeToasts(nb); updateChip();
  }
  let reviewFilter = 'wrong';
  function renderExamResults() {
    native({ fullscreen: false });
    setMode('exam'); setNav('exam');
    const r = exam.result; const pct = Math.round((r.score / r.total) * 100);
    const items = exam.questions.map((q, k) => ({ q, k, a: exam.answers[k], ok: exam.answers[k] === q.answer, fl: exam.flags[k] }));
    const shown = items.filter((x) => reviewFilter === 'all' || (reviewFilter === 'wrong' && !x.ok) || (reviewFilter === 'flagged' && x.fl));
    $app.innerHTML = `
      <section class="exam-results">
        <h1>Exam results</h1>
        <div class="res-top">
          <div class="res-score"><b>${r.score}</b><span>/ ${r.total}</span><small>${pct}%</small></div>
          <div class="res-meta"><div>Time used: <b>${clock(r.seconds)}</b> of 1:30:00</div><div>${r.auto ? 'Submitted automatically when time ran out.' : 'Submitted by you.'}</div></div>
        </div>
        <table class="plan"><thead><tr><th>Test plan area</th><th>Correct</th><th>%</th></tr></thead><tbody>
          ${Object.entries(MM.CATEGORIES).map(([k, c]) => { const b = r.byCat[k] || { right: 0, total: 0 }; return `<tr><td>${c.name}</td><td>${b.right}/${b.total}</td><td>${b.total ? Math.round((b.right / b.total) * 100) : 0}%</td></tr>`; }).join('')}
        </tbody></table>
        <div class="review-head"><h2>Review</h2><div class="seg">${['wrong', 'flagged', 'all'].map((f) => `<button class="${reviewFilter === f ? 'on' : ''}" data-act="rfilter" data-f="${f}">${{ wrong: 'Missed', flagged: 'Flagged', all: 'All' }[f]}</button>`).join('')}</div></div>
        ${shown.length ? shown.map((x) => `
          <article class="rev ${x.ok ? 'rev-ok' : 'rev-no'}">
            <div class="rev-h"><b>Q${x.k + 1}</b> ${x.ok ? '✓ Correct' : x.a === null ? '— Blank' : '✗ Incorrect'} <span class="muted">· ${esc(MM.TOPIC[x.q.topic].name)}</span>${x.fl ? ' <span class="flag on sm">⚑</span>' : ''}</div>
            <div class="exam-stem">${x.q.stem}</div>
            <ul class="rev-choices">${x.q.choices.map((c, k) => `<li class="${k === x.q.answer ? 'right' : ''} ${k === x.a && !x.ok ? 'mine' : ''}"><span class="eletter">${LETTERS[k]}</span>${esc(c)}${k === x.a ? ' <small>(your answer)</small>' : ''}</li>`).join('')}</ul>
            <details ${x.ok ? '' : 'open'}><summary>Worked solution</summary>${explainHTML(x.q)}</details>
          </article>`).join('') : `<p class="muted">Nothing to show for this filter.</p>`}
        <div class="exam-start"><button class="btn-exam primary" data-act="newexam">Take another mock exam</button><a class="btn-exam" href="#/progress">View progress</a></div>
      </section>`;
  }

  /* ================================================================ PROGRESS (playful) */
  function renderProgress() {
    setMode('play'); setNav('progress'); updateChip();
    const P = S.get(); const L = S.level();
    const cats = Object.entries(MM.CATEGORIES);
    const catAcc = cats.map(([k, c]) => {
      let a = 0, r = 0; MM.TOPICS.filter((t) => t.category === k).forEach((t) => { const x = P.topics[t.id]; if (x) { a += x.attempts; r += x.correct; } });
      return { k, c, acc: a ? r / a : null, a };
    });
    $app.innerHTML = `
      <section class="page-head"><h1>Your progress</h1><p>Saved in this browser only.</p></section>
      <section class="stat-row">
        <div class="stat"><span class="stat-ico">⭐</span><b>Level ${L.lvl}</b><small>${L.xp.toLocaleString()} XP total</small><span class="bar"><span style="width:${Math.round(L.pct * 100)}%"></span></span></div>
        <div class="stat"><span class="stat-ico">🔥</span><b>${S.dayStreak()} day${S.dayStreak() === 1 ? '' : 's'}</b><small>practice streak</small></div>
        <div class="stat"><span class="stat-ico">✅</span><b>${P.correct.toLocaleString()} / ${P.answered.toLocaleString()}</b><small>correct answers</small></div>
        <div class="stat"><span class="stat-ico">📋</span><b>${P.exams.length}</b><small>mock exams · best ${P.exams.length ? Math.max(...P.exams.map((e) => e.score)) + '/50' : '—'}</small></div>
      </section>
      <section class="panel"><h2>Mock exam history</h2>${examChart(P.exams)}</section>
      <section class="panel"><h2>By test-plan area</h2><div class="cat-bars">${catAcc.map((x) => `<div class="cbar cat-${x.c.color}"><div class="cbar-h"><b>${x.c.name}</b><span>${x.acc === null ? 'no data' : Math.round(x.acc * 100) + '%'} · ${x.c.weight}% of test</span></div><span class="bar"><span style="width:${x.acc === null ? 0 : Math.round(x.acc * 100)}%"></span></span></div>`).join('')}</div></section>
      <section class="panel"><h2>Topic mastery</h2><p class="muted small">🥉 Bronze: 10+ answered at 60%+ recent accuracy · 🥈 Silver: 20+ at 75%+ · 🥇 Gold: 30+ at 90%+ (recent accuracy = your last 20 answers)</p>
        <div class="mastery">${MM.TOPICS.map((t) => { const m = S.mastery(t.id); const acc = S.accuracy(t.id); const st = P.topics[t.id]; return `<button class="mrow" data-act="topic" data-id="${t.id}"><span class="mi">${t.icon}</span><span class="mn">${esc(t.name)}</span><span class="bar"><span style="width:${acc === null ? 0 : Math.round(acc * 100)}%"></span></span><span class="mp">${acc === null ? '—' : Math.round(acc * 100) + '%'}</span><span class="medal-lg medal-${m.tier}">${{ gold: '🥇', silver: '🥈', bronze: '🥉' }[m.tier] || (st ? '•' : '')}</span></button>`; }).join('')}</div></section>
      <section class="panel"><h2>Badges <small class="muted">${Object.keys(P.badges).length}/${MM.BADGES.length}</small></h2><div class="badge-grid">${MM.BADGES.map((b) => `<div class="badge ${P.badges[b.id] ? 'got' : ''}" title="${esc(b.desc)}"><span>${b.icon}</span><b>${b.name}</b><small>${b.desc}</small></div>`).join('')}</div></section>
      <section class="panel danger"><button class="btn btn-ghost btn-sm" data-act="reset">Reset all progress</button></section>`;
  }
  function examChart(exams) {
    if (!exams.length) return `<p class="muted">No mock exams yet. <a href="#/exam">Take your first one →</a></p>`;
    const data = exams.slice(-12); const W = 640, H = 200, pad = 32;
    const x = (i) => pad + (data.length === 1 ? (W - 2 * pad) / 2 : (i * (W - 2 * pad)) / (data.length - 1));
    const y = (v) => H - pad - (v / 100) * (H - 2 * pad);
    const pts = data.map((e, i) => [x(i), y((e.score / e.total) * 100), Math.round((e.score / e.total) * 100), e]);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mock exam scores over time">
      ${[0, 50, 80, 100].map((v) => `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}" class="gl ${v === 80 ? 'goal' : ''}"/><text x="4" y="${y(v) + 4}" class="gt">${v}%</text>`).join('')}
      <polyline points="${pts.map((p) => p[0] + ',' + p[1]).join(' ')}" class="line"/>
      ${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" class="dot"><title>${new Date(p[3].date).toLocaleDateString()} — ${p[3].score}/${p[3].total} (${p[2]}%)</title></circle><text x="${p[0]}" y="${p[1] - 10}" class="pt">${p[2]}</text>`).join('')}
    </svg>`;
  }

  /* ================================================================ CALCULATOR (basic + √, like the HOSA-provided one) */
  const calc = { expr: '', shown: '0', just: false };
  const $calc = document.getElementById('calc');
  function calcRender() {
    $calc.innerHTML = `<div class="calc-head"><span>Calculator</span><button data-c="close" aria-label="Close calculator">✕</button></div>
      <div class="calc-disp"><small>${esc(calc.expr) || '&nbsp;'}</small><b>${esc(calc.shown)}</b></div>
      <div class="calc-keys">${['C', '⌫', '√', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '±', '='].map((k) => `<button data-c="${k}" class="${/[÷×−+=]/.test(k) ? 'op' : ''} ${k === '=' ? 'eq' : ''}">${k}</button>`).join('')}</div>`;
  }
  function evalExpr(s) {
    const toks = s.match(/(\d+\.?\d*|\.\d+|[+\-×÷])/g) || [];
    const out = []; const ops = []; const prec = { '+': 1, '-': 1, '×': 2, '÷': 2 };
    const apply = () => { const o = ops.pop(), b = out.pop(), a = out.pop(); out.push(o === '+' ? a + b : o === '-' ? a - b : o === '×' ? a * b : a / b); };
    let expectNum = true; let neg = false;
    for (const t of toks) {
      if (/^[\d.]/.test(t)) { out.push(neg ? -parseFloat(t) : parseFloat(t)); neg = false; expectNum = false; }
      else if (expectNum && t === '-') neg = !neg;
      else { while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) apply(); ops.push(t); expectNum = true; }
    }
    while (ops.length) apply();
    return out[0];
  }
  const lastNum = () => { const m = calc.expr.match(/(-?\d*\.?\d+\.?)$/); return m ? m[1] : null; };
  function calcKey(k) {
    const e = calc.expr.replace(/−/g, '-');
    if (k === 'close') { $calc.classList.add('hidden'); return; }
    if (k === 'C') { calc.expr = ''; calc.shown = '0'; }
    else if (k === '⌫') { calc.expr = calc.expr.slice(0, -1); calc.shown = calc.expr || '0'; }
    else if (/^[0-9.]$/.test(k)) { if (calc.just) { calc.expr = ''; calc.just = false; } const ln = lastNum(); if (k === '.' && ln && ln.includes('.')) return; calc.expr += k; calc.shown = lastNum() || calc.expr; }
    else if ('÷×−+'.includes(k)) { calc.just = false; const op = k === '−' ? '-' : k; if (/[+\-×÷]$/.test(calc.expr)) calc.expr = calc.expr.slice(0, -1); calc.expr += calc.expr ? op : (op === '-' ? '-' : ''); }
    else if (k === '±') { const ln = lastNum(); if (ln) { const v = -parseFloat(ln); calc.expr = calc.expr.slice(0, -ln.length) + (v < 0 ? '-' + Math.abs(v) : String(v)); calc.shown = String(v); } }
    else if (k === '√') { const ln = lastNum(); if (ln) { const v = Math.sqrt(parseFloat(ln)); const r = isFinite(v) ? +v.toPrecision(10) : NaN; calc.expr = calc.expr.slice(0, -ln.length) + r; calc.shown = String(r); } }
    else if (k === '=' && !/\d/.test(calc.expr)) { calc.shown = '0'; }
    else if (k === '=') { try { const v = evalExpr(e.replace(/-/g, '-')); const r = isFinite(v) ? +v.toPrecision(10) : 'Error'; calc.shown = String(r); calc.expr = r === 'Error' ? '' : String(r); calc.just = true; } catch (x) { calc.shown = 'Error'; calc.expr = ''; } }
    calcRender();
  }
  $calc.addEventListener('click', (ev) => { const b = ev.target.closest('[data-c]'); if (b) calcKey(b.dataset.c); });
  function toggleCalc() { $calc.classList.toggle('hidden'); calcRender(); }
  document.addEventListener('keydown', (ev) => {
    if (ev.target.matches('input[type=text], textarea')) return;
    if (!$calc.classList.contains('hidden')) {
      const map = { '/': '÷', '*': '×', '-': '−', '+': '+', Enter: '=', '=': '=', Backspace: '⌫', Escape: 'close', c: 'C', C: 'C', s: '√' };
      if (/^[0-9.]$/.test(ev.key)) { calcKey(ev.key); ev.preventDefault(); return; }
      if (map[ev.key]) { calcKey(map[ev.key]); ev.preventDefault(); return; }
    }
    // quick answer keys in practice
    if (sess && document.body.classList.contains('mode-play') && $('.choice')) {
      const k = 'abcd'.indexOf(ev.key.toLowerCase()); const n = '1234'.indexOf(ev.key);
      if (!sess.answered && (k >= 0 || n >= 0)) { pickPractice(k >= 0 ? k : n); ev.preventDefault(); }
      else if (sess.answered && ev.key === 'Enter' && document.activeElement?.dataset?.act !== 'next') { nextPractice(); ev.preventDefault(); }
    }
  });

  /* ================================================================ events + routing */
  $app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'quick') { location.hash = '#/practice/mixed'; }
    else if (a === 'weakset') { location.hash = '#/practice/weak'; }
    else if (a === 'topic') { location.hash = '#/practice/' + el.dataset.id; }
    else if (a === 'pick') pickPractice(Number(el.dataset.k));
    else if (a === 'next') nextPractice();
    else if (a === 'again') sess.again();
    else if (a === 'calc') toggleCalc();
    else if (a === 'newexam') { if (S.loadExam() && !confirm('Discard the exam in progress and start a new one?')) return; S.clearExam(); beginExam(true); }
    else if (a === 'resume') beginExam(false);
    else if (a === 'flag') { exam.flags[exam.current] = !exam.flags[exam.current]; S.saveExam(exam); renderExamQ(); }
    else if (a === 'prev') { exam.current--; S.saveExam(exam); renderExamQ(); }
    else if (a === 'nextq') { exam.current++; S.saveExam(exam); renderExamQ(); }
    else if (a === 'goto') { exam.current = Number(el.dataset.k); S.saveExam(exam); renderExamQ(); }
    else if (a === 'submit') submitExam(false);
    else if (a === 'rfilter') { reviewFilter = el.dataset.f; renderExamResults(); }
    else if (a === 'reset') { if (confirm('Erase all XP, badges, topic history and exam scores in this browser? This cannot be undone.')) { S.reset(); renderProgress(); toast('Progress reset.'); } }
  });
  $app.addEventListener('change', (ev) => {
    const el = ev.target.closest('[data-act=eanswer]'); if (!el) return;
    exam.answers[exam.current] = Number(el.dataset.k); S.saveExam(exam);
    document.querySelectorAll('.echoice').forEach((l, k) => l.classList.toggle('sel', k === exam.answers[exam.current]));
    const cell = document.querySelectorAll('.gcell')[exam.current]; if (cell) cell.classList.add('ans');
    const m = $('.exam-nav .muted'); if (m) m.textContent = `${exam.answers.filter((x) => x !== null).length} of ${exam.questions.length} answered`;
  });

  function route() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [page, arg] = h.split('/');
    if (page !== 'exam') { stopTimer(); native({ fullscreen: false }); }
    window.scrollTo(0, 0);
    if (page === 'practice' && arg) {
      if (arg === 'mixed') return startSession(MM.TOPICS.filter((t) => !t.practiceOnly).map((t) => t.id), 'Mixed set');
      if (arg === 'weak') { const w = weakestTopics(4).map((x) => x.t.id); return startSession(w.length ? w : MM.TOPICS.map((t) => t.id), 'Weak-spot set'); }
      if (MM.TOPIC[arg]) return startSession([arg], MM.TOPIC[arg].name);
    }
    if (page === 'practice') return renderPracticeHome();
    if (page === 'exam') {
      if (exam && !exam.done && timerId) return renderExamQ();
      if (exam && exam.done && exam.result && arg === 'results') return renderExamResults();
      return renderExamIntro();
    }
    if (page === 'progress') return renderProgress();
    return renderHome();
  }
  window.addEventListener('hashchange', route);
  window.MMApp = { toggleCalc, go: (h) => { location.hash = h; } };
  route();
})(window.MM);
