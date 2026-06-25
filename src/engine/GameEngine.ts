import { EventBus } from './EventBus';
import { InputHandler } from './InputHandler';
import { GameLoop } from './GameLoop';
import { SpriteRenderer } from './SpriteRenderer';
import { WordManager } from './WordManager';
import { EnemyController } from './EnemyController';
import { ParticleSystem } from './ParticleSystem';
import { ProjectileSystem } from './ProjectileSystem';
import { CollisionDetector } from './CollisionDetector';
import { calculateWPM, calculateAccuracy, calculateStars, calculateScore } from '../utils/wpmCalculator';
import wordTranslations from '../data/word-translations.json';

const WL = wordTranslations as Record<string, string>;
function tr(word: string): string { return WL[word] || ''; }

import type {
  LevelDef, GameStats, Player, EngineCommand, SkillType,
} from '../types';

// ── Skill Definitions ──
interface SkillDef {
  id: SkillType;
  name: string;
  damage: number;
  projectileSpeed: number;
  projectileWidth: number;
  projectileHeight: number;
  color: string;
  hitParticles: { count: number; color: string; speed: number; life: number; size: number };
  trailParticles: { interval: number; count: number; color: string; speed: number; life: number; size: number };
  attackPoseDuration: number;
}

const SKILL_DEFS: Record<SkillType, SkillDef> = {
  specium_beam: {
    id: 'specium_beam',
    name: 'Specium Beam',
    damage: 1,
    projectileSpeed: 420,
    projectileWidth: 28,
    projectileHeight: 10,
    color: '#FFEE88',
    hitParticles: { count: 14, color: '#FFD700', speed: 120, life: 0.55, size: 4 },
    trailParticles: { interval: 0.03, count: 2, color: '#FFFACD', speed: 20, life: 0.2, size: 2 },
    attackPoseDuration: 0.35,
  },
  ultra_slash: {
    id: 'ultra_slash',
    name: 'Ultra Slash',
    damage: 2,
    projectileSpeed: 340,
    projectileWidth: 18,
    projectileHeight: 18,
    color: '#FF6666',
    hitParticles: { count: 10, color: '#FF4444', speed: 90, life: 0.4, size: 3 },
    trailParticles: { interval: 0.04, count: 3, color: '#FFAAAA', speed: 30, life: 0.15, size: 1.5 },
    attackPoseDuration: 0.28,
  },
};

export class GameEngine {
  // Sub-modules
  bus = new EventBus();
  input = new InputHandler();
  renderer = new SpriteRenderer();
  wordMgr!: WordManager;
  enemies = new EnemyController();
  particles = new ParticleSystem();
  projectiles = new ProjectileSystem();
  private loop!: GameLoop;
  private player!: Player;
  private level!: LevelDef;
  private paused = false;
  private ended = false;

  // Stats
  private stats: GameStats = {
    wpm: 0, accuracy: 100, combo: 0, maxCombo: 0, score: 0,
    wordsTyped: 0, correctKeystrokes: 0, totalKeystrokes: 0, elapsedTime: 0,
  };

  private elapsedTime = 0;
  private wordTimer = 0;
  private canvasW = 0;
  private canvasH = 0;
  private speedMul = 1;

  init(canvas: HTMLCanvasElement, level: LevelDef, wordBank: string[]): void {
    this.level = level;
    this.renderer.init(canvas);
    this.canvasW = canvas.width;
    this.canvasH = canvas.height;
    this.wordMgr = new WordManager(wordBank);
    this.paused = false;
    this.ended = false;

    // Player setup — 国风像素角色 (40x60)
    this.player = {
      x: 60,
      y: canvas.height * 0.8 - 60,
      width: 40,
      height: 60,
      health: level.settings.playerHealth,
      maxHealth: level.settings.playerHealth,
      state: 'idle',
      stateTimer: 0,
    };

    // Enemies — spawn interval = 1.5× word interval so enemies don't pile up
    const spawnInterval = level.settings.wordInterval * 1.5;
    this.enemies.init(level.enemies, canvas.width, canvas.height, spawnInterval);

    this.loop = new GameLoop((dt) => this.frame(dt));
  }

