// 通用組件統一導出
export { default as BaseLayout } from './BaseLayout';
export { default as DataTable } from './DataTable';
export { default as SearchForm } from './SearchForm';
export { default as ActionButtons, CommonActions } from './ActionButtons';
export { default as StatusBadge, StatusConfigs } from './StatusBadge';

// 新增的通用組件
export { default as ErrorBoundary, withErrorBoundary } from './ErrorBoundary';
export { 
  default as LoadingSpinner, 
  PageLoading, 
  ContentLoading, 
  ButtonLoading, 
  TableLoading, 
  withLoading 
} from './LoadingSpinner';
export { default as AppRouter } from './AppRouter';
export { default as EnhancedDataTable } from './EnhancedDataTable';
export { 
  default as ResponsiveLayout, 
  ResponsiveContainer, 
  ResponsiveGrid, 
  ResponsiveFlex, 
  useResponsive,
  breakpoints,
  mediaQuery 
} from './ResponsiveLayout';
export { default as EnhancedForm, FormFieldGroup } from './EnhancedForm';
export { 
  default as AccessibilityEnhancer, 
  AriaEnhancer, 
  KeyboardNavigationEnhancer, 
  useFocusManagement 
} from './AccessibilityEnhancer';
export { 
  default as SimpleAccessibilityEnhancer,
  AriaEnhancer as SimpleAriaEnhancer, 
  KeyboardNavigationEnhancer as SimpleKeyboardNavigationEnhancer, 
  useFocusManagement as useSimpleFocusManagement 
} from './SimpleAccessibilityEnhancer';

// 類型導出
export type {
  BaseLayoutProps,
  DataTableProps,
  SearchField,
  SearchFormProps,
  ActionButton,
  ActionButtonsProps,
  StatusType,
  StatusConfig,
  StatusBadgeProps
} from './types';
