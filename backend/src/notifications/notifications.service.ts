import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationFilterDto, NotificationTypeEnum } from './dto/notification.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, filterDto: NotificationFilterDto) {
    const { offset = 0, limit = 20, type, unreadOnly } = filterDto;

    const where: any = {
      userId,
    };

    if (type) {
      where.type = type;
    }

    if (unreadOnly) {
      where.isRead = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    // Fetch actor info for notifications
    const actorIds = [...new Set(notifications.filter(n => n.actorId).map(n => n.actorId!))];
    const actors = actorIds.length > 0
      ? await this.prisma.user.findMany({
          where: { id: { in: actorIds } },
          select: { id: true, displayName: true, avatarUrl: true },
        })
      : [];
    const actorMap = new Map(actors.map(a => [a.id, a]));

    return {
      data: notifications.map(n => ({
        id: n.id,
        type: n.type,
        actor: n.actorId ? actorMap.get(n.actorId) : null,
        target: n.targetType && n.targetId ? {
          type: n.targetType,
          id: n.targetId,
        } : null,
        message: n.message,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
      total,
      unreadCount,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    return { message: 'Notification marked as read' };
  }

  async markAllAsRead(userId: string, type?: NotificationTypeEnum) {
    const where: any = { userId, isRead: false };
    if (type) {
      where.type = type;
    }

    const result = await this.prisma.notification.updateMany({
      where,
      data: { isRead: true },
    });

    return {
      message: 'All notifications marked as read',
      count: result.count,
    };
  }

  async remove(id: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    await this.prisma.notification.delete({
      where: { id },
    });

    return { message: 'Notification deleted successfully' };
  }

  async getUnreadCount(userId: string) {
    const [total, byType] = await Promise.all([
      this.prisma.notification.count({
        where: { userId, isRead: false },
      }),
      this.prisma.notification.groupBy({
        by: ['type'],
        where: { userId, isRead: false },
        _count: true,
      }),
    ]);

    const typeCountMap: Record<string, number> = {
      like: 0,
      comment: 0,
      follow: 0,
      answer: 0,
      system: 0,
    };

    byType.forEach(item => {
      typeCountMap[item.type] = item._count;
    });

    return {
      total,
      byType: typeCountMap,
    };
  }

  // Helper method to create notifications (called from other services)
  async createNotification(data: {
    userId: string;
    type: NotificationType;
    actorId?: string;
    targetType?: string;
    targetId?: string;
    message: string;
  }) {
    return this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        actorId: data.actorId,
        targetType: data.targetType,
        targetId: data.targetId,
        message: data.message,
      },
    });
  }
}
