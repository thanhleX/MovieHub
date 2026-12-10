import { HttpStatus } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { AuthProvider, EmailTokenType, ErrorCode, Role } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import { EventNames } from '../../events/event-names';
import { PrismaService } from '../../prisma/prisma.service';
import { OAUTH_PROVIDER } from '../../providers/oauth/oauth.provider.interface';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;

  const mockUser = {
    id: 'user_1',
    email: 'alice@moviehub.local',
    username: 'alice_cine',
    displayName: 'Alice',
    avatarUrl: null,
    role: Role.USER,
    isEmailVerified: false,
    emailVerifiedAt: null,
    suspendedUntil: null,
    suspendReason: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const prismaMock = {
    user: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    authAccount: {
      findUnique: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
    },
    emailToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    refreshToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const eventEmitterMock = {
    emit: jest.fn(),
  };

  const jwtServiceMock = {
    signAsync: jest.fn().mockResolvedValue('mock-access-token'),
  };

  const oauthProviderMock = {
    provider: AuthProvider.GOOGLE,
    verifyToken: jest.fn(),
  };

  const appConfigMock = {
    webUrl: 'http://localhost:3000',
    features: {
      googleLogin: true,
      cloudflareUpload: false,
    },
    jwt: {
      accessSecret: 'test-access-secret-1234',
      accessExpiresIn: '15m',
      refreshSecret: 'test-refresh-secret-1234',
      refreshExpiresIn: '7d',
      cookieSecret: 'test-cookie-secret-1234',
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        UsersService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtServiceMock },
        { provide: EventEmitter2, useValue: eventEmitterMock },
        { provide: AppConfigService, useValue: appConfigMock },
        { provide: OAUTH_PROVIDER, useValue: oauthProviderMock },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
  });

  describe('register', () => {
    it('creates user, saves verification token, emits USER_REGISTERED and returns session', async () => {
      prismaMock.user.findFirst.mockResolvedValue(null);
      prismaMock.$transaction.mockImplementation(async (fn) => {
        if (typeof fn === 'function') {
          return fn({
            user: { create: jest.fn().mockResolvedValue(mockUser) },
            emailToken: { create: jest.fn().mockResolvedValue({}) },
          });
        }
        return Promise.all(fn);
      });
      prismaMock.refreshToken.create.mockResolvedValue({});

      const result = await authService.register(
        {
          email: 'Alice@moviehub.local',
          username: 'alice_cine',
          displayName: 'Alice',
          password: 'Password123',
        },
        {},
      );

      expect(result.session.accessToken).toBe('mock-access-token');
      expect(result.session.user.email).toBe('alice@moviehub.local');
      expect(result.refreshToken).toBeTruthy();
      expect(eventEmitterMock.emit).toHaveBeenCalledWith(
        EventNames.USER_REGISTERED,
        expect.objectContaining({
          userId: mockUser.id,
          email: mockUser.email,
          verificationUrl: expect.stringContaining('http://localhost:3000/verify-email?token='),
        }),
      );
    });

    it('throws CONFLICT when email is already registered', async () => {
      prismaMock.user.findFirst.mockResolvedValue({
        email: 'alice@moviehub.local',
        username: 'other',
      });

      await expect(
        authService.register(
          {
            email: 'alice@moviehub.local',
            username: 'new_user',
            displayName: 'Alice',
            password: 'Password123',
          },
          {},
        ),
      ).rejects.toMatchObject({
        errorCode: ErrorCode.CONFLICT,
      });
    });
  });

  describe('verifyEmail', () => {
    it('marks email verified when token is valid', async () => {
      prismaMock.emailToken.findUnique.mockResolvedValue({
        id: 'tok_1',
        userId: mockUser.id,
        type: EmailTokenType.VERIFY_EMAIL,
        usedAt: null,
        expiresAt: new Date(Date.now() + 60_000),
        user: mockUser,
      });
      prismaMock.$transaction.mockResolvedValue([{}, {}]);

      const res = await authService.verifyEmail({ token: 'raw-token' });

      expect(res).toEqual({ verified: true });
      expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    });

    it('throws TOKEN_EXPIRED when token is expired', async () => {
      prismaMock.emailToken.findUnique.mockResolvedValue({
        id: 'tok_1',
        userId: mockUser.id,
        type: EmailTokenType.VERIFY_EMAIL,
        usedAt: null,
        expiresAt: new Date(Date.now() - 1000),
        user: mockUser,
      });

      await expect(authService.verifyEmail({ token: 'expired' })).rejects.toMatchObject({
        errorCode: ErrorCode.TOKEN_EXPIRED,
      });
    });
  });

  describe('googleLogin', () => {
    it('creates verified user when email does not exist yet', async () => {
      oauthProviderMock.verifyToken.mockResolvedValue({
        provider: AuthProvider.GOOGLE,
        providerAccountId: 'google-sub-123',
        email: 'newgoogle@moviehub.local',
        emailVerified: true,
        displayName: 'Google User',
        avatarUrl: 'https://example.com/avatar.png',
      });
      prismaMock.authAccount.findUnique.mockResolvedValue(null);
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({
        ...mockUser,
        id: 'user_google',
        email: 'newgoogle@moviehub.local',
        username: 'newgoogle',
        isEmailVerified: true,
      });
      prismaMock.refreshToken.create.mockResolvedValue({});

      const result = await authService.googleLogin({ idToken: 'valid-google-token' }, {});

      expect(result.session.user.isEmailVerified).toBe(true);
      expect(prismaMock.user.create).toHaveBeenCalledTimes(1);
    });

    it('rejects linking when local account email is not verified', async () => {
      oauthProviderMock.verifyToken.mockResolvedValue({
        provider: AuthProvider.GOOGLE,
        providerAccountId: 'google-sub-123',
        email: 'alice@moviehub.local',
        emailVerified: true,
        displayName: 'Alice',
      });
      prismaMock.authAccount.findUnique.mockResolvedValue(null);
      prismaMock.user.findUnique.mockResolvedValue({
        ...mockUser,
        isEmailVerified: false,
      });

      await expect(
        authService.googleLogin({ idToken: 'valid-google-token' }, {}),
      ).rejects.toThrow(AppException);

      await expect(
        authService.googleLogin({ idToken: 'valid-google-token' }, {}),
      ).rejects.toMatchObject({
        errorCode: ErrorCode.CONFLICT,
        status: HttpStatus.CONFLICT,
      });
    });
  });

  describe('refresh', () => {
    it('revokes entire token family on reused revoked refresh token', async () => {
      prismaMock.refreshToken.findUnique.mockResolvedValue({
        id: 'rt_1',
        userId: mockUser.id,
        familyId: 'fam_1',
        revokedAt: new Date(),
        expiresAt: new Date(Date.now() + 60_000),
        user: mockUser,
      });

      await expect(authService.refresh('reused-token', {})).rejects.toMatchObject({
        errorCode: ErrorCode.INVALID_TOKEN,
      });
      expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { familyId: 'fam_1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });
});
