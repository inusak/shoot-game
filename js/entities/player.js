import { drawSprite } from '../renderer.js';
import { Bullet } from './bullet.js';

// Player sprite frames (16x16 pixels, pixelSize=3)
const PLAYER_IDLE = [
  [null,null,null,'#4af','#4af','#4af','#4af',null,null,null,null,null,null,null,null,null],
  [null,null,'#4af','#8df','#8df','#8df','#8df','#4af',null,null,null,null,null,null,null,null],
  [null,null,'#4af','#fff','#8df','#fff','#8df','#4af',null,null,null,null,null,null,null,null],
  [null,null,'#4af','#8df','#8df','#8df','#8df','#4af',null,null,null,null,null,null,null,null],
  [null,'#4af','#36a','#36a','#36a','#36a','#36a','#36a','#4af',null,null,null,null,null,null,null],
  [null,'#4af','#36a','#36a','#36a','#36a','#36a','#36a','#4af',null,null,null,null,null,null,null],
  [null,null,'#36a','#36a','#36a','#36a','#36a','#36a',null,null,null,null,null,null,null,null],
  [null,null,'#36a','#36a','#ff0','#36a','#ff0','#36a',null,null,null,null,null,null,null,null],
  [null,null,'#225','#225','#225','#225','#225','#225',null,null,null,null,null,null,null,null],
  [null,'#225',null,'#225',null,null,'#225',null,'#225',null,null,null,null,null,null,null],
];

const PLAYER_MOVE = [
  [null,null,null,'#4af','#4af','#4af','#4af',null,null,null,null,null,null,null,null,null],
  [null,null,'#4af','#8df','#8df','#8df','#8df','#4af',null,null,null,null,null,null,null,null],
  [null,null,'#4af','#fff','#8df','#fff','#8df','#4af',null,null,null,null,null,null,null,null],
  [null,null,'#4af','#8df','#8df','#8df','#8df','#4af',null,null,null,null,null,null,null,null],
  [null,'#4af','#36a','#36a','#36a','#36a','#36a','#36a','#4af',null,null,null,null,null,null,null],
  [null,'#4af','#36a','#36a','#36a','#36a','#36a','#36a','#4af',null,null,null,null,null,null,null],
  [null,null,'#36a','#36a','#36a','#36a','#36a','#36a',null,null,null,null,null,null,null,null],
  [null,null,'#36a','#36a','#ff0','#36a','#ff0','#36a',null,null,null,null,null,null,null,null],
  ['#225',null,'#225','#225','#225','#225','#225','#225',null,'#225',null,null,null,null,null,null],
  [null,null,null,'#225',null,null,null,'#225',null,null,null,null,null,null,null,null],
];

export class Player {
  constructor(canvasW, canvasH) {
    this.x = canvasW / 2;
    this.y = canvasH / 2;
    this.speed = 180;
    this.hp = 100;
    this.maxHp = 100;
    this.ammo = 30;
    this.maxAmmo = 30;
    this.angle = 0;
    this.radius = 14;
    this.canvasW = canvasW;
    this.canvasH = canvasH;

    this.reloading = false;
    this.reloadTimer = 0;
    this.reloadTime = 1.5;

    this.shootCooldown = 0;
    this.shootCooldownMax = 0.15;
    this.shootFlash = 0;

    this.hitFlashTimer = 0;
    this.damageCooldowns = new Map(); // enemy id → cooldown remaining
    this.nextEnemyId = 0;

    this.animTimer = 0;
    this.animFrame = 0;
    this.isMoving = false;
    this.score = 0;

    this.alive = true;
  }

  update(dt, input, bullets) {
    if (!this.alive) return;

    // Movement
    const mv = input.getMovementVector();
    this.isMoving = mv.dx !== 0 || mv.dy !== 0;
    this.x += mv.dx * this.speed * dt;
    this.y += mv.dy * this.speed * dt;

    // Clamp to canvas
    this.x = Math.max(this.radius, Math.min(this.canvasW - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(this.canvasH - this.radius, this.y));

    // Aim
    this.angle = Math.atan2(input.mouse.y - this.y, input.mouse.x - this.x);

    // Shoot
    this.shootCooldown -= dt;
    this.shootFlash -= dt;
    if (input.mouseDown && !this.reloading && this.ammo > 0 && this.shootCooldown <= 0) {
      bullets.push(new Bullet(
        this.x + Math.cos(this.angle) * 18,
        this.y + Math.sin(this.angle) * 18,
        this.angle
      ));
      this.ammo--;
      this.shootCooldown = this.shootCooldownMax;
      this.shootFlash = 0.08;
      if (this.ammo === 0) this.startReload();
    }

    // Reload
    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.reloading = false;
        this.ammo = this.maxAmmo;
      }
    }
    if (!this.reloading && this.ammo === 0) this.startReload();

    // Damage cooldowns
    for (const [id, cd] of this.damageCooldowns) {
      this.damageCooldowns.set(id, cd - dt);
      if (cd - dt <= 0) this.damageCooldowns.delete(id);
    }

    // Hit flash
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;

    // Animation
    this.animTimer += dt;
    if (this.animTimer > 0.12) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 2;
    }
  }

  startReload() {
    if (this.reloading) return;
    this.reloading = true;
    this.reloadTimer = this.reloadTime;
  }

  takeDamage(amount, enemyId) {
    if (this.damageCooldowns.has(enemyId)) return;
    this.hp -= amount;
    this.hitFlashTimer = 0.12;
    this.damageCooldowns.set(enemyId, 0.8);
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
    }
  }

  render(ctx, alpha) {
    if (!this.alive) return;
    const px = 3;
    const spriteW = 9 * px;
    const spriteH = 10 * px;
    const frame = this.isMoving ? PLAYER_MOVE : PLAYER_IDLE;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + Math.PI / 2);

    // Draw sprite centered
    const sx = -spriteW / 2;
    const sy = -spriteH / 2;
    drawSprite(ctx, frame, sx, sy, px);

    // Gun barrel
    ctx.fillStyle = this.shootFlash > 0 ? '#ffffaa' : '#888';
    ctx.fillRect(-1, -spriteH / 2 - 10, 3, 12);

    // Muzzle flash
    if (this.shootFlash > 0) {
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(0, -spriteH / 2 - 12, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Hit flash overlay
    if (this.hitFlashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
