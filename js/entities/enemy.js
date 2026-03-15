let enemyIdCounter = 0;

class Enemy {
  constructor(x, y, hp, speed, radius, damage, color, accentColor) {
    this.id = enemyIdCounter++;
    this.x = x;
    this.y = y;
    this.hp = hp;
    this.maxHp = hp;
    this.speed = speed;
    this.radius = radius;
    this.damage = damage;
    this.color = color;
    this.accentColor = accentColor;
    this.alive = true;
    this.hitFlashTimer = 0;
    this.animTimer = 0;
    this.animFrame = 0;
    this.points = 10;
  }

  takeDamage(amount) {
    this.hp -= amount;
    this.hitFlashTimer = 0.1;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
    }
  }

  updateBase(dt, player) {
    // Move toward player
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      this.x += (dx / dist) * this.speed * dt;
      this.y += (dy / dist) * this.speed * dt;
    }

    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;
    this.animTimer += dt;
    if (this.animTimer > 0.3) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 2;
    }
  }

  renderBase(ctx) {
    ctx.save();
    const pulse = this.animFrame === 0 ? 0 : 2;

    if (this.hitFlashTimer > 0) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + pulse + 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Shadow/glow
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 8 + pulse;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Inner accent
      ctx.fillStyle = this.accentColor;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // HP bar above enemy (only if damaged)
    if (this.hp < this.maxHp) {
      const bw = this.radius * 2.5;
      const bh = 3;
      const bx = this.x - bw / 2;
      const by = this.y - this.radius - 8;
      ctx.fillStyle = '#500';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#0f0';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), bh);
    }

    ctx.restore();
  }
}

export class BasicEnemy extends Enemy {
  constructor(x, y) {
    super(x, y, 30, 80, 10, 15, '#e04040', '#ff8888');
    this.points = 10;
  }

  update(dt, player) {
    this.updateBase(dt, player);
  }

  render(ctx) {
    this.renderBase(ctx);
    // Diamond shape overlay
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.PI / 4 + this.animFrame * 0.1);
    ctx.strokeStyle = '#ff8888';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-this.radius * 0.6, -this.radius * 0.6, this.radius * 1.2, this.radius * 1.2);
    ctx.restore();
  }
}

export class FastEnemy extends Enemy {
  constructor(x, y) {
    super(x, y, 15, 160, 7, 10, '#40e0e0', '#aaffff');
    this.points = 20;
    this.driftTimer = 0;
    this.driftAngle = Math.random() * Math.PI * 2;
  }

  update(dt, player) {
    // Sine-wave lateral drift
    this.driftTimer += dt * 4;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      const toPlayerAngle = Math.atan2(dy, dx);
      const perpAngle = toPlayerAngle + Math.PI / 2;
      const drift = Math.sin(this.driftTimer) * 0.5;
      this.x += (Math.cos(toPlayerAngle) + Math.cos(perpAngle) * drift) * this.speed * dt;
      this.y += (Math.sin(toPlayerAngle) + Math.sin(perpAngle) * drift) * this.speed * dt;
    }
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;
    this.animTimer += dt;
    if (this.animTimer > 0.15) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 2;
    }
  }

  render(ctx) {
    this.renderBase(ctx);
    // Triangle indicator
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.animTimer * 10);
    ctx.strokeStyle = '#aaffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -this.radius * 0.8);
    ctx.lineTo(this.radius * 0.7, this.radius * 0.6);
    ctx.lineTo(-this.radius * 0.7, this.radius * 0.6);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

export class TankEnemy extends Enemy {
  constructor(x, y) {
    super(x, y, 120, 40, 18, 25, '#8040c0', '#cc88ff');
    this.points = 50;
    this.chargeTimer = 0;
    this.chargeCooldown = 4;
    this.charging = false;
    this.chargeTimeLeft = 0;
    this.baseSpeed = 40;
  }

  update(dt, player) {
    this.chargeTimer += dt;
    if (!this.charging && this.chargeTimer >= this.chargeCooldown) {
      this.charging = true;
      this.chargeTimeLeft = 0.5;
      this.speed = this.baseSpeed * 3;
      this.chargeTimer = 0;
    }
    if (this.charging) {
      this.chargeTimeLeft -= dt;
      if (this.chargeTimeLeft <= 0) {
        this.charging = false;
        this.speed = this.baseSpeed;
      }
    }
    this.updateBase(dt, player);
  }

  render(ctx) {
    this.renderBase(ctx);
    // Concentric ring
    ctx.save();
    ctx.strokeStyle = this.charging ? '#fff' : '#cc88ff';
    ctx.lineWidth = this.charging ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius + 4 + this.animFrame * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
