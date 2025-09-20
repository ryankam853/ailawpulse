// 後端統一的錯誤處理工具
import { Request, Response, NextFunction } from 'express';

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

// 業務邏輯錯誤
export class BusinessError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, 'BUSINESS_ERROR', details);
    this.name = 'BusinessError';
  }
}

// 驗證錯誤
export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

// 認證錯誤
export class AuthenticationError extends AppError {
  constructor(message: string = '認證失敗', details?: any) {
    super(message, 401, 'AUTHENTICATION_ERROR', details);
    this.name = 'AuthenticationError';
  }
}

// 授權錯誤
export class AuthorizationError extends AppError {
  constructor(message: string = '權限不足', details?: any) {
    super(message, 403, 'AUTHORIZATION_ERROR', details);
    this.name = 'AuthorizationError';
  }
}

// 資源不存在錯誤
export class NotFoundError extends AppError {
  constructor(message: string = '請求的資源不存在', details?: any) {
    super(message, 404, 'NOT_FOUND_ERROR', details);
    this.name = 'NotFoundError';
  }
}

// 衝突錯誤
export class ConflictError extends AppError {
  constructor(message: string = '資源衝突', details?: any) {
    super(message, 409, 'CONFLICT_ERROR', details);
    this.name = 'ConflictError';
  }
}

// 服務器錯誤
export class ServerError extends AppError {
  constructor(message: string = '服務器內部錯誤', details?: any) {
    super(message, 500, 'SERVER_ERROR', details);
  }
}

// 數據庫錯誤
export class DatabaseError extends AppError {
  constructor(message: string = '數據庫操作失敗', details?: any) {
    super(message, 500, 'DATABASE_ERROR', details);
    this.name = 'DatabaseError';
  }
}

// 文件操作錯誤
export class FileError extends AppError {
  constructor(message: string = '文件操作失敗', details?: any) {
    super(message, 500, 'FILE_ERROR', details);
    this.name = 'FileError';
  }
}

// 錯誤處理中間件
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = '服務器內部錯誤';
  let code = 'INTERNAL_ERROR';
  let details = null;

  // 處理自定義錯誤
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    code = error.code || 'CUSTOM_ERROR';
    details = error.details;
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = '數據驗證失敗';
    code = 'VALIDATION_ERROR';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = '無效的數據格式';
    code = 'CAST_ERROR';
  } else if (error.name === 'MongoError' || error.name === 'MongooseError') {
    statusCode = 500;
    message = '數據庫操作失敗';
    code = 'DATABASE_ERROR';
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = '無效的認證令牌';
    code = 'JWT_ERROR';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = '認證令牌已過期';
    code = 'JWT_EXPIRED';
  }

  // 記錄錯誤日誌
  logError(error, req);

  // 開發環境返回詳細錯誤信息
  if (process.env.NODE_ENV === 'development') {
    return res.status(statusCode).json({
      success: false,
      error: {
        message,
        code,
        details,
        stack: error.stack,
        timestamp: new Date().toISOString()
      }
    });
  }

  // 生產環境只返回基本信息
  return res.status(statusCode).json({
    success: false,
    error: {
      message,
      code,
      timestamp: new Date().toISOString()
    }
  });
};

// 異步錯誤處理包裝器
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 錯誤日誌記錄
export const logError = (error: Error, req: Request) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: (req as any).user?.id
    }
  };

  // 在開發環境下輸出到控制台
  if (process.env.NODE_ENV === 'development') {
    console.error('錯誤日誌:', JSON.stringify(errorLog, null, 2));
  }

  // 這裡可以擴展為發送到日誌服務或寫入文件
  // logger.error(errorLog);
};

// 創建錯誤響應
export const createErrorResponse = (
  statusCode: number,
  message: string,
  code?: string,
  details?: any
) => {
  return {
    success: false,
    error: {
      message,
      code: code || 'CUSTOM_ERROR',
      details,
      timestamp: new Date().toISOString()
    }
  };
};

// 創建成功響應
export const createSuccessResponse = <T>(
  data: T,
  message?: string
) => {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString()
  };
};

// 檢查是否為可恢復的錯誤
export const isRecoverableError = (error: Error): boolean => {
  if (error instanceof AppError) {
    // 業務邏輯錯誤、驗證錯誤等通常可以重試
    return error instanceof BusinessError || 
           error instanceof ValidationError ||
           error instanceof ConflictError;
  }
  
  // 數據庫錯誤通常可以重試
  if (error.name === 'MongoError' || error.name === 'MongooseError') {
    return true;
  }
  
  return false;
};

// 錯誤重試機制
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // 如果不是可恢復的錯誤，直接拋出
      if (!isRecoverableError(error as Error)) {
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
