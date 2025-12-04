import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto, ConversationFilterDto, MessageFilterDto } from './dto/message.dto';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async sendMessage(senderId: string, createMessageDto: CreateMessageDto) {
    const { recipientId, content } = createMessageDto;

    // Check if recipient exists
    const recipient = await this.prisma.user.findFirst({
      where: { id: recipientId, status: 'active' },
    });

    if (!recipient) {
      throw new NotFoundException('Recipient not found');
    }

    if (senderId === recipientId) {
      throw new ForbiddenException('Cannot send message to yourself');
    }

    // Find or create conversation
    // Ensure consistent ordering of participant IDs
    const [participant1Id, participant2Id] = [senderId, recipientId].sort();

    let conversation = await this.prisma.conversation.findFirst({
      where: {
        OR: [
          { participant1Id: senderId, participant2Id: recipientId },
          { participant1Id: recipientId, participant2Id: senderId },
        ],
      },
    });

    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          participant1Id,
          participant2Id,
        },
      });
    }

    // Create message
    const message = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId,
        recipientId,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        recipient: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Update conversation's lastMessageId
    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageId: message.id },
    });

    return {
      id: message.id,
      conversationId: message.conversationId,
      sender: message.sender,
      recipient: message.recipient,
      content: message.content,
      isRead: message.isRead,
      createdAt: message.createdAt,
    };
  }

  async getConversations(userId: string, filterDto: ConversationFilterDto) {
    const { offset = 0, limit = 20 } = filterDto;

    const where = {
      OR: [
        { participant1Id: userId },
        { participant2Id: userId },
      ],
    };

    const [conversations, total] = await Promise.all([
      this.prisma.conversation.findMany({
        where,
        include: {
          participant1: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          participant2: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        skip: offset,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.conversation.count({ where }),
    ]);

    // Count total unread messages
    const totalUnread = await this.prisma.message.count({
      where: {
        recipientId: userId,
        isRead: false,
      },
    });

    // Get unread count per conversation
    const unreadCounts = await this.prisma.message.groupBy({
      by: ['conversationId'],
      where: {
        recipientId: userId,
        isRead: false,
      },
      _count: true,
    });

    const unreadMap = new Map(unreadCounts.map(u => [u.conversationId, u._count]));

    return {
      data: conversations.map(c => {
        const participant = c.participant1Id === userId ? c.participant2 : c.participant1;
        const lastMessage = c.messages[0] || null;

        return {
          id: c.id,
          participant,
          lastMessage: lastMessage ? {
            id: lastMessage.id,
            content: lastMessage.content,
            senderId: lastMessage.senderId,
            createdAt: lastMessage.createdAt,
          } : null,
          unreadCount: unreadMap.get(c.id) || 0,
          updatedAt: c.updatedAt,
        };
      }),
      total,
      totalUnread,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async getMessages(conversationId: string, userId: string, filterDto: MessageFilterDto) {
    const { offset = 0, limit = 20 } = filterDto;

    // Verify user is part of the conversation
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { participant1Id: userId },
          { participant2Id: userId },
        ],
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const where = { conversationId };

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        include: {
          sender: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.message.count({ where }),
    ]);

    // Mark messages as read
    await this.prisma.message.updateMany({
      where: {
        conversationId,
        recipientId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    return {
      data: messages.map(m => ({
        id: m.id,
        conversationId: m.conversationId,
        sender: m.sender,
        content: m.content,
        isRead: m.isRead,
        createdAt: m.createdAt,
      })),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async markConversationAsRead(conversationId: string, userId: string) {
    // Verify user is part of the conversation
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { participant1Id: userId },
          { participant2Id: userId },
        ],
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    await this.prisma.message.updateMany({
      where: {
        conversationId,
        recipientId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    return { message: 'Conversation marked as read' };
  }

  async deleteConversation(conversationId: string, userId: string) {
    // Verify user is part of the conversation
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { participant1Id: userId },
          { participant2Id: userId },
        ],
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Soft delete by removing from user's view
    // In a production app, you might want to use a separate table to track hidden conversations
    // For now, we'll actually delete it (this will cascade delete messages)
    await this.prisma.conversation.delete({
      where: { id: conversationId },
    });

    return { message: 'Conversation deleted successfully' };
  }
}
