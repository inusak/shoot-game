export class Particle {
  constructor(x, y, color, type = 'death') {
    this.x = x;
    this.y = y;
    this.color = color;
    this.type = type;
    this.alive = true;

    if (type === 'death') {
      this.radius = 2;
      this.maxRadius = 28 + Math.random() * 12;
      this.alpha = 1;
      this.speed = 0.08; // expand speed fraction
    } else if (type === 'spark') {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 120;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.radius = 2.5;
      this.alpha = 1;
      this.life = 0.4 + Math.random() * 0.3;
      this.maxLife = this.life;
    }
  }

  update(dt) {
    if (this.type === 'death') {
      this.radius += (this.maxRadius - this.radius) * this.speed * 60 * dt;
      this.alpha -= dt * 1.8;
      if (this.alpha <= 0) this.alive = false;
    } else if (this.type === 'spark') {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= dt;
      this.alpha = this.life / this.maxLife;
      if (this.life <= 0) this.alive = false;
    }
  }

  render(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    if (this.type === 'death') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function spawnDeathParticles(particles, x, y, color, count = 6) {
  particles.push(new Particle(x, y, color, 'death'));
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(x, y, color, 'spark'));
  }
  // Bright white flash ring
  particles.push(new Particle(x, y, '#ffffff', 'death'));
}
