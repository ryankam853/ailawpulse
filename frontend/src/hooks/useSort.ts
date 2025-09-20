import { useState, useEffect, useCallback, useMemo } from 'react';

export type SortDirection = 'asc' | 'desc' | null;

export interface SortField {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'custom';
  sortable: boolean;
  customSort?: (a: any, b: any, direction: 'asc' | 'desc') => number;
  transform?: (value: any) => any;
}

export interface SortConfig {
  fields: SortField[];
  defaultSort?: { key: string; direction: SortDirection };
  allowMultiSort?: boolean;
  maxSortFields?: number;
  caseSensitive?: boolean;
}

export interface SortState {
  key: string;
  direction: SortDirection;
  priority: number;
}

export interface UseSortOptions<T = any> {
  data?: T[];
  config?: SortConfig;
  initialSort?: SortState[];
  onSortChange?: (sortedData: T[], sortState: SortState[]) => void;
  persistState?: boolean;
  storageKey?: string;
}

export interface UseSortReturn<T = any> {
  // 狀態
  sortState: SortState[];
  sortedData: T[];
  isSorting: boolean;
  hasActiveSort: boolean;
  
  // 排序方法
  sortBy: (key: string, direction?: SortDirection) => void;
  addSort: (key: string, direction?: SortDirection) => void;
  removeSort: (key: string) => void;
  updateSort: (key: string, updates: Partial<SortState>) => void;
  clearSort: () => void;
  resetSort: () => void;
  
  // 排序邏輯
  applySort: () => void;
  toggleSort: (key: string) => void;
  cycleSort: (key: string) => void;
  
  // 結果處理
  getSortedResults: () => T[];
  getSortStats: () => { totalFields: number; activeFields: number };
  exportSortState: () => string;
  importSortState: (sortJson: string) => void;
  
  // 工具方法
  isFieldSorted: (key: string) => boolean;
  getFieldSortDirection: (key: string) => SortDirection;
  getFieldSortPriority: (key: string) => number;
  getFieldConfig: (key: string) => SortField | undefined;
}

