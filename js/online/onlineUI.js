/**
 * Flip Mania Online — UI layer
 * ----------------------------------------------------------------
 * Renders into #onlineModal (markup added in index.html). Talks to
 * the backend exclusively through window.Flip.api (REST) and
 * window.Flip.ws (WebSocket) - see apiClient.js / wsClient.js.
 */
(function () {
  "use strict";

  const api = window.Flip.api;
  const ws = window.Flip.ws;

  const root = document.getElementById("onlineModalBody");
  const modal = document.getElementById("onlineModal");
  const landing = document.getElementById("landing");
  const gameScreen = document.getElementById("gameScreen");

  let me = null; // { id, username, ... }
  let currentRoom = null; // last RoomOut from REST
  let roomMembers = new Map(); // user_id -> { username, is_spectator, is_ready, is_online }
  let publicRooms = [];
  let view = "auth"; // auth | lobby | room

  function h(strings, ...values) {
    return strings.reduce((out, s, i) => out + s + (values[i] !== undefined ? values[i] : ""), "");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = String(str);
    return div.innerHTML;
  }

  function render() {
    if (!api.isLoggedIn()) {
      view = "auth";
      renderAuth();
    } else if (view === "room" && currentRoom) {
      renderRoom();
    } else {
      view = "lobby";
      renderLobby();
    }
  }

  // ---------------------------------------------------------------- AUTH --
  function renderAuth() {
    root.innerHTML = h`
      <div class="online-tabs">
        <button class="online-tab active" data-auth-tab="login">Log In</button>
        <button class="online-tab" data-auth-tab="register">Register</button>
      </div>
      <div id="authError" class="online-error" hidden></div>
      <form id="loginForm" class="online-form">
        <label class="setting-row"><span>Username or email</span><input name="usernameOrEmail" required autocomplete="username"></label>
        <label class="setting-row"><span>Password</span><input name="password" type="password" required autocomplete="current-password"></label>
        <button class="btn primary wide" type="submit">Log In</button>
      </form>
      <form id="registerForm" class="online-form" hidden>
        <label class="setting-row"><span>Username</span><input name="username" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9_]+" autocomplete="username"></label>
        <label class="setting-row"><span>Email</span><input name="email" type="email" required autocomplete="email"></label>
        <label class="setting-row"><span>Password</span><input name="password" type="password" required minlength="8" autocomplete="new-password"></label>
        <button class="btn primary wide" type="submit">Create Account</button>
      </form>
    `;

    const errorBox = document.getElementById("authError");
    const showError = message => {
      errorBox.textContent = message;
      errorBox.hidden = false;
    };

    root.querySelectorAll("[data-auth-tab]").forEach(tab => {
      tab.addEventListener("click", () => {
        root.querySelectorAll("[data-auth-tab]").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById("loginForm").hidden = tab.dataset.authTab !== "login";
        document.getElementById("registerForm").hidden = tab.dataset.authTab !== "register";
        errorBox.hidden = true;
      });
    });

    document.getElementById("loginForm").addEventListener("submit", async event => {
      event.preventDefault();
      const form = new FormData(event.target);
      try {
        await api.login(form.get("usernameOrEmail"), form.get("password"));
        await afterLogin();
      } catch (err) {
        showError(err.message);
      }
    });

    document.getElementById("registerForm").addEventListener("submit", async event => {
      event.preventDefault();
      const form = new FormData(event.target);
      try {
        await api.register(form.get("username"), form.get("email"), form.get("password"));
        await api.login(form.get("username"), form.get("password"));
        await afterLogin();
      } catch (err) {
        showError(err.message);
      }
    });
  }

  async function afterLogin() {
    me = await api.me();
    ws.connect();
    view = "lobby";
    await loadLobby();
  }

  // --------------------------------------------------------------- LOBBY --
  async function loadLobby() {
    root.innerHTML = `<p class="online-loading">Loading lobby...</p>`;
    try {
      const [rooms, board] = await Promise.all([api.browseRooms(), api.leaderboard()]);
      publicRooms = rooms;
      renderLobby(board);
    } catch (err) {
      root.innerHTML = `<div class="online-error">${escapeHtml(err.message)}</div>`;
    }
  }

  function renderLobby(board) {
    root.innerHTML = h`
      <div class="online-account-row">
        <span>Playing as <strong>${escapeHtml(me.username)}</strong> · Rating ${me.rating}</span>
        <button class="btn ghost" id="logoutBtn">Log Out</button>
      </div>

      <div class="online-section">
        <h3>Create a room</h3>
        <form id="createRoomForm" class="online-inline-form">
          <input name="name" placeholder="Room name" required maxlength="64">
          <select name="max_players">
            <option value="2">2 players</option>
            <option value="3">3 players</option>
            <option value="4" selected>4 players</option>
          </select>
          <select name="visibility">
            <option value="public">Public</option>
            <option value="private">Private (invite code)</option>
          </select>
          <button class="btn primary" type="submit">Create</button>
        </form>
      </div>

      <div class="online-section">
        <h3>Join with a code</h3>
        <form id="joinCodeForm" class="online-inline-form">
          <input name="code" placeholder="Invite code" required maxlength="12" style="text-transform:uppercase">
          <button class="btn ghost" type="submit">Join</button>
        </form>
      </div>

      <div class="online-section">
        <h3>Public rooms</h3>
        <div id="publicRoomList" class="online-room-list">
          ${publicRooms.length ? publicRooms.map(roomRowHtml).join("") : '<p class="online-empty">No public rooms open right now — create one!</p>'}
        </div>
      </div>

      ${board ? h`
      <div class="online-section">
        <h3>Leaderboard</h3>
        <ol class="online-leaderboard">
          ${board.slice(0, 10).map(u => `<li><span>${escapeHtml(u.username)}</span><span>${u.rating}</span></li>`).join("")}
        </ol>
      </div>` : ""}
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
      ws.close();
      api.logout();
      me = null;
      render();
    });

    document.getElementById("createRoomForm").addEventListener("submit", async event => {
      event.preventDefault();
      const form = new FormData(event.target);
      try {
        const room = await api.createRoom({
          name: form.get("name"),
          max_players: Number(form.get("max_players")),
          visibility: form.get("visibility")
        });
        await enterRoom(room);
      } catch (err) {
        alert(err.message);
      }
    });

    document.getElementById("joinCodeForm").addEventListener("submit", async event => {
      event.preventDefault();
      const form = new FormData(event.target);
      try {
        const room = await api.joinRoom(form.get("code").trim().toUpperCase());
        await enterRoom(room);
      } catch (err) {
        alert(err.message);
      }
    });

    root.querySelectorAll("[data-join-room]").forEach(button => {
      button.addEventListener("click", async () => {
        try {
          const room = await api.joinRoom(button.dataset.joinRoom);
          await enterRoom(room);
        } catch (err) {
          alert(err.message);
        }
      });
    });
  }

  function roomRowHtml(room) {
    const count = room.members.filter(m => !m.is_spectator).length;
    return h`
      <div class="online-room-row">
        <div>
          <strong>${escapeHtml(room.name)}</strong>
          <span class="online-muted">${count}/${room.max_players} players · code ${room.code}</span>
        </div>
        <button class="btn ghost" data-join-room="${room.code}">Join</button>
      </div>
    `;
  }

  // ---------------------------------------------------------------- ROOM --
  async function enterRoom(room) {
    currentRoom = room;
    view = "room";
    roomMembers = new Map(room.members.map(m => [m.user.id, { ...m.user, is_spectator: m.is_spectator, is_ready: m.is_ready }]));
    ws.subscribe(`room:${room.code}`);
    try {
      const history = await api.roomHistory(room.code);
      renderRoom(history);
    } catch (err) {
      renderRoom([]);
    }
  }

  function renderRoom(chatHistory) {
    const isHost = currentRoom.host.id === me.id;
    const members = [...roomMembers.values()];
    const players = members.filter(m => !m.is_spectator);
    const allReady = players.length >= 2 && players.every(p => p.is_ready);

    root.innerHTML = h`
      <div class="online-account-row">
        <span>Room <strong>${escapeHtml(currentRoom.name)}</strong> · code <strong>${currentRoom.code}</strong></span>
        <button class="btn ghost" id="leaveRoomBtn">Leave</button>
      </div>

      <div class="online-room-members">
        ${members.map(m => h`
          <div class="online-member-row">
            <span>${m.is_online === false ? "○" : "●"} ${escapeHtml(m.username)}${m.id === currentRoom.host.id ? " (host)" : ""}${m.is_spectator ? " (spectating)" : ""}</span>
            <span>
              ${m.is_ready ? '<span class="online-ready-tag">Ready</span>' : ""}
              ${isHost && m.id !== me.id ? `<button class="icon-btn" data-kick="${m.id}">Kick</button>` : ""}
            </span>
          </div>
        `).join("")}
      </div>

      <div class="online-room-actions">
        <button class="btn ${roomMembers.get(me.id) && roomMembers.get(me.id).is_ready ? "primary" : "ghost"}" id="readyBtn">
          ${roomMembers.get(me.id) && roomMembers.get(me.id).is_ready ? "Ready ✓" : "Mark Ready"}
        </button>
        ${isHost ? `<button class="btn primary" id="startMatchBtn" ${allReady ? "" : "disabled"}>Start Match</button>` : ""}
      </div>
      ${isHost && !allReady ? '<p class="online-muted">Everyone (2+ players) must mark ready before you can start.</p>' : ""}

      <div class="online-section">
        <h3>Room chat</h3>
        <div id="roomChatLog" class="online-chat-log">
          ${(chatHistory || []).map(chatMessageHtml).join("")}
        </div>
        <form id="roomChatForm" class="online-inline-form">
          <input name="text" placeholder="Say something..." maxlength="1000" autocomplete="off">
          <button class="btn ghost" type="submit">Send</button>
        </form>
      </div>
    `;

    const chatLog = document.getElementById("roomChatLog");
    chatLog.scrollTop = chatLog.scrollHeight;

    document.getElementById("leaveRoomBtn").addEventListener("click", async () => {
      ws.unsubscribe(`room:${currentRoom.code}`);
      try {
        await api.leaveRoom(currentRoom.code);
      } catch (err) { /* already gone */ }
      currentRoom = null;
      view = "lobby";
      await loadLobby();
    });

    document.getElementById("readyBtn").addEventListener("click", () => {
      const mine = roomMembers.get(me.id);
      ws.send("ready_status", { channel: `room:${currentRoom.code}`, ready: !(mine && mine.is_ready) });
    });

    root.querySelectorAll("[data-kick]").forEach(button => {
      button.addEventListener("click", async () => {
        try {
          await api.kickMember(currentRoom.code, Number(button.dataset.kick));
        } catch (err) {
          alert(err.message);
        }
      });
    });

    const startBtn = document.getElementById("startMatchBtn");
    if (startBtn) {
      startBtn.addEventListener("click", () => startMatch(players));
    }

    document.getElementById("roomChatForm").addEventListener("submit", event => {
      event.preventDefault();
      const form = new FormData(event.target);
      const text = form.get("text").trim();
      if (!text) return;
      ws.send("chat_message", { channel: `room:${currentRoom.code}`, text });
      event.target.reset();
    });
  }

  function chatMessageHtml(msg) {
    return h`<p><strong>${escapeHtml(msg.sender.username)}:</strong> ${escapeHtml(msg.text)}</p>`;
  }

  function startMatch(players) {
    const seats = players.slice(0, 4).map(p => ({ userId: p.id, username: p.username }));
    closeDialogSafe(modal);
    landing.classList.add("hide");
    setTimeout(() => {
      landing.classList.remove("active");
      gameScreen.classList.add("active");
      window.Flip.gameSync.start(currentRoom.code, seats, me.id);
    }, 560);
    ws.send("game_event", { channel: `room:${currentRoom.code}`, kind: "match_start", seats });
  }

  function closeDialogSafe(dialog) {
    if (dialog && typeof dialog.close === "function" && dialog.open) dialog.close();
  }

  // ------------------------------------------------------------- WS EVENTS
  ws.on("room_state", data => {
    if (!currentRoom || data.code !== currentRoom.code) return;
    roomMembers = new Map(data.members.map(m => [m.id, m]));
    if (view === "room") renderRoom();
  });

  ws.on("player_joined", () => { if (currentRoom) refreshRoomFromRest(); });
  ws.on("player_left", data => {
    if (!currentRoom) return;
    roomMembers.delete(data.id);
    if (view === "room") renderRoom();
  });
  ws.on("ready_state_changed", data => {
    if (!currentRoom) return;
    const member = roomMembers.get(data.user_id);
    if (member) member.is_ready = data.is_ready;
    if (view === "room") renderRoom();
  });
  ws.on("kicked", () => {
    alert("You were removed from the room.");
    currentRoom = null;
    view = "lobby";
    loadLobby();
  });
  ws.on("banned", () => {
    alert("You were banned from that room.");
    currentRoom = null;
    view = "lobby";
    loadLobby();
  });
  ws.on("chat_message", data => {
    if (!currentRoom || data.channel_key !== currentRoom.code) return;
    const log = document.getElementById("roomChatLog");
    if (!log) return;
    log.insertAdjacentHTML("beforeend", chatMessageHtml(data));
    log.scrollTop = log.scrollHeight;
  });
  ws.on("game_event", data => {
    if (data && data.kind === "match_start" && currentRoom) {
      closeDialogSafe(modal);
      landing.classList.add("hide");
      setTimeout(() => {
        landing.classList.remove("active");
        gameScreen.classList.add("active");
        window.Flip.gameSync.start(currentRoom.code, data.seats, me.id);
      }, 560);
    }
  });

  async function refreshRoomFromRest() {
    try {
      const room = await api.getRoom(currentRoom.code);
      currentRoom = room;
      roomMembers = new Map(room.members.map(m => [m.user.id, { ...m.user, is_spectator: m.is_spectator, is_ready: m.is_ready }]));
      if (view === "room") renderRoom();
    } catch (err) { /* ignore transient failures */ }
  }

  // --------------------------------------------------------------- BOOTUP
  document.getElementById("onlineModal").addEventListener("close", () => { /* keep session alive in background */ });

  document.querySelectorAll('[data-open-modal="onlineModal"]').forEach(button => {
    button.addEventListener("click", async () => {
      if (!window.Flip.onlineConfig.isConfigured) {
        root.innerHTML = `<div class="online-error">Online play isn't configured yet. Edit js/online/config.js with your backend's URL, or run the backend locally.</div>`;
        return;
      }
      if (api.isLoggedIn() && !me) {
        try {
          me = await api.me();
          ws.connect();
          view = currentRoom ? "room" : "lobby";
          if (currentRoom) renderRoom(); else await loadLobby();
          return;
        } catch (err) {
          api.logout();
        }
      }
      render();
    });
  });
})();
