import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMomentDto, MomentFilterDto, CreateMomentCommentDto } from './dto/moment.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class MomentsService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: string, createMomentDto: CreateMomentDto) {
    const moment = await this.prisma.moment.create({
      data: {
        authorId,
        content: createMomentDto.content,
        images: createMomentDto.images || [],
      },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });

    return this.formatMoment(moment);
  }

  async findAll(filterDto: MomentFilterDto, currentUserId?: string) {
    const { cursor, limit = 20, authorId, following } = filterDto;

    const where: any = {
      status: 'active',
    };

    if (authorId) {
      where.authorId = authorId;
    }

    // Filter by followed users
    if (following && currentUserId) {
      const followedUsers = await this.prisma.userFollow.findMany({
        where: { followerId: currentUserId },
        select: { followeeId: true },
      });

      const followedUserIds = followedUsers.map(f => f.followeeId);

      if (followedUserIds.length > 0) {
        where.authorId = { in: followedUserIds };
      } else {
        return {
          data: [],
          nextCursor: null,
          hasMore: false,
        };
      }
    }

    // Cursor-based pagination
    if (cursor) {
      where.createdAt = { lt: new Date(cursor) };
    }

    const moments = await this.prisma.moment.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
      take: limit + 1, // Fetch one more to check if there are more
      orderBy: { createdAt: 'desc' },
    });

    const hasMore = moments.length > limit;
    const data = hasMore ? moments.slice(0, limit) : moments;
    const nextCursor = hasMore && data.length > 0
      ? data[data.length - 1].createdAt.toISOString()
      : null;

    // Check if current user liked these moments
    let likedMomentIds: string[] = [];
    if (currentUserId && data.length > 0) {
      const likes = await this.prisma.momentLike.findMany({
        where: {
          userId: currentUserId,
          momentId: { in: data.map(m => m.id) },
        },
        select: { momentId: true },
      });
      likedMomentIds = likes.map(l => l.momentId);
    }

    return {
      data: data.map(m => ({
        ...this.formatMoment(m),
        hasLiked: likedMomentIds.includes(m.id),
      })),
      nextCursor,
      hasMore,
    };
  }

  async remove(id: string, userId: string) {
    const moment = await this.prisma.moment.findFirst({
      where: { id, status: 'active' },
    });

    if (!moment) {
      throw new NotFoundException('Moment not found');
    }

    if (moment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own moments');
    }

    await this.prisma.moment.update({
      where: { id },
      data: { status: 'deleted' },
    });

    return { message: 'Moment deleted successfully' };
  }

  async like(momentId: string, userId: string) {
    const moment = await this.prisma.moment.findFirst({
      where: { id: momentId, status: 'active' },
    });

    if (!moment) {
      throw new NotFoundException('Moment not found');
    }

    // Use upsert for idempotency
    await this.prisma.momentLike.upsert({
      where: { momentId_userId: { momentId, userId } },
      create: { momentId, userId },
      update: {},
    });

    await this.prisma.moment.update({
      where: { id: momentId },
      data: { likeCount: { increment: 1 } },
    });

    return { message: 'Successfully liked moment' };
  }

  async unlike(momentId: string, userId: string) {
    const moment = await this.prisma.moment.findFirst({
      where: { id: momentId, status: 'active' },
    });

    if (!moment) {
      throw new NotFoundException('Moment not found');
    }

    const existing = await this.prisma.momentLike.findUnique({
      where: { momentId_userId: { momentId, userId } },
    });

    if (existing) {
      await this.prisma.momentLike.delete({
        where: { momentId_userId: { momentId, userId } },
      });

      await this.prisma.moment.update({
        where: { id: momentId },
        data: { likeCount: { decrement: 1 } },
      });
    }

    return { message: 'Successfully removed like' };
  }

  // Comments
  async findComments(momentId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const moment = await this.prisma.moment.findFirst({
      where: { id: momentId, status: 'active' },
    });

    if (!moment) {
      throw new NotFoundException('Moment not found');
    }

    const [comments, total] = await Promise.all([
      this.prisma.momentComment.findMany({
        where: { momentId, status: 'active' },
        include: {
          author: {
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
      this.prisma.momentComment.count({
        where: { momentId, status: 'active' },
      }),
    ]);

    return {
      data: comments.map(c => ({
        id: c.id,
        momentId: c.momentId,
        body: c.body,
        author: c.author,
        createdAt: c.createdAt,
      })),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async createComment(momentId: string, userId: string, createCommentDto: CreateMomentCommentDto) {
    const moment = await this.prisma.moment.findFirst({
      where: { id: momentId, status: 'active' },
    });

    if (!moment) {
      throw new NotFoundException('Moment not found');
    }

    const comment = await this.prisma.momentComment.create({
      data: {
        momentId,
        authorId: userId,
        body: createCommentDto.body,
      },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });

    await this.prisma.moment.update({
      where: { id: momentId },
      data: { commentCount: { increment: 1 } },
    });

    return {
      id: comment.id,
      momentId: comment.momentId,
      body: comment.body,
      author: comment.author,
      createdAt: comment.createdAt,
    };
  }

  private formatMoment(moment: any) {
    return {
      id: moment.id,
      content: moment.content,
      images: moment.images,
      author: moment.author,
      likeCount: moment.likeCount,
      commentCount: moment.commentCount,
      createdAt: moment.createdAt,
    };
  }
}
