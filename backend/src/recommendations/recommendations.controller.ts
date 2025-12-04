import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { RecommendationLimitDto } from './dto/recommendation.dto';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private recommendationsService: RecommendationsService) {}

  @Public()
  @Get('questions/:questionId/related')
  async getRelatedQuestions(
    @Param('questionId') questionId: string,
    @Query() filterDto: RecommendationLimitDto,
  ) {
    return this.recommendationsService.getRelatedQuestions(questionId, filterDto);
  }

  @Get('users')
  async getRecommendedUsers(
    @CurrentUser('id') userId: string,
    @Query() filterDto: RecommendationLimitDto,
  ) {
    return this.recommendationsService.getRecommendedUsers(userId, filterDto);
  }

  @Public()
  @Get('topics')
  async getRecommendedTopics(
    @CurrentUser('id') userId: string | undefined,
    @Query() filterDto: RecommendationLimitDto,
  ) {
    return this.recommendationsService.getRecommendedTopics(userId, filterDto);
  }
}
