import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseLocalStorageOptions<T> {
  defaultValue?: T;
  serializer?: (value: T) => string;
  deserializer?: (value: string) => T;
  onError?: (error: Error) => void;
}

export interface UseLocalStorageReturn<T> {
  // 狀態
  value: T | undefined;
  loading: boolean;
  error: Error | null;
  
  // 操作方法
  setValue: (value: T | undefined) => void;
  removeValue: () => void;
  clearStorage: () => void;
  
  // 工具方法
  hasValue: () => boolean;
  getStorageSize: () => number;
  getStorageKeys: () => string[];
}

export function useLocalStorage<T = any>(
  key: string,
  options: UseLocalStorageOptions<T> = {}
): UseLocalStorageReturn<T> {
  const {
    defaultValue,
    serializer = JSON.stringify,
    deserializer = JSON.parse,
    onError
  } = options;

  const [value, setStoredValue] = useState<T | undefined>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const isInitialized = useRef(false);

  // 從 localStorage 讀取數據
  const readFromStorage = useCallback((): T | undefined => {
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return defaultValue;
      }
      return deserializer(item);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('讀取本地存儲失敗');
      setError(error);
      onError?.(error);
      return defaultValue;
    }
  }, [key, defaultValue, deserializer, onError]);

  // 寫入 localStorage
  const writeToStorage = useCallback((newValue: T | undefined) => {
    try {
      if (newValue === undefined) {
        localStorage.removeItem(key);
      } else {
        const serializedValue = serializer(newValue);
        localStorage.setItem(key, serializedValue);
      }
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('寫入本地存儲失敗');
      setError(error);
      onError?.(error);
    }
  }, [key, serializer, onError]);

  // 設置值
  const setValue = useCallback((newValue: T | undefined) => {
    setStoredValue(newValue);
    writeToStorage(newValue);
  }, [writeToStorage]);

  // 移除值
  const removeValue = useCallback(() => {
    setStoredValue(undefined);
    localStorage.removeItem(key);
    setError(null);
  }, [key]);

  // 清空整個 localStorage
  const clearStorage = useCallback(() => {
    localStorage.clear();
    setStoredValue(defaultValue);
    setError(null);
  }, [defaultValue]);

  // 檢查是否有值
  const hasValue = useCallback((): boolean => {
    return value !== undefined && value !== null;
  }, [value]);

  // 獲取存儲大小
  const getStorageSize = useCallback((): number => {
    try {
      return localStorage.length;
    } catch (err) {
      return 0;
    }
  }, []);

  // 獲取所有存儲鍵
  const getStorageKeys = useCallback((): string[] => {
    try {
      return Object.keys(localStorage);
    } catch (err) {
      return [];
    }
  }, []);

  // 初始化：從 localStorage 讀取數據
  useEffect(() => {
    if (!isInitialized.current) {
      const storedValue = readFromStorage();
      setStoredValue(storedValue);
      setLoading(false);
      isInitialized.current = true;
    }
  }, [readFromStorage]);

  // 監聽 localStorage 變化（跨標籤頁同步）
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key) {
        if (e.newValue === null) {
          setStoredValue(defaultValue);
        } else {
          try {
            const newValue = deserializer(e.newValue);
            setStoredValue(newValue);
          } catch (err) {
            const error = err instanceof Error ? err : new Error('解析存儲數據失敗');
            setError(error);
            onError?.(error);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, defaultValue, deserializer, onError]);

  return {
    value,
    loading,
    error,
    setValue,
    removeValue,
    clearStorage,
    hasValue,
    getStorageSize,
    getStorageKeys
  };
}

export default useLocalStorage;
