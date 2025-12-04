import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CursorPaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class FeedService {
  constructor(private prisma: PrismaService) {}

  async getFeed(userId: string, paginationDto: CursorPaginationDto) {
    const { cursor, limit = 20 } = paginationDto;

    // Decode cursor if provided
    let cursorDate: Date | undefined;
    let cursorId: string | undefined;

    if (cursor) {
      try {
        const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
        const [timestamp, id] = decoded.split(':');
        cursorDate = new Date(parseInt(timestamp, 10));
        cursorId = id;
      } catch (error) {
        // Invalid cursor, ignore
      }
    }

    // Get list of users that the current user follows
    const following = await this.prisma.userFollow.findMany({
      where: { followerId: userId },
      select: { followeeId: true },
    });

    const followingIds = following.map(f => f.followeeId);

    // Build where clause for cursor pagination
    const cursorWhere = cursorDate && cursorId ? {
      OR: [
        {
          createdAt: { lt: cursorDate },
        },
        {
          createdAt: cursorDate,
          id: { lt: cursorId },
        },
      ],
    } : {};

    // Get latest questions from followed users
    const followedQuestions = followingIds.length > 0
      ? await this.prisma.question.findMany({
          where: {
            authorId: { in: followingIds },
            status: 'active',
            ...cursorWhere,
          },
          orderBy: [
            { createdAt: 'desc' },
            { id: 'desc' },
          ],
          take: limit + 1, // Fetch one extra to check if there's more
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
        })
      : [];

    // Get trending questions from last 72 hours
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const trendingQuestions = await this.prisma.question.findMany({
      where: {
        status: 'active',
        createdAt: { gte: threeDaysAgo },
        ...cursorWhere,
      },
      orderBy: [
        { agreeCountCached: 'desc' },
        { createdAt: 'desc' },
        { id: 'desc' },
      ],
      take: limit + 1,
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

    // Merge and deduplicate questions
    const questionMap = new Map();

    // Add followed questions first (higher priority)
    followedQuestions.forEach(q => {
      questionMap.set(q.id, { ...this.formatQuestion(q), source: 'following' });
    });

    // Add trending questions
    trendingQuestions.forEach(q => {
      if (!questionMap.has(q.id)) {
        questionMap.set(q.id, { ...this.formatQuestion(q), source: 'trending' });
      }
    });

    // Convert to array and sort by created date + id (for stable sorting)
    const allQuestions = Array.from(questionMap.values()).sort(
      (a, b) => {
        const dateCompare = b.createdAt.getTime() - a.createdAt.getTime();
        if (dateCompare !== 0) return dateCompare;
        return b.id.localeCompare(a.id); // Secondary sort by ID for stability
      },
    );

    // Check if there are more results
    const hasMore = allQuestions.length > limit;
    const paginatedQuestions = allQuestions.slice(0, limit);

    // Generate next cursor
    let nextCursor: string | null = null;
    if (hasMore && paginatedQuestions.length > 0) {
      const lastQuestion = paginatedQuestions[paginatedQuestions.length - 1];
      const cursorData = `${lastQuestion.createdAt.getTime()}:${lastQuestion.id}`;
      nextCursor = Buffer.from(cursorData).toString('base64');
    }

    // Enrich each question with top answers
    const enrichedQuestions = await Promise.all(
      paginatedQuestions.map(async question => {
        const topAnswers = await this.prisma.answer.findMany({
          where: {
            questionId: question.id,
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
          orderBy: [
            { agreeCountCached: 'desc' },
            { createdAt: 'desc' },
          ],
          take: 3,
        });

        return {
          ...question,
          topAnswers: topAnswers.map(a => ({
            id: a.id,
            body: a.body.substring(0, 200) + (a.body.length > 200 ? '...' : ''),
            agreeCount: a.agreeCountCached,
            author: a.author,
            createdAt: a.createdAt,
          })),
        };
      }),
    );

    return {
      data: enrichedQuestions,
      nextCursor,
      hasMore,
    };
  }

  async getPublicFeed(paginationDto: CursorPaginationDto) {
    const { cursor, limit = 20 } = paginationDto;

    // Decode cursor if provided
    let cursorDate: Date | undefined;
    let cursorId: string | undefined;

    if (cursor) {
      try {
        const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
        const [timestamp, id] = decoded.split(':');
        cursorDate = new Date(parseInt(timestamp, 10));
        cursorId = id;
      } catch (error) {
        // Invalid cursor, ignore
      }
    }

    // Build where clause for cursor pagination
    const cursorWhere = cursorDate && cursorId ? {
      OR: [
        {
          createdAt: { lt: cursorDate },
        },
        {
          createdAt: cursorDate,
          id: { lt: cursorId },
        },
      ],
    } : {};

    // For non-authenticated users, just show trending questions
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const questions = await this.prisma.question.findMany({
      where: {
        status: 'active',
        createdAt: { gte: threeDaysAgo },
        ...cursorWhere,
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
      orderBy: [
        { agreeCountCached: 'desc' },
        { createdAt: 'desc' },
        { id: 'desc' },
      ],
      take: limit + 1,
    });

    // Check if there are more results
    const hasMore = questions.length > limit;
    const paginatedQuestions = questions.slice(0, limit);

    // Generate next cursor
    let nextCursor: string | null = null;
    if (hasMore && paginatedQuestions.length > 0) {
      const lastQuestion = paginatedQuestions[paginatedQuestions.length - 1];
      const cursorData = `${lastQuestion.createdAt.getTime()}:${lastQuestion.id}`;
      nextCursor = Buffer.from(cursorData).toString('base64');
    }

    // Enrich with top answers
    const enrichedQuestions = await Promise.all(
      paginatedQuestions.map(async question => {
        const topAnswers = await this.prisma.answer.findMany({
          where: {
            questionId: question.id,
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
          orderBy: [
            { agreeCountCached: 'desc' },
            { createdAt: 'desc' },
          ],
          take: 3,
        });

        return {
          ...this.formatQuestion(question),
          topAnswers: topAnswers.map(a => ({
            id: a.id,
            body: a.body.substring(0, 200) + (a.body.length > 200 ? '...' : ''),
            agreeCount: a.agreeCountCached,
            author: a.author,
            createdAt: a.createdAt,
          })),
        };
      }),
    );

    return {
      data: enrichedQuestions,
      nextCursor,
      hasMore,
    };
  }

  private formatQuestion(question: any) {
    return {
      id: question.id,
      title: question.title,
      body: question.body,
      topics: question.topics,
      agreeCount: question.agreeCountCached,
      answerCount: question._count?.answers || 0,
      author: question.author,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
    };
  }
}
