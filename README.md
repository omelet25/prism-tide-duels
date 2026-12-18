# prism-tide-duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/omelet25/prism-tide-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/omelet25/prism-tide-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Prism Tide Duels** — A complete, original card game for desktop Chrome: four tides (▲ Ember, ● Wave,
◆ Grove, ■ Gloom), 32 cards, energy, shields, healing, drawing, burn / venom /
thorns / weaken status effects, same-tide combo chains, a readable enemy
intent panel, three duelist rounds with reward-card choices between them, and
synthesised WebAudio sound with a mute toggle. No network, no build step.

## Play

Serve the `game/` folder with any static file server and open `index.html`,
for example:

    python3 -m http.server 8080 --directory game

Then visit the local address it prints. Add `?seed=NUMBER` to the address to
replay the exact same deals.

Controls: click a card or press 1–7 to play it, Space/Enter ends the turn,
H shows help, M mutes, Esc closes overlays.

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

This copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`
using `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the table
- `game/styles/` — table layout, card faces, overlays and effects
- `game/src/` — card catalog, seeded random, duel state, card effects,
  opponent AI, renderers, animation, sound, input, screen flow, main wiring
- `screenshots/` — four real browser renders of the game
- `main.ts` — the hand-in program (Node 22, standard library only)

License: MIT — see `LICENSE`.

## Run it

```sh
# Play in the browser (static server, no build step):
python3 -m http.server 8080 --directory game
# then open http://localhost:8080/ in desktop Chrome

# Or run the hand-in program (Node 22+, standard library only):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
