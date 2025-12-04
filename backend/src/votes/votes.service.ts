import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VotesService {
  constructor(private prisma: PrismaService) {}

  async agreeAnswer(answerId: string, userId: string) {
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

    // Check if already agreed
    const existingAgree = await this.prisma.answerAgree.findUnique({
      where: {
        answerId_userId: {
          answerId,
          userId,
        },
      },
    });

    if (existingAgree) {
      throw new ConflictException('You have already agreed with this answer');
    }

    // Create agree and update cached counts in a transaction
    // Update both answer and question agree counts
    await this.prisma.$transaction([
      this.prisma.answerAgree.create({
        data: {
          answerId,
          userId,
        },
      }),
      this.prisma.answer.update({
        where: { id: answerId },
        data: {
          agreeCountCached: {
            increment: 1,
          },
        },
      }),
      this.prisma.question.update({
        where: { id: answer.questionId },
        data: {
          agreeCountCached: {
            increment: 1,
          },
        },
      }),
    ]);

    return { message: 'Successfully agreed with answer' };
  }

  async disagreeAnswer(answerId: string, userId: string) {
    // Check if agree exists
    const agree = await this.prisma.answerAgree.findUnique({
      where: {
        answerId_userId: {
          answerId,
          userId,
        },
      },
    });

    if (!agree) {
      throw new NotFoundException('You have not agreed with this answer');
    }

    // Get answer to find question ID
    const answer = await this.prisma.answer.findUnique({
      where: { id: answerId },
    });

    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    // Delete agree and update cached counts in a transaction
    // Update both answer and question agree counts
    await this.prisma.$transaction([
      this.prisma.answerAgree.delete({
        where: {
          answerId_userId: {
            answerId,
            userId,
          },
        },
      }),
      this.prisma.answer.update({
        where: { id: answerId },
        data: {
          agreeCountCached: {
            decrement: 1,
          },
        },
      }),
      this.prisma.question.update({
        where: { id: answer.questionId },
        data: {
          agreeCountCached: {
            decrement: 1,
          },
        },
      }),
    ]);

    return { message: 'Successfully removed agree from answer' };
  }
}
