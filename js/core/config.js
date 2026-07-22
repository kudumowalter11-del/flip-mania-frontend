/**
 * Flip Mania — Central Configuration
 * ----------------------------------------------------------------
 * Any tunable number/flag that new systems need lives here instead
 * of being hardcoded inside a module. Future content packs (new
 * voice packs, music packs, match personalities, events) register
 * themselves onto Flip.config rather than editing this file.
 */
(function () {
  "use strict";

  const config = {
    version: "2.0.0",

    // How long the host banner stays on screen per line (ms).
    hostLineDurationMs: 3200,
    // Minimum ms between two host lines so the banner isn't spammy.
    hostMinGapMs: 900,

    // Streak thresholds that the Director AI (commentary engine) watches for.
    commentary: {
      unluckyStreak: 3,      // failed rolls/challenges/flips in a row
      luckyStreak: 3,        // successful key/challenge events in a row
      nearVictoryKeys: 2,    // keys at which "one away" lines trigger
      comebackGapTurns: 6,   // turns behind before a comeback is flagged
      rivalryThreshold: 2    // interactions between the same 2 players to call it a rivalry
    },

    // Match personalities randomly chosen at the start of a match.
    // Modifiers are read by game.js hooks (see js/players/matchPersonality.js).
    personalities: {
      classic:  { label: "Classic Match",  zammerBonus: 0,    keyBonus: 0,    stealBonus: 0,   chaosEvents: 0 },
      chaos:    { label: "Chaos Match",    zammerBonus: 0,    keyBonus: 0,    stealBonus: 0,   chaosEvents: 2 },
      lucky:    { label: "Lucky Match",    zammerBonus: 0,    keyBonus: 0.15, stealBonus: 0,   chaosEvents: 0 },
      revenge:  { label: "Revenge Match",  zammerBonus: 0,    keyBonus: 0,    stealBonus: 0.2, chaosEvents: 0 },
      madness:  { label: "Madness Match",  zammerBonus: 0.1,  keyBonus: 0,    stealBonus: 0,   chaosEvents: 1 }
    },

    // Random mid-match board events, checked every full round.
    matchEvents: {
      checkEveryTurns: 6,
      chancePerCheck: 0.35
    },

    // Voice pack — swap this object (or add more under `packs`) to
    // change the host's voice without touching voice.js logic.
    voice: {
      enabled: true,
      rate: 1.02,
      pitch: 1.05,
      volume: 1,
      preferredNames: ["Google UK English Male", "Daniel", "Microsoft David", "Alex"]
    },

    audio: {
      musicEnabled: true,
      sfxEnabled: true,
      musicVolume: 0.35,
      sfxVolume: 0.6
    },

    subtitles: true,
    highContrast: false
  };

  window.Flip = window.Flip || {};
  window.Flip.config = config;
})();
