import { IMessageStrategy } from './message-strategy.interface';

/**
 * Strategy Pattern: Image Message Strategy
 */
export class ImageMessageStrategy implements IMessageStrategy {
  validate(content: { url: string; caption?: string }): boolean {
    return (
      content &&
      typeof content.url === 'string' &&
      content.url.length > 0 &&
      this.isValidImageUrl(content.url)
    );
  }

  process(content: { url: string; caption?: string }): any {
    return {
      metadata: {
        type: 'image',
        url: content.url,
        caption: content.caption || '',
        hasCaption: !!content.caption,
      },
      // Nilai yang disimpan ke Message.content (string, untuk text index & search)
      content: content.url,
    };
  }

  getType(): string {
    return 'image';
  }

  private isValidImageUrl(url: string): boolean {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    return imageExtensions.some((ext) => url.toLowerCase().endsWith(ext));
  }
}
