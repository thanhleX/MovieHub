import { ErrorCode } from '../enums';

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface CursorMeta {
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
}

export interface ApiResponse<T, M = PaginationMeta | CursorMeta | Record<string, unknown>> {
  success: true;
  data: T;
  message: string;
  meta?: M;
}

export interface ApiErrorPayload {
  code: ErrorCode | string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
  timestamp: string;
  path: string;
}

export interface HealthCheckData {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  version: string;
  timestamp: string;
  features: {
    googleLogin: boolean;
    cloudflareUpload: boolean;
  };
}
