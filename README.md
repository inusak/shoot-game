# Shoot Game

A top-down retro browser shooter built with vanilla JavaScript and HTML5 Canvas. No build tools, no dependencies — just open and play.

## Play

Requires a local HTTP server (ES modules don't work over `file://`):

```bash
python3 -m http.server 8765
```

Then open **http://localhost:8765**.

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| Mouse | Aim |
| Click | Shoot |
| Enter or Click | Start / advance menus |

## Levels

5 levels of increasing difficulty across three enemy types:

- **Basic** — moves straight at the player
- **Fast** — smaller, sine-wave lateral drift
- **Tank** — high HP, periodic charge bursts

Level 3 ends with a boss wave of 3 Tanks. Boss waves return every even level from level 4 onward.

## Tech

- Vanilla JS (ES Modules)
- HTML5 Canvas — all sprites drawn procedurally, no image files
- Fixed-timestep game loop at 60Hz
- Zero dependencies, zero build step
