import { HttpStatus, Injectable } from '@nestjs/common';
import { CloudflareVideoStatus, ErrorCode, VideoSourceType } from '@moviehub/shared';
import { createHmac, timingSafeEqual } from 'crypto';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import {
  DirectUploadUrlResult,
  VideoPlaybackInfo,
  VideoProvider,
} from './video.provider.interface';

interface CloudflareDirectUploadResponse {
  success: boolean;
  result?: {
    uploadURL: string;
    uid: string;
  };
  errors?: { message: string }[];
}

interface CloudflareVideoDetailResponse {
  success: boolean;
  result?: {
    uid: string;
    readyToStream?: boolean;
    status?: {
      state?: 'queued' | 'inprogress' | 'ready' | 'error';
    };
    playback?: {
      hls?: string;
    };
  };
}

@Injectable()
export class CloudflareStreamProvider implements VideoProvider {
  constructor(private readonly appConfig: AppConfigService) {}

  supports(type: VideoSourceType): boolean {
    return type === VideoSourceType.CLOUDFLARE_STREAM;
  }

  async resolvePlaybackUrl(source: {
    type: VideoSourceType;
    url?: string | null;
    cloudflareVideoUid?: string | null;
  }): Promise<VideoPlaybackInfo> {
    const playbackUrl =
      source.url ||
      (source.cloudflareVideoUid
        ? `https://videodelivery.net/${source.cloudflareVideoUid}/manifest/video.m3u8`
        : null);

    if (!playbackUrl) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Video Cloudflare Stream chưa sẵn sàng',
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      type: VideoSourceType.CLOUDFLARE_STREAM,
      playbackUrl,
    };
  }

  async createDirectUploadUrl(maxDurationSeconds = 14400): Promise<DirectUploadUrlResult> {
    const { accountId, apiToken } = this.ensureConfigured();

    let response: Response;
    try {
      response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/stream/direct_upload`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ maxDurationSeconds }),
        },
      );
    } catch {
      throw new AppException(
        ErrorCode.EXTERNAL_PROVIDER_ERROR,
        'Không thể kết nối tới Cloudflare Stream',
        HttpStatus.BAD_GATEWAY,
      );
    }

    const payload = (await response.json()) as CloudflareDirectUploadResponse;
    if (!response.ok || !payload.success || !payload.result) {
      throw new AppException(
        ErrorCode.EXTERNAL_PROVIDER_ERROR,
        payload.errors?.[0]?.message || 'Cloudflare Stream từ chối tạo upload URL',
        HttpStatus.BAD_GATEWAY,
      );
    }

    return {
      uploadUrl: payload.result.uploadURL,
      uid: payload.result.uid,
    };
  }

  async getVideoStatus(uid: string): Promise<{
    status: CloudflareVideoStatus;
    playbackHlsUrl?: string;
  }> {
    const { accountId, apiToken } = this.ensureConfigured();

    let response: Response;
    try {
      response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/stream/${uid}`,
        {
          headers: { Authorization: `Bearer ${apiToken}` },
        },
      );
    } catch {
      throw new AppException(
        ErrorCode.EXTERNAL_PROVIDER_ERROR,
        'Không thể kiểm tra trạng thái video trên Cloudflare Stream',
        HttpStatus.BAD_GATEWAY,
      );
    }

    const payload = (await response.json()) as CloudflareVideoDetailResponse;
    if (!response.ok || !payload.success || !payload.result) {
      throw new AppException(
        ErrorCode.EXTERNAL_PROVIDER_ERROR,
        'Không thể lấy thông tin video Cloudflare Stream',
        HttpStatus.BAD_GATEWAY,
      );
    }

    const state = payload.result.status?.state;
    let status = CloudflareVideoStatus.PROCESSING;
    if (payload.result.readyToStream || state === 'ready') {
      status = CloudflareVideoStatus.READY;
    } else if (state === 'error') {
      status = CloudflareVideoStatus.ERROR;
    } else if (state === 'queued') {
      status = CloudflareVideoStatus.PENDING;
    }

    return {
      status,
      playbackHlsUrl: payload.result.playback?.hls,
    };
  }

  verifyWebhookSignature(rawPayload: string, signatureHeader?: string): boolean {
    const secret = this.appConfig.cloudflare.webhookSecret;
    if (!secret) {
      return true;
    }
    if (!signatureHeader) {
      return false;
    }

    const parts = Object.fromEntries(
      signatureHeader.split(',').map((part) => {
        const [k, v] = part.split('=');
        return [k?.trim(), v?.trim()];
      }),
    );

    if (!parts.time || !parts.sig1) {
      return false;
    }

    const sourceStr = `${parts.time}.${rawPayload}`;
    const expected = createHmac('sha256', secret).update(sourceStr).digest('hex');

    try {
      return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(parts.sig1, 'hex'));
    } catch {
      return false;
    }
  }

  private ensureConfigured() {
    if (!this.appConfig.features.cloudflareUpload) {
      throw new AppException(
        ErrorCode.FEATURE_DISABLED,
        'Tính năng Cloudflare Stream upload đang tạm tắt',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const { accountId, apiToken } = this.appConfig.cloudflare;
    if (!accountId || !apiToken) {
      throw new AppException(
        ErrorCode.FEATURE_DISABLED,
        'Chưa cấu hình CLOUDFLARE_ACCOUNT_ID hoặc CLOUDFLARE_API_TOKEN',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return { accountId, apiToken };
  }
}
