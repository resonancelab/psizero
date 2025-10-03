import { ApiResponse } from './types';

export interface StandardResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  status: number;
  message?: string;
  metadata?: {
    timestamp: string;
    requestId?: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface ErrorDetails {
  code?: string;
  field?: string;
  details?: Record<string, unknown>;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

/**
 * Standardized response handler for all API interactions
 * Normalizes different response formats into a consistent structure
 */
export class ResponseHandler {
  /**
   * Process API response into standardized format
   */
  static process<T>(response: ApiResponse<T>): StandardResponse<T> {
    const timestamp = new Date().toISOString();
    
    // Success case
    if (response.data && !response.error) {
      return {
        success: true,
        data: response.data,
        error: null,
        status: response.status,
        message: response.message,
        metadata: {
          timestamp,
        },
      };
    }
    
    // Error case
    return {
      success: false,
      data: null,
      error: response.error || 'Unknown error occurred',
      status: response.status,
      message: response.message,
      metadata: {
        timestamp,
      },
    };
  }

  /**
   * Process paginated response
   */
  static processPaginated<T>(
    response: ApiResponse<T[] | { items?: T[]; data?: T[]; total?: number; count?: number }>,
    page: number = 1,
    limit: number = 10
  ): StandardResponse<T[]> {
    const timestamp = new Date().toISOString();
    
    if (response.error) {
      return {
        success: false,
        data: null,
        error: response.error,
        status: response.status,
        metadata: { timestamp },
      };
    }

    if (!response.data) {
      return {
        success: false,
        data: null,
        error: 'No data received',
        status: response.status || 404,
        metadata: { timestamp },
      };
    }

    // Handle different response formats
    let items: T[] = [];
    let total = 0;

    if (Array.isArray(response.data)) {
      items = response.data;
      total = items.length;
    } else {
      const paginatedData = response.data as {
        items?: T[];
        data?: T[];
        total?: number;
        count?: number;
      };
      items = paginatedData.items || paginatedData.data || [];
      total = paginatedData.total || paginatedData.count || items.length;
    }

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: items,
      error: null,
      status: response.status,
      message: response.message,
      metadata: {
        timestamp,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    };
  }

  /**
   * Extract error details from response
   */
  static extractErrorDetails(response: ApiResponse<unknown>): ErrorDetails {
    if (!response.error) {
      return {};
    }

    // Try to parse structured error
    try {
      const errorData = JSON.parse(response.error);
      return {
        code: errorData.code || errorData.type,
        field: errorData.field,
        details: errorData.details || errorData.meta,
      };
    } catch {
      // Return simple error structure
      return {
        code: 'UNKNOWN_ERROR',
        details: { message: response.error },
      };
    }
  }

  /**
   * Handle validation errors
   */
  static processValidationErrors(
    response: ApiResponse<unknown>
  ): ValidationError[] {
    const errorDetails = this.extractErrorDetails(response);
    
    if (!errorDetails.details) {
      return [];
    }

    const errors: ValidationError[] = [];
    
    // Handle different validation error formats
    if (Array.isArray(errorDetails.details.errors)) {
      errorDetails.details.errors.forEach((error: Record<string, unknown>) => {
        errors.push({
          field: (error.field || error.property || 'unknown') as string,
          message: (error.message || error.description || 'Validation failed') as string,
          value: error.value,
        });
      });
    } else if (typeof errorDetails.details === 'object') {
      Object.entries(errorDetails.details).forEach(([field, message]) => {
        if (typeof message === 'string') {
          errors.push({ field, message });
        }
      });
    }

    return errors;
  }

  /**
   * Check if response indicates rate limiting
   */
  static isRateLimited(response: ApiResponse<unknown>): boolean {
    return response.status === 429 || 
           (response.error?.toLowerCase().includes('rate limit') ?? false) ||
           (response.error?.toLowerCase().includes('too many requests') ?? false);
  }

  /**
   * Check if response indicates authentication issue
   */
  static isAuthError(response: ApiResponse<unknown>): boolean {
    return response.status === 401 || 
           response.status === 403 ||
           (response.error?.toLowerCase().includes('unauthorized') ?? false) ||
           (response.error?.toLowerCase().includes('forbidden') ?? false);
  }

  /**
   * Check if response indicates server error
   */
  static isServerError(response: ApiResponse<unknown>): boolean {
    return response.status >= 500 && response.status < 600;
  }

  /**
   * Check if response indicates client error
   */
  static isClientError(response: ApiResponse<unknown>): boolean {
    return response.status >= 400 && response.status < 500;
  }

  /**
   * Get retry delay for failed requests
   */
  static getRetryDelay(attempt: number, response?: ApiResponse<unknown>): number {
    // Rate limited - use exponential backoff with jitter
    if (response && this.isRateLimited(response)) {
      const baseDelay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s, 8s...
      const jitter = Math.random() * 1000; // 0-1s jitter
      return Math.min(baseDelay + jitter, 30000); // Cap at 30s
    }

    // Server error - shorter retry
    if (response && this.isServerError(response)) {
      return Math.min(Math.pow(2, attempt) * 500, 10000); // 0.5s, 1s, 2s, 4s... cap at 10s
    }

    // Default exponential backoff
    return Math.min(Math.pow(2, attempt) * 1000, 15000);
  }

  /**
   * Determine if request should be retried
   */
  static shouldRetry(
    response: ApiResponse<unknown>,
    attempt: number,
    maxRetries: number = 3
  ): boolean {
    if (attempt >= maxRetries) {
      return false;
    }

    // Don't retry client errors (except rate limiting)
    if (this.isClientError(response) && !this.isRateLimited(response)) {
      return false;
    }

    // Retry server errors and rate limits
    return this.isServerError(response) || this.isRateLimited(response);
  }

  /**
   * Create standardized error response
   */
  static createErrorResponse<T>(
    error: string,
    status: number = 500,
    details?: ErrorDetails
  ): StandardResponse<T> {
    return {
      success: false,
      data: null,
      error,
      status,
      metadata: {
        timestamp: new Date().toISOString(),
        ...(details && { errorDetails: details }),
      },
    };
  }

  /**
   * Create standardized success response
   */
  static createSuccessResponse<T>(
    data: T,
    status: number = 200,
    message?: string
  ): StandardResponse<T> {
    return {
      success: true,
      data,
      error: null,
      status,
      message,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  /**
   * Normalize different API response formats
   */
  static normalize<T>(response: unknown): ApiResponse<T> {
    // Handle null/undefined
    if (!response) {
      return {
        data: null as T,
        status: 404,
        error: 'No response data',
      };
    }

    // Already normalized
    if (typeof response === 'object' && 'data' in response && 'status' in response) {
      return response as ApiResponse<T>;
    }

    // Backend format: { success: true, data: {...}, request_id, timestamp }
    if (typeof response === 'object' && 'success' in response) {
      const backendResponse = response as {
        success?: boolean;
        data?: T;
        error?: string;
        message?: string;
      };
      
      return {
        data: backendResponse.data || null,
        status: backendResponse.success ? 200 : 400,
        error: backendResponse.success ? undefined : (backendResponse.error as string) || 'Request failed',
        message: backendResponse.message as string,
      };
    }

    // Direct data response
    if (typeof response === 'object' && response !== null) {
      return {
        data: response as T,
        status: 200,
      };
    }

    // Primitive fallback
    return {
      data: response as T,
      status: 200,
    };
  }
}

export default ResponseHandler;