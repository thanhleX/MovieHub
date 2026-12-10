import { Module } from '@nestjs/common';
import { CloudflareStreamProvider } from '../../providers/video/cloudflare-stream.provider';
import { EmbedProvider } from '../../providers/video/embed.provider';
import { ExternalUrlProvider } from '../../providers/video/external-url.provider';
import { VideoSourcesController } from './video-sources.controller';
import { VIDEO_PROVIDERS, VideoSourcesService } from './video-sources.service';

@Module({
  controllers: [VideoSourcesController],
  providers: [
    EmbedProvider,
    ExternalUrlProvider,
    CloudflareStreamProvider,
    {
      provide: VIDEO_PROVIDERS,
      useFactory: (
        embed: EmbedProvider,
        externalUrl: ExternalUrlProvider,
        cloudflare: CloudflareStreamProvider,
      ) => [embed, externalUrl, cloudflare],
      inject: [EmbedProvider, ExternalUrlProvider, CloudflareStreamProvider],
    },
    VideoSourcesService,
  ],
  exports: [VideoSourcesService],
})
export class VideoSourcesModule {}
