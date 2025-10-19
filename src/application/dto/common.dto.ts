/**
 * Common Data Transfer Objects
 * Shared DTOs used across multiple use cases
 */

// Base Response DTOs
export interface BaseResponse {
  success: boolean;
  message?: string;
  timestamp: Date;
}

export interface ErrorResponse extends BaseResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface SuccessResponse<T = any> extends BaseResponse {
  success: true;
  data: T;
}

// Pagination DTOs
export interface PaginationRequest {
  limit?: number;
  offset?: number;
  page?: number;
  pageSize?: number;
}

export interface PaginationResponse {
  limit: number;
  offset: number;
  totalCount: number;
  hasMore: boolean;
  currentPage?: number;
  totalPages?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationResponse;
}

// Sorting DTOs
export interface SortRequest {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Filter DTOs
export interface DateRangeFilter {
  startDate?: Date;
  endDate?: Date;
}

export interface AmountRangeFilter {
  minAmount?: number;
  maxAmount?: number;
}

export interface StatusFilter {
  status?: string | string[];
}

// Validation DTOs
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Audit DTOs
export interface AuditInfo {
  createdBy?: string;
  createdAt: Date;
  updatedBy?: string;
  updatedAt?: Date;
  version?: number;
}

// File DTOs
export interface FileInfo {
  fileId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
  url?: string;
}

// Notification DTOs
export interface NotificationDto {
  id: string;
  type: string;
  title: string;
  message: string;
  recipient: string;
  status: string;
  sentAt?: Date;
  readAt?: Date;
  data?: Record<string, any>;
}

// Search DTOs
export interface SearchRequest {
  query?: string;
  filters?: Record<string, any>;
  pagination?: PaginationRequest;
  sorting?: SortRequest;
}

export interface SearchResponse<T> {
  results: T[];
  totalCount: number;
  searchTime: number;
  pagination: PaginationResponse;
  facets?: Record<string, Array<{
    value: string;
    count: number;
  }>>;
}

// Health Check DTOs
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: Date;
  version: string;
  services: Record<string, {
    status: 'up' | 'down';
    responseTime?: number;
    error?: string;
  }>;
}

// Metrics DTOs
export interface MetricsResponse {
  timestamp: Date;
  metrics: Record<string, number | string>;
  period?: {
    startDate: Date;
    endDate: Date;
  };
}

// Configuration DTOs
export interface ConfigurationDto {
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'object';
  description?: string;
  updatedAt: Date;
  updatedBy?: string;
}

// Batch Operation DTOs
export interface BatchRequest<T> {
  items: T[];
  options?: {
    continueOnError?: boolean;
    batchSize?: number;
  };
}

export interface BatchResponse<T> {
  totalItems: number;
  successCount: number;
  errorCount: number;
  results: Array<{
    index: number;
    success: boolean;
    data?: T;
    error?: string;
  }>;
  processedAt: Date;
}