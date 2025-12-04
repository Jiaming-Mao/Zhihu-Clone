import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnswerDto, UpdateAnswerDto } from './dto/answer.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class AnswersService {
  constructor(private prisma: PrismaService) {}

  async create(
    questionId: string,
    authorId: string,
    createAnswerDto: CreateAnswerDto,
  ) {
    // Check if question exists
    const question = await this.prisma.question.findFirst({
      where: {
        id: questionId,
        status: 'active',
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const answer = await this.prisma.answer.create({
      data: {
        questionId,
        authorId,
        body: createAnswerDto.body,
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
            comments: true,
          },
        },
      },
    });

    return this.formatAnswer(answer);
  }

  async findAllForQuestion(
    questionId: string,
    paginationDto: PaginationDto,
    currentUserId?: string,
  ) {
    const { offset = 0, limit = 20 } = paginationDto;

    // Check if question exists
    const question = await this.prisma.question.findFirst({
      where: {
        id: questionId,
        status: 'active',
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const [answers, total] = await Promise.all([
      this.prisma.answer.findMany({
        where: {
          questionId,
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
              comments: true,
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: [
          {
            agreeCountCached: 'desc',
          },
          {
            createdAt: 'desc',
          },
        ],
      }),
      this.prisma.answer.count({
        where: {
          questionId,
          status: 'active',
        },
      }),
    ]);

    // Check if current user has agreed to these answers
    let userAgrees: string[] = [];
    if (currentUserId) {
      const agrees = await this.prisma.answerAgree.findMany({
        where: {
          userId: currentUserId,
          answerId: {
            in: answers.map(a => a.id),
          },
        },
        select: {
          answerId: true,
        },
      });
      userAgrees = agrees.map(a => a.answerId);
    }

    return {
      data: answers.map(answer => ({
        ...this.formatAnswer(answer),
        hasAgreed: userAgrees.includes(answer.id),
      })),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async update(id: string, userId: string, updateAnswerDto: UpdateAnswerDto) {
    const answer = await this.prisma.answer.findFirst({
      where: {
        id,
        status: 'active',
      },
    });

    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    if (answer.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own answers');
    }

    const updated = await this.prisma.answer.update({
      where: { id },
      data: updateAnswerDto,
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
            comments: true,
          },
        },
      },
    });

    return this.formatAnswer(updated);
  }

  async remove(id: string, userId: string) {
    const answer = await this.prisma.answer.findFirst({
      where: {
        id,
        status: 'active',
      },
    });

    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    if (answer.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own answers');
    }

    await this.prisma.answer.update({
      where: { id },
      data: {
        status: 'deleted',
      },
    });

    return { message: 'Answer deleted successfully' };
  }

  private formatAnswer(answer: any) {
    return {
      id: answer.id,
      questionId: answer.questionId,
      body: answer.body,
      agreeCount: answer.agreeCountCached,
      commentCount: answer._count?.comments || 0,
      author: answer.author,
      createdAt: answer.createdAt,
      updatedAt: answer.updatedAt,
    };
  }
}
