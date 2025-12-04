import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCollectionDto,
  CollectionFilterDto,
  CreateCollectionFolderDto,
  UpdateCollectionFolderDto,
  TargetTypeEnum,
} from './dto/collection.dto';

@Injectable()
export class CollectionsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createCollectionDto: CreateCollectionDto) {
    const { targetType, targetId, folderId } = createCollectionDto;

    // Verify target exists
    const targetExists = await this.verifyTargetExists(targetType, targetId);
    if (!targetExists) {
      throw new NotFoundException(`${targetType} not found`);
    }

    // Verify folder exists if provided
    if (folderId) {
      const folder = await this.prisma.collectionFolder.findFirst({
        where: { id: folderId, userId },
      });
      if (!folder) {
        throw new NotFoundException('Collection folder not found');
      }
    }

    // Use upsert for idempotency
    const collection = await this.prisma.collection.upsert({
      where: {
        userId_targetType_targetId: { userId, targetType, targetId },
      },
      create: {
        userId,
        targetType,
        targetId,
        folderId,
      },
      update: {
        folderId,
      },
    });

    // Update collect count on target
    await this.updateCollectCount(targetType, targetId, 1);

    // Update folder item count
    if (folderId) {
      await this.prisma.collectionFolder.update({
        where: { id: folderId },
        data: { itemCount: { increment: 1 } },
      });
    }

    // Get target info
    const target = await this.getTargetInfo(targetType, targetId);

    return {
      id: collection.id,
      targetType: collection.targetType,
      targetId: collection.targetId,
      target,
      folderId: collection.folderId,
      createdAt: collection.createdAt,
    };
  }

  async remove(userId: string, targetType: TargetTypeEnum, targetId: string) {
    const collection = await this.prisma.collection.findUnique({
      where: {
        userId_targetType_targetId: { userId, targetType, targetId },
      },
    });

    if (!collection) {
      return { message: 'Successfully removed from collection' };
    }

    await this.prisma.collection.delete({
      where: { id: collection.id },
    });

    // Update collect count on target
    await this.updateCollectCount(targetType, targetId, -1);

    // Update folder item count
    if (collection.folderId) {
      await this.prisma.collectionFolder.update({
        where: { id: collection.folderId },
        data: { itemCount: { decrement: 1 } },
      });
    }

    return { message: 'Successfully removed from collection' };
  }

  async findAll(userId: string, filterDto: CollectionFilterDto) {
    const { offset = 0, limit = 20, targetType, folderId } = filterDto;

    const where: any = { userId };
    if (targetType) where.targetType = targetType;
    if (folderId) where.folderId = folderId;

    const [collections, total] = await Promise.all([
      this.prisma.collection.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.collection.count({ where }),
    ]);

    // Get target info for each collection
    const data = await Promise.all(
      collections.map(async (c) => {
        const target = await this.getTargetInfo(c.targetType as TargetTypeEnum, c.targetId);
        return {
          id: c.id,
          targetType: c.targetType,
          targetId: c.targetId,
          target,
          folderId: c.folderId,
          createdAt: c.createdAt,
        };
      }),
    );

    return {
      data,
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  // Collection Folders
  async createFolder(userId: string, createFolderDto: CreateCollectionFolderDto) {
    const folder = await this.prisma.collectionFolder.create({
      data: {
        userId,
        name: createFolderDto.name,
        description: createFolderDto.description,
        isPublic: createFolderDto.isPublic ?? true,
      },
    });

    return this.formatFolder(folder);
  }

  async findFolders(userId: string, queryUserId?: string) {
    const targetUserId = queryUserId || userId;
    const isOwner = targetUserId === userId;

    const where: any = { userId: targetUserId };
    if (!isOwner) {
      where.isPublic = true;
    }

    const folders = await this.prisma.collectionFolder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: folders.map(f => this.formatFolder(f)),
      total: folders.length,
    };
  }

  async updateFolder(id: string, userId: string, updateFolderDto: UpdateCollectionFolderDto) {
    const folder = await this.prisma.collectionFolder.findFirst({
      where: { id, userId },
    });

    if (!folder) {
      throw new NotFoundException('Collection folder not found');
    }

    const updated = await this.prisma.collectionFolder.update({
      where: { id },
      data: updateFolderDto,
    });

    return this.formatFolder(updated);
  }

  async removeFolder(id: string, userId: string) {
    const folder = await this.prisma.collectionFolder.findFirst({
      where: { id, userId },
    });

    if (!folder) {
      throw new NotFoundException('Collection folder not found');
    }

    // Move collections to default (no folder)
    await this.prisma.collection.updateMany({
      where: { folderId: id },
      data: { folderId: null },
    });

    await this.prisma.collectionFolder.delete({
      where: { id },
    });

    return { message: 'Collection folder deleted successfully' };
  }

  private async verifyTargetExists(targetType: TargetTypeEnum, targetId: string): Promise<boolean> {
    let exists: any = null;

    switch (targetType) {
      case 'question':
        exists = await this.prisma.question.findFirst({
          where: { id: targetId, status: 'active' },
        });
        break;
      case 'answer':
        exists = await this.prisma.answer.findFirst({
          where: { id: targetId, status: 'active' },
        });
        break;
      case 'article':
        exists = await this.prisma.article.findFirst({
          where: { id: targetId, status: 'active' },
        });
        break;
      case 'moment':
        exists = await this.prisma.moment.findFirst({
          where: { id: targetId, status: 'active' },
        });
        break;
    }

    return !!exists;
  }

  private async getTargetInfo(targetType: TargetTypeEnum, targetId: string) {
    switch (targetType) {
      case 'question':
        const question = await this.prisma.question.findUnique({
          where: { id: targetId },
          include: {
            author: {
              select: { id: true, displayName: true },
            },
            _count: { select: { answers: true } },
          },
        });
        return question ? {
          id: question.id,
          title: question.title,
          author: question.author,
          answerCount: question._count.answers,
        } : null;

      case 'answer':
        const answer = await this.prisma.answer.findUnique({
          where: { id: targetId },
          include: {
            author: {
              select: { id: true, displayName: true },
            },
            question: {
              select: { id: true, title: true },
            },
          },
        });
        return answer ? {
          id: answer.id,
          body: answer.body.substring(0, 100) + '...',
          author: answer.author,
          question: answer.question,
        } : null;

      case 'article':
        const article = await this.prisma.article.findUnique({
          where: { id: targetId },
          include: {
            author: {
              select: { id: true, displayName: true },
            },
          },
        });
        return article ? {
          id: article.id,
          title: article.title,
          author: article.author,
        } : null;

      case 'moment':
        const moment = await this.prisma.moment.findUnique({
          where: { id: targetId },
          include: {
            author: {
              select: { id: true, displayName: true },
            },
          },
        });
        return moment ? {
          id: moment.id,
          content: moment.content.substring(0, 100) + '...',
          author: moment.author,
        } : null;

      default:
        return null;
    }
  }

  private async updateCollectCount(targetType: TargetTypeEnum, targetId: string, delta: number) {
    switch (targetType) {
      case 'article':
        await this.prisma.article.update({
          where: { id: targetId },
          data: { collectCount: { increment: delta } },
        });
        break;
      // For other types, we might need to add a collectCount field
    }
  }

  private formatFolder(folder: any) {
    return {
      id: folder.id,
      name: folder.name,
      description: folder.description,
      isPublic: folder.isPublic,
      itemCount: folder.itemCount,
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    };
  }
}
