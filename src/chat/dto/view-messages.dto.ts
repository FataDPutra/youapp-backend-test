import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class ViewMessagesDto {
  @ApiProperty({
    description: 'Chat room ID (optional if userId is provided)',
    required: false,
  })
  @IsOptional()
  @IsString()
  chatRoomId?: string;

  @ApiProperty({
    description: 'Counterpart user ID (optional if chatRoomId is provided)',
    required: false,
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({
    description: 'Number of messages per page (pagination)',
    required: false,
    default: 50,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiProperty({
    description: 'Number of messages to skip (pagination)',
    required: false,
    default: 0,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  skip?: number;

  @ApiProperty({
    description: 'Cursor for cursor-based pagination (last message ID)',
    required: false,
  })
  @IsOptional()
  @IsString()
  cursor?: string;
}
