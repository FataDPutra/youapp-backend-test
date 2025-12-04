import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from './schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userModel
      .findOne({
        $or: [{ email: dto.email.toLowerCase() }, { username: dto.username.toLowerCase() }],
      })
      .exec();

    if (existing) {
      throw new ConflictException('Email or username is already registered');
    }

    if (dto.confirmPassword && dto.password !== dto.confirmPassword) {
      throw new ConflictException('Password and confirmPassword must match');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.userModel.create({
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      passwordHash,
    });

    return {
      success: true,
      message: 'Registration successful',
      data: { userId: user._id, email: user.email, username: user.username },
    };
  }

  async login(dto: LoginDto) {
    // Ensure at least one of email or username is provided
    if (!dto.email && !dto.username) {
      throw new UnauthorizedException('Email or username must be provided');
    }

    const searchQuery: any = {};
    if (dto.email) {
      searchQuery.email = dto.email.toLowerCase();
    } else if (dto.username) {
      searchQuery.username = dto.username.toLowerCase();
    }

    const user = await this.userModel.findOne(searchQuery).exec();

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user._id.toString(), email: user.email, username: user.username };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        user: { id: user._id, email: user.email, username: user.username },
      },
    };
  }
}
