# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A browser-based Snake game ("Jogo da Cobrinha") built with plain HTML, CSS, and vanilla JavaScript — no build step, no framework, no dependencies.

- [index.html](index.html) — page structure: canvas, score/high-score HUD, game-over overlay.
- [style.css](style.css) — dark theme styling for the page, HUD, and overlay.
- [game.js](game.js) — all game logic: grid/state management, the `setInterval` game loop, collision detection, rendering to canvas, keyboard input, and high-score persistence via `localStorage`.

## Running the game

There is no build or package step. Serve the directory with any static file server and open `index.html`, e.g.:

```powershell
python -m http.server 8765
```

Then browse to `http://localhost:8765/index.html`. Opening `index.html` directly via `file://` also works since there are no module imports or fetch calls.

## Architecture notes

- Game state (`snake`, `direction`, `nextDirection`, `food`, `score`, `gameOver`, `paused`) lives in module-level variables in [game.js](game.js), reset by `init()`.
- The loop is driven by a fixed-interval `setInterval(tick, INITIAL_SPEED_MS)`; `tick()` advances the snake one grid cell, checks wall/self collisions, and calls `draw()`.
- Input is buffered: keydown handlers write to `nextDirection`, which `tick()` applies at the start of the next step. This prevents a same-tick 180° reversal into the snake's own neck.
- The canvas is a fixed `TILE_COUNT = canvas.width / GRID_SIZE` grid (20x20 at the current 400px/20px settings); resizing the board means changing both the `<canvas>` width/height in [index.html](index.html) and `GRID_SIZE`/canvas dimensions in [game.js](game.js) together.
- High score persists across sessions in `localStorage` under the key `snakeHighScore`.
