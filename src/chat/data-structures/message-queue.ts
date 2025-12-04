/**
 * Queue Data Structure untuk Message Queue Management
 * Menggunakan FIFO (First In First Out) principle
 */
export class MessageQueue<T> {
  private items: T[] = [];
  private maxSize: number;

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize;
  }

  /**
   * Enqueue: Tambah item ke belakang queue
   */
  enqueue(item: T): boolean {
    if (this.items.length >= this.maxSize) {
      // Remove oldest item (FIFO)
      this.dequeue();
    }
    this.items.push(item);
    return true;
  }

  /**
   * Dequeue: Hapus dan return item dari depan queue
   */
  dequeue(): T | undefined {
    return this.items.shift();
  }

  /**
   * Peek: Lihat item di depan tanpa menghapus
   */
  peek(): T | undefined {
    return this.items[0];
  }

  /**
   * Size: Jumlah item di queue
   */
  size(): number {
    return this.items.length;
  }

  /**
   * IsEmpty: Cek apakah queue kosong
   */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /**
   * Clear: Hapus semua item
   */
  clear(): void {
    this.items = [];
  }

  /**
   * ToArray: Convert queue ke array
   */
  toArray(): T[] {
    return [...this.items];
  }
}

