import { Enemy, EnemyConfig } from '../types';

let _eid = 0;
function eid(): string {
  return `enemy_${++_eid}`;
}

const ENEMY_DEFS: Record<string, Omit<Enemy, 'id' | 'activeWordId' | 'defeated' | 'reachedPlayer'>> = {
  slime: { type: 'slime', hp: 1, maxHp: 1, x: 0, y: 0, speed: 40, width: 24, height: 24 },
  goblin: { type: 'goblin', hp: 2, maxHp: 2, x: 0, y: 0, speed: 30, width: 28, height: 32 },
  boss_troll: { type: 'boss_troll', hp: 5, maxHp: 5, x: 0, y: 0, speed: 20, width: 48, height: 56 },
  bat: { type: 'bat', hp: 1, maxHp: 1, x: 0, y: 0, speed: 60, width: 20, height: 16 },
  thief: { type: 'thief', hp: 3, maxHp: 3, x: 0, y: 0, speed: 35, width: 28, height: 32 },
  rock: { type: 'rock', hp: 1, maxHp: 1, x: 0, y: 0, speed: 40, width: 24, height: 24 },
  cactus: { type: 'cactus', hp: 1, maxHp: 1, x: 0, y: 0, speed: 30, width: 20, height: 28 },
  opponent_car: { type: 'opponent_car', hp: 3, maxHp: 3, x: 0, y: 0, speed: 50, width: 48, height: 24 },
  // Boss kaiju — similar size to Ultraman (48×56), slow movement
  gomora: { type: 'gomora', hp: 3, maxHp: 15, x: 0, y: 0, speed: 18, width: 48, height: 56 },
  red_king: { type: 'red_king', hp: 5, maxHp: 15, x: 0, y: 0, speed: 16, width: 48, height: 56 },
  eleking: { type: 'eleking', hp: 7, maxHp: 15, x: 0, y: 0, speed: 20, width: 48, height: 56 },
  godzilla: { type: 'godzilla', hp: 10, maxHp: 15, x: 0, y: 0, speed: 14, width: 52, height: 56 },
  king_kong: { type: 'king_kong', hp: 10, maxHp: 15, x: 0, y: 0, speed: 16, width: 48, height: 56 },
  baltan: { type: 'baltan', hp: 10, maxHp: 15, x: 0, y: 0, speed: 22, width: 48, height: 56 },
  zetton: { type: 'zetton', hp: 11, maxHp: 15, x: 0, y: 0, speed: 12, width: 48, height: 56 },
  dark_zagi: { type: 'dark_zagi', hp: 15, maxHp: 15, x: 0, y: 0, speed: 14, width: 48, height: 56 },
};

export class EnemyController {
  private enemies: Enemy[] = [];
  private spawnQueue: EnemyConfig[] = [];
  private spawnTimer = 0;
  private spawnInterval = 1.0;
  private canvasH = 0;
  private spawnX = 0;

  init(configs: EnemyConfig[], canvasW: number, canvasH: number, spawnIntervalMs = 3000): void {
    // Expand each config by its count field so we spawn the right number of enemies
    this.spawnQueue = [];
    for (const config of configs) {
      for (let i = 0; i < config.count; i++) {
        this.spawnQueue.push({ ...config });
      }
    }
    this.enemies = [];
    this.spawnTimer = 0;
    this.spawnInterval = spawnIntervalMs / 1000; // convert ms to seconds
    this.canvasH = canvasH;
    this.spawnX = canvasW;
  }

  update(dt: number, speedMultiplier = 1): void {
    // Move existing enemies
    for (const enemy of this.enemies) {
      if (enemy.defeated || enemy.reachedPlayer) continue;
      enemy.x -= enemy.speed * speedMultiplier * dt;
    }

    // Spawn new enemies
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval && this.spawnQueue.length > 0) {
      this.spawnTimer = 0;
      const config = this.spawnQueue.shift()!;
      const def = ENEMY_DEFS[config.type];
      if (!def) return;
      const groundY = this.canvasH * 0.8 - def.height;
      const enemy: Enemy = {
        ...def,
        hp: config.hp,
        maxHp: config.hp,
        id: eid(),
        x: this.spawnX,
        y: def.type === 'bat' ? groundY - 60 : groundY,
        defeated: false,
        reachedPlayer: false,
        activeWordId: null,
      };
      this.enemies.push(enemy);
    }
  }

  getEnemies(): Enemy[] {
    return this.enemies;
  }

  getActiveCount(): number {
    return this.enemies.filter((e) => !e.defeated && !e.reachedPlayer).length;
  }

  allDefeated(): boolean {
    return this.spawnQueue.length === 0 && this.getActiveCount() === 0;
  }

  damageEnemy(id: string, damage: number): Enemy | null {
    const enemy = this.enemies.find((e) => e.id === id);
    if (!enemy || enemy.defeated) return null;
    enemy.hp -= damage;
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      enemy.defeated = true;
      enemy.activeWordId = null;
    }
    return enemy;
  }

  clear(): void {
    this.enemies = [];
    this.spawnQueue = [];
  }
}
