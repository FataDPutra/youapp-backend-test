import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class UpdateInterestsDto {
  @ApiProperty({
    description:
      'New interests array (replaces all existing interests). Can be a single item, multiple items, or an empty array [] to remove all interests.',
    type: [String],
    example: ['Music', 'Basketball', 'Fitness'],
  })
  @IsArray()
  @IsString({ each: true })
  interests: string[];
}

