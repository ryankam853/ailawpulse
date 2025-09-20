import { useState, useEffect, useCallback } from 'react';

export interface UseDebounceOptions {
  delay?: number;
  leading?: boolean;
  trailing?: boolean;
  maxWait?: number;
}

export interface UseDebounceReturn<T> {
  // 狀態
  value: T;
  debouncedValue: T;
  isDebouncing: boolean;
  
  // 操作方法
  setValue: (value: T) => void;
  cancel: () => void;
  flush: () => void;
}

export function useDebounce<T = any>(
  initialValue: T,
  options: UseDebounceOptions = {}
): UseDebounceReturn<T> {
  const {
    delay = 500,
    leading = false,
    trailing = true,
    maxWait
  } = options;

  const [value, setValue] = useState<T>(initialValue);
  const [debouncedValue, setDebouncedValue] = useState<T>(initialValue);
  const [isDebouncing, setIsDebouncing] = useState(false);

  // 防抖定時器引用
  let timeoutId: NodeJS.Timeout | null = null;
  let maxWaitTimeoutId: NodeJS.Timeout | null = null;

  // 設置值
  const setValueWithDebounce = useCallback((newValue: T) => {
    setValue(newValue);
    setIsDebouncing(true);

    // 清除現有定時器
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    if (maxWaitTimeoutId) {
      clearTimeout(maxWaitTimeoutId);
    }

    // 如果是 leading 模式，立即執行
    if (leading && !timeoutId) {
      setDebouncedValue(newValue);
      setIsDebouncing(false);
    }

    // 設置延遲定時器
    timeoutId = setTimeout(() => {
      if (trailing) {
        setDebouncedValue(newValue);
        setIsDebouncing(false);
      }
      timeoutId = null;
    }, delay);

    // 設置最大等待時間
    if (maxWait) {
      maxWaitTimeoutId = setTimeout(() => {
        setDebouncedValue(newValue);
        setIsDebouncing(false);
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        maxWaitTimeoutId = null;
      }, maxWait);
    }
  }, [delay, leading, trailing, maxWait]);

  // 取消防抖
  const cancel = useCallback(() => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (maxWaitTimeoutId) {
      clearTimeout(maxWaitTimeoutId);
      maxWaitTimeoutId = null;
    }
    setIsDebouncing(false);
  }, []);

  // 立即執行
  const flush = useCallback(() => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (maxWaitTimeoutId) {
      clearTimeout(maxWaitTimeoutId);
      maxWaitTimeoutId = null;
    }
    setDebouncedValue(value);
    setIsDebouncing(false);
  }, [value]);

  // 清理定時器
  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (maxWaitTimeoutId) {
        clearTimeout(maxWaitTimeoutId);
      }
    };
  }, []);

  return {
    value,
    debouncedValue,
    isDebouncing,
    setValue: setValueWithDebounce,
    cancel,
    flush
  };
}

export default useDebounce;
