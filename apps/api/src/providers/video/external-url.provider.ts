import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, VideoSourceType } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { VideoPlaybackInfo, VideoProvider } from './video.provider.interface';

@Injectable()
export class ExternalUrlProvider implements VideoProvider {
  supports(type: VideoSourceType): boolean {
    return type === VideoSourceType.EXTERNAL_URL;
  }

  async resolvePlaybackUrl(source: {
    type: VideoSourceType;
    url?: string | null;
  }): Promise<VideoPlaybackInfo> {
    if (!source.url) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Nguồn video thiếu URL', HttpStatus.NOT_FOUND);
    }
    return {
      type: VideoSourceType.EXTERNAL_URL,
      playbackUrl: source.url,
    };
  }
}
