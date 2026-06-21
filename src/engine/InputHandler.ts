const VALID_KEYS = /^[a-zA-Z]$/;

export class InputHandler {
  private buffer = '';
  private onKeyDown: ((e: KeyboardEvent) => void) | null = null;

  attach(): void {
    if (this.onKeyDown) return; // already attached
    this.onKeyDown = (e: KeyboardEvent) => {
      if (e.key.length === 1 && VALID_KEYS.test(e.key)) {
        this.buffer += e.key.toLowerCase();
      } else if (e.key === 'Backspace') {
        this.buffer = this.buffer.slice(0, -1);
      }
      // Escape key handled by GameScreen React component for pause/resume toggle
    };
    document.addEventListener('keydown', this.onKeyDown);
  }

  detach(): void {
    if (this.onKeyDown) {
      document.removeEventListener('keydown', this.onKeyDown);
      this.onKeyDown = null;
    }
  }

  getBuffer(): string {
    return this.buffer;
  }

  clearBuffer(): void {
    this.buffer = '';
  }
}
