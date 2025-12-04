import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Profile extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', unique: true, required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ type: Date, required: true })
  birthday: Date;

  @Prop()
  age: number;

  @Prop()
  height?: number;

  @Prop()
  weight?: number;

  @Prop()
  gender?: string;

  @Prop({ type: [String], default: [] })
  interests: string[];

  @Prop()
  profileImageUrl?: string;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);



