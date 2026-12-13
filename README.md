# Tidebinder — a roguelike deckbuilder descent

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/meteorkmj/best-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/meteorkmj/best-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty "Make the best roguelike deckbuilder game", packaged 2026-12-13 with the user's confirmation.

You are the last lantern keeper of the Ninth Tide. Chart a branching map of
14 trench rooms, fight creatures whose next move is always telegraphed,
draft a card after every battle, claim relics from elites and strongboxes,
rest, trade, gamble on strange events — and face the **Mother of Trenches**
at 4,270 metres. One run, permadeath, a freshly seeded trench every time.

All names, creatures, art (inline SVG) and sounds (synthesized WebAudio) are
original. The game is plain static files under `game/` — no build step, no
library, no network request, no external image or font.

## Play

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static file server in desktop Chrome.

### Controls

- **Mouse** — click a card, then click its target. Self / ALL-enemy cards
  play on the click. Click glowing map rooms to travel.
- **Keyboard** — `1`–`9` select/play a card, `E` or `Space` ends the turn,
  `M` chart, `D` deck, `H` help, `S` sound on/off, `Esc` cancels/closes.

### The run

- 13 charted rows of branching rooms (battle / elite / rest / shop / event /
  treasure), then the boss. Every path ends at the Mother.
- Combat: 3 Energy and 5 cards a turn; draw / discard / spent piles;
  Block, Venom, Vulnerable, Weak and Strength; enemy **intents** show the
  exact attack, block, buff, debuff or summon coming next.
- 32 cards (Attack / Skill / Power, 0–3 Energy, common → rare, every card
  upgradeable at rest sites), a 10-card starting deck, draft 1 of 3 after
  each battle, 9 relics, a shop that also removes cards, and 3 events.
- 9 trench creatures: 6 regulars, 2 elites, 1 boss who summons help.
- Win or die, the run ends with a stats screen and a fresh descent button.

### Screenshot states

`?shot=battle|map|reward|boss|title&seed=20261213` renders real mid-run
states of the same engine (see `shots.json`). The four dossier screenshots
in `screenshots/` are headless-Chrome renders of those states at 1280×800.

## Structure

```
main.ts                  hand-in program: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts   the kit's dossier library, copied byte for byte
serve.ts                 tiny static server for local play (Node 22, stdlib only)
shots.json               screenshot states used for screenshots/
screenshots/             4 real renders, 1280×800 JPEG, each under 256 KiB
game/index.html          page shell + all CSS
game/src/main.js         engine: map generation, combat, screens, input
game/src/data.js         32 cards, 9 relics, 9 enemies, 3 events
game/src/art.js          all artwork as inline SVG (keeper, creatures, card motifs, icons)
game/src/audio.js        synthesized WebAudio sound effects, mutable with S
```

## Verify the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/dossier.json` exactly as the grader rebuilds it.
