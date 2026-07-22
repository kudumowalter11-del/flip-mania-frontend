/**
 * Flip Mania — Director AI / Commentary Engine
 * ----------------------------------------------------------------
 * The Host (host.js) only knows how to turn a single event into a
 * spoken line. This module is the "Director": it watches the whole
 * match unfold over the event bus, keeps lightweight state (streaks,
 * rivalries, key-drought timers, leader history), and decides when
 * something is actually commentary-worthy — then asks the Host to
 * say it via `director:say`. Host and Voice never need to know any
 * of this detection logic, so new detectors can be added here alone.
 */
(function () {
  "use strict";

  let turnCounter = 0;
  let turnsSinceLastKey = 0;
  let turnsSinceLastDirectorLine = 0;
  const streaks = new Map();       // playerId -> { type: 'lucky'|'unlucky', count }
  const rivalry = new Map();       // "a-b" -> count of adverse interactions
  const lastAggressorAgainst = new Map(); // targetId -> aggressorId (most recent)
  const rivalryAnnounced = new Set();
  const keyHistory = new Map();    // playerId -> highest keys ever seen (for comeback detection)
  const comebackAnnounced = new Set();
  let finalRoundAnnounced = false;

  function reset() {
    turnCounter = 0;
    turnsSinceLastKey = 0;
    turnsSinceLastDirectorLine = 0;
    streaks.clear();
    rivalry.clear();
    lastAggressorAgainst.clear();
    rivalryAnnounced.clear();
    keyHistory.clear();
    comebackAnnounced.clear();
    finalRoundAnnounced = false;
  }

  function say(poolName, data) {
    // Cheap rate-limit so the Director never talks over itself/Host.
    turnsSinceLastDirectorLine = 0;
    window.Flip.bus.emit("director:say", { poolName, data });
  }

  function pairKey(idA, idB) {
    return idA < idB ? `${idA}-${idB}` : `${idB}-${idA}`;
  }

  function recordStreak(playerId, playerName, outcome) {
    const cfg = window.Flip.config.commentary;
    const entry = streaks.get(playerId) || { type: null, count: 0 };
    if (entry.type === outcome) {
      entry.count += 1;
    } else {
      entry.type = outcome;
      entry.count = 1;
    }
    streaks.set(playerId, entry);

    const threshold = outcome === "lucky" ? cfg.luckyStreak : cfg.unluckyStreak;
    if (entry.count === threshold) {
      say(outcome === "lucky" ? "luckyStreak" : "unluckyStreak", { player: playerName });
      if (Math.random() < 0.4) {
        setTimeout(() => say(outcome === "lucky" ? "compliment" : "teasing", {}), 1700);
      }
      entry.count = 0; // avoid re-firing every single subsequent success/fail
    }
  }

  function recordRivalry(aggressor, target) {
    if (!aggressor || !target || aggressor.id === target.id) return;
    const cfg = window.Flip.config.commentary;
    const key = pairKey(aggressor.id, target.id);
    const count = (rivalry.get(key) || 0) + 1;
    rivalry.set(key, count);

    const priorAggressorAgainstMe = lastAggressorAgainst.get(aggressor.id);
    if (priorAggressorAgainstMe === target.id) {
      say("revengeServed", { player: aggressor.name, target: target.name });
    }
    lastAggressorAgainst.set(target.id, aggressor.id);

    if (count >= cfg.rivalryThreshold && !rivalryAnnounced.has(key)) {
      rivalryAnnounced.add(key);
      say("rivalryFormed", { player: aggressor.name, target: target.name });
    } else if (count > cfg.rivalryThreshold && count % cfg.rivalryThreshold === 0) {
      // Rivalry keeps escalating — allow a fresh callout every threshold hits.
      say("rivalryFormed", { player: aggressor.name, target: target.name });
    }
  }

  function checkComeback(player) {
    const cfg = window.Flip.config.commentary;
    if (!player || comebackAnnounced.has(player.id)) return;

    const others = window.Flip.game?.activePlayers?.() || [];
    const leaderKeys = Math.max(0, ...others.filter(p => p.id !== player.id).map(p => p.keys));
    const prevBest = keyHistory.get(player.id) || 0;

    // Player was trailing by 2+ keys at some point and has now caught up or overtaken.
    const wasTrailing = prevBest <= leaderKeys - 2;
    const nowCaughtUp = player.keys >= leaderKeys;
    if (wasTrailing && nowCaughtUp && player.keys > 0) {
      comebackAnnounced.add(player.id);
      say("comeback", { player: player.name });
    }
  }

  function updateKeyHistory(player) {
    const best = keyHistory.get(player.id) || 0;
    if (player.keys > best) keyHistory.set(player.id, player.keys);
  }

  function checkFinalRound() {
    if (finalRoundAnnounced) return;
    const players = window.Flip.game?.activePlayers?.() || [];
    if (players.some(p => p.keys >= 2)) {
      finalRoundAnnounced = true;
      say("finalRound", {});
    }
  }

  function checkKeysHiding() {
    const players = window.Flip.game?.activePlayers?.() || [];
    const threshold = Math.max(6, players.length * 3);
    if (turnsSinceLastKey === threshold) {
      say("keysHiding", {});
    }
  }

  function maybeJoke() {
    // Sparse idle filler — only when nothing else has been said in a while.
    if (turnsSinceLastDirectorLine > 5 && Math.random() < 0.14) {
      say(Math.random() < 0.5 ? "joke" : "laugh", {});
    }
  }

  function wireEvents() {
    const bus = window.Flip.bus;

    bus.on("game:init", reset);

    bus.on("turn:start", () => {
      turnCounter += 1;
      turnsSinceLastKey += 1;
      turnsSinceLastDirectorLine += 1;
      checkKeysHiding();
      checkFinalRound();
      maybeJoke();
    });

    bus.on("key:collected", ({ player }) => {
      if (!player) return;
      turnsSinceLastKey = 0;
      recordStreak(player.id, player.name, "lucky");
      updateKeyHistory(player);
      checkComeback(player);
    });

    bus.on("key:stolen", ({ winner, loser }) => {
      if (winner) recordStreak(winner.id, winner.name, "lucky");
      if (loser) recordStreak(loser.id, loser.name, "unlucky");
      recordRivalry(winner, loser);
      if (winner) updateKeyHistory(winner);
      if (winner) checkComeback(winner);
    });

    bus.on("key:allTransferred", ({ winner, loser }) => {
      recordRivalry(winner, loser);
      if (winner) checkComeback(winner);
    });

    bus.on("duel:result", ({ winner, loser }) => {
      if (winner) recordStreak(winner.id, winner.name, "lucky");
      if (loser) recordStreak(loser.id, loser.name, "unlucky");
      recordRivalry(winner, loser);
    });

    bus.on("dungeon:escape", ({ player }) => player && recordStreak(player.id, player.name, "lucky"));
    bus.on("dungeon:fail", ({ player }) => player && recordStreak(player.id, player.name, "unlucky"));
    bus.on("dungeon:enter", ({ player, by }) => {
      if (by) recordRivalry(by, player);
    });
    bus.on("player:frozen", ({ by, target }) => recordRivalry(by, target));
  }

  window.Flip = window.Flip || {};
  window.Flip.commentary = { reset };
  wireEvents();
})();
