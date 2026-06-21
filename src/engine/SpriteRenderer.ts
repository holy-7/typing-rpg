import { Player, Enemy, ActiveWord, Particle, Obstacle, Opponent } from '../types';

const COLORS: Record<string, string> = {
  slime: '#4ecb71',
  goblin: '#8b5e3c',
  boss_troll: '#c0392b',
  bat: '#7d3c98',
  thief: '#2c3e50',
  barrier: '#95a5a6',
  pedestrian: '#f39c12',
  rock: '#7f8c8d',
  cactus: '#27ae60',
  opponent_car: '#e74c3c',
  player: '#3498db',
  player_car: '#2980b9',
};

export class SpriteRenderer {
  private ctx!: CanvasRenderingContext2D;
  private canvas!: HTMLCanvasElement;

  init(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false; // pixel-perfect
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  // The `scrollOffset` parameter is a plan-approved extension needed for
  // scrolling road-dash animation in racing mode. It is not part of the
  // minimal spec but was explicitly accepted in the implementation plan.
  drawBackground(scene: string, scrollOffset: number): void {
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (scene === 'monster' || scene === 'chase') {
      // Sky gradient
      const grad = this.ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#87CEEB');
      grad.addColorStop(0.7, '#90EE90');
      grad.addColorStop(1, '#228B22');
      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, w, h);
      // Ground
      this.ctx.fillStyle = '#8B4513';
      this.ctx.fillRect(0, h * 0.8, w, h * 0.2);
    } else {
      // Desert road
      this.ctx.fillStyle = '#EDC9AF';
      this.ctx.fillRect(0, 0, w, h);
      // Road
      this.ctx.fillStyle = '#555';
      this.ctx.fillRect(w * 0.3, 0, w * 0.4, h);
      // Dashed lines
      this.ctx.strokeStyle = '#FFD700';
      this.ctx.setLineDash([20, 20]);
      this.ctx.lineWidth = 3;
      this.ctx.beginPath();
      this.ctx.moveTo(w / 2, scrollOffset % 40);
      this.ctx.lineTo(w / 2, scrollOffset % 40 + h);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
    }
  }

  drawPlayer(player: Player): void {
    const { ctx } = this;
    const color = player.state === 'attacking' ? '#e74c3c' :
                   player.state === 'hurt' ? '#ff0' :
                   player.state === 'boosting' ? '#2ecc71' :
                   COLORS.player;
    ctx.fillStyle = color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    // Pixel eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(player.x + 4, player.y + 6, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 6, player.y + 8, 2, 2);
  }

  drawEnemy(enemy: Enemy): void {
    const { ctx } = this;
    const color = COLORS[enemy.type] || '#e74c3c';
    ctx.fillStyle = enemy.defeated ? '#555' : color;
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    // Eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(enemy.x + 4, enemy.y + 6, 4, 4);
    ctx.fillRect(enemy.x + 14, enemy.y + 6, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(enemy.x + 6, enemy.y + 8, 2, 2);
    ctx.fillRect(enemy.x + 16, enemy.y + 8, 2, 2);
    // Health bar
    if (enemy.maxHp > 1 && !enemy.defeated) {
      const barW = enemy.width;
      const barH = 4;
      const barX = enemy.x;
      const barY = enemy.y - 8;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(barX, barY, barW * (enemy.hp / enemy.maxHp), barH);
    }
  }

  drawObstacle(obstacle: Obstacle): void {
    const { ctx } = this;
    const color = COLORS[obstacle.type] || '#95a5a6';
    ctx.fillStyle = obstacle.cleared ? '#555' : color;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  }

  drawOpponent(opponent: Opponent): void {
    const { ctx } = this;
    ctx.fillStyle = COLORS.opponent_car;
    ctx.fillRect(opponent.x, opponent.y, opponent.width, opponent.height);
    // Windshield
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(opponent.x + 2, opponent.y - 8, opponent.width - 4, 6);
  }

  drawWord(word: ActiveWord): void {
    const { ctx } = this;
    const typed = word.word.slice(0, word.progress);
    const remaining = word.word.slice(word.progress);
    // Background bubble
    ctx.font = '12px monospace';
    const textW = ctx.measureText(word.word).width + 16;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(word.x - textW / 2, word.y - 20, textW, 20);
    ctx.fillStyle = '#fff';
    // Typed part in green
    if (typed) {
      ctx.fillStyle = '#2ecc71';
      ctx.fillText(typed, word.x - textW / 2 + 8, word.y - 5);
    }
    // Remaining part in white
    const typedW = typed ? ctx.measureText(typed).width : 0;
    ctx.fillStyle = '#fff';
    ctx.fillText(remaining, word.x - textW / 2 + 8 + typedW, word.y - 5);
  }

  drawParticle(particles: Particle[]): void {
    const { ctx } = this;
    for (const p of particles) {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  drawHUDIndicator(x: number, y: number, text: string, color = '#fff'): void {
    const { ctx } = this;
    ctx.fillStyle = color;
    ctx.font = '12px "Press Start 2P"';
    ctx.fillText(text, x, y);
  }
}
