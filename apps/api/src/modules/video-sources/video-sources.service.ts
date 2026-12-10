import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  CloudflareUploadInitDto,
  CloudflareVideoStatus,
  ErrorCode,
  VideoSourceDto,
  VideoSourceType,
} from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { PrismaService } from '../../prisma/prisma.service';
import { CloudflareStreamProvider } from '../../providers/video/cloudflare-stream.provider';
import { VideoProvider } from '../../providers/video/video.provider.interface';
import {
  CreateCloudflareUploadDto,
  CreateVideoSourceDto,
  UpdateVideoSourceDto,
} from './dto/video-sources.dto';

export const VIDEO_PROVIDERS = Symbol('VIDEO_PROVIDERS');

export interface CloudflareWebhookPayload {
  uid?: string;
  readyToStream?: boolean;
  status?: { state?: string };
  playback?: { hls?: string };
}

@Injectable()
export class VideoSourcesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(VIDEO_PROVIDERS) private readonly videoProviders: VideoProvider[],
    private readonly cloudflareProvider: CloudflareStreamProvider,
  ) {}

  async listPublicByEpisode(episodeId: string): Promise<VideoSourceDto[]> {
    await this.ensureEpisodeExists(episodeId);
    const sources = await this.prisma.videoSource.findMany({
      where: { episodeId, isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return Promise.all(sources.map((s) => this.mapWithPlayback(s)));
  }

  async listAdminByEpisode(episodeId: string): Promise<VideoSourceDto[]> {
    await this.ensureEpisodeExists(episodeId);
    const sources = await this.prisma.videoSource.findMany({
      where: { episodeId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return sources.map((s) => this.mapBasic(s));
  }

  async create(episodeId: string, dto: CreateVideoSourceDto): Promise<VideoSourceDto> {
    await this.ensureEpisodeExists(episodeId);

    const created = await this.prisma.videoSource.create({
      data: {
        episodeId,
        label: dto.label.trim(),
        type: dto.type,
        url: dto.url.trim(),
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
    });

    return this.mapWithPlayback(created);
  }

  async update(id: string, dto: UpdateVideoSourceDto): Promise<VideoSourceDto> {
    const existing = await this.prisma.videoSource.findUnique({ where: { id } });
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy nguồn phát', HttpStatus.NOT_FOUND);
    }

    const updated = await this.prisma.videoSource.update({
      where: { id },
      data: {
        ...(dto.label !== undefined ? { label: dto.label.trim() } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.url !== undefined ? { url: dto.url.trim() } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });

    return this.mapBasic(updated);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.prisma.videoSource.delete({ where: { id } });
    return { deleted: true };
  }

  async createCloudflareDirectUpload(
    episodeId: string,
    dto: CreateCloudflareUploadDto,
  ): Promise<CloudflareUploadInitDto> {
    await this.ensureEpisodeExists(episodeId);
    const upload = await this.cloudflareProvider.createDirectUploadUrl(dto.maxDurationSeconds);

    const source = await this.prisma.videoSource.create({
      data: {
        episodeId,
        label: dto.label.trim(),
        type: VideoSourceType.CLOUDFLARE_STREAM,
        cloudflareVideoUid: upload.uid,
        cloudflareStatus: CloudflareVideoStatus.PENDING,
        isActive: true,
        sortOrder: 0,
      },
    });

    return {
      source: this.mapBasic(source),
      uploadUrl: upload.uploadUrl,
      uid: upload.uid,
    };
  }

  async syncCloudflareStatus(sourceId: string): Promise<VideoSourceDto> {
    const source = await this.prisma.videoSource.findUnique({ where: { id: sourceId } });
    if (!source || source.type !== VideoSourceType.CLOUDFLARE_STREAM || !source.cloudflareVideoUid) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Không tìm thấy nguồn Cloudflare Stream hợp lệ',
        HttpStatus.NOT_FOUND,
      );
    }

    const info = await this.cloudflareProvider.getVideoStatus(source.cloudflareVideoUid);
    const updated = await this.prisma.videoSource.update({
      where: { id: sourceId },
      data: {
        cloudflareStatus: info.status,
        ...(info.playbackHlsUrl ? { url: info.playbackHlsUrl } : {}),
      },
    });

    return this.mapWithPlayback(updated);
  }

  async handleCloudflareWebhook(payload: CloudflareWebhookPayload, signatureHeader?: string) {
    const rawBody = JSON.stringify(payload);
    if (!this.cloudflareProvider.verifyWebhookSignature(rawBody, signatureHeader)) {
      throw new AppException(
        ErrorCode.UNAUTHORIZED,
        'Chữ ký webhook Cloudflare không hợp lệ',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!payload.uid) {
      return { processed: false };
    }

    let nextStatus = CloudflareVideoStatus.PROCESSING;
    if (payload.readyToStream || payload.status?.state === 'ready') {
      nextStatus = CloudflareVideoStatus.READY;
    } else if (payload.status?.state === 'error') {
      nextStatus = CloudflareVideoStatus.ERROR;
    }

    await this.prisma.videoSource.updateMany({
      where: { cloudflareVideoUid: payload.uid },
      data: {
        cloudflareStatus: nextStatus,
        ...(payload.playback?.hls ? { url: payload.playback.hls } : {}),
      },
    });

    return { processed: true };
  }

  private async mapWithPlayback(source: {
    id: string;
    episodeId: string;
    label: string;
    type: string;
    url: string | null;
    cloudflareVideoUid: string | null;
    cloudflareStatus: string | null;
    isActive: boolean;
    sortOrder: number;
  }): Promise<VideoSourceDto> {
    const provider = this.videoProviders.find((p) => p.supports(source.type as VideoSourceType));
    let playbackUrl = source.url;

    if (provider) {
      try {
        const info = await provider.resolvePlaybackUrl({
          type: source.type as VideoSourceType,
          url: source.url,
          cloudflareVideoUid: source.cloudflareVideoUid,
        });
        playbackUrl = info.playbackUrl;
      } catch {
        playbackUrl = source.url;
      }
    }

    return {
      ...this.mapBasic(source),
      playbackUrl,
    };
  }

  private mapBasic(source: {
    id: string;
    episodeId: string;
    label: string;
    type: string;
    url: string | null;
    cloudflareVideoUid: string | null;
    cloudflareStatus: string | null;
    isActive: boolean;
    sortOrder: number;
  }): VideoSourceDto {
    return {
      id: source.id,
      episodeId: source.episodeId,
      label: source.label,
      type: source.type as VideoSourceType,
      url: source.url,
      playbackUrl: source.url,
      cloudflareVideoUid: source.cloudflareVideoUid,
      cloudflareStatus: source.cloudflareStatus as CloudflareVideoStatus | null,
      isActive: source.isActive,
      sortOrder: source.sortOrder,
    };
  }

  private async ensureEpisodeExists(episodeId: string) {
    const exists = await this.prisma.episode.findUnique({
      where: { id: episodeId },
      select: { id: true },
    });
    if (!exists) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy tập phim', HttpStatus.NOT_FOUND);
    }
  }
}
