// 暫時禁用軟件續費功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取續期記錄列表
export const getSoftwareRenewals = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', status, equipmentId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { notes: { contains: search as string, mode: 'insensitive' } },
        { receiptNumber: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (status) {
      where.status = status;
    }

    if (equipmentId) {
      where.equipmentPurchaseId = equipmentId;
    }

    const [renewals, total] = await Promise.all([
      prisma.softwareRenewal.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { renewalDate: 'desc' },
        include: {
          equipmentPurchase: {
            include: {
              vendor: {
                select: { id: true, name: true, contactPerson: true, phone: true }
              }
            }
          },
          createdBy: {
            select: { id: true, name: true }
          },
          updatedBy: {
            select: { id: true, name: true }
          }
        }
      }),
      prisma.softwareRenewal.count({ where })
    ]);

    res.json({
      renewals,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('獲取續期記錄列表失敗:', error);
    res.status(500).json({ error: '獲取續期記錄列表失敗' });
  }
};

// 創建續期記錄
export const createSoftwareRenewal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      equipmentPurchaseId,
      renewalDate,
      amount,
      duration,
      paymentDate,
      paymentMethod,
      receiptNumber,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    if (!equipmentPurchaseId || !renewalDate || !amount || !duration) {
      return res.status(400).json({ error: '設備ID、續期日期、金額和期間為必填項' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: '金額必須大於 0' });
    }

    if (duration <= 0) {
      return res.status(400).json({ error: '期間必須大於 0' });
    }

    // 檢查設備是否存在
    const equipment = await prisma.equipmentPurchase.findUnique({
      where: { id: equipmentPurchaseId }
    });

    if (!equipment) {
      return res.status(404).json({ error: '設備不存在' });
    }

    if (equipment.type !== 'SOFTWARE') {
      return res.status(400).json({ error: '只能為軟件創建續期記錄' });
    }

    const renewal = await prisma.softwareRenewal.create({
      data: {
        equipmentPurchaseId,
        renewalDate: new Date(renewalDate),
        amount,
        duration,
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        paymentMethod,
        receiptNumber,
        notes,
        createdById: userId
      },
      include: {
        equipmentPurchase: {
          include: {
            vendor: {
              select: { id: true, name: true, contactPerson: true, phone: true }
            }
          }
        },
        createdBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 更新設備的續期日期
    const newRenewalDate = new Date(renewalDate);
    newRenewalDate.setMonth(newRenewalDate.getMonth() + duration);

    await prisma.equipmentPurchase.update({
      where: { id: equipmentPurchaseId },
      data: {
        renewalDate: newRenewalDate
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'CREATE',
        module: 'SOFTWARE_RENEWAL',
        description: `創建軟件續期: ${equipment.name}, 金額: ${amount}`,
        metadata: { details: `創建軟件續期: ${equipment.name}, 金額: ${amount}` },
        status: 'SUCCESS'
      }
    });

    res.status(201).json(renewal);
  } catch (error) {
    console.error('創建續期記錄失敗:', error);
    res.status(500).json({ error: '創建續期記錄失敗' });
  }
};

// 獲取續期記錄詳情
export const getSoftwareRenewal = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const renewal = await prisma.softwareRenewal.findUnique({
      where: { id },
      include: {
        equipmentPurchase: {
          include: {
            vendor: {
              select: { id: true, name: true, contactPerson: true, phone: true, email: true, address: true }
            }
          }
        },
        createdBy: {
          select: { id: true, name: true }
        },
        updatedBy: {
          select: { id: true, name: true }
        }
      }
    });

    if (!renewal) {
      return res.status(404).json({ error: '續期記錄不存在' });
    }

    res.json(renewal);
  } catch (error) {
    console.error('獲取續期記錄詳情失敗:', error);
    res.status(500).json({ error: '獲取續期記錄詳情失敗' });
  }
};

// 更新續期記錄
export const updateSoftwareRenewal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      renewalDate,
      amount,
      duration,
      status,
      paymentDate,
      paymentMethod,
      receiptNumber,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const existingRenewal = await prisma.softwareRenewal.findUnique({
      where: { id }
    });

    if (!existingRenewal) {
      return res.status(404).json({ error: '續期記錄不存在' });
    }

    if (amount && amount <= 0) {
      return res.status(400).json({ error: '金額必須大於 0' });
    }

    if (duration && duration <= 0) {
      return res.status(400).json({ error: '期間必須大於 0' });
    }

    const renewal = await prisma.softwareRenewal.update({
      where: { id },
      data: {
        renewalDate: renewalDate ? new Date(renewalDate) : undefined,
        amount,
        duration,
        status,
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        paymentMethod,
        receiptNumber,
        notes,
        updatedById: userId
      },
      include: {
        equipmentPurchase: {
          include: {
            vendor: {
              select: { id: true, name: true, contactPerson: true, phone: true }
            }
          }
        },
        updatedBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'UPDATE',
        module: 'SOFTWARE_RENEWAL',
        description: `更新軟件續期: ${renewal.equipmentPurchase.name}`,
        metadata: { details: `更新軟件續期: ${renewal.equipmentPurchase.name}` },
        status: 'SUCCESS'
      }
    });

    res.json(renewal);
  } catch (error) {
    console.error('更新續期記錄失敗:', error);
    res.status(500).json({ error: '更新續期記錄失敗' });
  }
};

// 刪除續期記錄
export const deleteSoftwareRenewal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const renewal = await prisma.softwareRenewal.findUnique({
      where: { id },
      include: {
        equipmentPurchase: {
          select: { id: true, name: true }
        }
      }
    });

    if (!renewal) {
      return res.status(404).json({ error: '續期記錄不存在' });
    }

    await prisma.softwareRenewal.delete({
      where: { id }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'DELETE',
        module: 'SOFTWARE_RENEWAL',
        description: `刪除軟件續期: ${renewal.equipmentPurchase.name}`,
        metadata: { details: `刪除軟件續期: ${renewal.equipmentPurchase.name}` },
        status: 'SUCCESS'
      }
    });

    res.json({ message: '續期記錄刪除成功' });
  } catch (error) {
    console.error('刪除續期記錄失敗:', error);
    res.status(500).json({ error: '刪除續期記錄失敗' });
  }
};

// 獲取即將到期的續期
export const getUpcomingRenewals = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const renewals = await prisma.softwareRenewal.findMany({
      where: {
        renewalDate: {
          gte: today,
          lte: thirtyDaysFromNow
        },
        status: 'PENDING'
      },
      include: {
        equipmentPurchase: {
          include: {
            vendor: {
              select: { id: true, name: true, contactPerson: true, phone: true }
            }
          }
        }
      },
      orderBy: { renewalDate: 'asc' }
    });

    // 計算每個續期的狀態
    const upcomingRenewals = renewals.map(renewal => {
      const daysUntilRenewal = Math.ceil((renewal.renewalDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        ...renewal,
        daysUntilRenewal,
        isOverdue: daysUntilRenewal < 0,
        isDueSoon: daysUntilRenewal >= 0 && daysUntilRenewal <= 7
      };
    });

    res.json(upcomingRenewals);
  } catch (error) {
    console.error('獲取即將到期的續期失敗:', error);
    res.status(500).json({ error: '獲取即將到期的續期失敗' });
  }
}; 
*/

export default {}; 