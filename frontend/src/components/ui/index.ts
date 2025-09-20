// 統一的UI組件庫導出文件

// 響應式組件
export {
  useEnhancedResponsive,
  enhancedBreakpoints,
  createMediaQuery
} from '../common/EnhancedResponsive';

// 加載狀態組件
export {
  CardSkeleton,
  TableSkeleton,
  ListSkeleton,
  FormSkeleton,
  ProgressSteps,
  useSmartLoading
} from '../common/EnhancedLoadingStates';

export { default as EnhancedLoading } from '../common/EnhancedLoadingStates';
export { default as ResponsiveComponents } from '../common/EnhancedResponsive';

// 錯誤處理組件
export {
  ErrorDisplay,
  EnhancedErrorBoundary,
  useErrorHandler,
  showErrorNotification,
  showErrorMessage,
  withErrorHandler,
  ErrorType
} from '../common/EnhancedErrorHandling';

// 設計系統組件
export {
  DesignSystem,
  designTokens,
  StatusBadge,
  Container,
  Grid,
  Spacing,
  ActionBar
} from './DesignSystem';

// 重新導出常用的基礎組件（來自現有的common目錄）
export { LoadingSpinner, PageLoading, ContentLoading, ButtonLoading, TableLoading } from '../common/LoadingSpinner';
export { ErrorBoundary } from '../common/ErrorBoundary';
export { ResponsiveLayout } from '../common/ResponsiveLayout';

// 類型定義
export type { ErrorInfo } from '../common/EnhancedErrorHandling';

// 先導入需要的函數
import { useEnhancedResponsive as useResponsive } from '../common/EnhancedResponsive';
import EnhancedLoadingDefault from '../common/EnhancedLoadingStates';
import {
  CardSkeleton as CardSkeletonImport,
  TableSkeleton as TableSkeletonImport,
  ListSkeleton as ListSkeletonImport,
  FormSkeleton as FormSkeletonImport,
  ProgressSteps as ProgressStepsImport,
  useSmartLoading as useSmartLoadingImport
} from '../common/EnhancedLoadingStates';
import {
  ErrorDisplay as ErrorDisplayImport,
  EnhancedErrorBoundary as EnhancedErrorBoundaryImport,
  useErrorHandler as useErrorHandlerImport,
  showErrorNotification as showErrorNotificationImport,
  showErrorMessage as showErrorMessageImport,
  withErrorHandler as withErrorHandlerImport
} from '../common/EnhancedErrorHandling';
import { DesignSystem as DesignSystemImport } from './DesignSystem';

// 常用組合導出
export const UI = {
  // 響應式
  Responsive: {
    useHook: useResponsive
  },
  
  // 加載狀態
  Loading: {
    Enhanced: EnhancedLoadingDefault,
    Skeletons: {
      Card: CardSkeletonImport,
      Table: TableSkeletonImport,
      List: ListSkeletonImport,
      Form: FormSkeletonImport
    },
    Steps: ProgressStepsImport,
    useHook: useSmartLoadingImport
  },
  
  // 錯誤處理
  Error: {
    Display: ErrorDisplayImport,
    Boundary: EnhancedErrorBoundaryImport,
    useHook: useErrorHandlerImport,
    notify: showErrorNotificationImport,
    message: showErrorMessageImport,
    withHandler: withErrorHandlerImport
  },
  
  // 設計系統
  Design: DesignSystemImport
};

export default UI;
