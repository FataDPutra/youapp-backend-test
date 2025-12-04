import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { ViewMessagesDto } from './dto/view-messages.dto';
import { SearchMessagesDto } from './dto/search-messages.dto';
import { MessageReactionDto } from './dto/message-reaction.dto';
import { TypingIndicatorDto } from './dto/typing-indicator.dto';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { RespondFriendRequestDto } from './dto/respond-friend-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Request } from 'express';

@ApiTags('chat')
@ApiBearerAuth()
@Controller()
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('viewMessages')
  @ApiOperation({ summary: 'View messages in a chat with pagination' })
  @ApiResponse({ status: 200, description: 'List of messages in the chat.' })
  async viewMessages(@Query() query: ViewMessagesDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.viewMessages(query, userId);
  }

  @Post('sendMessage')
  @ApiOperation({
    summary: 'Send text message (JSON)',
    description:
      'Send a plain text message. For image/file uploads, use sendMessageImage or sendMessageFile.',
  })
  @ApiResponse({
    status: 201,
    description: 'Message sent successfully.',
    schema: {
      example: {
        success: true,
        message: 'Message sent successfully',
        data: {
          _id: 'messageId',
          chatRoomId: 'chatroomId',
          senderId: 'userId1',
          receiverId: 'userId2',
          content: 'Hello, how are you?',
          messageType: 'text',
          status: 'sent',
          sentAt: '2025-12-03T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid request data.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sendMessage(@Body() dto: SendMessageDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.sendMessage(dto, userId);
  }

  @Post('sendMessageImage')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = join(process.cwd(), 'uploads', 'messages');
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
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Send message with image upload',
    description:
      'Upload an image directly as a message. The image is stored on the server and its URL is stored as the message content.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['receiverId', 'image'],
      properties: {
        receiverId: {
          type: 'string',
          description: 'ID of the message recipient user',
          example: 'userId2',
        },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Image file (jpg, jpeg, png, gif, webp) - max 10MB',
        },
        caption: {
          type: 'string',
          description: 'Caption for the image (optional)',
          example: 'Check this out!',
        },
        replyTo: {
          type: 'string',
          description: 'ID of the message being replied to (optional)',
          example: 'messageId',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Image message sent successfully.',
    schema: {
      example: {
        success: true,
        message: 'Message sent successfully',
        data: {
          _id: 'messageId',
          chatRoomId: 'chatroomId',
          senderId: 'userId1',
          receiverId: 'userId2',
          content: '/uploads/messages/userId1-1234567890.jpg',
          messageType: 'image',
          status: 'sent',
          sentAt: '2025-12-03T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'File not found or invalid format.',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sendMessageImage(
    @UploadedFile() file: Express.Multer.File,
    @Body('receiverId') receiverId: string,
    @Body('caption') caption?: string,
    @Body('replyTo') replyTo?: string,
    @Req() req?: Request,
  ) {
    const userId = req?.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    if (!file) {
      throw new Error('Image file not found');
    }
    if (!receiverId) {
      throw new Error('receiverId is required');
    }

    // Simpan file dan dapatkan URL
    const imageUrl = `/uploads/messages/${file.filename}`;

    const dto: SendMessageDto = {
      receiverId,
      messageType: 'image' as any,
      content: {
        url: imageUrl,
        caption: caption || '',
      } as any,
      replyTo,
    };

    return this.chatService.sendMessage(dto, userId);
  }

  @Post('sendMessageFile')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = join(process.cwd(), 'uploads', 'messages');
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
        // Allow common file types
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ];
        if (!allowedMimes.includes(file.mimetype)) {
          return cb(
            new Error(
              'Unsupported file type. Only PDF, DOC, DOCX, TXT, XLS, XLSX are allowed.',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Send message with file upload',
    description:
      'Upload a file (PDF, DOC, etc.) as a message. The file is stored on the server and its URL is stored as the message content.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['receiverId', 'file'],
      properties: {
        receiverId: {
          type: 'string',
          description: 'ID of the message recipient user',
          example: 'userId2',
        },
        file: {
          type: 'string',
          format: 'binary',
          description: 'File (PDF, DOC, DOCX, TXT, etc.) - max 20MB',
        },
        caption: {
          type: 'string',
          description: 'Caption for the file (optional)',
          example: 'Document for review',
        },
        replyTo: {
          type: 'string',
          description: 'ID of the message being replied to (optional)',
          example: 'messageId',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'File message sent successfully.',
    schema: {
      example: {
        success: true,
        message: 'Message sent successfully',
        data: {
          _id: 'messageId',
          chatRoomId: 'chatroomId',
          senderId: 'userId1',
          receiverId: 'userId2',
          content: '/uploads/messages/userId1-1234567890.pdf',
          messageType: 'file',
          status: 'sent',
          sentAt: '2025-12-03T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'File not found or invalid format.',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sendMessageFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('receiverId') receiverId: string,
    @Body('caption') caption?: string,
    @Body('replyTo') replyTo?: string,
    @Req() req?: Request,
  ) {
    const userId = req?.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    if (!file) {
      throw new Error('File not found');
    }
    if (!receiverId) {
      throw new Error('receiverId is required');
    }

    // Simpan file dan dapatkan URL
    const fileUrl = `/uploads/messages/${file.filename}`;

    const dto: SendMessageDto = {
      receiverId,
      messageType: 'file' as any,
      content: {
        url: fileUrl,
        filename: file.originalname,
        caption: caption || '',
      } as any,
      replyTo,
    };

    return this.chatService.sendMessage(dto, userId);
  }

  @Get('searchMessages')
  @ApiOperation({ summary: 'Search messages within a chat room' })
  @ApiResponse({ status: 200, description: 'Search results.' })
  async searchMessages(@Query() dto: SearchMessagesDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.searchMessages(dto, userId);
  }

  @Post('messages/:messageId/reaction')
  @ApiOperation({ summary: 'Add reaction to a message' })
  @ApiResponse({ status: 200, description: 'Reaction added successfully.' })
  async addReaction(
    @Param('messageId') messageId: string,
    @Body() dto: MessageReactionDto,
    @Req() req: Request,
  ) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.addReaction(messageId, dto, userId);
  }

  @Put('messages/:messageId/read')
  @ApiOperation({ summary: 'Mark a message as read' })
  @ApiResponse({ status: 200, description: 'Message marked as read.' })
  async markAsRead(@Param('messageId') messageId: string, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.markAsRead(messageId, userId);
  }

  @Post('typing')
  @ApiOperation({ summary: 'Update typing indicator' })
  @ApiResponse({ status: 200, description: 'Typing indicator updated successfully.' })
  async updateTypingIndicator(@Body() dto: TypingIndicatorDto, @Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.updateTypingIndicator(dto, userId);
  }

  @Get('chatrooms')
  @ApiOperation({
    summary: 'Get list of all user chatrooms',
    description:
      'Get all chatrooms where the user is a participant, ordered by lastMessageAt (newest first).',
  })
  @ApiResponse({
    status: 200,
    description: 'User chatrooms list.',
    schema: {
      example: {
        success: true,
        message: 'Chatrooms fetched successfully',
        data: [
          {
            chatRoomId: 'chatroomId1',
            participants: [
              {
                _id: 'userId1',
                email: 'user1@example.com',
                username: 'user1',
              },
              {
                _id: 'userId2',
                email: 'user2@example.com',
                username: 'user2',
              },
            ],
            lastMessage: {
              content: 'Hello!',
              sentAt: '2025-12-03T10:00:00.000Z',
              senderId: {
                _id: 'userId1',
                email: 'user1@example.com',
                username: 'user1',
              },
            },
            unreadCount: 2,
            createdAt: '2025-12-01T10:00:00.000Z',
            updatedAt: '2025-12-03T10:00:00.000Z',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getChatRooms(@Req() req: Request) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.getChatRooms(currentUserId);
  }

  @Get('chatroom/:userId')
  @ApiOperation({
    summary: 'Get chatroomId by userId (chat partner)',
    description:
      'Get the chatroomId for the target userId. If no chatroom exists, returns null. Send the first message to create a chatroom.',
  })
  @ApiParam({
    name: 'userId',
    description: 'ID of the chat partner user',
    example: 'userId2',
  })
  @ApiResponse({
    status: 200,
    description: 'ChatroomId found or null if it does not exist.',
    schema: {
      example: {
        success: true,
        message: 'Chatroom found',
        data: {
          chatRoomId: 'chatroomId',
          participants: ['userId1', 'userId2'],
          lastMessage: {
            content: 'Hello!',
            sentAt: '2025-12-03T10:00:00.000Z',
            senderId: 'userId1',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Chatroom does not exist.',
    schema: {
      example: {
        success: true,
        message: 'Chatroom not found. Send the first message to create a new chatroom.',
        data: null,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getChatRoomIdByUserId(@Param('userId') userId: string, @Req() req: Request) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.getChatRoomIdByUserId(currentUserId, userId);
  }


  @Post('friendRequest')
  @ApiOperation({
    summary: 'Send friend request to another user',
    description:
      'Send a friend request to another user. The recipient must approve for the users to become friends.',
  })
  @ApiResponse({
    status: 201,
    description: 'Friend request sent successfully.',
    schema: {
      example: {
        success: true,
        message: 'Friend request sent successfully',
        data: {
          _id: 'requestId',
          requesterId: 'userId1',
          recipientId: 'userId2',
          status: 'pending',
          createdAt: '2025-12-03T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Request already exists or users are already connected.',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sendFriendRequest(@Body() dto: SendFriendRequestDto, @Req() req: Request) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.sendFriendRequest(currentUserId, dto.recipientId);
  }

  @Get('friendRequests')
  @ApiOperation({
    summary: 'Get list of friend requests',
    description: 'Get list of incoming or outgoing friend requests.',
  })
  @ApiQuery({
    name: 'type',
    enum: ['incoming', 'outgoing'],
    required: false,
    description:
      'Request type: incoming (received) or outgoing (sent by current user)',
    example: 'incoming',
  })
  @ApiResponse({
    status: 200,
    description: 'Friend request list.',
    schema: {
      example: {
        success: true,
        message: 'Incoming friend requests',
        data: [
          {
            _id: 'requestId',
            requesterId: {
              _id: 'userId1',
              email: 'user1@example.com',
              username: 'user1',
            },
            recipientId: 'userId2',
            status: 'pending',
            createdAt: '2025-12-03T10:00:00.000Z',
          },
        ],
        count: 1,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getFriendRequests(
    @Query('type') type: 'incoming' | 'outgoing' = 'incoming',
    @Req() req: Request,
  ) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.getFriendRequests(currentUserId, type);
  }

  @Put('friendRequest/:requestId/respond')
  @ApiOperation({
    summary: 'Respond to friend request (accept/reject)',
    description:
      'Accept or reject a friend request. If accepted, a connection will be created.',
  })
  @ApiParam({
    name: 'requestId',
    description: 'ID friend request',
    example: 'requestId',
  })
  @ApiResponse({
    status: 200,
    description: 'Friend request responded successfully.',
    schema: {
      example: {
        success: true,
        message: 'Friend request accepted',
        data: {
          _id: 'requestId',
          status: 'accepted',
          respondedAt: '2025-12-03T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Request already processed or invalid.',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Friend request not found.' })
  async respondToFriendRequest(
    @Param('requestId') requestId: string,
    @Body() dto: RespondFriendRequestDto,
    @Req() req: Request,
  ) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.respondToFriendRequest(requestId, currentUserId, dto.action);
  }

  @Get('friends')
  @ApiOperation({
    summary: 'Get list of friends/connections',
    description:
      'Get all friends (users that are connected after approving friend requests).',
  })
  @ApiResponse({
    status: 200,
    description: 'Friend list.',
    schema: {
      example: {
        success: true,
        message: 'Friends fetched successfully',
        data: [
          {
            userId: 'userId2',
            email: 'user2@example.com',
            username: 'user2',
            connectedAt: '2025-12-03T10:00:00.000Z',
          },
        ],
        count: 1,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getFriends(@Req() req: Request) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.getFriends(currentUserId);
  }

  @Delete('friends/:friendId')
  @ApiOperation({
    summary: 'Remove friend/connection',
    description: 'Remove an existing friend connection.',
  })
  @ApiParam({
    name: 'friendId',
    description: 'ID of the friend user to remove',
    example: 'userId2',
  })
  @ApiResponse({
    status: 200,
    description: 'Friend removed successfully.',
    schema: {
      example: {
        success: true,
        message: 'Friend removed successfully',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Connection not found.' })
  async removeFriend(@Param('friendId') friendId: string, @Req() req: Request) {
    const currentUserId = req.user?.sub;
    if (!currentUserId) {
      throw new Error('User is not authenticated');
    }
    return this.chatService.removeFriend(currentUserId, friendId);
  }
}
