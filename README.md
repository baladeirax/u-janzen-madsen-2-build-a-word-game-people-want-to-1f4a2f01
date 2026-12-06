# Blend Lab — fuse two words into one

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/baladeirax/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/baladeirax/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the make.fun bounty
**Build a Word Game People Want to Play** ($100).

## The twist

Every answer is a real **portmanteau** — two (sometimes three) words melted
into one. The lab shows you the ingredients and a clue; you type the blend.

> SMOKE + FOG → **SMOG** — "a grey haze hanging over a city"

## How to play

- 10 rounds, 25 seconds each, 3 tries a round.
- After each guess every letter lights up: **green** = right letter, right
  spot; **amber** = in the word, wrong spot; **grey** = not in the word.
- 100 points per solve, plus a time bonus and a streak bonus.
- A hint (−25 pts) locks in the first letter. Skipping a word breaks your
  streak.
- Solved blends land in the Lab Notebook with their ingredients.

## Controls

Type letters on your keyboard, **Enter** to fuse, **Backspace** to delete,
**H** for a hint, **N** to skip — or click the on-screen keys. Mouse works
for every button.

## Play it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Static files only, no network, no install. `main.ts` hands the game in:
it copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library.
