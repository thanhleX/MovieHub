import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, VideoSourceType } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { VideoPlaybackInfo, VideoProvider } from './video.provider.interface';

@Injectable()
export class EmbedProvider implements VideoProvider {
  supports(type: VideoSourceType): boolean {
    return type === VideoSourceType.EMBED;
  }

  async resolvePlaybackUrl(source: {
    type: VideoSourceType;
    url?: string | null;
  }): Promise<VideoPlaybackInfo> {
    if (!source.url) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Nguồn embed thiếu URL', HttpStatus.NOT_FOUND);
    }
    return {
      type: VideoSourceType.EMBED,
      playbackUrl: source.url,
    };
  }
}
