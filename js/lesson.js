/* Number Quest - lesson engine: teach slides first, then the mini-game with friendly feedback. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  let state = null;
  let activeGameApi = null;

  function rootEl() { return document.getElementById('screen-lesson'); }

  function styleFor(chapter) {
    return '--accent:' + chapter.color + ';--soft:' + chapter.soft + ';--deep:' + chapter.deep;
  }

  function currentQ() {
    return state && state.questions ? state.questions[state.qIndex] : null;
  }

  function feedbackSlot() { return document.getElementById('feedback-slot'); }

  function scrollFeedback() {
    const slot = feedbackSlot();
    if (!slot) return;
    window.requestAnimationFrame(function () {
      if (!slot.isConnected) return;
      try {
        slot.scrollIntoView({ block: 'nearest', behavior: NQ.util.prefersReducedMotion() ? 'auto' : 'smooth' });
      } catch (e) { /* older browsers */ }
    });
  }

  /* ---------- Start ---------- */
  function start(chapterId, opts) {
    const chapter = NQ.content.getChapter(chapterId);
    const p = NQ.profiles.getActive();
    if (!chapter || !p) { NQ.app.show('profiles'); return; }
    NQ.ui.closeModal(true);
    if (NQ.readAloud) NQ.readAloud.stop();
    state = {
      chapter: chapter,
      chapterId: chapter.id,
      mode: 'teach',
      teachIndex: 0,
      questions: [],
      qIndex: 0,
      firstTry: 0,
      attemptsThis: 0,
      wrong: 0,
      phase: 'answering',
      feedback: null,
      reward: null,
      finished: false
    };
    activeGameApi = null;
    const confettiRoot = document.getElementById('confetti-root');
    if (confettiRoot) confettiRoot.innerHTML = '';
    NQ.app.show('lesson');
    if (opts && opts.skipTeach) beginPlay();
    else renderTeach();
  }

  /* ---------- Teach slides ---------- */
  function renderTeach() {
    if (NQ.readAloud) NQ.readAloud.stop();
    const root = rootEl();
    const c = state.chapter;
    const p = NQ.profiles.getActive();
    const slides = c.teach || [];
    if (!slides.length) { beginPlay(); return; }
    const i = NQ.util.clamp(state.teachIndex, 0, slides.length - 1);
    state.teachIndex = i;
    const slide = slides[i];
    const last = i === slides.length - 1;
    const readAloudHTML = NQ.ui.readAloudButton ? NQ.ui.readAloudButton(slide) : '';
    const dots = slides.map(function (_, n) {
      return '<span class="step-dot' + (n < i ? ' is-done' : '') + (n === i ? ' is-current' : '') + '"></span>';
    }).join('');

    root.innerHTML =
      '<div class="lesson-wrap lesson-wrap--teach" style="' + styleFor(c) + '">' +
        '<header class="lesson-top">' +
          '<button type="button" class="icon-btn icon-btn--soft" data-action="teach-back" aria-label="' + (i === 0 ? 'Back to quest map' : 'Previous step') + '">' + art.icon('chevron-left') + '</button>' +
          '<div class="lesson-top__center"><span class="eyebrow">Learn · ' + NQ.util.escapeHTML(c.title) + '</span><div class="step-dots" role="img" aria-label="Lesson step ' + (i + 1) + ' of ' + slides.length + '">' + dots + '</div></div>' +
          '<span class="lesson-top__count">' + (i + 1) + ' of ' + slides.length + '</span>' +
        '</header>' +
        '<div class="lesson-scroll" data-testid="teach-scroll">' +
          '<article class="teach-card" data-testid="teach-slide">' +
            '<div class="teach-head"><span class="teach-badge">' + art.icon('book') + ' Step ' + (i + 1) + ' of ' + slides.length + '</span><h1>' + NQ.util.escapeHTML(slide.title) + '</h1></div>' +
            '<div class="teach-visual" data-testid="teach-visual">' + NQ.visuals.teach(slide.visual) + '</div>' +
            '<div class="pip-guide">' +
              '<div class="pip-guide__pip" aria-hidden="true">' + art.pip(p.look) + '</div>' +
              '<div class="speech">' +
                '<p>' + NQ.util.escapeHTML(slide.text) + '</p>' +
                (slide.tip ? '<p class="speech__tip">' + art.icon('bulb') + ' <span>' + NQ.util.escapeHTML(slide.tip) + '</span></p>' : '') +
                readAloudHTML +
              '</div>' +
            '</div>' +
          '</article>' +
        '</div>' +
        '<footer class="lesson-actions">' +
          '<button type="button" class="btn btn--secondary" data-action="teach-back">' + art.icon('chevron-left') + ' Back</button>' +
          '<button type="button" class="btn btn--primary btn--grow" data-action="teach-next" data-testid="teach-next">' + (last ? art.icon('play') + ' Let’s play!' : 'Next ' + art.icon('arrow-right')) + '</button>' +
        '</footer>' +
      '</div>';

    const scroll = root.querySelector('.lesson-scroll');
    if (scroll) scroll.scrollTop = 0;

    const readBtn = root.querySelector('[data-action="read-aloud"]');
    if (readBtn) readBtn.addEventListener('click', function () {
      if (state.mode !== 'teach') return;
      if (NQ.readAloud) NQ.readAloud.toggle(readBtn, slide);
    });

    root.querySelectorAll('[data-action="teach-back"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.mode !== 'teach') return;
        if (state.teachIndex > 0) {
          state.teachIndex--;
          renderTeach();
        } else {
          if (NQ.readAloud) NQ.readAloud.stop();
          NQ.app.show('map');
        }
      });
    });
    const next = root.querySelector('[data-action="teach-next"]');
    if (next) next.addEventListener('click', function () {
      if (state.mode !== 'teach') return;
      if (state.teachIndex < state.chapter.teach.length - 1) {
        state.teachIndex++;
        renderTeach();
      } else {
        beginPlay();
      }
    });
  }

  /* ---------- Play ---------- */
  function beginPlay() {
    if (NQ.readAloud) NQ.readAloud.stop();
    state.mode = 'play';
    state.questions = state.chapter.generate() || [];
    state.qIndex = 0;
    state.firstTry = 0;
    state.attemptsThis = 0;
    state.wrong = 0;
    state.finished = false;
    state.phase = 'answering';
    state.feedback = null;
    state.reward = null;
    renderPlay();
  }

  function renderPlay() {
    const root = rootEl();
    const c = state.chapter;
    const p = NQ.profiles.getActive();
    const q = currentQ();
    if (!q) { NQ.map.render(); NQ.app.show('map'); return; }
    const total = state.questions.length;
    const dots = state.questions.map(function (_, i) {
      return '<span class="play-dot' + (i < state.qIndex ? ' is-done' : '') + (i === state.qIndex ? ' is-current' : '') + '"></span>';
    }).join('');

    state.phase = 'answering';
    state.feedback = null;

    root.innerHTML =
      '<div class="lesson-wrap lesson-wrap--play" style="' + styleFor(c) + '">' +
        '<header class="lesson-top">' +
          '<button type="button" class="icon-btn icon-btn--soft" data-action="play-back" aria-label="Leave this quest">' + art.icon('chevron-left') + '</button>' +
          '<div class="lesson-top__center"><span class="eyebrow">' + NQ.util.escapeHTML(c.title) + '</span><div class="play-dots" role="img" aria-label="Question ' + (state.qIndex + 1) + ' of ' + total + '">' + dots + '</div></div>' +
          '<span class="lesson-top__count" data-testid="question-count">' + (state.qIndex + 1) + ' of ' + total + '</span>' +
        '</header>' +
        '<div class="lesson-scroll" data-testid="play-scroll">' +
          '<div class="game-stage" id="game-stage" data-testid="game-stage"></div>' +
          '<div class="feedback-slot" id="feedback-slot" aria-live="polite"></div>' +
        '</div>' +
      '</div>';

    const scroll = root.querySelector('.lesson-scroll');
    if (scroll) scroll.scrollTop = 0;

    const back = root.querySelector('[data-action="play-back"]');
    if (back) back.addEventListener('click', openLeaveConfirm);

    const def = NQ.games.get(c.game);
    const stage = root.querySelector('#game-stage');
    if (!def) {
      stage.innerHTML = '<div class="prompt-card"><p class="prompt-eq prompt-eq--small">This game is not ready yet.</p></div>';
      activeGameApi = null;
      return;
    }
    activeGameApi = def.mount(stage, {
      question: q,
      chapter: c,
      profile: p,
      index: state.qIndex,
      total: total,
      submit: handleSubmit,
      miss: handleMiss
    });
  }

  function isCorrect(q, value) {
    if (typeof q.answer === 'number') return Number(value) === q.answer;
    return String(value).trim() === String(q.answer).trim();
  }

  function handleSubmit(value) {
    if (!state || state.mode !== 'play' || state.phase !== 'answering') return;
    const q = currentQ();
    if (!q) return;
    if (isCorrect(q, value)) {
      const firstTry = state.attemptsThis === 0;
      if (firstTry) state.firstTry++;
      state.phase = 'correct';
      state.feedback = 'correct';
      if (activeGameApi && activeGameApi.markCorrect) activeGameApi.markCorrect(value);
      NQ.audio.sfx('correct');
      showCorrect(q, firstTry);
    } else {
      state.attemptsThis++;
      state.wrong++;
      state.feedback = 'wrong';
      if (activeGameApi && activeGameApi.markWrong) activeGameApi.markWrong(value);
      NQ.audio.sfx('wrong');
      showWrong('Let’s try that again', q.explain);
    }
  }

  /* Called by the column game when one column digit is not right yet. */
  function handleMiss(value, message) {
    if (!state || state.mode !== 'play' || state.phase !== 'answering') return;
    state.attemptsThis++;
    state.wrong++;
    state.feedback = 'wrong';
    NQ.audio.sfx('wrong');
    showWrong('Let’s try this step again', message || (currentQ() ? currentQ().hint : 'Take your time.'));
  }

  function showWrong(title, text) {
    const slot = feedbackSlot();
    if (!slot) return;
    slot.innerHTML =
      '<div class="feedback feedback--retry" role="alert" data-testid="feedback-wrong">' +
        '<div class="feedback__icon">' + art.icon('bulb') + '</div>' +
        '<div class="feedback__body"><strong class="feedback__title">' + NQ.util.escapeHTML(title) + '</strong><p class="feedback__text">' + NQ.util.escapeHTML(text) + '</p></div>' +
        '<button type="button" class="btn btn--secondary feedback__btn" data-action="retry">Try again</button>' +
      '</div>';
    const retry = slot.querySelector('[data-action="retry"]');
    if (retry) retry.addEventListener('click', function () {
      slot.innerHTML = '';
      state.feedback = null;
      if (activeGameApi && activeGameApi.focus) activeGameApi.focus();
    });
    scrollFeedback();
  }

  function showCorrect(q, firstTry) {
    const slot = feedbackSlot();
    if (!slot) return;
    const last = state.qIndex === state.questions.length - 1;
    const praise = NQ.util.praise[(state.qIndex + (firstTry ? 1 : 0)) % NQ.util.praise.length];
    slot.innerHTML =
      '<div class="feedback feedback--correct" role="status" data-testid="feedback-correct">' +
        '<div class="feedback__icon">' + art.icon('check') + '</div>' +
        '<div class="feedback__body"><strong class="feedback__title">' + praise + '</strong><p class="feedback__text">' + NQ.util.escapeHTML(q.explain) + '</p></div>' +
        '<button type="button" class="btn btn--primary feedback__btn" data-action="next">' + (last ? 'Finish quest' : 'Next question') + ' ' + art.icon('arrow-right') + '</button>' +
      '</div>';
    const next = slot.querySelector('[data-action="next"]');
    if (next) next.addEventListener('click', onNext);
    scrollFeedback();
  }

  function onNext() {
    if (!state || state.mode !== 'play' || state.phase !== 'correct') return;
    if (state.qIndex < state.questions.length - 1) {
      state.qIndex++;
      state.attemptsThis = 0;
      renderPlay();
    } else {
      finishQuest();
    }
  }

  function finishQuest() {
    if (state.finished) return;
    state.finished = true;
    const total = state.questions.length;
    const firstTry = state.firstTry;
    const stars = firstTry === total ? 3 : firstTry >= Math.ceil(total * 0.6) ? 2 : 1;
    const info = NQ.profiles.recordQuest(state.chapterId, {
      stars: stars,
      firstTry: firstTry,
      total: total,
      wrong: total - firstTry
    });
    if (!info) { NQ.app.show('map'); return; }
    state.mode = 'reward';
    state.phase = 'reward';
    state.reward = Object.assign({ stars: stars, firstTry: firstTry, total: total, perfect: firstTry === total }, info);
    NQ.audio.sfx('win');
    NQ.ui.confetti(stars === 3 ? 56 : 36);
    renderReward();
  }

  /* ---------- Reward ---------- */
  function renderReward() {
    const root = rootEl();
    const c = state.chapter;
    const p = NQ.profiles.getActive();
    const r = state.reward;
    if (!r || !p) return;
    const allDone = r.completedCount >= r.totalChapters;
    const title = allDone ? 'You lit the Number Star!' : r.perfect ? 'Perfect quest!' : 'Quest complete!';
    const sub = r.perfect
      ? 'You got all ' + r.total + ' right on the first try!'
      : r.firstTry >= Math.ceil(r.total * 0.6)
        ? 'You got ' + r.firstTry + ' of ' + r.total + ' right on the first try.'
        : 'You kept trying and finished! ' + r.firstTry + ' of ' + r.total + ' were right on the first try.';
    const starsHTML = [1, 2, 3].map(function (n) {
      return '<span class="reward-star' + (n <= r.stars ? ' is-on' : '') + '" style="animation-delay:' + (0.25 + n * 0.22) + 's" aria-hidden="true">' + art.icon('star') + '</span>';
    }).join('');
    const look = r.newLooks.length ? r.newLooks[0] : null;
    const wearing = look && p.look === look.id;
    const lookHTML = look
      ? '<div class="reward-unlock" data-testid="unlock-look">' +
          '<div class="reward-unlock__art" aria-hidden="true">' + art.pip(look.id) + '</div>' +
          '<div class="reward-unlock__copy"><strong>New look unlocked!</strong><span>' + NQ.util.escapeHTML(look.name) + '</span>' +
            '<button type="button" class="btn btn--gold btn--small" data-action="wear-look" data-look="' + look.id + '"' + (wearing ? ' disabled' : '') + '>' + (wearing ? 'Wearing it!' : 'Wear it now') + '</button>' +
          '</div>' +
        '</div>'
      : '';
    const badgesHTML = r.newBadges.length
      ? '<div class="reward-badges" data-testid="unlock-badges">' + r.newBadges.map(function (b) {
          return '<div class="reward-badge"><span class="reward-badge__ico">' + art.icon(b.icon) + '</span><div><strong>' + NQ.util.escapeHTML(b.name) + '</strong><span>' + NQ.util.escapeHTML(b.desc) + '</span></div></div>';
        }).join('') + '</div>'
      : '';
    const unlockablesHTML = (r.newUnlockables && r.newUnlockables.length)
      ? '<div class="reward-unlockables" data-testid="unlock-unlockables">' + r.newUnlockables.map(function (u) {
          return '<div class="reward-unlockable"><span class="reward-unlockable__ico">' + art.icon('sparkle') + '</span><div><strong>New unlockable!</strong><span>' + NQ.util.escapeHTML(u.name) + ' — ' + NQ.util.escapeHTML(u.desc) + '</span></div></div>';
        }).join('') + '</div>'
      : '';
    const story = allDone
      ? 'The Number Star is shining again. Pip is so proud of you!'
      : r.firstClear
        ? 'A new trail lamp is glowing on the map!'
        : 'Great practice! Your stars are saved.';

    root.innerHTML =
      '<div class="lesson-wrap reward-wrap" style="' + styleFor(c) + '">' +
        '<div class="lesson-scroll reward-scroll" data-testid="reward-scroll">' +
          '<div class="reward" data-testid="reward-screen">' +
            '<div class="reward-rays" aria-hidden="true"></div>' +
            '<div class="reward-pip" aria-hidden="true">' + art.pip(p.look) + '</div>' +
            '<span class="eyebrow">' + NQ.util.escapeHTML(c.title) + '</span>' +
            '<h1 class="reward-title">' + title + '</h1>' +
            '<div class="reward-stars" data-testid="reward-stars" aria-label="' + r.stars + ' of 3 stars">' + starsHTML + '</div>' +
            '<p class="reward-sub">' + sub + '</p>' +
            '<div class="reward-pills">' +
              '<span class="reward-pill reward-pill--coin" data-testid="reward-coins">' + art.icon('coin') + ' +' + r.coinsEarned + ' coins</span>' +
              '<span class="reward-pill">' + r.stars + ' / 3 stars</span>' +
            '</div>' +
            lookHTML + badgesHTML + unlockablesHTML +
            '<p class="reward-story">' + story + '</p>' +
            '<div class="reward-actions">' +
              '<button type="button" class="btn btn--primary btn--lg btn--full" data-action="reward-map">Back to map ' + art.icon('map') + '</button>' +
              '<button type="button" class="btn btn--secondary btn--full" data-action="reward-replay">Play again</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const scroll = root.querySelector('.lesson-scroll');
    if (scroll) scroll.scrollTop = 0;

    const wearBtn = root.querySelector('[data-action="wear-look"]');
    if (wearBtn) wearBtn.addEventListener('click', function () {
      if (wearBtn.disabled) return;
      if (NQ.profiles.setLook(look.id)) {
        NQ.audio.sfx('unlock');
        NQ.ui.toast('Pip is wearing ' + look.name + '!', 'success');
        renderReward();
      }
    });
    const mapBtn = root.querySelector('[data-action="reward-map"]');
    if (mapBtn) mapBtn.addEventListener('click', function () { NQ.app.show('map'); });
    const replayBtn = root.querySelector('[data-action="reward-replay"]');
    if (replayBtn) replayBtn.addEventListener('click', function () { start(c.id, { skipTeach: true }); });
  }

  /* ---------- Leaving mid-quest ---------- */
  function openLeaveConfirm() {
    if (!state || state.mode !== 'play') return;
    const total = state.questions.length;
    const html =
      '<p class="modal-text">Stars for this quest are saved when you finish all ' + total + ' questions. You can come back and try again.</p>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn btn--secondary btn--full" data-action="keep-playing" data-autofocus data-sfx="none">Keep playing</button>' +
        '<button type="button" class="btn btn--danger-soft btn--full" data-action="leave-quest" data-sfx="none">Leave quest</button>' +
      '</div>';
    NQ.ui.openModal({ title: 'Leave this quest?', html: html, name: 'leave-quest', onMount: function (w) {
      const keep = w.querySelector('[data-action="keep-playing"]');
      const leave = w.querySelector('[data-action="leave-quest"]');
      if (keep) keep.addEventListener('click', function () { NQ.ui.closeModal(); });
      if (leave) leave.addEventListener('click', function () {
        NQ.ui.closeModal(true);
        NQ.app.show('map');
      });
    } });
  }

  /* ---------- Read-only snapshot for tests and debugging ---------- */
  function getSnapshot() {
    if (!state) return null;
    const q = currentQ();
    const r = state.reward;
    return {
      mode: state.mode,
      chapterId: state.chapterId,
      teachIndex: state.teachIndex,
      teachTotal: state.chapter.teach ? state.chapter.teach.length : 0,
      qIndex: state.qIndex,
      total: state.questions.length,
      phase: state.phase,
      feedback: state.feedback,
      answer: q ? q.answer : null,
      question: q || null,
      reward: r ? {
        stars: r.stars, firstTry: r.firstTry, total: r.total, coinsEarned: r.coinsEarned,
        firstClear: r.firstClear, previousStars: r.previousStars, bestStars: r.bestStars, totalStars: r.totalStars,
        completedCount: r.completedCount, newBadges: r.newBadges.map(function (b) { return b.id; }),
        newLooks: r.newLooks.map(function (l) { return l.id; })
      } : null
    };
  }

  NQ.lesson = { start: start, getSnapshot: getSnapshot };
})();
