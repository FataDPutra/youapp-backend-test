import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEnum } from 'class-validator';

export enum ReactionType {
  LIKE = 'like',
  LOVE = 'love',
  LAUGH = 'laugh',
  SAD = 'sad',
  ANGRY = 'angry',
  THUMBS_UP = 'thumbs_up',
  THUMBS_DOWN = 'thumbs_down',
}

export class MessageReactionDto {
  @ApiProperty({
    description: 'Tipe reaction',
    enum: ReactionType,
  })
  @IsNotEmpty()
  @IsEnum(ReactionType)
  reaction: ReactionType;
}

