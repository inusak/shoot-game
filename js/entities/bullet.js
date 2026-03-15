export class Bullet {
  constructor(x, y, angle, ownedByPlayer = true) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 500;
    this.damage = 25;
    this.radius = 4;
    this.alive = true;
    this.ownedByPlayer = ownedByPlayer;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
  }

  update(dt, canvasW, canvasH) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < -10 || this.x > canvasW + 10 ||
        this.y < -10 || this.y > canvasH + 10) {
      this.alive = false;
    }
  }

  render(ctx) {
    ctx.save();
    // Bright yellow bullet with glow
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffff44';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    // Bright core
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
