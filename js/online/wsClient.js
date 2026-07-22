/**
 * Flip Mania Online — WebSocket client
 * ----------------------------------------------------------------
 * One socket per session, matching the backend's single-socket-per-
 * user design (see app/routers/ws.py). Emits everything it receives
 * onto its own tiny event bus so onlineUI.js / gameSync.js can react
 * without coupling to socket internals. Auto-reconnects with backoff
 * and a heartbeat ping every 25s.
 */
(function () {
  "use strict";

  function createWsClient() {
    const listeners = new Map();
    let socket = null;
    let heartbeatTimer = null;
    let reconnectTimer = null;
    let reconnectDelayMs = 1000;
    let manuallyClosed = false;
    let subscribedChannels = new Set();

    function on(type, handler) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(handler);
      return () => listeners.get(type).delete(handler);
    }

    function fire(type, data) {
      const set = listeners.get(type);
      if (set) set.forEach(handler => handler(data));
      const wildcard = listeners.get("*");
      if (wildcard) wildcard.forEach(handler => handler(type, data));
    }

    function connect() {
      manuallyClosed = false;
      const token = window.Flip.api.getAccessToken();
      if (!token) return;
      const url = `${window.Flip.onlineConfig.wsBaseUrl}/ws?token=${encodeURIComponent(token)}`;
      socket = new WebSocket(url);

      socket.addEventListener("open", () => {
        reconnectDelayMs = 1000;
        heartbeatTimer = setInterval(() => send("ping", {}), 25000);
        fire("_open", {});
      });

      socket.addEventListener("message", event => {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch (err) {
          return;
        }
        fire(message.type, message.data);
      });

      socket.addEventListener("close", () => {
        clearInterval(heartbeatTimer);
        fire("_close", {});
        if (!manuallyClosed) scheduleReconnect();
      });

      socket.addEventListener("error", () => {
        socket.close();
      });
    }

    function scheduleReconnect() {
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        reconnectDelayMs = Math.min(reconnectDelayMs * 1.6, 15000);
        connect();
      }, reconnectDelayMs);
    }

    function send(type, data) {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify({ type, data }));
      return true;
    }

    function subscribe(channel) {
      subscribedChannels.add(channel);
      send("subscribe", { channel });
    }

    function unsubscribe(channel) {
      subscribedChannels.delete(channel);
      send("unsubscribe", { channel });
    }

    function close() {
      manuallyClosed = true;
      clearTimeout(reconnectTimer);
      clearInterval(heartbeatTimer);
      if (socket) socket.close();
    }

    return { on, connect, send, subscribe, unsubscribe, close };
  }

  window.Flip = window.Flip || {};
  window.Flip.ws = createWsClient();
})();
