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
import { AnswersService } from './answers.service';
import { CreateAnswerDto, UpdateAnswerDto } from './dto/answer.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller()
export class AnswersController {
  constructor(private answersService: AnswersService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Post('questions/:questionId/answers')
  async create(
    @Param('questionId') questionId: string,
    @CurrentUser() user: any,
    @Body() createAnswerDto: CreateAnswerDto,
  ) {
    return this.answersService.create(questionId, user.id, createAnswerDto);
  }

  @Public()
  @Get('questions/:questionId/answers')
  async findAll(
    @Param('questionId') questionId: string,
    @Query() paginationDto: PaginationDto,
    @CurrentUser() user?: any,
  ) {
    return this.answersService.findAllForQuestion(
      questionId,
      paginationDto,
      user?.id,
    );
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Patch('answers/:id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateAnswerDto: UpdateAnswerDto,
  ) {
    return this.answersService.update(id, user.id, updateAnswerDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Delete('answers/:id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.answersService.remove(id, user.id);
  }
}
