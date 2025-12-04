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
import { CommentsService } from './comments.service';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller()
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Throttle({ default: { limit: 20, ttl: 60000 } }) // Rate limit: 20 req/min
  @Post('answers/:answerId/comments')
  async create(
    @Param('answerId') answerId: string,
    @CurrentUser() user: any,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.commentsService.create(answerId, user.id, createCommentDto);
  }

  @Public()
  @Get('answers/:answerId/comments')
  async findAll(
    @Param('answerId') answerId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.commentsService.findAllForAnswer(answerId, paginationDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Patch('comments/:id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateCommentDto: UpdateCommentDto,
  ) {
    return this.commentsService.update(id, user.id, updateCommentDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Delete('comments/:id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.commentsService.remove(id, user.id);
  }

  // Like/Unlike comment
  @Post('comments/:id/like')
  async likeComment(
    @Param('id') commentId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.commentsService.likeComment(commentId, userId);
  }

  @Delete('comments/:id/like')
  async unlikeComment(
    @Param('id') commentId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.commentsService.unlikeComment(commentId, userId);
  }

  // Get replies for a comment
  @Public()
  @Get('comments/:id/replies')
  async getReplies(
    @Param('id') commentId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.commentsService.getReplies(commentId, paginationDto);
  }
}
