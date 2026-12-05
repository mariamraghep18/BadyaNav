/**
 * Core API & Service boundary types prepared for future Java Spring Boot integration.
 * Phase 1 uses isolated mock services implementing these contracts.
 */

export type ServiceSource = 'mock' | 'spring-boot-pending';

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'NOT_IMPLEMENTED'
  | 'UNKNOWN_ERROR';

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status?: number;
  fieldErrors?: Record<string, string>;
  correlationId?: string;
}

export interface ApiResponse<T> {
  data: T;
  source: ServiceSource;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
