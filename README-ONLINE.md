# Flip Mania — Online mode & deployment

This frontend was originally a fully local, single-device pass-and-play
game (`index.html` / `script.js` / `js/*`) with no networking at all. It's
now also wired to the separate `flip-mania-backend` FastAPI/WebSocket
service, added under `js/online/`:

```
js/online/
  config.js      - backend URL config (edit before deploying)
  apiClient.js    - REST calls (auth, rooms, social, chat history, leaderboard)
  wsClient.js     - single WebSocket connection, auto-reconnect + heartbeat
  gameSync.js     - bridges the game's event bus to the room's WebSocket channel
  onlineUI.js     - the "Play Online" modal: auth, lobby, room, chat
```

Nothing in the original game engine was rewritten. `script.js` got one
small, additive change (a handful of read/write hooks exposed on
`window.Flip.game`) — local pass-and-play behaves exactly as before if
you never open "Play Online".

## What online mode actually does

- **Accounts, rooms, chat, leaderboard**: full REST + WebSocket wiring
  against every endpoint the backend exposes. Verified directly against a
  running instance of the backend (register/login/room create+join over
  REST; connect/subscribe/chat/presence/heartbeat over the WebSocket).
- **Live match sync**: when the room host starts a match, turn order
  follows the room's player list. **Each player rolls from their own
  device** — the client whose account owns the current turn is the only
  one whose Roll button is live. After every meaningful action (roll,
  card draw, dungeon challenge, key events, turn change, escape...), that
  player's client broadcasts the resulting board state to the room's
  WebSocket channel, and everyone else's board/HUD redraws to match. The
  same event also replays through the local event bus on every device, so
  host commentary, voice lines, and audio stay in sync too.

### The one real scope limit, stated plainly

There's no server-side game engine — the backend only relays whatever a
client sends to the rest of the room (this is by design; see its
`GAME_EVENT` docstring in `app/websocket/events.py`). That means:

- The game trusts whichever client currently owns the turn to report
  accurate results. Fine for a friendly game with people you invited into
  your room; not suitable as-is if you needed to defend against a
  deliberately modified client.
- If the acting player's device drops mid-turn before its state broadcast
  goes out, other players' boards simply wait at the last synced state
  until that player reconnects (the WebSocket client auto-reconnects and
  the room resubscribes automatically) or a new snapshot arrives.
- Matches are capped at 4 seats, matching the local game's existing
  player-count limit (2–4).

Building a fully server-authoritative version (dice rolls resolved on the
backend, move validation, anti-cheat) is a substantially larger project —
it would mean porting the game rules themselves into the backend. Worth
knowing that's a further step if this ever needs to support competitive
play with strangers.

## Deploying to Netlify

1. Edit `js/online/config.js` and set `PRODUCTION_API_BASE_URL` to your
   deployed Render backend's URL, e.g.:
   ```js
   const PRODUCTION_API_BASE_URL = "https://flip-mania-backend.onrender.com";
   ```
2. Push this folder to a Git repo, then in Netlify: **New site → Import
   an existing project**. `netlify.toml` in this folder already sets
   `publish = "."` — there's no build step, it's a static site.
3. On the backend (Render), set `CORS_ORIGINS` to your Netlify URL once
   you have it (e.g. `https://your-site.netlify.app`), or the browser
   will block the API calls.
4. Open the deployed site, click **Play Online**, register two accounts
   in two browser tabs (or two devices), create a room in one, join with
   the invite code in the other, both mark ready, and start the match.

## Local testing (both services on your machine)

```bash
# terminal 1 — backend
cd flip-mania-backend
uv sync   # or: pip install -r requirements.txt
cp .env.example .env   # defaults already point CORS at a local static server
uv run uvicorn app.main:app --reload --port 8000

# terminal 2 — frontend (any static file server works)
cd flip-mania-frontend
python3 -m http.server 5500
```

`js/online/config.js` already auto-detects `localhost`/`127.0.0.1` and
points at `http://127.0.0.1:8000` with no edits needed for local testing.

## Responsive design

The existing local game already had breakpoints at 1180px/820px for
tablet/phone. The new "Play Online" modal was built against the same
design tokens (`--gold`, `--panel`, `.btn`, `.modal-shell`) and adds its
own breakpoint at 640px (stacked forms, full-width buttons, scrollable
chat/room lists) so it's usable on a phone as well as a desktop.
