export class GameLoop {
  private rafId: number | null = null;
  private lastTime = 0;
  private running = false;
  private onFrame: (dt: number) => void;

  constructor(onFrame: (dt: number) => void) {
    this.onFrame = onFrame;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  isRunning(): boolean {
    return this.running;
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05); // cap at 50ms to avoid spiral
    this.lastTime = now;
    this.onFrame(dt);
    this.rafId = requestAnimationFrame(this.tick);
  };
}
