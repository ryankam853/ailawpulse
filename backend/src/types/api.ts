// 統一的 API 響應格式
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 分頁查詢參數
export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 搜索和篩選參數
export interface SearchFilterParams {
  search?: string;
  filters?: Record<string, any>;
  dateRange?: {
    startDate?: Date;
    endDate?: Date;
  };
}

// 標準 CRUD 響應
export interface CreateResponse<T> {
  success: true;
  data: T;
  message: string;
  timestamp: string;
}

export interface ReadResponse<T> {
  success: true;
  data: T;
  message: string;
  timestamp: string;
}

export interface UpdateResponse<T> {
  success: true;
  data: T;
  message: string;
  timestamp: string;
}

export interface DeleteResponse {
  success: true;
  message: string;
  timestamp: string;
}

// 列表響應
export interface ListResponse<T> {
  success: true;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message: string;
  timestamp: string;
}

// 統計響應
export interface StatsResponse {
  success: true;
  data: {
    total: number;
    active: number;
    inactive: number;
    [key: string]: any;
  };
  message: string;
  timestamp: string;
}

// 錯誤響應類型
export interface ValidationErrorResponse {
  success: false;
  error: {
    code: 'VALIDATION_ERROR';
    message: '數據驗證失敗';
    details: Record<string, string[]>;
    timestamp: string;
  };
  timestamp: string;
}

export interface AuthenticationErrorResponse {
  success: false;
  error: {
    code: 'AUTHENTICATION_ERROR';
    message: '認證失敗';
    details?: any;
    timestamp: string;
  };
  timestamp: string;
}

export interface AuthorizationErrorResponse {
  success: false;
  error: {
    code: 'AUTHORIZATION_ERROR';
    message: '權限不足';
    details?: any;
    timestamp: string;
  };
  timestamp: string;
}

export interface NotFoundErrorResponse {
  success: false;
  error: {
    code: 'NOT_FOUND';
    message: '資源不存在';
    details?: any;
    timestamp: string;
  };
  timestamp: string;
}

export interface ConflictErrorResponse {
  success: false;
  error: {
    code: 'CONFLICT';
    message: '資源衝突';
    details?: any;
    timestamp: string;
  };
  timestamp: string;
}

export interface InternalServerErrorResponse {
  success: false;
  error: {
    code: 'INTERNAL_SERVER_ERROR';
    message: '內部服務器錯誤';
    details?: any;
    timestamp: string;
  };
  timestamp: string;
}

// 通用錯誤響應
export type ErrorResponse = 
  | ValidationErrorResponse
  | AuthenticationErrorResponse
  | AuthorizationErrorResponse
  | NotFoundErrorResponse
  | ConflictErrorResponse
  | InternalServerErrorResponse
  | {
      success: false;
      error: {
        code: string;
        message: string;
        details?: any;
        timestamp: string;
      };
    };

// 響應工具函數
export const createSuccessResponse = <T>(
  data: T,
  message: string = '操作成功'
): ApiResponse<T> => ({
  success: true,
  data,
  message,
  timestamp: new Date().toISOString()
});

export const createErrorResponse = (
  code: string,
  message: string,
  details?: any
): ApiResponse => ({
  success: false,
  error: {
    code,
    message,
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

export const createValidationErrorResponse = (
  details: Record<string, string[]>
): ValidationErrorResponse => ({
  success: false,
  error: {
    code: 'VALIDATION_ERROR',
    message: '數據驗證失敗',
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

export const createAuthenticationErrorResponse = (
  message: string = '認證失敗',
  details?: any
): AuthenticationErrorResponse => ({
  success: false,
  error: {
    code: 'AUTHENTICATION_ERROR',
    message: '認證失敗',
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

export const createAuthorizationErrorResponse = (
  message: string = '權限不足',
  details?: any
): AuthorizationErrorResponse => ({
  success: false,
  error: {
    code: 'AUTHORIZATION_ERROR',
    message: '權限不足',
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

export const createNotFoundErrorResponse = (
  message: string = '資源不存在',
  details?: any
): NotFoundErrorResponse => ({
  success: false,
  error: {
    code: 'NOT_FOUND',
    message: '資源不存在',
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

export const createConflictErrorResponse = (
  message: string = '資源衝突',
  details?: any
): ConflictErrorResponse => ({
  success: false,
  error: {
    code: 'CONFLICT',
    message: '資源衝突',
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

export const createInternalServerErrorResponse = (
  message: string = '內部服務器錯誤',
  details?: any
): InternalServerErrorResponse => ({
  success: false,
  error: {
    code: 'INTERNAL_SERVER_ERROR',
    message: '內部服務器錯誤',
    details,
    timestamp: new Date().toISOString()
  },
  timestamp: new Date().toISOString()
});

// 分頁響應工具函數
export const createPaginatedResponse = <T>(
  data: T[],
  page: number,
  limit: number,
  total: number,
  message: string = '獲取列表成功'
): ApiResponse<PaginatedResponse<T>> => ({
  success: true,
  data: {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  },
  message,
  timestamp: new Date().toISOString()
});

// 統計響應工具函數
export const createStatsResponse = (
  stats: Record<string, any>,
  message: string = '獲取統計數據成功'
): StatsResponse => ({
  success: true,
  data: {
    total: stats.total || 0,
    active: stats.active || 0,
    inactive: stats.inactive || 0,
    ...stats
  },
  message,
  timestamp: new Date().toISOString()
});
