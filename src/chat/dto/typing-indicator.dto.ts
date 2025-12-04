import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsBoolean, IsString } from 'class-validator';

export class TypingIndicatorDto {
  @ApiProperty({ description: 'Chat room ID' })
  @IsNotEmpty()
  @IsString()
  chatRoomId: string;

  @ApiProperty({
    description: 'Typing status (true = typing, false = stopped)',
  })
  @IsNotEmpty()
  @IsBoolean()
  isTyping: boolean;
}

