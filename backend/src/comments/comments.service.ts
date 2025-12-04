import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async create(
    answerId: string,
    authorId: string,
    createCommentDto: CreateCommentDto,
  ) {
    // Check if answer exists
    const answer = await this.prisma.answer.findFirst({
      where: {
        id: answerId,
        status: 'active',
      },
    });

    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    // If parentId is provided, check if parent comment exists
    if (createCommentDto.parentId) {
      const parentComment = await this.prisma.answerComment.findFirst({
        where: {
          id: createCommentDto.parentId,
          answerId,
          status: 'active',
        },
      });

      if (!parentComment) {
        throw new NotFoundException('Parent comment not found');
      }
    }

    const comment = await this.prisma.answerComment.create({
      data: {
        answerId,
        authorId,
        body: createCommentDto.body,
        parentId: createCommentDto.parentId || null,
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

    return this.formatComment(comment);
  }

  async findAllForAnswer(answerId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 50 } = paginationDto;

    // Check if answer exists
    const answer = await this.prisma.answer.findFirst({
      where: {
        id: answerId,
        status: 'active',
      },
    });

    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    // Only fetch top-level comments (parentId is null)
    const [comments, total] = await Promise.all([
      this.prisma.answerComment.findMany({
        where: {
          answerId,
          status: 'active',
          parentId: null,
        },
        include: {
          author: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              replies: true,
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: {
          createdAt: 'asc',
        },
      }),
      this.prisma.answerComment.count({
        where: {
          answerId,
          status: 'active',
          parentId: null,
        },
      }),
    ]);

    return {
      data: comments.map(c => this.formatComment(c)),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async update(id: string, userId: string, updateCommentDto: UpdateCommentDto) {
    const comment = await this.prisma.answerComment.findFirst({
      where: {
        id,
        status: 'active',
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    const updated = await this.prisma.answerComment.update({
      where: { id },
      data: updateCommentDto,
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

    return this.formatComment(updated);
  }

  async remove(id: string, userId: string) {
    const comment = await this.prisma.answerComment.findFirst({
      where: {
        id,
        status: 'active',
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.answerComment.update({
      where: { id },
      data: {
        status: 'deleted',
      },
    });

    return { message: 'Comment deleted successfully' };
  }

  private formatComment(comment: any, isLiked?: boolean) {
    return {
      id: comment.id,
      answerId: comment.answerId,
      parentId: comment.parentId || null,
      body: comment.body,
      author: comment.author,
      likeCount: comment.likeCount || 0,
      isLiked: isLiked ?? false,
      replyCount: comment._count?.replies || comment.replies?.length || 0,
      replies: comment.replies?.map((r: any) => this.formatComment(r)) || [],
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }

  // Like/Unlike comment
  async likeComment(commentId: string, userId: string) {
    const comment = await this.prisma.answerComment.findFirst({
      where: { id: commentId, status: 'active' },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Use upsert for idempotent operation
    await this.prisma.commentLike.upsert({
      where: {
        commentId_userId: {
          commentId,
          userId,
        },
      },
      create: {
        commentId,
        userId,
      },
      update: {},
    });

    // Update like count
    await this.prisma.answerComment.update({
      where: { id: commentId },
      data: { likeCount: { increment: 1 } },
    });

    return { message: 'Comment liked successfully' };
  }

  async unlikeComment(commentId: string, userId: string) {
    const comment = await this.prisma.answerComment.findFirst({
      where: { id: commentId, status: 'active' },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const existingLike = await this.prisma.commentLike.findUnique({
      where: {
        commentId_userId: {
          commentId,
          userId,
        },
      },
    });

    if (existingLike) {
      await this.prisma.commentLike.delete({
        where: {
          commentId_userId: {
            commentId,
            userId,
          },
        },
      });

      // Update like count
      await this.prisma.answerComment.update({
        where: { id: commentId },
        data: { likeCount: { decrement: 1 } },
      });
    }

    return { message: 'Comment unliked successfully' };
  }

  // Get nested replies for a comment
  async getReplies(commentId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const comment = await this.prisma.answerComment.findFirst({
      where: { id: commentId, status: 'active' },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const [replies, total] = await Promise.all([
      this.prisma.answerComment.findMany({
        where: {
          parentId: commentId,
          status: 'active',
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
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.answerComment.count({
        where: {
          parentId: commentId,
          status: 'active',
        },
      }),
    ]);

    return {
      data: replies.map(r => this.formatComment(r)),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }
}
