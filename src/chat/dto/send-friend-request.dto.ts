import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SendFriendRequestDto {
  @ApiProperty({
    description: 'ID of the user to receive the friend request',
    example: 'userId2',
  })
  @IsNotEmpty()
  @IsString()
  recipientId: string;
}

