import { EventBus } from './EventBus';
import { InputHandler } from './InputHandler';
import { GameLoop } from './GameLoop';
import { SpriteRenderer } from './SpriteRenderer';
import { WordManager } from './WordManager';
import { EnemyController } from './EnemyController';
import { ParticleSystem } from './ParticleSystem';
import { CollisionDetector } from './CollisionDetector';
import { calculateWPM, calculateAccuracy, calculateStars, calculateScore } from '../utils/wpmCalculator';
import type {
  LevelDef, GameStats, Player, EngineCommand,
} from '../types';

export class GameEngine {
  // Sub-modules
  bus = new EventBus();
  input = new InputHandler();
  renderer = new SpriteRenderer();
  wordMgr!: WordManager;
  enemies = new EnemyController();
  particles = new ParticleSystem();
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

  init(canvas: HTMLCanvasElement, level: LevelDef, wordBank: string[]): void {
    this.level = level;
    this.renderer.init(canvas);
    this.wordMgr = new WordManager(wordBank);
    this.paused = false;
    this.ended = false;

    // Player setup
    this.player = {
      x: 60,
      y: canvas.height * 0.8 - 48,
      width: 32,
      height: 48,
      health: level.settings.playerHealth,
      maxHealth: level.settings.playerHealth,
      state: 'idle',
      stateTimer: 0,
    };

    // Enemies
    this.enemies.init(level.enemies, canvas.width, canvas.height);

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
        // Word completed!
        this.bus.emit('word:wrong', { word: '', input: '' }); // clear HUD active word
        const enemy = this.enemies.getEnemies().find((e) => e.activeWordId === result.matched!.id);
        if (enemy) {
          // Reset activeWordId so enemy can receive a new word
          enemy.activeWordId = null;
          this.stats.wordsTyped++;
          this.stats.combo++;
          if (this.stats.combo > this.stats.maxCombo) {
            this.stats.maxCombo = this.stats.combo;
          }
          const damaged = this.enemies.damageEnemy(enemy.id, 1);
          if (damaged?.defeated) {
            this.particles.emit(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, {
              count: 12, color: '#FFD700', speed: 80, life: 0.5, size: 4,
            });
          } else {
            this.particles.emit(enemy.x + enemy.width / 2, enemy.y, {
              count: 5, color: '#fff', speed: 40, life: 0.3, size: 2,
            });
          }
          this.player.state = 'attacking';
          this.player.stateTimer = 0.15;
        }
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
          });
        }
      }
    }

    // 3. Update enemies
    this.enemies.update(dt, this.level.settings.enemySpeed);

    // 4. Spawn words on enemies that need them
    this.wordTimer += dt;
    const wordInterval = this.level.settings.wordInterval / 1000;
    const activeWords = this.wordMgr.getActiveWords();
    const enemies = this.enemies.getEnemies();

    if (this.wordTimer >= wordInterval && activeWords.length < this.level.settings.maxActiveWords) {
      this.wordTimer = 0;
      const needsWord = enemies.find((e) => !e.defeated && !e.reachedPlayer && e.activeWordId === null);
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
        this.bus.emit('word:active', { word: aw.word, progress: 0, targetId: needsWord.id });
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
        this.player.health--;
        this.particles.emit(this.player.x + 16, this.player.y + 24, {
          count: 8, color: '#e74c3c', speed: 60, life: 0.4, size: 3,
        });
        this.bus.emit('health:change', { current: this.player.health, max: this.player.maxHealth });
      }
    }

    // 6. Update particles
    this.particles.update(dt);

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
      this.endGame(false, 'Health depleted!');
      return;
    }
    if (this.elapsedTime >= this.level.settings.timeLimit) {
      this.endGame(false, 'Time ran out!');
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
    this.enemies.clear();
    this.wordMgr.clearAll();
  }

  getStats(): GameStats {
    return { ...this.stats };
  }
}
