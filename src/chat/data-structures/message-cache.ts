/**
 * Hash Map Data Structure untuk Message Caching
 * Menggunakan Map untuk O(1) lookup time
 */
export class MessageCache<K, V> {
  private cache: Map<K, V>;
  private maxSize: number;
  private accessOrder: K[]; // LRU tracking

  constructor(maxSize: number = 100) {
    this.cache = new Map<K, V>();
    this.maxSize = maxSize;
    this.accessOrder = [];
  }

  /**
   * Get: Ambil value dengan key (O(1) time complexity)
   */
  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value) {
      // Update access order untuk LRU
      this.updateAccessOrder(key);
    }
    return value;
  }

  /**
   * Set: Set value dengan key
   */
  set(key: K, value: V): void {
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      // Remove least recently used (LRU)
      const lruKey = this.accessOrder.shift();
      if (lruKey) {
        this.cache.delete(lruKey);
      }
    }

    this.cache.set(key, value);
    this.updateAccessOrder(key);
  }

  /**
   * Has: Cek apakah key ada
   */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /**
   * Delete: Hapus key-value pair
   */
  delete(key: K): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      const index = this.accessOrder.indexOf(key);
      if (index > -1) {
        this.accessOrder.splice(index, 1);
      }
    }
    return deleted;
  }

  /**
   * Clear: Hapus semua cache
   */
  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }

  /**
   * Size: Jumlah item di cache
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Keys: Get semua keys
   */
  keys(): K[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Values: Get semua values
   */
  values(): V[] {
    return Array.from(this.cache.values());
  }

  private updateAccessOrder(key: K): void {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    this.accessOrder.push(key);
  }
}

