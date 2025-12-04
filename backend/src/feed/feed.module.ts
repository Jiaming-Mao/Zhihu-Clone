import { Module } from '@nestjs/common';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';
import { SearchController } from './search.controller';

@Module({
  controllers: [FeedController, SearchController],
  providers: [FeedService],
  exports: [FeedService],
})
export class FeedModule {}
