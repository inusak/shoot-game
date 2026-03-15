import { Player } from './entities/player.js';
import { Bullet } from './entities/bullet.js';
import { Spawner } from './systems/spawner.js';
import { getLevelConfig } from './systems/levelConfig.js';
import { checkBulletEnemyCollisions, checkEnemyPlayerCollisions } from './systems/collision.js';
import { spawnDeathParticles } from './systems/particles.js';
import { HUD } from './ui/hud.js';

export const STATE = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
};

const MAX_LEVELS = 5;

export class GameStateMachine {
  constructor(canvasW, canvasH) {
    this.canvasW = canvasW;
    this.canvasH = canvasH;
    this.current = STATE.MENU;
    this.hud = new HUD(canvasW, canvasH);

    // Game data
    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.spawner = null;
    this.level = 1;
    this.levelCompleteTimer = 0;
    this.blinkTimer = 0;
    this.blinkOn = true;
    this.gameWon = false;
  }

  startGame() {
    this.level = 1;
    this.gameWon = false;
    this._startLevel();
    this.current = STATE.PLAYING;
  }

  _startLevel() {
    const config = getLevelConfig(this.level);
    const prevScore = this.player ? this.player.score : 0;
    this.player = new Player(this.canvasW, this.canvasH);
    this.player.score = prevScore;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.spawner = new Spawner(this.canvasW, this.canvasH, config);
  }

  update(dt, input) {
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.5) { this.blinkTimer = 0; this.blinkOn = !this.blinkOn; }
    this.hud.update(dt);

    switch (this.current) {
      case STATE.MENU:
        if (input.enterPressed || input.mouseClicked) this.startGame();
        break;

      case STATE.PLAYING:
        this._updatePlaying(dt, input);
        break;

      case STATE.LEVEL_COMPLETE:
        this.levelCompleteTimer -= dt;
        if (this.levelCompleteTimer <= 0) {
          this.level++;
          if (this.level > MAX_LEVELS) {
            this.gameWon = true;
            this.current = STATE.GAME_OVER;
          } else {
            this._startLevel();
            this.current = STATE.PLAYING;
          }
        }
        break;

      case STATE.GAME_OVER:
        if (input.enterPressed || input.mouseClicked) {
          this.current = STATE.MENU;
        }
        break;
    }
  }

  _updatePlaying(dt, input) {
    const { player, enemies, bullets, particles, spawner } = this;

    player.update(dt, input, bullets);

    // Spawner
    spawner.update(dt, enemies);

    // Update enemies; track deaths for particles
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      enemy.update(dt, player);
    }

    // Bullets
    for (const bullet of bullets) {
      bullet.update(dt, this.canvasW, this.canvasH);
    }

    // Collisions
    checkBulletEnemyCollisions(bullets, enemies);
    checkEnemyPlayerCollisions(enemies, player);

    // Score dead enemies, spawn particles
    for (const enemy of enemies) {
      if (!enemy.alive && !enemy._scored) {
        enemy._scored = true;
        player.score += enemy.points;
        spawnDeathParticles(particles, enemy.x, enemy.y, enemy.color);
      }
    }

    // Particles
    for (const p of particles) p.update(dt);

    // Cull dead
    this.bullets = bullets.filter(b => b.alive);
    this.enemies = enemies.filter(e => e.alive);
    // Keep particles that just finished spawning for a bit
    this.particles = particles.filter(p => p.alive);

    // State transitions
    if (!player.alive) {
      this.current = STATE.GAME_OVER;
      this.gameWon = false;
    } else if (spawner.isDone(this.enemies)) {
      this.current = STATE.LEVEL_COMPLETE;
      this.levelCompleteTimer = 3;
    }
  }

  render(ctx, alpha) {
    ctx.clearRect(0, 0, this.canvasW, this.canvasH);

    switch (this.current) {
      case STATE.MENU:
        this._renderBackground(ctx);
        this.hud.renderMenu(ctx, this.blinkOn);
        break;

      case STATE.PLAYING:
        this._renderGame(ctx, alpha);
        this.hud.render(ctx, this.player, this.level, this.spawner);
        break;

      case STATE.LEVEL_COMPLETE:
        this._renderGame(ctx, alpha);
        this.hud.render(ctx, this.player, this.level, this.spawner);
        this.hud.renderLevelComplete(ctx, this.level, this.player.score, this.levelCompleteTimer);
        break;

      case STATE.GAME_OVER:
        this._renderBackground(ctx);
        this.hud.renderGameOver(ctx, this.player ? this.player.score : 0, this.gameWon);
        break;
    }
  }

  _renderBackground(ctx) {
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, this.canvasW, this.canvasH);
    // Subtle grid
    ctx.strokeStyle = 'rgba(30,40,80,0.5)';
    ctx.lineWidth = 0.5;
    const gs = 40;
    for (let x = 0; x < this.canvasW; x += gs) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.canvasH); ctx.stroke();
    }
    for (let y = 0; y < this.canvasH; y += gs) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.canvasW, y); ctx.stroke();
    }
  }

  _renderGame(ctx, alpha) {
    this._renderBackground(ctx);

    // Particles behind entities
    for (const p of this.particles) p.render(ctx);

    // Enemies
    for (const enemy of this.enemies) enemy.render(ctx);

    // Player
    if (this.player && this.player.alive) this.player.render(ctx, alpha);

    // Bullets on top
    for (const bullet of this.bullets) bullet.render(ctx);
  }
}
