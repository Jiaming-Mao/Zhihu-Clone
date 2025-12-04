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
import { QuestionsService } from './questions.service';
import { CreateQuestionDto, UpdateQuestionDto, QuestionFilterDto } from './dto/question.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('questions')
export class QuestionsController {
  constructor(private questionsService: QuestionsService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Post()
  async create(
    @CurrentUser() user: any,
    @Body() createQuestionDto: CreateQuestionDto,
  ) {
    return this.questionsService.create(user.id, createQuestionDto);
  }

  @Public()
  @Get()
  async findAll(
    @Query() filterDto: QuestionFilterDto,
    @CurrentUser() user?: any,
  ) {
    const { offset = 0, limit = 20, ...filters } = filterDto;
    const paginationDto = { offset, limit };
    return this.questionsService.findAll(paginationDto, filters, user?.id);
  }

  @Get('following')
  async getFollowedQuestions(
    @CurrentUser('id') userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.questionsService.getFollowedQuestions(userId, paginationDto);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.questionsService.findOne(id);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateQuestionDto: UpdateQuestionDto,
  ) {
    return this.questionsService.update(id, user.id, updateQuestionDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.questionsService.remove(id, user.id);
  }

  // Question Follow endpoints
  @Post(':id/follow')
  async followQuestion(
    @Param('id') questionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.questionsService.followQuestion(questionId, userId);
  }

  @Delete(':id/follow')
  async unfollowQuestion(
    @Param('id') questionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.questionsService.unfollowQuestion(questionId, userId);
  }

  @Get(':id/follow/status')
  async checkFollowStatus(
    @Param('id') questionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.questionsService.checkFollowStatus(questionId, userId);
  }

  @Public()
  @Get(':id/followers')
  async getQuestionFollowers(
    @Param('id') questionId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.questionsService.getQuestionFollowers(questionId, paginationDto);
  }
}
