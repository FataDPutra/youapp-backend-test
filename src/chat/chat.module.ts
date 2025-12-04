import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatRoom, ChatRoomSchema } from './schemas/chat-room.schema';
import { Message, MessageSchema } from './schemas/message.schema';
import { FriendRequest, FriendRequestSchema } from './schemas/friend-request.schema';
import { UserConnection, UserConnectionSchema } from './schemas/user-connection.schema';
import { MessagingModule } from '../common/messaging/messaging.module';
import { AuthModule } from '../auth/auth.module';
import { MongoDBChatRepository } from './patterns/repository/mongodb-chat-repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ChatRoom.name, schema: ChatRoomSchema },
      { name: Message.name, schema: MessageSchema },
      { name: FriendRequest.name, schema: FriendRequestSchema },
      { name: UserConnection.name, schema: UserConnectionSchema },
    ]),
    MessagingModule,
    AuthModule,
  ],
  controllers: [ChatController],
  providers: [ChatService, MongoDBChatRepository],
  exports: [ChatService],
})
export class ChatModule {}
