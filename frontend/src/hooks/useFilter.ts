import { useState, useEffect, useCallback, useMemo } from 'react';

export type FilterOperator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'contains' | 'startsWith' | 'endsWith' | 'between' | 'isNull' | 'isNotNull';

export interface FilterCondition {
  field: string;
  operator: FilterOperator;
  value: any;
  value2?: any; // 用於 between 操作符
}

export interface FilterGroup {
  id: string;
  name: string;
  conditions: FilterCondition[];
  operator: 'AND' | 'OR';
  isActive: boolean;
}

export interface FilterConfig {
  fields: Array<{
    key: string;
    label: string;
    type: 'string' | 'number' | 'date' | 'boolean' | 'select' | 'array';
    operators: FilterOperator[];
    options?: Array<{ label: string; value: any }>;
    defaultValue?: any;
  }>;
  defaultOperator?: FilterOperator;
  allowNestedGroups?: boolean;
  maxConditions?: number;
}

export interface UseFilterOptions<T = any> {
  data?: T[];
  config?: FilterConfig;
  initialFilters?: FilterGroup[];
  onFilterChange?: (filteredData: T[], activeFilters: FilterGroup[]) => void;
  persistState?: boolean;
  storageKey?: string;
}

export interface UseFilterReturn<T = any> {
  // 狀態
  filterGroups: FilterGroup[];
  filteredData: T[];
  isFiltering: boolean;
  hasActiveFilters: boolean;
  totalFiltered: number;
  
  // 篩選組管理
  addFilterGroup: (group: Omit<FilterGroup, 'id'>) => void;
  updateFilterGroup: (id: string, updates: Partial<FilterGroup>) => void;
  removeFilterGroup: (id: string) => void;
  toggleFilterGroup: (id: string) => void;
  
  // 條件管理
  addCondition: (groupId: string, condition: FilterCondition) => void;
  updateCondition: (groupId: string, conditionIndex: number, updates: Partial<FilterCondition>) => void;
  removeCondition: (groupId: string, conditionIndex: number) => void;
  
  // 篩選操作
  applyFilters: () => void;
  clearFilters: () => void;
  resetFilters: () => void;
  
  // 結果處理
  getFilteredResults: () => T[];
  getFilterStats: () => { totalGroups: number; activeGroups: number; totalConditions: number };
  exportFilters: () => string;
  importFilters: (filtersJson: string) => void;
  
  // 工具方法
  isConditionValid: (condition: FilterCondition) => boolean;
  getFieldOperators: (fieldKey: string) => FilterOperator[];
  getFieldConfig: (fieldKey: string) => FilterConfig['fields'][0] | undefined;
}

