import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SendMessageDto, MessageType } from './dto/send-message.dto';
import { ViewMessagesDto } from './dto/view-messages.dto';
import { SearchMessagesDto } from './dto/search-messages.dto';
import { MessageReactionDto } from './dto/message-reaction.dto';
import { TypingIndicatorDto } from './dto/typing-indicator.dto';
import { ChatRoom } from './schemas/chat-room.schema';
import { Message } from './schemas/message.schema';
import {
  FriendRequest,
  FriendRequestStatus,
} from './schemas/friend-request.schema';
import { UserConnection } from './schemas/user-connection.schema';
import { MessagingService } from '../common/messaging/messaging.service';
import { MongoDBChatRepository } from './patterns/repository/mongodb-chat-repository';
import { MessageStrategyFactory } from './patterns/strategy/message-strategy.factory';
import { MessageSubject } from './patterns/observer/message-subject';
import { MessageQueue } from './data-structures/message-queue';
import { MessageCache } from './data-structures/message-cache';
import { UserGraph } from './data-structures/user-graph';
import { MessageLinkedList, MessageNode } from './data-structures/message-node';

@Injectable()
export class ChatService {
  // Data Structures
  private messageQueue: MessageQueue<any>;
  private messageCache: MessageCache<string, Message>;
  private userGraph: UserGraph;
  private messageThreads: Map<string, MessageLinkedList>; // chatRoomId -> Linked List

  // Observer
  private messageSubject: MessageSubject;

  constructor(
    @InjectModel(ChatRoom.name) private readonly chatRoomModel: Model<ChatRoom>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    @InjectModel(FriendRequest.name)
    private readonly friendRequestModel: Model<FriendRequest>,
    @InjectModel(UserConnection.name)
    private readonly userConnectionModel: Model<UserConnection>,
    private readonly messagingService: MessagingService,
    private readonly chatRepository: MongoDBChatRepository,
  ) {
    this.messageQueue = new MessageQueue(1000);
    this.messageCache = new MessageCache(100);
    this.userGraph = new UserGraph();
    this.messageThreads = new Map();
    this.messageSubject = new MessageSubject();
  }

  async viewMessages(query: ViewMessagesDto, currentUserId: string) {
    if (!currentUserId) {
      throw new Error('UserId is required');
    }

    const currentUserIdObj = new Types.ObjectId(currentUserId);

    let chatRoom: ChatRoom | null = null;
    if (query.chatRoomId) {
      chatRoom = await this.chatRepository.findChatRoomById(query.chatRoomId);
    } else if (query.userId) {
      const otherUserIdObj = new Types.ObjectId(query.userId);
      chatRoom = await this.chatRepository.findChatRoomByParticipants([
        currentUserIdObj,
        otherUserIdObj,
      ]);
    }

    if (!chatRoom) {
      return {
        success: true,
        message: 'No chats found',
        data: [],
        pagination: {
          limit: query.limit ?? 50,
          skip: query.skip ?? 0,
          hasMore: false,
          cursor: null,
        },
      };
    }

    const limit = query.limit ?? 50;
    let skip = query.skip ?? 0;

    if (query.cursor) {
      const cursorMessage = await this.chatRepository.findMessageById(
        query.cursor,
      );
      if (cursorMessage) {
        const messagesBefore = await this.messageModel
          .countDocuments({
            chatRoomId: chatRoom._id,
            sentAt: { $lt: cursorMessage.sentAt },
          })
          .exec();
        skip = messagesBefore;
      }
    }

    const messages = await this.chatRepository.findMessagesByChatRoom(
      chatRoom._id.toString(),
      limit,
      skip,
    );

    await this.updateLastReadTime(chatRoom._id.toString(), currentUserId);

    return {
      success: true,
      message: 'Messages fetched successfully',
      data: messages.reverse(),
      pagination: {
        limit,
        skip,
        hasMore: messages.length === limit,
        cursor:
          messages.length > 0
            ? messages[messages.length - 1]._id.toString()
            : null,
      },
    };
  }

