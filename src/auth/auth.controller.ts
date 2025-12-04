import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully.' })
  async register(@Body() dto: RegisterDto) {
    // TODO: implementasi register (hash password, simpan user, dsb.)
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login using email/username and password' })
  @ApiResponse({ status: 200, description: 'Login successful, returns JWT.' })
  async login(@Body() dto: LoginDto) {
    // TODO: implementasi login (validasi kredensial, generate JWT, dsb.)
    return this.authService.login(dto);
  }
}
