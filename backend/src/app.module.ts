import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TopicsModule } from './topics/topics.module';
import { QuestionsModule } from './questions/questions.module';
import { AnswersModule } from './answers/answers.module';
import { CommentsModule } from './comments/comments.module';
import { VotesModule } from './votes/votes.module';
import { FeedModule } from './feed/feed.module';
import { ArticlesModule } from './articles/articles.module';
import { ColumnsModule } from './columns/columns.module';
import { MomentsModule } from './moments/moments.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MessagesModule } from './messages/messages.module';
import { CollectionsModule } from './collections/collections.module';
import { TrendingModule } from './trending/trending.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { HealthController } from './health.controller';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ThrottlerBehindProxyGuard } from './common/guards/throttler-behind-proxy.guard';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10) * 1000,
        limit: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
      },
    ]),

    // Database
    PrismaModule,

    // Feature modules
    AuthModule,
    UsersModule,
    TopicsModule,
    QuestionsModule,
    AnswersModule,
    CommentsModule,
    VotesModule,
    FeedModule,
    ArticlesModule,
    ColumnsModule,
    MomentsModule,
    NotificationsModule,
    MessagesModule,
    CollectionsModule,
    TrendingModule,
    RecommendationsModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // Note: ThrottlerGuard removed from global APP_GUARD
    // Rate limiting is applied per-controller to auth and write endpoints only
    // as per spec: "Enforce rate limiting middleware on auth and write endpoints"
  ],
})
export class AppModule {}
