import { Controller, Get, Query } from '@nestjs/common';
import { IsString, IsOptional } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

class SearchDto extends PaginationDto {
  @IsString()
  query!: string;
}

@Controller('search')
export class SearchController {
  constructor(private prisma: PrismaService) {}

  @Public()
  @Get()
  async search(@Query() searchDto: SearchDto) {
    const { query, offset = 0, limit = 20 } = searchDto;

    // Use PostgreSQL full-text search with to_tsvector and plainto_tsquery
    // This searches both title and body fields
    const searchQuery = `
      SELECT id, author_id, title, body, topics, agree_count_cached, status, created_at, updated_at
      FROM questions
      WHERE status = 'active'
        AND (
          to_tsvector('english', title) @@ plainto_tsquery('english', $1)
          OR to_tsvector('english', body) @@ plainto_tsquery('english', $1)
        )
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const countQuery = `
      SELECT COUNT(*)::int as count
      FROM questions
      WHERE status = 'active'
        AND (
          to_tsvector('english', title) @@ plainto_tsquery('english', $1)
          OR to_tsvector('english', body) @@ plainto_tsquery('english', $1)
        )
    `;

    const [questionsRaw, countResult] = await Promise.all([
      this.prisma.$queryRawUnsafe(searchQuery, query, limit, offset),
      this.prisma.$queryRawUnsafe(countQuery, query),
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
}
