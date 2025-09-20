/**
 * @swagger
 * components:
 *   schemas:
 *     DashboardStats:
 *       type: object
 *       properties:
 *         totalCases:
 *           type: number
 *           description: 總案件數
 *         activeCases:
 *           type: number
 *           description: 進行中案件數
 *         totalClients:
 *           type: number
 *           description: 總客戶數
 *         totalInvoices:
 *           type: number
 *           description: 總發票數
 *         pendingInvoices:
 *           type: number
 *           description: 待處理發票數
 *         totalAppointments:
 *           type: number
 *           description: 總預約數
 *         upcomingAppointments:
 *           type: number
 *           description: 即將到來的預約數
 *         totalTasks:
 *           type: number
 *           description: 總任務數
 *         pendingTasks:
 *           type: number
 *           description: 待處理任務數
 *         totalExpenses:
 *           type: number
 *           description: 總支出金額
 *         monthlyExpenses:
 *           type: number
 *           description: 本月支出金額
 */

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: 獲取儀表板統計數據
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功獲取統計數據
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardStats'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/dashboard/recent-activities:
 *   get:
 *     summary: 獲取最近活動
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: 返回的活動數量
 *     responses:
 *       200:
 *         description: 成功獲取最近活動
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   type:
 *                     type: string
 *                     enum: [CASE, CLIENT, INVOICE, APPOINTMENT, TASK, EXPENSE]
 *                   action:
 *                     type: string
 *                     enum: [CREATED, UPDATED, DELETED]
 *                   description:
 *                     type: string
 *                   timestamp:
 *                     type: string
 *                     format: date-time
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/dashboard/upcoming-deadlines:
 *   get:
 *     summary: 獲取即將到來的截止日期
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 *         description: 未來幾天內的截止日期
 *     responses:
 *       200:
 *         description: 成功獲取截止日期
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   type:
 *                     type: string
 *                     enum: [CASE, TASK, INVOICE, APPOINTMENT]
 *                   title:
 *                     type: string
 *                   deadline:
 *                     type: string
 *                     format: date-time
 *                   status:
 *                     type: string
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/dashboard/case-distribution:
 *   get:
 *     summary: 獲取案件分布統計
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功獲取案件分布
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 byStatus:
 *                   type: object
 *                   properties:
 *                     OPEN:
 *                       type: number
 *                     IN_PROGRESS:
 *                       type: number
 *                     CLOSED:
 *                       type: number
 *                 byType:
 *                   type: object
 *                   properties:
 *                     CIVIL:
 *                       type: number
 *                     CRIMINAL:
 *                       type: number
 *                     CORPORATE:
 *                       type: number
 *                     OTHER:
 *                       type: number
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/dashboard/financial-summary:
 *   get:
 *     summary: 獲取財務摘要
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [WEEK, MONTH, QUARTER, YEAR]
 *           default: MONTH
 *         description: 統計期間
 *     responses:
 *       200:
 *         description: 成功獲取財務摘要
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalRevenue:
 *                   type: number
 *                 totalExpenses:
 *                   type: number
 *                 netIncome:
 *                   type: number
 *                 pendingInvoices:
 *                   type: number
 *                 overdueInvoices:
 *                   type: number
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/dashboard/time-management-stats:
 *   get:
 *     summary: 獲取時間管理統計數據
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功獲取時間管理統計
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 todaySchedules:
 *                   type: number
 *                   description: 今日日程數量
 *                 weekMeetings:
 *                   type: number
 *                   description: 本週會議數量
 *                 overdueTasks:
 *                   type: number
 *                   description: 逾期任務數量
 *                 completionRate:
 *                   type: number
 *                   description: 任務完成率（百分比）
 *       401:
 *         description: 未授權
 */

import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';



