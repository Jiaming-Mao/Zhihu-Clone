import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto, UpdateQuestionDto, QuestionFilterDto } from './dto/question.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: string, createQuestionDto: CreateQuestionDto) {
    const question = await this.prisma.question.create({
      data: {
        authorId,
        title: createQuestionDto.title,
        body: createQuestionDto.body,
        topics: createQuestionDto.topics,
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

    return this.formatQuestion(question);
  }

  async findOne(id: string) {
    const question = await this.prisma.question.findFirst({
      where: {
        id,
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
        _count: {
          select: {
            answers: true,
          },
        },
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    return this.formatQuestion(question);
  }

  async findAll(
    paginationDto: PaginationDto,
    filterDto: QuestionFilterDto,
    currentUserId?: string,
  ) {
    const { offset = 0, limit = 20 } = paginationDto;
    const { topic, author, search, following } = filterDto;

    // If search parameter is provided, use PostgreSQL full-text search
    if (search) {
      return this.findAllWithFullTextSearch(paginationDto, filterDto, currentUserId);
    }

    const where: Prisma.QuestionWhereInput = {
      status: 'active',
    };

    if (topic) {
      where.topics = {
        has: topic,
      };
    }

    if (author) {
      where.authorId = author;
    }

    // Filter by followed users
    if (following && currentUserId) {
      const followedUsers = await this.prisma.userFollow.findMany({
        where: { followerId: currentUserId },
        select: { followeeId: true },
      });

      const followedUserIds = followedUsers.map(f => f.followeeId);

      if (followedUserIds.length > 0) {
        where.authorId = {
          in: followedUserIds,
        };
      } else {
        // No followed users, return empty result
        return {
          data: [],
          total: 0,
          offset,
          limit,
          hasMore: false,
        };
      }
    }

    const [questions, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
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
              answers: true,
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.question.count({ where }),
    ]);

    return {
      data: questions.map(q => this.formatQuestion(q)),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  private async findAllWithFullTextSearch(
    paginationDto: PaginationDto,
    filterDto: QuestionFilterDto,
    currentUserId?: string,
  ) {
    const { offset = 0, limit = 20 } = paginationDto;
    const { topic, author, search, following } = filterDto;

    // Build WHERE conditions for the SQL query
    const conditions: string[] = ["status = 'active'"];
    const params: any[] = [];
    let paramIndex = 1;

    // Full-text search condition
    conditions.push(
      `(to_tsvector('english', title) @@ plainto_tsquery('english', $${paramIndex}) OR to_tsvector('english', body) @@ plainto_tsquery('english', $${paramIndex}))`,
    );
    params.push(search);
    paramIndex++;

    // Topic filter
    if (topic) {
      conditions.push(`$${paramIndex} = ANY(topics)`);
      params.push(topic);
      paramIndex++;
    }

    // Author filter
    if (author) {
      conditions.push(`author_id = $${paramIndex}`);
      params.push(author);
      paramIndex++;
    }

    // Following filter
    if (following && currentUserId) {
      const followedUsers = await this.prisma.userFollow.findMany({
        where: { followerId: currentUserId },
        select: { followeeId: true },
      });

      const followedUserIds = followedUsers.map(f => f.followeeId);

      if (followedUserIds.length > 0) {
        conditions.push(`author_id = ANY($${paramIndex}::uuid[])`);
        params.push(followedUserIds);
        paramIndex++;
      } else {
        // No followed users, return empty result
        return {
          data: [],
          total: 0,
          offset,
          limit,
          hasMore: false,
        };
      }
    }

    const whereClause = conditions.join(' AND ');

    // Build the main query
    const searchQuery = `
      SELECT id, author_id, title, body, topics, agree_count_cached, status, created_at, updated_at
      FROM questions
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(limit, offset);

    // Build the count query
    const countQuery = `
      SELECT COUNT(*)::int as count
      FROM questions
      WHERE ${whereClause}
    `;
    const countParams = params.slice(0, paramIndex - 1);

    const [questionsRaw, countResult] = await Promise.all([
      this.prisma.$queryRawUnsafe(searchQuery, ...params),
      this.prisma.$queryRawUnsafe(countQuery, ...countParams),
    ]);

    const questions = questionsRaw as any[];
    const total = (countResult as any[])[0]?.count || 0;

    // Enrich with author and answer count
    const enrichedQuestions = await Promise.all(
      questions.map(async (q) => {
        const [author, answerCount] = await Promise.all([
          this.prisma.user.findUnique({
            where: { id: q.author_id },
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          }),
          this.prisma.answer.count({
            where: {
              questionId: q.id,
              status: 'active',
            },
          }),
        ]);

        return {
          id: q.id,
          title: q.title,
          body: q.body,
          topics: q.topics,
          agreeCount: q.agree_count_cached,
          answerCount,
          author,
          createdAt: q.created_at,
          updatedAt: q.updated_at,
        };
      }),
    );

    return {
      data: enrichedQuestions,
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async update(
    id: string,
    userId: string,
    updateQuestionDto: UpdateQuestionDto,
  ) {
    const question = await this.prisma.question.findFirst({
      where: {
        id,
        status: 'active',
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    if (question.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own questions');
    }

    const updated = await this.prisma.question.update({
      where: { id },
      data: updateQuestionDto,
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
            answers: true,
          },
        },
      },
    });

    return this.formatQuestion(updated);
  }

  async remove(id: string, userId: string) {
    const question = await this.prisma.question.findFirst({
      where: {
        id,
        status: 'active',
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    if (question.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own questions');
    }

    await this.prisma.question.update({
      where: { id },
      data: {
        status: 'deleted',
      },
    });

    return { message: 'Question deleted successfully' };
  }

  private formatQuestion(question: any, isFollowing?: boolean) {
    return {
      id: question.id,
      title: question.title,
      body: question.body,
      topics: question.topics,
      agreeCount: question.agreeCountCached,
      answerCount: question._count?.answers || 0,
      followerCount: question._count?.questionFollows || question.followerCount || 0,
      viewCount: question.viewCount || 0,
      author: question.author,
      isFollowing: isFollowing ?? false,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
    };
  }

  // Question Follow methods
  async followQuestion(questionId: string, userId: string) {
    const question = await this.prisma.question.findFirst({
      where: { id: questionId, status: 'active' },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // Use upsert for idempotent operation
    await this.prisma.questionFollow.upsert({
      where: {
        questionId_userId: {
          questionId,
          userId,
        },
      },
      create: {
        questionId,
        userId,
      },
      update: {},
    });

    // Update follower count
    await this.prisma.question.update({
      where: { id: questionId },
      data: { followerCount: { increment: 1 } },
    });

    return { message: 'Question followed successfully' };
  }

  async unfollowQuestion(questionId: string, userId: string) {
    const question = await this.prisma.question.findFirst({
      where: { id: questionId, status: 'active' },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const existingFollow = await this.prisma.questionFollow.findUnique({
      where: {
        questionId_userId: {
          questionId,
          userId,
        },
      },
    });

    if (existingFollow) {
      await this.prisma.questionFollow.delete({
        where: {
          questionId_userId: {
            questionId,
            userId,
          },
        },
      });

      // Update follower count
      await this.prisma.question.update({
        where: { id: questionId },
        data: { followerCount: { decrement: 1 } },
      });
    }

    return { message: 'Question unfollowed successfully' };
  }

  async getFollowedQuestions(userId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const [follows, total] = await Promise.all([
      this.prisma.questionFollow.findMany({
        where: { userId },
        include: {
          question: {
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
                  answers: true,
                  questionFollows: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.questionFollow.count({ where: { userId } }),
    ]);

    const questions = follows
      .filter(f => f.question.status === 'active')
      .map(f => this.formatQuestion(f.question, true));

    return {
      data: questions,
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async getQuestionFollowers(questionId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const question = await this.prisma.question.findFirst({
      where: { id: questionId, status: 'active' },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const [follows, total] = await Promise.all([
      this.prisma.questionFollow.findMany({
        where: { questionId },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
              bio: true,
              _count: {
                select: {
                  followers: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.questionFollow.count({ where: { questionId } }),
    ]);

    const followers = follows.map(f => ({
      id: f.user.id,
      displayName: f.user.displayName,
      avatarUrl: f.user.avatarUrl,
      bio: f.user.bio,
      followerCount: f.user._count.followers,
      followedAt: f.createdAt,
    }));

    return {
      data: followers,
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async checkFollowStatus(questionId: string, userId: string) {
    const follow = await this.prisma.questionFollow.findUnique({
      where: {
        questionId_userId: {
          questionId,
          userId,
        },
      },
    });

    return { isFollowing: !!follow };
  }
}
