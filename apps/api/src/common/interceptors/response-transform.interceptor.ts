import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiResponse } from '@moviehub/shared';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_RESPONSE_MESSAGE_KEY } from '../constants';

interface DataWithMeta<T> {
  items: T;
  meta: Record<string, unknown>;
}

function isDataWithMeta(value: unknown): value is DataWithMeta<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'items' in value &&
    'meta' in value &&
    Object.keys(value).length === 2
  );
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<unknown>>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<unknown>> {
    const customMessage = this.reflector.getAllAndOverride<string>(API_RESPONSE_MESSAGE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    return next.handle().pipe(
      map((result) => {
        if (isDataWithMeta(result)) {
          return {
            success: true as const,
            data: result.items,
            message: customMessage ?? 'Success',
            meta: result.meta,
          };
        }

        return {
          success: true as const,
          data: result ?? null,
          message: customMessage ?? 'Success',
        };
      }),
    );
  }
}
