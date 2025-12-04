/**
 * Stack Data Structure untuk Undo/Redo Message Operations
 * Menggunakan LIFO (Last In First Out) principle
 */
export class MessageStack<T> {
  private items: T[];
  private maxSize: number;

  constructor(maxSize: number = 50) {
    this.items = [];
    this.maxSize = maxSize;
  }

  /**
   * Push: Tambah item ke top of stack
   */
  push(item: T): void {
    if (this.items.length >= this.maxSize) {
      // Remove bottom item (oldest)
      this.items.shift();
    }
    this.items.push(item);
  }

  /**
   * Pop: Hapus dan return item dari top of stack
   */
  pop(): T | undefined {
    return this.items.pop();
  }

  /**
   * Peek: Lihat item di top tanpa menghapus
   */
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  /**
   * IsEmpty: Cek apakah stack kosong
   */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /**
   * Size: Jumlah item di stack
   */
  size(): number {
    return this.items.length;
  }

  /**
   * Clear: Hapus semua item
   */
  clear(): void {
    this.items = [];
  }

  /**
   * ToArray: Convert stack ke array
   */
  toArray(): T[] {
    return [...this.items];
  }
}