  async sendMessage(dto: SendMessageDto, currentUserId: string) {
    if (!currentUserId) {
      throw new Error('UserId is required');
    }

    const senderIdObj = new Types.ObjectId(currentUserId);
    const receiverIdObj = new Types.ObjectId(dto.receiverId);

    const messageType = dto.messageType || MessageType.TEXT;
    const strategy = MessageStrategyFactory.getStrategy(messageType);

    if (!strategy.validate(dto.content as any)) {
      throw new Error(`Invalid ${messageType} message content`);
    }

    const processed = strategy.process(dto.content as any);

    let chatRoom = await this.chatRepository.findChatRoomByParticipants([
      senderIdObj,
      receiverIdObj,
    ]);

    if (!chatRoom) {
      chatRoom = await this.chatRepository.createChatRoom([
        senderIdObj,
        receiverIdObj,
      ]);
    }

    this.userGraph.addEdge(currentUserId, dto.receiverId);

    const messageData: Partial<Message> = {
      chatRoomId: chatRoom._id,
      senderId: senderIdObj,
      receiverId: receiverIdObj,
      content: processed.content ?? (dto.content as any).toString(),
      messageType,
      metadata: processed.metadata,
      status: 'sent',
      sentAt: new Date(),
      replyTo: dto.replyTo ? new Types.ObjectId(dto.replyTo) : undefined,
    };

    const message = await this.chatRepository.createMessage(messageData);

    await this.chatRepository.updateChatRoomLastMessage(
      chatRoom._id.toString(),
      message._id,
    );

    await this.chatRoomModel.findByIdAndUpdate(chatRoom._id, {
      $set: {
        lastMessageContent: message.content,
        lastMessageAt: message.sentAt,
        lastMessageSenderId: senderIdObj,
      },
      $inc: { unreadCount: 1 },
    });

    this.messageQueue.enqueue({
      messageId: message._id,
      chatRoomId: chatRoom._id,
      senderId: currentUserId,
      receiverId: dto.receiverId,
      content: message.content,
      sentAt: message.sentAt,
    });

    this.messageCache.set(message._id.toString(), message);

    if (!this.messageThreads.has(chatRoom._id.toString())) {
      this.messageThreads.set(chatRoom._id.toString(), new MessageLinkedList());
    }
    const thread = this.messageThreads.get(chatRoom._id.toString())!;
    const node = new MessageNode(
      message._id.toString(),
      message.content,
      currentUserId,
      message.sentAt,
    );
    thread.append(node);

    this.messageSubject.notify({
      type: 'message_sent',
      messageId: message._id.toString(),
      chatRoomId: chatRoom._id.toString(),
      userId: currentUserId,
      data: message,
    });

    await this.messagingService.publishNewMessage({
      messageId: message._id,
      chatRoomId: chatRoom._id,
      senderId: currentUserId,
      receiverId: dto.receiverId,
      content: message.content,
      sentAt: message.sentAt,
    });

    return {
      success: true,
      message: 'Message sent successfully',
      data: {
        ...message.toObject(),
        chatRoomId: chatRoom._id.toString(),
      },
    };
  }

  async searchMessages(dto: SearchMessagesDto, currentUserId: string) {
    if (!currentUserId) {
      throw new Error('UserId is required');
    }

    const messages = await this.chatRepository.searchMessages(
      dto.chatRoomId,
      dto.query,
      dto.limit ?? 20,
    );

    return {
      success: true,
      message: 'Search results',
      data: messages,
      query: dto.query,
    };
  }

  async addReaction(
    messageId: string,
    dto: MessageReactionDto,
    currentUserId: string,
  ) {
    const message = await this.chatRepository.findMessageById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    const reactions = message.reactions || [];
    const reactionKey = `${currentUserId}:${dto.reaction}`;

    const filtered = reactions.filter(
      (r) => !r.startsWith(`${currentUserId}:`),
    );
    filtered.push(reactionKey);

    await this.messageModel.findByIdAndUpdate(messageId, {
      $set: { reactions: filtered },
    });

    return {
      success: true,
      message: 'Reaction added successfully',
      data: { messageId, reactions: filtered },
    };
  }

  async markAsRead(messageId: string, currentUserId: string) {
    const message = await this.chatRepository.findMessageById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.receiverId.toString() !== currentUserId) {
      throw new Error('You are not allowed to mark this message as read');
    }

    await this.chatRepository.updateMessageStatus(
      messageId,
      'read',
      new Date(),
    );

    this.messageSubject.notify({
      type: 'message_read',
      messageId,
      chatRoomId: message.chatRoomId.toString(),
      userId: currentUserId,
    });

