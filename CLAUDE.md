# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Game

ES modules require an HTTP server — `file://` won't work.

```bash
python3 -m http.server 8765
# then open http://localhost:8765
```

No build step, no dependencies, no package.json.

## Architecture

The game is structured as a fixed-timestep loop (`main.js`) driving a single `GameStateMachine` (`state.js`). All game logic lives in the state machine; `main.js` only owns the canvas, the loop, and the `InputHandler`.

**Game loop** (`main.js`): Accumulator pattern at 60Hz physics, uncapped render. Each tick calls `game.update(FIXED_STEP, input)` then `input.flush()` to consume single-press events (`enterPressed`, `mouseClicked`). Canvas is recreated on window resize, which also calls `init()` to reset the state machine.

**State machine** (`state.js`): Four states — `MENU → PLAYING → LEVEL_COMPLETE → GAME_OVER`. `_updatePlaying` runs the full entity/collision/particle pipeline. Dead enemies are scored and turned into particles before being culled in the same frame. Score persists across levels via `prevScore` copy in `_startLevel`.

**Entity lifecycle**: Entities use `alive: boolean`. Bullets and enemies are filtered via `.filter(e => e.alive)` each frame — nothing is removed mid-loop. Enemies get a `_scored` flag set on death to prevent double-counting.

**Sprites**: All drawn procedurally with Canvas 2D. `renderer.js` exports `drawSprite(ctx, frameData, x, y, pixelSize, flipX)` which iterates a 2D color array and calls `fillRect` per non-null cell. Sprites are defined as inline constants in each entity file.

**Collision**: Circle-vs-circle only (`collision.js`). No spatial partitioning — brute force O(n*m) over ≤12 enemies and ≤30 bullets. Enemy→player damage uses a per-enemy cooldown map (`player.damageCooldowns`) keyed by `enemy.id`.

**Level config** (`systems/levelConfig.js`): Returns a plain config object per level. Levels 1–3 are hardcoded; level 4+ are procedurally scaled. `Spawner` reads this config and handles both regular waves and boss waves (3× TankEnemy at end of L3, every even level for L4+).

**HUD** (`ui/hud.js`): All Canvas-drawn using `drawPixelText` / `drawPixelRect` from `renderer.js`. Owns its own blink timer. Overlay screens (menu, level complete, game over) are full-canvas draws called from `state.js`'s `render` switch.

## Git Workflow

After completing any meaningful change, Claude should commit and push to GitHub without waiting to be asked:

```bash
git add <specific files>
git commit -m "descriptive message"
git push
```

Commit granularity: one logical change per commit (feature, fix, refactor). Never batch unrelated changes.

## Key Conventions

- `update(dt, ...)` receives seconds (not ms). `dt` is always the fixed `1/60` during physics.
- Enemy subclasses (`BasicEnemy`, `FastEnemy`, `TankEnemy`) extend `Enemy` and must call `this.updateBase(dt, player)` / `this.renderBase(ctx)` for shared behaviour (movement, hit flash, HP bar).
- New enemy types go in `entities/enemy.js` and must be registered in `systems/spawner.js` `createEnemy()`.
- Adding a new level: add a branch in `getLevelConfig` in `systems/levelConfig.js` and bump `MAX_LEVELS` in `state.js`.
