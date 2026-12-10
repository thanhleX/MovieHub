import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { AuthProvider, EmailTokenType } from '@prisma/client';
import { AuthSessionData, ErrorCode } from '@moviehub/shared';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import { EventNames } from '../../events/event-names';
import { PrismaService } from '../../prisma/prisma.service';
import { OAUTH_PROVIDER, OAuthProvider } from '../../providers/oauth/oauth.provider.interface';
import { UsersService } from '../users/users.service';
import {
  ForgotPasswordDto,
  GoogleLoginDto,
  LoginDto,
  RegisterDto,
  ResendVerificationDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from './dto/auth.dto';

export interface RequestMeta {
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthActionResult {
  session: AuthSessionData;
  refreshToken: string;
  refreshMaxAgeMs: number;
}

const VERIFY_EMAIL_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_PASSWORD_TTL_MS = 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly appConfig: AppConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly usersService: UsersService,
    @Inject(OAUTH_PROVIDER) private readonly googleOAuthProvider: OAuthProvider,
  ) {}

  async register(dto: RegisterDto, meta: RequestMeta): Promise<AuthActionResult> {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim();

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: { email: true, username: true },
    });

    if (existing) {
      throw new AppException(
        ErrorCode.CONFLICT,
        existing.email === email ? 'Email đã được sử dụng' : 'Username đã được sử dụng',
        HttpStatus.CONFLICT,
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const rawVerifyToken = this.generateRandomToken();
    const tokenHash = this.hashToken(rawVerifyToken);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          username,
          displayName: dto.displayName.trim(),
          authAccounts: {
            create: {
              provider: AuthProvider.LOCAL,
              providerAccountId: email,
              passwordHash,
            },
          },
        },
      });

      await tx.emailToken.create({
        data: {
          userId: created.id,
          type: EmailTokenType.VERIFY_EMAIL,
          tokenHash,
          expiresAt: new Date(Date.now() + VERIFY_EMAIL_TTL_MS),
        },
      });

      return created;
    });

    this.eventEmitter.emit(EventNames.USER_REGISTERED, {
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      verificationUrl: `${this.appConfig.webUrl}/verify-email?token=${rawVerifyToken}`,
    });

    return this.issueSession(user, meta);
  }

  async login(dto: LoginDto, meta: RequestMeta): Promise<AuthActionResult> {
    const identifier = dto.emailOrUsername.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
      },
      include: {
        authAccounts: {
          where: { provider: AuthProvider.LOCAL },
          take: 1,
        },
      },
    });

    const localAccount = user?.authAccounts[0];
    if (!user || !localAccount?.passwordHash) {
      throw new AppException(
        ErrorCode.INVALID_CREDENTIALS,
        'Email/username hoặc mật khẩu không chính xác',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, localAccount.passwordHash);
    if (!isPasswordValid) {
      throw new AppException(
        ErrorCode.INVALID_CREDENTIALS,
        'Email/username hoặc mật khẩu không chính xác',
        HttpStatus.UNAUTHORIZED,
      );
    }

    this.ensureUserCanAuthenticate(user);
    return this.issueSession(user, meta);
  }

  async googleLogin(dto: GoogleLoginDto, meta: RequestMeta): Promise<AuthActionResult> {
    if (!this.appConfig.features.googleLogin) {
      throw new AppException(
        ErrorCode.FEATURE_DISABLED,
        'Đăng nhập Google hiện đang tạm tắt',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const profile = await this.googleOAuthProvider.verifyToken(dto.idToken);

    const existingAccount = await this.prisma.authAccount.findUnique({
      where: {
        provider_providerAccountId: {
          provider: AuthProvider.GOOGLE,
          providerAccountId: profile.providerAccountId,
        },
      },
      include: { user: true },
    });

    if (existingAccount) {
      this.ensureUserCanAuthenticate(existingAccount.user);
      return this.issueSession(existingAccount.user, meta);
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: profile.email },
    });

    if (existingUser) {
      if (!existingUser.isEmailVerified) {
        throw new AppException(
          ErrorCode.CONFLICT,
          'Email này đã được đăng ký nhưng chưa xác thực. Vui lòng xác thực email trước khi liên kết Google.',
          HttpStatus.CONFLICT,
        );
      }

      this.ensureUserCanAuthenticate(existingUser);
      await this.prisma.authAccount.create({
        data: {
          userId: existingUser.id,
          provider: AuthProvider.GOOGLE,
          providerAccountId: profile.providerAccountId,
        },
      });

      return this.issueSession(existingUser, meta);
    }

    const username = await this.generateUniqueUsername(profile.email);
    const createdUser = await this.prisma.user.create({
      data: {
        email: profile.email,
        username,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl ?? null,
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        authAccounts: {
          create: {
            provider: AuthProvider.GOOGLE,
            providerAccountId: profile.providerAccountId,
          },
        },
      },
    });

    return this.issueSession(createdUser, meta);
  }

  async refresh(rawRefreshToken: string | undefined, meta: RequestMeta): Promise<AuthActionResult> {
    if (!rawRefreshToken) {
      throw new AppException(ErrorCode.UNAUTHORIZED, 'Thiếu refresh token', HttpStatus.UNAUTHORIZED);
    }

    const tokenHash = this.hashToken(rawRefreshToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.INVALID_TOKEN,
        'Refresh token không hợp lệ',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // Thu hồi toàn bộ token family nếu phát hiện token cũ bị dùng lại
    if (existing.revokedAt) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new AppException(
        ErrorCode.INVALID_TOKEN,
        'Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (existing.expiresAt <= new Date()) {
      throw new AppException(
        ErrorCode.TOKEN_EXPIRED,
        'Refresh token đã hết hạn',
        HttpStatus.UNAUTHORIZED,
      );
    }

    this.ensureUserCanAuthenticate(existing.user);

    const newRawRefreshToken = this.generateRandomToken();
    const newTokenHash = this.hashToken(newRawRefreshToken);
    const refreshMaxAgeMs = this.parseDurationToMs(this.appConfig.jwt.refreshExpiresIn);

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date() },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: existing.userId,
          tokenHash: newTokenHash,
          familyId: existing.familyId,
          expiresAt: new Date(Date.now() + refreshMaxAgeMs),
          userAgent: meta.userAgent,
          ipAddress: meta.ipAddress,
        },
      }),
    ]);

    const accessToken = await this.signAccessToken(existing.user);
    return {
      session: {
        accessToken,
        user: this.usersService.toAuthUser(existing.user),
      },
      refreshToken: newRawRefreshToken,
      refreshMaxAgeMs,
    };
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) return;
    await this.prisma.refreshToken.updateMany({
      where: {
        tokenHash: this.hashToken(rawRefreshToken),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<{ verified: boolean }> {
    const tokenHash = this.hashToken(dto.token);
    const record = await this.prisma.emailToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.type !== EmailTokenType.VERIFY_EMAIL || record.usedAt) {
      throw new AppException(
        ErrorCode.INVALID_TOKEN,
        'Mã xác thực email không hợp lệ hoặc đã được sử dụng',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (record.expiresAt <= new Date()) {
      throw new AppException(
        ErrorCode.TOKEN_EXPIRED,
        'Mã xác thực email đã hết hạn',
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.prisma.$transaction([
      this.prisma.emailToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: {
          isEmailVerified: true,
          emailVerifiedAt: new Date(),
        },
      }),
    ]);

    return { verified: true };
  }

  async resendVerification(dto: ResendVerificationDto): Promise<{ sent: boolean }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || user.isEmailVerified || !user.isActive) {
      return { sent: true };
    }

    const rawToken = this.generateRandomToken();
    await this.prisma.$transaction([
      this.prisma.emailToken.updateMany({
        where: { userId: user.id, type: EmailTokenType.VERIFY_EMAIL, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.prisma.emailToken.create({
        data: {
          userId: user.id,
          type: EmailTokenType.VERIFY_EMAIL,
          tokenHash: this.hashToken(rawToken),
          expiresAt: new Date(Date.now() + VERIFY_EMAIL_TTL_MS),
        },
      }),
    ]);

    this.eventEmitter.emit(EventNames.EMAIL_VERIFICATION_RESENT, {
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      verificationUrl: `${this.appConfig.webUrl}/verify-email?token=${rawToken}`,
    });

    return { sent: true };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ sent: boolean }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      return { sent: true };
    }

    const rawToken = this.generateRandomToken();
    await this.prisma.$transaction([
      this.prisma.emailToken.updateMany({
        where: { userId: user.id, type: EmailTokenType.RESET_PASSWORD, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.prisma.emailToken.create({
        data: {
          userId: user.id,
          type: EmailTokenType.RESET_PASSWORD,
          tokenHash: this.hashToken(rawToken),
          expiresAt: new Date(Date.now() + RESET_PASSWORD_TTL_MS),
        },
      }),
    ]);

    this.eventEmitter.emit(EventNames.PASSWORD_RESET_REQUESTED, {
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      resetUrl: `${this.appConfig.webUrl}/reset-password?token=${rawToken}`,
    });

    return { sent: true };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ reset: boolean }> {
    const tokenHash = this.hashToken(dto.token);
    const record = await this.prisma.emailToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.type !== EmailTokenType.RESET_PASSWORD || record.usedAt) {
      throw new AppException(
        ErrorCode.INVALID_TOKEN,
        'Mã đặt lại mật khẩu không hợp lệ hoặc đã được sử dụng',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (record.expiresAt <= new Date()) {
      throw new AppException(
        ErrorCode.TOKEN_EXPIRED,
        'Mã đặt lại mật khẩu đã hết hạn',
        HttpStatus.BAD_REQUEST,
      );
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.$transaction([
      this.prisma.emailToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.authAccount.upsert({
        where: {
          userId_provider: {
            userId: record.userId,
            provider: AuthProvider.LOCAL,
          },
        },
        update: { passwordHash },
        create: {
          userId: record.userId,
          provider: AuthProvider.LOCAL,
          providerAccountId: record.user.email,
          passwordHash,
        },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { reset: true };
  }

  private async issueSession(
    user: {
      id: string;
      email: string;
      username: string;
      displayName: string;
      avatarUrl: string | null;
      role: string;
      isEmailVerified: boolean;
      createdAt: Date;
    },
    meta: RequestMeta,
  ): Promise<AuthActionResult> {
    const accessToken = await this.signAccessToken(user);
    const rawRefreshToken = this.generateRandomToken();
    const refreshMaxAgeMs = this.parseDurationToMs(this.appConfig.jwt.refreshExpiresIn);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(rawRefreshToken),
        familyId: randomUUID(),
        expiresAt: new Date(Date.now() + refreshMaxAgeMs),
        userAgent: meta.userAgent,
        ipAddress: meta.ipAddress,
      },
    });

    return {
      session: {
        accessToken,
        user: this.usersService.toAuthUser(user),
      },
      refreshToken: rawRefreshToken,
      refreshMaxAgeMs,
    };
  }

  private signAccessToken(user: { id: string; email: string; role: string }) {
    return this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  private ensureUserCanAuthenticate(user: { isActive: boolean; suspendedUntil: Date | null }) {
    if (!user.isActive) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        'Tài khoản đã bị vô hiệu hóa',
        HttpStatus.FORBIDDEN,
      );
    }
    if (user.suspendedUntil && user.suspendedUntil > new Date()) {
      throw new AppException(
        ErrorCode.ACCOUNT_SUSPENDED,
        `Tài khoản đang bị tạm khóa đến ${user.suspendedUntil.toISOString()}`,
        HttpStatus.FORBIDDEN,
      );
    }
  }

  private async generateUniqueUsername(email: string): Promise<string> {
    const base =
      email
        .split('@')[0]
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .slice(0, 20) || 'user';

    let candidate = base.length >= 3 ? base : `user_${base}`;
    for (let i = 0; i < 5; i++) {
      const exists = await this.prisma.user.findUnique({
        where: { username: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
      candidate = `${base.slice(0, 20)}_${randomBytes(2).toString('hex')}`;
    }
    return `user_${randomBytes(4).toString('hex')}`;
  }

  private generateRandomToken(): string {
    return randomBytes(32).toString('hex');
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private parseDurationToMs(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return 7 * 24 * 60 * 60 * 1000;
    const value = Number(match[1]);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60_000,
      h: 3_600_000,
      d: 86_400_000,
    };
    return value * multipliers[unit];
  }
}
