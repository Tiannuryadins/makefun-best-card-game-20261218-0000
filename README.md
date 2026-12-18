# EMBERFALL LANTERNS — 28 harbour cards, 4 suits on a counter wheel, harbour weather that flips the table, combo chains, relic boons, a rival who reads your hand, hint search, and a campaign of 8 lantern-keepers

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Tiannuryadins/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Tiannuryadins/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entered in [make.fun — Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

## The duel

Two rival lighthouse keepers, one storm coast, and a lantern each. Drain the
rival's **lantern oil** to zero before yours gutters out — but the coast
fights back:

- **Counter wheel** — Tide douses Ember, Ember cracks Stone, Stone breaks
  Gale, Gale scatters Tide. Counter the rival's last-played suit for **+50%**
  damage, and every suit bends a rule: Ember burns, Tide chills sparks and
  mends oil, Gale draws and forces discards, Stone raises shield.
- **28 unique cards** — seven per suit across spark/lantern/beacon rarities,
  from the free Harbour Gust to the four beacons: The First Lantern, The
  Long Ebb, The Ninth Wind, The Standing Stone. Echo Gale repeats your last
  hit; Signal Flare costs your own oil; Moonpool mends eight.
- **Living weather** — Calm Glass, Storm Front, High Tide, Emberfall and
  Lantern Fog rotate every two rounds, favouring one suit and taxing another,
  so the table itself is a moving opponent.
- **Combo chains** — play one suit back-to-back inside a turn and each link
  adds damage; the chain meter is on the table for both keepers.
- **A rival who reads you** — lean on one suit and the keeper names it,
  stacks a bonus on their counter-suit cards, hoards that suit, and tells you
  so. Your suit tally is public; vary your hand or be read like a chart.
- **Hint search** — one click simulates every legal play on a cloned engine
  and explains the best line (lethal, counter, burn value, ward timing).
- **Campaign of 8 keepers** — from Pell the Apprentice to The First Keeper,
  each with a suit bias, a skill level and a personality that talks. Win one,
  draft one of **12 stackable relic boons** (Counterweight, Storm Glass,
  Chain Link, Reader's Eye…) and sail to the next light.
- Three difficulties, a quick-duel mode, a 28-card gallery, keyboard play
  (1–8, Space, H), and synthesised WebAudio harbour sounds. Fully offline.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static server. No build step, no
network requests, no dependencies.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/`
  modules: `cards.js` catalogue, `engine.js` duel rules, `ai.js` rival,
  `render.js` table, `audio.js` synth, `main.js` app shell)
- `main.ts` — entry program; copies `game/` + `screenshots/` out and writes
  `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — title, mid-duel table, campaign map, victory
- `shots.json` — the screenshot staging queries (`?shot=…&seed=7`)

MIT licensed. Built for make.fun by @januar.
