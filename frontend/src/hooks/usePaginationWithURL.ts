import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

interface PaginationState {
  current: number;
  pageSize: number;
  total: number;
}

interface UsePaginationWithURLOptions {
  defaultPageSize?: number;
  defaultPage?: number;
}

export const usePaginationWithURL = (options: UsePaginationWithURLOptions = {}) => {
  const { defaultPageSize = 10, defaultPage = 1 } = options;
  const [searchParams, setSearchParams] = useSearchParams();

  // 從 URL 參數初始化分頁狀態
  const initialPage = parseInt(searchParams.get('page') || defaultPage.toString());
  const initialPageSize = parseInt(searchParams.get('pageSize') || defaultPageSize.toString());

  const [pagination, setPagination] = useState<PaginationState>({
    current: initialPage,
    pageSize: initialPageSize,
    total: 0
  });

  // 更新 URL 參數
  const updateURLParams = useCallback((newParams: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams);
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value !== null && value !== '') {
        params.set(key, value.toString());
      } else {
        params.delete(key);
      }
    });
    
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  // 處理分頁變化
  const handlePageChange = useCallback((page: number, pageSize?: number) => {
    const newPagination = {
      current: page,
      pageSize: pageSize || pagination.pageSize,
      total: pagination.total
    };
    
    setPagination(newPagination);
    
    // 更新 URL 參數
    updateURLParams({
      page: page,
      pageSize: pageSize || pagination.pageSize
    });
  }, [pagination.pageSize, pagination.total, updateURLParams]);

  // 重置分頁到第一頁
  const resetToFirstPage = useCallback(() => {
    handlePageChange(1, pagination.pageSize);
  }, [handlePageChange, pagination.pageSize]);

  // 設置總數
  const setTotal = useCallback((total: number) => {
    setPagination(prev => ({ ...prev, total }));
  }, []);

  // 監聽 URL 變化
  useEffect(() => {
    const page = parseInt(searchParams.get('page') || defaultPage.toString());
    const pageSize = parseInt(searchParams.get('pageSize') || defaultPageSize.toString());
    
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize,
      total: prev.total // 保持 total 值不變
    }));
  }, [searchParams, defaultPage, defaultPageSize]);

  return {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  };
}; 