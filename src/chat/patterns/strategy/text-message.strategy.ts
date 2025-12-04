import { IMessageStrategy } from './message-strategy.interface';

/**
 * Strategy Pattern: Text Message Strategy
 */
export class TextMessageStrategy implements IMessageStrategy {
  validate(content: string): boolean {
    return typeof content === 'string' && content.trim().length > 0 && content.length <= 5000;
  }

  process(content: string): any {
    return {
      type: 'text',
      content: content.trim(),
      metadata: {
        length: content.length,
        wordCount: content.split(/\s+/).length,
      },
    };
  }

  getType(): string {
    return 'text';
  }
}

