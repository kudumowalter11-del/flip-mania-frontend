/**
 * Flip Mania — AI Game Host
 * ----------------------------------------------------------------
 * This is the game's identity: instead of the UI just printing log
 * lines, the Host listens to the same event bus and speaks/announces
 * like a TV presenter. It doesn't decide *when* something dramatic
 * happened (that's Commentary/Director AI's job) — it just turns
 * events into announced lines, picked from the dialogue pool so
 * repeated games never sound the same.
 */
(function () {
  "use strict";

  let bannerEl = null;
  let bannerTimer = null;

  function ensureBanner() {
    if (bannerEl) return bannerEl;
    bannerEl = document.getElementById("hostBanner");
    return bannerEl;
  }

  function announce(poolName, data = {}) {
    const line = window.Flip.dialogue.pick(poolName, data);
    if (!line) return;
    showBanner(line);
    window.Flip.voice.say(line);
    return line;
  }

  // Layers a second, shorter line from a "flavor" pool (teasing, compliment,
  // congratulation, laugh) after the main announcement — this is what gives
  // the host a much bigger range of things to say without every event
  // needing its own dedicated dialogue pool. Chance-gated so it stays a
  // treat, not noise.
  function flavor(poolName, data = {}, chance = 0.4, delayMs = 1500) {
    if (Math.random() > chance) return;
    setTimeout(() => announce(poolName, data), delayMs);
  }

  function showBanner(line) {
    const el = ensureBanner();
    if (!el) return;
    el.textContent = line;
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("active", "pulse");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.remove("active"), window.Flip.config.hostLineDurationMs + 400);
  }

  function playerName(player) {
    return player && player.name ? player.name : "A player";
  }

  function wireEvents() {
    const bus = window.Flip.bus;

    bus.on("screen:landing", () => announce("welcome"));
    bus.on("game:countdown", () => announce("countdown"));
    bus.on("turn:start", ({ player }) => announce("turnStart", { player: playerName(player) }));
    bus.on("dice:rollStart", () => announce("diceRollStart"));
    bus.on("dice:rollResult", ({ total }) => {
      const player = window.Flip.game?.currentPlayerName?.() || "";
      if (total >= 10) {
        announce("diceHigh", { player });
        flavor("compliment", {}, 0.35);
      } else if (total <= 3) {
        announce("diceLow", { player });
        flavor("teasing", {}, 0.35);
      }
    });

    bus.on("key:collected", ({ player, keyCount }) => {
      if (keyCount === 1) announce("keyFirst", { player: playerName(player) });
      else if (keyCount === 2) announce("keySecond", { player: playerName(player) });
      else if (keyCount >= 3) announce("keyThird", { player: playerName(player) });
      flavor("congratulation", {}, 0.45);
    });

    bus.on("key:stolen", ({ winner, loser }) => {
      announce(Math.random() < 0.5 ? "keyStolenFromVictim" : "keyStolenWinner", {
        player: playerName(winner), target: playerName(loser)
      });
      flavor("laugh", {}, 0.3);
    });
    bus.on("key:allTransferred", ({ winner, loser }) => announce("keyStolenFromVictim", {
      player: playerName(winner), target: playerName(loser)
    }));
    bus.on("key:dropped", ({ player }) => announce("keyDropped", { player: playerName(player) }));
    bus.on("keys:respawned", () => announce("keysRespawned"));

    bus.on("card:drawn", ({ card }) => {
      announce("zammerDraw");
      setTimeout(() => {
        if (card?.type === "advantage") {
          announce("zammerAdvantage");
          flavor("compliment", {}, 0.3);
        } else if (card?.type === "disadvantage") {
          announce("zammerDisadvantage");
          flavor("laugh", {}, 0.35);
        } else if (card?.type === "challenge") {
          announce("zammerChallenge");
        }
      }, 1400);
    });

    bus.on("portal:blocked", ({ player }) => announce("portalBlocked", { player: playerName(player) }));
    bus.on("dungeon:enter", ({ player }) => announce("dungeonEnter", { player: playerName(player) }));
    bus.on("dungeon:escape", ({ player }) => {
      announce("dungeonEscape", { player: playerName(player) });
      flavor("congratulation", {}, 0.4);
    });
    bus.on("dungeon:fail", ({ player }) => {
      announce("dungeonFail", { player: playerName(player) });
      flavor("teasing", {}, 0.3);
    });

    bus.on("duel:result", ({ winner, loser }) => {
      announce("duelWin", { player: playerName(winner), target: playerName(loser) });
      flavor("congratulation", {}, 0.35);
    });
    bus.on("player:frozen", ({ by, target }) => announce("playerFrozen", { player: playerName(by), target: playerName(target) }));
    bus.on("player:stuck", ({ player }) => announce("playerStuck", { player: playerName(player) }));
    bus.on("match:event", () => announce("matchEvent"));
    bus.on("game:win", ({ player }) => {
      announce("victory", { player: playerName(player) });
      setTimeout(() => announce("congratulation"), 1800);
    });

    // Passed through directly by the Director AI (commentary.js) so
    // the host doesn't need to know detection logic.
    bus.on("director:say", ({ poolName, data }) => announce(poolName, data));
  }

  window.Flip = window.Flip || {};
  window.Flip.host = { announce };
  wireEvents();
})();
