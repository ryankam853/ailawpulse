import { useState, useMemo, useCallback } from 'react';

interface UseSearchOptions<T> {
  searchFields?: (keyof T)[];
  caseSensitive?: boolean;
  debounceMs?: number;
}

interface UseSearchReturn<T> {
  searchQuery: string;
  filteredData: T[];
  handleSearch: (query: string) => void;
  clearSearch: () => void;
  setSearchQuery: (query: string) => void;
}

export function useSearch<T extends Record<string, any>>(
  data: T[],
  options: UseSearchOptions<T> = {}
): UseSearchReturn<T> {
  const {
    searchFields = [],
    caseSensitive = false,
    debounceMs = 300,
  } = options;

  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) {
      return data;
    }

    const query = caseSensitive ? searchQuery : searchQuery.toLowerCase();

    return data.filter((item) => {
      // 如果沒有指定搜索字段，則搜索所有字符串字段
      if (searchFields.length === 0) {
        return Object.values(item as Record<string, any>).some((value) => {
          if (typeof value === 'string') {
            const fieldValue = caseSensitive ? value : value.toLowerCase();
            return fieldValue.includes(query);
          }
          return false;
        });
      }

      // 搜索指定字段
      return searchFields.some((field) => {
        const value = item[field];
        if (typeof value === 'string') {
          const fieldValue = caseSensitive ? value : value.toLowerCase();
          return fieldValue.includes(query);
        }
        return false;
      });
    });
  }, [data, searchQuery, searchFields, caseSensitive]);

  return {
    searchQuery,
    filteredData,
    handleSearch,
    clearSearch,
    setSearchQuery,
  };
}
