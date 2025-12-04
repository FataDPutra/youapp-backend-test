import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Enhanced Message Schema dengan:
 * - Denormalization: embed sender info untuk faster queries
 * - Indexing: compound indexes untuk query optimization
 * - TTL Index: auto-delete old messages (opsional)
 */
@Schema({
  timestamps: true,
  collection: 'messages',
})
export class Message extends Document {
  @Prop({ type: Types.ObjectId, ref: 'ChatRoom', required: true, index: true })
  chatRoomId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  senderId: Types.ObjectId;

  // Denormalization: embed sender info untuk avoid join
  @Prop({ type: String })
  senderUsername?: string;

  @Prop({ type: String })
  senderEmail?: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  receiverId: Types.ObjectId;

  @Prop({ required: true, index: 'text' }) // Text index untuk search
  content: string;

  @Prop({ type: String, default: 'text' }) // text, image, file
  messageType: string;

  @Prop({ type: Object }) // Untuk image/file metadata
  metadata?: {
    url?: string;
    filename?: string;
    size?: number;
    caption?: string;
  };

  @Prop({ type: Date, default: Date.now, index: true })
  sentAt: Date;

  @Prop({ type: Date, default: null, required: false })
  readAt?: Date | null;

  @Prop({ default: 'sent', index: true }) // sent, delivered, read
  status: string;

  @Prop({ type: [String], default: [] }) // Reactions: ['like', 'love', 'laugh']
  reactions: string[];

  @Prop({ type: Types.ObjectId, ref: 'Message', required: false }) // Reply to message
  replyTo?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isEdited: boolean;

  @Prop({ type: Date })
  editedAt?: Date;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ type: Date })
  deletedAt?: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

// Compound Indexes untuk query optimization
MessageSchema.index({ chatRoomId: 1, sentAt: -1 }); // Get messages by chatRoom, sorted by time
MessageSchema.index({ senderId: 1, sentAt: -1 }); // Get messages by sender
MessageSchema.index({ receiverId: 1, status: 1, readAt: 1 }); // Get unread messages
MessageSchema.index({ chatRoomId: 1, content: 'text' }); // Text search in chatRoom

// TTL Index: Auto-delete messages older than 1 year (opsional, bisa di-disable)
// MessageSchema.index({ sentAt: 1 }, { expireAfterSeconds: 31536000 });



