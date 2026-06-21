type Listener = (data: any) => void;

export class EventBus {
  private listeners = new Map<string, Set<Listener>>();

  on(event: string, callback: Listener): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Listener): void {
    this.listeners.get(event)?.delete(callback);
  }

  emit(event: string, data?: any): void {
    this.listeners.get(event)?.forEach((cb) => cb(data));
  }

  removeAll(): void {
    this.listeners.clear();
  }
}
