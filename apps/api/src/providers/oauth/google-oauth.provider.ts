import { HttpStatus, Injectable } from '@nestjs/common';
import { AuthProvider, ErrorCode } from '@moviehub/shared';
import { OAuth2Client } from 'google-auth-library';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import { OAuthProvider, OAuthUserProfile } from './oauth.provider.interface';

@Injectable()
export class GoogleOAuthProvider implements OAuthProvider {
  readonly provider = AuthProvider.GOOGLE;
  private readonly client: OAuth2Client;

  constructor(private readonly appConfig: AppConfigService) {
    this.client = new OAuth2Client(this.appConfig.googleClientId || undefined);
  }

  async verifyToken(idToken: string): Promise<OAuthUserProfile> {
    const clientId = this.appConfig.googleClientId;
    if (!clientId) {
      throw new AppException(
        ErrorCode.FEATURE_DISABLED,
        'Google Client ID chưa được cấu hình trên máy chủ',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const ticket = await this.client.verifyIdToken({
        idToken,
        audience: clientId,
      });
      const payload = ticket.getPayload();

      if (!payload || !payload.sub || !payload.email) {
        throw new AppException(
          ErrorCode.INVALID_TOKEN,
          'Google ID token không hợp lệ',
          HttpStatus.UNAUTHORIZED,
        );
      }

      return {
        provider: AuthProvider.GOOGLE,
        providerAccountId: payload.sub,
        email: payload.email.toLowerCase(),
        emailVerified: Boolean(payload.email_verified),
        displayName: payload.name || payload.email.split('@')[0],
        avatarUrl: payload.picture,
      };
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      throw new AppException(
        ErrorCode.INVALID_TOKEN,
        'Không thể xác minh Google ID token',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
