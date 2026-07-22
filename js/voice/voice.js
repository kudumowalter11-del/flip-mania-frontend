/**
 * Flip Mania — Voice Announcement System
 * ----------------------------------------------------------------
 * Uses the browser's built-in SpeechSynthesis API so the host can
 * actually speak without shipping any audio files. Lines are queued
 * so overlapping events don't talk over each other. To ship a
 * different "voice pack" later, just change Flip.config.voice
 * (rate/pitch/preferredNames) — this module needs no edits.
 */
(function () {
  "use strict";

  const queue = [];
  let speaking = false;
  let cachedVoice = null;
  let subtitleEl = null;

  function supported() {
    return "speechSynthesis" in window;
  }

  function pickVoice() {
    if (cachedVoice) return cachedVoice;
    if (!supported()) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const preferred = window.Flip.config.voice.preferredNames;
    cachedVoice = voices.find(v => preferred.includes(v.name))
      || voices.find(v => /en(-|_)?(US|GB)?/i.test(v.lang))
      || voices[0];
    return cachedVoice;
  }

  if (supported()) {
    window.speechSynthesis.onvoiceschanged = () => { cachedVoice = null; };
  }

  function ensureSubtitleEl() {
    if (subtitleEl) return subtitleEl;
    subtitleEl = document.getElementById("hostSubtitles");
    return subtitleEl;
  }

  function showSubtitle(text) {
    const cfg = window.Flip.config;
    if (!cfg.subtitles) return;
    const el = ensureSubtitleEl();
    if (!el) return;
    el.textContent = text;
    el.classList.add("active");
    clearTimeout(showSubtitle._timer);
    showSubtitle._timer = setTimeout(() => el.classList.remove("active"), cfg.hostLineDurationMs);
  }

  function speakNext() {
    if (speaking || !queue.length) return;
    const line = queue.shift();
    showSubtitle(line);

    if (!window.Flip.config.voice.enabled || !supported()) {
      // Voice off (or unsupported) — subtitle already shown, just pace the queue.
      setTimeout(speakNext, window.Flip.config.hostLineDurationMs * 0.6);
      return;
    }

    speaking = true;
    const utterance = new SpeechSynthesisUtterance(line);
    const cfg = window.Flip.config.voice;
    utterance.rate = cfg.rate;
    utterance.pitch = cfg.pitch;
    utterance.volume = cfg.volume;
    const voice = pickVoice();
    if (voice) utterance.voice = voice;

    const finish = () => {
      speaking = false;
      setTimeout(speakNext, window.Flip.config.hostMinGapMs);
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  }

  function say(line) {
    if (!line) return;
    queue.push(line);
    if (queue.length > 4) queue.splice(0, queue.length - 4); // avoid a huge backlog
    speakNext();
  }

  function stopAll() {
    queue.length = 0;
    if (supported()) window.speechSynthesis.cancel();
    speaking = false;
  }

  window.Flip = window.Flip || {};
  window.Flip.voice = { say, stopAll };
})();
