import { SetMetadata } from '@nestjs/common';
import { Role } from '@moviehub/shared';
import {
  API_RESPONSE_MESSAGE_KEY,
  IS_PUBLIC_KEY,
  REQUIRE_VERIFIED_EMAIL_KEY,
  ROLES_KEY,
} from '../constants';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
export const RequireVerifiedEmail = () => SetMetadata(REQUIRE_VERIFIED_EMAIL_KEY, true);
export const ResponseMessage = (message: string) =>
  SetMetadata(API_RESPONSE_MESSAGE_KEY, message);
