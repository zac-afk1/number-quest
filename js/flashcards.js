/* Number Quest - Flashcards: multiplication and division, timed and practice. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;
  const KEY = 'flashcards';

  const state = {
    op: 'multiplication',
    view: 'home',
    tables: [],
    timed: { running: false, seconds: 60, timer: null, correct: 0, total: 0, streak: 0, bestStreak: 0, card: null },
    practice: { index: 0, cards: [], input: '', revealed: false, correct: 0, sessionCorrect: 0 }
  };

  function activeP() { return NQ.profiles.getActive(); }

  /* ---------- question generation ---------- */
  function randomInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

  function makeCard(op, tables) {
    if (op === 'multiplication') {
      const a = tables && tables.length ? tables[randomInt(0, tables.length - 1)] : randomInt(1, 12);
      const b = randomInt(1, 12);
      return { a: a, b: b, answer: a * b, op: op };
    }
    // division: dividend up to 144, divisor 1..12
    const divisor = tables && tables.length ? tables[randomInt(0, tables.length - 1)] : randomInt(1, 12);
    const quotient = randomInt(1, 12);
    const dividend = divisor * quotient;
    return { a: dividend, b: divisor, answer: quotient, op: op };
  }

  function makeChoices(card) {
    const set = new Set([card.answer]);
    while (set.size < 4) {
      const delta = randomInt(-6, 6);
      const v = Math.max(0, card.answer + (delta === 0 ? 3 : delta));
      if (v !== card.answer) set.add(v);
    }
    const arr = Array.from(set);
    // shuffle
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ---------- view builders ---------- */
  function homeHTML() {
    const p = activeP();
    const mult = NQ.profiles.flashcardData(p, 'multiplication');
    const div = NQ.profiles.flashcardData(p, 'division');
    return '<div class="flashcards-scroll"><div class="flashcards-intro">' + art.icon('spark') + ' Flashcards: quick practice for times tables and division facts.</div>' +
      '<div class="flashcards-op-grid">' +
        opCard('multiplication', 'Multiplication', 'Times tables 1 to 12', mult) +
        opCard('division', 'Division', 'Division facts up to 144', div) +
      '</div></div>';
  }

  function opCard(op, title, sub, d) {
    const best = d && d.bestTimed ? d.bestTimed : 0;
    return '<button type="button" class="flashcards-op-card" data-action="flashcard-op" data-op="' + op + '" data-testid="flashcard-op-' + op + '">' +
      '<span class="flashcards-op-ico">' + art.icon(op === 'multiplication' ? 'star' : 'flag') + '</span>' +
      '<strong>' + esc(title) + '</strong><small>' + esc(sub) + '</small>' +
      (best ? '<span class="flashcards-op-best">Best timed: ' + best + '</span>' : '') +
    '</button>';
  }

  function modeHTML(op) {
    const p = activeP();
    const d = NQ.profiles.flashcardData(p, op);
    const best = d && d.bestTimed ? d.bestTimed : 0;
    const tables = allTables();
    const chips = tables.map(function (n) {
      const on = state.tables.indexOf(n) !== -1;
      return '<button type="button" class="flashcards-chip' + (on ? ' is-on' : '') + '" data-action="flashcard-table" data-table="' + n + '">' + (op === 'multiplication' ? n + 's' : n + 's') + '</button>';
    }).join('');
    return '<div class="flashcards-scroll" data-testid="flashcards-mode">' +
      '<div class="flashcards-intro">' + art.icon('spark') + ' ' + (op === 'multiplication' ? 'Multiplication' : 'Division') + ' flashcards</div>' +
      '<div class="flashcards-section-title">Practice one table or mixed</div>' +
      '<div class="flashcards-chips" data-testid="flashcard-chips">' + chips + '<button type="button" class="flashcards-chip' + (state.tables.length === 0 ? ' is-on' : '') + '" data-action="flashcard-table" data-table="0">Mixed</button></div>' +
      '<div class="flashcards-mode-grid">' +
        '<button type="button" class="flashcards-mode-card" data-action="flashcard-mode" data-mode="practice" data-testid="flashcard-mode-practice"><strong>Practice</strong><small>10 cards, no timer, gentle feedback</small></button>' +
        '<button type="button" class="flashcards-mode-card" data-action="flashcard-mode" data-mode="timed" data-testid="flashcard-mode-timed"><strong>Timed Challenge</strong><small>60 seconds, as many as you can</small></button>' +
      '</div>' +
      (best ? '<div class="flashcards-best" data-testid="flashcard-best">Best timed: ' + best + ' (streak ' + (d.bestTimedStreak || 0) + ')</div>' : '') +
    '</div>';
  }

  function allTables() { return [1,2,3,4,5,6,7,8,9,10,11,12]; }

  /* ---------- practice ---------- */
  function startPractice() {
    const cards = [];
    for (let i = 0; i < 10; i++) cards.push(makeCard(state.op, state.tables));
    state.practice = { index: 0, cards: cards, input: '', revealed: false, correct: 0, sessionCorrect: 0 };
    state.view = 'practice';
    render();
  }

  function practiceHTML() {
    const pc = state.practice;
    const card = pc.cards[pc.index];
    const q = card.op === 'multiplication' ? card.a + ' × ' + card.b : card.a + ' ÷ ' + card.b;
    let feedback = '';
    if (pc.revealed) {
      const ok = pc.input === String(card.answer);
      if (ok) feedback = '<div class="flashcard-feedback flashcard-feedback--ok">Correct! ' + card.a + (card.op === 'multiplication' ? ' × ' : ' ÷ ') + card.b + ' = ' + card.answer + '</div>';
      else feedback = '<div class="flashcard-feedback flashcard-feedback--no">The answer is ' + card.answer + '. ' + card.a + ' ÷ ' + card.b + ' = ' + card.answer + ', because ' + card.b + ' × ' + card.answer + ' = ' + card.a + '</div>';
      if (card.op === 'multiplication') feedback = ok
        ? '<div class="flashcard-feedback flashcard-feedback--ok">Correct! ' + card.a + ' × ' + card.b + ' = ' + card.answer + '</div>'
        : '<div class="flashcard-feedback flashcard-feedback--no">The answer is ' + card.answer + '. ' + card.a + ' × ' + card.b + ' = ' + card.answer + '</div>';
    }
    const keypad = '<div class="flashcards-keypad column-keypad">' +
      [1,2,3,4,5,6,7,8,9].map(function (d) { return '<button type="button" class="key-btn" data-action="flashcard-digit" data-digit="' + d + '">' + d + '</button>'; }).join('') +
      '<button type="button" class="key-btn" data-action="flashcard-back">Del</button>' +
      '<button type="button" class="key-btn" data-action="flashcard-digit" data-digit="0">0</button>' +
      '<button type="button" class="key-btn key-btn--ok" data-action="flashcard-submit">OK</button>' +
    '</div>';
    return '<div class="flashcards-scroll">' +
      '<div class="flashcard-progress" data-testid="flashcard-progress">Card ' + (pc.index + 1) + ' of 10</div>' +
      '<div class="flashcard-question" data-testid="flashcard-question">' + q + '</div>' +
      '<div class="flashcard-answer-box" data-testid="flashcard-answer">' + esc(pc.input || '') + '</div>' +
      (pc.revealed ? feedback : '') +
      (pc.revealed ? '<button type="button" class="btn btn--primary btn--full" data-action="flashcard-next">Next</button>' : keypad) +
    '</div>';
  }

  function handlePracticeDigit(d) {
    const pc = state.practice;
    if (pc.revealed) return;
    if (pc.input.length >= 4) return;
    pc.input += String(d);
    render();
  }
  function handlePracticeBack() {
    const pc = state.practice;
    if (pc.revealed) return;
    pc.input = pc.input.slice(0, -1);
    render();
  }
  function handlePracticeSubmit() {
    const pc = state.practice;
    if (pc.revealed) return;
    const card = pc.cards[pc.index];
    const val = parseInt(pc.input, 10);
    const ok = val === card.answer;
    if (ok) { pc.correct++; pc.sessionCorrect++; NQ.audio.sfx('correct'); }
    else { NQ.audio.sfx('wrong'); }
    pc.revealed = true;
    render();
  }
  function handlePracticeNext() {
    const pc = state.practice;
    const wasCorrect = pc.input === String(pc.cards[pc.index].answer);
    pc.index++;
    if (pc.index >= pc.cards.length) {
      // finish
      const total = pc.cards.length;
      const correct = pc.correct;
      const coins = 5 + correct;
      const p = activeP();
      if (p) { p.coins = (p.coins || 0) + coins; NQ.profiles.persist(); }
      NQ.profiles.recordFlashcardPractice(state.op, total, correct);
      NQ.audio.sfx('correct');
      state.practice.summary = { total: total, correct: correct, coins: coins };
      state.view = 'summary';
      render();
      return;
    }
    pc.input = '';
    pc.revealed = false;
    render();
  }

  function summaryHTML() {
    const s = state.practice.summary || { total: 10, correct: 0, coins: 5 };
    return '<div class="flashcards-scroll"><div class="flashcard-result-card">' +
      '<div class="flashcard-result-big">Practice done!</div>' +
      '<div class="flashcard-result-sub">You got ' + s.correct + ' of ' + s.total + ' right.</div>' +
      '<div class="flashcard-result-coins">+' + s.coins + ' coins</div>' +
    '</div>' +
    '<button type="button" class="btn btn--primary btn--full" data-action="flashcard-home">Back to flashcards</button></div>';
  }

  /* ---------- timed ---------- */
  function startTimed() {
    state.timed = { running: true, seconds: 60, timer: null, correct: 0, total: 0, streak: 0, bestStreak: 0, card: makeCard(state.op, state.tables), choices: null };
    state.timed.choices = makeChoices(state.timed.card);
    state.view = 'timed';
    render();
    startTimer();
  }

  function startTimer() {
    if (state.timed.timer) window.clearInterval(state.timed.timer);
    state.timed.timer = window.setInterval(function () {
      state.timed.seconds--;
      if (state.timed.seconds <= 0) {
        state.timed.seconds = 0;
        stopTimed();
      }
      // update timer display without full rerender
      const el = document.querySelector('[data-testid="flashcard-timer"]');
      if (el) el.textContent = state.timed.seconds;
    }, 1000);
  }

  function timedHTML() {
    const t = state.timed;
    const card = t.card;
    const q = card.op === 'multiplication' ? card.a + ' × ' + card.b : card.a + ' ÷ ' + card.b;
    const choices = t.choices.map(function (c) {
      return '<button type="button" class="flashcard-choice" data-action="flashcard-timed-answer" data-value="' + c + '">' + c + '</button>';
    }).join('');
    return '<div class="flashcards-scroll">' +
      '<div class="flashcard-timer" data-testid="flashcard-timer">' + t.seconds + '</div>' +
      '<div class="flashcard-stats">' +
        '<span>Correct: <strong data-testid="flashcard-correct">' + t.correct + '</strong></span>' +
        '<span>Total: ' + t.total + '</span>' +
        '<span>Streak: <strong data-testid="flashcard-streak">' + t.streak + '</strong></span>' +
      '</div>' +
      '<div class="flashcard-question" data-testid="flashcard-question">' + q + '</div>' +
      '<div class="flashcards-choice-grid">' + choices + '</div>' +
      '<button type="button" class="btn btn--secondary btn--full" data-action="flashcard-stop">Stop early</button>' +
    '</div>';
  }

  function handleTimedAnswer(val) {
    const t = state.timed;
    if (!t.running) return;
    t.total++;
    const correct = parseInt(val, 10) === t.card.answer;
    if (correct) {
      t.correct++;
      t.streak++;
      if (t.streak > t.bestStreak) t.bestStreak = t.streak;
      NQ.audio.sfx('correct');
    } else {
      t.streak = 0;
      NQ.audio.sfx('wrong');
    }
    // next card
    t.card = makeCard(state.op, state.tables);
    t.choices = makeChoices(t.card);
    render();
  }

  function stopTimed() {
    const t = state.timed;
    if (t.timer) { window.clearInterval(t.timer); t.timer = null; }
    t.running = false;
    const score = t.correct;
    const streak = t.bestStreak;
    const res = NQ.profiles.recordFlashcardTimed(state.op, score, streak);
    const isNewBest = res && res.isNewBest;
    const coins = 5 + score;
    const p = activeP();
    if (p) { p.coins = (p.coins || 0) + coins; NQ.profiles.persist(); }
    state.timed.result = { score: score, total: t.total, streak: streak, best: res ? res.best : score, isNewBest: !!isNewBest, coins: coins };
    state.view = 'result';
    render();
    if (score > 0) NQ.ui.confetti(30);
  }

  function resultHTML() {
    const r = state.timed.result || { score: 0, total: 0, streak: 0, best: 0, isNewBest: false, coins: 5 };
    return '<div class="flashcards-scroll"><div class="flashcard-result-card">' +
      '<div class="flashcard-result-big">' + r.score + ' correct!</div>' +
      '<div class="flashcard-result-sub">' + r.total + ' cards attempted, best streak ' + r.streak + '</div>' +
      (r.isNewBest ? '<div class="flashcard-result-newbest">New best score!</div>' : '') +
      '<div class="flashcard-result-sub">Best: ' + r.best + '</div>' +
      '<div class="flashcard-result-coins">+' + r.coins + ' coins</div>' +
    '</div>' +
    '<div style="display:flex;gap:8px">' +
      '<button type="button" class="btn btn--primary btn--grow" data-action="flashcard-timed-replay">Play again</button>' +
      '<button type="button" class="btn btn--secondary btn--grow" data-action="flashcard-home">Back</button>' +
    '</div></div>';
  }

  /* ---------- rendering ---------- */
  function render() {
    const el = document.getElementById('screen-flashcards');
    if (!el) return;
    let html = '';
    if (state.view === 'home') html = homeHTML();
    else if (state.view === 'mode') html = modeHTML(state.op);
    else if (state.view === 'practice') html = practiceHTML();
    else if (state.view === 'summary') html = summaryHTML();
    else if (state.view === 'timed') html = timedHTML();
    else if (state.view === 'result') html = resultHTML();
    el.innerHTML = html + (state.view === 'home' || state.view === 'mode' ? '' : '') + NQ.ui.bottomNav('flashcards');
    // Actually bottom nav already rendered by app shell? No, screen has no nav. Add nav.
    el.innerHTML = html + NQ.ui.bottomNav('flashcards');
  }

  NQ.flashcards = {
    render: function () { state.view = 'home'; state.tables = []; render(); },
    cleanup: function () {
      if (state.timed.timer) { window.clearInterval(state.timed.timer); state.timed.timer = null; }
      state.timed.running = false;
    }
  };

  /* ---------- event delegation ---------- */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'flashcard-op') {
      state.op = btn.dataset.op;
      state.tables = [];
      state.view = 'mode';
      render();
      return;
    }
    if (action === 'flashcard-table') {
      const t = parseInt(btn.dataset.table, 10);
      if (t === 0) { state.tables = []; }
      else {
        const i = state.tables.indexOf(t);
        if (i === -1) state.tables.push(t); else state.tables.splice(i, 1);
      }
      state.view = 'mode';
      render();
      return;
    }
    if (action === 'flashcard-mode') {
      const mode = btn.dataset.mode;
      if (mode === 'practice') startPractice();
      else startTimed();
      return;
    }
    if (action === 'flashcard-digit') { handlePracticeDigit(btn.dataset.digit); return; }
    if (action === 'flashcard-back') { handlePracticeBack(); return; }
    if (action === 'flashcard-submit') { handlePracticeSubmit(); return; }
    if (action === 'flashcard-next') { handlePracticeNext(); return; }
    if (action === 'flashcard-timed-answer') { handleTimedAnswer(btn.dataset.value); return; }
    if (action === 'flashcard-stop') { stopTimed(); return; }
    if (action === 'flashcard-timed-replay') { startTimed(); return; }
    if (action === 'flashcard-home') {
      state.view = 'home'; state.tables = [];
      render();
      return;
    }
  });
})();
