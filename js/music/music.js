/**
 * Flip Mania — Adaptive Music Engine
 * ----------------------------------------------------------------
 * Generates ambient looping music with the Web Audio API (no audio
 * files needed) and crossfades between "moods" depending on what's
 * happening in the match: lobby, exploration, suspense, near-victory,
 * challenge, victory, results. Each mood is a simple chord-drone +
 * arpeggio built from oscillators so it can run indefinitely without
 * a streamed file, and volumes crossfade smoothly on mood change.
 *
 * Each mood has several variants (different chord voicing/tempo/wave).
 * If the mood hasn't changed in ROTATE_MS (60s), the engine quietly
 * rotates to a different variant of the *same* mood so a long stretch
 * of gameplay never sounds like the same loop on repeat, even without
 * a mood-changing event.
 */
(function () {
  "use strict";

  const ROTATE_MS = 60000;

  let ctx = null;
  let masterGain = null;
  let currentMood = null;
  let currentVariantIndex = 0;
  let moodNodes = [];
  let arpTimer = null;
  let rotateTimer = null;

  const MOODS = {
    lobby: [
      { chord: [130.81, 164.81, 196.00], tempo: 900, wave: "sine", detune: 0 },
      { chord: [130.81, 155.56, 196.00], tempo: 1050, wave: "triangle", detune: 3 },
      { chord: [146.83, 174.61, 220.00], tempo: 820, wave: "sine", detune: -2 }
    ],
    gameplay: [
      { chord: [146.83, 174.61, 220.00], tempo: 620, wave: "sine", detune: 2 },
      { chord: [164.81, 196.00, 246.94], tempo: 560, wave: "triangle", detune: -3 },
      { chord: [130.81, 164.81, 207.65], tempo: 700, wave: "sine", detune: 4 },
      { chord: [174.61, 220.00, 261.63], tempo: 540, wave: "triangle", detune: 0 }
    ],
    suspense: [
      { chord: [110.00, 130.81, 155.56], tempo: 1400, wave: "triangle", detune: 8 },
      { chord: [103.83, 123.47, 146.83], tempo: 1250, wave: "sawtooth", detune: -6 },
      { chord: [116.54, 138.59, 164.81], tempo: 1550, wave: "triangle", detune: 10 }
    ],
    nearVictory: [
      { chord: [174.61, 220.00, 261.63], tempo: 340, wave: "sawtooth", detune: 4 },
      { chord: [196.00, 246.94, 293.66], tempo: 300, wave: "square", detune: -4 },
      { chord: [164.81, 207.65, 246.94], tempo: 380, wave: "sawtooth", detune: 6 }
    ],
    challenge: [
      { chord: [196.00, 246.94, 293.66], tempo: 260, wave: "square", detune: 0 },
      { chord: [220.00, 277.18, 329.63], tempo: 230, wave: "sawtooth", detune: 3 },
      { chord: [174.61, 220.00, 261.63], tempo: 280, wave: "square", detune: -3 }
    ],
    victory: [
      { chord: [261.63, 329.63, 392.00, 523.25], tempo: 220, wave: "triangle", detune: 0 },
      { chord: [293.66, 369.99, 440.00, 587.33], tempo: 200, wave: "triangle", detune: 2 }
    ],
    results: [
      { chord: [196.00, 246.94, 293.66], tempo: 780, wave: "sine", detune: 0 },
      { chord: [174.61, 220.00, 261.63], tempo: 850, wave: "sine", detune: -2 }
    ]
  };

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  ["pointerdown", "keydown"].forEach(evt => {
    document.addEventListener(evt, () => {
      const c = ensureContext();
      if (c && c.state === "suspended") c.resume();
      applyMasterVolume();
    }, { once: true });
  });

  function musicEnabled() {
    return window.Flip.config.audio.musicEnabled;
  }

  function applyMasterVolume() {
    if (!masterGain || !ctx) return;
    const target = musicEnabled() ? window.Flip.config.audio.musicVolume : 0;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.2);
  }

  function stopMoodNodes() {
    moodNodes.forEach(node => {
      try { node.stop(); } catch { /* already stopped */ }
    });
    moodNodes = [];
    if (arpTimer) {
      clearInterval(arpTimer);
      arpTimer = null;
    }
  }

  function playVariant(moodName, variantIndex) {
    const c = ensureContext();
    if (!c) return;
    const variants = MOODS[moodName] || MOODS.gameplay;
    const variant = variants[variantIndex % variants.length] || variants[0];
    stopMoodNodes();

    const droneGain = c.createGain();
    droneGain.gain.value = 0.5;
    droneGain.connect(masterGain);

    variant.chord.forEach((freq, i) => {
      const osc = c.createOscillator();
      osc.type = variant.wave;
      osc.frequency.value = freq;
      osc.detune.value = variant.detune * (i % 2 === 0 ? 1 : -1);
      osc.connect(droneGain);
      osc.start();
      moodNodes.push(osc);
    });
    moodNodes.push({ stop: () => droneGain.disconnect() });

    // Gentle arpeggio ticks over the drone so the mood isn't static.
    let step = 0;
    arpTimer = setInterval(() => {
      const freq = variant.chord[step % variant.chord.length] * 2;
      step += 1;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + variant.tempo / 1000);
      osc.connect(gain).connect(masterGain);
      osc.start();
      osc.stop(c.currentTime + variant.tempo / 1000 + 0.05);
    }, variant.tempo);

    applyMasterVolume();
  }

  function armRotation() {
    clearTimeout(rotateTimer);
    rotateTimer = setTimeout(() => {
      const variants = MOODS[currentMood] || [];
      if (variants.length > 1) {
        // Pick a different variant than the one currently playing.
        let nextIndex = currentVariantIndex;
        while (nextIndex === currentVariantIndex) {
          nextIndex = Math.floor(Math.random() * variants.length);
        }
        currentVariantIndex = nextIndex;
        playVariant(currentMood, currentVariantIndex);
      }
      armRotation(); // keep rotating every minute for as long as this mood holds
    }, ROTATE_MS);
  }

  function playMood(name) {
    currentMood = name;
    currentVariantIndex = Math.floor(Math.random() * (MOODS[name] || MOODS.gameplay).length);
    playVariant(currentMood, currentVariantIndex);
    armRotation();
  }

  function setMood(name) {
    if (name === currentMood) return;
    playMood(name);
  }

  function stop() {
    stopMoodNodes();
    clearTimeout(rotateTimer);
    currentMood = null;
  }

  // React to gameplay so music always matches the moment.
  function wireEvents() {
    const bus = window.Flip.bus;
    bus.on("screen:landing", () => setMood("lobby"));
    bus.on("game:init", () => setMood("gameplay"));
    bus.on("dice:rollStart", () => setMood("suspense"));
    bus.on("dice:rollResult", () => setMood("gameplay"));
    bus.on("card:drawn", () => setMood("suspense"));
    bus.on("dungeon:enter", () => setMood("challenge"));
    bus.on("duel:start", () => setMood("challenge"));
    bus.on("duel:result", () => setMood("gameplay"));
    bus.on("player:nearVictory", () => setMood("nearVictory"));
    bus.on("game:win", () => setMood("victory"));
    bus.on("stats:reveal", () => setMood("results"));
    bus.on("settings:changed", applyMasterVolume);
  }

  function init() {
    wireEvents();
  }

  window.Flip = window.Flip || {};
  window.Flip.music = { setMood, stop, init };
  init();
})();
