import { useCallback, useEffect, useState } from 'react';
import { useAsyncState } from './useAsyncState';
import { usePagination, usePaginationParams } from './usePagination';
import apiClient from '@/lib/api/client';
import { ApiResponse } from '@/lib/api/types';

export interface UseApiResourceOptions<T> {
  endpoint: string;
  queryParams?: Record<string, string | number | boolean>;
  pagination?: {
    enabled: boolean;
    initialPage?: number;
    initialLimit?: number;
  };
  filters?: Record<string, string | number | boolean>;
  sorting?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  autoFetch?: boolean;
  cacheKey?: string;
  refetchInterval?: number;
}

export interface UseApiResourceReturn<T> {
  // Data state
  data: T[] | null;
  loading: boolean;
  error: string | null;
  
  // Pagination (if enabled)
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    setPage: (page: number) => void;
    setLimit: (limit: number) => void;
    nextPage: () => void;
    previousPage: () => void;
  } | null;
  
  // Actions
  refetch: () => Promise<void>;
  create: (data: Partial<T>) => Promise<T>;
  update: (id: string, data: Partial<T>) => Promise<T>;
  delete: (id: string) => Promise<void>;
  
  // Filters and sorting
  setFilters: (filters: Record<string, string | number | boolean>) => void;
  setSorting: (field: string, direction: 'asc' | 'desc') => void;
  
  // Utility
  reset: () => void;
}

/**
 * Unified API resource hook
 * Consolidates patterns from useAdminUsers, useDashboard, useOrganizations, etc.
 */
