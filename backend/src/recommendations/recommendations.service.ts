import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RecommendationLimitDto } from './dto/recommendation.dto';

@Injectable()
export class RecommendationsService {
  constructor(private prisma: PrismaService) {}

  async getRelatedQuestions(questionId: string, filterDto: RecommendationLimitDto) {
    const { limit = 10 } = filterDto;

    // Get the question first
    const question = await this.prisma.question.findFirst({
      where: { id: questionId, status: 'active' },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // Find questions with similar topics
    const relatedQuestions = await this.prisma.question.findMany({
      where: {
        id: { not: questionId },
        status: 'active',
        topics: { hasSome: question.topics },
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
      take: limit * 2, // Get more to calculate relevance
    });

    // Calculate relevance score based on topic overlap
    const scoredQuestions = relatedQuestions.map(q => {
      const commonTopics = q.topics.filter(t => question.topics.includes(t));
      const relevanceScore = commonTopics.length / Math.max(q.topics.length, question.topics.length);

      return {
        id: q.id,
        title: q.title,
        topics: q.topics,
        author: q.author,
        answerCount: q._count.answers,
        followerCount: q._count.questionFollows,
        relevanceScore: Math.round(relevanceScore * 100) / 100,
      };
    });

    // Sort by relevance and take top results
    const result = scoredQuestions
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit);

    return { data: result };
  }

  async getRecommendedUsers(userId: string, filterDto: RecommendationLimitDto) {
    const { limit = 10 } = filterDto;

    // Get user's followed topics (from questions they've answered or asked)
    const userContent = await this.prisma.question.findMany({
      where: { authorId: userId, status: 'active' },
      select: { topics: true },
    });

    const userAnswers = await this.prisma.answer.findMany({
      where: { authorId: userId, status: 'active' },
      include: {
        question: {
          select: { topics: true },
        },
      },
    });

    // Collect user's topics
    const userTopics = new Set<string>();
    userContent.forEach(q => q.topics.forEach(t => userTopics.add(t)));
    userAnswers.forEach(a => a.question.topics.forEach(t => userTopics.add(t)));

    // Get users the current user is already following
    const following = await this.prisma.userFollow.findMany({
      where: { followerId: userId },
      select: { followeeId: true },
    });
    const followingIds = new Set([userId, ...following.map(f => f.followeeId)]);

    // Find users who have content in similar topics
    const potentialUsers = await this.prisma.user.findMany({
      where: {
        id: { notIn: [...followingIds] },
        status: 'active',
        questions: {
          some: {
            topics: { hasSome: [...userTopics] },
            status: 'active',
          },
        },
      },
      include: {
        _count: {
          select: {
            followers: true,
            questions: true,
            answers: true,
          },
        },
        questions: {
          where: { status: 'active' },
          select: { topics: true },
          take: 10,
        },
      },
      take: limit * 2,
    });

    // Score and rank users
    const scoredUsers = potentialUsers.map(u => {
      const userContentTopics = new Set<string>();
      u.questions.forEach(q => q.topics.forEach(t => userContentTopics.add(t)));

      const commonTopics = [...userTopics].filter(t => userContentTopics.has(t));
      const reason = commonTopics.length > 0
        ? `也关注了"${commonTopics[0]}"话题`
        : '活跃的创作者';

      return {
        id: u.id,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl,
        bio: u.bio,
        followerCount: u._count.followers,
        isFollowing: false,
        reason,
      };
    });

    return {
      data: scoredUsers.slice(0, limit),
    };
  }

  async getRecommendedTopics(userId: string | undefined, filterDto: RecommendationLimitDto) {
    const { limit = 10 } = filterDto;

    // Get all topics from questions
    const questions = await this.prisma.question.findMany({
      where: { status: 'active' },
      select: {
        topics: true,
        _count: {
          select: { questionFollows: true },
        },
      },
    });

    // Count topic occurrences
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

    // Get user's current topics to exclude (if logged in)
    let userTopics = new Set<string>();
    if (userId) {
      const userQuestions = await this.prisma.question.findMany({
        where: { authorId: userId, status: 'active' },
        select: { topics: true },
      });
      userQuestions.forEach(q => q.topics.forEach(t => userTopics.add(t)));
    }

    // Build recommendations
    const recommendations = [...topicStats.entries()]
      .filter(([name]) => !userTopics.has(name))
      .map(([name, stats]) => ({
        name,
        description: `${stats.questionCount} 个问题`,
        questionCount: stats.questionCount,
        followerCount: stats.followerCount,
        isFollowing: false,
        reason: stats.questionCount > 10 ? '热门话题' : '相关话题',
      }))
      .sort((a, b) => b.questionCount - a.questionCount)
      .slice(0, limit);

    return { data: recommendations };
  }
}
