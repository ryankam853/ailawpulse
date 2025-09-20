import { Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { createActivityLog, getActivityLogs, getActivityLogStats, cleanupOldLogs, exportActivityLogs } from '../services/activityLogService';
import { LogAction, LogModule, LogStatus } from '@prisma/client';



// 獲取活動日誌列表
export const getActivityLogsController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, module, action, status, userId, startDate, endDate } = req.query;
    
    const result = await getActivityLogs({
      page: Number(page),
      limit: Number(limit),
      module: module as LogModule,
      action: action as LogAction,
      status: status as LogStatus,
      userId: userId as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined
    });

    res.json(result);
  } catch (error) {
    console.error('獲取活動日誌失敗:', error);
    res.status(500).json({ message: '獲取活動日誌失敗' });
  }
};

// 創建活動日誌
export const createActivityLogController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { module, action, description, status = 'SUCCESS', resourceId, resourceType, metadata } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const log = await createActivityLog({
      userId,
      module,
      action,
      description,
      status,
      resourceId,
      resourceType,
      metadata
    });

    res.status(201).json(log);
  } catch (error) {
    console.error('創建活動日誌失敗:', error);
    res.status(500).json({ message: '創建活動日誌失敗' });
  }
};

// 獲取特定日誌詳情
export const getActivityLogByIdController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const log = await prisma.userActivityLog.findUnique({
      where: { id },
      include: {
        user: true
      }
    });

    if (!log) {
      return res.status(404).json({ message: '日誌不存在' });
    }

    res.json(log);
  } catch (error) {
    console.error('獲取日誌詳情失敗:', error);
    res.status(500).json({ message: '獲取日誌詳情失敗' });
  }
};

// 刪除活動日誌
export const deleteActivityLogController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查用戶權限
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    await prisma.userActivityLog.delete({
      where: { id }
    });

    res.json({ message: '日誌刪除成功' });
  } catch (error) {
    console.error('刪除日誌失敗:', error);
    res.status(500).json({ message: '刪除日誌失敗' });
  }
};

// 獲取日誌統計
export const getLogStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { startDate, endDate, userId } = req.query;
    
    const result = await getActivityLogStats({
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      userId: userId as string
    });

    res.json(result);
  } catch (error) {
    console.error('獲取日誌統計失敗:', error);
    res.status(500).json({ message: '獲取日誌統計失敗' });
  }
};

// 清理舊日誌
export const cleanupLogs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查用戶權限
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    const deletedCount = await cleanupOldLogs();
    res.json({ message: `成功清理 ${deletedCount} 條舊日誌` });
  } catch (error) {
    console.error('清理日誌失敗:', error);
    res.status(500).json({ message: '清理日誌失敗' });
  }
};

// 導出日誌
export const exportLogs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, action, module, status, startDate, endDate } = req.query;
    
    const logs = await exportActivityLogs({
      userId: userId as string,
      action: action as LogAction,
      module: module as LogModule,
      status: status as LogStatus,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined
    });

    // 設置 CSV 響應頭
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=activity-logs.csv');

    // 生成 CSV 內容
    const csvHeader = '時間,用戶,操作,模塊,描述,狀態,IP地址\n';
    const csvContent = logs.map(log => {
      const user = log.user || { name: '已刪除用戶', username: 'N/A' };
      return `${log.createdAt},${user.name},${log.action},${log.module},${log.description},${log.status},${log.ipAddress || 'N/A'}`;
    }).join('\n');

    res.send(csvHeader + csvContent);
  } catch (error) {
    console.error('導出日誌失敗:', error);
    res.status(500).json({ message: '導出日誌失敗' });
  }
};
