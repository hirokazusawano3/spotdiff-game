[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hirokazusawano3/spotdiff-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hirokazusawano3/spotdiff-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# TWINLIGHT — the living spot-the-difference expedition

**The pictures are alive: differences surface and sink, so mark them from memory or wait for them to breathe again. 24 living scenes, 312 differences — 101 of them breathe — across a 7-day expedition.**

Two near-identical pictures stand side by side: the true picture, and the breathing picture. Most differences hold still. But the breathing ones surface for a few seconds and then sink back to identical — and that is the game. Every breathing difference is a decision:

- **Mark it while it shows** — a plain find, +100.
- **Mark it from memory while it hides** — a silver memory mark, +150, if your memory is true.
- **Wait for it to breathe again** — safe, but the clock is running.

Decoy **shimmers** ripple over honest props on both panels at once; click one and it counts as a wrong mark (−30). Three wrong marks gutter your lantern and end the scene. A **lantern flare** (−60, two per scene) rings one unfound difference for three seconds — a hint that costs, never a crutch.

## The expedition

- **24 living scenes** in **6 locales** — Lantern Harbor, Cat Alley, Clockwork Market, Emberwood Shrine, Airship Dock, Snowbound Observatory — composed procedurally from a scene grammar of **19 prop painters** (650+ props placed) in one dusk-storybook art direction.
- **312 differences**: props missing, recolored, state-flipped (lanterns lit and unlit, cats awake and asleep), swapped, or shifted — **101 of them breathe**.
- A **7-day expedition**: clear a scene to unlock the next, earn up to 3 stars per scene, and read the whole hunt back in the **expedition ledger** — finds, memory marks, accuracy, flares, day-by-day records.
- Synthesized WebAudio chimes (no audio files), keyboard play (H flare, M map, R retry), fully offline: every scene is painted by the game's own canvas code.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Or serve `game/` with any static file server and open `index.html`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `buildDossier`.

## Layout

- `game/index.html` — the page; `game/style.css` — its chrome
- `game/src/main.js` — boot and the render loop
- `game/src/scenes.js` — the 24 scene definitions and difference generation
- `game/src/locales.js` — the six locale backdrops and stages
- `game/src/props.js` — the 19-painter art kit
- `game/src/engine.js` — the rules: breathing, memory marks, shimmers, flares, scoring
- `game/src/render.js` — every screen: title, map, the twin panels, result, ledger
- `game/src/input.js`, `game/src/audio.js`, `game/src/rng.js`, `game/src/shots.js`

MIT licensed.
