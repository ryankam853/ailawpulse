// 統一的錯誤處理工具
import { message } from 'antd';

// 自定義錯誤類型
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// 網絡錯誤類型
export class NetworkError extends AppError {
  constructor(message = '網絡連接錯誤', details?: any) {
    super(message, 0, 'NETWORK_ERROR', details);
    this.name = 'NetworkError';
  }
}

// 驗證錯誤類型
export class ValidationError extends AppError {
  constructor(message = '輸入數據驗證失敗', details?: any) {
    super(message, 400, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

// 認證錯誤類型
export class AuthenticationError extends AppError {
  constructor(message = '認證失敗', details?: any) {
    super(message, 401, 'AUTHENTICATION_ERROR', details);
    this.name = 'AuthenticationError';
  }
}

// 授權錯誤類型
export class AuthorizationError extends AppError {
  constructor(message = '權限不足', details?: any) {
    super(message, 403, 'AUTHORIZATION_ERROR', details);
    this.name = 'AuthorizationError';
  }
}

// 資源不存在錯誤類型
export class NotFoundError extends AppError {
  constructor(message = '請求的資源不存在', details?: any) {
    super(message, 404, 'NOT_FOUND_ERROR', details);
    this.name = 'NotFoundError';
  }
}

// 服務器錯誤類型
export class ServerError extends AppError {
  constructor(message = '服務器內部錯誤', details?: any) {
    super(message, 500, 'SERVER_ERROR', details);
    this.name = 'ServerError';
  }
}

// 錯誤處理函數
export const handleApiError = (error: unknown): AppError => {
  // 如果已經是 AppError 類型，直接返回
  if (error instanceof AppError) {
    return error;
  }
  
  // 如果是 Axios 錯誤
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as any;
    const status = axiosError.response?.status;
    const data = axiosError.response?.data;
    
    switch (status) {
      case 400:
        return new ValidationError(data?.message || '請求數據無效', data);
      case 401:
        return new AuthenticationError(data?.message || '認證失敗', data);
      case 403:
        return new AuthorizationError(data?.message || '權限不足', data);
      case 404:
        return new NotFoundError(data?.message || '資源不存在', data);
      case 500:
        return new ServerError(data?.message || '服務器錯誤', data);
      default:
        return new AppError(data?.message || '請求失敗', status, 'API_ERROR', data);
    }
  }
  
  // 如果是網絡錯誤
  if (error && typeof error === 'object' && 'message' in error) {
    const errorObj = error as any;
    if (errorObj.message?.includes('Network Error') || errorObj.message?.includes('timeout')) {
      return new NetworkError('網絡連接失敗，請檢查網絡設置');
    }
  }
  
  // 如果是普通 Error 對象
  if (error instanceof Error) {
    return new AppError(error.message, 500, 'UNKNOWN_ERROR');
  }
  
  // 其他未知錯誤
  return new AppError('發生未知錯誤', 500, 'UNKNOWN_ERROR');
};

// 顯示錯誤消息
export const showError = (error: unknown, defaultMessage?: string) => {
  const appError = handleApiError(error);
  const errorMessage = appError.message || defaultMessage || '操作失敗';
  
  message.error(errorMessage);
  
  // 在開發環境下，可以在控制台顯示詳細錯誤信息
  if (process.env.NODE_ENV === 'development') {
    console.error('詳細錯誤信息:', appError);
  }
  
  return appError;
};

// 顯示成功消息
export const showSuccess = (messageText: string) => {
  message.success(messageText);
};

// 顯示警告消息
export const showWarning = (messageText: string) => {
  message.warning(messageText);
};

// 顯示信息消息
export const showInfo = (messageText: string) => {
  message.info(messageText);
};

// 錯誤重試機制
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // 如果不是網絡錯誤，直接拋出
      if (!(error instanceof NetworkError)) {
        throw error;
      }
      
      // 最後一次重試，直接拋出錯誤
      if (i === maxRetries - 1) {
        throw error;
      }
      
      // 等待後重試
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
  
  throw lastError!;
};

// 錯誤邊界組件使用的錯誤信息格式化
export const formatErrorForBoundary = (error: Error, errorInfo: any) => {
  return {
    message: error.message,
    stack: error.stack,
    componentStack: errorInfo?.componentStack,
    timestamp: new Date().toISOString()
  };
};

// 檢查是否為可恢復的錯誤
export const isRecoverableError = (error: unknown): boolean => {
  if (error instanceof AppError) {
    // 網絡錯誤和服務器錯誤通常可以重試
    return error instanceof NetworkError || error instanceof ServerError;
  }
  return false;
};

// 錯誤日誌記錄（可擴展為發送到日誌服務）
export const logError = (error: unknown, context?: string) => {
  const appError = handleApiError(error);
  
  const errorLog = {
    timestamp: new Date().toISOString(),
    context: context || 'Unknown',
    error: {
      name: appError.name,
      message: appError.message,
      code: appError.code,
      statusCode: appError.statusCode,
      details: appError.details
    }
  };
  
  // 在開發環境下輸出到控制台
  if (process.env.NODE_ENV === 'development') {
    console.error('錯誤日誌:', errorLog);
  }
  
  // 這裡可以擴展為發送到日誌服務
  // sendToLogService(errorLog);
  
  return errorLog;
};
