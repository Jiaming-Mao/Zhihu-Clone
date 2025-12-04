import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTopicDto, UpdateTopicDto } from './dto/topic.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class TopicsService {
  constructor(private prisma: PrismaService) {}

  async create(createTopicDto: CreateTopicDto) {
    // Check if topic already exists
    const existing = await this.prisma.topic.findUnique({
      where: { name: createTopicDto.name },
    });

    if (existing) {
      throw new ConflictException('Topic with this name already exists');
    }

    const topic = await this.prisma.topic.create({
      data: createTopicDto,
    });

    return topic;
  }

  async findAll(paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const [topics, total] = await Promise.all([
      this.prisma.topic.findMany({
        skip: offset,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.topic.count(),
    ]);

    return {
      data: topics,
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async findOne(id: string) {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    return topic;
  }

  async update(id: string, updateTopicDto: UpdateTopicDto) {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    // Check name uniqueness if updating name
    if (updateTopicDto.name && updateTopicDto.name !== topic.name) {
      const existing = await this.prisma.topic.findUnique({
        where: { name: updateTopicDto.name },
      });

      if (existing) {
        throw new ConflictException('Topic with this name already exists');
      }
    }

    const updated = await this.prisma.topic.update({
      where: { id },
      data: updateTopicDto,
    });

    return updated;
  }

  async remove(id: string) {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    await this.prisma.topic.delete({
      where: { id },
    });

    return { message: 'Topic deleted successfully' };
  }
}
