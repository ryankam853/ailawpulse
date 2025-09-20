import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger';

// 自定義錯誤類 - 符合 common.mdc 的統一錯誤格式
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any,
    public isOperational = true
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

// 錯誤代碼枚舉 - 符合 common.mdc 的標準化錯誤代碼
export enum ErrorCode {
  // 認證相關錯誤
  UNAUTHORIZED = 'UNAUTHORIZED',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  INVALID_TOKEN = 'INVALID_TOKEN',
  
  // 權限相關錯誤
  FORBIDDEN = 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // 驗證相關錯誤
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT = 'INVALID_FORMAT',
  
  // 數據庫相關錯誤
  DATABASE_ERROR = 'DATABASE_ERROR',
  RECORD_NOT_FOUND = 'RECORD_NOT_FOUND',
  DUPLICATE_RECORD = 'DUPLICATE_RECORD',
  FOREIGN_KEY_VIOLATION = 'FOREIGN_KEY_VIOLATION',
  
  // 業務邏輯錯誤
  BUSINESS_RULE_VIOLATION = 'BUSINESS_RULE_VIOLATION',
  INVALID_OPERATION = 'INVALID_OPERATION',
  
  // 系統錯誤
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE'
}

// 錯誤處理中間件 - 符合 common.mdc 的統一響應格式
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // 記錄錯誤日誌
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: (req as any).user?.id
  });

  // Prisma 錯誤處理
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    return handlePrismaError(err, res);
  }

  // JWT 錯誤處理
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: {
        code: ErrorCode.INVALID_TOKEN,
        message: '無效的認證令牌',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: {
        code: ErrorCode.TOKEN_EXPIRED,
        message: '認證令牌已過期',
        timestamp: new Date().toISOString()
      }
    });
  }

  // 自定義應用錯誤
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        timestamp: new Date().toISOString()
      }
    });
  }

  // 默認錯誤處理
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? '服務器內部錯誤' 
    : err.message || '服務器內部錯誤';

  res.status(statusCode).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message,
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
      timestamp: new Date().toISOString()
    }
  });
};

// Prisma 錯誤處理函數
function handlePrismaError(err: Prisma.PrismaClientKnownRequestError, res: Response) {
  let statusCode = 500;
  let code = ErrorCode.DATABASE_ERROR;
  let message = '數據庫操作錯誤';

  switch (err.code) {
    case 'P2002':
      statusCode = 400;
      code = ErrorCode.DUPLICATE_RECORD;
      const target = err.meta?.target;
      if (Array.isArray(target)) {
        message = `唯一性約束違反: ${target.join(', ')}`;
      } else if (target) {
        message = `唯一性約束違反: ${target}`;
      } else {
        message = '唯一性約束違反';
      }
      break;
    case 'P2025':
      statusCode = 404;
      code = ErrorCode.RECORD_NOT_FOUND;
      message = '記錄不存在';
      break;
    case 'P2003':
      statusCode = 400;
      code = ErrorCode.FOREIGN_KEY_VIOLATION;
      message = '外鍵約束違反';
      break;
    case 'P2021':
      statusCode = 500;
      code = ErrorCode.DATABASE_ERROR;
      message = '數據庫表不存在';
      break;
    case 'P2022':
      statusCode = 500;
      code = ErrorCode.DATABASE_ERROR;
      message = '數據庫列不存在';
      break;
    default:
      statusCode = 500;
      code = ErrorCode.DATABASE_ERROR;
      message = `數據庫操作錯誤: ${err.code}`;
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details: { prismaCode: err.code, target: err.meta?.target },
      timestamp: new Date().toISOString()
    }
  });
}

// 創建錯誤的輔助函數
export const createError = {
  unauthorized: (message = '未授權訪問') => 
    new AppError(401, ErrorCode.UNAUTHORIZED, message),
  
  forbidden: (message = '權限不足') => 
    new AppError(403, ErrorCode.FORBIDDEN, message),
  
  notFound: (message = '資源不存在') => 
    new AppError(404, ErrorCode.RECORD_NOT_FOUND, message),
  
  validationError: (message = '輸入驗證失敗', details?: any) => 
    new AppError(400, ErrorCode.VALIDATION_ERROR, message, details),
  
  businessRuleViolation: (message = '業務規則違反') => 
    new AppError(400, ErrorCode.BUSINESS_RULE_VIOLATION, message),
  
  internalError: (message = '內部服務器錯誤') => 
    new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, message)
}; 