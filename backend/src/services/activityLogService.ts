import { LogAction, LogModule, LogStatus, Prisma } from '@prisma/client';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';

// 日誌記錄接口
export interface ActivityLogData {
  userId?: string; // 改為可選，支援已刪除用戶的日誌
  action: LogAction;
  module: LogModule;
  resourceId?: string;
  resourceType?: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  status: LogStatus;
  metadata?: any;
  userSnapshot?: any; // 新增用戶快照欄位
}

// 記錄用戶活動日誌
export const createActivityLog = async (data: ActivityLogData) => {
  try {
    const logData: any = {
      action: data.action,
      module: data.module,
      resourceId: data.resourceId,
      resourceType: data.resourceType,
      description: data.description,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      status: data.status,
      metadata: data.metadata ? JSON.parse(JSON.stringify(data.metadata)) : null
    };

  // 如果有 userId，先檢查用戶是否存在；否則設置用戶快照
  if (data.userId) {
    try {
      const userExists = await prisma.user.findUnique({
        where: { id: data.userId },
        select: { id: true }
      });
      
      if (userExists) {
        logData.userId = data.userId;
      } else {
        // 用戶不存在，記錄為用戶快照
        logData.userSnapshot = data.userSnapshot || 'deleted user';
      }
    } catch (error) {
      // 查詢失敗，記錄為用戶快照
      logData.userSnapshot = data.userSnapshot || 'deleted user';
    }
  }
  if (data.userSnapshot && !logData.userId) {
    logData.userSnapshot = data.userSnapshot;
  }

  const log = await prisma.userActivityLog.create({
      data: logData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    logger.info(`Activity log created: ${log.action} on ${log.module} by user ${log.userId || 'deleted user'}`);
    return log;
  } catch (error) {
    logger.error('Error creating activity log:', error);
    throw error;
  }
};

// 獲取日誌列表（支援分頁、篩選）
export const getActivityLogs = async (params: {
  page?: number;
  limit?: number;
  userId?: string;
  action?: LogAction;
  module?: LogModule;
  status?: LogStatus;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}) => {
  try {
    const {
      page = 1,
      limit = 20,
      userId,
      action,
      module,
      status,
      startDate,
      endDate,
      search
    } = params;

    const skip = (page - 1) * limit;

    // 構建查詢條件
    const where: Prisma.UserActivityLogWhereInput = {};

    if (userId) {
      where.userId = userId;
    }

    if (action) {
      where.action = action;
    }

    if (module) {
      where.module = module;
    }

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { resourceType: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { username: { contains: search, mode: 'insensitive' } } }
      ];
    }

    // 執行查詢
    const [logs, total] = await Promise.all([
      prisma.userActivityLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.userActivityLog.count({ where })
    ]);

    // 處理已刪除用戶的顯示
    const processedLogs = logs.map(log => {
      const logWithSnapshot = log as any; // 使用 any 類型來訪問 userSnapshot
      if (!log.user && logWithSnapshot.userSnapshot) {
        // 如果用戶已被刪除，使用快照信息
        return {
          ...log,
          user: {
            id: logWithSnapshot.userSnapshot.id,
            name: logWithSnapshot.userSnapshot.name,
            username: logWithSnapshot.userSnapshot.username,
            isDeleted: true // 標記為已刪除
          }
        };
      }
      return log;
    });

    return {
      logs: processedLogs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    logger.error('Error fetching activity logs:', error);
    throw error;
  }
};

// 獲取日誌統計
export const getActivityLogStats = async (params: {
  startDate?: Date;
  endDate?: Date;
  userId?: string;
}) => {
  try {
    const { startDate, endDate, userId } = params;

    const where: Prisma.UserActivityLogWhereInput = {};

    if (userId) {
      where.userId = userId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    // 按操作類型統計
    const actionStats = await prisma.userActivityLog.groupBy({
      by: ['action'],
      where,
      _count: {
        action: true
      }
    });

    // 按模塊統計
    const moduleStats = await prisma.userActivityLog.groupBy({
      by: ['module'],
      where,
      _count: {
        module: true
      }
    });

    // 按狀態統計
    const statusStats = await prisma.userActivityLog.groupBy({
      by: ['status'],
      where,
      _count: {
        status: true
      }
    });

    // 按用戶統計
    const userStats = await prisma.userActivityLog.groupBy({
      by: ['userId'],
      where,
      _count: {
        userId: true
      }
    });

    // 總計
    const total = await prisma.userActivityLog.count({ where });

    return {
      total,
      actionStats,
      moduleStats,
      statusStats,
      userStats
    };
  } catch (error) {
    logger.error('Error fetching activity log stats:', error);
    throw error;
  }
};

// 清理舊日誌（保留兩個月）
export const cleanupOldLogs = async () => {
  try {
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

    const result = await prisma.userActivityLog.deleteMany({
      where: {
        createdAt: {
          lt: twoMonthsAgo
        }
      }
    });

    logger.info(`Cleaned up ${result.count} old activity logs`);
    return result.count;
  } catch (error) {
    logger.error('Error cleaning up old logs:', error);
    throw error;
  }
};

// 導出日誌為 CSV 格式
export const exportActivityLogs = async (params: {
  userId?: string;
  action?: LogAction;
  module?: LogModule;
  status?: LogStatus;
  startDate?: Date;
  endDate?: Date;
}) => {
  try {
    const where: Prisma.UserActivityLogWhereInput = {};

    if (params.userId) {
      where.userId = params.userId;
    }

    if (params.action) {
      where.action = params.action;
    }

    if (params.module) {
      where.module = params.module;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.startDate || params.endDate) {
      where.createdAt = {};
      if (params.startDate) {
        where.createdAt.gte = params.startDate;
      }
      if (params.endDate) {
        where.createdAt.lte = params.endDate;
      }
    }

    const logs = await prisma.userActivityLog.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return logs;
  } catch (error) {
    logger.error('Error exporting activity logs:', error);
    throw error;
  }
}; 