import { Types } from 'mongoose';
import { ChatRoom } from '../../schemas/chat-room.schema';
import { Message } from '../../schemas/message.schema';

/**
 * Repository Pattern Interface
 * Abstract data access layer
 */
export interface IChatRepository {
  // ChatRoom operations
  findChatRoomById(chatRoomId: string): Promise<ChatRoom | null>;
  findChatRoomByParticipants(
    participantIds: Types.ObjectId[],
  ): Promise<ChatRoom | null>;
  createChatRoom(participantIds: Types.ObjectId[]): Promise<ChatRoom>;
  updateChatRoomLastMessage(
    chatRoomId: string,
    messageId: Types.ObjectId,
  ): Promise<void>;

  // Message operations
  createMessage(messageData: Partial<Message>): Promise<Message>;
  findMessagesByChatRoom(
    chatRoomId: string,
    limit?: number,
    skip?: number,
  ): Promise<Message[]>;
  findMessageById(messageId: string): Promise<Message | null>;
  updateMessageStatus(
    messageId: string,
    status: string,
    readAt?: Date,
  ): Promise<void>;
  searchMessages(
    chatRoomId: string,
    query: string,
    limit?: number,
  ): Promise<Message[]>;
}

