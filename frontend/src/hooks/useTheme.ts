import { useState, useEffect, useCallback, useMemo } from 'react';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type ColorScheme = 'blue' | 'green' | 'purple' | 'orange' | 'red';

export interface ThemeConfig {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  primaryColor: string;
  borderRadius: number;
  fontSize: number;
  compact: boolean;
}

export interface UseThemeOptions {
  defaultTheme?: Partial<ThemeConfig>;
  storageKey?: string;
  persistTheme?: boolean;
  onThemeChange?: (theme: ThemeConfig) => void;
}

export interface UseThemeReturn {
  // 狀態
  theme: ThemeConfig;
  isDark: boolean;
  isLight: boolean;
  isAuto: boolean;
  
  // 主題切換
  setThemeMode: (mode: ThemeMode) => void;
  setColorScheme: (colorScheme: ColorScheme) => void;
  setPrimaryColor: (color: string) => void;
  setBorderRadius: (radius: number) => void;
  setFontSize: (size: number) => void;
  setCompact: (compact: boolean) => void;
  
  // 便捷方法
  toggleTheme: () => void;
  toggleColorScheme: () => void;
  resetTheme: () => void;
  
  // 主題工具
  getThemeVariables: () => Record<string, string>;
  applyTheme: () => void;
}

// 預設主題配置
const defaultThemeConfig: ThemeConfig = {
  mode: 'light',
  colorScheme: 'blue',
  primaryColor: '#1890ff',
  borderRadius: 6,
  fontSize: 14,
  compact: false
};

// 顏色方案配置
const colorSchemeConfig: Record<ColorScheme, string> = {
  blue: '#1890ff',
  green: '#52c41a',
  purple: '#722ed1',
  orange: '#fa8c16',
  red: '#f5222d'
};

export function useTheme(options: UseThemeOptions = {}): UseThemeReturn {
  const {
    defaultTheme = {},
    storageKey = 'app-theme',
    persistTheme = true,
    onThemeChange
  } = options;

  // 合併預設主題和用戶配置
  const initialTheme: ThemeConfig = {
    ...defaultThemeConfig,
    ...defaultTheme
  };

  const [theme, setThemeState] = useState<ThemeConfig>(initialTheme);

  // 從 localStorage 讀取主題
  useEffect(() => {
    if (persistTheme) {
      try {
        const storedTheme = localStorage.getItem(storageKey);
        if (storedTheme) {
          const parsedTheme = JSON.parse(storedTheme);
          setThemeState(prev => ({ ...prev, ...parsedTheme }));
        }
      } catch (error) {
        console.warn('Failed to load theme from storage:', error);
      }
    }
  }, [persistTheme, storageKey]);

  // 保存主題到 localStorage
  useEffect(() => {
    if (persistTheme) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(theme));
      } catch (error) {
        console.warn('Failed to save theme to storage:', error);
      }
    }
  }, [theme, persistTheme, storageKey]);

  // 監聽系統主題變化
  useEffect(() => {
    if (theme.mode === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleChange = (e: MediaQueryListEvent) => {
        setThemeState(prev => ({
          ...prev,
          mode: e.matches ? 'dark' : 'light'
        }));
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme.mode]);

  // 計算當前主題模式
  const currentMode = useMemo(() => {
    if (theme.mode === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme.mode;
  }, [theme.mode]);

  // 檢查主題狀態
  const isDark = currentMode === 'dark';
  const isLight = currentMode === 'light';
  const isAuto = theme.mode === 'auto';

  // 設置主題模式
  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeState(prev => ({ ...prev, mode }));
  }, []);

  // 設置顏色方案
  const setColorScheme = useCallback((colorScheme: ColorScheme) => {
    const primaryColor = colorSchemeConfig[colorScheme];
    setThemeState(prev => ({ 
      ...prev, 
      colorScheme, 
      primaryColor 
    }));
  }, []);

  // 設置主色調
  const setPrimaryColor = useCallback((color: string) => {
    setThemeState(prev => ({ ...prev, primaryColor: color }));
  }, []);

  // 設置圓角
  const setBorderRadius = useCallback((radius: number) => {
    setThemeState(prev => ({ ...prev, borderRadius: radius }));
  }, []);

  // 設置字體大小
  const setFontSize = useCallback((size: number) => {
    setThemeState(prev => ({ ...prev, fontSize: size }));
  }, []);

  // 設置緊湊模式
  const setCompact = useCallback((compact: boolean) => {
    setThemeState(prev => ({ ...prev, compact }));
  }, []);

  // 切換主題模式
  const toggleTheme = useCallback(() => {
    setThemeState(prev => ({
      ...prev,
      mode: prev.mode === 'light' ? 'dark' : 'light'
    }));
  }, []);

  // 切換顏色方案
  const toggleColorScheme = useCallback(() => {
    const colorSchemes: ColorScheme[] = ['blue', 'green', 'purple', 'orange', 'red'];
    const currentIndex = colorSchemes.indexOf(theme.colorScheme);
    const nextIndex = (currentIndex + 1) % colorSchemes.length;
    setColorScheme(colorSchemes[nextIndex]);
  }, [theme.colorScheme, setColorScheme]);

  // 重置主題
  const resetTheme = useCallback(() => {
    setThemeState(defaultThemeConfig);
  }, []);

  // 獲取 CSS 變量
  const getThemeVariables = useCallback((): Record<string, string> => {
    return {
      '--primary-color': theme.primaryColor,
      '--border-radius': `${theme.borderRadius}px`,
      '--font-size': `${theme.fontSize}px`,
      '--theme-mode': currentMode,
      '--color-scheme': theme.colorScheme,
      '--compact-mode': theme.compact ? '1' : '0'
    };
  }, [theme, currentMode]);

  // 應用主題到 DOM
  const applyTheme = useCallback(() => {
    const variables = getThemeVariables();
    const root = document.documentElement;
    
    Object.entries(variables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // 設置 body 的 data 屬性
    document.body.setAttribute('data-theme', currentMode);
    document.body.setAttribute('data-color-scheme', theme.colorScheme);
    document.body.setAttribute('data-compact', theme.compact.toString());
  }, [getThemeVariables, currentMode, theme.colorScheme, theme.compact]);

  // 當主題變化時應用
  useEffect(() => {
    applyTheme();
    onThemeChange?.(theme);
  }, [theme, applyTheme, onThemeChange]);

  return {
    theme,
    isDark,
    isLight,
    isAuto,
    setThemeMode,
    setColorScheme,
    setPrimaryColor,
    setBorderRadius,
    setFontSize,
    setCompact,
    toggleTheme,
    toggleColorScheme,
    resetTheme,
    getThemeVariables,
    applyTheme
  };
}

export default useTheme;
