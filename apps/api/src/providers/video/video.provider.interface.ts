import { VideoSourceType } from '@moviehub/shared';

export const VIDEO_PROVIDER = Symbol('VIDEO_PROVIDER');

export interface DirectUploadUrlResult {
  uploadUrl: string;
  uid: string;
}

export interface VideoPlaybackInfo {
  type: VideoSourceType;
  playbackUrl: string;
}

export interface VideoProvider {
  supports(type: VideoSourceType): boolean;
  resolvePlaybackUrl(source: {
    type: VideoSourceType;
    url?: string | null;
    cloudflareVideoUid?: string | null;
  }): Promise<VideoPlaybackInfo>;
  createDirectUploadUrl?(maxDurationSeconds?: number): Promise<DirectUploadUrlResult>;
}
