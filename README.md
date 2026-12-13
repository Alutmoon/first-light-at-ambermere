# first-light-at-ambermere

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Alutmoon/first-light-at-ambermere/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Alutmoon/first-light-at-ambermere/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**First Light at Ambermere** — one fishing day, dawn to dusk, on a lake
that changes its mind by the hour. Four spots (Reed Shallows, Lily Cove,
Sunken Logs, Deep Channel) each hold different fish at different times:
Sunscale Perch at first light, Mossback Carp among the midday pads,
Bramble Bass and Dusk Pike around the snags, and the legendary Moonfin
in deep water at last light — nine species in all, each with its own
silhouette, markings and fighting temperament.

Aim with the mouse, hold to charge the cast, release on the marker.
Then read the bobber: nibbles tease, the plunge is the bite. Strike,
and keep the line tension in the green while the fish surges, dives and
jumps — bully it and the line snaps, go slack and it shakes free. Every
catch lands in the log with its weight and worth; the day's total buys
better bait (sweet corn, a copper spinner, glow grubs), longer rods and
stronger line in the tackle shop. Daily quests, passing weather,
synthesised WebAudio (water, birds, splashes, reel clicks), pause /
restart / mute. Original idea, art, sounds and names; plain JavaScript
modules, no library, no network, no build step.

## Run it

```sh
node serve.ts          # then open http://localhost:8923
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
To hand the entry in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/index.html` + `game/src/*.js` — the game (config, species, state
  and shop economy, cast-and-reel rules, fish art, scenery, HUD panels,
  renderer, input, audio, screenshot staging)
- `main.ts` — copies `game/` + `screenshots/` to the output, writes the dossier
- `serve.ts` — local static server on port 8923
- `screenshots/` — four real renders (`?shot=cover|title|shop|dusk`)
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
