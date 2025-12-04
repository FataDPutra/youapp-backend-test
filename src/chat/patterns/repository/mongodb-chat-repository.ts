import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { IChatRepository } from './chat-repository.interface';
import { ChatRoom } from '../../schemas/chat-room.schema';
import { Message } from '../../schemas/message.schema';

/**
 * Repository Pattern: MongoDB Implementation
 * Concrete implementation dari IChatRepository
 */
@Injectable()
export class MongoDBChatRepository implements IChatRepository {
  constructor(
    @InjectModel(ChatRoom.name) private readonly chatRoomModel: Model<ChatRoom>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
  ) {}

  async findChatRoomById(chatRoomId: string): Promise<ChatRoom | null> {
    return this.chatRoomModel.findById(chatRoomId).exec();
  }

  async findChatRoomByParticipants(
    participantIds: Types.ObjectId[],
  ): Promise<ChatRoom | null> {
    return this.chatRoomModel
      .findOne({
        participantIds: { $all: participantIds },
      })
      .exec();
  }

  async createChatRoom(participantIds: Types.ObjectId[]): Promise<ChatRoom> {
    return this.chatRoomModel.create({ participantIds });
  }

  async updateChatRoomLastMessage(
    chatRoomId: string,
    messageId: Types.ObjectId,
  ): Promise<void> {
    await this.chatRoomModel
      .findByIdAndUpdate(chatRoomId, { $set: { lastMessageId: messageId } })
      .exec();
  }

  async createMessage(messageData: Partial<Message>): Promise<Message> {
    return this.messageModel.create(messageData);
  }

  async findMessagesByChatRoom(
    chatRoomId: string,
    limit: number = 50,
    skip: number = 0,
  ): Promise<Message[]> {
    return this.messageModel
      .find({ chatRoomId: new Types.ObjectId(chatRoomId) })
      .sort({ sentAt: -1 }) // Latest first
      .limit(limit)
      .skip(skip)
      .exec();
  }

  async findMessageById(messageId: string): Promise<Message | null> {
    return this.messageModel.findById(messageId).exec();
  }

  async updateMessageStatus(
    messageId: string,
    status: string,
    readAt?: Date,
  ): Promise<void> {
    const updateData: any = { status };
    if (readAt) {
      updateData.readAt = readAt;
    }

    await this.messageModel
      .findByIdAndUpdate(messageId, { $set: updateData })
      .exec();
  }

  async searchMessages(
    chatRoomId: string,
    query: string,
    limit: number = 20,
  ): Promise<Message[]> {
    return this.messageModel
      .find({
        chatRoomId: new Types.ObjectId(chatRoomId),
        $or: [
          // Text message content
          { content: { $regex: query, $options: 'i' } },
          // Image caption
          { 'metadata.caption': { $regex: query, $options: 'i' } },
          // File filename
          { 'metadata.filename': { $regex: query, $options: 'i' } },
        ],
      })
      .sort({ sentAt: -1 })
      .limit(limit)
      .exec();
  }
}

