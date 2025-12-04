import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { TrendingService } from './trending.service';
import { TrendingQuestionsDto, TrendingSearchesDto, TrendingTopicsDto } from './dto/trending.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('trending')
export class TrendingController {
  constructor(private trendingService: TrendingService) {}

  @Public()
  @Get('questions')
  async getTrendingQuestions(@Query() filterDto: TrendingQuestionsDto) {
    return this.trendingService.getTrendingQuestions(filterDto);
  }

  @Public()
  @Get('searches')
  async getTrendingSearches(@Query() filterDto: TrendingSearchesDto) {
    return this.trendingService.getTrendingSearches(filterDto);
  }

  @Public()
  @Get('topics')
  async getTrendingTopics(@Query() filterDto: TrendingTopicsDto) {
    return this.trendingService.getTrendingTopics(filterDto);
  }
}
