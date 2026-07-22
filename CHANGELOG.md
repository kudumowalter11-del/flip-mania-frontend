# Changelog

All notable changes to Flip Mania are documented here.

## [Unreleased]

### Added (QA / production build pass)
- New `dist/` folder — the actual thing to deploy to Netlify. Minified
  JS (via terser) and CSS (via clean-css), pointing at the same
  optimized `assets/`. Source files at the project root are unchanged
  and stay human-editable.
- Verified with a real headless Chromium (Playwright), not just static
  analysis: loaded the game, played through several turns on both a
  1400×900 desktop viewport and a 390×844 mobile viewport (touch
  events), and confirmed zero console errors, zero page errors, and
  zero failed network requests in both the source and the minified
  `dist/` build.
- Confirmed full keyboard operability: Tab reaches the Play button,
  Enter starts the match, Tab reaches Roll Dice, Space rolls it — all
  without a mouse.
- Confirmed mobile responsiveness: correct `viewport` meta tag, 0px of
  horizontal overflow at 390px width, and touch-target sizes (e.g. Roll
  Dice at 337×49px) comfortably above the ~44px minimum.
- Cross-checked every `assets/...` reference in `index.html`,
  `style.css`, and every `.js` file (source and minified) against the
  files actually on disk — no broken or case-mismatched paths.

### Image optimization
- `logo.png`: 2.19 MB → 74 KB (resized from 1536×1024 to 512px wide —
  it only ever renders at 166px — then re-encoded).
- 5 token PNGs: ~310-336 KB each → ~96-114 KB each (resized from
  ~420-600px to 240px wide — tokens render at a max of 62px on screen).
- `board.png`, `portal.png`, `key.png`, and all 30 Zammer card PNGs:
  re-encoded losslessly in place (same pixels, smaller file) via
  Pillow's PNG optimizer, no resize since they were already close to
  their display resolution.
- Total `assets/` folder: 5.1 MB → 1.9 MB (63% smaller). Full `dist/`
  production build (minified code + optimized assets): 2.1 MB.
- Visually spot-checked the logo and a token after resizing — no
  visible quality loss at their actual on-screen size.

### Added (Host/Commentary/Music, previous pass)
- Wired the previously-built (but unused) `js/` module system into
  `index.html` and `script.js`. The Host, Voice, Audio, and Music systems
  now actually run during a game instead of sitting disconnected.
- `js/commentary/commentary.js` — the Director AI (streaks, rivalry,
  revenge, comebacks, dead-air detection, final-round tension).
- `emit()` helper and ~20 event emission points added throughout
  `script.js` so every module can react without touching game engine
  internals.
- `window.Flip.game` read-only API, Host banner/subtitle DOM + CSS,
  expanded settings modal (music/SFX/voice/subtitle/contrast/fullscreen).
- Shuffle-bag dialogue picker (no repeats until a pool is exhausted),
  `teasing`/`compliment`/`congratulation`/`laugh`/`joke` flavor pools
  layered onto event announcements, and a 60-second music mood-variant
  rotation so a long stretch in one mood doesn't loop identically.
- `PROJECT_ROADMAP.md`, `CHANGELOG.md`, `TODO.md`.

### Changed
- `sendToDungeon()` now accepts an optional `by` (aggressor) parameter so
  Commentary can attribute a dungeon-send to the player who caused it,
  for rivalry tracking. Existing self-inflicted calls are unaffected.

### Known non-issues found during QA (intentionally not "fixed")
- `assets/yellow-token.png` and `assets/zammer/back.png` exist but
  aren't referenced by anything — harmless leftover files, not broken
  references (nothing points at them, so nothing is missing).
- No audio *files* exist or are shipped — voice, SFX, and music are all
  synthesized live via SpeechSynthesis/Web Audio, so there is nothing
  to "compress"; this is a deliberate zero-asset-weight design, not an
  oversight.
- A handful of decorative full-bleed background elements (particle
  layers) extend a few px past the viewport edge by design; a parent
  `overflow: hidden` clips them, so there is no actual scrollbar
  (confirmed: 0px measured horizontal overflow at both 1400px and
  390px widths).

### Fixed
- Nothing gameplay-breaking was found. This pass is optimization and
  verification on top of an engine that was already working.

