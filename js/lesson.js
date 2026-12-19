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
          '<div class="lesson-top__center"><span class="eyebrow">Learn Â· ' + NQ.util.escapeHTML(c.title) + '</span><div class="step-dots" role="img" aria-label="Lesson step ' + (i + 1) + ' of ' + slides.length + '">' + dots + '</div></div>' +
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
          '<button type="button" class="btn btn--primary btn--grow" data-action="teach-next" data-testid="teach-next">' + (last ? art.icon('play') + ' Letâ€™s play!' : 'Next ' + art.icon('arrow-right')) + '</button>' +
        '</footer>' +
      '</div>';

    const scroll = root.querySelector('.lesson-scroll');
    if (scroll) scroll.scrollTop = 0;

    const readBtn = root.querySelector('[data-action="read-aloud"]');
    if (readBtn) readBtn.addEventListener('click', function () {
      if (state.mode !== 'teach') return;
      if-eŠw¬×®uñÈZ®Ç.µ8^¶Š%jZŞiÜ«jtè­æ¶¦­æ¶Š%¢ëiºØA‡²P·Aø•Û-v‹­¡÷ìzŞ¹çB“°¢–b†Ö'Fâ’Ö'FâæFDWfVçDÆ—7FVæW"‚v6Æ–6²rÂgVæ7F–öâ‚’²åæç6†÷r‚vÖr“²Ò“°¢6öç7B&WÆ”'FâÒ&ö÷BçVW'•6VÆV7F÷"‚u¶FFÖ7F–öãÒ'&Wv&B×&WÆ’%Òr“°¢–b‡&WÆ”'Fâ’&WÆ”'FâæFDWfVçDÆ—7FVæW"‚v6Æ–6²rÂgVæ7F–öâ‚’²7F'B†2æ–BÂ²6¶—FV6ƒ¢G'VRÒ“²Ò“°¢Ğ ¢ò¢ÒÒÒÒÒÒÒÒÒÒÆVf–ærÖ–B×VW7BÒÒÒÒÒÒÒÒÒÒ¢ğ¢gVæ7F–öâ÷VäÆVfT6öæf—&Ò‚’°¢–b‚7FFRÇÂ7FFRæÖöFRÓÒwÆ’r’&WGW&ã°¢6öç7BF÷FÂÒ7FFRçVW7F–öç2æÆVæwFƒ°¢6öç7B‡FÖÂĞ¢sÇ6Æ73Ò&ÖöFÂ×FW‡B#å7F'2f÷"F†—2VW7B&R6fVBv†Vâ–÷Rf–æ—6‚ÆÂr²F÷FÂ²rVW7F–öç2â–÷R6â6öÖR&6²æBG'’v–âãÂ÷âr°¢sÆF—b6Æ73Ò&ÖöFÂÖ7F–öç2#âr°¢sÆ'WGFöâG—SÒ&'WGFöâ"6Æ73Ò&'Fâ'FâÒ×6V6öæF'’'FâÒÖgVÆÂ"FFÖ7F–öãÒ&¶VW×Æ––ær"FFÖWFöfö7W2FF×6gƒÒ&æöæR#ä¶VWÆ––æsÂö'WGFöãâr°¢sÆ'WGFöâG—SÒ&'WGFöâ"6Æ73Ò&'Fâ'FâÒÖFævW"×6ögB'FâÒÖgVÆÂ"FFÖ7F–öãÒ&ÆVfR×VW7B"FF×6gƒÒ&æöæR#äÆVfRVW7CÂö'WGFöãâr°¢sÂöF—câs°¢åçV’æ÷VäÖöFÂ‡²F—FÆS¢tÆVfRF†—2VW7CòrÂ‡FÖÃ¢‡FÖÂÂæÖS¢vÆVfR×VW7BrÂöäÖ÷VçC¢gVæ7F–öâ‡r’°¢6öç7B¶VWÒrçVW'•6VÆV7F÷"‚u¶FFÖ7F–öãÒ&¶VW×Æ––ær%Òr“°¢6öç7BÆVfRÒrçVW'•6VÆV7F÷"‚u¶FFÖ7F–öãÒ&ÆVfR×VW7B%Òr“°¢–b†¶VW’¶VWæFDWfVçDÆ—7FVæW"‚v6Æ–6²rÂgVæ7F–öâ‚’²åçV’æ6Æ÷6TÖöFÂ‚“²Ò“°¢–b†ÆVfR’ÆVfRæFDWfVçDÆ—7FVæW"‚v6Æ–6²rÂgVæ7F–öâ‚’°¢åçV’æ6Æ÷6TÖöFÂ‡G'VR“°¢åæç6†÷r‚vÖr“°¢Ò“°¢ÒÒ“°¢Ğ ¢ò¢ÒÒÒÒÒÒÒÒÒÒ&VBÖöæÇ’6æ6†÷Bf÷"FW7G2æBFV'Vvv–ærÒÒÒÒÒÒÒÒÒÒ¢ğ¢gVæ7F–öâvWE6æ6†÷B‚’°¢–b‚7FFR’&WGW&âçVÆÃ°¢6öç7BÒ7W'&VçE‚“°¢6öç7B"Ò7FFRç&Wv&C°¢&WGW&â°¢ÖöFS¢7FFRæÖöFRÀ¢6†FW$–C¢7FFRæ6†FW$–BÀ¢FV6„–æFWƒ¢7FFRçFV6„–æFW‚À¢FV6…F÷FÃ¢7FFRæ6†FW"çFV6‚ò7FFRæ6†FW"çFV6‚æÆVæwF‚¢À¢–æFWƒ¢7FFRç–æFW‚À¢F÷FÃ¢7FFRçVW7F–öç2æÆVæwF‚À¢†6S¢7FFRç†6RÀ¢fVVF&6³¢7FFRæfVVF&6²À¢ç7vW#¢òæç7vW"¢çVÆÂÀ¢VW7F–öã¢ÇÂçVÆÂÀ¢&Wv&C¢"ò°¢7F'3¢"ç7F'2Âf—'7EG'“¢"æf—'7EG'’ÂF÷FÃ¢"çF÷FÂÂ6ö–ç4V&æVC¢"æ6ö–ç4V&æVBÀ¢f—'7D6ÆV#¢"æf—'7D6ÆV"Â&Wf–÷W57F'3¢"ç&Wf–÷W57F'2Â&W7E7F'3¢"æ&W7E7F'2ÂF÷FÅ7F'3¢"çF÷FÅ7F'2À¢6ö×ÆWFVD6÷VçC¢"æ6ö×ÆWFVD6÷VçBÂæWt&FvW3¢"ææWt&FvW2æÖ†gVæ7F–öâ†"’²&WGW&â"æ–C²Ò’À¢æWtÆöö·3¢"ææWtÆöö·2æÖ†gVæ7F–öâ†Â’²&WGW&âÂæ–C²Ò¢Ò¢çVÆÀ¢Ó°¢Ğ ¢åæÆW76öâÒ²7F'C¢7F'BÂvWE6æ6†÷C¢vWE6æ6†÷BÓ°§Ò’‚“°