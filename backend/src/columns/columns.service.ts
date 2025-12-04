import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateColumnDto, UpdateColumnDto, ColumnFilterDto } from './dto/column.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ColumnsService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: string, createColumnDto: CreateColumnDto) {
    const column = await this.prisma.column.create({
      data: {
        authorId,
        name: createColumnDto.name,
        description: createColumnDto.description,
        coverImage: createColumnDto.coverImage,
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

    return this.formatColumn(column);
  }

  async findAll(paginationDto: PaginationDto, filterDto: ColumnFilterDto) {
    const { offset = 0, limit = 20 } = paginationDto;
    const { authorId } = filterDto;

    const where: any = {
      status: 'active',
    };

    if (authorId) where.authorId = authorId;

    const [columns, total] = await Promise.all([
      this.prisma.column.findMany({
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
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.column.count({ where }),
    ]);

    return {
      data: columns.map(c => this.formatColumn(c)),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async findOne(id: string, currentUserId?: string) {
    const column = await this.prisma.column.findFirst({
      where: { id, status: 'active' },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
            bio: true,
          },
        },
      },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    let isFollowing = false;
    if (currentUserId) {
      const follow = await this.prisma.columnFollow.findUnique({
        where: { columnId_userId: { columnId: id, userId: currentUserId } },
      });
      isFollowing = !!follow;
    }

    return {
      ...this.formatColumn(column),
      isFollowing,
    };
  }

  async findArticles(columnId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const column = await this.prisma.column.findFirst({
      where: { id: columnId, status: 'active' },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where: { columnId, status: 'active' },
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
      this.prisma.article.count({
        where: { columnId, status: 'active' },
      }),
    ]);

    return {
      data: articles.map(a => ({
        id: a.id,
        title: a.title,
        summary: a.summary,
        coverImage: a.coverImage,
        topics: a.topics,
        author: a.author,
        likeCount: a.likeCount,
        commentCount: a.commentCount,
        viewCount: a.viewCount,
        createdAt: a.createdAt,
      })),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async update(id: string, userId: string, updateColumnDto: UpdateColumnDto) {
    const column = await this.prisma.column.findFirst({
      where: { id, status: 'active' },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    if (column.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own columns');
    }

    const updated = await this.prisma.column.update({
      where: { id },
      data: updateColumnDto,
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

    return this.formatColumn(updated);
  }

  async remove(id: string, userId: string) {
    const column = await this.prisma.column.findFirst({
      where: { id, status: 'active' },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    if (column.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own columns');
    }

    // Soft delete column
    await this.prisma.column.update({
      where: { id },
      data: { status: 'deleted' },
    });

    // Set columnId to null for articles in this column
    await this.prisma.article.updateMany({
      where: { columnId: id },
      data: { columnId: null },
    });

    return { message: 'Column deleted successfully' };
  }

  async follow(columnId: string, userId: string) {
    const column = await this.prisma.column.findFirst({
      where: { id: columnId, status: 'active' },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    // Use upsert for idempotency
    await this.prisma.columnFollow.upsert({
      where: { columnId_userId: { columnId, userId } },
      create: { columnId, userId },
      update: {},
    });

    // Update follower count
    await this.prisma.column.update({
      where: { id: columnId },
      data: { followerCount: { increment: 1 } },
    });

    return { message: 'Successfully followed column' };
  }

  async unfollow(columnId: string, userId: string) {
    const column = await this.prisma.column.findFirst({
      where: { id: columnId, status: 'active' },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    const existing = await this.prisma.columnFollow.findUnique({
      where: { columnId_userId: { columnId, userId } },
    });

    if (existing) {
      await this.prisma.columnFollow.delete({
        where: { columnId_userId: { columnId, userId } },
      });

      await this.prisma.column.update({
        where: { id: columnId },
        data: { followerCount: { decrement: 1 } },
      });
    }

    return { message: 'Successfully unfollowed column' };
  }

  private formatColumn(column: any) {
    return {
      id: column.id,
      name: column.name,
      description: column.description,
      coverImage: column.coverImage,
      author: column.author,
      articleCount: column.articleCount,
      followerCount: column.followerCount,
      createdAt: column.createdAt,
      updatedAt: column.updatedAt,
    };
  }
}
