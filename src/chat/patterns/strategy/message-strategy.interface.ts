/**
 * Strategy Pattern Interface
 * Define contract untuk different message types
 */
export interface IMessageStrategy {
  validate(content: any): boolean;
  process(content: any): any;
  getType(): string;
}

