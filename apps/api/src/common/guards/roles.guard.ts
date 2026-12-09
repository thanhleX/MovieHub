import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ErrorCode, Role } from '@moviehub/shared';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { ROLES_KEY } from '../constants';
import { AppException } from '../exceptions/app.exception';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    if (!request.user) {
      throw new AppException(ErrorCode.UNAUTHORIZED, 'Bạn cần đăng nhập', HttpStatus.UNAUTHORIZED);
    }

    if (!requiredRoles.includes(request.user.role)) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        'Bạn không có quyền thực hiện hành động này',
        HttpStatus.FORBIDDEN,
      );
    }

    return true;
  }
}
