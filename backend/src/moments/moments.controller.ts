import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { MomentsService } from './moments.service';
import { CreateMomentDto, MomentFilterDto, CreateMomentCommentDto } from './dto/moment.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('moments')
export class MomentsController {
  constructor(private momentsService: MomentsService) {}

  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post()
  async create(
    @CurrentUser() user: any,
    @Body() createMomentDto: CreateMomentDto,
  ) {
    return this.momentsService.create(user.id, createMomentDto);
  }

  @Public()
  @Get()
  async findAll(
    @Query() filterDto: MomentFilterDto,
    @CurrentUser() user?: any,
  ) {
    return this.momentsService.findAll(filterDto, user?.id);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.momentsService.remove(id, user.id);
  }

  @Post(':id/like')
  async like(@Param('id') id: string, @CurrentUser() user: any) {
    return this.momentsService.like(id, user.id);
  }

  @Delete(':id/like')
  async unlike(@Param('id') id: string, @CurrentUser() user: any) {
    return this.momentsService.unlike(id, user.id);
  }

  @Public()
  @Get(':momentId/comments')
  async findComments(
    @Param('momentId') momentId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.momentsService.findComments(momentId, paginationDto);
  }

  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post(':momentId/comments')
  async createComment(
    @Param('momentId') momentId: string,
    @CurrentUser() user: any,
    @Body() createCommentDto: CreateMomentCommentDto,
  ) {
    return this.momentsService.createComment(momentId, user.id, createCommentDto);
  }
}
