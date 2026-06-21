import { Particle } from '../types';

export class ParticleSystem {
  private particles: Particle[] = [];

  emit(
    x: number,
    y: number,
    config: { count: number; color: string; speed: number; life: number; size: number }
  ): void {
    for (let i = 0; i < config.count; i++) {
      const angle = (Math.PI * 2 * i) / config.count + (Math.random() - 0.5) * 0.5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * config.speed * (0.5 + Math.random()),
        vy: Math.sin(angle) * config.speed * (0.5 + Math.random()),
        life: config.life,
        maxLife: config.life,
        color: config.color,
        size: config.size,
      });
    }
  }

  update(dt: number): void {
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.life -= dt;
    }
  }

  getParticles(): Particle[] {
    return this.particles;
  }

  clear(): void {
    this.particles = [];
  }
}
