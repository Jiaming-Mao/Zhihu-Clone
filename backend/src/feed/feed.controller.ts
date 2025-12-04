import { Controller, Get, Query } from '@nestjs/common';
import { FeedService } from './feed.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CursorPaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('feed')
export class FeedController {
  constructor(private feedService: FeedService) {}

  @Public()
  @Get()
  async getFeed(
    @Query() paginationDto: CursorPaginationDto,
    @CurrentUser() user?: any,
  ) {
    if (user) {
      return this.feedService.getFeed(user.id, paginationDto);
    } else {
      return this.feedService.getPublicFeed(paginationDto);
    }
  }
}
