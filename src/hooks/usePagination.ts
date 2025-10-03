import { useState, useCallback, useMemo } from 'react';

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startIndex: number;
  endIndex: number;
}

export interface PaginationActions {
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  setTotal: (total: number) => void;
  nextPage: () => void;
  previousPage: () => void;
  goToPage: (page: number) => void;
  goToFirstPage: () => void;
  goToLastPage: () => void;
  reset: () => void;
}

export interface UsePaginationOptions {
  initialPage?: number;
  initialLimit?: number;
  initialTotal?: number;
}

export type UsePaginationReturn = [PaginationState, PaginationActions];

/**
 * Unified pagination hook
 * Standardizes pagination logic across all paginated components
 */
export const usePagination = (options: UsePaginationOptions = {}): UsePaginationReturn => {
  const {
    initialPage = 1,
    initialLimit = 10,
    initialTotal = 0,
  } = options;

  const [page, setPageState] = useState(initialPage);
  const [limit, setLimitState] = useState(initialLimit);
  const [total, setTotalState] = useState(initialTotal);

  const paginationState = useMemo((): PaginationState => {
    const totalPages = Math.ceil(total / limit) || 1;
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;
    const startIndex = (page - 1) * limit + 1;
    const endIndex = Math.min(page * limit, total);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage,
      hasPreviousPage,
      startIndex,
      endIndex,
    };
  }, [page, limit, total]);

  const setPage = useCallback((newPage: number) => {
    const totalPages = Math.ceil(total / limit) || 1;
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    setPageState(validPage);
  }, [total, limit]);

  const setLimit = useCallback((newLimit: number) => {
    const validLimit = Math.max(1, newLimit);
    setLimitState(validLimit);
    
    // Adjust page to maintain roughly the same position
    const currentFirstItem = (page - 1) * limit + 1;
    const newPage = Math.ceil(currentFirstItem / validLimit);
    setPage(newPage);
  }, [page, limit, setPage]);

  const setTotal = useCallback((newTotal: number) => {
    const validTotal = Math.max(0, newTotal);
    setTotalState(validTotal);
    
    // Adjust page if current page is beyond new total pages
    const newTotalPages = Math.ceil(validTotal / limit) || 1;
    if (page > newTotalPages) {
      setPageState(newTotalPages);
    }
  }, [page, limit]);

  const nextPage = useCallback(() => {
    if (paginationState.hasNextPage) {
      setPage(page + 1);
    }
  }, [page, paginationState.hasNextPage, setPage]);

  const previousPage = useCallback(() => {
    if (paginationState.hasPreviousPage) {
      setPage(page - 1);
    }
  }, [page, paginationState.hasPreviousPage, setPage]);

  const goToPage = useCallback((targetPage: number) => {
    setPage(targetPage);
  }, [setPage]);

  const goToFirstPage = useCallback(() => {
    setPage(1);
  }, [setPage]);

  const goToLastPage = useCallback(() => {
    setPage(paginationState.totalPages);
  }, [paginationState.totalPages, setPage]);

  const reset = useCallback(() => {
    setPageState(initialPage);
    setLimitState(initialLimit);
    setTotalState(initialTotal);
  }, [initialPage, initialLimit, initialTotal]);

  const actions: PaginationActions = {
    setPage,
    setLimit,
    setTotal,
    nextPage,
    previousPage,
    goToPage,
    goToFirstPage,
    goToLastPage,
    reset,
  };

  return [paginationState, actions];
};

/**
 * Hook for pagination parameters that can be passed to API calls
 */
export const usePaginationParams = (pagination: PaginationState) => {
  return useMemo(() => ({
    page: pagination.page,
    limit: pagination.limit,
    offset: (pagination.page - 1) * pagination.limit,
  }), [pagination.page, pagination.limit]);
};

export default usePagination;