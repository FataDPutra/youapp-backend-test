/**
 * Observer Pattern Interface
 */
export interface IMessageObserver {
  update(event: MessageEvent): void;
}

export interface MessageEvent {
  type: 'message_sent' | 'message_delivered' | 'message_read' | 'typing_start' | 'typing_stop';
  messageId?: string;
  chatRoomId: string;
  userId: string;
  data?: any;
}

