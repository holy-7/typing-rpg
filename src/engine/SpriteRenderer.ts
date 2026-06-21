import { Player, Enemy, ActiveWord, Particle, Obstacle, Opponent, Projectile } from '../types';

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
    const px = player.x;
    const py = player.y;

    // Color timer blink when hurt (150ms cycle)
    const timerBlink = Math.floor(Date.now() / 150) % 2 === 0;
    const timerColor = player.state === 'hurt' && timerBlink ? '#FF0000'
      : player.state === 'boosting' ? '#00FFFF'
      : '#00BFFF';

    // Define Ultraman pixel blocks: {rx, ry, rw, rh, color} relative to (px, py)
    const S = '#E8E8E8'; // Silver
    const R = '#E83020'; // Red
    const Y = '#FFD700'; // Yellow eyes
    const B = '#111111'; // Black (outline/pupil)

    // Build block list
    const blocks: { rx: number; ry: number; rw: number; rh: number; color: string }[] = [];

    // -- HEAD CREST (silver fin) --
    blocks.push({ rx: 16, ry: 0, rw: 8, rh: 3, color: S });
    blocks.push({ rx: 14, ry: 3, rw: 12, rh: 2, color: S });

    // -- HEAD --
    blocks.push({ rx: 12, ry: 5, rw: 4, rh: 8, color: S });  // left silver
    blocks.push({ rx: 24, ry: 5, rw: 4, rh: 8, color: S });  // right silver
    blocks.push({ rx: 16, ry: 5, rw: 8, rh: 8, color: R });  // center red

    // Eyes (yellow ovals → two rects)
    blocks.push({ rx: 13, ry: 8, rw: 3, rh: 2, color: Y });  // left eye
    blocks.push({ rx: 24, ry: 8, rw: 3, rh: 2, color: Y });  // right eye

    // -- NECK --
    blocks.push({ rx: 15, ry: 13, rw: 10, rh: 3, color: S });

    // -- SHOULDERS --
    blocks.push({ rx: 8, ry: 16, rw: 24, rh: 3, color: S });

    // -- UPPER TORSO --
    blocks.push({ rx: 13, ry: 19, rw: 14, rh: 4, color: R });
    blocks.push({ rx: 15, ry: 19, rw: 10, rh: 4, color: S });  // silver chest stripe

    // Color Timer (round indicator on chest)
    blocks.push({ rx: 17, ry: 23, rw: 6, rh: 5, color: timerColor });
    blocks.push({ rx: 18, ry: 24, rw: 4, rh: 3, color: B });  // inner dark

    // -- LOWER TORSO --
    blocks.push({ rx: 13, ry: 28, rw: 14, rh: 5, color: R });

    // -- BELT --
    blocks.push({ rx: 12, ry: 33, rw: 16, rh: 2, color: S });

    // -- LEGS --
    blocks.push({ rx: 13, ry: 35, rw: 6, rh: 10, color: R });  // left leg
    blocks.push({ rx: 21, ry: 35, rw: 6, rh: 10, color: R });  // right leg

    // -- BOOTS --
    blocks.push({ rx: 12, ry: 45, rw: 8, rh: 4, color: S });   // left boot
    blocks.push({ rx: 20, ry: 45, rw: 8, rh: 4, color: S });   // right boot

    // -- ATTACKING: extended arms (Specium Ray pose) --
    if (player.state === 'attacking') {
      // Left arm braced
      blocks.push({ rx: 2, ry: 17, rw: 6, rh: 4, color: S });
      blocks.push({ rx: 0, ry: 14, rw: 3, rh: 7, color: R });
      // Right arm extended forward (beam pose)
      blocks.push({ rx: 38, ry: 17, rw: 16, rh: 4, color: S });
      blocks.push({ rx: 52, ry: 15, rw: 8, rh: 6, color: R });
    }

    // -- HURT: red tint overlay via additional red blocks with alpha --
    if (player.state === 'hurt') {
      ctx.globalAlpha = 0.3;
      for (const b of blocks) {
        if (b.color !== timerColor && b.color !== B) {
          ctx.fillStyle = '#FF0000';
          ctx.fillRect(px + b.rx, py + b.ry, b.rw, b.rh);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Draw all blocks
    for (const b of blocks) {
      ctx.fillStyle = b.color;
      ctx.fillRect(px + b.rx, py + b.ry, b.rw, b.rh);
    }

    // -- BOOSTING: energy particles rising from body --
    if (player.state === 'boosting') {
      const t = Date.now() / 100;
      for (let i = 0; i < 4; i++) {
        const ex = px + 10 + (i * 6);
        const ey = py - 4 - ((t + i * 1.5) % 3) * 6;
        ctx.fillStyle = '#00FFFF';
        ctx.fillRect(ex, ey, 2, 2);
      }
    }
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

  drawProjectile(p: Projectile): void {
    const { ctx } = this;
    if (p.skillType === 'specium_beam') {
      // Outer glow
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.width * 0.6, p.y - p.height * 1.8, p.width * 1.6, p.height * 3.6);
      // Colored envelope
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.width * 0.3, p.y - p.height * 0.5, p.width, p.height);
      // White-hot core
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(p.x - p.width * 0.15, p.y - p.height * 0.25, p.width * 0.7, p.height * 0.5);
      ctx.globalAlpha = 1;
    } else if (p.skillType === 'ultra_slash') {
      const cx = p.x;
      const cy = p.y;
      const r = p.width / 2;
      // Outer spinning ring (approximated as solid circle with glow)
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
      // Main disk
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      // Inner bright core
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHUDIndicator(x: number, y: number, text: string, color = '#fff'): void {
    const { ctx } = this;
    ctx.fillStyle = color;
    ctx.font = '12px "Press Start 2P"';
    ctx.fillText(text, x, y);
  }
}