  private frame(dt: number): void {
    if (this.paused || this.ended) return;

    // 1. Input: read buffer
    const buffer = this.input.getBuffer();

    // 2. Word matching
    if (buffer.length > 0) {
      const result = this.wordMgr.processInput(buffer);
      if (result.matched) {
        // Word completed — fire skill projectile!
        this.bus.emit('word:wrong', { word: '', input: '' }); // clear HUD active word
        const enemy = this.enemies.getEnemies().find((e) => e.activeWordId === result.matched!.id);
        if (enemy && !enemy.defeated) {
          enemy.activeWordId = null;
          this.stats.wordsTyped++;
          this.stats.combo++;
          if (this.stats.combo > this.stats.maxCombo) {
            this.stats.maxCombo = this.stats.combo;
          }
          // Select skill: Ultra Slash at combo 5+
          const skillType: SkillType = this.stats.combo >= 5 ? 'ultra_slash' : 'specium_beam';
          const def = SKILL_DEFS[skillType];
          // Spawn projectile from player toward enemy
          const originX = this.player.x + this.player.width;
          const originY = this.player.y + this.player.height * 0.4;
          const targetX = enemy.x + enemy.width / 2;
          const targetY = enemy.y + enemy.height / 2;
          this.projectiles.spawn(
            skillType, originX, originY, enemy.id,
            targetX, targetY, def.projectileSpeed, def.damage,
            def.color, def.projectileWidth, def.projectileHeight,
          );
          // Attack pose
          this.player.state = 'attacking';
          this.player.stateTimer = def.attackPoseDuration;
        }
        // Always count keystrokes even if enemy already dead (orphaned word cleanup)
        this.stats.correctKeystrokes += result.matched.word.length;
        this.stats.totalKeystrokes += result.matched.word.length;
        this.input.clearBuffer();
      } else if (result.wrong) {
        this.stats.combo = 0;
        this.bus.emit('word:wrong', { word: '', input: buffer });
        this.player.state = 'hurt';
        this.player.stateTimer = 0.1;
        this.stats.totalKeystrokes += buffer.length;
        this.input.clearBuffer();
      } else {
        // Partial match -- emit updated progress to UI
        const partialWord = this.wordMgr.getActiveWords().find((w) => w.progress > 0);
        if (partialWord) {
          this.bus.emit('word:active', {
            word: partialWord.word,
            progress: partialWord.progress,
            targetId: partialWord.targetId,
            translation: tr(partialWord.word),
          });
        }
      }
    }

    // 3. Update enemies (speed = level base × player multiplier)
    this.enemies.update(dt, this.level.settings.enemySpeed * this.speedMul);

    // 3.5 Emit frontmost enemy's word to HUD
    const frontmost = this.enemies.getEnemies()
      .filter((e) => !e.defeated && !e.reachedPlayer && e.activeWordId !== null)
      .sort((a, b) => a.x - b.x)[0]; // smallest x = closest to player
    if (frontmost?.activeWordId) {
      const fw = this.wordMgr.getActiveWords().find((w) => w.id === frontmost.activeWordId);
      if (fw) {
        this.bus.emit('word:active', { word: fw.word, progress: fw.progress, targetId: frontmost.id, translation: tr(fw.word) });
      }
    }

    // 4. Spawn words on enemies that need them
    this.wordTimer += dt;
    const wordInterval = this.level.settings.wordInterval / 1000;
    const activeWords = this.wordMgr.getActiveWords();
    const enemies = this.enemies.getEnemies();

    if (this.wordTimer >= wordInterval && activeWords.length < this.level.settings.maxActiveWords) {
      this.wordTimer = 0;
      // Find enemy that needs a word AND is not already targeted by a projectile
      const targetedIds = new Set(this.projectiles.getProjectiles().map((p) => p.targetEnemyId));
      const needsWord = enemies.find(
        (e) => !e.defeated && !e.reachedPlayer && e.activeWordId === null && !targetedIds.has(e.id),
      );
      if (needsWord) {
        const word = this.wordMgr.pickWord(
          this.level.settings.wordMinLen,
          this.level.settings.wordMaxLen
        );
        const aw = this.wordMgr.activateWord(
          needsWord.id,
          needsWord.x + needsWord.width / 2,
          needsWord.y - 10,
          word
        );
        needsWord.activeWordId = aw.id;
        this.bus.emit('word:active', { word: aw.word, progress: 0, targetId: needsWord.id, translation: tr(aw.word) });
      }
    }

    // Update word positions to follow enemies
    for (const aw of this.wordMgr.getActiveWords()) {
      const enemy = enemies.find((e) => e.activeWordId === aw.id);
      if (enemy) {
        this.wordMgr.updatePosition(aw.id, enemy.x + enemy.width / 2, enemy.y - 10);
      }
    }

    // 5. Collision: check if enemies reached player
    for (const enemy of enemies) {
      if (enemy.defeated || enemy.reachedPlayer) continue;
      if (CollisionDetector.reachedLine(enemy, this.player.x + this.player.width)) {
        enemy.reachedPlayer = true;
        // Clean up active word so it doesn't linger on the HUD
        if (enemy.activeWordId) {
          this.wordMgr.deactivateWord(enemy.activeWordId);
          this.bus.emit('word:wrong', { word: '', input: '' });
          enemy.activeWordId = null;
        }
        this.player.health--;
        this.particles.emit(this.player.x + 20, this.player.y + 30, {
          count: 8, color: '#e74c3c', speed: 60, life: 0.4, size: 3,
        });
        this.bus.emit('health:change', { current: this.player.health, max: this.player.maxHealth });
      }
    }

    // 6. Update particles
    this.particles.update(dt);

    // 6.5 Update projectiles & check collisions
    this.projectiles.update(dt);
    for (const p of this.projectiles.getProjectiles()) {
      const def = SKILL_DEFS[p.skillType];
      // Trail particles along flight path
      if (p.trailTimer >= def.trailParticles.interval) {
        p.trailTimer = 0;
        this.particles.emit(p.x, p.y, def.trailParticles);
      }
      // Check collision with target enemy
      const target = this.enemies.getEnemies().find((e) => e.id === p.targetEnemyId);
      if (target && !target.defeated && CollisionDetector.aabb(
        { x: p.x - p.width / 2, y: p.y - p.height / 2, width: p.width, height: p.height },
        { x: target.x, y: target.y, width: target.width, height: target.height },
      )) {
        // Hit! Clean up any active word BEFORE applying damage
        if (target.activeWordId) {
          this.wordMgr.deactivateWord(target.activeWordId);
          target.activeWordId = null;
        }
        // Apply damage
        const damaged = this.enemies.damageEnemy(target.id, p.damage);
        if (damaged?.defeated) {
          this.particles.emit(target.x + target.width / 2, target.y + target.height / 2, {
            count: 16, color: '#FFD700', speed: 140, life: 0.6, size: 5,
          });
        } else {
          this.particles.emit(target.x + target.width / 2, target.y, def.hitParticles);
        }
        this.projectiles.removeProjectile(p.id);
      } else if (
        p.x > this.canvasW + 60 || p.x < -60 ||
        p.y < -60 || p.y > this.canvasH + 60
      ) {
        // Off-screen cleanup
        this.projectiles.removeProjectile(p.id);
      }
    }

    // 7. Update player state timer
    if (this.player.stateTimer > 0) {
      this.player.stateTimer -= dt;
      if (this.player.stateTimer <= 0) {
        this.player.state = 'idle';
      }
    }

    // 8. Render
    this.renderer.clear();
    this.renderer.drawBackground(this.level.mode, 0);
    for (const enemy of enemies) {
      if (!enemy.reachedPlayer) {
        this.renderer.drawEnemy(enemy);
      }
    }
    this.renderer.drawPlayer(this.player);
    // Draw skill projectiles
    for (const p of this.projectiles.getProjectiles()) {
      this.renderer.drawProjectile(p);
    }
    for (const aw of this.wordMgr.getActiveWords()) {
      this.renderer.drawWord(aw);
    }
    this.renderer.drawParticle(this.particles.getParticles());

    // 9. Update stats
    this.elapsedTime += dt;
    this.stats.elapsedTime = this.elapsedTime;
    this.stats.wpm = calculateWPM(this.stats.wordsTyped, this.elapsedTime);
    this.stats.accuracy = calculateAccuracy(this.stats.correctKeystrokes, this.stats.totalKeystrokes);
    this.stats.score = calculateScore(this.stats.wpm, this.stats.accuracy, this.stats.maxCombo);
    this.bus.emit('stats:update', { ...this.stats });

    // 10. Check win/lose
    if (this.player.health <= 0) {
      this.endGame(false, 'fail.health');
      return;
    }
    if (this.elapsedTime >= this.level.settings.timeLimit) {
      this.endGame(false, 'fail.time');
      return;
    }
    // Win condition check by mode
    const wcType = this.level.settings.winCondition.type;
    if (
      wcType === 'defeatAll' ||
      wcType === 'catchThief' ||
      wcType === 'reachDistance' ||
      wcType === 'survive'
    ) {
      // All modes currently use allDefeated() as the win trigger.
      // reachDistance / survive will later track distance or timer separately.
      if (this.enemies.allDefeated()) {
        this.endGame(true, '');
        return;
      }
    }
  }

