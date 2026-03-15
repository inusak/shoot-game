export function circlesOverlap(ax, ay, ar, bx, by, br) {
  const dx = ax - bx;
  const dy = ay - by;
  const rSum = ar + br;
  return dx * dx + dy * dy < rSum * rSum;
}

export function checkBulletEnemyCollisions(bullets, enemies) {
  let hits = 0;
  for (const bullet of bullets) {
    if (!bullet.alive || !bullet.ownedByPlayer) continue;
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      if (circlesOverlap(bullet.x, bullet.y, bullet.radius, enemy.x, enemy.y, enemy.radius)) {
        bullet.alive = false;
        enemy.takeDamage(bullet.damage);
        hits++;
        break;
      }
    }
  }
  return hits;
}

export function checkEnemyPlayerCollisions(enemies, player) {
  if (!player.alive) return;
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    if (circlesOverlap(enemy.x, enemy.y, enemy.radius, player.x, player.y, player.radius)) {
      player.takeDamage(enemy.damage, enemy.id);
    }
  }
}
