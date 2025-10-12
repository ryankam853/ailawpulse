import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';



// 計算指定月份的基金數據
export const calculateMonthlyFund = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { year, month } = req.body;
    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when calculating monthly fund');
      return res.status(401).json({ message: '用戶未認證' });
    }

    logger.info(`Calculating monthly fund for ${year}-${month} by user ${userId}`);

    // 驗證輸入
    if (!year || !month || month < 1 || month > 12) {
      return res.status(400).json({ message: '請提供有效的年份和月份' });
    }

    // 檢查是否已存在該月份的記錄
    const existingRecord = await prisma.monthlyFund.findUnique({
      where: { 
        year_month: {
          year: parseInt(year),
          month: parseInt(month)
        }
      }
    });

    if (existingRecord && existingRecord.isCalculated) {
      return res.status(400).json({ message: '該月份已經計算過，請使用更新功能' });
    }

    // 計算該月份的日期範圍
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    // 查詢該月份的所有律師費收入（INCOME 類型，非佣金）
    const incomeRecords = await prisma.financialRecord.findMany({
      where: {
        type: 'INCOME',
        isCommission: false,
        date: {
          gte: startDate,
          lte: endDate
        }
      }
    });

    // 計算總收入
    const totalIncome = incomeRecords.reduce((sum, record) => sum + record.amount, 0);
    
    // 計算租金和營運基金金額（各10%）
    const rentAmount = totalIncome * 0.1;
    const operationalFundAmount = totalIncome * 0.1;

    // 獲取上個月的累積餘額
    let previousBalance = 0;
    const previousMonth = month === 1 ? 12 : month - 1;
    const previousYear = month === 1 ? year - 1 : year;
    
    const previousRecord = await prisma.monthlyFund.findUnique({
      where: {
        year_month: {
          year: previousYear,
          month: previousMonth
        }
      }
    });

    if (previousRecord) {
      previousBalance = previousRecord.accumulatedFundBalance;
    }

    // 查詢本月已有的支出記錄（如果重新計算的話）
    const existingFund = await prisma.monthlyFund.findUnique({
      where: {
        year_month: {
          year: parseInt(year),
          month: parseInt(month)
        }
      },
      include: {
        expenses: true
      }
    });

    // 計算本月已審核的支出總額
    let totalApprovedExpenses = 0;
    if (existingFund && existingFund.expenses) {
      totalApprovedExpenses = existingFund.expenses
        .filter(expense => expense.isApproved) // 只計算已審核的支出
        .reduce((sum, expense) => sum + expense.amount, 0);
    }

    // 計算新的累積餘額：上月餘額 + 本月營運基金 - 本月已審核支出
    const accumulatedFundBalance = previousBalance + operationalFundAmount - totalApprovedExpenses;

    // 創建或更新記錄
    const monthlyFund = await prisma.monthlyFund.upsert({
      where: {
        year_month: {
          year: parseInt(year),
          month: parseInt(month)
        }
      },
      update: {
        totalIncome,
        rentAmount,
        operationalFundAmount,
        accumulatedFundBalance,
        isCalculated: true,
        calculatedAt: new Date(),
        calculatedById: userId,
        updatedById: userId
      },
      create: {
        year: parseInt(year),
        month: parseInt(month),
        totalIncome,
        rentAmount,
        operationalFundAmount,
        accumulatedFundBalance,
        isCalculated: true,
        calculatedAt: new Date(),
        calculatedById: userId,
        createdById: userId,
        updatedById: userId
      },
      include: {
        calculatedBy: {
          select: { id: true, name: true, username: true }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    logger.info(`Monthly fund calculated successfully for ${year}-${month}: income=${totalIncome}, rent=${rentAmount}, fund=${operationalFundAmount}`);
    
    res.json({
      monthlyFund,
      summary: {
        totalIncomeRecords: incomeRecords.length,
        totalIncome,
        rentAmount,
        operationalFundAmount,
        accumulatedFundBalance,
        previousBalance
      }
    });

  } catch (error) {
    logger.error('Error calculating monthly fund:', error);
    res.status(500).json({ 
      message: '計算每月基金失敗', 
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取每月基金列表
export const getMonthlyFunds = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      year,
      isCalculated,
      isApproved,
      rentPaid
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    // 篩選條件
    if (year) where.year = parseInt(year as string);
    if (isCalculated !== undefined) where.isCalculated = isCalculated === 'true';
    if (isApproved !== undefined) where.isApproved = isApproved === 'true';
    if (rentPaid !== undefined) where.rentPaid = rentPaid === 'true';

    const [funds, total] = await Promise.all([
      prisma.monthlyFund.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: [
          { year: 'desc' },
          { month: 'desc' }
        ],
        include: {
          calculatedBy: {
            select: { id: true, name: true, username: true }
          },
          approvedBy: {
            select: { id: true, name: true, username: true }
          },
          createdBy: {
            select: { id: true, name: true, username: true }
          },
          _count: {
            select: { expenses: true }
          }
        }
      }),
      prisma.monthlyFund.count({ where })
    ]);

    logger.info(`Retrieved ${funds.length} monthly funds`);
    res.json({
      funds,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });

  } catch (error) {
    logger.error('Error fetching monthly funds:', error);
    res.status(500).json({ 
      message: '獲取每月基金列表失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取單個月份基金詳情
export const getMonthlyFundById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const fund = await prisma.monthlyFund.findUnique({
      where: { id },
      include: {
        expenses: {
          include: {
            approvedBy: {
              select: { id: true, name: true, username: true }
            },
            createdBy: {
              select: { id: true, name: true, username: true }
            }
          },
          orderBy: { expenseDate: 'desc' }
        },
        calculatedBy: {
          select: { id: true, name: true, username: true }
        },
        approvedBy: {
          select: { id: true, name: true, username: true }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    if (!fund) {
      return res.status(404).json({ message: '每月基金記錄不存在' });
    }

    // 計算支出統計
    const totalExpenses = fund.expenses.reduce((sum: number, expense: any) => sum + expense.amount, 0);
    const approvedExpenses = fund.expenses.filter((e: any) => e.isApproved).reduce((sum: number, expense: any) => sum + expense.amount, 0);
    const pendingExpenses = fund.expenses.filter((e: any) => !e.isApproved).reduce((sum: number, expense: any) => sum + expense.amount, 0);

    res.json({
      fund,
      expenseStats: {
        total: totalExpenses,
        approved: approvedExpenses,
        pending: pendingExpenses,
        count: fund.expenses.length
      }
    });

  } catch (error) {
    logger.error('Error fetching monthly fund details:', error);
    res.status(500).json({ 
      message: '獲取每月基金詳情失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 標記租金已付
export const markRentPaid = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { rentPaidAmount, rentNotes } = req.body;
    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when marking rent as paid');
      return res.status(401).json({ message: '用戶未認證' });
    }

    const updatedFund = await prisma.monthlyFund.update({
      where: { id },
      data: {
        rentPaid: true,
        rentPaidDate: new Date(),
        rentPaidAmount: rentPaidAmount || undefined,
        rentNotes: rentNotes || undefined,
        updatedById: userId
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    logger.info(`Rent marked as paid for monthly fund ${id} by user ${userId}`);
    res.json(updatedFund);

  } catch (error) {
    logger.error('Error marking rent as paid:', error);
    res.status(500).json({ 
      message: '標記租金已付失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 審核每月基金
export const approveMonthlyFund = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when approving monthly fund');
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查用戶權限（通常只有管理員可以審核）
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以審核' });
    }

    const updatedFund = await prisma.monthlyFund.update({
      where: { id },
      data: {
        isApproved: true,
        approvedAt: new Date(),
        approvedById: userId,
        updatedById: userId
      },
      include: {
        approvedBy: {
          select: { id: true, name: true, username: true }
        },
        calculatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    logger.info(`Monthly fund approved: ${id} by user ${userId}`);
    res.json(updatedFund);

  } catch (error) {
    logger.error('Error approving monthly fund:', error);
    res.status(500).json({ 
      message: '審核每月基金失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 刪除每月基金記錄
export const deleteMonthlyFund = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when deleting monthly fund');
      return res.status(401).json({ message: '用戶未認證' });
    }

    logger.info(`Deleting monthly fund ${id} by user ${userId}`);

    // 檢查基金記錄是否存在
    const fund = await prisma.monthlyFund.findUnique({
      where: { id },
      include: {
        expenses: true
      }
    });

    if (!fund) {
      return res.status(404).json({ message: '每月基金記錄不存在' });
    }

    // 如果是已審核的基金，需要密碼驗證
    if (fund.isApproved) {
      if (!password) {
        return res.status(400).json({ message: '刪除已審核的基金記錄需要輸入密碼' });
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

      logger.info(`Password verified for deleting approved fund ${id} by user ${userId}`);
    }

    // 使用事務刪除基金記錄和相關支出
    await prisma.$transaction(async (prisma) => {
      // 1. 先刪除相關的支出記錄
      await prisma.operationalFundExpense.deleteMany({
        where: { monthlyFundId: id }
      });

      // 2. 再刪除基金記錄
      await prisma.monthlyFund.delete({
        where: { id }
      });
    });

    logger.info(`Monthly fund deleted successfully: ${id} by user ${userId}`);
    res.json({ message: '每月基金記錄已刪除' });

  } catch (error) {
    logger.error('Error deleting monthly fund:', error);
    if (error instanceof Error && error.message.includes('Record to delete does not exist')) {
      res.status(404).json({ message: '每月基金記錄不存在' });
    } else {
      res.status(500).json({ 
        message: '刪除每月基金記錄失敗', 
        error: error instanceof Error ? error.message : '未知錯誤' 
      });
    }
  }
};

// 獲取每月基金統計
export const getMonthlyFundStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { year } = req.query;
    const currentYear = year ? parseInt(year as string) : new Date().getFullYear();

    // 獲取當前年度的統計
    const yearlyFunds = await prisma.monthlyFund.findMany({
      where: { year: currentYear },
      orderBy: { month: 'asc' }
    });

    // 計算統計數據
    const totalIncome = yearlyFunds.reduce((sum, fund) => sum + fund.totalIncome, 0);
    const totalRent = yearlyFunds.reduce((sum, fund) => sum + fund.rentAmount, 0);
    const totalOperationalFund = yearlyFunds.reduce((sum, fund) => sum + fund.operationalFundAmount, 0);
    const paidRentAmount = yearlyFunds.filter(f => f.rentPaid).reduce((sum, fund) => sum + (fund.rentPaidAmount || fund.rentAmount), 0);
    const unpaidRentAmount = yearlyFunds.filter(f => !f.rentPaid).reduce((sum, fund) => sum + fund.rentAmount, 0);

    // 當前累積餘額（最新月份的餘額）
    const latestFund = yearlyFunds.length > 0 ? yearlyFunds[yearlyFunds.length - 1] : null;
    const currentAccumulatedBalance = latestFund ? latestFund.accumulatedFundBalance : 0;

    // 計算各種狀態的數量
    const calculatedCount = yearlyFunds.filter(f => f.isCalculated).length;
    const approvedCount = yearlyFunds.filter(f => f.isApproved).length;
    const rentPaidCount = yearlyFunds.filter(f => f.rentPaid).length;

    const stats = {
      year: currentYear,
      totalMonths: yearlyFunds.length,
      totalIncome,
      totalRent,
      totalOperationalFund,
      currentAccumulatedBalance,
      rentStats: {
        totalRent,
        paidAmount: paidRentAmount,
        unpaidAmount: unpaidRentAmount,
        paidCount: rentPaidCount,
        unpaidCount: yearlyFunds.length - rentPaidCount
      },
      statusCounts: {
        calculated: calculatedCount,
        approved: approvedCount,
        rentPaid: rentPaidCount
      },
      monthlyData: yearlyFunds.map(fund => ({
        month: fund.month,
        totalIncome: fund.totalIncome,
        rentAmount: fund.rentAmount,
        operationalFundAmount: fund.operationalFundAmount,
        accumulatedFundBalance: fund.accumulatedFundBalance,
        isCalculated: fund.isCalculated,
        isApproved: fund.isApproved,
        rentPaid: fund.rentPaid
      }))
    };

    res.json(stats);

  } catch (error) {
    logger.error('Error fetching monthly fund stats:', error);
    res.status(500).json({ 
      message: '獲取每月基金統計失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取基金軌跡（從最早月份到指定月份）
export const getMonthlyFundTrail = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { year, month } = req.params;
    const targetYear = parseInt(year);
    const targetMonth = parseInt(month);

    if (!targetYear || !targetMonth || targetMonth < 1 || targetMonth > 12) {
      return res.status(400).json({ message: '無效的年份或月份' });
    }

    // 獲取所有基金記錄到目標月份為止，按時間順序排序
    const allFunds = await prisma.monthlyFund.findMany({
      where: {
        OR: [
          { year: { lt: targetYear } },
          {
            year: targetYear,
            month: { lte: targetMonth }
          }
        ]
      },
      include: {
        calculatedBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      },
      orderBy: [
        { year: 'asc' },
        { month: 'asc' }
      ]
    });

    if (allFunds.length === 0) {
      return res.status(404).json({ message: '沒有找到任何基金記錄' });
    }

    const trail = [];
    let currentYearBalance = 0; // 當前年度累積餘額
    let currentYear: number | null = null;

    for (const fund of allFunds) {
      // 檢查是否進入新年度
      if (currentYear !== fund.year) {
        // 如果是新年度，重置年度累積餘額
        // 但如果有上一年的資料，上一年的最終餘額應該成為這一年的期初餘額
        if (currentYear !== null && trail.length > 0) {
          // 找到上一年的最後一個月記錄
          const lastYearRecords = trail.filter(item => item.year === currentYear);
          if (lastYearRecords.length > 0) {
            const lastRecord = lastYearRecords[lastYearRecords.length - 1];
            currentYearBalance = lastRecord.monthEndBalance;
          }
        } else {
          // 第一年，從0開始
          currentYearBalance = 0;
        }
        currentYear = fund.year;
      }

      // 獲取該月份的支出記錄
      const expenses = await prisma.operationalFundExpense.findMany({
        where: {
          monthlyFundId: fund.id,
          isApproved: true
        },
        select: {
          amount: true,
          description: true,
          category: true,
          expenseDate: true
        }
      });

      const monthlyExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const monthStartBalance = currentYearBalance;
      const monthEndBalance = monthStartBalance + fund.operationalFundAmount - monthlyExpenses;
      
      trail.push({
        year: fund.year,
        month: fund.month,
        yearMonth: `${fund.year}-${fund.month.toString().padStart(2, '0')}`,
        totalIncome: fund.totalIncome,
        rentAmount: fund.rentAmount,
        operationalFundAmount: fund.operationalFundAmount,
        monthStartBalance,
        monthlyExpenses,
        monthEndBalance,
        expenseCount: expenses.length,
        expenses,
        isApproved: fund.isApproved,
        calculatedAt: fund.calculatedAt?.toISOString(),
        calculatedBy: fund.calculatedBy,
        approvedBy: fund.approvedBy
      });

      // 更新當前年度累積餘額
      currentYearBalance = monthEndBalance;
    }

    // 計算摘要統計
    const summary = {
      startDate: trail.length > 0 ? `${trail[0].year}年${trail[0].month}月` : null,
      endDate: trail.length > 0 ? `${trail[trail.length - 1].year}年${trail[trail.length - 1].month}月` : null,
      totalMonths: trail.length,
      finalBalance: trail.length > 0 ? trail[trail.length - 1].monthEndBalance : 0,
      totalOperationalFund: trail.reduce((sum, item) => sum + item.operationalFundAmount, 0),
      totalExpenses: trail.reduce((sum, item) => sum + item.monthlyExpenses, 0)
    };

    res.json({
      trail,
      summary,
      targetMonth: {
        year: targetYear,
        month: targetMonth
      }
    });
  } catch (error) {
    console.error('獲取基金軌跡失敗:', error);
    res.status(500).json({ message: '獲取基金軌跡失敗' });
  }
}; 