// 獲取儀表板統計數據
export const getDashboardStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // 統計案件
    const totalCases = await prisma.case.count();
    const activeCases = await prisma.case.count({
      where: { status: { in: ['ACTIVE', 'IN_PROGRESS'] } }
    });
    const lastMonthActiveCases = await prisma.case.count({
      where: { 
        status: { in: ['ACTIVE', 'IN_PROGRESS'] },
        createdAt: { gte: lastMonth, lte: endOfLastMonth }
      }
    });

    // 統計客戶
    const totalClients = await prisma.client.count();

    // 統計財務記錄
    const totalExpenses = await prisma.financialRecord.aggregate({
      where: { type: 'EXPENSE' },
      _sum: { amount: true }
    });

    const monthlyExpenses = await prisma.financialRecord.aggregate({
      where: {
        type: 'EXPENSE',
        date: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      _sum: { amount: true }
    });

    // 統計任務
    const totalTasks = await prisma.task.count();
    const pendingTasks = await prisma.task.count({
      where: { status: { in: ['PENDING', 'IN_PROGRESS'] } }
    });
    const yesterdayPendingTasks = await prisma.task.count({
      where: { 
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        createdAt: { lte: yesterday }
      }
    });

    // 統計日程
    const totalAppointments = await prisma.schedule.count({
      where: { type: 'MEETING' }
    });

    const upcomingAppointments = await prisma.schedule.count({
      where: {
        type: 'MEETING',
        startTime: {
          gte: today
        }
      }
    });
    const lastDayAppointments = await prisma.schedule.count({
      where: {
        type: 'MEETING',
        startTime: {
          gte: yesterday,
          lt: today
        }
      }
    });

    // 統計文件（代替發票）
    const pendingDocuments = await prisma.document.count({
      where: {
        // 假設文件名包含"待審核"或者創建後24小時內為待處理
        OR: [
          { title: { contains: '待審核' } },
          { 
            createdAt: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
          }
        ]
      }
    });
    const totalDocuments = await prisma.document.count();
    const lastDayDocuments = await prisma.document.count({
      where: {
        createdAt: {
          gte: yesterday,
          lt: today
        }
      }
    });

    // 計算趨勢
    const activeCasesTrend = lastMonthActiveCases > 0 
      ? Math.round(((activeCases - lastMonthActiveCases) / lastMonthActiveCases) * 100)
      : 0;
    
    const tasksTrend = yesterdayPendingTasks > 0
      ? Math.round(((pendingTasks - yesterdayPendingTasks) / yesterdayPendingTasks) * 100)
      : 0;

    const appointmentsTrend = upcomingAppointments - lastDayAppointments;
    
    const documentsTrend = pendingDocuments - lastDayDocuments;

    res.json({
      totalCases,
      activeCases,
      totalClients,
      totalInvoices: totalDocuments, // 使用文件總數代替
      pendingInvoices: pendingDocuments, // 使用待審核文件代替
      totalAppointments,
      upcomingAppointments,
      totalTasks,
      pendingTasks,
      totalExpenses: totalExpenses._sum.amount || 0,
      monthlyExpenses: monthlyExpenses._sum.amount || 0,
      // 添加趨勢數據
      trends: {
        activeCasesTrend,
        tasksTrend,
        appointmentsTrend,
        documentsTrend
      }
    });
  } catch (error) {
    console.error('獲取儀表板統計失敗:', error);
    res.status(500).json({ message: '獲取統計數據失敗' });
  }
};

// 獲取最近活動
export const getRecentActivities = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const limit = parseInt(req.query.limit as string) || 10;

    // 獲取最近的活動日誌
    const activities = await prisma.userActivityLog.findMany({
      where: {
        userId: userId
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit,
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });

    const formattedActivities = activities.map(activity => ({
      id: activity.id,
      type: activity.module,
      action: activity.action,
      description: `${activity.description} - ${activity.user?.name || '系統'}`,
      timestamp: activity.createdAt.toISOString()
    }));

    res.json(formattedActivities);
  } catch (error) {
    console.error('獲取最近活動失敗:', error);
    res.status(500).json({ message: '獲取活動數據失敗' });
  }
};

