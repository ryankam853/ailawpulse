// 暫時禁用固定費用管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取固定開銷列表
export const getFixedExpenses = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', category, isActive } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (category) {
      where.category = category;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const [fixedExpenses, total] = await Promise.all([
      prisma.fixedExpense.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: {
            select: { id: true, name: true, contactPerson: true, phone: true }
          },
          createdBy: {
            select: { id: true, name: true }
          },
          updatedBy: {
            select: { id: true, name: true }
          },
          payments: {
            orderBy: { paymentDate: 'desc' },
            take: 1
          }
        }
      }),
      prisma.fixedExpense.count({ where })
    ]);

    res.json({
      fixedExpenses,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('獲取固定開銷列表失敗:', error);
    res.status(500).json({ error: '獲取固定開銷列表失敗' });
  }
};

// 創建固定開銷
export const createFixedExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      category,
      amount,
      paymentDay,
      vendorId,
      description,
      startDate,
      endDate,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    if (!name || !category || !amount || !paymentDay || !startDate) {
      return res.status(400).json({ error: '名稱、類別、金額、付款日期和開始日期為必填項' });
    }

    if (paymentDay < 1 || paymentDay > 31) {
      return res.status(400).json({ error: '付款日期必須在 1-31 之間' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: '金額必須大於 0' });
    }

    const fixedExpense = await prisma.fixedExpense.create({
      data: {
        name,
        category,
        amount,
        paymentDay,
        vendorId: vendorId || null,
        description,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        notes,
        createdById: userId
      },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true }
        },
        createdBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'CREATE',
        module: 'FIXED_EXPENSE',
        description: `創建固定開銷: ${name}`,
        metadata: { details: `創建固定開銷: ${name}` },
        status: 'SUCCESS'
      }
    });

    res.status(201).json(fixedExpense);
  } catch (error) {
    console.error('創建固定開銷失敗:', error);
    res.status(500).json({ error: '創建固定開銷失敗' });
  }
};

// 獲取固定開銷詳情
export const getFixedExpense = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const fixedExpense = await prisma.fixedExpense.findUnique({
      where: { id },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true, email: true, address: true }
        },
        createdBy: {
          select: { id: true, name: true }
        },
        updatedBy: {
          select: { id: true, name: true }
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
          include: {
            createdBy: {
              select: { id: true, name: true }
            }
          }
        }
      }
    });

    if (!fixedExpense) {
      return res.status(404).json({ error: '固定開銷不存在' });
    }

    res.json(fixedExpense);
  } catch (error) {
    console.error('獲取固定開銷詳情失敗:', error);
    res.status(500).json({ error: '獲取固定開銷詳情失敗' });
  }
};

// 更新固定開銷
export const updateFixedExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      amount,
      paymentDay,
      vendorId,
      description,
      startDate,
      endDate,
      notes,
      isActive
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const existingFixedExpense = await prisma.fixedExpense.findUnique({
      where: { id }
    });

    if (!existingFixedExpense) {
      return res.status(404).json({ error: '固定開銷不存在' });
    }

    if (paymentDay && (paymentDay < 1 || paymentDay > 31)) {
      return res.status(400).json({ error: '付款日期必須在 1-31 之間' });
    }

    if (amount && amount <= 0) {
      return res.status(400).json({ error: '金額必須大於 0' });
    }

    const fixedExpense = await prisma.fixedExpense.update({
      where: { id },
      data: {
        name,
        category,
        amount,
        paymentDay,
        vendorId: vendorId || null,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : null,
        notes,
        isActive,
        updatedById: userId
      },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true }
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
        module: 'FIXED_EXPENSE',
        description: `更新固定開銷: ${fixedExpense.name}`,
        metadata: { details: `更新固定開銷: ${fixedExpense.name}` },
        status: 'SUCCESS'
      }
    });

    res.json(fixedExpense);
  } catch (error) {
    console.error('更新固定開銷失敗:', error);
    res.status(500).json({ error: '更新固定開銷失敗' });
  }
};

