import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TrendingQuestionsDto, TrendingSearchesDto, TrendingTopicsDto, TrendingPeriod } from './dto/trending.dto';

@Injectable()
export class TrendingService {
  constructor(private prisma: PrismaService) {}

  async getTrendingQuestions(filterDto: TrendingQuestionsDto) {
    const { limit = 50, period = TrendingPeriod.day } = filterDto;

    // Calculate the start date based on period
    const now = new Date();
    let startDate: Date;
    switch (period) {
      case TrendingPeriod.hour:
        startDate = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case TrendingPeriod.week:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case TrendingPeriod.month:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default: // day
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    // Get questions with activity-based scoring
    // Hot score = (answerCount * 3) + (viewCount * 0.1) + (followerCount * 2) - time_decay
    const questions = await this.prisma.question.findMany({
      where: {
        status: 'active',
        createdAt: { gte: startDate },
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
            questionFollows: true,
          },
        },
      },
      orderBy: [
        { viewCount: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });

    // Calculate hot score and rank
    const rankedQuestions = questions
      .map((q, index) => {
        const answerCount = q._count.answers;
        const followerCount = q._count.questionFollows;
        const viewCount = q.viewCount;

        // Simple hot score calculation
        const hotScore = Math.round(
          (answerCount * 30 + viewCount * 0.1 + followerCount * 20) * 10
        ) / 10;

        return {
          rank: index + 1,
          question: {
            id: q.id,
            title: q.title,
            topics: q.topics,
            author: q.author,
            answerCount,
            followerCount,
            viewCount,
            hotScore,
            createdAt: q.createdAt,
          },
        };
      })
      .sort((a, b) => b.question.hotScore - a.question.hotScore)
      .map((item, index) => ({ ...item, rank: index + 1 }));

    return {
      data: rankedQuestions,
      updatedAt: now.toISOString(),
    };
  }

  async getTrendingSearches(filterDto: TrendingSearchesDto) {
    const { limit = 10 } = filterDto;

    // In a real app, this would be tracked separately
    // For now, return popular topics as proxy for trending searches
    const topics = await this.prisma.question.groupBy({
      by: ['topics'],
      _count: true,
      orderBy: { _count: { topics: 'desc' } },
      take: limit * 2,
    });

    // Extract individual topics and count
    const topicCounts = new Map<string, number>();
    topics.forEach(t => {
      t.topics.forEach(topic => {
        topicCounts.set(topic, (topicCounts.get(topic) || 0) + t._count);
      });
    });

    const sortedTopics = [...topicCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    return {
      data: sortedTopics.map(([keyword, searchCount], index) => ({
        rank: index + 1,
        keyword,
        searchCount,
        trendType: searchCount > 100 ? 'rising' : 'stable',
      })),
      updatedAt: new Date().toISOString(),
    };
  }

  async getTrendingTopics(filterDto: TrendingTopicsDto) {
    const { limit = 10 } = filterDto;

    // Get topics with most questions
    const questions = await this.prisma.question.findMany({
      where: { status: 'active' },
      select: {
        topics: true,
        _count: {
          select: { questionFollows: true },
        },
      },
    });

    // Count topics
    const topicStats = new Map<string, { questionCount: number; followerCount: number }>();
    questions.forEach(q => {
      q.topics.forEach(topic => {
        const current = topicStats.get(topic) || { questionCount: 0, followerCount: 0 };
        topicStats.set(topic, {
          questionCount: current.questionCount + 1,
          followerCount: current.followerCount + q._count.questionFollows,
        });
      });
    });

    // Calculate hot score and rank
    const rankedTopics = [...topicStats.entries()]
      .map(([name, stats]) => ({
        topic: {
          name,
          questionCount: stats.questionCount,
          followerCount: stats.followerCount,
        },
        hotScore: Math.round((stats.questionCount * 10 + stats.followerCount) * 10) / 10,
      }))
      .sort((a, b) => b.hotScore - a.hotScore)
      .slice(0, limit)
      .map((item, index) => ({
        rank: index + 1,
        ...item,
      }));

    return {
      data: rankedTopics,
      updatedAt: new Date().toISOString(),
    };
  }
}
