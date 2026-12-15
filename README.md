# Wren and the Twin Lanterns

[![bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nyaa-desu/makefun-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nyaa-desu/makefun-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt in six hand-drawn scenes. Wren, the young harbour
lantern-keeper, lights the twin lanterns every night — and every night the
tide quietly changes her pictures. Compare each picture with its twin, ring
every difference before the lanterns burn down, and set the harbour right.

**6 scenes, 55 differences in all**, each scene hiding more, smaller changes
than the last:

1. **Gullhollow Harbour** at dawn — 5 differences
2. **Marigold Night Market** after dusk — 8 differences
3. **Fernwick Greenhouse** in the rain — 9 differences
4. **Observatory of Brass & Stars** past midnight — 10 differences
5. **Crumb & Candle Bakery Street** before opening — 11 differences
6. **Tidepool Reef** at low sun — 12 differences

Differences are fair but sneaky: a repainted lighthouse band, a sign that
lost a letter, one pickle jar too many, a fish that lost a stripe. Both
panels are painted by the same scene code — the twin simply applies its
list of changes — in one warm gouache-and-papercut art direction.

## Play

- A big **"N LEFT" counter** with lantern pips, a draining clock bar that
  pulses red in the last 30 seconds, score and a streak multiplier.
- Click **either** picture to mark a difference; a find rings both panels
  with a sparkle burst and a chime that climbs with your streak.
- Mistakes burn 6 seconds and break the streak. Hints (3 per scene) pulse
  a shrinking ring near a remaining difference, at a score cost.
- A **magnifier lens** follows the mouse for close inspection; the keyboard
  steers a reticle. Campaign map with stars, best scores and unlocks,
  saved between visits. All sound is synthesised — no audio files.

## Run it

```sh
node serve.ts
```

Then open the printed local address in a desktop browser. Or simply open
`game/index.html` — the game is static files with no network requests, no
libraries and no build step.

Hand in / verify the entry bundle with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference in either picture |
| Mouse move | Magnifier lens |
| Arrow keys / WASD | Move the keyboard reticle (Shift = faster) |
| Tab | Switch reticle between panels |
| Enter / Space | Mark at the reticle / confirm |
| H | Hint |
| P | Pause |
| M | Mute |
| L | Harbour-air ambience |
| Esc | Back to map / title |

## Structure

- `game/index.html` — the page and stage
- `game/src/main.js` — game state, hunt rules, screen flow, frame loop
- `game/src/config.js` — stage geometry, level table, tuning
- `game/src/palette.js` — the shared art direction and drawing verbs
- `game/src/differences.js` — where each twin disagrees; hit testing
- `game/src/scenes.js` — registry pairing levels with painters
- `game/src/scene-harbour.js` · `scene-market.js` · `scene-greenhouse.js` ·
  `scene-observatory.js` · `scene-bakery.js` · `scene-reef.js` — one
  painter per scene, each drawing both panels from one function
- `game/src/render-panels.js` — twin panels, found rings, hint pulse,
  magnifier lens, reticle
- `game/src/hud.js` — header counter and clock, buttons, title, map,
  complete / time-up / pause overlays
- `game/src/input.js` — mouse and keyboard
- `game/src/effects.js` — sparkle bursts, confetti, floating score text
- `game/src/audio.js` — synthesised chimes, buzzes and ambience
- `game/src/campaign.js` — unlocks, stars, best scores, saving
- `game/src/shots.js` — deterministic screenshot states (`?shot=cover` etc.)
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json`; `serve.ts` — tiny static server for local play

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
