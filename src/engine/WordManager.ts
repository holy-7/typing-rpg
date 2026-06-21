import { ActiveWord } from '../types';

let _idCounter = 0;
function uid(): string {
  return `word_${++_idCounter}`;
}

export class WordManager {
  private words: ActiveWord[] = [];
  private wordBank: string[];
  private lastBuffer = '';

  constructor(wordBank: string[]) {
    this.wordBank = wordBank;
  }

  pickWord(minLen: number, maxLen: number): string {
    const candidates = this.wordBank.filter(
      (w) => w.length >= minLen && w.length <= maxLen
    );
    if (candidates.length === 0) {
      return this.wordBank[Math.floor(Math.random() * this.wordBank.length)];
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  activateWord(targetId: string, x: number, y: number, word: string): ActiveWord {
    const active: ActiveWord = {
      id: uid(),
      word: word.toLowerCase(),
      targetId,
      progress: 0,
      x,
      y,
    };
    this.words.push(active);
    return active;
  }

  processInput(buffer: string): { matched: ActiveWord | null; wrong: boolean } {
    // Find the active word whose prefix matches the buffer
    for (const w of this.words) {
      if (buffer === w.word) {
        // Full match
        this.words = this.words.filter((a) => a.id !== w.id);
        return { matched: w, wrong: false };
      }
      if (w.word.startsWith(buffer)) {
        // Partial match - update progress
        w.progress = buffer.length;
        return { matched: null, wrong: false };
      }
    }
    // Check if buffer is a prefix of ANY active word
    const anyMatch = this.words.some((w) => w.word.startsWith(buffer));
    if (anyMatch) {
      return { matched: null, wrong: false };
    }
    return { matched: null, wrong: true };
  }

  deactivateWord(id: string): void {
    this.words = this.words.filter((w) => w.id !== id);
  }

  getActiveWords(): ActiveWord[] {
    return this.words;
  }

  updatePosition(id: string, x: number, y: number): void {
    const w = this.words.find((a) => a.id === id);
    if (w) {
      w.x = x;
      w.y = y;
    }
  }

  clearAll(): void {
    this.words = [];
  }
}
