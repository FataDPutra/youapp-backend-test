import { IMessageStrategy } from './message-strategy.interface';
import { TextMessageStrategy } from './text-message.strategy';
import { ImageMessageStrategy } from './image-message.strategy';
import { FileMessageStrategy } from './file-message.strategy';

/**
 * Factory Pattern: Message Strategy Factory
 * Create appropriate strategy berdasarkan message type
 */
export class MessageStrategyFactory {
  private static strategies: Map<string, IMessageStrategy> = new Map<string, IMessageStrategy>([
    ['text', new TextMessageStrategy()],
    ['image', new ImageMessageStrategy()],
    ['file', new FileMessageStrategy()],
  ]);

  /**
   * GetStrategy: Get strategy berdasarkan type
   */
  static getStrategy(type: string): IMessageStrategy {
    const strategy = this.strategies.get(type.toLowerCase());
    if (!strategy) {
      // Default ke text strategy
      return this.strategies.get('text')!;
    }
    return strategy;
  }

  /**
   * RegisterStrategy: Register custom strategy
   */
  static registerStrategy(type: string, strategy: IMessageStrategy): void {
    this.strategies.set(type.toLowerCase(), strategy);
  }

  /**
   * GetAvailableTypes: Get semua available message types
   */
  static getAvailableTypes(): string[] {
    return Array.from(this.strategies.keys());
  }
}

