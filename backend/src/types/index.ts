// 類型定義索引文件
// 導出所有類型定義，方便其他模組使用

// 數據庫模型
export * from './database';

// API 響應格式
export * from './api';

// 服務層接口
export * from './services';

// Express 擴展類型
export * from './express';

// 通用工具類型
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditableEntity extends BaseEntity {
  createdById: string;
  updatedById: string;
}

export interface SoftDeleteEntity extends BaseEntity {
  deletedAt?: Date;
  deletedById?: string;
}

// 查詢參數類型
export interface BaseQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  includeDeleted?: boolean;
}

// 響應元數據類型
export interface ResponseMetadata {
  requestId: string;
  timestamp: string;
  version: string;
  processingTime: number;
}

// 分頁元數據類型
export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  nextPage?: number;
  prevPage?: number;
}

// 文件上傳類型
export interface FileUploadInfo {
  originalName: string;
  filename: string;
  path: string;
  size: number;
  mimetype: string;
  encoding: string;
}

// 驗證錯誤類型
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
  constraint?: string;
}

// 業務邏輯錯誤類型
export interface BusinessError {
  code: string;
  message: string;
  details?: any;
  recoverable: boolean;
}

// 日誌上下文類型
export interface LogContext {
  userId?: string;
  requestId: string;
  ipAddress?: string;
  userAgent?: string;
  endpoint: string;
  method: string;
  params?: any;
  body?: any;
  query?: any;
}

// 緩存鍵類型
export interface CacheKey {
  prefix: string;
  identifier: string;
  version?: string;
  expiresIn?: number;
}

// 通知內容類型
export interface NotificationContent {
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
  sound?: string;
  image?: string;
}

// 搜索結果類型
export interface SearchResult<T> {
  data: T[];
  total: number;
  query: string;
  filters: Record<string, any>;
  suggestions: string[];
  highlightedFields: Record<string, string[]>;
}

// 導出類型
export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf' | 'json';
  fields?: string[];
  filters?: Record<string, any>;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  includeHeaders?: boolean;
  filename?: string;
}

// 導入類型
export interface ImportOptions {
  format: 'csv' | 'excel' | 'json';
  validateOnly?: boolean;
  skipErrors?: boolean;
  updateExisting?: boolean;
  fieldMapping?: Record<string, string>;
}

// 批量操作類型
export interface BatchOperation<T> {
  operation: 'create' | 'update' | 'delete' | 'export';
  items: T[];
  options?: Record<string, any>;
}

// 批量操作結果類型
export interface BatchOperationResult<T> {
  success: boolean;
  total: number;
  successful: number;
  failed: number;
  results: Array<{
    item: T;
    success: boolean;
    error?: string;
  }>;
  summary: Record<string, any>;
}

// 系統配置類型
export interface SystemConfig {
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json' | 'date';
  description?: string;
  category: string;
  isPublic: boolean;
  validation?: {
    required?: boolean;
    min?: number;
    max?: number;
    pattern?: string;
    enum?: string[];
  };
}

// 權限檢查類型
export interface PermissionCheck {
  resource: string;
  action: string;
  userId: string;
  resourceId?: string;
  context?: Record<string, any>;
}

// 權限檢查結果類型
export interface PermissionResult {
  allowed: boolean;
  reason?: string;
  conditions?: Record<string, any>;
  metadata?: Record<string, any>;
}

// 審計日誌類型
export interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

// 性能監控類型
export interface PerformanceMetrics {
  endpoint: string;
  method: string;
  responseTime: number;
  statusCode: number;
  requestSize: number;
  responseSize: number;
  timestamp: Date;
  userId?: string;
  error?: string;
}

// 健康檢查類型
export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: Date;
  checks: {
    database: HealthCheck;
    redis?: HealthCheck;
    externalServices?: HealthCheck[];
  };
  uptime: number;
  version: string;
}

export interface HealthCheck {
  name: string;
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  error?: string;
  details?: Record<string, any>;
}
