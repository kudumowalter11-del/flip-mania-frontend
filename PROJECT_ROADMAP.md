# Flip Mania — Project Roadmap

Flip Mania is being transformed from a solid, working board game into a
"live TV game show" party experience: an AI Game Host, dynamic commentary,
adaptive music, and a board that feels alive — without rewriting the
existing game engine underneath it.

This roadmap is honest about what's actually done vs. planned. If a box is
unchecked, it does not exist yet in the code, no matter how it might read
elsewhere.

## How the game is deployed

Flip Mania is a static site (`index.html` + `style.css` + `script.js` +
`js/*` modules + `assets/`) with no build step and no server. It can be
deployed to Netlify by pointing it at this folder as the publish directory.

## Architecture

```
index.html        Screens, modals, and the DOM the modules attach to
style.css          All visual styling, including new Host/settings UI
script.js          The core game engine (board, dice, cards, dungeon,
                    duels, win condition) — emits events, doesn't know
                    about the Host/Commentary/Audio/Music systems at all
js/core/
  eventBus.js       Tiny pub/sub bus every module talks over
  config.js         Every tunable number/flag (thresholds, voice, audio)
js/host/
  dialoguePool.js   Large line pools per situation, anti-repeat picker
  host.js           Turns bus events into a spoken/banner announcement
js/commentary/
  commentary.js     "Director AI" — watches events, detects streaks,
                    rivalries, revenge, comebacks, dead air, final round
js/voice/
  voice.js          SpeechSynthesis wrapper + subtitle display
js/audio/
  audio.js          Web Audio API sound effects (no audio files shipped)
js/music/
  music.js          Adaptive mood-based music, also Web Audio synthesized
js/settings/
  settings.js        Persisted settings (localStorage) + accessibility
```

Every module only depends on `Flip.bus`, `Flip.config`, and (for
Commentary) a couple of read-only `Flip.game` query functions exposed by
script.js. None of them reach into script.js internals directly, so new
modules (Animation, Camera, Match Events, Stats, Rivalry UI, Networking)
can be added the same way without editing existing files.

## Completed

- [x] Core game engine unchanged and fully playable (board, dice, 30-card
      Zammer deck, dungeon bottle-flip challenge, player collisions,
      escape/stuck conditions) — nothing here was rewritten
- [x] Modular event bus (`Flip.bus`) wired through the whole game engine:
      turn start, dice rolls, key collection/theft/drop/respawn, Zammer
      draws, portal, dungeon enter/escape/fail, duels, freeze, stuck,
      escape, win
- [x] AI Game Host: TV-presenter-style announcements for every major
      event, picked from large per-situation dialogue pools with
      anti-repeat logic so lines don't feel scripted
- [x] Director AI / Commentary engine: detects lucky/unlucky streaks,
      rivalries between two players, revenge plays, comebacks, a "keys
      are hiding" dead-air callout, and a final-round tension line
- [x] Voice system via the browser's SpeechSynthesis API — no audio
      files, works everywhere, swappable "voice pack" via config
      (rate/pitch/preferred voice names)
- [x] Full sound effect set (dice, cards, keys, portal, buttons,
      countdown, victory, challenges, notifications) synthesized live
      with the Web Audio API
- [x] Adaptive background music with mood crossfades (lobby, gameplay,
      suspense, near-victory, challenge, victory, results)
- [x] Settings & accessibility: music/SFX/voice/subtitle toggles, volume
      sliders, high-contrast mode, fullscreen toggle — all persisted
- [x] Subtitles for every Host line (for players with sound off)

## In progress / planned next

- [ ] Match personalities (Chaos / Lucky / Revenge / Madness) — config
      objects already exist in `Flip.config.personalities`; game.js does
      not yet read them or select one per match
- [ ] Random mid-match board events (portal shift, keys relocated, double
      roll round, etc.) — thresholds exist in `Flip.config.matchEvents`,
      no trigger logic yet
- [ ] Cinematic camera (zoom/rotate/shake on key moments)
- [ ] Living board animations (pulsing crystals, drifting particles beyond
      the current particle field, glowing tiles on landing)
- [ ] Post-game statistics & awards screen (luckiest player, most portals
      used, biggest comeback, etc.)
- [ ] Rivalry indicator in the HUD (currently tracked internally by
      Commentary but not surfaced visually)
- [ ] Countdown sequence before each match (dialogue pool line exists,
      no UI/timer built yet)
- [ ] Networking / true multiplayer (currently hot-seat only)

## Known limitations to be upfront about

- Every "escaped" player currently triggers the escape modal; only the
  **first** escape fires the full `game:win` victory fanfare/host line —
  later escapes are logged as `player:escaped` with no distinct
  celebration yet.
- Match personalities and mid-match events are configured but inert —
  they don't change gameplay yet.
- Voice/SFX/music are all synthesized in-browser (no external audio
  assets), by design, since this sandbox has no access to license
  royalty-free audio CDNs. This keeps the game dependency-free and
  instantly deployable, at the cost of true "produced" sound.
