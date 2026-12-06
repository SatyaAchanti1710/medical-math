/* Medical Math Prep UI: home, practice (topic sets, set builder, Today's set), Review list, flashcards,
   mock exam, progress, study plan, settings, reference panel, calculator and the Jump-to palette. */
(function (MM) {
  'use strict';
  const S = MM.store;
  const $app = document.getElementById('app');
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plain = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const EXAM_SECONDS = 90 * 60;
  const SECONDS_PER_Q = 108; // HOSA pace: 90 minutes for 50 questions
  const EXAM_TOPICS = () => MM.TOPICS.filter((t) => !t.practiceOnly);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

  // Why a question was missed. Each reason has a fix shown on the Progress page.
  const REASONS = [
    ['conversion', 'Conversion', 'Write every unit in the setup and cancel them, dimensional-analysis style. Drill the Reference sheet flashcards.'],
    ['rounding', 'Rounding', 'Keep full calculator values until the last step, then round once. Pediatric doses round down.'],
    ['setup', 'Setup', 'Write D/H × Q or the proportion before plugging in numbers, and check that your answer unit is the one asked for.'],
    ['misread', 'Misread', 'Before calculating, underline what is asked: the unit, per dose or per day, mL or gtt.'],
    ['calc', 'Calculator slip', 'Estimate first, then compare with the calculator. Re-enter long chains instead of trusting one try.'],
    ['unknown', "Didn't know", 'Make a flashcard for the rule or value, then do a set on that topic.'],
  ];
  const REASON = Object.fromEntries(REASONS.map((r) => [r[0], r]));
  const CONF = [['sure', 'Sure'], ['unsure', 'Unsure'], ['guess', 'Guess']];

  /* ---------------- theme ---------------- */
  const THEME_KEY = 'mm_theme';
  const applyTheme = (t) => { if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); };
  try { applyTheme(localStorage.getItem(THEME_KEY)); } catch (e) {}
  const setTheme = (t) => { applyTheme(t); try { if (t) localStorage.setItem(THEME_KEY, t); else localStorage.removeItem(THEME_KEY); } catch (e) {} };
  document.getElementById('themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(cur === 'dark' ? 'light' : 'dark');
  });

  /* ---------------- chrome ---------------- */
  function setMode(mode) { document.body.className = 'mode-' + mode; }
  function setNav(key) { document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === key)); updateCounts(); }
  function updateCounts() {
    const r = S.dueMisses().length, c = S.cardCounts();
    const nr = document.getElementById('navReview'), nc = document.getElementById('navCards');
    if (nr) nr.textContent = r ? String(r) : '';
    if (nc) nc.textContent = c.due + c.newToday ? String(c.due + c.newToday) : '';
  }
  function toast(html, kind = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + kind; t.innerHTML = html;
    document.getElementById('toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3800);
  }
  const native = (msg) => { try { window.webkit.messageHandlers.native.postMessage(msg); return true; } catch (e) { return false; } };

  /* ---------------- explanation block ---------------- */
  function explainHTML(q) {
    const ex = q.explain || {};
    const blocks = [];
    if (ex.da) blocks.push(`<div class="ex-col"><h4>Dimensional analysis</h4>${ex.da}</div>`);
    if (ex.rp && ex.rp.length) blocks.push(`<div class="ex-col"><h4>Ratio &amp; proportion</h4><ol class="rp">${ex.rp.map((l) => `<li>${l}</li>`).join('')}</ol></div>`);
    if (ex.steps && ex.steps.length) blocks.push(`<div class="ex-col"><h4>${blocks.length ? 'Steps' : 'Explanation'}</h4><ol class="rp">${ex.steps.map((l) => `<li>${l}</li>`).join('')}</ol></div>`);
    return `<div class="explain"><div class="ex-grid">${blocks.join('')}</div>${ex.note ? `<p class="ex-note"><b>Note:</b> ${ex.note}</p>` : ''}${q.calc ? calcKeys(q.calc) : ''}<p class="ex-src">Based on: ${esc(q.source || '')}</p></div>`;
  }
  const calcKeys = (keys) => { const ks = String(keys).replace(/(\d),(\d{3})/g, '$1$2').split(/\s+/).filter(Boolean); if (ks[ks.length - 1] !== '=' && ks[ks.length - 1] !== '√') ks.push('='); return `<p class="ex-calc"><b>On the calculator:</b> ${ks.map((k) => `<kbd>${esc(k)}</kbd>`).join(' ')}</p>`; };
  const reasonChips = (missId, current) => `<div class="chip-row" data-miss="${missId}"><span class="chip-label">Why did you miss it?</span>${REASONS.map(([k, label]) => `<button class="chip ${current === k ? 'on' : ''}" data-act="reason" data-r="${k}" aria-pressed="${current === k}">${label}</button>`).join('')}</div>`;

  /* ---------------- shared bits ---------------- */
  function weakestTopics(n, examOnly = true) {
    const pool = examOnly ? EXAM_TOPICS() : MM.TOPICS;
    const list = pool.map((t) => ({ t, acc: S.accuracy(t.id) }));
    const started = list.filter((x) => x.acc !== null).sort((a, b) => a.acc - b.acc);
    const fresh = list.filter((x) => x.acc === null);
    return started.filter((x) => x.acc < 0.85).concat(MM.shuffle(fresh)).concat(started.filter((x) => x.acc >= 0.85)).slice(0, n);
  }
  const whyWeak = (x) => (x.acc === null ? `${x.t.name}: not tried yet` : `${x.t.name}: ${Math.round(x.acc * 100)}% recently`);
  function readinessHTML(compact) {
    const r = S.readiness(); const days = S.daysToExam();
    const dateTxt = S.get().settings.examDate ? new Date(S.get().settings.examDate + 'T00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : '';
    const countdown = days === null ? '' : days > 0 ? `<b>${days}</b> ${days === 1 ? 'day' : 'days'} until your test (${dateTxt})` : days === 0 ? '<b>Test day.</b> Good luck.' : `Your test date (${dateTxt}) has passed. <a href="#/settings">Change it</a>`;
    const score = r.score === null
      ? `<p class="muted">Readiness shows up after 10 answers you work without the reference panel. You have ${r.n}.</p>`
      : `<div class="ready"><b>${r.score.toFixed(1)}</b><span>/ 10 readiness</span><small class="conf-${r.conf}">${{ low: 'rough guess', medium: 'fair estimate', good: 'solid estimate' }[r.conf]} from ${r.n} answers</small></div>
         ${compact ? '' : `<p class="section-note">Weighted by the test plan: ${Math.round(r.acc * 100)}% correct, median ${r.median ? mmss(r.median) : 'no time data'} per question (HOSA pace is 1:48). ${r.thin ? 'Some test-plan areas have under 5 answers, so do a mixed set to firm this up.' : ''}</p>`}`;
    return `${countdown ? `<p class="countdown">${countdown}</p>` : ''}${score}`;
  }

  /* ================================================================ HOME */
  function renderHome() {
    setMode('play'); setNav('home');
    const P = S.get();
    const acc = P.answered ? Math.round((P.correct / P.answered) * 100) : 0;
    const weak = weakestTopics(4);
    const lastExam = P.exams[P.exams.length - 1];
    const active = S.loadExam();
    const due = S.dueMisses().length; const cc = S.cardCounts();
    $app.innerHTML = `
      <section class="intro">
        <div>
          <h1>Practice for HOSA Medical Math</h1>
          <p class="lede">Questions are written from the math chapters of Simmers, Craig and Rewald, the three books HOSA lists. Numbers change every time, and each answer shows the work two ways. The mock exam matches Round One: 50 questions in 90 minutes.</p>
          <div class="intro-actions">
            <button class="btn btn-primary btn-lg" data-act="today">Today's set</button>
            <a class="btn btn-ghost btn-lg" href="#/build">Build a set</a>
            <a class="btn btn-ghost btn-lg" href="#/exam">${active ? 'Resume your mock exam' : 'Take a mock exam'}</a>
          </div>
          <p class="today-note">Today's set is 15 questions: ${due ? `${Math.min(5, due)} from your Review list, then ` : ''}your weakest topics.${cc.due + cc.newToday ? ` You also have <a href="#/cards">${plural(cc.due + cc.newToday, 'flashcard')}</a> to go through.` : ''}</p>
        </div>
        <aside class="numbers">
          <h2>So far</h2>
          ${readinessHTML(true)}
          ${P.answered ? `<dl>
            <dt>${P.answered.toLocaleString()}</dt><dd>questions answered</dd>
            <dt>${acc}%</dt><dd>correct</dd>
            <dt>${due}</dt><dd><a href="#/review">on your Review list today</a></dd>
            <dt>${lastExam ? `${lastExam.score}/${lastExam.total}` : '0'}</dt><dd>${lastExam ? 'last mock exam' : 'mock exams taken'}</dd>
          </dl>` : `<p>Nothing yet. Your answers are saved on this device, and your weakest topics show up below once you've practiced.</p>`}
        </aside>
      </section>
      <div class="home-cols">
        <section>
          <h2>${P.answered ? 'Work on these next' : 'Good places to start'}</h2>
          <p class="section-note">${P.answered ? "Your lowest accuracy over the last 20 answers, plus topics you haven't tried." : 'Four topics picked at random. Every topic has 10-question sets.'}</p>
          <ul class="row-list">${weak.map((w) => `<li><button class="row-btn" data-act="topic" data-id="${w.t.id}"><span>${esc(w.t.name)}</span><small>${w.acc === null ? 'not started' : Math.round(w.acc * 100) + '% recently'}</small></button></li>`).join('')}</ul>
        </section>
        <section>
          <h2>Memorize before the test</h2>
          <p class="section-note">These are the values on HOSA's reference sheet. You can't bring the sheet in.</p>
          ${refTable()}
        </section>
      </div>`;
  }
  const REF = [['1 kg', '2.2 lb'], ['1 lb', '16 oz'], ['1 in', '2.54 cm'], ['1 m', '39.4 in'], ['1 ft', '12 in'], ['1 oz', '30 mL'], ['1 tbsp', '15 mL'], ['1 tsp', '5 mL'], ['1 cup', '240 mL'], ['1 mL', '15 gtt']];
  function refTable(full) {
    return `<table class="ref"><tbody>
      ${REF.map(([a, b]) => `<tr><td>${a}</td><td class="num">${b}</td></tr>`).join('')}
      ${full ? `
      <tr><td>1 g</td><td class="num">1000 mg</td></tr><tr><td>1 mg</td><td class="num">1000 mcg</td></tr><tr><td>1 L</td><td class="num">1000 mL = 10 dL</td></tr><tr><td>1 cm³ (cc)</td><td class="num">1 mL</td></tr><tr><td>1 gtt</td><td class="num">0.0667 mL</td></tr>
      <tr class="ref-head"><td colspan="2">Formulas</td></tr>
      <tr class="rule"><td colspan="2">°C = (°F − 32) × 5/9 &nbsp;·&nbsp; °F = (°C × 9/5) + 32</td></tr>
      <tr class="rule"><td colspan="2">BSA (m²) = √(height cm × weight kg ÷ 3600) = √(height in × weight lb ÷ 3131)</td></tr>
      <tr class="rule"><td colspan="2">Sample SD: s = √[Σ(x − x̄)² ÷ (n − 1)]</td></tr>
      <tr class="rule"><td colspan="2">Dose = D/H × Q &nbsp;·&nbsp; mL/hr = mL ÷ hr &nbsp;·&nbsp; gtt/min = mL × drop factor ÷ min</td></tr>` : ''}
      <tr class="ref-head"><td colspan="2">Rounding and zeros</td></tr>
      <tr class="rule"><td colspan="2">Round only the final answer, to a whole number unless the question says otherwise.</td></tr>
      <tr class="rule"><td colspan="2">Pediatric doses always round down.</td></tr>
      <tr class="rule"><td colspan="2">Write 0.5 mL, never .5 mL. Write 5 mg, never 5.0 mg.</td></tr>
    </tbody></table>`;
  }

  /* ================================================================ PRACTICE: topic list */
  function renderPracticeHome() {
    setMode('play'); setNav('practice');
    const cats = Object.entries(MM.CATEGORIES);
    $app.innerHTML = `
      <section class="page-head"><h1>Practice</h1><p>Pick a topic for a 10-question set, or build your own set with the topics and number of questions you want. After each answer you see the worked solution and the book section it came from.</p>
        <div class="head-actions"><a class="btn btn-primary" href="#/build">Build a set</a><button class="btn btn-ghost" data-act="today">Today's set</button><button class="btn btn-ghost" data-act="quick">10 mixed questions</button><button class="btn btn-ghost" data-act="weakset">My weakest topics</button></div></section>
      ${cats.map(([key, c]) => {
        const topics = MM.TOPICS.filter((t) => t.category === key);
        return `<section class="cat"><div class="cat-head"><h2>${c.name}</h2><span class="cat-w">${c.weight}% of the test, ${c.examCount} questions</span></div>
          <ul class="topic-list">${topics.map(topicRow).join('')}</ul></section>`;
      }).join('')}`;
  }
  function topicRow(t) {
    const m = S.mastery(t.id); const acc = S.accuracy(t.id); const st = S.get().topics[t.id];
    return `<li class="topic-li"><button class="topic-row" data-act="topic" data-id="${t.id}">
      <span><span class="tr-name">${esc(t.name)}${t.practiceOnly ? '<i class="tag">practice only</i>' : ''}</span><span class="tr-src">${esc(t.sources)}</span></span>
      <span class="bar" title="Accuracy over your last 20 answers"><span style="width:${acc === null ? 0 : Math.round(acc * 100)}%"></span></span>
      <span class="tr-stat">${st ? `${Math.round((acc || 0) * 100)}% of last ${st.recent.length}<br><span class="status status-${m.tier}">${m.label}</span>` : 'Not started'}</span>
    </button><a class="tr-lesson" href="#/learn/${t.id}" aria-label="Lesson for ${esc(t.name)}">Lesson</a></li>`;
  }

  /* ================================================================ PRACTICE: set builder */
  function renderBuilder() {
    setMode('play'); setNav('practice');
    const st = Object.assign({ topics: [], count: 20, timed: false, answer: S.get().settings.answerStyle || 'mc', level: 0, steps: false }, S.get().settings.lastBuild || {});
    const cats = Object.entries(MM.CATEGORIES);
    $app.innerHTML = `
      <section class="page-head"><h1>Build a set</h1><p>Choose how many questions and which topics go in. Questions are spread across the topics you pick.</p></section>
      <form class="builder" id="builder">
        <fieldset class="b-count"><legend>How many questions?</legend>
          <div class="seg-row">${[10, 20, 30, 50].map((n) => `<button type="button" class="seg-btn ${st.count === n ? 'on' : ''}" data-act="bcount" data-n="${n}">${n}</button>`).join('')}</div>
          <label class="range-row"><input type="range" min="5" max="50" step="1" value="${st.count}" id="bCount" aria-label="Number of questions"><output id="bCountOut">${st.count}</output></label>
        </fieldset>
        <fieldset class="b-time"><legend>Timer</legend>
          <label class="check"><input type="checkbox" id="bTimed" ${st.timed ? 'checked' : ''}><span>Time me at HOSA pace (1.8 min per question, <span id="bTimeOut">${Math.round(st.count * 1.8)}</span> min total)</span></label>
          <p class="section-note">When time runs out, the set ends and unanswered questions are not counted.</p>
        </fieldset>
        <fieldset class="b-how"><legend>How to answer</legend>
          <div class="b-opt"><span class="b-lab">Answers</span><div class="seg-row" id="bAnswer">${[['mc', 'Pick from 4 choices'], ['typed', 'Type the number']].map(([k, l]) => `<button type="button" class="seg-btn ${st.answer === k ? 'on' : ''}" data-act="bseg" data-v="${k}">${l}</button>`).join('')}</div></div>
          <div class="b-opt"><span class="b-lab">Difficulty</span><div class="seg-row" id="bLevel">${[[0, 'Automatic'], [1, 'Easy'], [2, 'Medium'], [3, 'Hard']].map(([k, l]) => `<button type="button" class="seg-btn ${st.level === k ? 'on' : ''}" data-act="bseg" data-v="${k}">${l}</button>`).join('')}</div></div>
          <label class="check"><input type="checkbox" id="bSteps" ${st.steps ? 'checked' : ''}><span>Step by step <small class="muted">Set up the units, calculate, then round, with a check after each step. Calculation questions only; these answers don't count toward readiness.</small></span></label>
          <p class="section-note">Automatic difficulty starts each topic on Easy and moves up as your accuracy rises. Typed answers are checked with HOSA's rounding rules. Questions that aren't a number still use choices.</p>
        </fieldset>
        <fieldset class="b-topics"><legend>Which topics?</legend>
          <div class="head-actions"><button type="button" class="btn btn-ghost btn-sm" data-act="bpreset" data-p="exam">All exam topics</button><button type="button" class="btn btn-ghost btn-sm" data-act="bpreset" data-p="weak">My 4 weakest</button><button type="button" class="btn btn-ghost btn-sm" data-act="bpreset" data-p="none">Clear</button></div>
          ${cats.map(([key, c]) => `<div class="b-cat"><label class="check b-cat-h"><input type="checkbox" data-cat="${key}"><span><b>${c.name}</b> <span class="muted small">${c.weight}% of the test</span></span></label>
            <div class="b-grid">${MM.TOPICS.filter((t) => t.category === key).map((t) => `<label class="check"><input type="checkbox" name="t" value="${t.id}" ${st.topics.includes(t.id) ? 'checked' : ''}><span>${esc(t.name)}${t.practiceOnly ? ' <i class="tag">practice only</i>' : ''}</span></label>`).join('')}</div></div>`).join('')}
        </fieldset>
        <div class="b-go"><button type="submit" class="btn btn-primary btn-lg" id="bStart">Start</button><span class="muted" id="bSummary"></span></div>
      </form>`;
    builderSync();
  }
  function builderState() {
    const topics = [...document.querySelectorAll('#builder input[name=t]:checked')].map((i) => i.value);
    const seg = (id) => { const b = document.querySelector(`#${id} .seg-btn.on`); return b ? b.dataset.v : null; };
    return { topics, count: Number($('#bCount').value), timed: $('#bTimed').checked, answer: seg('bAnswer') || 'mc', level: Number(seg('bLevel') || 0), steps: $('#bSteps').checked };
  }
  function builderSync() {
    const st = builderState();
    $('#bCountOut').textContent = st.count; $('#bTimeOut').textContent = Math.round(st.count * 1.8);
    document.querySelectorAll('[data-act=bcount]').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) === st.count));
    document.querySelectorAll('#builder input[data-cat]').forEach((cb) => {
      const boxes = [...document.querySelectorAll('#builder input[name=t]')].filter((i) => MM.TOPIC[i.value].category === cb.dataset.cat);
      const n = boxes.filter((i) => i.checked).length; cb.checked = n === boxes.length; cb.indeterminate = n > 0 && n < boxes.length;
    });
    $('#bStart').disabled = !st.topics.length;
    $('#bSummary').textContent = st.topics.length ? `${st.count} questions from ${plural(st.topics.length, 'topic')}${st.timed ? `, ${Math.round(st.count * 1.8)} minutes` : ', untimed'}${st.steps ? ', step by step' : st.answer === 'typed' ? ', typed answers' : ''}${st.level ? `, ${MM.LEVELS[st.level]}` : ''}` : 'Pick at least one topic.';
  }

  /* ================================================================ PRACTICE: session
     A session is a list of slots. Each slot is a topic (optionally limited to some question types) or a
     miss from the Review list, plus a note on why it's in the set. */
  let sess = null; let sessTimer = null;
  // o: { label, mode, topicIds, only, slots, count, timed, answer: 'mc'|'typed', steps, level (0 = automatic) }
  // a slot can carry fade: 'worked' (read a full solution) | 'last' (do only the rounding) | 'last2' (calculate and round) | 'all' (every step)
  function startSession(o) {
    stopSessTimer();
    const count = o.slots ? o.slots.length : o.count || 10;
    sess = { label: o.label, mode: o.mode || 'practice', topicIds: o.topicIds || [], only: o.only || null, slots: o.slots || null, count, i: 0, right: 0, log: [], marks: [], missed: [], q: null, answered: false, caseObj: null, casePart: 0, again: o,
      answer: o.answer || S.get().settings.answerStyle || 'mc', stepMode: !!o.steps, level: o.level || 0,
      endsAt: o.timed ? Date.now() + count * SECONDS_PER_Q * 1000 : null, timeUp: false };
    if (sess.endsAt) sessTimer = setInterval(sessTick, 1000);
    nextQuestion();
  }
  function stopSessTimer() { if (sessTimer) clearInterval(sessTimer); sessTimer = null; }
  function sessTick() {
    if (!sess || !sess.endsAt) return stopSessTimer();
    const left = Math.max(0, Math.round((sess.endsAt - Date.now()) / 1000));
    const el = $('#sessClock'); if (el) el.textContent = mmss(left);
    if (left <= 0) { stopSessTimer(); sess.timeUp = true; if ($('.session .q-card')) renderSessionEnd(); }
  }
  const typedOK = (q) => !!(q && q.num && q.num.typed);
  function questionForSlot(slot) {
    if (slot && slot.missId) {
      const m = S.miss(slot.missId);
      if (m) {
        let q = m.gen && MM.TOPIC[m.topic] ? MM.generate(m.topic, [m.gen]) : null;
        if (!q || q.isCase || q.gen !== m.gen) q = JSON.parse(JSON.stringify(m.q));
        q.topic = m.topic; q.missId = m.id; q.why = slot.why || 'From your Review list. Same type of question, new numbers.';
        return q;
      }
    }
    const tid = (slot && slot.topic) || MM.pick(sess.topicIds);
    const level = sess.level || S.level(tid);
    const wantSteps = sess.stepMode || (slot && slot.fade);
    let q = null;
    for (let i = 0; i < (wantSteps ? 14 : 1); i++) {
      q = MM.generate(tid, (slot && slot.only) || sess.only, level);
      if (!wantSteps || (typedOK(q) && (slot && slot.fade === 'worked' ? true : buildSteps(q).length >= 2))) break;
    }
    if (slot && slot.why && !q.isCase) q.why = slot.why;
    q.level = level;
    return q;
  }
  function nextQuestion() {
    if (sess.timeUp) return renderSessionEnd();
    const slot = sess.slots ? sess.slots[sess.i] : null;
    if (sess.caseObj && sess.casePart < sess.caseObj.parts.length) {
      sess.q = sess.caseObj.parts[sess.casePart]; sess.q.topic = 'cases';
    } else {
      sess.caseObj = null;
      if (sess.i >= sess.count) return renderSessionEnd();
      const q = questionForSlot(slot);
      if (q.isCase) { sess.caseObj = q; sess.casePart = 0; sess.q = q.parts[0]; sess.q.topic = 'cases'; sess.count = Math.max(sess.count, sess.i + q.parts.length); }
      else sess.q = q;
    }
    const q = sess.q; const set = S.get().settings;
    const fade = slot && slot.fade && typedOK(q) ? slot.fade : null;
    Object.assign(sess, { answered: false, struck: new Set(), assisted: !!fade, shown: !set.hideChoices, startedQ: Date.now(), logIdx: null, missId: null, conf: null, typed: null, est: null, steps: null, stepIdx: 0, stepNote: '', flip: null, fade });
    if (fade === 'worked') sess.phase = 'worked';
    else if ((sess.stepMode && typedOK(q)) || fade) {
      sess.phase = 'steps'; sess.steps = buildSteps(q); sess.assisted = true;
      sess.stepIdx = fade === 'last' ? sess.steps.length - 1 : fade === 'last2' ? Math.max(0, sess.steps.length - 2) : 0;
      initFlip();
    } else if (typedOK(q) && q.num.value > 0 && sess.mode !== 'review' && (set.estimate === 'all' || (set.estimate === 'some' && MM.rand() < 0.34))) sess.phase = 'estimate';
    else sess.phase = 'answer';
    renderPracticeQ();
  }
  function choiceButtons(q, struck) {
    return q.choices.map((c, k) => `<div class="choice-wrap"><button class="choice ${struck.has(k) ? 'struck' : ''}" data-act="pick" data-k="${k}"><span class="letter">${LETTERS[k]}</span><span class="ctext">${esc(c)}</span></button><button class="strike" data-act="strike" data-k="${k}" title="Rule out ${LETTERS[k]} (or right-click the choice)" aria-label="Rule out choice ${LETTERS[k]}" aria-pressed="${struck.has(k)}">✕</button></div>`).join('');
  }
  const typedBox = (id, label, unit) => `<div class="typed"><label for="${id}">${label}</label><div class="typed-row"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-enter="${id}"><span class="typed-unit">${esc(unit || '')}</span><button class="btn btn-primary" data-act="check" data-for="${id}">Check</button></div></div>`;

  /* ---------- estimate first ---------- */
  function estimateBuckets(q) {
    const v = q.num.value; const d = Math.floor(Math.log10(v)); const k = (sess.estK = sess.estK ?? MM.pick([-1, 0, 1, 2]));
    const e = [d - k, d - k + 1, d - k + 2].map((p) => Math.pow(10, p));
    const u = q.num.unit ? ' ' + q.num.unit : '';
    return { right: k + 1, labels: [`Under ${MM.fmt(e[0])}${u}`, `${MM.fmt(e[0])} to ${MM.fmt(e[1])}${u}`, `${MM.fmt(e[1])} to ${MM.fmt(e[2])}${u}`, `Over ${MM.fmt(e[2])}${u}`] };
  }
  function pickEstimate(i) {
    const b = estimateBuckets(sess.q); const ok = i === b.right;
    S.recordEstimate(ok);
    sess.est = ok ? '<p class="est-note ok">Good estimate. Now work it out.</p>' : `<p class="est-note no">The answer is ${b.labels[b.right].replace(/^Under/, 'under').replace(/^Over/, 'over')}, not ${b.labels[i].replace(/^Under/, 'under').replace(/^Over/, 'over')}. That is a ${Math.abs(i - b.right) === 1 ? '10' : Math.pow(10, Math.abs(i - b.right))}× difference: check which way the decimal moves.</p>`;
    sess.phase = 'answer'; sess.estK = null; sess.startedQ = Date.now();
    renderPracticeQ();
  }

  /* ---------- step by step: set up (units cancel), calculate, round ---------- */
  const unitOf = (s) => { const u = String(s).replace(/<[^>]+>/g, '').replace(/^[\s\d.,/×−-]+/, '').trim(); return u.length > 3 ? u.replace(/s$/, '') : u; };
  const flippable = (chain) => chain.factors.map((f, i) => i > 0 && Array.isArray(f) && unitOf(f[0]) && unitOf(f[1]));
  function buildSteps(q) {
    if (!typedOK(q)) return [];
    const steps = [];
    const chain = (q.explain && q.explain.daRaw || []).find((c) => flippable(c).some(Boolean));
    if (chain) steps.push({ kind: 'setup', chain });
    if (!q.num.noRound && Math.abs(q.num.raw - q.num.value) > 1e-9) steps.push({ kind: 'calc' });
    steps.push({ kind: 'final' });
    return steps;
  }
  function initFlip() {
    const st = sess.steps && sess.steps.find((s) => s.kind === 'setup'); if (!st) return;
    const can = flippable(st.chain); const idx = can.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
    sess.flip = can.map((c) => c && MM.rand() < 0.5);
    if (!sess.flip.some(Boolean)) sess.flip[MM.pick(idx)] = true;
  }
  function setupHTML(chain, flip, live) {
    const parts = chain.factors.map((f, i) => (Array.isArray(f) ? (flip && flip[i] ? [f[1], f[0]] : f) : [f, null]));
    // cross out units that appear on top and bottom
    const top = parts.map((p) => unitOf(p[0])); const bot = parts.map((p) => (p[1] ? unitOf(p[1]) : ''));
    const struckTop = top.map(() => false), struckBot = bot.map(() => false);
    top.forEach((u, i) => { if (!u) return; const j = bot.findIndex((b, jj) => b === u && !struckBot[jj]); if (j >= 0) { struckTop[i] = true; struckBot[j] = true; } });
    const left = top.filter((u, i) => u && !struckTop[i]); const leftBot = bot.filter((u, i) => u && !struckBot[i]);
    const cell = (s, struck) => { const n = String(s).replace(/<[^>]+>/g, ''); const u = unitOf(n); const num = n.slice(0, n.length - (String(n).trim().length - String(n).trim().replace(/[^\s\d.,]*$/, '').length)); return struck && u ? `${esc(n.replace(new RegExp(u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?$'), ''))}<s>${esc(n.slice(n.lastIndexOf(u.slice(0, 2))))}</s>` : esc(n); };
    const html = parts.map((p, i) => `<span class="uc-f">${p[1] !== null ? `<span class="frac"><span class="fn">${cell(p[0], struckTop[i])}</span><span class="fd">${cell(p[1], struckBot[i])}</span></span>` : `<span class="fw">${cell(p[0], struckTop[i])}</span>`}${live && flip && flippable(chain)[i] ? `<button class="uc-flip" data-act="flip" data-i="${i}" title="Flip this factor">Flip</button>` : ''}</span>`).join('<span class="op">×</span>');
    return `<div class="uc">${html}</div><p class="uc-left">Units left: <b>${left.join(' · ') || 'none'}</b>${leftBot.length ? ` per <b>${leftBot.join(' · ')}</b>` : ''}</p>`;
  }
  function stepsHTML() {
    const q = sess.q; const want = unitOf(q.num.unit || '');
    const label = { setup: 'Set it up', calc: 'Calculate', final: q.num.noRound ? 'Answer' : 'Round' };
    return `<ol class="steps">${sess.steps.map((st, i) => {
      const cur = i === sess.stepIdx && !sess.answered; const done = i < sess.stepIdx || sess.answered;
      let body = '';
      if (st.kind === 'setup') body = done ? setupHTML(st.chain, null, false) : cur ? `<p class="muted small">Flip the conversion factors until every unit cancels except ${want ? `<b>${esc(want)}</b>` : 'the one asked for'}.</p>${setupHTML(st.chain, sess.flip, true)}<button class="btn btn-primary btn-sm" data-act="stepcheck">Check setup</button>` : '';
      if (st.kind === 'calc') body = done ? `<p>Unrounded: <b>${MM.fmt(q.num.raw, 4)}</b></p>` : cur ? `${typedBox('stepIn', 'Work it out on the calculator. Type the answer before rounding.', q.num.unit)}${q.calc ? `<details class="hint"><summary>Show calculator keys</summary>${calcKeys(q.calc)}</details>` : ''}` : '';
      if (st.kind === 'final') body = cur ? typedBox('typedIn', q.num.noRound ? 'Type your answer.' : MM.roundText(q.num.places, q.num.mode), q.num.unit) + (sess.steps.length === 1 && q.calc ? `<details class="hint"><summary>Show calculator keys</summary>${calcKeys(q.calc)}</details>` : '') : '';
      return `<li class="step ${done ? 'done' : cur ? 'cur' : ''}"><div class="step-h"><span class="step-n">${i + 1}</span>${label[st.kind]}</div>${body}${cur && sess.stepNote ? `<p class="step-note">${sess.stepNote}</p>` : ''}</li>`;
    }).join('')}</ol>`;
  }
  function stepCheck(val) {
    const st = sess.steps[sess.stepIdx]; const q = sess.q;
    if (st.kind === 'setup') {
      const can = flippable(st.chain);
      if (sess.flip.some((f, i) => can[i] && f)) { sess.stepNote = 'Not yet. A unit you need to get rid of has to be on the bottom of the next factor so it cancels.'; return renderStepsOnly(); }
    } else if (st.kind === 'calc') {
      const v = parseNum(val); if (v === null) { sess.stepNote = 'Type a number.'; return renderStepsOnly(); }
      const raw = q.num.raw; const tol = Math.max(1e-6, Math.abs(raw) * 0.005);
      if (Math.abs(v - raw) > tol && Math.abs(v - MM.roundTo(raw, q.num.places)) > 1e-9) {
        sess.stepNote = Math.abs(v * 10 - raw) <= tol * 10 || Math.abs(v / 10 - raw) <= tol / 10 ? 'Off by a factor of 10. Check the decimal point.' : `Not quite. ${q.calc ? 'Open the calculator keys below if you are stuck.' : 'Check the setup from step 1.'}`;
        return renderStepsOnly();
      }
    }
    sess.stepNote = ''; sess.stepIdx++; renderStepsOnly();
  }
  function renderStepsOnly() { const box = $('#stepsBox'); if (box) { box.innerHTML = stepsHTML(); const inp = box.querySelector('input'); if (inp) inp.focus(); } }

  /* ---------- typed answers ---------- */
  function parseNum(s) {
    const m = String(s).replace(/,/g, '').replace(/−/g, '-').trim().match(/^-?(\d+\.?\d*|\.\d+)/);
    return m ? parseFloat(m[0]) : null;
  }
  function gradeTyped(q, input) {
    const n = q.num; const v = parseNum(input); const raw = String(input).trim();
    if (v === null) return { ok: false, empty: true };
    const notes = [];
    if (/^-?\.\d/.test(raw)) notes.push('Write a leading zero: 0.5, never .5.');
    if (/\.\d*0(\s|$)/.test(raw.replace(/,/g, '')) ) notes.push('Leave off trailing zeros: 5, never 5.0.');
    const ok = Math.abs(v - n.value) < 1e-9 || (n.noRound && Math.abs(v - n.raw) < 1e-6);
    let k = -1, cat = null, why = null;
    if (!ok) {
      k = q.choices.findIndex((c, i) => i !== q.answer && parseNum(c) !== null && Math.abs(parseNum(c) - v) < 1e-9);
      if (k >= 0) { why = q.whys && q.whys[k]; cat = q.cats && q.cats[k]; }
      if (!why) {
        if (Math.abs(v - n.raw) <= Math.pow(10, -n.places) * 1.01 || Math.abs(v - MM.roundTo(n.raw, n.places + 1)) < 1e-9 || Math.abs(v - MM.roundTo(n.raw, n.places + 2)) < 1e-9) { why = n.mode === 'down' ? 'Your math is right, but pediatric doses round DOWN.' : `Your math is right. ${MM.roundText(n.places, n.mode)}`; cat = 'rounding'; }
        else if (Math.abs(v * 10 - n.value) < 1e-6 || Math.abs(v / 10 - n.value) < 1e-6 || Math.abs(v * 100 - n.value) < 1e-6 || Math.abs(v / 100 - n.value) < 1e-6) { why = 'Off by a power of 10. Check the decimal point and the metric conversion.'; cat = 'calc'; }
      }
    }
    return { ok, v, raw, k, why, cat, notes };
  }
  function submitTyped(id) {
    const inp = document.getElementById(id); if (!inp) return;
    if (id === 'stepIn') return stepCheck(inp.value);
    const g = gradeTyped(sess.q, inp.value);
    if (g.empty) { inp.focus(); toast('Type a number first.'); return; }
    finishAnswer(g.ok, g.k, g);
  }

  function renderPracticeQ() {
    setMode('play'); setNav(sess.mode === 'review' ? 'review' : 'practice');
    const q = sess.q; const t = MM.TOPIC[q.topic];
    const total = sess.count;
    const back = sess.mode === 'review' ? ['#/review', '← Review list'] : ['#/practice', '← Practice'];
    let body = '';
    if (sess.phase === 'worked') body = `<div class="worked"><p class="muted small">Worked example. Read each step, then try the next one yourself.</p><p>Answer: <b>${esc(q.choices[q.answer])}</b></p>${explainHTML(q)}<div class="fb-actions"><button class="btn btn-primary" data-act="wdone">Got it, next</button></div></div>`;
    else if (sess.phase === 'estimate') { const b = estimateBuckets(q); body = `<div class="estimate"><p><b>Before you calculate:</b> about how big is the answer?</p><div class="est-row">${b.labels.map((l, i) => `<button class="chip" data-act="est" data-i="${i}">${esc(l)}</button>`).join('')}</div></div>`; }
    else if (sess.phase === 'steps') body = `<div id="stepsBox">${stepsHTML()}</div>`;
    else if (sess.answer === 'typed' && typedOK(q)) body = `${sess.est || ''}${typedBox('typedIn', 'Type your answer.', q.num.unit)}<details class="hint"><summary>Show the choices instead</summary><div class="choices">${choiceButtons(q, sess.struck)}</div></details>`;
    else body = `${sess.est || ''}${sess.shown ? `<div class="choices">${choiceButtons(q, sess.struck)}</div>` : `<div class="choices-covered"><p>Work it out first, then show the choices.</p><button class="btn btn-ghost" data-act="show">Show choices <kbd>Space</kbd></button></div>`}`;
    $app.innerHTML = `
      <section class="session">
        <div class="sess-top">
          <a class="link-back" href="${back[0]}">${back[1]}</a>
          <div class="sess-title">${esc(sess.label)}</div>
          ${sess.endsAt ? `<div class="sess-clock" title="Time left"><span id="sessClock">${mmss(Math.max(0, Math.round((sess.endsAt - Date.now()) / 1000)))}</span></div>` : ''}
          <div class="sess-count">${sess.right} right of ${sess.log.length}</div>
        </div>
        <div class="progress-dots">${Array.from({ length: total }, (_, k) => `<span class="${sess.marks[k] || (k === sess.i ? 'cur' : '')}"></span>`).join('')}</div>
        ${sess.caseObj ? `<div class="case-box"><div class="case-title">Case study: ${esc(sess.caseObj.title)} <small>part ${sess.casePart + 1} of ${sess.caseObj.parts.length}</small></div><div class="case-body">${sess.caseObj.scenario}</div></div>` : ''}
        <div class="q-card">
          <div class="q-num">Question ${sess.i + 1} of ${total}${t.id !== 'cases' ? ` · <span class="q-topic">${esc(t.name)}</span>` : ''}${q.level && MM.TOPIC[q.topic] && MM.TOPIC[q.topic].gens.length > 2 ? ` · ${MM.LEVELS[q.level]}` : ''}${MM.LESSONS && MM.LESSONS[q.topic] ? ` · <a href="#/learn/${q.topic}">Lesson</a>` : ''}</div>
          ${q.why ? `<div class="q-why">${esc(q.why)}</div>` : ''}
          <div class="q-stem">${q.stem}</div>
          ${body}
          <div id="feedback"></div>
        </div>
        <div class="sess-tools"><button class="btn btn-ghost btn-sm" data-act="calc">Calculator</button><button class="btn btn-ghost btn-sm" data-act="ref">Reference sheet <kbd>R</kbd></button>${typedOK(q) && sess.phase === 'answer' && !sess.answered ? `<button class="btn btn-ghost btn-sm" data-act="tosteps">Step by step</button>` : ''}<span class="muted small">Keys: ${sess.answer === 'typed' && typedOK(q) ? 'type, then Enter' : '1–4 to answer'}, Enter for next${S.get().settings.askConf ? ', S/U/G for how sure' : ''}</span></div>
      </section>`;
    const inp = $app.querySelector('.q-card input[data-enter]'); if (inp) inp.focus({ preventScroll: true });
  }
  function pickPractice(k) {
    if (sess.answered || sess.phase !== 'answer' || (!sess.shown && sess.answer !== 'typed')) return;
    finishAnswer(k === sess.q.answer, k, null);
  }
  // explain it back: after a right answer, name the mistake behind one of the wrong choices
  function explainBackHTML(q) {
    const tagged = q.whys ? q.whys.map((w, i) => (w ? i : -1)).filter((i) => i >= 0) : [];
    if (tagged.length < 2 || MM.rand() > 0.3) return '';
    const target = MM.pick(tagged); const opts = MM.shuffle(tagged);
    sess.xb = { target, done: false };
    return `<div class="xb" id="xb"><p><b>Explain it back:</b> a classmate answered <b>${esc(q.choices[target])}</b>. What did they do?</p>${opts.map((i) => `<button class="xb-opt" data-act="xb" data-i="${i}">${esc(q.whys[i])}</button>`).join('')}</div>`;
  }
  function finishAnswer(ok, k, typed) {
    sess.answered = true;
    const q = sess.q;
    const secs = (Date.now() - sess.startedQ) / 1000;
    if (ok) sess.right++;
    sess.log.push(ok); sess.marks[sess.i] = ok ? 'ok' : 'no';
    sess.logIdx = S.record(q.topic, ok, { secs, mode: sess.mode, gen: q.gen, assisted: sess.assisted });
    let reviewNote = '';
    if (q.missId) {
      const res = S.missResult(q.missId, ok, q);
      reviewNote = { cleared: 'Cleared from your Review list: right on two different days.', once: 'Right once. Get this type right again on another day to clear it.', reset: 'Still on your Review list. The two-day count starts over.' }[res] || '';
      if (!ok) sess.missId = q.missId;
    } else if (!ok) sess.missId = S.addMiss(q, sess.mode);
    if (!ok) sess.missed.push(q);
    const why = typed ? typed.why : k >= 0 && q.whys ? q.whys[k] : null;
    const cat = typed ? typed.cat : k >= 0 && q.cats ? q.cats[k] : null;
    if (!ok && cat && sess.missId && S.miss(sess.missId) && !S.miss(sess.missId).reason) S.tagReason(sess.missId, cat);
    document.querySelectorAll('.choice').forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (i === k && !typed) b.classList.add('wrong'); });
    document.querySelectorAll('.strike').forEach((b) => { b.disabled = true; });
    document.querySelectorAll('.q-card input[data-enter]').forEach((b) => { b.disabled = true; });
    document.querySelectorAll('.q-card [data-act=check], [data-act=tosteps]').forEach((b) => { b.disabled = true; });
    if (sess.phase === 'steps') renderStepsOnly();
    const isLast = sess.i + 1 >= sess.count && !(sess.caseObj && sess.casePart + 1 < sess.caseObj.parts.length);
    const askConf = S.get().settings.askConf;
    const answerText = esc(q.choices[q.answer]);
    const head = typed
      ? (ok ? `Correct: ${answerText}.` : `You typed ${esc(typed.raw)}. The answer is <b>${answerText}</b>.`)
      : (ok ? 'Correct.' : `Not this one. The answer is <b>${LETTERS[q.answer]}: ${answerText}</b>`);
    $('#feedback').innerHTML = `
      <div class="fb ${ok ? 'fb-ok' : 'fb-no'}">
        <div class="fb-head">${head}</div>
        ${!ok && why ? `<p class="fb-why"><b>${typed ? 'What went wrong' : `Why ${esc(q.choices[k])} is wrong`}:</b> ${esc(why)}</p>` : ''}
        ${typed && typed.notes.length ? `<p class="fb-why">${typed.notes.map(esc).join(' ')}</p>` : ''}
        ${reviewNote ? `<p class="fb-review">${reviewNote}</p>` : !ok ? '<p class="fb-review">Added to your Review list. It clears after you get this type right on two different days.</p>' : ''}
        ${askConf ? `<div class="chip-row" id="confRow"><span class="chip-label">How sure were you?</span>${CONF.map(([c, l]) => `<button class="chip" data-act="conf" data-c="${c}" aria-pressed="false">${l}</button>`).join('')}</div>` : ''}
        ${!ok ? reasonChips(sess.missId, (S.miss(sess.missId) || {}).reason) : ''}
        ${ok && sess.phase !== 'steps' ? explainBackHTML(q) : ''}
        ${sess.assisted && !sess.fade ? '<p class="muted small">You had help on this one (reference sheet or steps), so it is left out of your readiness score.</p>' : ''}
        ${explainHTML(q)}
        <div class="fb-actions"><button class="btn btn-ghost btn-sm" data-act="mkcard">Make a flashcard</button><button class="btn btn-primary" data-act="next">${isLast ? 'See how the set went' : 'Next question'}</button></div>
      </div>`;
    const cnt = $('.sess-count'); if (cnt) cnt.innerHTML = `${sess.right} right of ${sess.log.length}`;
    const dot = document.querySelectorAll('.progress-dots span')[sess.i]; if (dot) dot.className = ok ? 'ok' : 'no';
    $('#feedback [data-act=next]').focus({ preventScroll: true });
    updateCounts();
  }
  function answerExplainBack(i) {
    if (!sess.xb || sess.xb.done) return;
    sess.xb.done = true; const ok = i === sess.xb.target; S.recordExplain(ok);
    document.querySelectorAll('.xb-opt').forEach((b) => { const j = Number(b.dataset.i); b.disabled = true; if (j === sess.xb.target) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    $('#xb').insertAdjacentHTML('beforeend', `<p class="xb-res">${ok ? 'Right. Knowing the trap is half of avoiding it.' : 'Not that one. The highlighted mistake is what gives that answer.'}</p>`);
  }
  function setConf(c) {
    if (!sess || !sess.answered || sess.logIdx === null) return;
    sess.conf = sess.conf === c ? null : c;
    S.setConf(sess.logIdx, sess.conf);
    document.querySelectorAll('#confRow .chip').forEach((b) => { const on = b.dataset.c === sess.conf; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function makeCardFrom(q) {
    const id = S.addCard(plain(q.stem), q.choices[q.answer], (q.explain && q.explain.steps ? q.explain.steps.map(plain).join(' ') : ''), q.topic);
    toast(id ? 'Added to your flashcards under "My missed questions".' : 'That question is already a flashcard.');
    updateCounts();
  }
  function nextPractice() {
    if (sess.phase === 'worked') sess.marks[sess.i] = 'seen';
    sess.i++;
    if (sess.caseObj) sess.casePart++;
    nextQuestion();
  }
  // a weaker topic that this one builds on, if there is one
  function prereqTip(topicId) {
    const L = MM.LESSONS && MM.LESSONS[topicId]; if (!L || !L.pre) return null;
    for (const p of L.pre) { const a = S.accuracy(p); if (MM.TOPIC[p] && (a === null || a < 0.75)) return { id: p, acc: a }; }
    return null;
  }
  function renderSessionEnd() {
    stopSessTimer(); closeRef();
    setMode('play');
    const n = sess.log.length; const missed = n - sess.right;
    const pct = n ? Math.round((sess.right / n) * 100) : 0;
    const due = S.dueMisses().length;
    const one = sess.topicIds.length === 1 ? sess.topicIds[0] : null;
    const tip = one && n >= 4 && pct < 60 ? prereqTip(one) : null;
    $app.innerHTML = `
      <section class="end">
        <h1 class="end-score">${sess.right}<span> of ${n} right${n ? ` (${pct}%)` : ''}</span></h1>
        <p>${esc(sess.label)}.${sess.timeUp ? ` Time ran out after ${plural(n, 'question')}.` : ''} ${missed === 0 ? (n ? 'You got every question in this set.' : '') : `You missed ${missed}. ${missed === 1 ? 'It is' : 'They are'} on your Review list and will come back with new numbers until you get ${missed === 1 ? 'it' : 'them'} right on two different days.`}</p>
        ${tip ? `<div class="tip"><b>Try ${esc(MM.TOPIC[tip.id].name)} first.</b> This topic builds on it, and ${tip.acc === null ? "you haven't practiced it yet" : `you're at ${Math.round(tip.acc * 100)}% there`}. <a href="#/learn/${tip.id}">Open the lesson</a></div>` : ''}
        <div class="end-actions">
          <button class="btn btn-primary btn-lg" data-act="again">Another set like this</button>
          ${one && MM.LESSONS && MM.LESSONS[one] ? `<a class="btn btn-ghost btn-lg" href="#/learn/${one}">Lesson</a>` : ''}
          ${due ? `<a class="btn btn-ghost btn-lg" href="#/review">Review list (${due})</a>` : ''}
          <a class="btn btn-ghost btn-lg" href="#/build">Build a set</a>
          <a class="btn btn-ghost btn-lg" href="#/progress">Progress</a>
        </div>
        ${sess.missed.length ? `<h2 class="end-h">Missed in this set</h2>${sess.missed.map((q) => `<details class="rev rev-no"><summary>${esc(MM.TOPIC[q.topic].name)}: ${esc(plain(q.stem).slice(0, 110))}${plain(q.stem).length > 110 ? '…' : ''}</summary><div class="exam-stem">${q.stem}</div><p>Answer: <b>${esc(q.choices[q.answer])}</b></p>${explainHTML(q)}</details>`).join('')}` : ''}
      </section>`;
    updateCounts();
  }

  /* ================================================================ LESSONS (#/learn/topic) */
  const stepTopicCache = {};
  function hasSteps(id) {
    if (id in stepTopicCache) return stepTopicCache[id];
    let n = 0; for (let i = 0; i < 20; i++) { try { const q = MM.generate(id); if (!q.isCase && buildSteps(q).length >= 2) n++; } catch (e) { /* skip */ } }
    return (stepTopicCache[id] = n >= 3);
  }
  function renderLesson(id) {
    setMode('play'); setNav('practice');
    const t = MM.TOPIC[id]; const L = (MM.LESSONS && MM.LESSONS[id]) || { rule: [], traps: [], pre: [] };
    let ex = null; for (let i = 0; i < 12; i++) { const q = MM.generate(id, null, 1); if (!q.isCase) { ex = q; if (typedOK(q)) break; } }
    const acc = S.accuracy(id); const steps = hasSteps(id);
    $app.innerHTML = `
      <section class="page-head"><a class="link-back" href="#/practice">← Practice</a><h1>${esc(t.name)}</h1>
        <p class="muted">${esc(L.books || t.sources)}${acc === null ? '' : ` · you're at ${Math.round(acc * 100)}% over your last ${S.get().topics[id].recent.length}`} · level now: ${MM.LEVELS[S.level(id)]}</p>
        <div class="head-actions">${steps ? `<button class="btn btn-primary" data-act="learn" data-id="${id}">Learn it step by step</button>` : ''}<button class="btn ${steps ? 'btn-ghost' : 'btn-primary'}" data-act="topic" data-id="${id}">Practice 10 questions</button></div></section>
      ${L.pre && L.pre.length ? `<section class="panel lesson-pre"><h2>Know these first</h2><ul class="row-list">${L.pre.filter((p) => MM.TOPIC[p]).map((p) => { const a = S.accuracy(p); return `<li><a class="row-btn" href="#/learn/${p}"><span>${esc(MM.TOPIC[p].name)}</span><small>${a === null ? 'not started' : Math.round(a * 100) + '% recently'}</small></a></li>`; }).join('')}</ul></section>` : ''}
      <div class="lesson-cols">
        <section class="panel"><h2>How it works</h2><ul class="lesson-list">${L.rule.map((r) => `<li>${r}</li>`).join('')}</ul></section>
        <section class="panel"><h2>Common mistakes</h2><ul class="lesson-list traps">${L.traps.map((r) => `<li>${r}</li>`).join('')}</ul></section>
      </div>
      ${ex ? `<section class="panel"><h2>Worked example</h2><p class="section-note">A new one each time you open this page.</p><div class="q-card"><div class="q-stem">${ex.stem}</div><p>Answer: <b>${esc(ex.choices[ex.answer])}</b></p>${explainHTML(ex)}</div></section>` : ''}
      ${steps ? `<p class="section-note">"Learn it step by step" goes from a worked example, to doing only the last step, to doing every step, then two questions on your own.</p>` : ''}`;
  }
  function startLearn(id) {
    const s = (fade) => ({ topic: id, fade });
    startSession({ label: `Learn: ${MM.TOPIC[id].name}`, topicIds: [id], level: 1, slots: [s('worked'), s('last'), s('last2'), s('all'), { topic: id }, { topic: id }] });
  }

  /* ---------------- Today's set and other quick sets ---------------- */
  function todaySlots(total = 15, focus) {
    const misses = MM.shuffle(S.dueMisses()).slice(0, 5).map((m) => ({ missId: m.id, why: 'From your Review list. Same type of question, new numbers.' }));
    const weak = focus ? focus.map((id) => ({ t: MM.TOPIC[id], acc: S.accuracy(id) })) : weakestTopics(3);
    const slots = misses.slice();
    let k = 0;
    while (slots.length < total) { const w = weak[k % weak.length]; slots.push({ topic: w.t.id, why: focus ? `Plan focus: ${whyWeak(w)}` : `Weak spot: ${whyWeak(w)}` }); k++; }
    return MM.shuffle(slots);
  }
  function startToday() { startSession({ label: "Today's set", slots: todaySlots(15) }); }

  /* ================================================================ REVIEW LIST */
  function renderReview() {
    setMode('play'); setNav('review'); stopSessTimer();
    const P = S.get(); const d = S.today();
    const all = P.misses.slice().reverse(); const due = S.dueMisses();
    $app.innerHTML = `
      <section class="page-head"><h1>Review list</h1>
        <p>Every question you miss lands here. Retrying gives you the same type of question with new numbers. It leaves the list once you get it right on two different days, and a new miss starts the count over.</p>
        <div class="head-actions">${due.length ? `<button class="btn btn-primary" data-act="retryall">Retry ${due.length > 20 ? '20 of ' : ''}${plural(due.length, 'question')} due today</button>` : ''}</div></section>
      ${all.length ? `<ul class="miss-list">${all.map((m) => {
        const t = MM.TOPIC[m.topic]; const doneToday = m.wins.includes(d);
        return `<li class="miss">
          <div class="miss-main">
            <div class="miss-h"><b>${esc(t ? t.name : m.topic)}</b>${m.reason ? ` <span class="tag">${esc(REASON[m.reason][1])}</span>` : ''} <span class="muted small">${m.from === 'exam' ? 'missed on a mock exam' : 'missed in practice'}, ${new Date(m.added).toLocaleDateString()}</span></div>
            <div class="miss-stem">${esc(plain(m.q.stem).slice(0, 160))}${plain(m.q.stem).length > 160 ? '…' : ''}</div>
            <div class="miss-prog">${m.wins.length ? `Right on ${m.wins.length} of 2 days${doneToday ? '. Come back tomorrow for the second.' : '.'}` : 'Not yet answered right.'}</div>
            <details><summary>Original question and solution</summary><div class="exam-stem">${m.q.stem}</div><p>Answer: <b>${esc(m.q.choices[m.q.answer])}</b></p>${explainHTML(m.q)}${reasonChips(m.id, m.reason)}</details>
          </div>
          <div class="miss-act">${doneToday ? '<span class="muted small">Done for today</span>' : `<button class="btn btn-ghost btn-sm" data-act="retry1" data-id="${m.id}">Retry</button>`}<button class="link-btn" data-act="rmmiss" data-id="${m.id}">Remove</button></div>
        </li>`;
      }).join('')}</ul>` : `<p class="muted">Your Review list is empty. Missed questions from practice and mock exams show up here.</p>`}`;
  }

  /* ================================================================ FLASHCARDS */
  let cardSess = null; let cardFilter = { group: '', status: 'all' };
  function renderCards() {
    setMode('play'); setNav('cards'); cardSess = null;
    const c = S.cardCounts(); const deck = S.deck();
    const groups = [...new Set(deck.map((x) => x.group))];
    const st = (x) => S.cardState(x.id);
    const now = Date.now();
    const shown = deck.filter((x) => (!cardFilter.group || x.group === cardFilter.group) && (cardFilter.status === 'all' || (cardFilter.status === 'due' && st(x) && st(x).s && !st(x).susp && st(x).due <= now) || (cardFilter.status === 'new' && (!st(x) || !st(x).s) && !(st(x) && st(x).susp)) || (cardFilter.status === 'susp' && st(x) && st(x).susp)));
    const qLen = S.cardQueue(cardFilter.group || null).length;
    $app.innerHTML = `
      <section class="page-head"><h1>Flashcards</h1>
        <p>The reference-sheet values, formulas, abbreviations and terms you have to know by heart, plus any question you turn into a card. Cards you know come back less often; cards you miss come back sooner. Up to 15 new cards a day.</p>
        <div class="summary card-sum"><div><b>${c.due}</b><small>due now</small></div><div><b>${c.newToday}</b><small>new today</small></div><div><b>${c.learned}</b><small>learned of ${c.total}</small></div><div><b>${c.mature}</b><small>known well (3+ weeks)</small></div></div>
        <div class="head-actions"><button class="btn btn-primary" data-act="cardgo" ${qLen ? '' : 'disabled'}>${qLen ? `Study ${plural(qLen, 'card')}${cardFilter.group ? ` from ${esc(cardFilter.group)}` : ''}` : 'Nothing due right now'}</button></div>
      </section>
      <section class="panel">
        <div class="filter-row">
          <label>Group <select id="cardGroup"><option value="">All groups</option>${groups.map((g) => `<option ${cardFilter.group === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
          <div class="seg">${[['all', 'All'], ['due', 'Due'], ['new', 'New'], ['susp', 'Paused']].map(([k, l]) => `<button class="${cardFilter.status === k ? 'on' : ''}" data-act="cardstatus" data-s="${k}">${l}</button>`).join('')}</div>
          <span class="muted small">${plural(shown.length, 'card')}</span>
        </div>
        <ul class="card-list">${shown.slice(0, 300).map((x) => { const s = st(x); const label = s && s.susp ? 'Paused' : !s || !s.s ? 'New' : s.due <= now ? 'Due' : `Next ${new Date(s.due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`; return `<li><div><b>${esc(x.front)}</b><span>${esc(x.back)}</span></div><div class="card-act"><small class="muted">${label}</small><button class="link-btn" data-act="cardsusp" data-id="${x.id}">${s && s.susp ? 'Resume' : 'Pause'}</button>${x.id[0] === 'c' ? `<button class="link-btn" data-act="carddel" data-id="${x.id}">Delete</button>` : ''}</div></li>`; }).join('')}</ul>
      </section>`;
  }
  function startCards() {
    const queue = S.cardQueue(cardFilter.group || null);
    if (!queue.length) return renderCards();
    cardSess = { queue, i: 0, flipped: false, done: 0, again: 0 };
    renderCard();
  }
  function renderCard() {
    setMode('play'); setNav('cards');
    const cs = cardSess;
    if (cs.i >= cs.queue.length) {
      $app.innerHTML = `<section class="end"><h1 class="end-score">${cs.done}<span> ${cs.done === 1 ? 'card' : 'cards'} reviewed</span></h1><p>${cs.again ? `You marked ${plural(cs.again, 'card')} Again. Those come back in 10 minutes.` : 'Nothing left due right now.'}</p><div class="end-actions"><a class="btn btn-primary btn-lg" href="#/cards">Back to flashcards</a><button class="btn btn-ghost btn-lg" data-act="today">Today's set</button></div></section>`;
      updateCounts(); return;
    }
    const c = cs.queue[cs.i]; const isNew = !S.cardState(c.id) || !S.cardState(c.id).s;
    $app.innerHTML = `
      <section class="session">
        <div class="sess-top"><a class="link-back" href="#/cards">← Flashcards</a><div class="sess-title">${esc(c.group)}</div><div class="sess-count">${cs.i + 1} of ${cs.queue.length}${isNew ? ' · new' : ''}</div></div>
        <div class="q-card flash">
          <div class="flash-front">${esc(c.front)}</div>
          ${cs.flipped ? `<div class="flash-back"><b>${esc(c.back)}</b>${c.note ? `<p>${esc(c.note)}</p>` : ''}</div>
            <div class="grades">${[[1, 'Again'], [2, 'Hard'], [3, 'Good'], [4, 'Easy']].map(([g, l]) => `<button class="grade g${g}" data-act="grade" data-g="${g}">${l}<small>${S.nextIntervalLabel(c.id, g)}</small><kbd>${g}</kbd></button>`).join('')}</div>`
          : `<div class="flash-actions"><button class="btn btn-primary" data-act="flip">Show answer <kbd>Space</kbd></button></div>`}
        </div>
      </section>`;
  }
  function gradeCard(g) {
    const cs = cardSess; if (!cs || !cs.flipped) return;
    const c = cs.queue[cs.i];
    S.gradeCard(c.id, g); cs.done++; if (g === 1) { cs.again++; cs.queue.push(c); }
    cs.i++; cs.flipped = false; renderCard(); updateCounts();
  }

  /* ================================================================ MOCK EXAM */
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
    const n = qs.length;
    return { questions: MM.shuffle(qs), answers: Array(n).fill(null), flags: Array(n).fill(false), times: Array(n).fill(0), first: Array(n).fill(null), changes: Array(n).fill(0), struck: Array.from({ length: n }, () => []), current: 0, startedAt: Date.now(), seconds: EXAM_SECONDS, done: false };
  }
  // older saved exams don't have the newer fields
  function fixExam(e) { const n = e.questions.length; ['times', 'first', 'changes'].forEach((k, j) => { if (!Array.isArray(e[k])) e[k] = Array(n).fill(j === 1 ? null : 0); }); if (!Array.isArray(e.struck)) e.struck = Array.from({ length: n }, () => []); return e; }
  function renderExamIntro() {
    setMode('exam'); setNav('exam'); stopTimer();
    const active = S.loadExam();
    const cats = Object.values(MM.CATEGORIES);
    $app.innerHTML = `
      <section class="exam-intro">
        <h1>Mock exam</h1>
        <p class="muted">Set up like Round One at ILC: 50 multiple-choice questions in 90 minutes, with a basic calculator. No reference sheet, just like the real test.</p>
        <table class="plan"><thead><tr><th>Test plan area</th><th>Weight</th><th>Questions</th></tr></thead>
          <tbody>${cats.map((c) => `<tr><td>${c.name}</td><td>${c.weight}%</td><td>${c.examCount}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>100%</td><td>50</td></tr></tbody></table>
        <ul class="exam-rules">
          <li>The timer runs on its own. There are no time warnings, just like the Testing Center. The exam submits itself at 0:00.</li>
          <li>Round only the final answer. Round to a whole number unless the question says otherwise, and always round pediatric doses down.</li>
          <li>You can flag questions, cross out choices you've ruled out (right-click or ✕), and move freely between questions. Answers are checked only after you submit.</li>
          <li>Your progress is saved in this browser, so refreshing the page will not lose the exam.</li>
        </ul>
        <label class="check pace-opt"><input type="checkbox" id="exPace" ${S.get().settings.pacing ? 'checked' : ''}><span>Pacing practice <small class="muted">Tells you if you're ahead of or behind HOSA pace (1:48 per question) when you've answered 17 and 34 questions. The real test has no warnings, so leave this off for a true run.</small></span></label>
        <div class="exam-start">
          ${active && !active.done ? `<button class="btn-exam primary" data-act="resume">Resume exam in progress</button><button class="btn-exam" data-act="newexam">Discard &amp; start new</button>` : `<button class="btn-exam primary" data-act="newexam">Begin exam</button>`}
        </div>
      </section>`;
  }
  function beginExam(fresh) {
    native({ fullscreen: true }); closeRef();
    const paceBox = document.getElementById('exPace'); const pacing = paceBox ? paceBox.checked : false;
    if (paceBox) S.saveSettings({ pacing });
    if (fresh) { exam = buildExam(); exam.pacing = pacing; exam.pace = {}; S.saveExam(exam); } else exam = S.loadExam();
    if (!exam) { exam = buildExam(); S.saveExam(exam); }
    fixExam(exam);
    startTimer(); renderExamQ();
  }
  const remaining = () => Math.max(0, exam.seconds - Math.floor((Date.now() - exam.startedAt) / 1000));
  const clock = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  function startTimer() { stopTimer(); timerId = setInterval(() => { const r = remaining(); const el = $('#examClock'); if (el) el.textContent = clock(r); if (r <= 0) submitExam(true); }, 1000); }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
  // time on each question is added up while it is on screen
  let qShownAt = null;
  function leaveExamQ() { if (exam && qShownAt !== null) { exam.times[exam.current] += (Date.now() - qShownAt) / 1000; qShownAt = null; } }
  function goExamQ(k) { leaveExamQ(); exam.current = k; S.saveExam(exam); renderExamQ(); }
  function renderExamQ() {
    setMode('exam'); setNav('exam');
    const i = exam.current; const q = exam.questions[i]; const struck = exam.struck[i] || [];
    const answered = exam.answers.filter((a) => a !== null).length;
    qShownAt = Date.now();
    $app.innerHTML = `
      <section class="exam">
        <div class="exam-bar">
          <div class="exam-title">Medical Math · Round One</div>
          <div class="exam-clock" title="Time remaining"><small>Time left</small><span id="examClock">${clock(remaining())}</span></div>
          <div class="exam-bar-r"><button class="btn-exam sm" data-act="calc">Calculator</button><button class="btn-exam sm primary" data-act="submit">Submit</button></div>
        </div>
        <div class="exam-body">
          <div class="exam-main">
            <div class="exam-qhead"><span>Question ${i + 1} of ${exam.questions.length}</span><button class="flag ${exam.flags[i] ? 'on' : ''}" data-act="flag">${exam.flags[i] ? 'Flagged' : 'Flag for review'}</button></div>
            <div class="exam-stem">${q.stem}</div>
            <div class="exam-choices">${q.choices.map((c, k) => `<div class="echoice-wrap"><label class="echoice ${exam.answers[i] === k ? 'sel' : ''} ${struck.includes(k) ? 'struck' : ''}" data-k="${k}"><input type="radio" name="ans" value="${k}" ${exam.answers[i] === k ? 'checked' : ''} data-act="eanswer" data-k="${k}"><span class="eletter">${LETTERS[k]}</span><span>${esc(c)}</span></label><button class="strike" data-act="estrike" data-k="${k}" title="Cross out ${LETTERS[k]}" aria-label="Cross out choice ${LETTERS[k]}" aria-pressed="${struck.includes(k)}">✕</button></div>`).join('')}</div>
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
    leaveExamQ(); stopTimer();
    exam.done = true;
    const used = Math.min(EXAM_SECONDS, Math.floor((Date.now() - exam.startedAt) / 1000));
    let score = 0; const byCat = {}; const byTopic = {};
    exam.missIds = [];
    exam.questions.forEach((q, k) => {
      const ok = exam.answers[k] === q.answer; if (ok) score++;
      byCat[q.category] = byCat[q.category] || { right: 0, total: 0 }; byCat[q.category].total++; if (ok) byCat[q.category].right++;
      byTopic[q.topic] = byTopic[q.topic] || { right: 0, total: 0 }; byTopic[q.topic].total++; if (ok) byTopic[q.topic].right++;
      S.record(q.topic, ok, { secs: exam.times[k], mode: 'exam', gen: q.gen });
      exam.missIds[k] = ok ? null : S.addMiss(q, 'exam');
      const cat = !ok && exam.answers[k] !== null && q.cats ? q.cats[exam.answers[k]] : null;
      if (cat && exam.missIds[k] && S.miss(exam.missIds[k]) && !S.miss(exam.missIds[k]).reason) S.tagReason(exam.missIds[k], cat);
    });
    const result = { date: Date.now(), score, total: exam.questions.length, seconds: used, byCat, byTopic, auto: !!auto };
    S.recordExam(result);
    exam.result = result;
    S.clearExam();
    reviewFilter = 'wrong';
    renderExamResults();
    if (auto) toast('Time ran out, so your exam was submitted.');
  }
  let reviewFilter = 'wrong';
  function renderExamResults() {
    native({ fullscreen: false });
    setMode('exam'); setNav('exam');
    const r = exam.result; const pct = Math.round((r.score / r.total) * 100);
    const items = exam.questions.map((q, k) => ({ q, k, a: exam.answers[k], ok: exam.answers[k] === q.answer, fl: exam.flags[k], t: exam.times[k] || 0, first: exam.first[k], ch: exam.changes[k] || 0 }));
    const times = items.filter((x) => x.t > 0).map((x) => x.t).sort((a, b) => a - b);
    const med = times.length ? times[times.length >> 1] : 0;
    const slow = items.filter((x) => med && x.t > 2 * med && x.t > 60);
    const changed = items.filter((x) => x.ch > 0 && x.first !== null && x.first !== x.a);
    const rw = changed.filter((x) => x.first === x.q.answer).length, wr = changed.filter((x) => x.ok).length;
    const shown = items.filter((x) => reviewFilter === 'all' || (reviewFilter === 'wrong' && !x.ok) || (reviewFilter === 'flagged' && x.fl) || (reviewFilter === 'slow' && slow.includes(x)) || (reviewFilter === 'changed' && changed.includes(x)));
    const topics = Object.entries(r.byTopic || {}).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total);
    $app.innerHTML = `
      <section class="exam-results">
        <h1>Exam results</h1>
        <div class="res-top">
          <div class="res-score"><b>${r.score}</b><span>/ ${r.total}</span><small>${pct}%</small></div>
          <div class="res-meta"><div>Time used: <b>${clock(r.seconds)}</b> of 1:30:00${med ? `, median ${mmss(med)} per question` : ''}</div><div>${r.auto ? 'Submitted automatically when time ran out.' : 'Submitted by you.'} Missed questions were added to your <a href="#/review">Review list</a>.</div></div>
        </div>
        <div class="res-cols">
          <table class="plan"><thead><tr><th>Test plan area</th><th>Correct</th><th>%</th></tr></thead><tbody>
            ${Object.entries(MM.CATEGORIES).map(([k, c]) => { const b = r.byCat[k] || { right: 0, total: 0 }; return `<tr><td>${c.name}</td><td>${b.right}/${b.total}</td><td>${b.total ? Math.round((b.right / b.total) * 100) : 0}%</td></tr>`; }).join('')}
          </tbody></table>
          <div class="res-notes">
            <p><b>Slow answers:</b> ${slow.length ? `${plural(slow.length, 'question')} took more than twice your median time (${slow.map((x) => `Q${x.k + 1} ${mmss(x.t)}`).join(', ')}).` : 'none took more than twice your median time.'}</p>
            ${exam.pacing && exam.pace ? `<p><b>Pacing:</b> ${[17, 34].map((n) => (exam.pace[n] !== undefined ? `${n} answered at ${mmss(exam.pace[n])} (HOSA pace ${mmss(n * SECONDS_PER_Q)})` : `didn't reach ${n} answered`)).join('; ')}.</p>` : ''}
            <p><b>Changed answers:</b> ${changed.length ? `${plural(changed.length, 'change')}. ${wr} turned wrong into right, ${rw} turned right into wrong${changed.length - wr - rw ? `, ${changed.length - wr - rw} stayed wrong` : ''}.` : 'you kept your first answer every time.'}</p>
          </div>
        </div>
        <h2 class="end-h">By topic</h2>
        <table class="plan topic-table"><thead><tr><th>Topic</th><th>Correct</th><th></th></tr></thead><tbody>
          ${topics.map(([id, b]) => `<tr><td>${esc(MM.TOPIC[id].name)}</td><td>${b.right}/${b.total}</td><td>${b.right < b.total ? `<button class="link-btn" data-act="topic" data-id="${id}">Practice</button>` : ''}</td></tr>`).join('')}
        </tbody></table>
        <div class="review-head"><h2>Review</h2><div class="seg">${[['wrong', 'Missed'], ['flagged', 'Flagged'], ['slow', 'Slow'], ['changed', 'Changed'], ['all', 'All']].map(([f, l]) => `<button class="${reviewFilter === f ? 'on' : ''}" data-act="rfilter" data-f="${f}">${l}</button>`).join('')}</div></div>
        ${shown.length ? shown.map((x) => `
          <article class="rev ${x.ok ? 'rev-ok' : 'rev-no'}">
            <div class="rev-h"><b>Q${x.k + 1}</b> ${x.ok ? 'Correct' : x.a === null ? 'Left blank' : 'Incorrect'} <span class="muted">· ${esc(MM.TOPIC[x.q.topic].name)} · ${mmss(x.t)}</span>${x.fl ? ' <span class="flag on sm">flagged</span>' : ''}${x.ch && x.first !== null && x.first !== x.a ? ` <span class="muted small">changed from ${LETTERS[x.first]}</span>` : ''}</div>
            <div class="exam-stem">${x.q.stem}</div>
            <ul class="rev-choices">${x.q.choices.map((c, k) => `<li class="${k === x.q.answer ? 'right' : ''} ${k === x.a && !x.ok ? 'mine' : ''}"><span class="eletter">${LETTERS[k]}</span>${esc(c)}${k === x.a ? ' <small>(your answer)</small>' : ''}${k === x.a && !x.ok && x.q.whys && x.q.whys[k] ? `<span class="why-line">${esc(x.q.whys[k])}</span>` : ''}</li>`).join('')}</ul>
            ${!x.ok && exam.missIds && exam.missIds[x.k] && S.miss(exam.missIds[x.k]) ? reasonChips(exam.missIds[x.k], S.miss(exam.missIds[x.k]).reason) : ''}
            <details ${x.ok ? '' : 'open'}><summary>Worked solution</summary>${explainHTML(x.q)}</details>
          </article>`).join('') : `<p class="muted">Nothing to show for this filter.</p>`}
        <div class="exam-start"><button class="btn-exam primary" data-act="newexam">Take another mock exam</button><a class="btn-exam" href="#/review">Review list</a><a class="btn-exam" href="#/progress">View progress</a></div>
      </section>`;
  }

  /* ================================================================ PROGRESS */
  function renderProgress() {
    setMode('play'); setNav('progress');
    const P = S.get();
    const cats = Object.entries(MM.CATEGORIES);
    const catAcc = cats.map(([k, c]) => {
      let a = 0, r = 0; MM.TOPICS.filter((t) => t.category === k).forEach((t) => { const x = P.topics[t.id]; if (x) { a += x.attempts; r += x.correct; } });
      return { k, c, acc: a ? r / a : null, a };
    });
    const reasons = REASONS.map(([k, l, fix]) => ({ k, l, fix, n: P.reasons[k] || 0 })).filter((x) => x.n).sort((a, b) => b.n - a.n);
    const rTotal = reasons.reduce((a, x) => a + x.n, 0);
    const cal = S.calibration(); const calN = cal.sure.n + cal.unsure.n + cal.guess.n;
    const cov = EXAM_TOPICS().map((t) => ({ t, c: S.coverage(t.id) }));
    const covSeen = cov.reduce((a, x) => a + x.c.seen.length, 0), covAll = cov.reduce((a, x) => a + x.c.keys.length, 0);
    $app.innerHTML = `
      <section class="page-head"><h1>Progress</h1><p>Saved on this device only. Accuracy uses your last 20 answers in each topic, so old mistakes drop off as you improve. Back up or move your progress in <a href="#/settings">Settings</a>.</p></section>
      <section class="panel ready-panel">${readinessHTML(false)}</section>
      <section class="summary">
        <div><b>${P.answered.toLocaleString()}</b><small>questions answered</small></div>
        <div><b>${P.answered ? Math.round((P.correct / P.answered) * 100) + '%' : 'None'}</b><small>correct overall</small></div>
        <div><b>${P.exams.length ? Math.max(...P.exams.map((e) => e.score)) + '/50' : 'None'}</b><small>best mock exam (${P.exams.length} taken)</small></div>
      </section>
      <section class="panel"><h2>Mock exam scores</h2><p class="section-note">The dashed line is 80%.</p>${examChart(P.exams)}</section>
      <div class="prog-cols">
        <section class="panel"><h2>Why you miss</h2>
          ${reasons.length ? `<p class="section-note">From the reasons you tagged on ${plural(rTotal, 'missed question')}.</p><ul class="why-list">${reasons.map((x) => `<li><div class="why-h"><b>${x.l}</b><span class="num">${x.n} (${Math.round((x.n / rTotal) * 100)}%)</span></div><span class="bar"><span style="width:${Math.round((x.n / rTotal) * 100)}%"></span></span><p>${x.fix}</p></li>`).join('')}</ul>` : '<p class="muted">When you miss a question, tap why (conversion, rounding, setup and so on). The pattern shows up here with a fix for each.</p>'}
        </section>
        <section class="panel"><h2>How sure vs. how right</h2>
          ${P.est.n || P.explain.n ? `<p class="section-note">${P.est.n ? `Estimates right: ${P.est.ok} of ${P.est.n} (${Math.round((P.est.ok / P.est.n) * 100)}%). ` : ''}${P.explain.n ? `Explain-it-back right: ${P.explain.ok} of ${P.explain.n}.` : ''}</p>` : ''}
          ${calN ? `<p class="section-note">If "Guess" answers are often right, your score is partly luck. If "Sure" answers are often wrong, slow down on those.</p><table class="plan"><thead><tr><th>You said</th><th>Answers</th><th>Right</th></tr></thead><tbody>${CONF.map(([k, l]) => `<tr><td>${l}</td><td>${cal[k].n}</td><td>${cal[k].n ? Math.round((cal[k].ok / cal[k].n) * 100) + '%' : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">After answering, tap Sure, Unsure or Guess (or press S, U or G). This table compares how sure you felt with how often you were right.</p>'}
        </section>
      </div>
      <section class="panel"><h2>By test-plan area</h2><div class="cat-bars">${catAcc.map((x) => `<div class="cbar"><div class="cbar-h"><b>${x.c.name}</b><span>${x.acc === null ? 'not started' : Math.round(x.acc * 100) + '% correct'}, ${x.c.weight}% of the test</span></div><span class="bar"><span style="width:${x.acc === null ? 0 : Math.round(x.acc * 100)}%"></span></span></div>`).join('')}</div></section>
      <section class="panel"><h2>Topics</h2><p class="section-note">The small line is your accuracy each week for the last 8 weeks (gaps are weeks you didn't practice that topic). Getting there: 10+ answered at 60% or better. Solid: 20+ at 75%. Mastered: 30+ at 90%.</p>
        <ul class="mastery">${MM.TOPICS.map((t) => { const m = S.mastery(t.id); const acc = S.accuracy(t.id); return `<li><button class="mrow" data-act="topic" data-id="${t.id}"><span class="mn">${esc(t.name)}</span>${spark(S.trend(t.id))}<span class="mp">${acc === null ? '' : Math.round(acc * 100) + '%'}</span><span class="status status-${m.tier}">${m.label}</span></button></li>`; }).join('')}</ul></section>
      <section class="panel"><h2>Question types you haven't seen</h2>
        <p class="section-note">Each topic has several kinds of questions. You've seen ${covSeen} of ${covAll} kinds in the exam topics.</p>
        <ul class="cov-list">${cov.filter((x) => x.c.unseen.length).map((x) => `<li><span>${esc(x.t.name)}</span><span class="muted small num">${x.c.seen.length} of ${x.c.keys.length} seen</span><button class="btn btn-ghost btn-sm" data-act="unseen" data-id="${x.t.id}">Practice the ${x.c.unseen.length} new ${x.c.unseen.length === 1 ? 'kind' : 'kinds'}</button></li>`).join('') || '<li class="muted">You have seen every kind of question in every exam topic.</li>'}</ul>
      </section>`;
  }
  // weekly accuracy line for one topic; null weeks leave gaps
  function spark(weeks) {
    const W = 120, H = 26, n = weeks.length; const x = (i) => 3 + (i * (W - 6)) / (n - 1); const y = (a) => H - 3 - a * (H - 6);
    const segs = []; let cur = [];
    weeks.forEach((w, i) => { if (w) cur.push(`${x(i).toFixed(1)},${y(w.acc).toFixed(1)}`); else if (cur.length) { segs.push(cur); cur = []; } });
    if (cur.length) segs.push(cur);
    const pts = weeks.map((w, i) => (w ? `<circle cx="${x(i).toFixed(1)}" cy="${y(w.acc).toFixed(1)}" r="1.8"><title>Week of ${i === n - 1 ? 'this week' : `${n - 1 - i} week${n - 1 - i === 1 ? '' : 's'} ago`}: ${Math.round(w.acc * 100)}% of ${w.n}</title></circle>` : '')).join('');
    const any = weeks.some(Boolean);
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="${any ? 'Weekly accuracy, last 8 weeks' : 'No answers in the last 8 weeks'}"><line x1="3" x2="${W - 3}" y1="${y(0.8)}" y2="${y(0.8)}" class="spark-goal"/>${segs.map((s2) => (s2.length > 1 ? `<polyline points="${s2.join(' ')}"/>` : '')).join('')}${pts}</svg>`;
  }
  function examChart(exams) {
    if (!exams.length) return `<p class="muted">No mock exams yet. <a href="#/exam">Take one</a> and your scores will be charted here.</p>`;
    const data = exams.slice(-12); const W = 640, H = 200, pad = 32;
    const x = (i) => pad + (data.length === 1 ? (W - 2 * pad) / 2 : (i * (W - 2 * pad)) / (data.length - 1));
    const y = (v) => H - pad - (v / 100) * (H - 2 * pad);
    const pts = data.map((e, i) => [x(i), y((e.score / e.total) * 100), Math.round((e.score / e.total) * 100), e]);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mock exam scores over time">
      ${[0, 50, 80, 100].map((v) => `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}" class="gl ${v === 80 ? 'goal' : ''}"/><text x="4" y="${y(v) + 4}" class="gt">${v}%</text>`).join('')}
      <polyline points="${pts.map((p) => p[0] + ',' + p[1]).join(' ')}" class="line"/>
      ${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" class="dot"><title>${new Date(p[3].date).toLocaleDateString()}: ${p[3].score}/${p[3].total} (${p[2]}%)</title></circle><text x="${p[0]}" y="${p[1] - 10}" class="pt">${p[2]}</text>`).join('')}
    </svg>`;
  }

  /* ================================================================ STUDY PLAN (7 days) */
  function planDays() {
    const set = S.get().settings; const perDay = Math.max(5, Math.min(50, Math.round(set.minutes / 1.8)));
    const order = weakestTopics(EXAM_TOPICS().length).map((x) => x.t.id);
    const daysLeft = S.daysToExam();
    const out = []; const cc = S.cardCounts(); const due = S.dueMisses().length;
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
      if (daysLeft !== null && i === daysLeft) { out.push({ i, label, test: true }); break; }
      if (daysLeft !== null && i > daysLeft) break;
      const mock = i === 6 || (daysLeft !== null && i === daysLeft - 1 && daysLeft <= 6);
      const focus = [order[(2 * i) % order.length], order[(2 * i + 1) % order.length]];
      out.push({ i, label, mock, focus, n: perDay, cards: i === 0 ? cc.due + cc.newToday : Math.min(15, cc.unseen), review: i === 0 ? due : null });
    }
    return out;
  }
  function renderPlan() {
    setMode('play'); setNav('plan');
    const set = S.get().settings; const days = planDays();
    $app.innerHTML = `
      <section class="page-head"><h1>Study plan</h1><p>Seven days at a time, rebuilt from your weakest topics every time you open it. Each day is a question set on two focus topics (with Review-list questions mixed in), your flashcards, and a full mock exam once a week.</p></section>
      <section class="panel ready-panel">${readinessHTML(true)}</section>
      <form class="plan-set" id="planSet">
        <label>Test date <input type="date" id="pDate" value="${esc(set.examDate || '')}"></label>
        <label>Time per day <select id="pMin">${[15, 20, 30, 45, 60, 90].map((m) => `<option value="${m}" ${set.minutes === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></label>
      </form>
      <ol class="plan-days">${days.map((d) => d.test ? `<li class="pday test"><div class="pday-h"><b>${d.label}</b></div><p>Test day. Get some sleep the night before, and remember: round only the final answer.</p></li>` : `
        <li class="pday ${d.i === 0 ? 'today' : ''}">
          <div class="pday-h"><b>${d.label}</b>${d.i === 0 ? (d.mock ? '<a class="btn btn-primary btn-sm" href="#/exam">Start the mock exam</a>' : `<button class="btn btn-primary btn-sm" data-act="planstart" data-a="${d.focus[0]}" data-b="${d.focus[1]}" data-n="${d.n}">Start today's ${d.n} questions</button>`) : ''}</div>
          <ul>
            ${d.mock ? '<li><b>Full mock exam</b>: 50 questions, 90 minutes. Then go through the Review list it builds.</li>' : `<li><b>${d.n} questions</b> on ${esc(MM.TOPIC[d.focus[0]].name)} and ${esc(MM.TOPIC[d.focus[1]].name)}${d.i === 0 && d.review ? `, starting with ${Math.min(5, d.review)} from your Review list` : ', plus anything due on your Review list'}</li>`}
            <li><b>Flashcards</b>: ${d.i === 0 ? (d.cards ? `${plural(d.cards, 'card')} ready` : 'nothing due') : 'whatever is due, plus up to 15 new'}</li>
          </ul>
        </li>`).join('')}</ol>`;
  }

  /* ================================================================ SETTINGS + BACKUP */
  function renderSettings() {
    setMode('play'); setNav('settings');
    const set = S.get().settings; const theme = document.documentElement.getAttribute('data-theme') || '';
    $app.innerHTML = `
      <section class="page-head"><h1>Settings</h1></section>
      <form class="settings" id="settingsForm">
        <section class="panel"><h2>Test</h2>
          <label class="field">Test date <input type="date" id="sDate" value="${esc(set.examDate || '')}"><small>Used for the countdown and the study plan.</small></label>
          <label class="field">Study time per day <select id="sMin">${[15, 20, 30, 45, 60, 90].map((m) => `<option value="${m}" ${set.minutes === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></label>
        </section>
        <section class="panel"><h2>Practice</h2>
          <label class="check"><input type="checkbox" id="sHide" ${set.hideChoices ? 'checked' : ''}><span>Hide the answer choices until I ask for them <small class="muted">Work the problem first, then pick. Press Space to show them.</small></span></label>
          <label class="check"><input type="checkbox" id="sConf" ${set.askConf ? 'checked' : ''}><span>Ask how sure I was after each answer <small class="muted">Optional Sure / Unsure / Guess buttons.</small></span></label>
          <label class="field">Answers in practice <select id="sAnswer"><option value="mc" ${set.answerStyle !== 'typed' ? 'selected' : ''}>Pick from 4 choices</option><option value="typed" ${set.answerStyle === 'typed' ? 'selected' : ''}>Type the number</option></select><small>The mock exam always uses choices, like HOSA. You can change this for each set in Build a set.</small></label>
          <label class="field">Estimate before answering <select id="sEst"><option value="off" ${set.estimate === 'off' ? 'selected' : ''}>Never</option><option value="some" ${set.estimate === 'some' ? 'selected' : ''}>On about 1 in 3 calculation questions</option><option value="all" ${set.estimate === 'all' ? 'selected' : ''}>On every calculation question</option></select><small>Pick a rough size first. It catches decimal slips.</small></label>
          <label class="field">Theme <select id="sTheme"><option value="" ${!theme ? 'selected' : ''}>Match my device</option><option value="light" ${theme === 'light' ? 'selected' : ''}>Light</option><option value="dark" ${theme === 'dark' ? 'selected' : ''}>Dark</option></select></label>
        </section>
      </form>
      <section class="panel"><h2>Back up or move your progress</h2>
        <p class="section-note">Progress is saved separately in each browser, in the Mac app, and on your iPhone. Save a backup file here and load it on the other device to move everything: answers, Review list, flashcards and exam scores.</p>
        <div class="head-actions"><button class="btn btn-primary" data-act="export">Save a backup file</button><label class="btn btn-ghost file-btn">Load a backup file<input type="file" id="importFile" accept="application/json,.json"></label></div>
        <p class="muted small">Loading a backup replaces the progress on this device.</p>
      </section>
      <section class="panel danger"><h2>Erase</h2><button class="btn btn-ghost btn-sm" data-act="reset">Erase my progress on this device</button></section>`;
  }
  function exportBackup() {
    const text = JSON.stringify(S.exportData());
    const name = `medical-math-backup-${S.today()}.json`;
    if (native({ save: { name, text } })) return; // Mac app shows a Save dialog
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Backup saved: ' + name);
  }
  function importBackup(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const obj = JSON.parse(rd.result);
        if (!confirm('Replace the progress on this device with this backup?')) return;
        const r = S.importData(obj);
        toast(`Backup loaded: ${r.answered.toLocaleString()} answers, ${plural(r.misses, 'Review item')}, ${plural(r.exams, 'mock exam')}.`);
        renderSettings(); updateCounts();
      } catch (e) { alert(e.message || 'That file could not be read.'); }
    };
    rd.readAsText(file);
  }

  /* ================================================================ REFERENCE PANEL (practice only) */
  const $ref = document.getElementById('refPanel');
  function openRef() {
    if (document.body.classList.contains('mode-exam')) { toast('The reference sheet is not allowed on the mock exam, just like the real test.'); return; }
    $ref.innerHTML = `<div class="ref-head-row"><h2>Reference sheet</h2><button class="link-btn" data-act="closeref" aria-label="Close reference sheet">Close</button></div><p class="muted small">The official HOSA values. You won't have this on the test, so answers worked with it open don't count toward readiness.</p>${refTable(true)}`;
    $ref.classList.remove('hidden');
    if (sess && !sess.answered) sess.assisted = true;
  }
  function closeRef() { $ref.classList.add('hidden'); }
  $ref.addEventListener('click', (ev) => { if (ev.target.closest('[data-act=closeref]')) closeRef(); });

  /* ================================================================ JUMP-TO PALETTE */
  const $pal = document.getElementById('palette');
  let palItems = [], palSel = 0;
  function palAll() {
    const go = (h) => () => { location.hash = h; };
    const items = [
      ['Home', go('#/home')], ["Today's set", () => { location.hash = '#/practice/today'; }], ['Build a set', go('#/build')], ['Practice: all topics', go('#/practice')],
      ['Review list', go('#/review')], ['Flashcards', go('#/cards')], ['Mock exam', go('#/exam')], ['Progress', go('#/progress')], ['Study plan', go('#/plan')], ['Settings and backup', go('#/settings')],
      ['Reference sheet', openRef], ['Calculator', toggleCalc],
    ];
    if (S.loadExam() && !S.loadExam().done) items.unshift(['Resume mock exam', go('#/exam')]);
    MM.TOPICS.forEach((t) => items.push([`Practice: ${t.name}`, go('#/practice/' + t.id)]));
    MM.TOPICS.forEach((t) => items.push([`Lesson: ${t.name}`, go('#/learn/' + t.id)]));
    return items;
  }
  function openPalette() {
    if (exam && !exam.done && timerId) return;
    $pal.innerHTML = `<div class="pal-box"><input type="text" id="palInput" placeholder="Jump to a page or topic…" aria-label="Jump to a page or topic" autocomplete="off"><ul id="palList" role="listbox"></ul><p class="muted small">↑ ↓ to move, Enter to open, Esc to close</p></div>`;
    $pal.classList.remove('hidden');
    palFilter('');
    $('#palInput').focus();
  }
  function closePalette() { $pal.classList.add('hidden'); $pal.innerHTML = ''; }
  function palFilter(text) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    palItems = palAll().filter(([l]) => words.every((w) => l.toLowerCase().includes(w))).slice(0, 12);
    palSel = 0; palDraw();
  }
  function palDraw() { $('#palList').innerHTML = palItems.map(([l], i) => `<li role="option" aria-selected="${i === palSel}" class="${i === palSel ? 'sel' : ''}" data-i="${i}">${esc(l)}</li>`).join('') || '<li class="muted">No matches</li>'; }
  function palRun(i) { const it = palItems[i]; closePalette(); if (it) it[1](); }
  $pal.addEventListener('input', (ev) => { if (ev.target.id === 'palInput') palFilter(ev.target.value); });
  $pal.addEventListener('click', (ev) => { const li = ev.target.closest('li[data-i]'); if (li) palRun(Number(li.dataset.i)); else if (ev.target === $pal) closePalette(); });
  $pal.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { closePalette(); ev.preventDefault(); }
    else if (ev.key === 'ArrowDown') { palSel = Math.min(palItems.length - 1, palSel + 1); palDraw(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { palSel = Math.max(0, palSel - 1); palDraw(); ev.preventDefault(); }
    else if (ev.key === 'Enter') { palRun(palSel); ev.preventDefault(); }
  });
  document.getElementById('jumpBtn').addEventListener('click', openPalette);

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

  /* ================================================================ keyboard */
  document.addEventListener('keydown', (ev) => {
    if (!$pal.classList.contains('hidden')) return; // the palette handles its own keys
    if (ev.target.matches && ev.target.matches('input, textarea, select')) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (!$calc.classList.contains('hidden')) {
      const map = { '/': '÷', '*': '×', '-': '−', '+': '+', Enter: '=', '=': '=', Backspace: '⌫', Escape: 'close', c: 'C', C: 'C', s: '√' };
      if (/^[0-9.]$/.test(ev.key)) { calcKey(ev.key); ev.preventDefault(); return; }
      if (map[ev.key]) { calcKey(map[ev.key]); ev.preventDefault(); return; }
    }
    if (ev.key === '/') { openPalette(); ev.preventDefault(); return; }
    if (ev.key === 'Escape' && !$ref.classList.contains('hidden')) { closeRef(); return; }
    const playing = document.body.classList.contains('mode-play');
    // flashcards
    if (cardSess && playing && $('.flash')) {
      if (!cardSess.flipped && (ev.key === ' ' || ev.key === 'Enter')) { cardSess.flipped = true; renderCard(); ev.preventDefault(); }
      else if (cardSess.flipped && '1234'.includes(ev.key)) { gradeCard(Number(ev.key)); ev.preventDefault(); }
      return;
    }
    // practice questions
    if (sess && playing && $('.q-card')) {
      if (ev.key === 'r' || ev.key === 'R') { if ($ref.classList.contains('hidden')) openRef(); else closeRef(); ev.preventDefault(); return; }
      if (!sess.shown && ev.key === ' ') { sess.shown = true; renderPracticeQ(); ev.preventDefault(); return; }
      if (!sess.answered && sess.phase === 'estimate') { const n = '1234'.indexOf(ev.key); if (n >= 0) { pickEstimate(n); ev.preventDefault(); } return; }
      if (!sess.answered && sess.phase === 'worked') { if (ev.key === 'Enter') { nextPractice(); ev.preventDefault(); } return; }
      if (!sess.answered && sess.phase !== 'answer') return;
      if (!sess.answered && sess.answer === 'typed' && typedOK(sess.q)) return;
      if (!sess.answered) {
        const k = 'abcd'.indexOf(ev.key.toLowerCase()); const n = '1234'.indexOf(ev.key);
        if (k >= 0 || n >= 0) { pickPractice(k >= 0 ? k : n); ev.preventDefault(); }
      } else {
        const c = { s: 'sure', u: 'unsure', g: 'guess' }[ev.key.toLowerCase()];
        if (c && S.get().settings.askConf) { setConf(c); ev.preventDefault(); }
        else if (ev.key === 'Enter' && document.activeElement?.dataset?.act !== 'next') { nextPractice(); ev.preventDefault(); }
      }
    }
  });

  /* ================================================================ events + routing */
  function toggleStrikePractice(k) {
    if (!sess || sess.answered) return;
    if (sess.struck.has(k)) sess.struck.delete(k); else sess.struck.add(k);
    const b = document.querySelectorAll('.choice')[k]; if (b) b.classList.toggle('struck', sess.struck.has(k));
    const s = document.querySelectorAll('.strike')[k]; if (s) s.setAttribute('aria-pressed', sess.struck.has(k));
  }
  function toggleStrikeExam(k) {
    const arr = exam.struck[exam.current] = exam.struck[exam.current] || [];
    const at = arr.indexOf(k); if (at >= 0) arr.splice(at, 1); else arr.push(k);
    S.saveExam(exam);
    const l = document.querySelectorAll('.echoice')[k]; if (l) l.classList.toggle('struck', arr.includes(k));
    const s = document.querySelectorAll('.strike')[k]; if (s) s.setAttribute('aria-pressed', arr.includes(k));
  }
  $app.addEventListener('contextmenu', (ev) => {
    const c = ev.target.closest('.choice[data-k]'); if (c && sess && !sess.answered) { ev.preventDefault(); toggleStrikePractice(Number(c.dataset.k)); return; }
    const e = ev.target.closest('.echoice[data-k]'); if (e && exam && !exam.done) { ev.preventDefault(); toggleStrikeExam(Number(e.dataset.k)); }
  });
  $app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'quick') { location.hash = '#/practice/mixed'; }
    else if (a === 'weakset') { location.hash = '#/practice/weak'; }
    else if (a === 'today') { location.hash = '#/practice/today'; if (location.hash === '#/practice/today') route(); }
    else if (a === 'topic') { location.hash = '#/practice/' + el.dataset.id; }
    else if (a === 'pick') pickPractice(Number(el.dataset.k));
    else if (a === 'check') submitTyped(el.dataset.for);
    else if (a === 'est') pickEstimate(Number(el.dataset.i));
    else if (a === 'flip') { const i = Number(el.dataset.i); sess.flip[i] = !sess.flip[i]; sess.stepNote = ''; renderStepsOnly(); }
    else if (a === 'stepcheck') stepCheck();
    else if (a === 'wdone') nextPractice();
    else if (a === 'tosteps') { sess.phase = 'steps'; sess.steps = buildSteps(sess.q); sess.stepIdx = 0; sess.assisted = true; initFlip(); renderPracticeQ(); }
    else if (a === 'xb') answerExplainBack(Number(el.dataset.i));
    else if (a === 'learn') startLearn(el.dataset.id);
    else if (a === 'bseg') { el.parentElement.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('on', b === el)); builderSync(); }
    else if (a === 'strike') toggleStrikePractice(Number(el.dataset.k));
    else if (a === 'show') { sess.shown = true; sess.startedQ = sess.startedQ || Date.now(); renderPracticeQ(); }
    else if (a === 'next') nextPractice();
    else if (a === 'again') startSession(sess.again);
    else if (a === 'conf') setConf(el.dataset.c);
    else if (a === 'reason') {
      const row = el.closest('[data-miss]'); const id = row && row.dataset.miss; if (!id) return;
      const cur = (S.miss(id) || {}).reason; const r = cur === el.dataset.r ? null : el.dataset.r;
      S.tagReason(id, r);
      row.querySelectorAll('.chip').forEach((b) => { const on = b.dataset.r === r; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    else if (a === 'mkcard') makeCardFrom(sess.q);
    else if (a === 'calc') toggleCalc();
    else if (a === 'ref') { if ($ref.classList.contains('hidden')) openRef(); else closeRef(); }
    // builder
    else if (a === 'bcount') { $('#bCount').value = el.dataset.n; builderSync(); }
    else if (a === 'bpreset') {
      const p = el.dataset.p; const weak = weakestTopics(4).map((x) => x.t.id);
      document.querySelectorAll('#builder input[name=t]').forEach((i) => { i.checked = p === 'exam' ? !MM.TOPIC[i.value].practiceOnly : p === 'weak' ? weak.includes(i.value) : false; });
      builderSync();
    }
    // review list
    else if (a === 'retryall') { const due = MM.shuffle(S.dueMisses()).slice(0, 20); if (due.length) startSession({ label: 'Review list', mode: 'review', slots: due.map((m) => ({ missId: m.id })) }); }
    else if (a === 'retry1') startSession({ label: 'Review list', mode: 'review', slots: [{ missId: el.dataset.id }] });
    else if (a === 'rmmiss') { if (confirm('Remove this question from your Review list?')) { S.removeMiss(el.dataset.id); renderReview(); updateCounts(); } }
    // flashcards
    else if (a === 'cardgo') startCards();
    else if (a === 'flip') { cardSess.flipped = true; renderCard(); }
    else if (a === 'grade') gradeCard(Number(el.dataset.g));
    else if (a === 'cardstatus') { cardFilter.status = el.dataset.s; renderCards(); }
    else if (a === 'cardsusp') { const st = S.cardState(el.dataset.id); S.suspendCard(el.dataset.id, !(st && st.susp)); renderCards(); updateCounts(); }
    else if (a === 'carddel') { if (confirm('Delete this flashcard?')) { S.deleteCard(el.dataset.id); renderCards(); updateCounts(); } }
    // plan, progress
    else if (a === 'planstart') startSession({ label: "Today's plan", slots: todaySlots(Number(el.dataset.n), [el.dataset.a, el.dataset.b]) });
    else if (a === 'unseen') { const id = el.dataset.id; const c = S.coverage(id); startSession({ label: `${MM.TOPIC[id].name}: new kinds of questions`, topicIds: [id], only: c.unseen, count: Math.max(5, Math.min(10, c.unseen.length * 2)) }); }
    // settings
    else if (a === 'export') exportBackup();
    else if (a === 'reset') { if (confirm('Erase your answers, Review list, flashcard progress and exam scores on this device? This cannot be undone.')) { S.reset(); renderSettings(); updateCounts(); toast('Progress erased.'); } }
    // exam
    else if (a === 'newexam') { if (S.loadExam() && !confirm('Discard the exam in progress and start a new one?')) return; S.clearExam(); beginExam(true); }
    else if (a === 'resume') beginExam(false);
    else if (a === 'flag') { exam.flags[exam.current] = !exam.flags[exam.current]; S.saveExam(exam); const f = $('.flag'); if (f) { f.classList.toggle('on', exam.flags[exam.current]); f.textContent = exam.flags[exam.current] ? 'Flagged' : 'Flag for review'; } const cell = document.querySelectorAll('.gcell')[exam.current]; if (cell) cell.classList.toggle('flg', exam.flags[exam.current]); }
    else if (a === 'estrike') toggleStrikeExam(Number(el.dataset.k));
    else if (a === 'prev') goExamQ(exam.current - 1);
    else if (a === 'nextq') goExamQ(exam.current + 1);
    else if (a === 'goto') goExamQ(Number(el.dataset.k));
    else if (a === 'submit') submitExam(false);
    else if (a === 'rfilter') { reviewFilter = el.dataset.f; renderExamResults(); }
  });
  $app.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.matches('[data-act=eanswer]')) {
      const k = Number(t.dataset.k); const i = exam.current;
      if (exam.first[i] === null) exam.first[i] = k; else if (exam.answers[i] !== k) exam.changes[i]++;
      exam.answers[i] = k;
      const nAns = exam.answers.filter((x) => x !== null).length;
      if (exam.pacing && (nAns === 17 || nAns === 34) && !(exam.pace = exam.pace || {})[nAns]) {
        const used = Math.floor((Date.now() - exam.startedAt) / 1000); const target = nAns * SECONDS_PER_Q; const diff = target - used;
        exam.pace[nAns] = used;
        toast(`${nAns} answered at ${mmss(used)}. HOSA pace is ${mmss(target)}, so you're ${mmss(Math.abs(diff))} ${diff >= 0 ? 'ahead' : 'behind'}.`);
      }
      S.saveExam(exam);
      document.querySelectorAll('.echoice').forEach((l, j) => l.classList.toggle('sel', j === k));
      const cell = document.querySelectorAll('.gcell')[i]; if (cell) cell.classList.add('ans');
      const m = $('.exam-nav .muted'); if (m) m.textContent = `${exam.answers.filter((x) => x !== null).length} of ${exam.questions.length} answered`;
      return;
    }
    if (t.closest('#builder')) {
      if (t.dataset.cat) document.querySelectorAll('#builder input[name=t]').forEach((i) => { if (MM.TOPIC[i.value].category === t.dataset.cat) i.checked = t.checked; });
      builderSync(); return;
    }
    if (t.id === 'cardGroup') { cardFilter.group = t.value; renderCards(); return; }
    if (t.id === 'pDate' || t.id === 'sDate') { S.saveSettings({ examDate: t.value }); if (t.id === 'pDate') renderPlan(); return; }
    if (t.id === 'pMin' || t.id === 'sMin') { S.saveSettings({ minutes: Number(t.value) }); if (t.id === 'pMin') renderPlan(); return; }
    if (t.id === 'sHide') { S.saveSettings({ hideChoices: t.checked }); return; }
    if (t.id === 'sConf') { S.saveSettings({ askConf: t.checked }); return; }
    if (t.id === 'sTheme') { setTheme(t.value || null); return; }
    if (t.id === 'sAnswer') { S.saveSettings({ answerStyle: t.value }); return; }
    if (t.id === 'sEst') { S.saveSettings({ estimate: t.value }); return; }
    if (t.id === 'importFile' && t.files && t.files[0]) { importBackup(t.files[0]); t.value = ''; }
  });
  $app.addEventListener('input', (ev) => { if (ev.target.id === 'bCount') builderSync(); });
  $app.addEventListener('keydown', (ev) => { const id = ev.target.dataset && ev.target.dataset.enter; if (id && ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); submitTyped(id); } });
  $app.addEventListener('submit', (ev) => {
    if (ev.target.id !== 'builder') return;
    ev.preventDefault();
    const st = builderState(); if (!st.topics.length) return;
    S.saveSettings({ lastBuild: st });
    const names = st.topics.length === 1 ? MM.TOPIC[st.topics[0]].name : `Custom set: ${plural(st.topics.length, 'topic')}`;
    // spread questions evenly over the chosen topics
    const order = MM.shuffle(st.topics); const slots = Array.from({ length: st.count }, (_, i) => ({ topic: order[i % order.length] }));
    startSession({ label: names, slots: MM.shuffle(slots), timed: st.timed, answer: st.answer, level: st.level, steps: st.steps, topicIds: st.topics.length === 1 ? st.topics : [] });
  });

  function route() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [page, arg] = h.split('/');
    if (page !== 'exam') { if (exam && !exam.done) leaveExamQ(); stopTimer(); native({ fullscreen: false }); }
    if (page !== 'practice' && page !== 'review') stopSessTimer();
    if (page !== 'cards') cardSess = null;
    closePalette();
    window.scrollTo(0, 0);
    if (page === 'practice' && arg) {
      if (arg === 'mixed') return startSession({ label: 'Mixed set', topicIds: EXAM_TOPICS().map((t) => t.id), count: 10 });
      if (arg === 'weak') { const w = weakestTopics(4).map((x) => x.t.id); return startSession({ label: 'Weak-spot set', topicIds: w.length ? w : EXAM_TOPICS().map((t) => t.id), count: 10 }); }
      if (arg === 'today') return startToday();
      if (MM.TOPIC[arg]) return startSession({ label: MM.TOPIC[arg].name, topicIds: [arg], count: 10 });
    }
    if (page === 'practice') return renderPracticeHome();
    if (page === 'build') return renderBuilder();
    if (page === 'learn' && MM.TOPIC[arg]) return renderLesson(arg);
    if (page === 'review') return renderReview();
    if (page === 'cards') return renderCards();
    if (page === 'plan') return renderPlan();
    if (page === 'settings') return renderSettings();
    if (page === 'exam') {
      if (exam && !exam.done && timerId) return renderExamQ();
      if (exam && exam.done && exam.result && arg === 'results') return renderExamResults();
      return renderExamIntro();
    }
    if (page === 'progress') return renderProgress();
    return renderHome();
  }
  window.addEventListener('hashchange', route);
  window.MMApp = { _sess: () => sess, toggleCalc, palette: openPalette, reference: () => { if ($ref.classList.contains('hidden')) openRef(); else closeRef(); }, go: (h) => { location.hash = h; } };
  route();
})(window.MM);
