import { InputHandler } from './input.js';
import { GameStateMachine } from './state.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Canvas sizing: fit window maintaining 16:9-ish feel, min 640x480
function resizeCanvas() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  // Use full viewport
  canvas.width = W;
  canvas.height = H;
}
resizeCanvas();
window.addEventListener('resize', () => {
  resizeCanvas();
  // Recreate state machine on resize to avoid coordinate issues
  init();
});

let input, game;

function init() {
  input = new InputHandler(canvas);
  game = new GameStateMachine(canvas.width, canvas.height);
}
init();

// Fixed timestep game loop
const FIXED_STEP = 1 / 60;
let lastTime = 0;
let accumulator = 0;

function loop(timestamp) {
  const raw = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const dt = Math.min(raw, 0.1); // cap at 100ms
  accumulator += dt;

  while (accumulator >= FIXED_STEP) {
    game.update(FIXED_STEP, input);
    accumulator -= FIXED_STEP;
    input.flush();
  }

  const alpha = accumulator / FIXED_STEP;
  game.render(ctx, alpha);

  requestAnimationFrame(loop);
}

requestAnimationFrame(ts => {
  lastTime = ts;
  requestAnimationFrame(loop);
});
