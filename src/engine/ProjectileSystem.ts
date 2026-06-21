import type { Projectile, SkillType } from '../types';

let _pid = 0;
function pid(): string {
  return `proj_${++_pid}`;
}

export class ProjectileSystem {
  private projectiles: Projectile[] = [];

  spawn(
    skillType: SkillType,
    originX: number,
    originY: number,
    targetEnemyId: string,
    targetX: number,
    targetY: number,
    speed: number,
    damage: number,
    color: string,
    width: number,
    height: number,
  ): Projectile {
    const dx = targetX - originX;
    const dy = targetY - originY;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const p: Projectile = {
      id: pid(),
      skillType,
      x: originX,
      y: originY,
      targetEnemyId,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      speed,
      width,
      height,
      damage,
      color,
      trailTimer: 0,
    };
    this.projectiles.push(p);
    return p;
  }

  update(dt: number): void {
    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.trailTimer += dt;
    }
  }

  getProjectiles(): Projectile[] {
    return this.projectiles;
  }

  removeProjectile(id: string): void {
    this.projectiles = this.projectiles.filter((p) => p.id !== id);
  }

  clear(): void {
    this.projectiles = [];
  }
}
