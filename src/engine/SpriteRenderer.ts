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

    // Colors
    const SK = '#F5D0A9'; // skin
    const HK = '#1A1A2E'; // hair black
    const GD = '#FFD700'; // gold
    const CR = '#E83020'; // cinnabar red
    const BL = '#2B4C7E'; // 青黛蓝 robe
    const B2 = '#3A5F9A'; // lighter blue (robe highlight)
    const C2 = '#A93226'; // darker cape
    const PK = '#F5E6CA'; // parchment (cape inner)
    const WT = '#FDFEFE'; // white
    const BK = '#111111'; // black
    const JY = '#7CCD7C'; // jade green
    const BN = '#2C1810'; // boot brown
    const blocks: { rx: number; ry: number; rw: number; rh: number; color: string }[] = [];

    // ── CAPE (behind body, wider) ──
    // Cape upper — from shoulders, wider than body
    blocks.push({ rx: 4, ry: 18, rw: 32, rh: 3, color: C2 });
    blocks.push({ rx: 2, ry: 21, rw: 36, rh: 3, color: CR });
    blocks.push({ rx: 0, ry: 24, rw: 40, rh: 3, color: CR });
    blocks.push({ rx: 1, ry: 27, rw: 38, rh: 3, color: C2 });
    // Cape mid — flowing wider, layered blocks for drape effect
    blocks.push({ rx: 0, ry: 30, rw: 40, rh: 2, color: CR });
    blocks.push({ rx: 2, ry: 32, rw: 36, rh: 2, color: C2 });
    blocks.push({ rx: 0, ry: 34, rw: 40, rh: 2, color: CR });
    blocks.push({ rx: 1, ry: 36, rw: 38, rh: 2, color: C2 });
    // Cape lower — widest at bottom, flowing
    blocks.push({ rx: 0, ry: 38, rw: 40, rh: 2, color: CR });
    blocks.push({ rx: 1, ry: 40, rw: 38, rh: 2, color: C2 });
    // Cape inner lining (parchment) visible at bottom edge
    blocks.push({ rx: 4, ry: 42, rw: 32, rh: 2, color: PK });
    // Cape tips
    blocks.push({ rx: 2, ry: 44, rw: 12, rh: 2, color: CR });
    blocks.push({ rx: 26, ry: 44, rw: 12, rh: 2, color: CR });

    // ── HAIR flowing behind ──
    blocks.push({ rx: 10, ry: 14, rw: 5, rh: 8, color: HK });
    blocks.push({ rx: 25, ry: 14, rw: 5, rh: 8, color: HK });

    // ── HEAD + FACE ──
    // Face base
    blocks.push({ rx: 14, ry: 4, rw: 12, rh: 10, color: SK });
    // Hair top
    blocks.push({ rx: 12, ry: 2, rw: 16, rh: 3, color: HK });
    blocks.push({ rx: 10, ry: 4, rw: 4, rh: 4, color: HK });
    blocks.push({ rx: 26, ry: 4, rw: 4, rh: 4, color: HK });
    // Eyes
    blocks.push({ rx: 16, ry: 7, rw: 3, rh: 2, color: BK });
    blocks.push({ rx: 21, ry: 7, rw: 3, rh: 2, color: BK });
    // Cinnabar mark (眉心朱砂)
    blocks.push({ rx: 19, ry: 5, rw: 2, rh: 2, color: CR });
    // Eyebrows
    blocks.push({ rx: 15, ry: 5, rw: 5, rh: 1, color: HK });
    blocks.push({ rx: 20, ry: 5, rw: 5, rh: 1, color: HK });

    // ── CROWN (金色玉冠) ──
    blocks.push({ rx: 15, ry: 0, rw: 10, rh: 2, color: GD });  // crown top
    blocks.push({ rx: 14, ry: 2, rw: 12, rh: 1, color: GD });  // crown base
    blocks.push({ rx: 17, ry: 0, rw: 2, rh: 3, color: JY });   // jade stud
    blocks.push({ rx: 21, ry: 0, rw: 2, rh: 3, color: JY });   // jade stud
    // Crown side fins
    blocks.push({ rx: 12, ry: 1, rw: 2, rh: 4, color: GD });
    blocks.push({ rx: 26, ry: 1, rw: 2, rh: 4, color: GD });

    // ── NECK ──
    blocks.push({ rx: 16, ry: 14, rw: 8, rh: 2, color: SK });

    // ── COLLAR (交领) ──
    blocks.push({ rx: 12, ry: 16, rw: 5, rh: 3, color: BL });  // left collar
    blocks.push({ rx: 23, ry: 16, rw: 5, rh: 3, color: BL });  // right collar
    blocks.push({ rx: 17, ry: 16, rw: 6, rh: 2, color: B2 });  // collar inner V

    // ── SHOULDERS ──
    blocks.push({ rx: 8, ry: 19, rw: 24, rh: 3, color: BL });

    // ── UPPER ROBE (青黛蓝劲装) ──
    blocks.push({ rx: 11, ry: 22, rw: 18, rh: 5, color: BL });
    // Gold cloud pattern (cloud-motif pixels)
    blocks.push({ rx: 12, ry: 22, rw: 4, rh: 2, color: GD });
    blocks.push({ rx: 24, ry: 22, rw: 4, rh: 2, color: GD });
    blocks.push({ rx: 14, ry: 25, rw: 3, rh: 2, color: GD });
    blocks.push({ rx: 23, ry: 25, rw: 3, rh: 2, color: GD });

    // ── CHEST BADGE (鎏金徽章 "拯") ──
    blocks.push({ rx: 16, ry: 27, rw: 8, rh: 6, color: GD });  // badge outer
    blocks.push({ rx: 17, ry: 28, rw: 6, rh: 4, color: CR });  // inner red
    blocks.push({ rx: 19, ry: 29, rw: 2, rh: 2, color: GD });  // hint of "拯"

    // ── LOWER ROBE ──
    blocks.push({ rx: 11, ry: 33, rw: 18, rh: 4, color: BL });
    blocks.push({ rx: 13, ry: 35, rw: 3, rh: 2, color: GD });  // cloud
    blocks.push({ rx: 24, ry: 35, rw: 3, rh: 2, color: GD });

    // ── BELT (宽鎏金玉带) ──
    blocks.push({ rx: 10, ry: 37, rw: 20, rh: 2, color: GD });  // belt top
    blocks.push({ rx: 10, ry: 39, rw: 20, rh: 2, color: GD });  // belt bottom
    // Jade pendant (白玉平安扣)
    blocks.push({ rx: 17, ry: 41, rw: 6, rh: 3, color: WT });
    blocks.push({ rx: 18, ry: 42, rw: 4, rh: 1, color: JY });
    // Gold tassels
    blocks.push({ rx: 17, ry: 44, rw: 2, rh: 4, color: GD });
    blocks.push({ rx: 21, ry: 44, rw: 2, rh: 4, color: GD });

    // ── PANTS (黑色束脚裤) ──
    blocks.push({ rx: 13, ry: 46, rw: 5, rh: 8, color: BK });
    blocks.push({ rx: 22, ry: 46, rw: 5, rh: 8, color: BK });

    // ── LEG WRAPS (红色交叉云纹绑带) ──
    // Left leg wraps
    blocks.push({ rx: 12, ry: 48, rw: 7, rh: 1, color: CR });
    blocks.push({ rx: 13, ry: 50, rw: 7, rh: 1, color: CR });
    blocks.push({ rx: 12, ry: 52, rw: 7, rh: 1, color: CR });
    // Right leg wraps
    blocks.push({ rx: 21, ry: 48, rw: 7, rh: 1, color: CR });
    blocks.push({ rx: 22, ry: 50, rw: 7, rh: 1, color: CR });
    blocks.push({ rx: 21, ry: 52, rw: 7, rh: 1, color: CR });

    // ── BOOTS ──
    blocks.push({ rx: 11, ry: 54, rw: 9, rh: 4, color: BN });
    blocks.push({ rx: 20, ry: 54, rw: 9, rh: 4, color: BN });
    // Boot soles
    blocks.push({ rx: 11, ry: 58, rw: 9, rh: 2, color: BK });
    blocks.push({ rx: 20, ry: 58, rw: 9, rh: 2, color: BK });

    // ── ATTACKING: right hand extends forward, cape flares ──
    if (player.state === 'attacking') {
      blocks.push({ rx: 36, ry: 22, rw: 12, rh: 3, color: SK });  // arm
      blocks.push({ rx: 44, ry: 21, rw: 4, rh: 5, color: BL });   // sleeve
      blocks.push({ rx: 48, ry: 22, rw: 4, rh: 3, color: SK });   // hand
      // Cape flare wider
      blocks.push({ rx: 0, ry: 21, rw: 2, rh: 16, color: C2 });
      blocks.push({ rx: 38, ry: 21, rw: 2, rh: 16, color: C2 });
    }

    // ── HURT: red flash overlay ──
    if (player.state === 'hurt') {
      ctx.globalAlpha = 0.25;
      for (const b of blocks) {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(px + b.rx, py + b.ry, b.rw, b.rh);
      }
      ctx.globalAlpha = 1;
    }

    // Draw all blocks
    for (const b of blocks) {
      ctx.fillStyle = b.color;
      ctx.fillRect(px + b.rx, py + b.ry, b.rw, b.rh);
    }

    // ── BOOSTING: gold glow from badge and crown ──
    if (player.state === 'boosting') {
      const t = Date.now() / 120;
      for (let i = 0; i < 5; i++) {
        const ex = px + 14 + (i * 4);
        const ey = py - 2 - ((t + i * 0.7) % 3) * 5;
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(ex, ey, 2, 2);
      }
    }
  }

  drawEnemy(enemy: Enemy): void {
    const { ctx } = this;
    if (enemy.defeated) {
      ctx.fillStyle = '#555';
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      return;
    }
    // Boss kaiju — render with pixel art
    if (this.isBoss(enemy.type)) {
      this.drawBossArt(enemy);
      return;
    }
    const color = COLORS[enemy.type] || '#e74c3c';
    ctx.fillStyle = color;
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    // Eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(enemy.x + 4, enemy.y + 6, 4, 4);
    ctx.fillRect(enemy.x + 14, enemy.y + 6, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(enemy.x + 6, enemy.y + 8, 2, 2);
    ctx.fillRect(enemy.x + 16, enemy.y + 8, 2, 2);
    // Health bar — show for any multi-HP enemy
    if (enemy.maxHp > 1) {
      this.drawHealthBar(enemy.x, enemy.y, enemy.width, enemy.hp, enemy.maxHp);
    }
  }

  private isBoss(type: string): boolean {
    return ['gomora', 'red_king', 'eleking', 'godzilla', 'king_kong', 'baltan', 'zetton', 'dark_zagi'].includes(type);
  }

  private drawHealthBar(x: number, y: number, w: number, hp: number, maxHp: number): void {
    const { ctx } = this;
    const barH = 5;
    const barY = y - 10;
    ctx.fillStyle = '#333';
    ctx.fillRect(x, barY, w, barH);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(x, barY, w * (hp / maxHp), barH);
    // Boss HP numbers
    if (maxHp >= 3) {
      ctx.fillStyle = '#fff';
      ctx.font = '8px monospace';
      ctx.fillText(`${hp}/${maxHp}`, x + w + 4, barY + 5);
    }
  }

  private drawBossArt(enemy: Enemy): void {
    const { ctx } = this;
    const ex = enemy.x;
    const ey = enemy.y;
    const blocks = this.getBossBlocks(enemy.type);
    for (const b of blocks) {
      ctx.fillStyle = b.color;
      ctx.fillRect(ex + b.rx, ey + b.ry, b.rw, b.rh);
    }
    // Health bar
    this.drawHealthBar(enemy.x, enemy.y, enemy.width, enemy.hp, enemy.maxHp);
  }

  private getBossBlocks(type: string): { rx: number; ry: number; rw: number; rh: number; color: string }[] {
    // Color palettes
    const BR = '#8B4513'; const OR = '#D2691E'; const DB = '#3E1F00';
    const RD = '#C0392B'; const DR = '#7B241C'; const PK = '#F5B7B1';
    const YW = '#F1C40F'; const WT = '#FDFEFE'; const BK = '#1A1A1A';
    const DG = '#1E5631'; const GN = '#4C9F70'; const GR = '#7F8C8D';
    const BN = '#6B4226'; const TN = '#C4A882';
    const PU = '#7D3C98'; const DP = '#4A235A'; const LV = '#BB8FCE';
    const GL = '#F4D03F'; const OG = '#E67E22';
    const RR = '#E83020'; const SB = '#2C3E50';
    const blocks: { rx: number; ry: number; rw: number; rh: number; color: string }[] = [];

    switch (type) {
      case 'gomora': // Brown horned kaiju
        blocks.push(
          { rx: 20, ry: 0, rw: 8, rh: 6, color: OR },  // horn
          { rx: 10, ry: 6, rw: 28, rh: 8, color: BR },  // head
          { rx: 16, ry: 9, rw: 4, rh: 3, color: WT },   // eye
          { rx: 28, ry: 9, rw: 4, rh: 3, color: WT },   // eye
          { rx: 12, ry: 14, rw: 24, rh: 6, color: OR }, // shoulders
          { rx: 10, ry: 20, rw: 28, rh: 14, color: BR },// body
          { rx: 16, ry: 24, rw: 16, rh: 6, color: OR }, // belly
          { rx: 12, ry: 34, rw: 10, rh: 12, color: BR },// left leg
          { rx: 26, ry: 34, rw: 10, rh: 12, color: BR },// right leg
          { rx: 10, ry: 46, rw: 12, rh: 4, color: DB }, // left foot
          { rx: 26, ry: 46, rw: 12, rh: 4, color: DB }, // right foot
          { rx: 2, ry: 22, rw: 8, rh: 4, color: OR },   // left arm
          { rx: 38, ry: 22, rw: 8, rh: 4, color: OR },  // right arm
        );
        break;
      case 'red_king': // Red bulky kaiju
        blocks.push(
          { rx: 18, ry: 0, rw: 12, rh: 8, color: DR },  // head
          { rx: 22, ry: 4, rw: 4, rh: 3, color: WT },   // eye
          { rx: 6, ry: 8, rw: 36, rh: 6, color: RD },   // shoulder bar
          { rx: 2, ry: 14, rw: 10, rh: 18, color: RD }, // left arm (big!)
          { rx: 36, ry: 14, rw: 10, rh: 18, color: RD },// right arm (big!)
          { rx: 12, ry: 14, rw: 24, rh: 18, color: DR },// torso
          { rx: 16, ry: 18, rw: 16, rh: 8, color: RD }, // chest
          { rx: 14, ry: 32, rw: 8, rh: 14, color: DR }, // left leg
          { rx: 26, ry: 32, rw: 8, rh: 14, color: DR }, // right leg
          { rx: 12, ry: 46, rw: 10, rh: 4, color: RD }, // left foot
          { rx: 26, ry: 46, rw: 10, rh: 4, color: RD }, // right foot
          { rx: 0, ry: 28, rw: 6, rh: 6, color: PK },   // left fist
          { rx: 42, ry: 28, rw: 6, rh: 6, color: PK },  // right fist
        );
        break;
      case 'eleking': // Yellow eel kaiju
        blocks.push(
          { rx: 22, ry: 0, rw: 4, rh: 6, color: YW },   // antenna
          { rx: 16, ry: 4, rw: 16, rh: 6, color: WT },  // head
          { rx: 20, ry: 6, rw: 3, rh: 2, color: BK },   // eye
          { rx: 26, ry: 6, rw: 3, rh: 2, color: BK },   // eye
          { rx: 14, ry: 10, rw: 20, rh: 6, color: YW }, // neck
          { rx: 12, ry: 16, rw: 24, rh: 14, color: WT },// body
          { rx: 16, ry: 20, rw: 4, rh: 4, color: BK },  // spot
          { rx: 28, ry: 24, rw: 4, rh: 4, color: BK },  // spot
          { rx: 22, ry: 18, rw: 4, rh: 4, color: BK },  // spot
          { rx: 10, ry: 30, rw: 28, rh: 10, color: YW },// lower body
          { rx: 8, ry: 40, rw: 6, rh: 8, color: WT },   // tail left
          { rx: 34, ry: 40, rw: 6, rh: 8, color: WT },  // tail right
          { rx: 8, ry: 16, rw: 4, rh: 8, color: YW },   // left arm
          { rx: 36, ry: 16, rw: 4, rh: 8, color: YW },  // right arm
        );
        break;
      case 'godzilla': // Dark green spiky kaiju
        blocks.push(
          { rx: 16, ry: 0, rw: 4, rh: 3, color: GN }, { rx: 22, ry: 0, rw: 4, rh: 3, color: GN },
          { rx: 18, ry: 1, rw: 4, rh: 3, color: GN }, { rx: 20, ry: 2, rw: 4, rh: 3, color: GN },
          { rx: 12, ry: 4, rw: 28, rh: 8, color: DG }, // head
          { rx: 18, ry: 8, rw: 4, rh: 2, color: WT },  // eye
          { rx: 30, ry: 8, rw: 4, rh: 2, color: WT },  // eye
          { rx: 10, ry: 12, rw: 32, rh: 6, color: DG },// neck
          { rx: 18, ry: 4, rw: 3, rh: 4, color: GN },  // back spike
          { rx: 24, ry: 3, rw: 3, rh: 4, color: GN },  // back spike
          { rx: 8, ry: 18, rw: 36, rh: 14, color: DG },// body
          { rx: 14, ry: 8, rw: 4, rh: 4, color: GN },  // back spike
          { rx: 34, ry: 7, rw: 4, rh: 5, color: GN },  // back spike
          { rx: 28, ry: 6, rw: 4, rh: 4, color: GN },  // back spike
          { rx: 10, ry: 32, rw: 12, rh: 12, color: DG },// left leg
          { rx: 30, ry: 32, rw: 12, rh: 12, color: DG },// right leg
          { rx: 8, ry: 44, rw: 14, rh: 4, color: GR }, // left foot
          { rx: 30, ry: 44, rw: 14, rh: 4, color: GR },// right foot
          { rx: 42, ry: 20, rw: 10, rh: 4, color: DG },// tail
        );
        break;
      case 'king_kong': // Brown gorilla kaiju
        blocks.push(
          { rx: 14, ry: 0, rw: 20, rh: 10, color: BN }, // head
          { rx: 18, ry: 2, rw: 4, rh: 3, color: BK },   // left eye
          { rx: 26, ry: 2, rw: 4, rh: 3, color: BK },   // right eye
          { rx: 16, ry: 4, rw: 16, rh: 4, color: TN },  // brow
          { rx: 10, ry: 10, rw: 28, rh: 8, color: DB }, // shoulders
          { rx: 2, ry: 18, rw: 10, rh: 20, color: BN }, // left arm (long!)
          { rx: 0, ry: 34, rw: 8, rh: 6, color: DB },   // left fist
          { rx: 36, ry: 18, rw: 10, rh: 20, color: BN },// right arm (long!)
          { rx: 40, ry: 34, rw: 8, rh: 6, color: DB },  // right fist
          { rx: 12, ry: 18, rw: 24, rh: 16, color: BN },// torso
          { rx: 16, ry: 22, rw: 16, rh: 8, color: TN }, // chest
          { rx: 14, ry: 34, rw: 8, rh: 12, color: BN }, // left leg
          { rx: 26, ry: 34, rw: 8, rh: 12, color: BN }, // right leg
          { rx: 12, ry: 46, rw: 10, rh: 4, color: DB }, // left foot
          { rx: 26, ry: 46, rw: 10, rh: 4, color: DB }, // right foot
        );
        break;
      case 'baltan': // Purple alien kaiju
        blocks.push(
          { rx: 12, ry: 0, rw: 4, rh: 6, color: LV },   // left antenna
          { rx: 32, ry: 0, rw: 4, rh: 6, color: LV },   // right antenna
          { rx: 14, ry: 4, rw: 20, rh: 8, color: PU },  // head
          { rx: 16, ry: 8, rw: 3, rh: 2, color: GL },   // left eye
          { rx: 28, ry: 8, rw: 3, rh: 2, color: GL },   // right eye
          { rx: 12, ry: 12, rw: 24, rh: 4, color: DP }, // neck
          { rx: 8, ry: 16, rw: 32, rh: 12, color: PU }, // torso
          { rx: 12, ry: 20, rw: 24, rh: 4, color: LV }, // chest stripe
          { rx: 2, ry: 14, rw: 8, rh: 12, color: DP },  // left claw
          { rx: 38, ry: 14, rw: 8, rh: 12, color: DP }, // right claw
          { rx: 0, ry: 18, rw: 4, rh: 6, color: LV },   // left pincer
          { rx: 44, ry: 18, rw: 4, rh: 6, color: LV },  // right pincer
          { rx: 14, ry: 28, rw: 20, rh: 10, color: PU },// lower body
          { rx: 14, ry: 38, rw: 6, rh: 10, color: DP }, // left leg
          { rx: 28, ry: 38, rw: 6, rh: 10, color: DP }, // right leg
          { rx: 12, ry: 48, rw: 8, rh: 4, color: PU },  // left foot
          { rx: 28, ry: 48, rw: 8, rh: 4, color: PU },  // right foot
        );
        break;
      case 'zetton': // Black/gold geometric kaiju
        blocks.push(
          { rx: 14, ry: 0, rw: 20, rh: 10, color: BK }, // head
          { rx: 16, ry: 2, rw: 6, rh: 4, color: GL },   // left face mark
          { rx: 26, ry: 2, rw: 6, rh: 4, color: GL },   // right face mark
          { rx: 22, ry: 4, rw: 4, rh: 3, color: OG },   // center face glow
          { rx: 12, ry: 10, rw: 24, rh: 4, color: BK }, // neck
          { rx: 10, ry: 14, rw: 28, rh: 14, color: BK },// body
          { rx: 14, ry: 18, rw: 20, rh: 4, color: GL }, // chest mark
          { rx: 18, ry: 24, rw: 12, rh: 4, color: OG }, // belt
          { rx: 10, ry: 28, rw: 12, rh: 12, color: BK },// left leg
          { rx: 26, ry: 28, rw: 12, rh: 12, color: BK },// right leg
          { rx: 8, ry: 40, rw: 14, rh: 4, color: GL },  // left foot
          { rx: 26, ry: 40, rw: 14, rh: 4, color: GL }, // right foot
          { rx: 8, ry: 16, rw: 4, rh: 12, color: BK },  // left arm
          { rx: 36, ry: 16, rw: 4, rh: 12, color: BK }, // right arm
        );
        break;
      case 'dark_zagi': // Black/red ultimate boss
        blocks.push(
          { rx: 16, ry: 0, rw: 16, rh: 8, color: BK },  // head
          { rx: 20, ry: 2, rw: 3, rh: 3, color: RR },   // left red eye
          { rx: 26, ry: 2, rw: 3, rh: 3, color: RR },   // right red eye
          { rx: 14, ry: 8, rw: 20, rh: 4, color: SB },  // neck
          { rx: 8, ry: 12, rw: 32, rh: 6, color: BK },  // shoulders
          { rx: 12, ry: 18, rw: 24, rh: 14, color: BK },// torso
          { rx: 16, ry: 22, rw: 16, rh: 6, color: RR }, // red chest
          { rx: 4, ry: 14, rw: 6, rh: 14, color: BK },  // left arm
          { rx: 2, ry: 22, rw: 6, rh: 8, color: RR },   // left forearm
          { rx: 38, ry: 14, rw: 6, rh: 14, color: BK }, // right arm
          { rx: 40, ry: 22, rw: 6, rh: 8, color: RR },  // right forearm
          { rx: 14, ry: 32, rw: 8, rh: 14, color: BK }, // left leg
          { rx: 26, ry: 32, rw: 8, rh: 14, color: BK }, // right leg
          { rx: 12, ry: 46, rw: 10, rh: 4, color: RR }, // left foot
          { rx: 26, ry: 46, rw: 10, rh: 4, color: RR }, // right foot
        );
        break;
    }
    return blocks;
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
