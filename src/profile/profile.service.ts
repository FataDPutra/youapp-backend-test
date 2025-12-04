import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, Model } from 'mongoose';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './schemas/profile.schema';
import { HoroscopeService } from './horoscope.service';

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(Profile.name) private readonly profileModel: Model<Profile>,
    private readonly horoscopeService: HoroscopeService,
  ) {}

  async createProfile(dto: CreateProfileDto, userId: string) {
    if (!userId) {
      throw new Error('UserId is required');
    }

    const userIdObj = new Types.ObjectId(userId);

    // Check if profile already exists for this user
    const existingProfile = await this.profileModel.findOne({ userId: userIdObj }).exec();
    if (existingProfile) {
      throw new ConflictException(
        'Profile already exists for this user. Use updateProfile to modify the profile.',
      );
    }

    const birthday = this.parseBirthday(dto.birthday);

    const age = this.calculateAge(birthday);
    const { horoscope, zodiac } = this.horoscopeService.getHoroscopeAndZodiac(birthday);

    const profile = await this.profileModel.create({
      userId: userIdObj,
      name: dto.name,
      birthday,
      age,
      height: dto.height,
      weight: dto.weight,
      gender: dto.gender,
      interests: dto.interests ?? [],
    });

    return {
      success: true,
      message: 'Profile created successfully',
      data: {
        ...profile.toObject(),
        horoscope,
        zodiac,
      },
    };
  }

  async getProfile(userId: string) {
    if (!userId) {
      throw new Error('UserId is required');
    }

    const userIdObj = new Types.ObjectId(userId);
    const profile = await this.profileModel.findOne({ userId: userIdObj }).exec();

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    const { horoscope, zodiac } = this.horoscopeService.getHoroscopeAndZodiac(
      profile.birthday,
    );

    return {
      success: true,
      message: 'Profile fetched successfully',
      data: {
        ...profile.toObject(),
        horoscope,
        zodiac,
      },
    };
  }

  async updateProfile(dto: UpdateProfileDto, userId: string) {
    if (!userId) {
      throw new Error('UserId is required');
    }

    const userIdObj = new Types.ObjectId(userId);
    const updateData: any = { ...dto };

    if (dto.birthday) {
      const birthday = this.parseBirthday(dto.birthday);
      updateData.birthday = birthday;
      updateData.age = this.calculateAge(birthday);
    }

    // Hapus birthday dari updateData karena sudah di-handle di atas
    delete updateData.birthday;

    const profile = await this.profileModel
      .findOneAndUpdate({ userId: userIdObj }, { $set: updateData }, { new: true, upsert: false })
      .exec();

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    const { horoscope, zodiac } = this.horoscopeService.getHoroscopeAndZodiac(
      profile.birthday,
    );

    return {
      success: true,
      message: 'Profile updated successfully',
      data: {
        ...profile.toObject(),
        horoscope,
        zodiac,
      },
    };
  }

  async updateInterests(userId: string, interests: string[]) {
    if (!userId) {
      throw new Error('UserId is required');
    }

    // Remove duplikat dan normalize (trim whitespace, case-insensitive comparison)
    const normalizedInterests = interests
      .map((interest) => interest.trim())
      .filter((interest) => interest.length > 0); // Hapus empty string

    // Remove duplikat (case-insensitive)
    const uniqueInterests: string[] = [];
    const seen = new Set<string>();

    for (const interest of normalizedInterests) {
      const lowerInterest = interest.toLowerCase();
      if (!seen.has(lowerInterest)) {
        seen.add(lowerInterest);
        uniqueInterests.push(interest); // Simpan dengan case asli
      }
    }

    const userIdObj = new Types.ObjectId(userId);
    const profile = await this.profileModel
      .findOneAndUpdate(
        { userId: userIdObj },
        { $set: { interests: uniqueInterests } },
        { new: true, upsert: false },
      )
      .exec();

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return {
      success: true,
      message: 'Interests updated successfully',
      data: profile.interests,
    };
  }

  async updateProfileImage(userId: string, imageUrl: string) {
    if (!userId) {
      throw new Error('UserId is required');
    }

    const userIdObj = new Types.ObjectId(userId);
    const profile = await this.profileModel
      .findOneAndUpdate(
        { userId: userIdObj },
        { $set: { profileImageUrl: imageUrl } },
        { new: true, upsert: false },
      )
      .exec();

    if (!profile) {
      throw new NotFoundException(
        'Profile not found. Please create a profile first.',
      );
    }

    return {
      success: true,
      message: 'Profile image updated successfully',
      data: {
        ...profile.toObject(),
        profileImageUrl: imageUrl,
      },
    };
  }

  private parseBirthday(birthdayString: string): Date {
    // Format: dd/MM/yyyy
    const [day, month, year] = birthdayString.split('/').map(Number);
    return new Date(year, month - 1, day);
  }

  private calculateAge(birthday: Date): number {
    const diff = Date.now() - birthday.getTime();
    const ageDt = new Date(diff);
    return Math.abs(ageDt.getUTCFullYear() - 1970);
  }
}
