import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchMessagesDto {
  @ApiProperty({ description: 'ID chat room untuk search' })
  @IsNotEmpty()
  @IsString()
  chatRoomId: string;

  @ApiProperty({ description: 'Kata kunci untuk search' })
  @IsNotEmpty()
  @IsString()
  query: string;

  @ApiProperty({
    description: 'Jumlah hasil maksimal',
    required: false,
    default: 20,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number;
}

