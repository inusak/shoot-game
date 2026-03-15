export function getLevelConfig(level) {
  if (level === 1) {
    return {
      totalEnemies: 20,
      spawnInterval: 2.5,
      maxOnScreen: 4,
      mix: [{ type: 'basic', weight: 1 }],
      bossWave: false,
    };
  }
  if (level === 2) {
    return {
      totalEnemies: 35,
      spawnInterval: 2.0,
      maxOnScreen: 6,
      mix: [
        { type: 'basic', weight: 0.6 },
        { type: 'fast', weight: 0.4 },
      ],
      bossWave: false,
    };
  }
  if (level === 3) {
    return {
      totalEnemies: 50,
      spawnInterval: 1.5,
      maxOnScreen: 8,
      mix: [
        { type: 'basic', weight: 0.4 },
        { type: 'fast', weight: 0.4 },
        { type: 'tank', weight: 0.2 },
      ],
      bossWave: true, // 3 tanks at the end
      bossCount: 3,
    };
  }
  // Level 4+ procedural scaling
  const extra = level - 3;
  return {
    totalEnemies: Math.floor(50 + extra * 15),
    spawnInterval: Math.max(0.8, 1.5 - extra * 0.15),
    maxOnScreen: Math.min(12, 8 + extra),
    mix: [
      { type: 'basic', weight: 0.3 },
      { type: 'fast', weight: 0.4 },
      { type: 'tank', weight: 0.3 },
    ],
    bossWave: level % 2 === 0,
    bossCount: 2 + Math.floor(extra / 2),
  };
}
