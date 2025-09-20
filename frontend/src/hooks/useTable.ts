import { useState, useCallback, useRef } from 'react';

export interface TableState<T> {
  data: T[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
  filters: Record<string, any>;
  sorter: {
    field?: string;
    order?: 'ascend' | 'descend';
  };
  searchParams: Record<string, any>;
}

export interface UseTableOptions<T> {
  initialPageSize?: number;
  initialFilters?: Record<string, any>;
  initialSorter?: {
    field?: string;
    order?: 'ascend' | 'descend';
  };
  onDataChange?: (data: T[]) => void;
  onPaginationChange?: (pagination: any) => void;
  onFiltersChange?: (filters: Record<string, any>) => void;
  onSorterChange?: (sorter: any) => void;
}

export interface UseTableReturn<T> {
  // 狀態
  tableState: TableState<T>;
  
  // 操作方法
  setData: (data: T[]) => void;
  setLoading: (loading: boolean) => void;
  setPagination: (pagination: Partial<TableState<T>['pagination']>) => void;
  setFilters: (filters: Record<string, any>) => void;
  setSorter: (sorter: Partial<TableState<T>['sorter']>) => void;
  setSearchParams: (params: Record<string, any>) => void;
  
  // 便捷方法
  refresh: () => void;
  reset: () => void;
  goToPage: (page: number) => void;
  changePageSize: (pageSize: number) => void;
  clearFilters: () => void;
  clearSorter: () => void;
  
  // 表格事件處理器
  handleTableChange: (pagination: any, filters: any, sorter: any) => void;
  handleSearch: (values: Record<string, any>) => void;
  handleReset: () => void;
}

export function useTable<T = any>(
  fetchData: (params: {
    page: number;
    pageSize: number;
    filters: Record<string, any>;
    sorter: any;
    searchParams: Record<string, any>;
  }) => Promise<{ data: T[]; total: number }>,
  options: UseTableOptions<T> = {}
): UseTableReturn<T> {
  const {
    initialPageSize = 10,
    initialFilters = {},
    initialSorter = {},
    onDataChange,
    onPaginationChange,
    onFiltersChange,
    onSorterChange
  } = options;

  const [tableState, setTableState] = useState<TableState<T>>({
    data: [],
    loading: false,
    pagination: {
      current: 1,
      pageSize: initialPageSize,
      total: 0
    },
    filters: initialFilters,
    sorter: initialSorter,
    searchParams: {}
  });

  // 更新表格狀態
  const setData = useCallback((data: T[]) => {
    setTableState(prev => ({ ...prev, data }));
    onDataChange?.(data);
  }, [onDataChange]);

  const setLoading = useCallback((loading: boolean) => {
    setTableState(prev => ({ ...prev, loading }));
  }, []);

  const setPagination = useCallback((pagination: Partial<TableState<T>['pagination']>) => {
    setTableState(prev => ({
      ...prev,
      pagination: { ...prev.pagination, ...pagination }
    }));
    onPaginationChange?.(pagination);
  }, [onPaginationChange]);

  const setFilters = useCallback((filters: Record<string, any>) => {
    setTableState(prev => ({ ...prev, filters }));
    onFiltersChange?.(filters);
  }, [onFiltersChange]);

  const setSorter = useCallback((sorter: Partial<TableState<T>['sorter']>) => {
    setTableState(prev => ({ ...prev, sorter }));
    onSorterChange?.(sorter);
  }, [onSorterChange]);

  const setSearchParams = useCallback((searchParams: Record<string, any>) => {
    setTableState(prev => ({ ...prev, searchParams }));
  }, []);

  // 刷新數據
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchData({
        page: tableState.pagination.current,
        pageSize: tableState.pagination.pageSize,
        filters: tableState.filters,
        sorter: tableState.sorter,
        searchParams: tableState.searchParams
      });
      
      if (result && result.data) {
        setData(result.data);
        setPagination({ total: result.total });
      }
    } catch (error) {
      console.error('Failed to refresh data:', error);
      // 設置空數據以避免錯誤
      setData([]);
      setPagination({ total: 0 });
    } finally {
      setLoading(false);
    }
  }, [fetchData, setData, setPagination, setLoading, tableState.pagination, tableState.filters, tableState.sorter, tableState.searchParams]);

  // 重置到初始狀態
  const reset = useCallback(() => {
    setTableState({
      data: [],
      loading: false,
      pagination: {
        current: 1,
        pageSize: initialPageSize,
        total: 0
      },
      filters: initialFilters,
      sorter: initialSorter,
      searchParams: {}
    });
  }, [initialPageSize, initialFilters, initialSorter]);

  // 跳轉到指定頁面
  const goToPage = useCallback((page: number) => {
    setPagination({ current: page });
  }, [setPagination]);

  // 改變頁面大小
  const changePageSize = useCallback((pageSize: number) => {
    setPagination({ pageSize, current: 1 });
  }, [setPagination]);

  // 清除篩選器
  const clearFilters = useCallback(() => {
    setFilters({});
  }, [setFilters]);

  // 清除排序
  const clearSorter = useCallback(() => {
    setSorter({});
  }, [setSorter]);

  // 處理表格變化（分頁、篩選、排序）
  const handleTableChange = useCallback((pagination: any, filters: any, sorter: any) => {
    const newPagination = {
      current: pagination.current || 1,
      pageSize: pagination.pageSize || tableState.pagination.pageSize
    };
    
    const newFilters = Object.keys(filters).reduce((acc, key) => {
      if (filters[key] && filters[key].length > 0) {
        acc[key] = filters[key];
      }
      return acc;
    }, {} as Record<string, any>);
    
    const newSorter = sorter.field ? {
      field: sorter.field,
      order: sorter.order
    } : {};
    
    setPagination(newPagination);
    setFilters(newFilters);
    setSorter(newSorter);
    
    // 移除會導致無限循環的 refresh 調用
  }, [tableState.pagination.pageSize, setPagination, setFilters, setSorter]);

  // 處理搜索
  const handleSearch = useCallback((values: Record<string, any>) => {
    setSearchParams(values);
    setPagination({ current: 1 }); // 重置到第一頁
    // 當搜索變化時，手動觸發數據加載
    setTimeout(() => {
      refresh();
    }, 0);
  }, [setSearchParams, setPagination, refresh]);

  // 處理重置
  const handleReset = useCallback(() => {
    setSearchParams({});
    setFilters({});
    setSorter({});
    setPagination({ current: 1 });
    // 當重置變化時，手動觸發數據加載
    setTimeout(() => {
      refresh();
    }, 0);
  }, [setSearchParams, setFilters, setSorter, setPagination, refresh]);

  return {
    tableState,
    setData,
    setLoading,
    setPagination,
    setFilters,
    setSorter,
    setSearchParams,
    refresh,
    reset,
    goToPage,
    changePageSize,
    clearFilters,
    clearSorter,
    handleTableChange,
    handleSearch,
    handleReset
  };
}

export default useTable;
