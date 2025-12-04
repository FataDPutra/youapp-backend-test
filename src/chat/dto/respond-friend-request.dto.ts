import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEnum } from 'class-validator';
import { FriendRequestStatus } from '../schemas/friend-request.schema';

export class RespondFriendRequestDto {
  @ApiProperty({
    description: 'Action for the friend request: accept or reject',
    enum: ['accept', 'reject'],
    example: 'accept',
  })
  @IsNotEmpty()
  @IsEnum(['accept', 'reject'])
  action: 'accept' | 'reject';
}

