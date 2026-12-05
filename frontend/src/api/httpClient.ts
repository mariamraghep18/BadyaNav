import { appEnv } from '@/config/env';
import type { ApiError, ApiResponse } from '@/types';

export class HttpClientError extends Error {
  public readonly apiError: ApiError;

  constructor(apiError: ApiError) {
    super(apiError.message);
    this.name = 'HttpClientError';
    this.apiError = apiError;
  }
}

export interface HttpRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Typed HTTP client boundary prepared for future Java Spring Boot REST API integration.
 * Uses credentials: 'include' so HttpOnly cookie / Spring Security sessions can be adopted cleanly.
 */
export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<ApiResponse<T>> {
  if (!appEnv.isBackendConfigured) {
    throw new HttpClientError({
      code: 'NOT_IMPLEMENTED',
      message: 'Spring Boot backend URL (VITE_API_BASE_URL) is not configured.',
    });
  }

  const url = `${appEnv.apiBaseUrl}${path}`;
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    throw new HttpClientError({
      code: 'NETWORK_ERROR',
      message: err instanceof Error ? err.message : 'Unable to reach backend service.',
    });
  }

  if (!response.ok) {
    let parsedError: Partial<ApiError> = {};
    try {
      parsedError = (await response.json()) as Partial<ApiError>;
    } catch {
      // Response body may be empty
    }
    throw new HttpClientError({
      code:
        response.status === 401
          ? 'UNAUTHORIZED'
          : response.status === 403
            ? 'FORBIDDEN'
            : response.status === 404
              ? 'NOT_FOUND'
              : 'UNKNOWN_ERROR',
      status: response.status,
      message: parsedError.message ?? `Request failed with status ${response.status}`,
      fieldErrors: parsedError.fieldErrors,
      correlationId: parsedError.correlationId,
    });
  }

  const data = (await response.json()) as T;
  return {
    data,
    source: 'spring-boot-pending',
    timestamp: new Date().toISOString(),
  };
}
