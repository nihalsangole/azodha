import { v4 as uuidv4 } from 'uuid';
import { AsyncLocalStorage } from 'async_hooks';

export const correlationIdStorage = new AsyncLocalStorage<string>();

export class CorrelationIdManager {
  static generate(): string {
    return uuidv4();
  }

  static get(): string | undefined {
    return correlationIdStorage.getStore();
  }

  static set(id: string): void {
    correlationIdStorage.enterWith(id);
  }
}