    return {
      success: true,
      message: 'Message marked as read',
    };
  }

  async updateTypingIndicator(dto: TypingIndicatorDto, currentUserId: string) {
    const chatRoom = await this.chatRepository.findChatRoomById(dto.chatRoomId);
    if (!chatRoom) {
      throw new NotFoundException('Chat room not found');
    }

    const typingUsers = chatRoom.typingUsers ?? new Map<string, boolean>();
    typingUsers.set(currentUserId, dto.isTyping);

    await this.chatRoomModel.findByIdAndUpdate(chatRoom._id, {
      $set: { typingUsers },
    });

    this.messageSubject.notify({
      type: dto.isTyping ? 'typing_start' : 'typing_stop',
      chatRoomId: chatRoom._id.toString(),
      userId: currentUserId,
      data: { isTyping: dto.isTyping },
    });

    return {
      success: true,
      message: dto.isTyping
        ? 'Typing indicator enabled'
        : 'Typing indicator disabled',
    };
  }

  async getChatRooms(currentUserId: string) {
    const currentUserIdObj = new Types.ObjectId(currentUserId);

    const chatRooms = await this.chatRoomModel
      .find({
        participantIds: currentUserIdObj,
      })
      .sort({ lastMessageAt: -1 })
      .populate('participantIds', 'email username')
      .populate('lastMessageSenderId', 'email username')
      .exec();

    return {
      success: true,
      message: 'Chatrooms fetched successfully',
      data: chatRooms.map((room) => {
        const roomObj = room.toObject() as any;
        return {
          chatRoomId: room._id.toString(),
          participants: room.participantIds,
          lastMessage: {
            content: room.lastMessageContent,
            sentAt: room.lastMessageAt,
            senderId: room.lastMessageSenderId,
          },
          unreadCount: room.unreadCount ?? 0,
          createdAt: roomObj.createdAt,
          updatedAt: roomObj.updatedAt,
        };
      }),
    };
  }

  async getChatRoomIdByUserId(currentUserId: string, otherUserId: string) {
    const currentUserIdObj = new Types.ObjectId(currentUserId);
    const otherUserIdObj = new Types.ObjectId(otherUserId);

    const chatRoom = await this.chatRepository.findChatRoomByParticipants([
      currentUserIdObj,
      otherUserIdObj,
    ]);

    if (!chatRoom) {
      return {
        success: true,
        message:
          'Chatroom not found. Send the first message to create a new chatroom.',
        data: null,
      };
    }

    return {
      success: true,
      message: 'Chatroom found',
      data: {
        chatRoomId: chatRoom._id.toString(),
        participants: chatRoom.participantIds,
        lastMessage: {
          content: chatRoom.lastMessageContent,
          sentAt: chatRoom.lastMessageAt,
          senderId: chatRoom.lastMessageSenderId,
        },
      },
    };
  }

  async sendFriendRequest(requesterId: string, recipientId: string) {
    if (requesterId === recipientId) {
      throw new Error('You cannot send a friend request to yourself');
    }

    const requesterIdObj = new Types.ObjectId(requesterId);
    const recipientIdObj = new Types.ObjectId(recipientId);

    const existingConnection = await this.userConnectionModel
      .findOne({
        $or: [
          { userId1: requesterIdObj, userId2: recipientIdObj },
          { userId1: recipientIdObj, userId2: requesterIdObj },
        ],
      })
      .exec();

    if (existingConnection) {
      throw new Error('User is already connected as a friend');
    }

    const existingRequest = await this.friendRequestModel
      .findOne({
        $or: [
          { requesterId: requesterIdObj, recipientId: recipientIdObj },
          { requesterId: recipientIdObj, recipientId: requesterIdObj },
        ],
        status: FriendRequestStatus.PENDING,
      })
      .exec();

    if (existingRequest) {
      if (existingRequest.requesterId.toString() === requesterId) {
        throw new Error('Friend request has already been sent');
      } else {
        throw new Error('This user has already sent you a friend request');
      }
    }

    const friendRequest = await this.friendRequestModel.create({
      requesterId: requesterIdObj,
      recipientId: recipientIdObj,
      status: FriendRequestStatus.PENDING,
    });

    return {
      success: true,
      message: 'Friend request sent successfully',
      data: friendRequest,
    };
  }

  async getFriendRequests(
    userId: string,
    type: 'incoming' | 'outgoing' = 'incoming',
  ) {
    const userIdObj = new Types.ObjectId(userId);

    let query: any;
    if (type === 'incoming') {
      query = {
        recipientId: userIdObj,
        status: FriendRequestStatus.PENDING,
      };
    } else {
      query = {
        requesterId: userIdObj,
        status: FriendRequestStatus.PENDING,
      };
    }

    const requests = await this.friendRequestModel
      .find(query)
      .populate(
        type === 'incoming' ? 'requesterId' : 'recipientId',
        'email username',
      )
      .sort({ createdAt: -1 })
      .exec();

    return {
      success: true,
      message: `${type === 'incoming' ? 'Incoming' : 'Outgoing'} friend requests`,
      data: requests,
      count: requests.length,
    };
  }

  async respondToFriendRequest(
    requestId: string,
    userId: string,
    action: 'accept' | 'reject',
  ) {
    const requestIdObj = new Types.ObjectId(requestId);
    const userIdObj = new Types.ObjectId(userId);

    const friendRequest = await this.friendRequestModel
      .findById(requestIdObj)
      .exec();

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    if (friendRequest.recipientId.toString() !== userId) {
      throw new Error('You are not allowed to respond to this request');
    }

    if (friendRequest.status !== FriendRequestStatus.PENDING) {
      throw new Error('Friend request has already been processed');
    }

    const newStatus =
      action === 'accept'
        ? FriendRequestStatus.ACCEPTED
        : FriendRequestStatus.REJECTED;

    friendRequest.status = newStatus;
    friendRequest.respondedAt = new Date();
    await friendRequest.save();

    if (action === 'accept') {
      const userId1 =
        friendRequest.requesterId.toString() <
        friendRequest.recipientId.toString()
          ? friendRequest.requesterId
          : friendRequest.recipientId;
      const userId2 =
        friendRequest.requesterId.toString() <
        friendRequest.recipientId.toString()
          ? friendRequest.recipientId
          : friendRequest.requesterId;

      await this.userConnectionModel.create({
        userId1,
        userId2,
        connectedAt: new Date(),
      });

      this.userGraph.addEdge(
        friendRequest.requesterId.toString(),
        friendRequest.recipientId.toString(),
      );
    }

    return {
      success: true,
      message: `Friend request ${
        action === 'accept' ? 'accepted' : 'rejected'
      } successfully`,
      data: friendRequest,
    };
  }

  async getFriends(userId: string) {
    const userIdObj = new Types.ObjectId(userId);

    const connections = await this.userConnectionModel
      .find({
        $or: [{ userId1: userIdObj }, { userId2: userIdObj }],
      })
      .populate('userId1', 'email username')
      .populate('userId2', 'email username')
      .sort({ connectedAt: -1 })
      .exec();

    const friends = connections.map((conn) => {
      const friend =
        conn.userId1.toString() === userId ? conn.userId2 : conn.userId1;
      const friendObj = friend as any;
      return {
        userId: friendObj._id.toString(),
        email: friendObj.email,
        username: friendObj.username,
        connectedAt: conn.connectedAt,
      };
    });

    return {
      success: true,
      message: 'Friends fetched successfully',
      data: friends,
      count: friends.length,
    };
  }

  async removeFriend(userId: string, friendId: string) {
    const userIdObj = new Types.ObjectId(userId);
    const friendIdObj = new Types.ObjectId(friendId);

    const connection = await this.userConnectionModel
      .findOneAndDelete({
        $or: [
          { userId1: userIdObj, userId2: friendIdObj },
          { userId1: friendIdObj, userId2: userIdObj },
        ],
      })
      .exec();

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    this.userGraph.removeEdge(userId, friendId);

    return {
      success: true,
      message: 'Friend removed successfully',
    };
  }

  private async updateLastReadTime(
    chatRoomId: string,
    userId: string,
  ): Promise<void> {
    await this.chatRoomModel.findByIdAndUpdate(
      chatRoomId,
      {
        $set: {
          [`lastReadAt.${userId}`]: new Date(),
        },
        $inc: { unreadCount: -1 },
      },
      { new: true },
    );
  }
}
