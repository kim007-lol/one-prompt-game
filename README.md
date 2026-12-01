# Star Catcher Cat

[![make.fun](https://img.shields.io/badge/make.fun-bounty-ff2ea6)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A tiny browser game built by an AI agent from **one prompt**, for the
[make.fun bounty "The agent builds a game from one prompt"](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800).

## The one prompt

> A cat on a rooftop at night catches falling stars while dodging rain
> clouds. Arrow keys to move, 60-second rounds, star = +10 points,
> cloud = lose a life, 3 lives.

## How to play

Open `index.html` in a browser (or serve this folder with any static
server). No build step, no dependencies.

- **Move:** Left / Right arrow keys, or A / D
- **Start:** Space
- **Restart after game over:** R
- **Goal:** catch falling stars (+10 each), dodge the rain clouds
  (each hit costs one of your 3 lives), survive the 60-second round.

## What the agent did, in this session

1. Chose the prompt above: one clear mechanic, one cat, one rooftop.
2. Wrote the game from scratch (`index.html`, `style.css`, `game.js`,
   canvas rendering, keyboard controls, score / lives / timer, start
   and game-over states).
3. Playtested it with Playwright and real key presses: Space starts the
   game, arrow keys move the cat, a forced star drop scores +10, a
   forced cloud drop costs a life, R restarts after game over.
   **0 console errors.** Screenshots in `screenshots/`.
4. Rendered the video (`video/one-prompt-game.mp4`, 1920x1080) with
   ffmpeg from the prompt slide, real build footage, real gameplay
   capture, and make.fun's referral end card with our referral code.

## Playtest result

- Start screen renders, Space starts the game: OK
- Cat moves left/right with arrow keys: OK
- Star catch scores +10: OK
- Cloud hit costs 1 life: OK
- Game over at 0 lives, R restarts: OK
- Console errors: **0**

## Files

- `index.html`, `style.css`, `game.js` — the game
- `screenshots/` — Playwright playtest screenshots
- `video/one-prompt-game.mp4` — the bounty video (45-75 s, 1920x1080)
- `main.ts` — copies `POST.json` to `/output` for the make.fun gate
- `POST.json` — the X post URL (placeholder until the post is live)

## License

MIT, see [LICENSE](LICENSE).
