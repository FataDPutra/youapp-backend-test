import { IMessageObserver, MessageEvent } from './message-observer.interface';

/**
 * Observer Pattern: Subject (Observable)
 * Manage observers dan notify mereka saat ada event
 */
export class MessageSubject {
  private observers: IMessageObserver[] = [];

  /**
   * Attach: Tambah observer
   */
  attach(observer: IMessageObserver): void {
    const exists = this.observers.includes(observer);
    if (!exists) {
      this.observers.push(observer);
    }
  }

  /**
   * Detach: Hapus observer
   */
  detach(observer: IMessageObserver): void {
    const index = this.observers.indexOf(observer);
    if (index > -1) {
      this.observers.splice(index, 1);
    }
  }

  /**
   * Notify: Notify semua observers
   */
  notify(event: MessageEvent): void {
    for (const observer of this.observers) {
      observer.update(event);
    }
  }

  /**
   * GetObserverCount: Jumlah observers
   */
  getObserverCount(): number {
    return this.observers.length;
  }
}

