/* Number Quest - Grown-up report: plain text summary for one child.
 * Built on the phone from the local save. No network, no accounts, no trackers.
 */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;

  function accuracyOf(r) {
    if (!r || !r.questionTotal) return 0;
    return Math.round((r.firstTryTotal / r.questionTotal) * 100);
  }

  function buildText(p) {
    const chapters = NQ.content.listChapters();
    const progress = p.progress || {};
    const stars = NQ.profiles.totalStars(p);
    const maxStars = chapters.length * 3;
    const completed = NQ.profiles.completedCount(p);
    const badges = Array.isArray(p.badges) ? p.badges : [];
    const badgeNames = badges.map(function (id) {
      const b = NQ.rewards.getBadge(id);
      return b ? b.name : id;
    });
    let first = 0;
    let questions = 0;
    chapters.forEach(function (c) {
      const r = progress[c.id];
      if (r) { first += r.firstTryTotal || 0; questions += r.questionTotal || 0; }
    });
    const madeOn = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const lines = [];
    lines.push('NUMBER QUEST - GROWN-UP REPORT');
    lines.push('==============================');
    lines.push('');
    lines.push('Child: ' + p.name);
    lines.push('Made on: ' + madeOn);
    lines.push('Pip is wearing: ' + art.lookName(p.look));
    lines.push('');
    lines.push('SUMMARY');
    lines.push('Stars: ' + stars + ' of ' + maxStars);
    lines.push('Coins: ' + (p.coins || 0));
    lines.push('Quests done: ' + completed + ' of ' + chapters.length);
    lines.push('Badges: ' + badges.length + ' of ' + NQ.rewards.badges.length);
    lines.push('First-try accuracy: ' + (questions ? Math.round((first / questions) * 100) + '% (' + first + ' of ' + questions + ' first tries)' : 'No answers yet'));
    lines.push('');
    lines.push('BADGES');
    if (badgeNames.length) badgeNames.forEach(function (n) { lines.push('- ' + n); });
    else lines.push('- None yet');
    lines.push('');
    lines.push('GEAR AND UNLOCKABLES');
    const gearOwned = Array.isArray(p.gearOwned) ? p.gearOwned : [];
    if (gearOwned.length) {
      gearOwned.forEach(function (id) {
        const g = NQ.gear && NQ.gear.accessoryById ? NQ.gear.accessoryById[id] : null;
        lines.push('- ' + (g ? g.name : id) + (g ? ' (' + g.slot + ')' : ''));
      });
    } else {
      lines.push('- No gear yet');
    }
    const unlockables = Array.isArray(p.unlockables) ? p.unlockables : [];
    if (unlockables.length) {
      unlockables.forEach(function (id) {
        const u = NQ.gear && NQ.gear.unlockableById ? NQ.gear.unlockableById[id] : null;
        lines.push('- ' + (u ? u.name : id) + ' (unlockable)');
      });
    }
    if (p.title) lines.push('Title: ' + p.title);
    lines.push('');
    lines.push('FLASHCARDS');
    ['multiplication', 'division'].forEach(function (op) {
      const label = op === 'multiplication' ? 'Multiplication' : 'Division';
      const d = (p.flashcards && p.flashcards[op]) ? p.flashcards[op] : null;
      if (!d) { lines.push('- ' + label + ': not started yet'); return; }
      const parts = [];
      if (d.bestTimed) parts.push('Best timed: ' + d.bestTimed + ' (streak ' + (d.bestTimedStreak || 0) + ')');
      if (d.timedPlays) parts.push(d.timedPlays + ' timed play' + (d.timedPlays === 1 ? '' : 's'));
      if (d.practiceCards) parts.push(d.practiceCards + ' practice card' + (d.practiceCards === 1 ? '' : 's'));
      if (!parts.length) parts.push('not started yet');
      lines.push('- ' + label + ': ' + parts.join(', '));
    });
    lines.push('');
    lines.push('SKILLS (first-try accuracy and plays)');
    chapters.forEach(function (c, i) {
      const r = progress[c.id];
      lines.push((i + 1) + '. ' + c.title + ' - ' + c.skillName);
      if (r && r.questionTotal) {
        const last = r.lastPlayed ? ' | Last played: ' + NQ.util.formatDay(r.lastPlayed) : '';
        lines.push('   Stars: ' + (r.stars || 0) + ' of 3 | First-try accuracy: ' + accuracyOf(r) + '% (' + r.firstTryTotal + ' of ' + r.questionTotal + ' first tries) | Plays: ' + (r.plays || 0) + last);
      } else if (r) {
        lines.push('   Stars: ' + (r.stars || 0) + ' of 3 | Not finished yet');
      } else {
        lines.push('   Not started yet');
      }
    });
    lines.push('');
    lines.push('Made on this phone. Nothing was sent anywhere.');
    return lines.join('\n');
  }

  function panelHTML(p) {
    const text = buildText(p);
    return '<section class="panel parent-panel parent-panel--report" data-report-panel data-report-child="' + esc(p.id) + '" data-testid="report-panel">' +
      '<div class="section-head"><h2>Grown-up report</h2><span>Works offline</span></div>' +
      '<p class="panel-text">A plain text summary for <strong>' + esc(p.name) + '</strong>. Copy it, save it as a text file, or print it. Nothing is sent anywhere.</p>' +
      '<pre class="report-preview" data-testid="report-text" tabindex="0" aria-label="Plain text report for ' + esc(p.name) + '">' + esc(text) + '</pre>' +
      '<div class="report-actions">' +
        '<button type="button" class="btn btn--primary btn--small report-btn report-btn--copy" data-report-action="copy" data-testid="report-copy">' + art.icon('check') + ' Copy report</button>' +
        '<button type="button" class="btn btn--secondary btn--small report-btn" data-report-action="save" data-testid="report-save">' + art.icon('book') + ' Save as text</button>' +
        '<button type="button" class="btn btn--secondary btn--small report-btn" data-report-action="print" data-testid="report-print">' + art.icon('flag') + ' Print</button>' +
      '</div>';
  }

  function copyReport(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function fileNameFor(p) {
    const safe = String(p.name || 'child').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'child';
    const d = new Date();
    const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return 'number-quest-report-' + safe + '-' + stamp + '.txt';
  }

  function saveText(p, text) {
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileNameFor(p);
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      window.setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch (e) {
      return false;
    }
  }

  function printReport() {
    document.body.classList.add('print-report');
    const done = function () { document.body.classList.remove('print-report'); };
    window.addEventListener('afterprint', done, { once: true });
    window.setTimeout(function () {
      try { window.print(); } catch (e) { /* no printer here */ }
      window.setTimeout(done, 800);
    }, 40);
  }

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-report-action]');
    if (!btn) return;
    const p = profileFor(btn);
    if (!p) return;
    const text = buildText(p);
    const action = btn.dataset.reportAction;
    if (action === 'copy') {
      copyReport(text).then(function (ok) {
        if (ok) NQ.ui.toast('Report copied for ' + p.name + '.', 'success');
        else NQ.ui.toast('Could not copy. Long-press the report text to copy it.', 'info');
      });
    } else if (action === 'save') {
      if (saveText(p, text)) NQ.ui.toast('Report saved as a text file.', 'success');
      else NQ.ui.toast('Could not save the file on this phone.', 'info');
    } else if (action === 'print') {
      printReport();
    }
  });

  NQ.report = {
    buildText: buildText,
    panel: panelHTML
  };
})();
