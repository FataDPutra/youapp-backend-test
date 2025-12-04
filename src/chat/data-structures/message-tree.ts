/**
 * Binary Tree Node untuk Message Reply Hierarchy
 * Setiap message bisa punya reply (left child) dan sibling (right child)
 */
export class MessageTreeNode {
  public messageId: string;
  public content: string;
  public senderId: string;
  public sentAt: Date;
  public left: MessageTreeNode | null = null; // Reply message
  public right: MessageTreeNode | null = null; // Sibling message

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
 * Binary Tree untuk Message Reply Hierarchy
 * In-order traversal untuk mendapatkan messages dalam urutan waktu
 */
export class MessageTree {
  private root: MessageTreeNode | null = null;

  /**
   * Insert: Insert message sebagai reply atau sibling
   */
  insert(
    messageId: string,
    content: string,
    senderId: string,
    sentAt: Date,
    parentId?: string,
    isReply: boolean = false,
  ): void {
    const newNode = new MessageTreeNode(messageId, content, senderId, sentAt);

    if (!this.root) {
      this.root = newNode;
      return;
    }

    if (parentId) {
      const parent = this.findNode(this.root, parentId);
      if (parent) {
        if (isReply) {
          // Insert sebagai reply (left child)
          if (!parent.left) {
            parent.left = newNode;
          } else {
            // Jika sudah ada reply, insert sebagai sibling dari reply
            this.insertAsSibling(parent.left, newNode);
          }
        } else {
          // Insert sebagai sibling (right child)
          this.insertAsSibling(parent, newNode);
        }
      }
    } else {
      // Insert di root level
      this.insertAsSibling(this.root, newNode);
    }
  }

  /**
   * FindNode: Cari node berdasarkan messageId (DFS)
   */
  private findNode(
    node: MessageTreeNode | null,
    messageId: string,
  ): MessageTreeNode | null {
    if (!node) return null;
    if (node.messageId === messageId) return node;

    const leftResult = this.findNode(node.left, messageId);
    if (leftResult) return leftResult;

    return this.findNode(node.right, messageId);
  }

  /**
   * InsertAsSibling: Insert sebagai sibling (rightmost child)
   */
  private insertAsSibling(
    node: MessageTreeNode,
    newNode: MessageTreeNode,
  ): void {
    let current = node;
    while (current.right) {
      current = current.right;
    }
    current.right = newNode;
  }

  /**
   * InOrderTraversal: Traverse tree dalam urutan waktu (in-order)
   */
  inOrderTraversal(): MessageTreeNode[] {
    const result: MessageTreeNode[] = [];
    this.inOrderHelper(this.root, result);
    return result;
  }

  private inOrderHelper(
    node: MessageTreeNode | null,
    result: MessageTreeNode[],
  ): void {
    if (!node) return;

    // Traverse left (replies)
    this.inOrderHelper(node.left, result);

    // Visit current node
    result.push(node);

    // Traverse right (siblings)
    this.inOrderHelper(node.right, result);
  }

  /**
   * GetRoot: Get root node
   */
  getRoot(): MessageTreeNode | null {
    return this.root;
  }
}

