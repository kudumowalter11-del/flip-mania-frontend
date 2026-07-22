/**
 * Flip Mania Online — connection config
 * ----------------------------------------------------------------
 * Edit PRODUCTION_API_BASE_URL below to point at your deployed
 * Render backend before publishing to Netlify (see README-ONLINE.md).
 * Local dev needs no edits: it auto-detects localhost and talks to
 * a backend running on 127.0.0.1:8000.
 */
(function () {
  "use strict";

  // <<< EDIT THIS before deploying to Netlify >>>
  // Your Render backend's HTTPS URL, no trailing slash.
  // Example: "https://flip-mania-backend.onrender.com"
  const PRODUCTION_API_BASE_URL = "https://YOUR-BACKEND.onrender.com";

  const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const apiBaseUrl = isLocal ? "http://127.0.0.1:8000" : PRODUCTION_API_BASE_URL;
  const wsBaseUrl = apiBaseUrl.replace(/^http/, "ws");

  const configuredForProduction = !isLocal && !apiBaseUrl.includes("YOUR-BACKEND");

  window.Flip = window.Flip || {};
  window.Flip.onlineConfig = {
    apiBaseUrl,
    wsBaseUrl,
    isLocal,
    isConfigured: isLocal || configuredForProduction
  };
})();
