import { Controller, Post, Delete, Param } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { VotesService } from './votes.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('answers/:answerId')
@Throttle({ default: { limit: 30, ttl: 60000 } }) // Rate limit votes: 30 req/min
export class VotesController {
  constructor(private votesService: VotesService) {}

  @Post('agree')
  async agree(@Param('answerId') answerId: string, @CurrentUser() user: any) {
    return this.votesService.agreeAnswer(answerId, user.id);
  }

  @Delete('agree')
  async disagree(
    @Param('answerId') answerId: string,
    @CurrentUser() user: any,
  ) {
    return this.votesService.disagreeAnswer(answerId, user.id);
  }
}