export function useSort<T = any>(options: UseSortOptions<T> = {}): UseSortReturn<T> {
  const {
    data = [],
    config = { fields: [] },
    initialSort = [],
    onSortChange,
    persistState = false,
    storageKey = 'sort-state'
  } = options;

  const [sortState, setSortState] = useState<SortState[]>(initialSort);
  const [sortedData, setSortedData] = useState<T[]>(data);
  const [isSorting, setIsSorting] = useState(false);

  // 從 localStorage 讀取排序狀態
  useEffect(() => {
    if (persistState) {
      try {
        const storedSort = localStorage.getItem(storageKey);
        if (storedSort) {
          const parsedSort = JSON.parse(storedSort);
          setSortState(parsedSort);
        }
      } catch (error) {
        console.warn('Failed to load sort state from storage:', error);
      }
    }
  }, [persistState, storageKey]);

  // 保存排序狀態到 localStorage
  useEffect(() => {
    if (persistState) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(sortState));
      } catch (error) {
        console.warn('Failed to save sort state to storage:', error);
      }
    }
  }, [sortState, persistState, storageKey]);

  // 應用排序邏輯
  const applySortLogic = useCallback((dataToSort: T[], sort: SortState[]): T[] => {
    const activeSorts = sort.filter(s => s.direction !== null).sort((a, b) => a.priority - b.priority);
    
    if (activeSorts.length === 0) {
      return [...dataToSort];
    }

    return [...dataToSort].sort((a, b) => {
      for (const sortItem of activeSorts) {
        const { key, direction } = sortItem;
        const fieldConfig = config.fields.find(field => field.key === key);
        
        if (!fieldConfig || !fieldConfig.sortable) {
          continue;
        }

        let aValue = (a as any)[key];
        let bValue = (b as any)[key];

        // 應用轉換函數
        if (fieldConfig.transform) {
          aValue = fieldConfig.transform(aValue);
          bValue = fieldConfig.transform(bValue);
        }

        // 處理 null/undefined 值
        if (aValue === null || aValue === undefined) aValue = '';
        if (bValue === null || bValue === undefined) bValue = '';

        let comparison = 0;

        // 使用自定義排序函數
        if (fieldConfig.customSort) {
          comparison = fieldConfig.customSort(aValue, bValue, direction!);
        } else {
          // 根據字段類型進行排序
          switch (fieldConfig.type) {
            case 'string':
              if (!config.caseSensitive) {
                aValue = String(aValue).toLowerCase();
                bValue = String(bValue).toLowerCase();
              }
              comparison = String(aValue).localeCompare(String(bValue));
              break;
            case 'number':
              comparison = Number(aValue) - Number(bValue);
              break;
            case 'date':
              comparison = new Date(aValue).getTime() - new Date(bValue).getTime();
              break;
            case 'boolean':
              comparison = Number(aValue) - Number(bValue);
              break;
            default:
              comparison = String(aValue).localeCompare(String(bValue));
          }
        }

        // 如果降序，反轉比較結果
        if (direction === 'desc') {
          comparison = -comparison;
        }

        // 如果比較結果不為 0，返回結果
        if (comparison !== 0) {
          return comparison;
        }
      }
      
      return 0;
    });
  }, [config.fields, config.caseSensitive]);

  // 更新排序結果
  useEffect(() => {
    setIsSorting(true);
    
    const timer = setTimeout(() => {
      const sorted = applySortLogic(data, sortState);
      setSortedData(sorted);
      setIsSorting(false);
      onSortChange?.(sorted, sortState.filter(s => s.direction !== null));
    }, 100);

    return () => clearTimeout(timer);
  }, [data, sortState, applySortLogic, onSortChange]);

  // 按字段排序
  const sortBy = useCallback((key: string, direction: SortDirection = 'asc') => {
    if (!config.allowMultiSort) {
      // 單一排序模式
      setSortState([{ key, direction, priority: 0 }]);
    } else {
      // 多排序模式
      const existingIndex = sortState.findIndex(s => s.key === key);
      if (existingIndex >= 0) {
        // 更新現有排序
        setSortState(prev => prev.map((item, index) => 
          index === existingIndex ? { ...item, direction } : item
        ));
      } else {
        // 添加新排序
        const maxPriority = Math.max(...sortState.map(s => s.priority), -1);
        setSortState(prev => [...prev, { key, direction, priority: maxPriority + 1 }]);
      }
    }
  }, [config.allowMultiSort, sortState]);

  // 添加排序
  const addSort = useCallback((key: string, direction: SortDirection = 'asc') => {
    if (!config.allowMultiSort) {
      sortBy(key, direction);
      return;
    }

    const maxPriority = Math.max(...sortState.map(s => s.priority), -1);
    const newSort: SortState = { key, direction, priority: maxPriority + 1 };
    
    setSortState(prev => [...prev, newSort]);
  }, [config.allowMultiSort, sortState, sortBy]);

  // 移除排序
  const removeSort = useCallback((key: string) => {
    setSortState(prev => prev.filter(s => s.key !== key));
  }, []);

  // 更新排序
  const updateSort = useCallback((key: string, updates: Partial<SortState>) => {
    setSortState(prev => prev.map(s => 
      s.key === key ? { ...s, ...updates } : s
    ));
  }, []);

  // 清除排序
  const clearSort = useCallback(() => {
    setSortState(prev => prev.map(s => ({ ...s, direction: null })));
  }, []);

  // 重置排序
  const resetSort = useCallback(() => {
    if (config.defaultSort) {
      setSortState([{ 
        key: config.defaultSort.key, 
        direction: config.defaultSort.direction, 
        priority: 0 
      }]);
    } else {
      setSortState([]);
    }
  }, [config.defaultSort]);

  // 應用排序
  const applySort = useCallback(() => {
    // 排序邏輯已在 useEffect 中自動執行
  }, []);

  // 切換排序
  const toggleSort = useCallback((key: string) => {
    const currentSort = sortState.find(s => s.key === key);
    if (!currentSort) {
      sortBy(key, 'asc');
    } else if (currentSort.direction === 'asc') {
      updateSort(key, { direction: 'desc' });
    } else if (currentSort.direction === 'desc') {
      removeSort(key);
    }
  }, [sortState, sortBy, updateSort, removeSort]);

  // 循環排序
  const cycleSort = useCallback((key: string) => {
    const currentSort = sortState.find(s => s.key === key);
    if (!currentSort || currentSort.direction === null) {
      sortBy(key, 'asc');
    } else if (currentSort.direction === 'asc') {
      updateSort(key, { direction: 'desc' });
    } else if (currentSort.direction === 'desc') {
      updateSort(key, { direction: null });
    }
  }, [sortState, sortBy, updateSort]);

  // 獲取排序結果
  const getSortedResults = useCallback((): T[] => {
    return sortedData;
  }, [sortedData]);

  // 獲取排序統計
  const getSortStats = useCallback(() => ({
    totalFields: sortState.length,
    activeFields: sortState.filter(s => s.direction !== null).length
  }), [sortState]);

  // 導出排序狀態
  const exportSortState = useCallback((): string => {
    return JSON.stringify(sortState, null, 2);
  }, [sortState]);

  // 導入排序狀態
  const importSortState = useCallback((sortJson: string) => {
    try {
      const parsedSort = JSON.parse(sortJson);
      if (Array.isArray(parsedSort)) {
        setSortState(parsedSort);
      }
    } catch (error) {
      console.error('Failed to import sort state:', error);
    }
  }, []);

  // 檢查字段是否已排序
  const isFieldSorted = useCallback((key: string): boolean => {
    return sortState.some(s => s.key === key && s.direction !== null);
  }, [sortState]);

  // 獲取字段排序方向
  const getFieldSortDirection = useCallback((key: string): SortDirection => {
    const sort = sortState.find(s => s.key === key);
    return sort?.direction || null;
  }, [sortState]);

  // 獲取字段排序優先級
  const getFieldSortPriority = useCallback((key: string): number => {
    const sort = sortState.find(s => s.key === key);
    return sort?.priority || -1;
  }, [sortState]);

  // 獲取字段配置
  const getFieldConfig = useCallback((key: string) => {
    return config.fields.find(field => field.key === key);
  }, [config.fields]);

  // 計算值
  const hasActiveSort = sortState.some(s => s.direction !== null);

  return {
    sortState,
    sortedData,
    isSorting,
    hasActiveSort,
    sortBy,
    addSort,
    removeSort,
    updateSort,
    clearSort,
    resetSort,
    applySort,
    toggleSort,
    cycleSort,
    getSortedResults,
    getSortStats,
    exportSortState,
    importSortState,
    isFieldSorted,
    getFieldSortDirection,
    getFieldSortPriority,
    getFieldConfig
  };
}

export default useSort;
