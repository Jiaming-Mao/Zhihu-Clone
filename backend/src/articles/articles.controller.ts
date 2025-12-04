import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ArticlesService } from './articles.service';
import { CreateArticleDto, UpdateArticleDto, ArticleFilterDto, CreateArticleCommentDto } from './dto/article.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('articles')
export class ArticlesController {
  constructor(private articlesService: ArticlesService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post()
  async create(
    @CurrentUser() user: any,
    @Body() createArticleDto: CreateArticleDto,
  ) {
    return this.articlesService.create(user.id, createArticleDto);
  }

  @Public()
  @Get()
  async findAll(
    @Query() filterDto: ArticleFilterDto,
    @CurrentUser() user?: any,
  ) {
    const { offset = 0, limit = 20, ...filters } = filterDto;
    const paginationDto = { offset, limit };
    return this.articlesService.findAll(paginationDto, filterDto, user?.id);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user?: any) {
    return this.articlesService.findOne(id, user?.id);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateArticleDto: UpdateArticleDto,
  ) {
    return this.articlesService.update(id, user.id, updateArticleDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.articlesService.remove(id, user.id);
  }

  @Post(':id/like')
  async like(@Param('id') id: string, @CurrentUser() user: any) {
    return this.articlesService.like(id, user.id);
  }

  @Delete(':id/like')
  async unlike(@Param('id') id: string, @CurrentUser() user: any) {
    return this.articlesService.unlike(id, user.id);
  }

  @Public()
  @Get(':articleId/comments')
  async findComments(
    @Param('articleId') articleId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.articlesService.findComments(articleId, paginationDto);
  }

  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post(':articleId/comments')
  async createComment(
    @Param('articleId') articleId: string,
    @CurrentUser() user: any,
    @Body() createCommentDto: CreateArticleCommentDto,
  ) {
    return this.articlesService.createComment(articleId, user.id, createCommentDto);
  }
}
