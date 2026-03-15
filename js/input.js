export class InputHandler {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0 };
    this.mouseDown = false;
    this.mouseClicked = false;
    this.enterPressed = false;
    this.canvas = canvas;

    window.addEventListener('keydown', e => {
      this.keys.add(e.key);
      if (e.key === 'Enter') this.enterPressed = true;
      // Prevent arrow key scrolling
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => this.keys.delete(e.key));

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
    });

    canvas.addEventListener('mousedown', e => {
      this.mouseDown = true;
      this.mouseClicked = true;
    });
    canvas.addEventListener('mouseup', () => { this.mouseDown = false; });
  }

  getMovementVector() {
    let dx = 0, dy = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('a')) dx -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('d')) dx += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('w')) dy -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('s')) dy += 1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 0) { dx /= len; dy /= len; }
    return { dx, dy };
  }

  // Call at end of each frame to consume single-press events
  flush() {
    this.mouseClicked = false;
    this.enterPressed = false;
  }
}
