import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '@moviehub/shared';

export class AppException extends HttpException {
  constructor(
    public readonly errorCode: ErrorCode | string,
    message: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    public readonly details?: unknown,
  ) {
    super({ errorCode, message, details }, status);
  }
}
