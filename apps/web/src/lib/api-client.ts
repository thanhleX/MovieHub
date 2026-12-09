import { ApiErrorResponse, ApiResponse, ErrorCode } from '@moviehub/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode | string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });
        if (!res.ok) {
          setAccessToken(null);
          return null;
        }
        const json = (await res.json()) as ApiResponse<{ accessToken: string }>;
        const newToken = json.data?.accessToken ?? null;
        setAccessToken(newToken);
        return newToken;
      } catch {
        setAccessToken(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuthRefresh?: boolean;
}

async function request<T, M = Record<string, unknown>>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T, M>> {
  const { body, headers, skipAuthRefresh = false, ...init } = options;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (accessToken) {
    requestHeaders.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: requestHeaders,
    credentials: 'include',
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  if (response.status === 401 && !skipAuthRefresh && !path.startsWith('/auth/')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request<T, M>(path, { ...options, skipAuthRefresh: true });
    }
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T, M>
    | ApiErrorResponse
    | null;

  if (!response.ok || !payload || !payload.success) {
    const errPayload = payload && !payload.success ? payload.error : null;
    throw new ApiClientError(
      response.status,
      errPayload?.code ?? ErrorCode.INTERNAL_SERVER_ERROR,
      errPayload?.message ?? `Request failed with status ${response.status}`,
      errPayload?.details,
    );
  }

  return payload;
}

export const apiClient = {
  get: <T, M = Record<string, unknown>>(path: string, options?: RequestOptions) =>
    request<T, M>(path, { ...options, method: 'GET' }),
  post: <T, M = Record<string, unknown>>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ) => request<T, M>(path, { ...options, method: 'POST', body }),
  put: <T, M = Record<string, unknown>>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ) => request<T, M>(path, { ...options, method: 'PUT', body }),
  patch: <T, M = Record<string, unknown>>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ) => request<T, M>(path, { ...options, method: 'PATCH', body }),
  delete: <T, M = Record<string, unknown>>(path: string, options?: RequestOptions) =>
    request<T, M>(path, { ...options, method: 'DELETE' }),
};
