import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';



// 創建營運基金支出
export const createOperationalFundExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      monthlyFundId,
      amount,
      description,
      category,
      expenseDate,
      vendor,
      receiptNumber,
      notes
    } = req.body;
    const userId = req.user?.id;

    logger.info(`Creating operational fund expense by user ${userId}`);

    // 驗證必填欄位
    if (!monthlyFundId || !amount || !description || !category || !expenseDate) {
      return res.status(400).json({ message: '月份基金ID、金額、描述、類別和支出日期為必填欄位' });
    }

    // 驗證金額
    if (amount <= 0) {
      return res.status(400).json({ message: '金額必須大於 0' });
    }

    // 驗證月份基金是否存在
    const monthlyFund = await prisma.monthlyFund.findUnique({
      where: { id: monthlyFundId }
    });

    if (!monthlyFund) {
      return res.status(400).json({ message: '指定的月份基金不存在' });
    }

    // 創建支出記錄
    const expense = await prisma.operationalFundExpense.create({
      data: {
        monthlyFundId,
        amount: parseFloat(amount),
        description,
        category,
        expenseDate: new Date(expenseDate),
        vendor: vendor || null,
        receiptNumber: receiptNumber || null,
        notes: notes || null,
        createdById: userId,
        updatedById: userId
      },
      include: {
        monthlyFund: {
          select: {
            year: true,
            month: true,
            operationalFundAmount: true,
            accumulatedFundBalance: true
          }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    // 注意：創建支出時不扣除餘額，只有審核通過後才扣除

    logger.info(`Operational fund expense created successfully: ${expense.id} by user ${userId}`);
    res.status(201).json(expense);

  } catch (error) {
    logger.error('Error creating operational fund expense:', error);
    res.status(500).json({ 
      message: '創建營運基金支出失敗', 
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取營運基金支出列表
export const getOperationalFundExpenses = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      monthlyFundId,
      category,
      isApproved,
      search,
      startDate,
      endDate
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    // 篩選條件
    if (monthlyFundId) where.monthlyFundId = monthlyFundId as string;
    if (category) where.category = category as string;
    if (isApproved !== undefined) where.isApproved = isApproved === 'true';
    
    // 搜索條件（描述、供應商、收據編號）
    if (search) {
      where.OR = [
        { description: { contains: search as string, mode: 'insensitive' } },
        { vendor: { contains: search as string, mode: 'insensitive' } },
        { receiptNumber: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    // 日期範圍篩選
    if (startDate || endDate) {
      where.expenseDate = {};
      if (startDate) where.expenseDate.gte = new Date(startDate as string);
      if (endDate) where.expenseDate.lte = new Date(endDate as string);
    }

    const [expenses, total] = await Promise.all([
      prisma.operationalFundExpense.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { expenseDate: 'desc' },
        include: {
          monthlyFund: {
            select: {
              year: true,
              month: true,
              operationalFundAmount: true,
              accumulatedFundBalance: true
            }
          },
          approvedBy: {
            select: { id: true, name: true, username: true }
          },
          createdBy: {
            select: { id: true, name: true, username: true }
          },
          updatedBy: {
            select: { id: true, name: true, username: true }
          }
        }
      }),
      prisma.operationalFundExpense.count({ where })
    ]);

    logger.info(`Retrieved ${expenses.length} operational fund expenses`);
    res.json({
      expenses,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });

  } catch (error) {
    logger.error('Error fetching operational fund expenses:', error);
    res.status(500).json({ 
      message: '獲取營運基金支出列表失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取單個營運基金支出
export const getOperationalFundExpenseById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const expense = await prisma.operationalFundExpense.findUnique({
      where: { id },
      include: {
        monthlyFund: {
          select: {
            year: true,
            month: true,
            operationalFundAmount: true,
            accumulatedFundBalance: true
          }
        },
        approvedBy: {
          select: { id: true, name: true, username: true }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    if (!expense) {
      return res.status(404).json({ message: '營運基金支出不存在' });
    }

    res.json(expense);

  } catch (error) {
    logger.error('Error fetching operational fund expense details:', error);
    res.status(500).json({ 
      message: '獲取營運基金支出詳情失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 更新營運基金支出
export const updateOperationalFundExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const updateData = { ...req.body };

    // 移除不能直接更新的欄位
    delete updateData.id;
    delete updateData.createdAt;
    delete updateData.createdById;
    delete updateData.monthlyFundId; // 不允許更改所屬月份基金

    // 處理日期欄位
    if (updateData.expenseDate) {
      updateData.expenseDate = new Date(updateData.expenseDate);
    }

    // 處理數值欄位
    if (updateData.amount) {
      updateData.amount = parseFloat(updateData.amount);
    }

    // 添加更新者ID
    updateData.updatedById = userId;

    logger.info(`Updating operational fund expense ${id} by user ${userId}`);

    const updatedExpense = await prisma.operationalFundExpense.update({
      where: { id },
      data: updateData,
      include: {
        monthlyFund: {
          select: {
            year: true,
            month: true,
            operationalFundAmount: true,
            accumulatedFundBalance: true
          }
        },
        approvedBy: {
          select: { id: true, name: true, username: true }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    logger.info(`Operational fund expense updated successfully: ${id} by user ${userId}`);
    res.json(updatedExpense);

  } catch (error) {
    logger.error('Error updating operational fund expense:', error);
    if (error instanceof Error && error.message.includes('Record to update not found')) {
      res.status(404).json({ message: '營運基金支出不存在' });
    } else {
      res.status(500).json({ 
        message: '更新營運基金支出失敗', 
        error: error instanceof Error ? error.message : '未知錯誤' 
      });
    }
  }
};

// 刪除營運基金支出
export const deleteOperationalFundExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    const userId = req.user?.id;

    logger.info(`Deleting operational fund expense ${id} by user ${userId}`);

    // 檢查支出是否存在
    const expense = await prisma.operationalFundExpense.findUnique({
      where: { id },
      include: {
        monthlyFund: true
      }
    });

    if (!expense) {
      return res.status(404).json({ message: '營運基金支出不存在' });
    }

    // 如果是已審核的支出，需要密碼驗證
    if (expense.isApproved) {
      if (!password) {
        return res.status(400).json({ message: '刪除已審核的支出需要輸入密碼' });
      }

      // 驗證用戶密碼
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return res.status(404).json({ message: '用戶不存在' });
      }

      const bcrypt = require('bcrypt');
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(400).json({ message: '密碼錯誤' });
      }

      logger.info(`Password verified for deleting approved expense ${id} by user ${userId}`);

      // 刪除已審核的支出時，需要恢復累積餘額
      await prisma.$transaction(async (prisma) => {
        // 1. 恢復累積餘額
        await prisma.monthlyFund.update({
          where: { id: expense.monthlyFundId },
          data: {
            accumulatedFundBalance: {
              increment: expense.amount
            }
          }
        });

        // 2. 刪除支出記錄
        await prisma.operationalFundExpense.delete({
          where: { id }
        });
      });
    } else {
      // 未審核的支出直接刪除
      await prisma.operationalFundExpense.delete({
        where: { id }
      });
    }

    logger.info(`Operational fund expense deleted successfully: ${id} by user ${userId}`);
    res.json({ message: '營運基金支出已刪除' });

  } catch (error) {
    logger.error('Error deleting operational fund expense:', error);
    if (error instanceof Error && error.message.includes('Record to delete does not exist')) {
      res.status(404).json({ message: '營運基金支出不存在' });
    } else {
      res.status(500).json({ 
        message: '刪除營運基金支出失敗', 
        error: error instanceof Error ? error.message : '未知錯誤' 
      });
    }
  }
};

// 審核營運基金支出
export const approveOperationalFundExpense = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { approvalNotes } = req.body;
    const userId = req.user?.id;

    // 檢查用戶權限（通常只有管理員可以審核）
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以審核' });
    }

    // 先獲取支出詳情
    const expense = await prisma.operationalFundExpense.findUnique({
      where: { id },
      select: {
        amount: true,
        monthlyFundId: true,
        isApproved: true
      }
    });

    if (!expense) {
      return res.status(404).json({ message: '營運基金支出不存在' });
    }

    if (expense.isApproved) {
      return res.status(400).json({ message: '支出已經審核過了' });
    }

    // 使用事務更新支出狀態並扣除累積餘額
    const updatedExpense = await prisma.$transaction(async (prisma) => {
      // 1. 更新支出狀態為已審核
      const approved = await prisma.operationalFundExpense.update({
        where: { id },
        data: {
          isApproved: true,
          approvedAt: new Date(),
          approvedById: userId,
          approvalNotes: approvalNotes || null,
          updatedById: userId
        },
        include: {
          monthlyFund: {
            select: {
              year: true,
              month: true,
              operationalFundAmount: true,
              accumulatedFundBalance: true
            }
          },
          approvedBy: {
            select: { id: true, name: true, username: true }
          },
          createdBy: {
            select: { id: true, name: true, username: true }
          }
        }
      });

      // 2. 從累積餘額中扣除支出金額
      await prisma.monthlyFund.update({
        where: { id: expense.monthlyFundId },
        data: {
          accumulatedFundBalance: {
            decrement: expense.amount
          }
        }
      });

      return approved;
    });

    logger.info(`Operational fund expense approved: ${id} by user ${userId}`);
    res.json(updatedExpense);

  } catch (error) {
    logger.error('Error approving operational fund expense:', error);
    res.status(500).json({ 
      message: '審核營運基金支出失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取營運基金支出統計
export const getOperationalFundExpenseStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { year, monthlyFundId } = req.query;
    const currentYear = year ? parseInt(year as string) : new Date().getFullYear();

    // 暫時返回空統計
    const stats = {
      year: currentYear,
      totalExpenses: 0,
      approvedExpenses: 0,
      pendingExpenses: 0,
      totalCount: 0,
      approvedCount: 0,
      pendingCount: 0,
      categoryStats: {},
      monthlyStats: []
    };

    res.json(stats);

  } catch (error) {
    logger.error('Error fetching operational fund expense stats:', error);
    res.status(500).json({ 
      message: '獲取營運基金支出統計失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
}; 
