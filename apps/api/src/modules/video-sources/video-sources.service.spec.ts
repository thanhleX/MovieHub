import { Test } from '@nestjs/testing';
import { CloudflareVideoStatus, ErrorCode, VideoSourceType } from '@moviehub/shared';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CloudflareStreamProvider } from '../../providers/video/cloudflare-stream.provider';
import { EmbedProvider } from '../../providers/video/embed.provider';
import { ExternalUrlProvider } from '../../providers/video/external-url.provider';
import { VIDEO_PROVIDERS, VideoSourcesService } from './video-sources.service';

describe('VideoSourcesService', () => {
  let service: VideoSourcesService;

  const prismaMock = {
    episode: { findUnique: jest.fn() },
    videoSource: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
    },
  };

  const appConfigMock = {
    features: { cloudflareUpload: false, googleLogin: true },
    cloudflare: { accountId: '', apiToken: '', webhookSecret: '' },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        EmbedProvider,
        ExternalUrlProvider,
        CloudflareStreamProvider,
        {
          provide: VIDEO_PROVIDERS,
          useFactory: (
            e: EmbedProvider,
            ext: ExternalUrlProvider,
            cf: CloudflareStreamProvider,
          ) => [e, ext, cf],
          inject: [EmbedProvider, ExternalUrlProvider, CloudflareStreamProvider],
        },
        VideoSourcesService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: AppConfigService, useValue: appConfigMock },
      ],
    }).compile();

    service = moduleRef.get(VideoSourcesService);
  });

  it('resolves playbackUrl for active video sources across providers', async () => {
    prismaMock.episode.findUnique.mockResolvedValue({ id: 'ep_1' });
    prismaMock.videoSource.findMany.mockResolvedValue([
      {
        id: 'vs_1',
        episodeId: 'ep_1',
        label: 'HLS #1',
        type: VideoSourceType.EXTERNAL_URL,
        url: 'https://cdn.example.com/master.m3u8',
        cloudflareVideoUid: null,
        cloudflareStatus: null,
        isActive: true,
        sortOrder: 0,
      },
      {
        id: 'vs_2',
        episodeId: 'ep_1',
        label: 'Cloudflare',
        type: VideoSourceType.CLOUDFLARE_STREAM,
        url: null,
        cloudflareVideoUid: 'cf_uid_123',
        cloudflareStatus: CloudflareVideoStatus.READY,
        isActive: true,
        sortOrder: 1,
      },
    ]);

    const sources = await service.listPublicByEpisode('ep_1');

    expect(sources[0].playbackUrl).toBe('https://cdn.example.com/master.m3u8');
    expect(sources[1].playbackUrl).toBe(
      'https://videodelivery.net/cf_uid_123/manifest/video.m3u8',
    );
  });

  it('rejects Cloudflare direct upload when feature flag is disabled', async () => {
    prismaMock.episode.findUnique.mockResolvedValue({ id: 'ep_1' });

    await expect(
      service.createCloudflareDirectUpload('ep_1', { label: 'CF Upload' }),
    ).rejects.toMatchObject({
      errorCode: ErrorCode.FEATURE_DISABLED,
    });
  });

  it('updates video source status from Cloudflare webhook', async () => {
    prismaMock.videoSource.updateMany.mockResolvedValue({ count: 1 });

    const res = await service.handleCloudflareWebhook({
      uid: 'cf_uid_123',
      readyToStream: true,
      playback: { hls: 'https://customer-xyz.cloudflarestream.com/cf_uid_123/manifest/video.m3u8' },
    });

    expect(res).toEqual({ processed: true });
    expect(prismaMock.videoSource.updateMany).toHaveBeenCalledWith({
      where: { cloudflareVideoUid: 'cf_uid_123' },
      data: {
        cloudflareStatus: CloudflareVideoStatus.READY,
        url: 'https://customer-xyz.cloudflarestream.com/cf_uid_123/manifest/video.m3u8',
      },
    });
  });
});
