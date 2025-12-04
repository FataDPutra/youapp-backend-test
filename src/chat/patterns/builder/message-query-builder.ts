import { Types } from 'mongoose';

/**
 * Builder Pattern: Message Query Builder
 * Build complex MongoDB queries step by step
 */
export class MessageQueryBuilder {
  private query: any = {};

  /**
   * SetChatRoom: Filter by chatRoomId
   */
  setChatRoom(chatRoomId: string): this {
    this.query.chatRoomId = new Types.ObjectId(chatRoomId);
    return this;
  }

  /**
   * SetSender: Filter by senderId
   */
  setSender(senderId: string): this {
    this.query.senderId = new Types.ObjectId(senderId);
    return this;
  }

  /**
   * SetReceiver: Filter by receiverId
   */
  setReceiver(receiverId: string): this {
    this.query.receiverId = new Types.ObjectId(receiverId);
    return this;
  }

  /**
   * SetStatus: Filter by status
   */
  setStatus(status: string): this {
    this.query.status = status;
    return this;
  }

  /**
   * SetDateRange: Filter by date range
   */
  setDateRange(startDate: Date, endDate: Date): this {
    this.query.sentAt = {
      $gte: startDate,
      $lte: endDate,
    };
    return this;
  }

  /**
   * SetSearch: Full-text search
   */
  setSearch(searchTerm: string): this {
    this.query.content = { $regex: searchTerm, $options: 'i' };
    return this;
  }

  /**
   * SetUnread: Filter unread messages
   */
  setUnread(userId: string): this {
    this.query.receiverId = new Types.ObjectId(userId);
    this.query.readAt = null;
    return this;
  }

  /**
   * Build: Build final query object
   */
  build(): any {
    return this.query;
  }

  /**
   * Reset: Reset builder
   */
  reset(): this {
    this.query = {};
    return this;
  }
}

