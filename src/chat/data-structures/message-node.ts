/**
 * Linked List Node untuk Message Threading
 * Setiap node punya reference ke node berikutnya
 */
export class MessageNode {
  public messageId: string;
  public content: string;
  public senderId: string;
  public sentAt: Date;
  public next: MessageNode | null = null;
  public prev: MessageNode | null = null; // Untuk doubly linked list

  constructor(
    messageId: string,
    content: string,
    senderId: string,
    sentAt: Date,
  ) {
    this.messageId = messageId;
    this.content = content;
    this.senderId = senderId;
    this.sentAt = sentAt;
  }
}

/**
 * Doubly Linked List untuk Message Threading
 * Memungkinkan traversal forward dan backward
 */
export class MessageLinkedList {
  private head: MessageNode | null = null;
  private tail: MessageNode | null = null;
  private length: number = 0;

  /**
   * Append: Tambah node di akhir
   */
  append(node: MessageNode): void {
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      if (this.tail) {
        this.tail.next = node;
      }
      this.tail = node;
    }
    this.length++;
  }

  /**
   * Prepend: Tambah node di awal
   */
  prepend(node: MessageNode): void {
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.length++;
  }

  /**
   * Find: Cari node berdasarkan messageId
   */
  find(messageId: string): MessageNode | null {
    let current = this.head;
    while (current) {
      if (current.messageId === messageId) {
        return current;
      }
      current = current.next;
    }
    return null;
  }

  /**
   * Remove: Hapus node berdasarkan messageId
   */
  remove(messageId: string): boolean {
    const node = this.find(messageId);
    if (!node) return false;

    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }

    this.length--;
    return true;
  }

  /**
   * ToArray: Convert linked list ke array
   */
  toArray(): MessageNode[] {
    const result: MessageNode[] = [];
    let current = this.head;
    while (current) {
      result.push(current);
      current = current.next;
    }
    return result;
  }

  /**
   * Size: Jumlah node
   */
  size(): number {
    return this.length;
  }

  /**
   * GetHead: Get head node
   */
  getHead(): MessageNode | null {
    return this.head;
  }

  /**
   * GetTail: Get tail node
   */
  getTail(): MessageNode | null {
    return this.tail;
  }
}

