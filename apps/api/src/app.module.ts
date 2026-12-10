import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { VerifiedEmailGuard } from './common/guards/verified-email.guard';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';
import { AppConfigModule } from './config/app-config.module';
import { AuthModule } from './modules/auth/auth.module';
import { CommentsModule } from './modules/comments/comments.module';
import { EpisodesModule } from './modules/episodes/episodes.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { ForumModule } from './modules/forum/forum.module';
import { FranchisesModule } from './modules/franchises/franchises.module';
import { GenresModule } from './modules/genres/genres.module';
import { HealthModule } from './modules/health/health.module';
import { MailModule } from './modules/mail/mail.module';
import { MessengerModule } from './modules/messenger/messenger.module';
import { ModerationModule } from './modules/moderation/moderation.module';
import { MoviesModule } from './modules/movies/movies.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SeasonsModule } from './modules/seasons/seasons.module';
import { UsersModule } from './modules/users/users.module';
import { VideoSourcesModule } from './modules/video-sources/video-sources.module';
import { WatchHistoryModule } from './modules/watch-history/watch-history.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    CacheModule.register({ isGlobal: true, ttl: 60_000 }),
    EventEmitterModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    HealthModule,
    MailModule,
    AuthModule,
    UsersModule,
    FranchisesModule,
    GenresModule,
    MoviesModule,
    SeasonsModule,
    EpisodesModule,
    VideoSourcesModule,
    RatingsModule,
    FavoritesModule,
    WatchHistoryModule,
    CommentsModule,
    ForumModule,
    MessengerModule,
    NotificationsModule,
    ReportsModule,
    ModerationModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: VerifiedEmailGuard },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseTransformInterceptor },
  ],
})
export class AppModule {}