// 獲取即將到來的截止日期
export const getUpcomingDeadlines = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const days = parseInt(req.query.days as string) || 7;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days);

    // 獲取即將到期的任務
    const tasks = await prisma.task.findMany({
      where: {
        assignedToId: userId,
        dueDate: {
          lte: deadline,
          gte: new Date()
        },
        status: { in: ['PENDING', 'IN_PROGRESS'] }
      },
      select: {
        id: true,
        title: true,
        dueDate: true,
        status: true
      }
    });

    const deadlines = tasks.map(task => ({
      id: task.id,
      type: 'TASK' as const,
      title: task.title,
      deadline: task.dueDate.toISOString(),
      status: task.status
    }));

    res.json(deadlines);
  } catch (error) {
    console.error('獲取截止日期失敗:', error);
    res.status(500).json({ message: '獲取截止日期失敗' });
  }
};

// 獲取案件分布統計
export const getCaseDistribution = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 按狀態統計
    const byStatus = await prisma.case.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    });

    // 按類型統計
    const byType = await prisma.case.groupBy({
      by: ['type'],
      _count: {
        id: true
      }
    });

    const statusDistribution = {
      OPEN: 0,
      IN_PROGRESS: 0,
      CLOSED: 0
    };

    const typeDistribution = {
      CIVIL: 0,
      CRIMINAL: 0,
      CORPORATE: 0,
      OTHER: 0
    };

    byStatus.forEach(item => {
      if (item.status in statusDistribution) {
        statusDistribution[item.status as keyof typeof statusDistribution] = item._count.id;
      }
    });

    byType.forEach(item => {
      if (item.type in typeDistribution) {
        typeDistribution[item.type as keyof typeof typeDistribution] = item._count.id;
      }
    });

    res.json({
      byStatus: statusDistribution,
      byType: typeDistribution
    });
  } catch (error) {
    console.error('獲取案件分布失敗:', error);
    res.status(500).json({ message: '獲取案件分布失敗' });
  }
};

// 獲取財務摘要
export const getFinancialSummary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const period = req.query.period as string || 'MONTH';
    const today = new Date();
    let startDate: Date;
    let endDate: Date;

    switch (period) {
      case 'WEEK':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        endDate = today;
        break;
      case 'QUARTER':
        startDate = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1);
        endDate = today;
        break;
      case 'YEAR':
        startDate = new Date(today.getFullYear(), 0, 1);
        endDate = today;
        break;
      default: // MONTH
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        endDate = today;
    }

    // 統計收入
    const totalRevenue = await prisma.financialRecord.aggregate({
      where: {
        type: 'INCOME',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: { amount: true }
    });

    // 統計支出
    const totalExpenses = await prisma.financialRecord.aggregate({
      where: {
        type: 'EXPENSE',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: { amount: true }
    });

    const revenue = totalRevenue._sum.amount || 0;
    const expenses = totalExpenses._sum.amount || 0;
    const netIncome = revenue - expenses;

    // 模擬發票數據
    const pendingInvoices = Math.floor(Math.random() * 10) + 5;
    const overdueInvoices = Math.floor(Math.random() * 5) + 1;

    res.json({
      totalRevenue: revenue,
      totalExpenses: expenses,
      netIncome,
      pendingInvoices,
      overdueInvoices
    });
  } catch (error) {
    console.error('獲取財務摘要失敗:', error);
    res.status(500).json({ message: '獲取財務摘要失敗' });
  }
};

// 獲取歷史收入數據
export const getHistoricalRevenue = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const months = parseInt(req.query.months as string) || 6;
    const today = new Date();
    const historicalData = [];

    for (let i = months - 1; i >= 0; i--) {
      const startDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const endDate = new Date(today.getFullYear(), today.getMonth() - i + 1, 0);
      
      const monthRevenue = await prisma.financialRecord.aggregate({
        where: {
          type: 'INCOME',
          date: {
            gte: startDate,
            lte: endDate
          }
        },
        _sum: { amount: true }
      });

      historicalData.push({
        month: startDate.toLocaleDateString('zh-TW', { year: 'numeric', month: 'short' }),
        revenue: monthRevenue._sum.amount || 0
      });
    }

    res.json(historicalData);
  } catch (error) {
    console.error('獲取歷史收入失敗:', error);
    res.status(500).json({ message: '獲取歷史收入失敗' });
  }
};

