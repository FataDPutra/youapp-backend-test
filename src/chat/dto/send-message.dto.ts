import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsObject, IsEnum } from 'class-validator';

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
}

export class SendMessageDto {
  @ApiProperty({ description: 'ID of the message recipient user' })
  @IsNotEmpty()
  @IsString()
  receiverId: string;

  @ApiProperty({
    description: 'Message type: text, image, or file',
    enum: MessageType,
    default: MessageType.TEXT,
  })
  @IsOptional()
  @IsEnum(MessageType)
  messageType?: MessageType;

  @ApiProperty({
    description: 'Message content (string for text, object for image/file)',
  })
  @IsNotEmpty()
  content: string | { url: string; filename?: string; caption?: string };

  @ApiProperty({
    description: 'ID of the message being replied to (optional)',
    required: false,
  })
  @IsOptional()
  @IsString()
  replyTo?: string;
}
