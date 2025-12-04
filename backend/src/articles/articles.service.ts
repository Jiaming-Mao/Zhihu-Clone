import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateArticleDto, UpdateArticleDto, ArticleFilterDto, CreateArticleCommentDto } from './dto/article.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ArticlesService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: string, createArticleDto: CreateArticleDto) {
    const article = await this.prisma.article.create({
      data: {
        authorId,
        title: createArticleDto.title,
        content: createArticleDto.content,
        summary: createArticleDto.summary,
        coverImage: createArticleDto.coverImage,
        topics: createArticleDto.topics,
        columnId: createArticleDto.columnId,
      },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        column: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Update column article count if columnId provided
    if (createArticleDto.columnId) {
      await this.prisma.column.update({
        where: { id: createArticleDto.columnId },
        data: { articleCount: { increment: 1 } },
      });
    }

    return this.formatArticle(article);
  }

  async findAll(paginationDto: PaginationDto, filterDto: ArticleFilterDto, currentUserId?: string) {
    const { offset = 0, limit = 20 } = paginationDto;
    const { columnId, authorId, topic, sortBy = 'latest' } = filterDto;

    const where: any = {
      status: 'active',
    };

    if (columnId) where.columnId = columnId;
    if (authorId) where.authorId = authorId;
    if (topic) where.topics = { has: topic };

    const orderBy: any = {};
    switch (sortBy) {
      case 'popular':
        orderBy.likeCount = 'desc';
        break;
      case 'trending':
        orderBy.viewCount = 'desc';
        break;
      default:
        orderBy.createdAt = 'desc';
    }

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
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
        orderBy,
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      data: articles.map(a => this.formatArticleListItem(a)),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async findOne(id: string, currentUserId?: string) {
    const article = await this.prisma.article.findFirst({
      where: { id, status: 'active' },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
            bio: true,
          },
        },
        column: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    // Increment view count
    await this.prisma.article.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    // Check if current user liked/collected
    let hasLiked = false;
    let hasCollected = false;
    if (currentUserId) {
      const [like, collection] = await Promise.all([
        this.prisma.articleLike.findUnique({
          where: { articleId_userId: { articleId: id, userId: currentUserId } },
        }),
        this.prisma.collection.findUnique({
          where: { userId_targetType_targetId: { userId: currentUserId, targetType: 'article', targetId: id } },
        }),
      ]);
      hasLiked = !!like;
      hasCollected = !!collection;
    }

    return {
      ...this.formatArticle(article),
      hasLiked,
      hasCollected,
    };
  }

  async update(id: string, userId: string, updateArticleDto: UpdateArticleDto) {
    const article = await this.prisma.article.findFirst({
      where: { id, status: 'active' },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    if (article.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own articles');
    }

    const updated = await this.prisma.article.update({
      where: { id },
      data: updateArticleDto,
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        column: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return this.formatArticle(updated);
  }

  async remove(id: string, userId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id, status: 'active' },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    if (article.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own articles');
    }

    await this.prisma.article.update({
      where: { id },
      data: { status: 'deleted' },
    });

    // Update column article count if in a column
    if (article.columnId) {
      await this.prisma.column.update({
        where: { id: article.columnId },
        data: { articleCount: { decrement: 1 } },
      });
    }

    return { message: 'Article deleted successfully' };
  }

  async like(articleId: string, userId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id: articleId, status: 'active' },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    // Use upsert for idempotency
    await this.prisma.articleLike.upsert({
      where: { articleId_userId: { articleId, userId } },
      create: { articleId, userId },
      update: {},
    });

    // Update like count
    await this.prisma.article.update({
      where: { id: articleId },
      data: { likeCount: { increment: 1 } },
    });

    return { message: 'Successfully liked article' };
  }

  async unlike(articleId: string, userId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id: articleId, status: 'active' },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const existing = await this.prisma.articleLike.findUnique({
      where: { articleId_userId: { articleId, userId } },
    });

    if (existing) {
      await this.prisma.articleLike.delete({
        where: { articleId_userId: { articleId, userId } },
      });

      await this.prisma.article.update({
        where: { id: articleId },
        data: { likeCount: { decrement: 1 } },
      });
    }

    return { message: 'Successfully removed like' };
  }

  // Article Comments
  async findComments(articleId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const article = await this.prisma.article.findFirst({
      where: { id: articleId, status: 'active' },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const [comments, total] = await Promise.all([
      this.prisma.articleComment.findMany({
        where: { articleId, status: 'active' },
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
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.articleComment.count({
        where: { articleId, status: 'active' },
      }),
    ]);

    return {
      data: comments.map(c => ({
        id: c.id,
        articleId: c.articleId,
        body: c.body,
        author: c.author,
        likeCount: c.likeCount,
        createdAt: c.createdAt,
      })),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async createComment(articleId: string, userId: string, createCommentDto: CreateArticleCommentDto) {
    const article = await this.prisma.article.findFirst({
      where: { id: articleId, status: 'active' },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const comment = await this.prisma.articleComment.create({
      data: {
        articleId,
        authorId: userId,
        body: createCommentDto.body,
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

    // Update comment count
    await this.prisma.article.update({
      where: { id: articleId },
      data: { commentCount: { increment: 1 } },
    });

    return {
      id: comment.id,
      articleId: comment.articleId,
      body: comment.body,
      author: comment.author,
      likeCount: comment.likeCount,
      createdAt: comment.createdAt,
    };
  }

  private formatArticle(article: any) {
    return {
      id: article.id,
      title: article.title,
      content: article.content,
      summary: article.summary,
      coverImage: article.coverImage,
      topics: article.topics,
      author: article.author,
      column: article.column,
      likeCount: article.likeCount,
      commentCount: article.commentCount,
      viewCount: article.viewCount,
      collectCount: article.collectCount,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    };
  }

  private formatArticleListItem(article: any) {
    return {
      id: article.id,
      title: article.title,
      summary: article.summary,
      coverImage: article.coverImage,
      topics: article.topics,
      author: article.author,
      likeCount: article.likeCount,
      commentCount: article.commentCount,
      viewCount: article.viewCount,
      createdAt: article.createdAt,
    };
  }
}
