import { drawPixelText, drawPixelRect } from '../renderer.js';

export class HUD {
  constructor(canvasW, canvasH) {
    this.canvasW = canvasW;
    this.canvasH = canvasH;
    this.blinkTimer = 0;
    this.blinkOn = true;
  }

  update(dt) {
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.5) {
      this.blinkTimer = 0;
      this.blinkOn = !this.blinkOn;
    }
  }

  render(ctx, player, level, spawner) {
    const pad = 12;

    // === HP bar ===
    const hpBarW = 120;
    const hpBarH = 14;
    const hpPct = player.hp / player.maxHp;
    const hpColor = hpPct > 0.6 ? '#00e040' : hpPct > 0.3 ? '#e0e000' : '#e02020';

    drawPixelText(ctx, 'HP', pad, pad, { size: 13, color: '#aaa', shadow: true });
    drawPixelRect(ctx, pad + 24, pad + 1, hpBarW, hpBarH, '#333');
    drawPixelRect(ctx, pad + 24, pad + 1, hpBarW * hpPct, hpBarH, hpColor);
    drawPixelRect(ctx, pad + 24, pad + 1, hpBarW, hpBarH, '#666', false);
    drawPixelText(ctx, `${player.hp}`, pad + 26 + hpBarW * hpPct * 0.5, pad + 2, {
      size: 11, color: '#fff', align: 'center', shadow: true
    });

    // === Ammo ===
    const ammoText = player.reloading
      ? (this.blinkOn ? 'RELOADING...' : '')
      : `AMMO: ${player.ammo}/${player.maxAmmo}`;
    const ammoColor = player.reloading ? '#ffaa00' : (player.ammo <= 5 ? '#ff4444' : '#fff');
    drawPixelText(ctx, ammoText, pad, pad + 24, { size: 13, color: ammoColor, shadow: true });

    // === Score (top center) ===
    const scoreStr = String(player.score).padStart(6, '0');
    drawPixelText(ctx, `SCORE: ${scoreStr}`, this.canvasW / 2, pad, {
      size: 14, color: '#ffe040', align: 'center', shadow: true
    });

    // === Level (top right) ===
    drawPixelText(ctx, `LVL ${level}`, this.canvasW - pad, pad, {
      size: 14, color: '#80cfff', align: 'right', shadow: true
    });

    // === Wave progress ===
    if (spawner) {
      const total = spawner.config.totalEnemies;
      const killed = spawner.totalSpawned - (spawner.config.bossWave && !spawner.bossSpawned ? 0 : 0);
      drawPixelText(ctx, `WAVE: ${spawner.totalSpawned}/${total}`, this.canvasW - pad, pad + 22, {
        size: 12, color: '#aaa', align: 'right', shadow: true
      });
    }
  }

  renderMenu(ctx, blinkOn) {
    const W = this.canvasW, H = this.canvasH;

    // Dark overlay
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, W, H);

    // Grid bg lines
    ctx.strokeStyle = 'rgba(0,80,160,0.25)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Title
    drawPixelText(ctx, 'SHOOT GAME', W / 2, H / 2 - 80, {
      size: 56, color: '#ffe040', align: 'center', shadow: true
    });
    drawPixelText(ctx, '>>> TOP-DOWN RETRO SHOOTER <<<', W / 2, H / 2 - 20, {
      size: 16, color: '#80cfff', align: 'center', shadow: true
    });

    // Instructions
    drawPixelText(ctx, 'ARROW KEYS / WASD  -  MOVE', W / 2, H / 2 + 20, {
      size: 14, color: '#aaa', align: 'center'
    });
    drawPixelText(ctx, 'MOUSE  -  AIM     CLICK  -  SHOOT', W / 2, H / 2 + 44, {
      size: 14, color: '#aaa', align: 'center'
    });

    if (blinkOn) {
      drawPixelText(ctx, 'PRESS ENTER OR CLICK TO START', W / 2, H / 2 + 90, {
        size: 18, color: '#00ff80', align: 'center', shadow: true
      });
    }
  }

  renderLevelComplete(ctx, level, score, countdown) {
    const W = this.canvasW, H = this.canvasH;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, H);

    drawPixelText(ctx, 'LEVEL COMPLETE!', W / 2, H / 2 - 60, {
      size: 40, color: '#ffe040', align: 'center', shadow: true
    });
    drawPixelText(ctx, `SCORE: ${String(score).padStart(6, '0')}`, W / 2, H / 2, {
      size: 22, color: '#fff', align: 'center', shadow: true
    });
    drawPixelText(ctx, `NEXT LEVEL IN ${Math.ceil(countdown)}...`, W / 2, H / 2 + 50, {
      size: 20, color: '#80cfff', align: 'center', shadow: true
    });
  }

  renderGameOver(ctx, score, won) {
    const W = this.canvasW, H = this.canvasH;

    ctx.fillStyle = won ? 'rgba(0,20,0,0.85)' : 'rgba(40,0,0,0.85)';
    ctx.fillRect(0, 0, W, H);

    const title = won ? 'YOU WIN!' : 'GAME OVER';
    const titleColor = won ? '#00ff80' : '#ff2020';
    drawPixelText(ctx, title, W / 2, H / 2 - 70, {
      size: 52, color: titleColor, align: 'center', shadow: true
    });
    drawPixelText(ctx, `FINAL SCORE: ${String(score).padStart(6, '0')}`, W / 2, H / 2 + 0, {
      size: 24, color: '#fff', align: 'center', shadow: true
    });
    if (this.blinkOn) {
      drawPixelText(ctx, 'PRESS ENTER OR CLICK TO CONTINUE', W / 2, H / 2 + 60, {
        size: 16, color: '#ffaa00', align: 'center', shadow: true
      });
    }
  }
}
