/**
 * Flip Mania — Audio Engine (SFX)
 * ----------------------------------------------------------------
 * All sound effects are synthesized with the Web Audio API instead
 * of loaded from files. This keeps the game dependency-free and
 * deployable anywhere (no asset licensing, no large downloads) while
 * still giving every action a distinct, punchy sound. Swapping in
 * real recorded SFX later only means replacing the `play()` bodies
 * below — nothing else in the game needs to change.
 */
(function () {
  "use strict";

  let ctx = null;
  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    return ctx;
  }

  // Unlock the audio context on first user gesture (browser autoplay policy).
  ["pointerdown", "keydown"].forEach(evt => {
    document.addEventListener(evt, () => {
      const c = ensureContext();
      if (c && c.state === "suspended") c.resume();
    }, { once: true });
  });

  function sfxEnabled() {
    return window.Flip.config.audio.sfxEnabled;
  }

  function masterVolume() {
    return window.Flip.config.audio.sfxVolume;
  }

  function tone({ freq = 440, duration = 0.15, type = "sine", startGain = 0.3, sweepTo = null, delay = 0 } = {}) {
    const c = ensureContext();
    if (!c || !sfxEnabled()) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + duration);
    gain.gain.setValueAtTime(startGain * masterVolume(), t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  function noiseBurst({ duration = 0.2, startGain = 0.25, delay = 0, filterFreq = 1200 } = {}) {
    const c = ensureContext();
    if (!c || !sfxEnabled()) return;
    const t0 = c.currentTime + delay;
    const bufferSize = c.sampleRate * duration;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) data[i] = Math.random() * 2 - 1;

    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    const gain = c.createGain();
    gain.gain.setValueAtTime(startGain * masterVolume(), t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    noise.connect(filter).connect(gain).connect(c.destination);
    noise.start(t0);
    noise.stop(t0 + duration + 0.05);
  }

  const sfx = {
    diceRattle() {
      for (let i = 0; i < 4; i += 1) {
        noiseBurst({ duration: 0.06, startGain: 0.18, delay: i * 0.09, filterFreq: 2200 });
      }
    },
    diceLand() {
      tone({ freq: 180, duration: 0.12, type: "triangle", startGain: 0.3, sweepTo: 90 });
      noiseBurst({ duration: 0.08, startGain: 0.2, filterFreq: 800 });
    },
    cardFlip() {
      noiseBurst({ duration: 0.15, startGain: 0.18, filterFreq: 3000 });
      tone({ freq: 700, duration: 0.1, type: "sine", startGain: 0.12, sweepTo: 1100, delay: 0.02 });
    },
    keyCollect() {
      [660, 880, 1320].forEach((freq, i) => tone({ freq, duration: 0.22, type: "sine", startGain: 0.22, delay: i * 0.09 }));
    },
    keySteal() {
      tone({ freq: 500, duration: 0.18, type: "sawtooth", startGain: 0.2, sweepTo: 220 });
    },
    portalHum() {
      tone({ freq: 120, duration: 0.9, type: "sine", startGain: 0.15, sweepTo: 260 });
    },
    buttonHover() {
      tone({ freq: 900, duration: 0.05, type: "sine", startGain: 0.08 });
    },
    buttonClick() {
      tone({ freq: 520, duration: 0.08, type: "square", startGain: 0.12, sweepTo: 260 });
    },
    countdownTick() {
      tone({ freq: 440, duration: 0.08, type: "square", startGain: 0.15 });
    },
    victoryFanfare() {
      [523, 659, 784, 1046].forEach((freq, i) => tone({ freq, duration: 0.35, type: "triangle", startGain: 0.25, delay: i * 0.14 }));
    },
    challengeSuccess() {
      tone({ freq: 700, duration: 0.18, type: "sine", startGain: 0.22, sweepTo: 1000 });
    },
    challengeFail() {
      tone({ freq: 260, duration: 0.25, type: "sawtooth", startGain: 0.2, sweepTo: 120 });
    },
    boardTransition() {
      noiseBurst({ duration: 0.4, startGain: 0.15, filterFreq: 1500 });
    },
    notification() {
      tone({ freq: 880, duration: 0.09, type: "sine", startGain: 0.15 });
      tone({ freq: 1180, duration: 0.09, type: "sine", startGain: 0.15, delay: 0.09 });
    },
    screenShakeThud() {
      tone({ freq: 70, duration: 0.3, type: "sine", startGain: 0.28, sweepTo: 30 });
    }
  };

  // Hover/click feedback for every button in the UI, wired generically.
  function wireGlobalUiSounds() {
    document.body.addEventListener("mouseover", event => {
      if (event.target.closest?.(".btn, .icon-btn")) sfx.buttonHover();
    });
    document.body.addEventListener("click", event => {
      if (event.target.closest?.(".btn, .icon-btn")) sfx.buttonClick();
    });
  }

  const eventMap = {
    "dice:rollStart": () => sfx.diceRattle(),
    "dice:rollResult": () => sfx.diceLand(),
    "card:drawn": () => sfx.cardFlip(),
    "key:collected": () => sfx.keyCollect(),
    "key:stolen": () => sfx.keySteal(),
    "key:allTransferred": () => sfx.keySteal(),
    "portal:blocked": () => sfx.portalHum(),
    "dungeon:enter": () => sfx.boardTransition(),
    "dungeon:escape": () => sfx.challengeSuccess(),
    "dungeon:fail": () => sfx.challengeFail(),
    "duel:result": payload => (payload && payload.winner ? sfx.challengeSuccess() : sfx.challengeFail()),
    "game:win": () => sfx.victoryFanfare(),
    "player:stuck": () => sfx.challengeFail(),
    "match:event": () => sfx.notification(),
    "camera:shake": () => sfx.screenShakeThud()
  };

  function init() {
    if (document.readyState !== "loading") wireGlobalUiSounds();
    else document.addEventListener("DOMContentLoaded", wireGlobalUiSounds);

    Object.entries(eventMap).forEach(([eventName, handler]) => {
      window.Flip.bus.on(eventName, handler);
    });
  }

  window.Flip = window.Flip || {};
  window.Flip.audio = { sfx, init };
  init();
})();