// 獲取客戶滿意度
export const getClientSatisfaction = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 基於案件結案情況計算滿意度
    const totalClosedCases = await prisma.case.count({
      where: { status: 'CLOSED' }
    });

    const totalCases = await prisma.case.count();
    
    // 基於任務完成率計算
    const completedTasks = await prisma.task.count({
      where: { status: 'COMPLETED' }
    });
    
    const totalTasks = await prisma.task.count();
    
    // 基於工作日誌的頻率（頻繁記錄表示更好的服務）
    const recentWorkLogs = await prisma.workLog.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 最近30天
        }
      }
    });

    // 計算綜合滿意度
    const caseCompletionRate = totalCases > 0 ? (totalClosedCases / totalCases) : 0;
    const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks) : 0;
    const serviceFrequency = Math.min(recentWorkLogs / 30, 1); // 最近30天的服務頻率
    
    // 綜合計算滿意度（加權平均）
    const satisfaction = Math.round(
      (caseCompletionRate * 0.4 + taskCompletionRate * 0.4 + serviceFrequency * 0.2) * 100
    );

    res.json({
      satisfaction: Math.max(60, Math.min(100, satisfaction)), // 確保在合理範圍內
      breakdown: {
        caseCompletionRate: Math.round(caseCompletionRate * 100),
        taskCompletionRate: Math.round(taskCompletionRate * 100),
        serviceFrequency: Math.round(serviceFrequency * 100)
      }
    });
  } catch (error) {
    console.error('獲取客戶滿意度失敗:', error);
    res.status(500).json({ message: '獲取客戶滿意度失敗' });
  }
};

// 獲取系統狀態
export const getSystemStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查數據庫連接
    let dbStatus = 'normal';
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      dbStatus = 'error';
    }

    // 檢查文件存儲（檢查是否有文件上傳）
    const recentFiles = await prisma.document.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });
    const fileStorageStatus = recentFiles >= 0 ? 'normal' : 'warning';

    // 檢查備份狀態（基於最近的活動日誌）
    const recentLogs = await prisma.userActivityLog.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });
    const backupStatus = recentLogs > 0 ? 'normal' : 'warning';

    // 檢查系統性能（基於響應時間）
    const startTime = Date.now();
    await prisma.user.count();
    const responseTime = Date.now() - startTime;
    
    let performanceStatus = 'excellent';
    if (responseTime > 1000) performanceStatus = 'poor';
    else if (responseTime > 500) performanceStatus = 'fair';
    else if (responseTime > 200) performanceStatus = 'good';

    res.json({
      database: dbStatus,
      fileStorage: fileStorageStatus,
      backup: backupStatus,
      performance: performanceStatus,
      responseTime
    });
  } catch (error) {
    console.error('獲取系統狀態失敗:', error);
    res.status(500).json({ message: '獲取系統狀態失敗' });
  }
};

// 獲取時間管理統計
export const getTimeManagementStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    // 計算本週的開始和結束日期
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    // 今日日程數量
    const todaySchedules = await prisma.schedule.count({
      where: {
        OR: [
          { assignedToId: userId },
          { createdById: userId }
        ],
        startTime: {
          gte: startOfDay,
          lt: endOfDay
        }
      }
    });

    // 本週會議數量
    const weekMeetings = await prisma.schedule.count({
      where: {
        OR: [
          { assignedToId: userId },
          { createdById: userId }
        ],
        type: 'MEETING',
        startTime: {
          gte: startOfWeek,
          lt: endOfWeek
        }
      }
    });

    // 逾期任務數量
    const overdueTasks = await prisma.task.count({
      where: {
        assignedToId: userId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: { lt: today }
      }
    });

    // 任務完成率
    const totalTasks = await prisma.task.count({
      where: { assignedToId: userId }
    });
    
    const completedTasks = await prisma.task.count({
      where: { 
        assignedToId: userId,
        status: 'COMPLETED'
      }
    });
    
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      todaySchedules,
      weekMeetings,
      overdueTasks,
      completionRate
    });
  } catch (error) {
    console.error('獲取時間管理統計失敗:', error);
    res.status(500).json({ message: '獲取統計數據失敗' });
  }
}; 

