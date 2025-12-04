import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ProfileModule } from './profile/profile.module';
import { ChatModule } from './chat/chat.module';
import { ConfigModule } from './common/config/config.module';
import { DatabaseModule } from './common/database/database.module';
import { MessagingModule } from './common/messaging/messaging.module';

@Module({
  imports: [AuthModule, ProfileModule, ChatModule, ConfigModule, DatabaseModule, MessagingModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
