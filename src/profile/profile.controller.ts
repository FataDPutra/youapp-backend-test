import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateInterestsDto } from './dto/update-interests.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Request } from 'express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

@ApiTags('profile')
@ApiBearerAuth()
@Controller()
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post('createProfile')
  @ApiOperation({ summary: 'Create user profile' })
  @ApiResponse({ status: 201, description: 'Profile created successfully.' })
  async createProfile(@Body() dto: CreateProfileDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.profileService.createProfile(dto, userId);
  }

  @Get('getProfile')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Profile fetched successfully.' })
  async getProfile(@Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.profileService.getProfile(userId);
  }

  @Put('updateProfile')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully.' })
  async updateProfile(@Body() dto: UpdateProfileDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.profileService.updateProfile(dto, userId);
  }

  @Patch('interests')
  @ApiOperation({
    summary:
      'Update interests. Send a new array to replace all interests. Can be a single item, multiple items, or an empty array [] to clear all interests.',
  })
  @ApiResponse({ status: 200, description: 'Interests updated successfully.' })
  async updateInterests(@Body() dto: UpdateInterestsDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.profileService.updateInterests(userId, dto.interests ?? []);
  }

  @Post('image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = join(process.cwd(), 'uploads', 'profiles');
          // Ensure directory exists
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const userId = (req as any).user?.sub;
          if (!userId) {
            return cb(new Error('User is not authenticated'), '');
          }
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${userId}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(
            new Error(
              'Only image files are allowed (jpg, jpeg, png, gif, webp)',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Profile image file (jpg, jpeg, png, gif, webp) - maximum 5MB',
        },
      },
      required: ['image'],
    },
  })
  @ApiOperation({ summary: 'Upload profile image' })
  @ApiResponse({ status: 201, description: 'Profile image uploaded successfully.' })
  @ApiResponse({
    status: 400,
    description: 'File not found or invalid format.',
  })
  async uploadImage(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    if (!file) {
      throw new Error(
        'File not found. Make sure the field name is "image" and the file is a valid image (jpg, jpeg, png, gif, webp).',
      );
    }
    const imageUrl = `/uploads/profiles/${file.filename}`;
    return this.profileService.updateProfileImage(userId, imageUrl);
  }
}
