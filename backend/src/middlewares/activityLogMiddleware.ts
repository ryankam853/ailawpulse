import { Request, Response, NextFunction } from 'express';
import { LogAction, LogModule, LogStatus } from '@prisma/client';
import { createActivityLog, ActivityLogData } from '../services/activityLogService';
import { logger } from '../utils/logger';

// 獲取客戶端 IP 地址
const getClientIP = (req: Request): string => {
  return req.ip || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress || 
         (req.connection as any).socket?.remoteAddress || 
         'unknown';
};

// 獲取用戶代理信息
const getUserAgent = (req: Request): string => {
  return req.get('User-Agent') || 'unknown';
};

// 日誌記錄中間件
export const logActivity = (
  action: LogAction,
  module: LogModule,
  description: string,
  options: {
    resourceId?: string;
    resourceType?: string;
    metadata?: any;
  } = {}
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.send;
    const originalJson = res.json;
    const originalStatus = res.status;

    let responseStatus = 200;
    let responseData: any = null;

    // 攔截響應
    res.status = function(code: number) {
      responseStatus = code;
      return originalStatus.call(this, code);
    };

    res.json = function(data: any) {
      responseData = data;
      return originalJson.call(this, data);
    };

    res.send = function(data: any) {
      responseData = data;
      return originalSend.call(this, data);
    };

    // 在響應發送後記錄日誌
    res.on('finish', async () => {
      try {
        // 檢查是否有用戶信息（需要身份驗證）
        const user = (req as any).user;
        if (!user) {
          return; // 未登入用戶不記錄日誌
        }

        // 確定操作狀態
        let status: LogStatus = LogStatus.SUCCESS;
        if (responseStatus >= 400) {
          status = LogStatus.FAILED;
        }

        // 從響應中獲取 resourceId（如果響應包含創建的記錄ID）
        let resourceId = options.resourceId;
        if (status === LogStatus.SUCCESS && responseData) {
          // 嘗試從響應中獲取創建的記錄ID
          if (responseData.createdRecordId) {
            resourceId = responseData.createdRecordId;
          } else if (responseData.id) {
            resourceId = responseData.id;
          } else if (responseData.mainRecord && responseData.mainRecord.id) {
            resourceId = responseData.mainRecord.id;
          }
        }

        // 構建日誌數據
        const logData: ActivityLogData = {
          userId: user.id,
          action,
          module,
          resourceId,
          resourceType: options.resourceType,
          description,
          ipAddress: getClientIP(req),
          userAgent: getUserAgent(req),
          status,
          metadata: {
            ...options.metadata,
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            responseStatus,
            responseData: status === LogStatus.FAILED ? responseData : undefined
          }
        };

        // 異步記錄日誌（不阻塞響應）
        createActivityLog(logData).catch(error => {
          logger.error('Error logging activity:', error);
        });

      } catch (error) {
        logger.error('Error in activity log middleware:', error);
      }
    });

    next();
  };
};

// 登入日誌中間件
export const logLogin = (req: Request, res: Response, next: NextFunction) => {
  const originalJson = res.json;
  let responseData: any = null;

  res.json = function(data: any) {
    responseData = data;
    return originalJson.call(this, data);
  };

  res.on('finish', async () => {
    try {
      const ipAddress = getClientIP(req);
      const userAgent = getUserAgent(req);
      
      // 檢查登入是否成功
      const isSuccess = responseData && responseData.token;
      const status = isSuccess ? LogStatus.SUCCESS : LogStatus.FAILED;
      
      // 如果登入成功，記錄用戶信息
      if (isSuccess && responseData.user) {
        const logData: ActivityLogData = {
          userId: responseData.user.id,
          action: LogAction.LOGIN,
          module: LogModule.AUTH,
          description: `用戶 ${responseData.user.username} 登入系統`,
          ipAddress,
          userAgent,
          status,
          metadata: {
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            responseStatus: res.statusCode
          }
        };

        createActivityLog(logData).catch(error => {
          logger.error('Error logging login activity:', error);
        });
      }

    } catch (error) {
      logger.error('Error in login log middleware:', error);
    }
  });

  next();
};

// 登出日誌中間件
export const logLogout = (req: Request, res: Response, next: NextFunction) => {
  const user = (req as any).user;
  
  if (user) {
    const logData: ActivityLogData = {
      userId: user.id,
      action: LogAction.LOGOUT,
      module: LogModule.AUTH,
      description: `用戶 ${user.username} 登出系統`,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      status: LogStatus.SUCCESS,
      metadata: {
        requestMethod: req.method,
        requestUrl: req.originalUrl
      }
    };

    createActivityLog(logData).catch(error => {
      logger.error('Error logging logout activity:', error);
    });
  }

  next();
};


