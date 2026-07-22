# TODO

Working straight through the original feature spec, in order. Checked items
are actually implemented and wired in; nothing is checked off on the basis
of "the config for it exists."

- [x] AI Game Host (TV-presenter announcements, large dialogue pools)
- [x] Dynamic commentary / Director AI (streaks, rivalry, revenge,
      comeback, dead-air, final round)
- [x] Friendly teasing (folded into `unluckyStreak` / `joke` lines in
      `dialoguePool.js` — could use a few more good-natured lines)
- [x] Voice system (SpeechSynthesis, subtitle fallback, swappable voice
      pack via config)
- [x] Sound effects (dice, cards, keys, portal, buttons, countdown,
      victory, challenges, notifications, screen shake thud)
- [x] Background music (adaptive mood crossfades)
- [x] Settings / accessibility panel (volume, toggles, high contrast,
      fullscreen)
- [ ] Suspense pacing before important reveals (slow-motion / dim /
      heartbeat before a Zammer card or portal check) — not built; the
      Host now announces "Let's see what destiny has prepared" but there
      is no visual/timing suspense beat yet
- [ ] Board animations (pulsing crystals, sparkling keys, rotating
      portal, drifting particles beyond the existing particle field,
      tile glow on landing)
- [ ] Cinematic camera (zoom/rotate on important moments, shake on
      dramatic events, slow motion)
- [ ] Extra turn "juice" (dice bounce physics, big-number particle burst,
      screen flash) beyond the current scramble + roll animation
- [ ] Match personalities (Chaos/Lucky/Revenge/Madness) actually changing
      match parameters — config exists in `Flip.config.personalities`,
      not yet read anywhere
- [ ] Random mid-match board events (portal shift, keys relocated, double
      roll round, chaos round, mystery turn) — thresholds exist in
      `Flip.config.matchEvents`, no trigger/effect logic yet
- [ ] Memorable victory sequence (board darkens, winner's token/crystal
      erupts with light, bigger fireworks) beyond the current
      `burstMagic()` particle burst
- [ ] Post-game stats & awards (luckiest player, most portals used, most
      challenges completed, biggest comeback, unluckiest player, fastest
      key collector) — would need per-player counters added to game
      state, currently not tracked
- [ ] Rivalry surfaced in the UI (currently internal to Commentary only)
- [ ] Countdown sequence before a match starts (dialogue line exists, no
      timer/UI)
- [ ] Networking / real multiplayer (currently hot-seat only, by design
      of the original game)
- [ ] Lazy-load / compress assets, verify 60fps on mobile (perf pass not
      done yet — current asset weight is modest, ~5MB of card art)

## Notes for whoever picks this up next

- All new modules only touch `Flip.bus` / `Flip.config` / the tiny
  `Flip.game` query API — don't reach into `script.js` internals directly
  from a new module; add an event emission point in `script.js` instead if
  something's missing.
- Dialogue pools live in one file (`js/host/dialoguePool.js`) — add new
  lines there, not scattered across modules.
- Netlify: this is a static folder, no build step. Previous deploy
  attempts were blocked by an MCP authorization issue during the build
  session — that's an account/connector auth problem, not a code problem.
