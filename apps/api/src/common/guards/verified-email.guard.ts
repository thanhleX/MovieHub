import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ErrorCode } from '@moviehub/shared';
import { REQUIRE_VERIFIED_EMAIL_KEY } from '../constants';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { AppException } from '../exceptions/app.exception';

@Injectable()
export class VerifiedEmailGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiresVerified = this.reflector.getAllAndOverride<boolean>(REQUIRE_VERIFIED_EMAIL_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiresVerified) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    if (!request.user) {
      throw new AppException(ErrorCode.UNAUTHORIZED, 'Bạn cần đăng nhập', HttpStatus.UNAUTHORIZED);
    }

    if (!request.user.isEmailVerified) {
      throw new AppException(
        ErrorCode.EMAIL_NOT_VERIFIED,
        'Vui lòng xác thực email trước khi thực hiện hành động này',
        HttpStatus.FORBIDDEN,
      );
    }

    return true;
  }
}
