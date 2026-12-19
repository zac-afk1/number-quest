/* Number Quest - sound effects and music made with the Web Audio API. No audio files. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const audio = (NQ.audio = {});
  let ctx = null;
  let master = null;
  let musicBus = null;
  let muted = false;
  let musicTimer = null;
  let musicOn = false;
  let unlocked = false;

  const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98 };

  /* A bright, bouncy 8-bar loop. Each bar is 8 eighth-note steps. */
  const MELODY = [
    ['C5', 'E5', 'G5', 'E5', 'A5', 'G5', 'E5', 'D5'],
    ['C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', null],
    ['D5', 'F5', 'A5', 'F5', 'G5', 'F5', 'E5', 'D5'],
    ['E5', 'G5', 'C6', 'G5', 'E5', 'D5', 'C5', null],
    ['E5', 'E5', 'G5', 'E5', 'D5', 'D5', 'F5', 'D5'],
    ['C5', 'E5', 'G5', 'C6', 'B5', 'A5', 'G5', null],
    ['A5', 'G5', 'E5', 'G5', 'F5', 'E5', 'D5', 'E5'],
    ['C5', 'E5', 'G5', 'E5', 'C5', null, 'C5', null]
  ];
  const BASS = [
    ['C4', null, null, null, 'G4', null, null, null],
    ['C4', null, null, null, 'F4', null, 'G4', null],
    ['D4', null, null, null, 'A4', null, null, null],
    ['E4', null, null, null, 'G4', null, null, null],
    ['C4', null, null, null, 'G4', null, null, null],
    ['A4', null, null, null, 'F4', null, 'G4', null],
    ['F4', null, null, null, 'G4', null, null, null],
    ['C4', null, null, null, 'G4', null, 'C4', null]
  ];
  const BPM = 108;
  const STEP = 60 / BPM / 2;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.2;
      musicBus.connect(master);
      return ctx;
    } catch (e) {
      ctx = null;
      return null;
    }
  }

  function tone(o) {
    if (!ctx || muted) return;
    const t0 = (o.at == null ? ctx.currentTime : o.at) + (o.delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.slideTo), t0 + o.dur);
    const peak = o.vol == null ? 0.18 : o.vol;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.025, o.dur / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(gain);
    gain.connect(o.bus || master);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.03);
  }

  /* ---------- Sound effects ---------- */
  const SFX = {
    tap: function () {
      tone({ freq: 560, slideTo: 700, dur: 0.07, type: 'sine', vol: 0.12 });
    },
    pop: function () {
      tone({ freq: 820, slideTo: 300, dur: 0.11, type: 'sine', vol: 0.2 });
    },
    step: function () {
      tone({ freq: 660, slideTo: 880, dur: 0.12, type: 'triangle', vol: 0.14 });
    },
    correct: function () {
      tone({ freq: NOTE.C5, dur: 0.16, type: 'triangle', vol: 0.2 });
      tone({ freq: NOTE.E5, dur: 0.16, type: 'triangle', vol: 0.2, delay: 0.09 });
      tone({ freq: NOTE.G5, dur: 0.24, type: 'triangle', vol: 0.22, delay: 0.18 });
    },
    wrong: function () {
      tone({ freq: 392, slideTo: 311, dur: 0.2, type: 'sine', vol: 0.16 });
      tone({ freq: 311, slideTo: 262, dur: 0.24, type: 'sine', vol: 0.13, delay: 0.12 });
    },
    coin: function () {
      tone({ freq: NOTE.B5, dur: 0.09, type: 'square', vol: 0.08 });
      tone({ freq: NOTE.E6, dur: 0.22, type: 'square', vol: 0.08, delay: 0.07 });
    },
    star: function () {
      tone({ freq: NOTE.G5, dur: 0.2, type: 'sine', vol: 0.2 });
      tone({ freq: NOTE.C6, dur: 0.32, type: 'sine', vol: 0.18, delay: 0.08 });
    },
    unlock: function () {
      [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach(function (f, i) {
        tone({ freq: f, dur: 0.26, type: 'triangle', vol: 0.2, delay: i * 0.1 });
      });
    },
    win: function () {
      [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach(function (f, i) {
        tone({ freq: f, dur: 0.22, type: 'triangle', vol: 0.2, delay: i * 0.11 });
        tone({ freq: f / 2, dur: 0.3, type: 'sine', vol: 0.16, delay: i * 0.11 });
      });
      [NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6].forEach(function (f) {
        tone({ freq: f, dur: 0.9, type: 'triangle', vol: 0.11, delay: 0.48 });
      });
    }
  };

  audio.sfx = function (name) {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    const fn = SFX[name];
    if (fn) fn();
  };

  /* ---------- Music loop ---------- */
  function scheduleBar() {
    if (!ctx || muted || !musicOn) return;
    const t0 = ctx.currentTime + 0.06;
    const bar = audio._bar % MELODY.length;
    const mel = MELODY[bar];
    const bass = BASS[bar];
    for (let i = 0; i < 8; i++) {
      const at = t0 + i * STEP;
      if (mel[i]) {
        tone({ at: at, freq: NOTE[mel[i]], dur: STEP * 1.55, type: 'triangle', vol: 0.17, bus: musicBus });
        tone({ at: at, freq: NOTE[mel[i]] * 2, dur: STEP * 0.8, type: 'sine', vol: 0.035, bus: musicBus });
      }
      if (bass[i]) {
        tone({ at: at, freq: NOTE[bass[i]] / 2, dur: STEP * 3.4, type: 'sine', vol: 0.17, bus: musicBus });
      }
      if (i % 2 === 1) {
        /* soft shaker */
        tone({ at: at, freq: 6200, dur: 0.025, type: 'square', vol: 0.012, bus: musicBus });
      }
    }
    audio._bar = (bar + 1) % MELODY.length;
    musicTimer = window.setTimeout(scheduleBar, STEP * 8 * 1000 - 90);
  }

  audio.unlock = function () {
    if (unlocked) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
      return;
    }
    if (!ensure()) return;
    unlocked = true;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    if (!muted) startMusic();
  };

  function startMusic() {
    if (!ctx || muted || musicOn) return;
    musicOn = true;
    if (audio._bar == null) audio._bar = 0;
    scheduleBar();
  }

  function stopMusic() {
    musicOn = false;
    if (musicTimer) window.clearTimeout(musicTimer);
    musicTimer = null;
  }

  audio.setMuted = function (value) {
    muted = !!value;
    if (master && ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03);
    }
    if (muted) stopMusic();
    else if (unlocked) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
      startMusic();
    }
  };

  audio.isMuted = function () { return muted; };
  audio.isUnlocked = function () { return unlocked; };
})();
