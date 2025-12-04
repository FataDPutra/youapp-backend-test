import { IMessageStrategy } from './message-strategy.interface';

/**
 * Strategy Pattern: File Message Strategy
 */
export class FileMessageStrategy implements IMessageStrategy {
  validate(content: {
    url: string;
    filename: string;
    size?: number;
    caption?: string;
  }): boolean {
    return (
      content &&
      typeof content.url === 'string' &&
      typeof content.filename === 'string' &&
      content.url.length > 0 &&
      content.filename.length > 0
    );
  }

  process(content: {
    url: string;
    filename: string;
    size?: number;
    caption?: string;
  }): any {
    return {
      metadata: {
        type: 'file',
        url: content.url,
        filename: content.filename,
        size: content.size || 0,
        extension: this.getFileExtension(content.filename),
        caption: content.caption || '',
      },
      // Nilai yang disimpan ke Message.content (string, untuk text index & search)
      content: content.url,
    };
  }

  getType(): string {
    return 'file';
  }

  private getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
  }
}
