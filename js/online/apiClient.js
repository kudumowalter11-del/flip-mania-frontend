/**
 * Flip Mania Online — REST API client
 * ----------------------------------------------------------------
 * Thin wrapper around fetch() for every backend REST endpoint, plus
 * token storage (localStorage) and transparent access-token refresh
 * on a 401.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "flipmania.online.tokens";

  function loadTokens() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch (err) {
      return null;
    }
  }

  function saveTokens(tokens) {
    if (tokens) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  let tokens = loadTokens();

  function baseUrl() {
    return window.Flip.onlineConfig.apiBaseUrl;
  }

  async function raw(method, path, body, { auth = false, retried = false } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (auth && tokens && tokens.access_token) {
      headers.Authorization = `Bearer ${tokens.access_token}`;
    }
    let response;
    try {
      response = await fetch(`${baseUrl()}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    } catch (err) {
      throw new ApiError(0, "Couldn't reach the Flip Mania server. Check your connection and try again.");
    }

    if (response.status === 401 && auth && !retried && tokens && tokens.refresh_token) {
      const refreshed = await tryRefresh();
      if (refreshed) return raw(method, path, body, { auth, retried: true });
    }

    if (response.status === 204) return null;

    let payload = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (err) {
        payload = text;
      }
    }

    if (!response.ok) {
      const message = (payload && payload.detail) || `Request failed (${response.status})`;
      throw new ApiError(response.status, typeof message === "string" ? message : JSON.stringify(message));
    }

    return payload;
  }

  class ApiError extends Error {
    constructor(status, message) {
      super(message);
      this.status = status;
    }
  }

  async function tryRefresh() {
    try {
      const result = await raw("POST", "/auth/refresh", { refresh_token: tokens.refresh_token }, { auth: false });
      tokens = result;
      saveTokens(tokens);
      return true;
    } catch (err) {
      tokens = null;
      saveTokens(null);
      return false;
    }
  }

  const api = {
    ApiError,

    isLoggedIn() {
      return !!(tokens && tokens.access_token);
    },

    logout() {
      tokens = null;
      saveTokens(null);
    },

    // --- auth ---
    async register(username, email, password) {
      return raw("POST", "/auth/register", { username, email, password });
    },
    async login(usernameOrEmail, password) {
      tokens = await raw("POST", "/auth/login", { username_or_email: usernameOrEmail, password });
      saveTokens(tokens);
      return tokens;
    },
    getAccessToken() {
      return tokens ? tokens.access_token : null;
    },

    // --- users ---
    async me() {
      return raw("GET", "/users/me", undefined, { auth: true });
    },
    async updateProfile(data) {
      return raw("PATCH", "/users/me", data, { auth: true });
    },
    async publicProfile(username) {
      return raw("GET", `/users/${encodeURIComponent(username)}`, undefined, { auth: true });
    },

    // --- rooms ---
    async createRoom(data) {
      return raw("POST", "/rooms", data, { auth: true });
    },
    async browseRooms() {
      return raw("GET", "/rooms", undefined, { auth: true });
    },
    async getRoom(code) {
      return raw("GET", `/rooms/${encodeURIComponent(code)}`, undefined, { auth: true });
    },
    async joinRoom(code, asSpectator = false) {
      return raw("POST", "/rooms/join", { code, as_spectator: asSpectator }, { auth: true });
    },
    async leaveRoom(code) {
      return raw("POST", `/rooms/${encodeURIComponent(code)}/leave`, undefined, { auth: true });
    },
    async kickMember(code, userId) {
      return raw("POST", `/rooms/${encodeURIComponent(code)}/kick`, { user_id: userId }, { auth: true });
    },
    async banMember(code, userId) {
      return raw("POST", `/rooms/${encodeURIComponent(code)}/ban`, { user_id: userId }, { auth: true });
    },
    async transferOwnership(code, newHostId) {
      return raw("POST", `/rooms/${encodeURIComponent(code)}/transfer-ownership`, { new_host_id: newHostId }, { auth: true });
    },

    // --- social ---
    async listFriends() {
      return raw("GET", "/social/friends", undefined, { auth: true });
    },
    async sendFriendRequest(username) {
      return raw("POST", "/social/friends/request", { username }, { auth: true });
    },
    async respondFriendRequest(friendshipId, accept) {
      return raw("POST", `/social/friends/${friendshipId}/${accept ? "accept" : "decline"}`, undefined, { auth: true });
    },

    // --- chat history ---
    async roomHistory(code) {
      return raw("GET", `/chat/room/${encodeURIComponent(code)}/messages`, undefined, { auth: true });
    },
    async globalHistory() {
      return raw("GET", "/chat/global/messages", undefined, { auth: true });
    },

    // --- leaderboard ---
    async leaderboard(country) {
      const query = country ? `?country=${encodeURIComponent(country)}` : "";
      return raw("GET", `/leaderboard${query}`, undefined, { auth: false });
    },
    async friendsLeaderboard() {
      return raw("GET", "/leaderboard/friends", undefined, { auth: true });
    },
    async onlineByCountry() {
      return raw("GET", "/presence/online-by-country", undefined, { auth: false });
    }
  };

  window.Flip = window.Flip || {};
  window.Flip.api = api;
})();
