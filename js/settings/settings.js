/**
 * Flip Mania — Settings & Accessibility
 * ----------------------------------------------------------------
 * Persists user preferences (music/voice/subtitles/contrast/fullscreen)
 * to localStorage and applies them to Flip.config on load. Emits
 * "settings:changed" so Audio/Voice/Music/Host modules can react
 * live without a page reload.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "flipmania.settings.v1";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  function save(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable — settings simply won't persist */
    }
  }

  function applyToConfig(saved) {
    const cfg = window.Flip.config;
    if (typeof saved.musicEnabled === "boolean") cfg.audio.musicEnabled = saved.musicEnabled;
    if (typeof saved.sfxEnabled === "boolean") cfg.audio.sfxEnabled = saved.sfxEnabled;
    if (typeof saved.voiceEnabled === "boolean") cfg.voice.enabled = saved.voiceEnabled;
    if (typeof saved.subtitles === "boolean") cfg.subtitles = saved.subtitles;
    if (typeof saved.highContrast === "boolean") cfg.highContrast = saved.highContrast;
    if (typeof saved.musicVolume === "number") cfg.audio.musicVolume = saved.musicVolume;
    if (typeof saved.sfxVolume === "number") cfg.audio.sfxVolume = saved.sfxVolume;
  }

  function currentSnapshot() {
    const cfg = window.Flip.config;
    return {
      musicEnabled: cfg.audio.musicEnabled,
      sfxEnabled: cfg.audio.sfxEnabled,
      voiceEnabled: cfg.voice.enabled,
      subtitles: cfg.subtitles,
      highContrast: cfg.highContrast,
      musicVolume: cfg.audio.musicVolume,
      sfxVolume: cfg.audio.sfxVolume
    };
  }

  function set(partial) {
    Object.assign(window.Flip.config.audio, {
      musicEnabled: partial.musicEnabled ?? window.Flip.config.audio.musicEnabled,
      sfxEnabled: partial.sfxEnabled ?? window.Flip.config.audio.sfxEnabled,
      musicVolume: partial.musicVolume ?? window.Flip.config.audio.musicVolume,
      sfxVolume: partial.sfxVolume ?? window.Flip.config.audio.sfxVolume
    });
    if (typeof partial.voiceEnabled === "boolean") window.Flip.config.voice.enabled = partial.voiceEnabled;
    if (typeof partial.subtitles === "boolean") window.Flip.config.subtitles = partial.subtitles;
    if (typeof partial.highContrast === "boolean") window.Flip.config.highContrast = partial.highContrast;

    document.documentElement.classList.toggle("high-contrast", !!window.Flip.config.highContrast);
    save(currentSnapshot());
    window.Flip.bus.emit("settings:changed", currentSnapshot());
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function init() {
    applyToConfig(load());
    document.documentElement.classList.toggle("high-contrast", !!window.Flip.config.highContrast);

    document.addEventListener("DOMContentLoaded", wireUi);
    if (document.readyState !== "loading") wireUi();
  }

  function wireUi() {
    const musicToggle = document.getElementById("musicToggle");
    const sfxToggle = document.getElementById("sfxToggle");
    const voiceToggle = document.getElementById("voiceToggle");
    const subtitleToggle = document.getElementById("subtitleToggle");
    const contrastToggle = document.getElementById("contrastToggle");
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    const musicVolume = document.getElementById("musicVolume");
    const sfxVolume = document.getElementById("sfxVolume");

    const snap = currentSnapshot();
    if (musicToggle) musicToggle.checked = snap.musicEnabled;
    if (sfxToggle) sfxToggle.checked = snap.sfxEnabled;
    if (voiceToggle) voiceToggle.checked = snap.voiceEnabled;
    if (subtitleToggle) subtitleToggle.checked = snap.subtitles;
    if (contrastToggle) contrastToggle.checked = snap.highContrast;
    if (musicVolume) musicVolume.value = String(snap.musicVolume);
    if (sfxVolume) sfxVolume.value = String(snap.sfxVolume);

    musicToggle?.addEventListener("change", () => set({ musicEnabled: musicToggle.checked }));
    sfxToggle?.addEventListener("change", () => set({ sfxEnabled: sfxToggle.checked }));
    voiceToggle?.addEventListener("change", () => set({ voiceEnabled: voiceToggle.checked }));
    subtitleToggle?.addEventListener("change", () => set({ subtitles: subtitleToggle.checked }));
    contrastToggle?.addEventListener("change", () => set({ highContrast: contrastToggle.checked }));
    musicVolume?.addEventListener("input", () => set({ musicVolume: Number(musicVolume.value) }));
    sfxVolume?.addEventListener("input", () => set({ sfxVolume: Number(sfxVolume.value) }));
    fullscreenBtn?.addEventListener("click", toggleFullscreen);
  }

  window.Flip = window.Flip || {};
  window.Flip.settings = { init, set, currentSnapshot };
  init();
})();