// 刪除固定開銷
export const deleteFixedExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const fixedExpense = await prisma.fixedExpense.findUnique({
      where: { id },
      include: {
        payments: true
      }
    });

    if (!fixedExpense) {
      return res.status(404).json({ error: '固定開銷不存在' });
    }

    // 檢查是否有付款記錄
    if (fixedExpense.payments.length > 0) {
      return res.status(400).json({ 
        error: '無法刪除固定開銷，存在付款記錄' 
      });
    }

    await prisma.fixedExpense.delete({
      where: { id }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'DELETE',
        module: 'FIXED_EXPENSE',
        description: `刪除固定開銷: ${fixedExpense.name}`,
        metadata: { details: `刪除固定開銷: ${fixedExpense.name}` },
        status: 'SUCCESS'
      }
    });

    res.json({ message: '固定開銷刪除成功' });
  } catch (error) {
    console.error('刪除固定開銷失敗:', error);
    res.status(500).json({ error: '刪除固定開銷失敗' });
  }
};

// 獲取即將到期的固定開銷
export const getUpcomingFixedExpenses = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // 獲取本月和下月的固定開銷
    const fixedExpenses = await prisma.fixedExpense.findMany({
      where: {
        isActive: true,
        OR: [
          { endDate: null },
          { endDate: { gte: today } }
        ]
      },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true }
        },
        payments: {
          where: {
            paymentDate: {
              gte: new Date(currentYear, currentMonth, 1),
              lt: new Date(currentYear, currentMonth + 1, 1)
            }
          }
        }
      },
      orderBy: { paymentDay: 'asc' }
    });

    // 計算每個固定開銷的狀態
    const upcomingExpenses = fixedExpenses.map(expense => {
      const hasPaidThisMonth = expense.payments.length > 0;
      const daysUntilPayment = expense.paymentDay - currentDay;
      
      return {
        ...expense,
        hasPaidThisMonth,
        daysUntilPayment,
        isOverdue: daysUntilPayment < 0 && !hasPaidThisMonth,
        isDueSoon: daysUntilPayment >= 0 && daysUntilPayment <= 7 && !hasPaidThisMonth
      };
    });

    res.json(upcomingExpenses);
  } catch (error) {
    console.error('獲取即將到期的固定開銷失敗:', error);
    res.status(500).json({ error: '獲取即將到期的固定開銷失敗' });
  }
};

// 記錄付款
export const recordPayment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      paymentDate,
      amount,
      paymentMethod,
      receiptNumber,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const fixedExpense = await prisma.fixedExpense.findUnique({
      where: { id }
    });

    if (!fixedExpense) {
      return res.status(404).json({ error: '固定開銷不存在' });
    }

    if (!paymentDate || !amount) {
      return res.status(400).json({ error: '付款日期和金額為必填項' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: '金額必須大於 0' });
    }

    const payment = await prisma.fixedExpensePayment.create({
      data: {
        fixedExpenseId: id,
        paymentDate: new Date(paymentDate),
        amount,
        paymentMethod,
        receiptNumber,
        notes,
        createdById: userId
      },
      include: {
        fixedExpense: {
          include: {
            vendor: {
              select: { id: true, name: true }
            }
          }
        },
        createdBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'PAYMENT',
        module: 'FIXED_EXPENSE',
        description: `記錄固定開銷付款: ${fixedExpense.name}, 金額: ${amount}`,
        metadata: { details: `記錄固定開銷付款: ${fixedExpense.name}, 金額: ${amount}` },
        status: 'SUCCESS'
      }
    });

    res.status(201).json(payment);
  } catch (error) {
    console.error('記錄付款失敗:', error);
    res.status(500).json({ error: '記錄付款失敗' });
  }
}; 
*/

export default {}; 