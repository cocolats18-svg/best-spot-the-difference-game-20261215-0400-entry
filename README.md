# Second Look Lagoon — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cocolats18-svg/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cocolats18-svg/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two postcards, almost twins. Click every place they disagree before the
tide-clock runs out.

## Play

Run `node serve.ts` and visit the printed local URL in a desktop browser
(the game is ES modules, so it needs that tiny local server rather than a
`file://` open). No network beyond localhost, no assets — every scene is
painted in code and every sound is synthesized with WebAudio.

- **4 hand-placed scenes** — Harbour Morning, Garden Picnic, Night Market and
  Alpine Cabin — each with 7–9 differences: recolours, vanishings, flips,
  growths and more.
- Click **either** picture; found differences get a red ring and tick on both.
- A big counter always shows how many differences **remain**.
- Wrong clicks cost 5 seconds and break your combo; streaks earn bonus points.
- **Hint (H)** pulses around a hidden difference for 60 points.
  **Pause (P)**, **Restart (R)**, **1–4** pick a scene, **Enter** advances.
- Finish a scene for a time-and-hints bonus; clear all four to become
  Lagoon Master. Your best total is kept in localStorage.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/`)
  - `src/scenes.js` — scene and difference data
  - `src/draw.js` — canvas painters for every prop
  - `src/main.js` — game state, input, HUD, screenshot staging (`?shot=`)
  - `src/audio.js` — WebAudio chimes
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for `game/`
- `screenshots/` — 1-start, 2-play, 3-end (1280×800 renders of the game)

MIT licensed — see `LICENSE`.