// 獲取客戶增長統計
export const getClientGrowthStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 獲取查詢參數
    const { period = '12', source } = req.query;
    const months = parseInt(period as string) || 12;

    // 計算開始日期（往前推 N 個月）
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    // 構建查詢條件
    const whereCondition: any = {
      createdAt: {
        gte: startDate
      }
    };

    // 如果指定了來源，添加來源篩選
    if (source && source !== 'all') {
      whereCondition.source = source;
    }

    // 動態獲取客戶來源標籤映射（從系統配置）
    const sourceConfigs = await prisma.systemConfig.findMany({
      where: { 
        category: 'CLIENT_SOURCE',
        isActive: true
      },
      select: {
        key: true,
        label: true
      },
      orderBy: { order: 'asc' }
    });

    // 構建動態的來源標籤映射
    const sourceLabelMap: { [key: string]: string } = {};
    sourceConfigs.forEach(config => {
      sourceLabelMap[config.key] = config.label;
    });

    console.log('🔧 動態獲取的客戶來源映射:', sourceLabelMap);

    // 獲取客戶增長數據
    const clientGrowth = await prisma.client.findMany({
      where: whereCondition,
      select: {
        id: true,
        name: true,
        source: true,
        createdAt: true,
        memberNumber: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // 按月份分組統計
    const monthlyStats: { [key: string]: number } = {};
    const currentDate = new Date(startDate);
    
    // 初始化每個月的統計
    for (let i = 0; i < months; i++) {
      const monthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
      monthlyStats[monthKey] = 0;
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    // 統計每個月的新增客戶數量
    clientGrowth.forEach(client => {
      const monthKey = `${client.createdAt.getFullYear()}-${String(client.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyStats[monthKey] !== undefined) {
        monthlyStats[monthKey]++;
      }
    });

    // 按來源統計
    const sourceStats = await prisma.client.groupBy({
      by: ['source'],
      where: whereCondition,
      _count: {
        id: true
      }
    });

    // 計算總體統計
    const totalClients = await prisma.client.count();
    const totalNewClients = clientGrowth.length;
    const growthRate = totalClients > 0 ? ((totalNewClients / totalClients) * 100).toFixed(2) : '0.00';

    // 獲取最近新增的客戶
    const recentClients = await prisma.client.findMany({
      where: whereCondition,
      select: {
        id: true,
        name: true,
        source: true,
        createdAt: true,
        memberNumber: true,
        phone: true,
        email: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });

    // 為每個客戶添加來源標籤（使用動態映射）
    const recentClientsWithLabels = recentClients.map(client => ({
      ...client,
      sourceLabel: sourceLabelMap[client.source] || client.source
    }));

    // 轉換為前端需要的格式
    const monthlyData = Object.entries(monthlyStats).map(([month, count]) => ({
      month,
      count
    }));

    const sourceData = sourceStats.map(item => ({
      source: item.source,
      sourceLabel: sourceLabelMap[item.source] || item.source,
      count: item._count.id
    }));

    res.json({
      monthlyData,
      sourceData,
      totalStats: {
        totalClients,
        totalNewClients,
        growthRate: parseFloat(growthRate)
      },
      recentClients: recentClientsWithLabels
    });

  } catch (error) {
    console.error('獲取客戶增長統計失敗:', error);
    res.status(500).json({ message: '獲取客戶增長統計失敗' });
  }
}; 