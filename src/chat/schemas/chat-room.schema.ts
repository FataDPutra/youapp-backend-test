import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Enhanced ChatRoom Schema dengan:
 * - Denormalization: embed last message untuk faster queries
 * - Indexing: compound indexes untuk query optimization
 */
@Schema({
  timestamps: true,
  collection: 'chatrooms',
})
export class ChatRoom extends Document {
  @Prop({ type: [Types.ObjectId], ref: 'User', required: true, index: true })
  participantIds: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: 'Message', required: false })
  lastMessageId?: Types.ObjectId;

  // Denormalization: embed last message info untuk avoid join
  @Prop({ type: String })
  lastMessageContent?: string;

  @Prop({ type: Date })
  lastMessageAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  lastMessageSenderId?: Types.ObjectId;

  @Prop({ type: Number, default: 0 }) // Unread count untuk each participant
  unreadCount?: number;

  @Prop({ type: Map, of: Date }) // Last read time untuk each participant
  lastReadAt?: Map<string, Date>;

  @Prop({ type: Map, of: Boolean }) // Typing indicators
  typingUsers?: Map<string, boolean>;
}

export const ChatRoomSchema = SchemaFactory.createForClass(ChatRoom);

// Compound Index: Find chatRoom by participants (most common query)
ChatRoomSchema.index({ participantIds: 1 }, { unique: true });
// Index untuk sorting by last message time
ChatRoomSchema.index({ lastMessageAt: -1 });



