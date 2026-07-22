/**
 * Flip Mania Online — game/network bridge
 * ----------------------------------------------------------------
 * Turn ownership follows the room's ready order: only the player
 * whose account owns the current turn can roll dice on their device.
 * Whenever that player's action changes anything, their client sends
 * a state snapshot (and the raw event, so Host/Voice/Commentary/Audio
 * fire in sync too) over the room's `game_event` channel; everyone
 * else's board redraws to match. There is no server-side game logic -
 * the backend only relays what one client sends to the rest of the
 * room, same as it does for chat.
 */
(function () {
  "use strict";

  const state = {
    active: false,
    roomCode: null,
    myUserId: null,
    seats: [] // [{ userId, username }] in turn order
  };

  const rollBtn = document.getElementById("rollBtn");
  let broadcastTimer = null;

  function sanitize(value, seen) {
    seen = seen || new WeakSet();
    if (value === null || typeof value !== "object") return value;
    if (value instanceof Node) return undefined;
    if (seen.has(value)) return undefined;
    seen.add(value);
    if (Array.isArray(value)) return value.map(v => sanitize(v, seen));
    const out = {};
    Object.keys(value).forEach(key => {
      if (key === "tokenEl") return;
      const sanitized = sanitize(value[key], seen);
      if (sanitized !== undefined) out[key] = sanitized;
    });
    return out;
  }

  function isMyTurn() {
    if (!state.active) return false;
    return window.Flip.game.getCurrentTurnUserId() === state.myUserId;
  }

  function refreshRollGate() {
    if (!state.active) {
      rollBtn.classList.remove("not-your-turn");
      rollBtn.title = "";
      return;
    }
    const myTurn = isMyTurn();
    rollBtn.classList.toggle("not-your-turn", !myTurn);
    rollBtn.title = myTurn ? "" : "Waiting for the other player's turn";
  }

  // Block rolling on this device unless it's this account's turn. Runs in
  // the capture phase so it can stop script.js's own listener from firing.
  rollBtn.addEventListener(
    "click",
    event => {
      if (state.active && !isMyTurn()) {
        event.stopImmediatePropagation();
        event.preventDefault();
      }
    },
    true
  );

  function scheduleBroadcast() {
    if (!state.active || !isMyTurn()) return;
    clearTimeout(broadcastTimer);
    broadcastTimer = setTimeout(() => {
      window.Flip.ws.send("game_event", {
        channel: `room:${state.roomCode}`,
        kind: "state",
        snapshot: window.Flip.game.serializeState()
      });
    }, 120);
  }

  const FORWARDED_EVENTS = [
    "game:init", "turn:start", "dice:rollStart", "dice:rollResult", "portal:blocked",
    "key:collected", "card:drawn", "dungeon:enter", "dungeon:escape", "dungeon:fail",
    "player:frozen", "key:dropped", "duel:start", "duel:result", "key:stolen",
    "key:allTransferred", "player:escaped", "player:stuck", "keys:respawned"
  ];

  FORWARDED_EVENTS.forEach(eventName => {
    window.Flip.bus.on(eventName, payload => {
      if (!state.active || !isMyTurn()) return;
      window.Flip.ws.send("game_event", {
        channel: `room:${state.roomCode}`,
        kind: "bus",
        event: eventName,
        payload: sanitize(payload)
      });
      scheduleBroadcast();
    });
  });

  window.Flip.ws.on("game_event", data => {
    if (!state.active || !data || data.channel !== `room:${state.roomCode}`) return;
    if (data.kind === "bus") {
      window.Flip.bus.emit(data.event, data.payload || {});
    } else if (data.kind === "state") {
      window.Flip.game.applyRemoteState(data.snapshot);
    }
    refreshRollGate();
  });

  window.Flip.bus.on("turn:start", () => refreshRollGate());

  window.Flip.gameSync = {
    /** Starts a networked match. `seats` is the ready room members in the
     *  order they'll take turns; `myUserId` is this browser's account id. */
    start(roomCode, seats, myUserId) {
      state.active = true;
      state.roomCode = roomCode;
      state.seats = seats;
      state.myUserId = myUserId;

      const isHost = seats[0] && seats[0].userId === myUserId;
      // Only the first seat (room host) actually assigns identities to the
      // shared match state; everyone else just resizes their local board to
      // match and waits for the first "state" snapshot broadcast to fill it
      // in (positions, keys, names all ride along in that snapshot).
      if (isHost) {
        window.Flip.game.startOnlineMatch(seats);
        scheduleBroadcast();
      } else {
        document.getElementById("playerCount").value = String(seats.length);
        window.init();
      }
      refreshRollGate();
    },

    stop() {
      state.active = false;
      state.roomCode = null;
      state.seats = [];
      rollBtn.title = "";
    },

    isActive() {
      return state.active;
    },

    isMyTurn
  };
})();