export function useFilter<T = any>(options: UseFilterOptions<T> = {}): UseFilterReturn<T> {
  const {
    data = [],
    config = { fields: [] },
    initialFilters = [],
    onFilterChange,
    persistState = false,
    storageKey = 'filter-state'
  } = options;

  const [filterGroups, setFilterGroups] = useState<FilterGroup[]>(initialFilters);
  const [filteredData, setFilteredData] = useState<T[]>(data);
  const [isFiltering, setIsFiltering] = useState(false);

  // 從 localStorage 讀取篩選狀態
  useEffect(() => {
    if (persistState) {
      try {
        const storedFilters = localStorage.getItem(storageKey);
        if (storedFilters) {
          const parsedFilters = JSON.parse(storedFilters);
          setFilterGroups(parsedFilters);
        }
      } catch (error) {
        console.warn('Failed to load filter state from storage:', error);
      }
    }
  }, [persistState, storageKey]);

  // 保存篩選狀態到 localStorage
  useEffect(() => {
    if (persistState) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(filterGroups));
      } catch (error) {
        console.warn('Failed to save filter state to storage:', error);
      }
    }
  }, [filterGroups, persistState, storageKey]);

  // 應用篩選邏輯
  const applyFiltersLogic = useCallback((dataToFilter: T[], filters: FilterGroup[]): T[] => {
    const activeFilters = filters.filter(group => group.isActive && group.conditions.length > 0);
    
    if (activeFilters.length === 0) {
      return dataToFilter;
    }

    return dataToFilter.filter(item => {
      return activeFilters.every(group => {
        if (group.operator === 'AND') {
          return group.conditions.every(condition => evaluateCondition(item, condition));
        } else {
          return group.conditions.some(condition => evaluateCondition(item, condition));
        }
      });
    });
  }, []);

  // 評估單個條件
  const evaluateCondition = useCallback((item: T, condition: FilterCondition): boolean => {
    const itemValue = (item as any)[condition.field];
    const { operator, value, value2 } = condition;

    switch (operator) {
      case 'eq':
        return itemValue === value;
      case 'ne':
        return itemValue !== value;
      case 'gt':
        return itemValue > value;
      case 'gte':
        return itemValue >= value;
      case 'lt':
        return itemValue < value;
      case 'lte':
        return itemValue <= value;
      case 'in':
        return Array.isArray(value) && value.includes(itemValue);
      case 'nin':
        return Array.isArray(value) && !value.includes(itemValue);
      case 'contains':
        return String(itemValue).toLowerCase().includes(String(value).toLowerCase());
      case 'startsWith':
        return String(itemValue).toLowerCase().startsWith(String(value).toLowerCase());
      case 'endsWith':
        return String(itemValue).toLowerCase().endsWith(String(value).toLowerCase());
      case 'between':
        return itemValue >= value && itemValue <= value2;
      case 'isNull':
        return itemValue === null || itemValue === undefined;
      case 'isNotNull':
        return itemValue !== null && itemValue !== undefined;
      default:
        return true;
    }
  }, []);

  // 更新篩選結果
  useEffect(() => {
    setIsFiltering(true);
    
    const timer = setTimeout(() => {
      const filtered = applyFiltersLogic(data, filterGroups);
      setFilteredData(filtered);
      setIsFiltering(false);
      onFilterChange?.(filtered, filterGroups.filter(g => g.isActive));
    }, 100);

    return () => clearTimeout(timer);
  }, [data, filterGroups, applyFiltersLogic, onFilterChange]);

  // 添加篩選組
  const addFilterGroup = useCallback((group: Omit<FilterGroup, 'id'>) => {
    const newGroup: FilterGroup = {
      ...group,
      id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    setFilterGroups(prev => [...prev, newGroup]);
  }, []);

  // 更新篩選組
  const updateFilterGroup = useCallback((id: string, updates: Partial<FilterGroup>) => {
    setFilterGroups(prev => prev.map(group => 
      group.id === id ? { ...group, ...updates } : group
    ));
  }, []);

  // 移除篩選組
  const removeFilterGroup = useCallback((id: string) => {
    setFilterGroups(prev => prev.filter(group => group.id !== id));
  }, []);

  // 切換篩選組狀態
  const toggleFilterGroup = useCallback((id: string) => {
    setFilterGroups(prev => prev.map(group => 
      group.id === id ? { ...group, isActive: !group.isActive } : group
    ));
  }, []);

  // 添加條件
  const addCondition = useCallback((groupId: string, condition: FilterCondition) => {
    setFilterGroups(prev => prev.map(group => 
      group.id === groupId 
        ? { ...group, conditions: [...group.conditions, condition] }
        : group
    ));
  }, []);

  // 更新條件
  const updateCondition = useCallback((groupId: string, conditionIndex: number, updates: Partial<FilterCondition>) => {
    setFilterGroups(prev => prev.map(group => 
      group.id === groupId 
        ? {
            ...group,
            conditions: group.conditions.map((condition, index) => 
              index === conditionIndex ? { ...condition, ...updates } : condition
            )
          }
        : group
    ));
  }, []);

  // 移除條件
  const removeCondition = useCallback((groupId: string, conditionIndex: number) => {
    setFilterGroups(prev => prev.map(group => 
      group.id === groupId 
        ? {
            ...group,
            conditions: group.conditions.filter((_, index) => index !== conditionIndex)
          }
        : group
    ));
  }, []);

  // 應用篩選
  const applyFilters = useCallback(() => {
    // 篩選邏輯已在 useEffect 中自動執行
  }, []);

  // 清除篩選
  const clearFilters = useCallback(() => {
    setFilterGroups(prev => prev.map(group => ({ ...group, isActive: false })));
  }, []);

  // 重置篩選
  const resetFilters = useCallback(() => {
    setFilterGroups([]);
  }, []);

  // 獲取篩選結果
  const getFilteredResults = useCallback((): T[] => {
    return filteredData;
  }, [filteredData]);

  // 獲取篩選統計
  const getFilterStats = useCallback(() => ({
    totalGroups: filterGroups.length,
    activeGroups: filterGroups.filter(g => g.isActive).length,
    totalConditions: filterGroups.reduce((sum, group) => sum + group.conditions.length, 0)
  }), [filterGroups]);

  // 導出篩選
  const exportFilters = useCallback((): string => {
    return JSON.stringify(filterGroups, null, 2);
  }, [filterGroups]);

  // 導入篩選
  const importFilters = useCallback((filtersJson: string) => {
    try {
      const parsedFilters = JSON.parse(filtersJson);
      if (Array.isArray(parsedFilters)) {
        setFilterGroups(parsedFilters);
      }
    } catch (error) {
      console.error('Failed to import filters:', error);
    }
  }, []);

  // 檢查條件是否有效
  const isConditionValid = useCallback((condition: FilterCondition): boolean => {
    if (!condition.field || !condition.operator) {
      return false;
    }
    
    const fieldConfig = getFieldConfig(condition.field);
    if (!fieldConfig) {
      return false;
    }
    
    if (!fieldConfig.operators.includes(condition.operator)) {
      return false;
    }
    
    if (condition.operator === 'between' && (condition.value === undefined || condition.value2 === undefined)) {
      return false;
    }
    
    return true;
  }, []);

  // 獲取字段操作符
  const getFieldOperators = useCallback((fieldKey: string): FilterOperator[] => {
    const fieldConfig = getFieldConfig(fieldKey);
    return fieldConfig?.operators || [];
  }, []);

  // 獲取字段配置
  const getFieldConfig = useCallback((fieldKey: string) => {
    return config.fields.find(field => field.key === fieldKey);
  }, [config.fields]);

  // 計算值
  const hasActiveFilters = filterGroups.some(group => group.isActive && group.conditions.length > 0);
  const totalFiltered = filteredData.length;

  return {
    filterGroups,
    filteredData,
    isFiltering,
    hasActiveFilters,
    totalFiltered,
    addFilterGroup,
    updateFilterGroup,
    removeFilterGroup,
    toggleFilterGroup,
    addCondition,
    updateCondition,
    removeCondition,
    applyFilters,
    clearFilters,
    resetFilters,
    getFilteredResults,
    getFilterStats,
    exportFilters,
    importFilters,
    isConditionValid,
    getFieldOperators,
    getFieldConfig
  };
}

export default useFilter;
