import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum FriendRequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

@Schema({
  timestamps: true,
  collection: 'friendrequests',
})
export class FriendRequest extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  requesterId: Types.ObjectId; // User yang mengirim request

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  recipientId: Types.ObjectId; // User yang menerima request

  @Prop({
    type: String,
    enum: FriendRequestStatus,
    default: FriendRequestStatus.PENDING,
    index: true,
  })
  status: FriendRequestStatus;

  @Prop({ type: Date })
  respondedAt?: Date; // Waktu request di-approve/reject

  // Compound index untuk prevent duplicate requests
  // Index: { requesterId: 1, recipientId: 1 } dengan unique constraint
}

export const FriendRequestSchema = SchemaFactory.createForClass(FriendRequest);

// Compound unique index: prevent duplicate friend requests
FriendRequestSchema.index({ requesterId: 1, recipientId: 1 }, { unique: true });

// Index untuk query pending requests
FriendRequestSchema.index({ recipientId: 1, status: 1 });

// Index untuk query outgoing requests
FriendRequestSchema.index({ requesterId: 1, status: 1 });

