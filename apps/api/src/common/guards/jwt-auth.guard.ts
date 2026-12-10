import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ErrorCode, Role } from '@moviehub/shared';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../constants';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { AppException } from '../exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';

interface JwtAccessPayload {
  sub: string;
  email: string;
  role: Role;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly appConfig: AppConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const token = this.extractBearerToken(request);

    if (!token) {
      if (isPublic) {
        return true;
      }
      throw new AppException(ErrorCode.UNAUTHORIZED, 'Bạn cần đăng nhập', HttpStatus.UNAUTHORIZED);
    }

    let payload: JwtAccessPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtAccessPayload>(token, {
        secret: this.appConfig.jwt.accessSecret,
      });
    } catch {
      if (isPublic) {
        return true;
      }
      throw new AppException(
        ErrorCode.INVALID_TOKEN,
        'Phiên đăng nhập không hợp lệ hoặc đã hết hạn',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        isEmailVerified: true,
        isActive: true,
        suspendedUntil: true,
      },
    });

    if (!user || !user.isActive) {
      if (isPublic) {
        return true;
      }
      throw new AppException(
        ErrorCode.UNAUTHORIZED,
        'Tài khoản không tồn tại hoặc đã bị vô hiệu hóa',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (user.suspendedUntil && user.suspendedUntil > new Date()) {
      if (isPublic) {
        return true;
      }
      throw new AppException(
        ErrorCode.ACCOUNT_SUSPENDED,
        `Tài khoản đang bị tạm khóa đến ${user.suspendedUntil.toISOString()}`,
        HttpStatus.FORBIDDEN,
      );
    }

    request.user = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role as Role,
      isEmailVerified: user.isEmailVerified,
    };

    return true;
  }

  private extractBearerToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader) return null;
    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' && token ? token : null;
  }
}
