import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, ValidateIf } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Email used for login (required if username is not provided)',
    required: true,
  })
  @ValidateIf((o) => !o.username)
  @IsNotEmpty({ message: 'Email or username must be provided' })
  @IsString()
  email?: string;

  @ApiProperty({
    description: 'Username used for login (required if email is not provided)',
    required: true,
  })
  @ValidateIf((o) => !o.email)
  @IsNotEmpty({ message: 'Email or username must be provided' })
  @IsString()
  username?: string;

  @ApiProperty({
    description: 'Password used for login',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}



