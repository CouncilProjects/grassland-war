import { Events } from 'phaser';

export class TypedEventEmitter<T extends Record<string, any>> {
  private emitter = new Events.EventEmitter();

  emit<K extends keyof T>(event: K, payload: T[K]): boolean {
    return this.emitter.emit(event as string, payload);
  }

  on<K extends keyof T>(event: K, fn: (payload: T[K]) => void, context?: any): this {
    this.emitter.on(event as string, fn, context);
    return this;
  }

  off<K extends keyof T>(event: K, fn?: (payload: T[K]) => void, context?: any): this {
    this.emitter.off(event as string, fn, context);
    return this;
  }
}
