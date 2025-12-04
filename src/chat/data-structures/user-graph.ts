/**
 * Graph Data Structure untuk User Relationship Mapping
 * Menggunakan Adjacency List representation
 */
export class UserGraphNode {
  public userId: string;
  public neighbors: Set<string>; // Adjacent users (users yang pernah chat)

  constructor(userId: string) {
    this.userId = userId;
    this.neighbors = new Set<string>();
  }

  addNeighbor(userId: string): void {
    this.neighbors.add(userId);
  }

  removeNeighbor(userId: string): void {
    this.neighbors.delete(userId);
  }

  hasNeighbor(userId: string): boolean {
    return this.neighbors.has(userId);
  }
}

/**
 * Undirected Graph untuk User Chat Relationships
 * Edge antara dua user berarti mereka pernah chat
 */
export class UserGraph {
  private nodes: Map<string, UserGraphNode>;

  constructor() {
    this.nodes = new Map<string, UserGraphNode>();
  }

  /**
   * AddNode: Tambah user node
   */
  addNode(userId: string): void {
    if (!this.nodes.has(userId)) {
      this.nodes.set(userId, new UserGraphNode(userId));
    }
  }

  /**
   * AddEdge: Tambah edge antara dua users (mereka pernah chat)
   */
  addEdge(userId1: string, userId2: string): void {
    this.addNode(userId1);
    this.addNode(userId2);

    const node1 = this.nodes.get(userId1);
    const node2 = this.nodes.get(userId2);

    if (node1 && node2) {
      node1.addNeighbor(userId2);
      node2.addNeighbor(userId1);
    }
  }

  /**
   * RemoveEdge: Hapus edge antara dua users
   */
  removeEdge(userId1: string, userId2: string): void {
    const node1 = this.nodes.get(userId1);
    const node2 = this.nodes.get(userId2);

    if (node1 && node2) {
      node1.removeNeighbor(userId2);
      node2.removeNeighbor(userId1);
    }
  }

  /**
   * HasEdge: Cek apakah ada edge antara dua users
   */
  hasEdge(userId1: string, userId2: string): boolean {
    const node1 = this.nodes.get(userId1);
    return node1 ? node1.hasNeighbor(userId2) : false;
  }

  /**
   * GetNeighbors: Get semua neighbors dari user (users yang pernah chat)
   */
  getNeighbors(userId: string): string[] {
    const node = this.nodes.get(userId);
    return node ? Array.from(node.neighbors) : [];
  }

  /**
   * BFS: Breadth First Search untuk find mutual connections
   */
  findMutualConnections(userId1: string, userId2: string): string[] {
    const neighbors1 = new Set(this.getNeighbors(userId1));
    const neighbors2 = new Set(this.getNeighbors(userId2));

    const mutual: string[] = [];
    neighbors1.forEach((neighbor) => {
      if (neighbors2.has(neighbor)) {
        mutual.push(neighbor);
      }
    });

    return mutual;
  }

  /**
   * GetNodes: Get semua nodes
   */
  getNodes(): string[] {
    return Array.from(this.nodes.keys());
  }

  /**
   * GetNodeCount: Jumlah nodes
   */
  getNodeCount(): number {
    return this.nodes.size;
  }
}

