import { useState, useCallback } from 'react';

interface PaginationState {
  current: number;
  pageSize: number;
  total: number;
}

interface UsePaginationOptions {
  initialCurrent?: number;
  initialPageSize?: number;
  initialTotal?: number;
}

interface UsePaginationReturn {
  pagination: PaginationState;
  setCurrent: (current: number) => void;
  setPageSize: (pageSize: number) => void;
  setTotal: (total: number) => void;
  handlePageChange: (page: number, pageSize?: number) => void;
  resetToFirstPage: () => void;
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  totalPages: number;
}

export function usePagination(options: UsePaginationOptions = {}): UsePaginationReturn {
  const {
    initialCurrent = 1,
    initialPageSize = 10,
    initialTotal = 0,
  } = options;

  const [pagination, setPagination] = useState<PaginationState>({
    current: initialCurrent,
    pageSize: initialPageSize,
    total: initialTotal,
  });

  const setCurrent = useCallback((current: number) => {
    setPagination(prev => ({ ...prev, current }));
  }, []);

  const setPageSize = useCallback((pageSize: number) => {
    setPagination(prev => ({ ...prev, pageSize, current: 1 }));
  }, []);

  const setTotal = useCallback((total: number) => {
    setPagination(prev => ({ ...prev, total }));
  }, []);

  const handlePageChange = useCallback((page: number, pageSize?: number) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize || prev.pageSize,
    }));
  }, []);

  const resetToFirstPage = useCallback(() => {
    setPagination(prev => ({ ...prev, current: 1 }));
  }, []);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= Math.ceil(pagination.total / pagination.pageSize)) {
      setPagination(prev => ({ ...prev, current: page }));
    }
  }, [pagination.total, pagination.pageSize]);

  const nextPage = useCallback(() => {
    if (pagination.current < Math.ceil(pagination.total / pagination.pageSize)) {
      setPagination(prev => ({ ...prev, current: prev.current + 1 }));
    }
  }, [pagination.current, pagination.total, pagination.pageSize]);

  const prevPage = useCallback(() => {
    if (pagination.current > 1) {
      setPagination(prev => ({ ...prev, current: prev.current - 1 }));
    }
  }, [pagination.current]);

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);
  const hasNextPage = pagination.current < totalPages;
  const hasPrevPage = pagination.current > 1;

  return {
    pagination,
    setCurrent,
    setPageSize,
    setTotal,
    handlePageChange,
    resetToFirstPage,
    goToPage,
    nextPage,
    prevPage,
    hasNextPage,
    hasPrevPage,
    totalPages,
  };
}
