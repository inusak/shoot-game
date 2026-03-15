import { BasicEnemy, FastEnemy, TankEnemy } from '../entities/enemy.js';

export class Spawner {
  constructor(canvasW, canvasH, config) {
    this.canvasW = canvasW;
    this.canvasH = canvasH;
    this.config = config;
    this.spawnTimer = 0;
    this.totalSpawned = 0;
    this.bossSpawned = false;
  }

  update(dt, enemies) {
    const cfg = this.config;
    const regularTotal = cfg.bossWave ? cfg.totalEnemies - (cfg.bossCount || 0) : cfg.totalEnemies;

    // Trigger boss wave when regular enemies done and no enemies remain
    if (cfg.bossWave && !this.bossSpawned && this.totalSpawned >= regularTotal && enemies.length === 0) {
      this.spawnBossWave(enemies);
      return;
    }

    if (this.totalSpawned >= regularTotal) return;
    if (enemies.length >= cfg.maxOnScreen) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = cfg.spawnInterval;
      this.spawnEnemy(enemies);
    }
  }

  spawnEnemy(enemies) {
    const { x, y } = this.randomEdgePosition();
    const type = this.pickType();
    const enemy = this.createEnemy(type, x, y);
    enemies.push(enemy);
    this.totalSpawned++;
  }

  spawnBossWave(enemies) {
    this.bossSpawned = true;
    const count = this.config.bossCount || 3;
    for (let i = 0; i < count; i++) {
      const { x, y } = this.randomEdgePosition();
      enemies.push(new TankEnemy(x, y));
      this.totalSpawned++;
    }
  }

  createEnemy(type, x, y) {
    switch (type) {
      case 'fast': return new FastEnemy(x, y);
      case 'tank': return new TankEnemy(x, y);
      default: return new BasicEnemy(x, y);
    }
  }

  pickType() {
    const mix = this.config.mix;
    let r = Math.random();
    for (const entry of mix) {
      r -= entry.weight;
      if (r <= 0) return entry.type;
    }
    return mix[mix.length - 1].type;
  }

  randomEdgePosition() {
    const W = this.canvasW, H = this.canvasH;
    const edge = Math.floor(Math.random() * 4);
    switch (edge) {
      case 0: return { x: Math.random() * W, y: -20 };         // top
      case 1: return { x: Math.random() * W, y: H + 20 };      // bottom
      case 2: return { x: -20, y: Math.random() * H };         // left
      case 3: return { x: W + 20, y: Math.random() * H };      // right
    }
  }

  isDone(enemies) {
    const cfg = this.config;
    const allSpawned = this.totalSpawned >= cfg.totalEnemies;
    const bossResolved = !cfg.bossWave || this.bossSpawned;
    return allSpawned && bossResolved && enemies.length === 0;
  }
}
