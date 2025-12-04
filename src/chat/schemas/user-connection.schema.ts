import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * UserConnection Schema untuk menyimpan hubungan persahabatan antar user
 * Setelah friend request di-approve, connection dibuat
 */
@Schema({
  timestamps: true,
  collection: 'userconnections',
})
export class UserConnection extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId1: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId2: Types.ObjectId;

  @Prop({ type: Date, default: Date.now })
  connectedAt: Date; // Waktu connection dibuat (saat approve)

  // Compound unique index: prevent duplicate connections
  // Index: { userId1: 1, userId2: 1 } dengan unique constraint
}

export const UserConnectionSchema = SchemaFactory.createForClass(UserConnection);

// Compound unique index: prevent duplicate connections
// Ensure userId1 < userId2 untuk konsistensi
UserConnectionSchema.index({ userId1: 1, userId2: 1 }, { unique: true });

// Index untuk query connections dari user tertentu
UserConnectionSchema.index({ userId1: 1 });
UserConnectionSchema.index({ userId2: 1 });

