import { WorkLog, Prisma } from '@prisma/client';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';

// 創建工作紀錄
export const createWorkLog = async (data: Prisma.WorkLogCreateInput): Promise<WorkLog> => {
  try {
    return await prisma.workLog.create({ data });
  } catch (error) {
    logger.error('創建工作紀錄失敗:', error);
    throw error;
  }
};

// 獲取案件的所有工作紀錄
export const getWorkLogsByCaseId = async (caseId: string): Promise<WorkLog[]> => {
  try {
    return await prisma.workLog.findMany({
      where: { caseId },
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
        workDate: 'desc'
      }
    });
  } catch (error) {
    logger.error('獲取工作紀錄失敗:', error);
    throw error;
  }
};

// 獲取用戶的所有工作紀錄
export const getWorkLogsByUserId = async (userId: string): Promise<WorkLog[]> => {
  try {
    return await prisma.workLog.findMany({
      where: { userId },
      include: {
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true
          }
        }
      },
      orderBy: {
        workDate: 'desc'
      }
    });
  } catch (error) {
    logger.error('獲取用戶工作紀錄失敗:', error);
    throw error;
  }
};

// 根據ID獲取工作紀錄
export const getWorkLogById = async (id: string): Promise<WorkLog | null> => {
  try {
    return await prisma.workLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true
          }
        }
      }
    });
  } catch (error) {
    logger.error('獲取工作紀錄失敗:', error);
    throw error;
  }
};

// 更新工作紀錄
export const updateWorkLog = async (id: string, data: Prisma.WorkLogUpdateInput): Promise<WorkLog> => {
  try {
    return await prisma.workLog.update({
      where: { id },
      data
    });
  } catch (error) {
    logger.error('更新工作紀錄失敗:', error);
    throw error;
  }
};

// 刪除工作紀錄
export const deleteWorkLog = async (id: string): Promise<WorkLog> => {
  try {
    return await prisma.workLog.delete({
      where: { id }
    });
  } catch (error) {
    logger.error('刪除工作紀錄失敗:', error);
    throw error;
  }
};

// 獲取工作紀錄統計
export const getWorkLogStats = async (userId?: string, caseId?: string) => {
  try {
    const where: Prisma.WorkLogWhereInput = {};
    
    if (userId) where.userId = userId;
    if (caseId) where.caseId = caseId;

    const [totalHours, totalRecords] = await Promise.all([
      prisma.workLog.aggregate({
        where,
        _sum: {
          hours: true
        }
      }),
      prisma.workLog.count({ where })
    ]);

    return {
      totalHours: totalHours._sum.hours || 0,
      totalRecords
    };
  } catch (error) {
    logger.error('獲取工作紀錄統計失敗:', error);
    throw error;
  }
}; 