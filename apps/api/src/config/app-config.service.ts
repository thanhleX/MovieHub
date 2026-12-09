import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvConfig } from './env.schema';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService<EnvConfig, true>) {}

  get nodeEnv() {
    return this.configService.get('NODE_ENV', { infer: true });
  }

  get port() {
    return this.configService.get('API_PORT', { infer: true });
  }

  get webUrl() {
    return this.configService.get('WEB_URL', { infer: true });
  }

  get corsOrigins(): string[] {
    return this.configService
      .get('CORS_ORIGINS', { infer: true })
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  get jwt() {
    return {
      accessSecret: this.configService.get('JWT_ACCESS_SECRET', { infer: true }),
      accessExpiresIn: this.configService.get('JWT_ACCESS_EXPIRES_IN', { infer: true }),
      refreshSecret: this.configService.get('JWT_REFRESH_SECRET', { infer: true }),
      refreshExpiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', { infer: true }),
      cookieSecret: this.configService.get('COOKIE_SECRET', { infer: true }),
    };
  }

  get features() {
    return {
      googleLogin: this.configService.get('ENABLE_GOOGLE_LOGIN', { infer: true }),
      cloudflareUpload: this.configService.get('ENABLE_CLOUDFLARE_UPLOAD', { infer: true }),
    };
  }

  get smtp() {
    return {
      host: this.configService.get('SMTP_HOST', { infer: true }),
      port: this.configService.get('SMTP_PORT', { infer: true }),
      secure: this.configService.get('SMTP_SECURE', { infer: true }),
      user: this.configService.get('SMTP_USER', { infer: true }),
      pass: this.configService.get('SMTP_PASS', { infer: true }),
      from: this.configService.get('MAIL_FROM', { infer: true }),
    };
  }

  get googleClientId() {
    return this.configService.get('GOOGLE_CLIENT_ID', { infer: true });
  }

  get tmdb() {
    return {
      apiKey: this.configService.get('TMDB_API_KEY', { infer: true }),
      baseUrl: this.configService.get('TMDB_BASE_URL', { infer: true }),
    };
  }

  get cloudflare() {
    return {
      accountId: this.configService.get('CLOUDFLARE_ACCOUNT_ID', { infer: true }),
      apiToken: this.configService.get('CLOUDFLARE_API_TOKEN', { infer: true }),
      webhookSecret: this.configService.get('CLOUDFLARE_WEBHOOK_SECRET', { infer: true }),
    };
  }
}
