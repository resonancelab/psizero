import apiClient from './client';
import { ApiResponse } from './types';

export interface BaseApiServiceConfig {
  baseUrl: string;
  serviceName: string;
  apiKey?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: string | number | boolean | undefined;
}

/**
 * Base API service class that standardizes all API interactions
 * Consolidates patterns from SAI, Unified, and other service implementations
 */
export abstract class BaseApiService {
  protected baseUrl: string;
  protected serviceName: string;
  protected apiKey?: string;

  constructor(config: BaseApiServiceConfig) {
    this.baseUrl = config.baseUrl;
    this.serviceName = config.serviceName;
    this.apiKey = config.apiKey;
  }

  /**
   * Set API key for authentication
   */
  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
    if (apiClient.setApiKey) {
      apiClient.setApiKey(apiKey);
    }
  }

  /**
   * Build query string from parameters
   */
  protected buildQueryString(params?: QueryParams): string {
    if (!params) return '';
    
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });
    
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
  }

  /**
   * Standard GET request
   */
  protected async get<T>(
    endpoint: string,
    params?: QueryParams
  ): Promise<ApiResponse<T>> {
    const queryString = this.buildQueryString(params);
    return apiClient.get<T>(`${this.baseUrl}${endpoint}${queryString}`);
  }

  /**
   * Standard POST request
   */
  protected async post<T>(
    endpoint: string,
    data?: unknown,
    params?: QueryParams
  ): Promise<ApiResponse<T>> {
    const queryString = this.buildQueryString(params);
    return apiClient.post<T>(`${this.baseUrl}${endpoint}${queryString}`, data);
  }

  /**
   * Standard PUT request
   */
  protected async put<T>(
    endpoint: string,
    data?: unknown,
    params?: QueryParams
  ): Promise<ApiResponse<T>> {
    const queryString = this.buildQueryString(params);
    return apiClient.put<T>(`${this.baseUrl}${endpoint}${queryString}`, data);
  }

  /**
   * Standard PATCH request
   */
  protected async patch<T>(
    endpoint: string,
    data?: unknown,
    params?: QueryParams
  ): Promise<ApiResponse<T>> {
    const queryString = this.buildQueryString(params);
    return apiClient.patch<T>(`${this.baseUrl}${endpoint}${queryString}`, data);
  }

  /**
   * Standard DELETE request
   */
  protected async delete<T>(
    endpoint: string,
    params?: QueryParams
  ): Promise<ApiResponse<T>> {
    const queryString = this.buildQueryString(params);
    return apiClient.delete<T>(`${this.baseUrl}${endpoint}${queryString}`);
  }

  /**
   * Handle paginated responses
   */
  protected processPaginatedResponse<T>(
    response: ApiResponse<T[] | { items?: T[]; data?: T[]; total?: number; count?: number }>,
    page: number = 1,
    limit: number = 10
  ): PaginatedResponse<T> {
    if (!response.data) {
      return {
        items: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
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
      items,
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Standard error handling
   */
  protected handleError(error: unknown): never {
    if (error instanceof Error) {
      throw new Error(`${this.serviceName} API Error: ${error.message}`);
    }
    throw new Error(`${this.serviceName} API Error: Unknown error occurred`);
  }

  /**
   * Check if response has error
   */
  protected checkError<T>(response: ApiResponse<T>): T {
    if (response.error) {
      throw new Error(response.error);
    }
    if (!response.data) {
      throw new Error('No data received from API');
    }
    return response.data;
  }

  /**
   * Standard CRUD operations for resources
   */
  
  /**
   * Get all resources with optional pagination and filtering
   */
  protected async getAll<T>(
    endpoint: string,
    params?: QueryParams
  ): Promise<PaginatedResponse<T>> {
    try {
      const response = await this.get<T[] | { items?: T[]; data?: T[]; total?: number; count?: number }>(
        endpoint,
        params
      );
      return this.processPaginatedResponse(response, params?.page, params?.limit);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get a single resource by ID
   */
  protected async getById<T>(endpoint: string, id: string): Promise<T> {
    try {
      const response = await this.get<T>(`${endpoint}/${id}`);
      return this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Create a new resource
   */
  protected async create<T>(endpoint: string, data: Partial<T>): Promise<T> {
    try {
      const response = await this.post<T>(endpoint, data);
      return this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Update an existing resource
   */
  protected async update<T>(
    endpoint: string,
    id: string,
    data: Partial<T>
  ): Promise<T> {
    try {
      const response = await this.put<T>(`${endpoint}/${id}`, data);
      return this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Partially update an existing resource
   */
  protected async partialUpdate<T>(
    endpoint: string,
    id: string,
    data: Partial<T>
  ): Promise<T> {
    try {
      const response = await this.patch<T>(`${endpoint}/${id}`, data);
      return this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Delete a resource
   */
  protected async remove(endpoint: string, id: string): Promise<void> {
    try {
      const response = await this.delete(`${endpoint}/${id}`);
      this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Batch operations
   */
  
  /**
   * Create multiple resources
   */
  protected async createBatch<T>(
    endpoint: string,
    items: Partial<T>[]
  ): Promise<T[]> {
    try {
      const response = await this.post<T[]>(`${endpoint}/batch`, { items });
      return this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Update multiple resources
   */
  protected async updateBatch<T>(
    endpoint: string,
    updates: Array<{ id: string; data: Partial<T> }>
  ): Promise<T[]> {
    try {
      const response = await this.put<T[]>(`${endpoint}/batch`, { updates });
      return this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Delete multiple resources
   */
  protected async removeBatch(endpoint: string, ids: string[]): Promise<void> {
    try {
      const response = await this.delete(`${endpoint}/batch`, { ids: ids.join(',') });
      this.checkError(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Health check
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await this.get('/health');
      return response.status === 200;
    } catch {
      return false;
    }
  }

  /**
   * Get service status
   */
  async getStatus(): Promise<{
    healthy: boolean;
    service: string;
    timestamp: string;
  }> {
    const healthy = await this.checkHealth();
    return {
      healthy,
      service: this.serviceName,
      timestamp: new Date().toISOString(),
    };
  }
}

export default BaseApiService;