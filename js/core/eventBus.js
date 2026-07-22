/**
 * Flip Mania — Core Event Bus
 * ----------------------------------------------------------------
 * A tiny publish/subscribe system every module (Host, Commentary,
 * Voice, Music, Audio, Animation, Stats, Rivalry, Match Events...)
 * listens to or emits on. The core game engine (game.js) emits
 * events when something meaningful happens; every other system
 * reacts independently. This keeps modules decoupled: adding a new
 * module never requires editing existing ones.
 *
 * window.Flip.bus.on("key:collected", handler)
 * window.Flip.bus.emit("key:collected", { player })
 */
(function () {
  "use strict";

  function createEventBus() {
    const listeners = new Map();

    function on(eventName, handler) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(handler);
      return () => off(eventName, handler);
    }

    function off(eventName, handler) {
      const set = listeners.get(eventName);
      if (set) set.delete(handler);
    }

    function emit(eventName, payload = {}) {
      const set = listeners.get(eventName);
      if (!set || !set.size) return;
      // Snapshot so a handler unsubscribing mid-emit is safe.
      [...set].forEach(handler => {
        try {
          handler(payload, eventName);
        } catch (err) {
          console.error(`[Flip.bus] listener for "${eventName}" threw`, err);
        }
      });
    }

    function once(eventName, handler) {
      const unsubscribe = on(eventName, payload => {
        unsubscribe();
        handler(payload);
      });
      return unsubscribe;
    }

    return { on, off, emit, once };
  }

  window.Flip = window.Flip || {};
  window.Flip.bus = createEventBus();
})();