  private endGame(won: boolean, reason: string): void {
    this.ended = true;
    this.loop.stop();
    if (won) {
      const stars = calculateStars(
        this.stats.wpm, this.stats.accuracy,
        this.level.settings.timeLimit, this.elapsedTime
      );
      this.bus.emit('level:complete', {
        wpm: this.stats.wpm,
        accuracy: this.stats.accuracy,
        stars,
        score: this.stats.score,
        time: this.elapsedTime,
      });
    } else {
      this.bus.emit('level:fail', { reason, progress: this.enemies.getEnemies().filter((e) => e.defeated).length });
    }
  }

  setSpeedMultiplier(n: number): void {
    this.speedMul = n;
  }

  onCommand(cmd: EngineCommand): void {
    switch (cmd.type) {
      case 'game:pause':
        this.pause();
        break;
      case 'game:resume':
        this.resume();
        break;
      case 'game:restart':
        // INTENTIONALLY A NO-OP: restart is handled entirely by the React consumer layer.
        // When the player taps "Retry", GameScreen calls quitGame() then startGame(),
        // which destroys the old engine instance and creates a fresh one.
        // This prevents double-initialization and ensures clean state on restart.
        break;
      case 'game:quit':
        this.destroy();
        break;
    }
  }

  start(): void {
    this.input.attach();
    this.loop.start();
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  destroy(): void {
    this.loop.stop();
    this.input.detach();
    this.bus.removeAll();
    this.particles.clear();
    this.projectiles.clear();
    this.enemies.clear();
    this.wordMgr.clearAll();
  }

  getStats(): GameStats {
    return { ...this.stats };
  }
}