export const useApiResource = <T extends { id: string }>(
  options: UseApiResourceOptions<T>
): UseApiResourceReturn<T> => {
  const {
    endpoint,
    queryParams = {},
    pagination: paginationOptions,
    filters: initialFilters = {},
    sorting: initialSorting,
    autoFetch = true,
    cacheKey,
    refetchInterval,
  } = options;

  // State management
  const [state, stateActions] = useAsyncState<T[]>([]);
  const [paginationState, paginationActions] = usePagination({
    initialPage: paginationOptions?.initialPage,
    initialLimit: paginationOptions?.initialLimit,
  });
  const paginationParams = usePaginationParams(paginationState);

  // Filters and sorting state
  const [filters, setFilters] = useState<Record<string, string | number | boolean>>(initialFilters);
  const [sorting, setSorting] = useState<{ field: string; direction: 'asc' | 'desc' } | null>(
    initialSorting || null
  );

  // Build query parameters
  const buildParams = useCallback(() => {
    const params: Record<string, string | number | boolean> = { ...queryParams };
    
    // Add pagination params if enabled
    if (paginationOptions?.enabled) {
      params.page = paginationParams.page;
      params.limit = paginationParams.limit;
      params.offset = paginationParams.offset;
    }
    
    // Add filters
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params[key] = value;
        }
      });
    }
    
    // Add sorting
    if (sorting) {
      params.sortBy = sorting.field;
      params.sortOrder = sorting.direction;
    }
    
    return params;
  }, [queryParams, paginationOptions?.enabled, paginationParams, filters, sorting]);

  // Fetch data function
  const fetchData = useCallback(async () => {
    const params = buildParams();
    
    try {
      const response = await apiClient.get<T[]>(endpoint, params);
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      let data = response.data || [];
      
      // Handle paginated response format
      if (paginationOptions?.enabled && response.data && typeof response.data === 'object') {
        const paginatedResponse = response.data as {
          items?: T[];
          data?: T[];
          total?: number;
          count?: number;
        };
        if (paginatedResponse.items || paginatedResponse.data) {
          data = paginatedResponse.items || paginatedResponse.data || [];
          const total = paginatedResponse.total || paginatedResponse.count || data.length;
          paginationActions.setTotal(total);
        }
      }
      
      return data;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to fetch data');
    }
  }, [endpoint, buildParams, paginationOptions?.enabled, paginationActions]);

  // Refetch function
  const refetch = useCallback(async () => {
    await stateActions.execute(fetchData);
  }, [stateActions, fetchData]);

  // CRUD operations
  const create = useCallback(async (data: Partial<T>): Promise<T> => {
    const response = await apiClient.post<T>(endpoint, data);
    
    if (response.error) {
      throw new Error(response.error);
    }
    
    const newItem = response.data!;
    
    // Optimistically update local state
    stateActions.setData(state.data ? [newItem, ...state.data] : [newItem]);
    
    // Update pagination total
    if (paginationOptions?.enabled) {
      paginationActions.setTotal(paginationState.total + 1);
    }
    
    return newItem;
  }, [endpoint, stateActions, paginationOptions?.enabled, paginationActions, paginationState.total, state.data]);

  const update = useCallback(async (id: string, data: Partial<T>): Promise<T> => {
    const response = await apiClient.put<T>(`${endpoint}/${id}`, data);
    
    if (response.error) {
      throw new Error(response.error);
    }
    
    const updatedItem = response.data!;
    
    // Optimistically update local state
    stateActions.setData(
      state.data ? state.data.map(item => item.id === id ? updatedItem : item) : [updatedItem]
    );
    
    return updatedItem;
  }, [endpoint, stateActions, state.data]);

  const deleteItem = useCallback(async (id: string): Promise<void> => {
    const response = await apiClient.delete(`${endpoint}/${id}`);
    
    if (response.error) {
      throw new Error(response.error);
    }
    
    // Optimistically update local state
    stateActions.setData(state.data ? state.data.filter(item => item.id !== id) : null);
    
    // Update pagination total
    if (paginationOptions?.enabled) {
      paginationActions.setTotal(Math.max(0, paginationState.total - 1));
    }
  }, [endpoint, stateActions, paginationOptions?.enabled, paginationActions, paginationState.total, state.data]);

  // Filter and sorting actions
  const setFiltersAction = useCallback((newFilters: Record<string, string | number | boolean>) => {
    setFilters({ ...filters, ...newFilters });
    
    // Reset to first page when filters change
    if (paginationOptions?.enabled) {
      paginationActions.setPage(1);
    }
  }, [filters, paginationOptions?.enabled, paginationActions]);

  const setSortingAction = useCallback((field: string, direction: 'asc' | 'desc') => {
    setSorting({ field, direction });
  }, []);

  // Reset function
  const reset = useCallback(() => {
    stateActions.reset();
    paginationActions.reset();
    setFilters(initialFilters);
    setSorting(initialSorting || null);
  }, [stateActions, paginationActions, initialFilters, initialSorting]);

  // Auto-fetch effect
  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [autoFetch, refetch]);

  // Refetch when pagination, filters, or sorting change
  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [paginationState.page, paginationState.limit, filters, sorting, autoFetch, refetch]);

  // Auto-refetch interval
  useEffect(() => {
    if (refetchInterval && refetchInterval > 0) {
      const interval = setInterval(refetch, refetchInterval);
      return () => clearInterval(interval);
    }
  }, [refetchInterval, refetch]);

  // Return object
  return {
    // Data state
    data: state.data,
    loading: state.loading,
    error: state.error,
    
    // Pagination (if enabled)
    pagination: paginationOptions?.enabled ? {
      page: paginationState.page,
      limit: paginationState.limit,
      total: paginationState.total,
      totalPages: paginationState.totalPages,
      hasNextPage: paginationState.hasNextPage,
      hasPreviousPage: paginationState.hasPreviousPage,
      setPage: paginationActions.setPage,
      setLimit: paginationActions.setLimit,
      nextPage: paginationActions.nextPage,
      previousPage: paginationActions.previousPage,
    } : null,
    
    // Actions
    refetch,
    create,
    update,
    delete: deleteItem,
    
    // Filters and sorting
    setFilters: setFiltersAction,
    setSorting: setSortingAction,
    
    // Utility
    reset,
  };
};

export default useApiResource;