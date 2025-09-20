import { Request, Response } from 'express';
import { LogAction, LogModule, LogStatus } from '@prisma/client';
import { createActivityLog } from '../services/activityLogService';
import { prisma } from '../utils/prisma';

// 獲取備用金列表
export const getReserves = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      caseId, 
      clientId, 
      status, 
      search 
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    
    // 構建查詢條件
    const where: any = {};
    
    if (caseId) {
      where.caseId = caseId as string;
    }
    
    if (clientId) {
      where.clientId = clientId as string;
    }
    
    if (status) {
      where.status = status as string;
    }
    
    // 搜索功能：支援案件名稱、檔案編號、客戶姓名
    if (search) {
      where.OR = [
        {
          case: {
            name: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        {
          case: {
            fileNumber: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        {
          client: {
            name: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        {
          description: {
            contains: search as string,
            mode: 'insensitive'
          }
        }
      ];
    }

    // 獲取備用金列表
    const reserves = await prisma.reserve.findMany({
      where,
      skip,
      take: Number(limit),
      include: {
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true,
            fileNumber: true,
            status: true
          }
        },
        client: {
          select: {
            id: true,
            name: true,
            memberNumber: true,
            phone: true
          }
        }
      },
      orderBy: {
        receivedDate: 'desc'
      }
    });

    // 獲取總數
    const total = await prisma.reserve.count({ where });

    res.json({
      reserves,
      pagination: {
        current: Number(page),
        pageSize: Number(limit),
        total
      }
    });
  } catch (error) {
    console.error('獲取備用金列表失敗:', error);
    res.status(500).json({ message: '獲取備用金列表失敗' });
  }
};

// 獲取備用金詳情
export const getReserve = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const reserve = await prisma.reserve.findUnique({
      where: { id },
      include: {
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true,
            fileNumber: true,
            status: true
          }
        },
        client: {
          select: {
            id: true,
            name: true,
            memberNumber: true,
            phone: true,
            email: true
          }
        },
        expenses: {
          select: {
            id: true,
            amount: true,
            description: true,
            date: true
          },
          orderBy: {
            date: 'desc'
          }
        },
        transactions: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!reserve) {
      return res.status(404).json({ message: '備用金記錄不存在' });
    }

    res.json(reserve);
  } catch (error) {
    console.error('獲取備用金詳情失敗:', error);
    res.status(500).json({ message: '獲取備用金詳情失敗' });
  }
};

// 創建備用金
export const createReserve = async (req: Request, res: Response) => {
  try {
    const { initialAmount, description, notes, receivedDate, caseId, clientId } = req.body;
    const user = (req as any).user;

    // 驗證必填欄位
    if (!initialAmount || !caseId || !clientId) {
      return res.status(400).json({ message: '金額、案件ID和客戶ID為必填欄位' });
    }

    if (initialAmount <= 0) {
      return res.status(400).json({ message: '金額必須大於 0' });
    }

    // 檢查案件是否已有使用中的備用金
    const existingReserve = await prisma.reserve.findFirst({
      where: {
        caseId,
        status: 'ACTIVE'
      }
    });

    const result = await prisma.$transaction(async (tx) => {
      let reserve;
      
      if (existingReserve) {
        // 累加到現有備用金
        reserve = await tx.reserve.update({
          where: { id: existingReserve.id },
          data: {
            initialAmount: existingReserve.initialAmount + initialAmount,
            currentAmount: existingReserve.currentAmount + initialAmount,
            description: description || existingReserve.description,
            notes: notes ? `${existingReserve.notes || ''}；${notes}` : existingReserve.notes,
            updatedAt: new Date(),
            updatedById: user?.id
          }
        });

        // 創建存入異動記錄
        await tx.reserveTransaction.create({
          data: {
            reserveId: reserve.id,
            type: 'DEPOSIT',
            amount: initialAmount,
            description: `備用金存入 - ${description || '追加備用金'}`,
            balanceBefore: existingReserve.currentAmount,
            balanceAfter: existingReserve.currentAmount + initialAmount
          }
        });
      } else {
        // 創建新的備用金記錄
        reserve = await tx.reserve.create({
          data: {
            initialAmount,
            currentAmount: initialAmount,
            usedAmount: 0,
            returnedAmount: 0,
            status: 'ACTIVE',
            description: description || '備用金',
            notes,
            receivedDate: receivedDate ? new Date(receivedDate) : new Date(),
            caseId,
            clientId,
            createdById: user?.id,
            updatedById: user?.id
          }
        });

        // 創建初始存入異動記錄
        await tx.reserveTransaction.create({
          data: {
            reserveId: reserve.id,
            type: 'DEPOSIT',
            amount: initialAmount,
            description: `初始備用金存入 - ${description || '備用金'}`,
            balanceBefore: 0,
            balanceAfter: initialAmount
          }
        });
      }

      return reserve;
    });

    // 回傳包含案件和客戶資訊的備用金記錄
    const reserveWithDetails = await prisma.reserve.findUnique({
      where: { id: result.id },
      include: {
        case: {
          select: {
            name: true,
            fileNumber: true
          }
        },
        client: {
          select: {
            name: true,
            memberNumber: true
          }
        }
      }
    });

    // 記錄日誌
    try {
      const logAction = existingReserve ? LogAction.PAYMENT : LogAction.CREATE;
      const logDescription = existingReserve 
        ? `備用金存入 - 案件：${reserveWithDetails?.case?.name}，金額：${initialAmount}`
        : `新增備用金 - 案件：${reserveWithDetails?.case?.name}，金額：${initialAmount}`;
      
      await createActivityLog({
        userId: user?.id,
        action: logAction,
        module: LogModule.RESERVE,
        description: logDescription,
        resourceId: result.id,
        resourceType: 'Reserve',
        ipAddress: (req as any).ip,
        userAgent: (req as any).get('User-Agent'),
        status: LogStatus.SUCCESS,
        metadata: {
          caseId,
          clientId,
          amount: initialAmount,
          isAccumulated: !!existingReserve,
          previousAmount: existingReserve?.initialAmount || 0,
          newAmount: result.initialAmount
        }
      });
    } catch (logError) {
      console.error('記錄備用金操作日誌失敗:', logError);
      // 不影響主要業務流程
    }

    res.status(201).json({
      message: existingReserve ? '備用金已累加' : '備用金已創建',
      reserve: reserveWithDetails,
      isAccumulated: !!existingReserve
    });
  } catch (error) {
    console.error('創建備用金失敗:', error);
    res.status(500).json({ message: '創建備用金失敗' });
  }
};

// 更新備用金記錄
export const updateReserve = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      description,
      notes,
      status
    } = req.body;

    const reserve = await prisma.reserve.findUnique({
      where: { id }
    });

    if (!reserve) {
      return res.status(404).json({ message: '備用金記錄不存在' });
    }

    const updatedReserve = await prisma.reserve.update({
      where: { id },
      data: {
        description,
        notes,
        status,
        updatedAt: new Date()
      },
      include: {
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true,
            fileNumber: true
          }
        },
        client: {
          select: {
            id: true,
            name: true,
            memberNumber: true
          }
        }
      }
    });

    res.json(updatedReserve);
  } catch (error) {
    console.error('更新備用金記錄失敗:', error);
    res.status(500).json({ message: '更新備用金記錄失敗' });
  }
};

// 追加備用金
export const addToReserve = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: '追加金額必須大於0' });
    }

    const reserve = await prisma.reserve.findUnique({
      where: { id }
    });

    if (!reserve) {
      return res.status(404).json({ message: '備用金記錄不存在' });
    }

    if (reserve.status !== 'ACTIVE') {
      return res.status(400).json({ message: '只能向使用中的備用金追加金額' });
    }

    // 使用事務更新備用金和創建異動記錄
    const result = await prisma.$transaction(async (tx) => {
      const newCurrentAmount = reserve.currentAmount + Number(amount);
      const newInitialAmount = reserve.initialAmount + Number(amount);

      // 更新備用金記錄
      const updatedReserve = await tx.reserve.update({
        where: { id },
        data: {
          initialAmount: newInitialAmount,
          currentAmount: newCurrentAmount,
          updatedAt: new Date()
        }
      });

      // 創建追加異動記錄
      await tx.reserveTransaction.create({
        data: {
          reserveId: id,
          type: 'DEPOSIT',
          amount: Number(amount),
          description: description || '追加備用金',
          balanceBefore: reserve.currentAmount,
          balanceAfter: newCurrentAmount
        }
      });

      return updatedReserve;
    });

    res.json(result);
  } catch (error) {
    console.error('追加備用金失敗:', error);
    res.status(500).json({ message: '追加備用金失敗' });
  }
};

// 退還備用金
export const refundReserve = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { refundAmount, description } = req.body;

    const reserve = await prisma.reserve.findUnique({
      where: { id }
    });

    if (!reserve) {
      return res.status(404).json({ message: '備用金記錄不存在' });
    }

    if (reserve.status === 'RETURNED') {
      return res.status(400).json({ message: '備用金已經退還' });
    }

    const actualRefundAmount = refundAmount || reserve.currentAmount;

    if (actualRefundAmount > reserve.currentAmount) {
      return res.status(400).json({ message: '退還金額不能超過剩餘金額' });
    }

    if (actualRefundAmount <= 0) {
      return res.status(400).json({ message: '退還金額必須大於 0' });
    }

    // 使用事務處理退還
    const result = await prisma.$transaction(async (tx) => {
      // 更新備用金狀態
      const updatedReserve = await tx.reserve.update({
        where: { id },
        data: {
          currentAmount: reserve.currentAmount - Number(actualRefundAmount),
          returnedDate: new Date(),
          returnedAmount: (reserve.returnedAmount || 0) + Number(actualRefundAmount),
          status: actualRefundAmount === reserve.currentAmount ? 'RETURNED' : 'ACTIVE',
          updatedAt: new Date()
        }
      });

      // 創建退還異動記錄
      await tx.reserveTransaction.create({
        data: {
          reserveId: id,
          type: 'REFUND',
          amount: Number(actualRefundAmount),
          description: description || '退還備用金',
          balanceBefore: reserve.currentAmount,
          balanceAfter: reserve.currentAmount - Number(actualRefundAmount)
        }
      });

      // 創建對應的財務記錄（支出 - 退還給客戶）
      await tx.financialRecord.create({
        data: {
          type: 'EXPENSE',
          amount: Number(actualRefundAmount),
          description: description || `退還備用金 - ${reserve.description || ''}`,
          date: new Date(),
          caseId: reserve.caseId,
          clientId: reserve.clientId,
          isFromReserve: false, // 這是退還，不是從備用金支出
          isCommission: false
        }
      });

      return updatedReserve;
    });

    res.json({
      ...result,
      message: `成功退還 $${Number(actualRefundAmount).toLocaleString()}`,
      refundAmount: Number(actualRefundAmount)
    });
  } catch (error) {
    console.error('退還備用金失敗:', error);
    res.status(500).json({ message: '退還備用金失敗' });
  }
};

// 刪除備用金記錄
export const deleteReserve = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const reserve = await prisma.reserve.findUnique({
      where: { id },
      include: {
        expenses: true,
        transactions: true
      }
    });

    if (!reserve) {
      return res.status(404).json({ message: '備用金記錄不存在' });
    }

    // 檢查是否有關聯的支出記錄
    if (reserve.expenses.length > 0) {
      return res.status(400).json({ 
        message: '不能刪除有關聯支出記錄的備用金' 
      });
    }

    // 使用事務刪除備用金及其異動記錄
    await prisma.$transaction(async (tx) => {
      // 刪除異動記錄
      await tx.reserveTransaction.deleteMany({
        where: { reserveId: id }
      });

      // 刪除備用金記錄
      await tx.reserve.delete({
        where: { id }
      });
    });

    res.json({ message: '備用金記錄已刪除' });
  } catch (error) {
    console.error('刪除備用金記錄失敗:', error);
    res.status(500).json({ message: '刪除備用金記錄失敗' });
  }
};

// 獲取備用金統計
export const getReserveStats = async (req: Request, res: Response) => {
  try {
    // 總體統計
    const totalStats = await prisma.reserve.aggregate({
      _sum: {
        initialAmount: true,
        currentAmount: true,
        usedAmount: true,
        returnedAmount: true
      },
      _count: {
        id: true
      }
    });

    // 狀態統計
    const statusStats = await prisma.reserve.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      _sum: {
        currentAmount: true
      }
    });

    // 案件備用金統計
    const caseStats = await prisma.reserve.findMany({
      where: {
        status: {
          in: ['ACTIVE', 'DEPLETED']
        }
      },
      select: {
        id: true,
        currentAmount: true,
        initialAmount: true,
        usedAmount: true,
        status: true,
        case: {
          select: {
            id: true,
            name: true,
            fileNumber: true
          }
        },
        client: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({
      total: {
        count: totalStats._count.id || 0,
        initialAmount: totalStats._sum.initialAmount || 0,
        currentAmount: totalStats._sum.currentAmount || 0,
        usedAmount: totalStats._sum.usedAmount || 0,
        returnedAmount: totalStats._sum.returnedAmount || 0
      },
      byStatus: statusStats.map(stat => ({
        status: stat.status,
        count: stat._count.id,
        amount: stat._sum.currentAmount || 0
      })),
      activeCases: caseStats
    });
  } catch (error) {
    console.error('獲取備用金統計失敗:', error);
    res.status(500).json({ message: '獲取備用金統計失敗' });
  }
};

// 獲取案件的可用備用金
export const getCaseActiveReserves = async (req: Request, res: Response) => {
  try {
    const { caseId } = req.params;

    const reserves = await prisma.reserve.findMany({
      where: {
        caseId,
        status: 'ACTIVE',
        currentAmount: {
          gt: 0
        }
      },
      select: {
        id: true,
        description: true,
        currentAmount: true,
        initialAmount: true,
        usedAmount: true
      },
      orderBy: {
        receivedDate: 'asc'
      }
    });

    res.json(reserves);
  } catch (error) {
    console.error('獲取案件備用金失敗:', error);
    res.status(500).json({ message: '獲取案件備用金失敗' });
  }
};

// 合併案件的所有備用金記錄
export const mergeCaseReserves = async (req: Request, res: Response) => {
  try {
    const { caseId } = req.params;
    const { description } = req.body;

    // 獲取該案件的所有 ACTIVE 備用金
    const activeReserves = await prisma.reserve.findMany({
      where: {
        caseId,
        status: 'ACTIVE'
      },
      include: {
        expenses: true,
        transactions: true
      },
      orderBy: {
        createdAt: 'asc' // 按創建時間排序，最早的作為主記錄
      }
    });

    if (activeReserves.length <= 1) {
      return res.status(400).json({ 
        message: '該案件只有一個或沒有備用金記錄，無需合併' 
      });
    }

    // 使用事務進行合併操作
    const result = await prisma.$transaction(async (tx) => {
      // 選擇最早創建的備用金作為主記錄
      const primaryReserve = activeReserves[0];
      const secondaryReserves = activeReserves.slice(1);

      // 計算合併後的總金額
      const totalInitialAmount = activeReserves.reduce((sum, reserve) => sum + reserve.initialAmount, 0);
      const totalCurrentAmount = activeReserves.reduce((sum, reserve) => sum + reserve.currentAmount, 0);
      const totalUsedAmount = activeReserves.reduce((sum, reserve) => sum + reserve.usedAmount, 0);

      // 收集所有描述
      const allDescriptions = activeReserves
        .map(reserve => reserve.description)
        .filter(desc => desc && desc.trim())
        .join('；');

      // 收集所有備註
      const allNotes = activeReserves
        .map(reserve => reserve.notes)
        .filter(note => note && note.trim())
        .join('；');

      // 更新主備用金記錄
      const updatedPrimaryReserve = await tx.reserve.update({
        where: { id: primaryReserve.id },
        data: {
          initialAmount: totalInitialAmount,
          currentAmount: totalCurrentAmount,
          usedAmount: totalUsedAmount,
          description: description || allDescriptions || '合併備用金',
          notes: allNotes || '系統自動合併多個備用金記錄',
          updatedAt: new Date()
        }
      });

      // 處理次要備用金記錄
      for (const secondaryReserve of secondaryReserves) {
        // 將次要備用金的支出記錄轉移到主記錄
        if (secondaryReserve.expenses.length > 0) {
          await tx.financialRecord.updateMany({
            where: { reserveId: secondaryReserve.id },
            data: { reserveId: primaryReserve.id }
          });
        }

        // 複製次要備用金的異動記錄到主記錄（調整 reserveId）
        for (const transaction of secondaryReserve.transactions) {
          await tx.reserveTransaction.create({
            data: {
              reserveId: primaryReserve.id,
              type: transaction.type,
              amount: transaction.amount,
              description: `[合併] ${transaction.description}`,
              balanceBefore: transaction.balanceBefore,
              balanceAfter: transaction.balanceAfter,
              relatedRecordId: transaction.relatedRecordId,
              createdAt: transaction.createdAt
            }
          });
        }

        // 刪除次要備用金的異動記錄
        await tx.reserveTransaction.deleteMany({
          where: { reserveId: secondaryReserve.id }
        });

        // 刪除次要備用金記錄
        await tx.reserve.delete({
          where: { id: secondaryReserve.id }
        });
      }

      // 創建合併操作的異動記錄
      await tx.reserveTransaction.create({
        data: {
          reserveId: primaryReserve.id,
          type: 'ADJUSTMENT',
          amount: totalInitialAmount - primaryReserve.initialAmount,
          description: `合併 ${secondaryReserves.length} 個備用金記錄`,
          balanceBefore: primaryReserve.currentAmount,
          balanceAfter: totalCurrentAmount
        }
      });

      return updatedPrimaryReserve;
    });

    res.json({
      message: `成功合併 ${activeReserves.length} 個備用金記錄`,
      mergedReserve: result,
      originalCount: activeReserves.length,
      mergedIds: activeReserves.slice(1).map(r => r.id)
    });

  } catch (error) {
    console.error('合併備用金記錄失敗:', error);
    res.status(500).json({ message: '合併備用金記錄失敗' });
  }
};

// 獲取備用金異動記錄
export const getReserveTransactions = async (req: Request, res: Response) => {
  try {
    const { reserveId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // 獲取異動記錄
    const transactions = await prisma.reserveTransaction.findMany({
      where: { reserveId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitNum
    });

    // 獲取總數
    const totalCount = await prisma.reserveTransaction.count({
      where: { reserveId }
    });

    // 獲取備用金基本資訊
    const reserve = await prisma.reserve.findUnique({
      where: { id: reserveId },
      include: {
        case: {
          select: {
            name: true,
            fileNumber: true
          }
        },
        client: {
          select: {
            name: true,
            memberNumber: true
          }
        }
      }
    });

    res.json({
      transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      },
      reserve
    });
  } catch (error) {
    console.error('獲取備用金異動記錄失敗:', error);
    res.status(500).json({ message: '獲取備用金異動記錄失敗' });
  }
};

// 獲取案件的所有備用金異動記錄
export const getCaseReserveTransactions = async (req: Request, res: Response) => {
  try {
    const { caseId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // 先獲取該案件的所有備用金
    const reserves = await prisma.reserve.findMany({
      where: { caseId },
      select: { id: true }
    });

    const reserveIds = reserves.map(r => r.id);

    // 獲取所有備用金的異動記錄
    const transactions = await prisma.reserveTransaction.findMany({
      where: {
        reserveId: { in: reserveIds }
      },
      include: {
        reserve: {
          select: {
            id: true,
            description: true,
            initialAmount: true,
            currentAmount: true,
            status: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitNum
    });

    // 獲取總數
    const totalCount = await prisma.reserveTransaction.count({
      where: {
        reserveId: { in: reserveIds }
      }
    });

    // 獲取案件基本資訊
    const caseInfo = await prisma.case.findUnique({
      where: { id: caseId },
      select: {
        name: true,
        fileNumber: true,
        client: {
          select: {
            name: true,
            memberNumber: true
          }
        }
      }
    });

    res.json({
      transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      },
      case: caseInfo,
      reserveCount: reserves.length
    });
  } catch (error) {
    console.error('獲取案件備用金異動記錄失敗:', error);
    res.status(500).json({ message: '獲取案件備用金異動記錄失敗' });
  }
};

// 案件結案時自動處理備用金退還
export const processCaseClosureReserves = async (req: Request, res: Response) => {
  try {
    const { caseId } = req.params;
    const { autoRefund = false, refundReasons } = req.body;

    // 獲取該案件所有 ACTIVE 狀態的備用金
    const activeReserves = await prisma.reserve.findMany({
      where: {
        caseId,
        status: 'ACTIVE',
        currentAmount: {
          gt: 0
        }
      },
      include: {
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true,
            status: true
          }
        },
        client: {
          select: {
            id: true,
            name: true,
            memberNumber: true,
            phone: true
          }
        }
      }
    });

    if (activeReserves.length === 0) {
      return res.json({
        message: '該案件沒有需要退還的備用金',
        reserves: [],
        totalRefundAmount: 0
      });
    }

    // 計算總退還金額
    const totalRefundAmount = activeReserves.reduce((sum, reserve) => sum + reserve.currentAmount, 0);

    // 如果設定自動退還，執行退還操作
    if (autoRefund) {
      const result = await prisma.$transaction(async (tx) => {
        const refundResults = [];

        for (const reserve of activeReserves) {
          // 更新備用金狀態為已退還
          const updatedReserve = await tx.reserve.update({
            where: { id: reserve.id },
            data: {
              currentAmount: 0,
              returnedAmount: reserve.currentAmount,
              returnedDate: new Date(),
              status: 'RETURNED',
              notes: `${reserve.notes || ''}${reserve.notes ? '；' : ''}案件結案自動退還`
            }
          });

          // 創建退還異動記錄
          await tx.reserveTransaction.create({
            data: {
              reserveId: reserve.id,
              type: 'REFUND',
              amount: reserve.currentAmount,
              description: `案件結案退還 - ${refundReasons || '案件結案，退還剩餘備用金'}`,
              balanceBefore: reserve.currentAmount,
              balanceAfter: 0
            }
          });

          // 可選：創建財務記錄
          await tx.financialRecord.create({
            data: {
              type: 'EXPENSE',
              amount: reserve.currentAmount,
              description: `退還備用金 - ${reserve.description || '案件結案'}`,
              date: new Date(),
              caseId: reserve.caseId,
              clientId: reserve.clientId,
              isFromReserve: false // 這是退還，不是從備用金支出
            }
          });

          refundResults.push(updatedReserve);
        }

        return refundResults;
      });

      return res.json({
        message: `成功退還 ${activeReserves.length} 筆備用金，總金額 $${totalRefundAmount.toLocaleString()}`,
        reserves: result,
        totalRefundAmount,
        refundExecuted: true
      });
    }

    // 如果不是自動退還，返回需要退還的備用金資訊
    return res.json({
      message: `該案件有 ${activeReserves.length} 筆備用金需要退還`,
      reserves: activeReserves,
      totalRefundAmount,
      refundExecuted: false,
      recommendation: '建議在案件結案前退還所有剩餘備用金給客戶'
    });

  } catch (error) {
    console.error('處理案件結案備用金失敗:', error);
    res.status(500).json({ message: '處理案件結案備用金失敗' });
  }
};

// 批量退還案件的所有備用金
export const batchRefundCaseReserves = async (req: Request, res: Response) => {
  try {
    const { caseId } = req.params;
    const { description = '案件結案，批量退還剩餘備用金' } = req.body;

    // 獲取該案件所有可退還的備用金
    const activeReserves = await prisma.reserve.findMany({
      where: {
        caseId,
        status: 'ACTIVE',
        currentAmount: {
          gt: 0
        }
      }
    });

    if (activeReserves.length === 0) {
      return res.status(400).json({ message: '沒有可退還的備用金' });
    }

    // 使用事務處理批量退還
    const result = await prisma.$transaction(async (tx) => {
      const refundResults = [];
      let totalRefunded = 0;

      for (const reserve of activeReserves) {
        const refundAmount = reserve.currentAmount;
        totalRefunded += refundAmount;

        // 更新備用金記錄
        const updatedReserve = await tx.reserve.update({
          where: { id: reserve.id },
          data: {
            currentAmount: 0,
            returnedAmount: (reserve.returnedAmount || 0) + refundAmount,
            returnedDate: new Date(),
            status: 'RETURNED',
            notes: `${reserve.notes || ''}${reserve.notes ? '；' : ''}${description}`
          }
        });

        // 創建退還異動記錄
        await tx.reserveTransaction.create({
          data: {
            reserveId: reserve.id,
            type: 'REFUND',
            amount: refundAmount,
            description: description,
            balanceBefore: reserve.currentAmount,
            balanceAfter: 0
          }
        });

        // 創建對應的財務記錄（支出 - 退還給客戶）
        await tx.financialRecord.create({
          data: {
            type: 'EXPENSE',
            amount: refundAmount,
            description: `退還備用金 - ${reserve.description || ''}`,
            date: new Date(),
            caseId: reserve.caseId,
            clientId: reserve.clientId,
            isFromReserve: false
          }
        });

        refundResults.push(updatedReserve);
      }

      return { refundResults, totalRefunded };
    });

    res.json({
      message: `成功退還 ${activeReserves.length} 筆備用金`,
      totalRefunded: result.totalRefunded,
      reserves: result.refundResults
    });

  } catch (error) {
    console.error('批量退還備用金失敗:', error);
    res.status(500).json({ message: '批量退還備用金失敗' });
  }
};

// 檢查案件的備用金退還狀態
export const checkCaseReserveRefundStatus = async (req: Request, res: Response) => {
  try {
    const { caseId } = req.params;

    // 獲取案件資訊
    const caseInfo = await prisma.case.findUnique({
      where: { id: caseId },
      select: {
        id: true,
        name: true,
        caseNumber: true,
        status: true
      }
    });

    if (!caseInfo) {
      return res.status(404).json({ message: '案件不存在' });
    }

    // 統計備用金狀態
    const reserveStats = await prisma.reserve.groupBy({
      by: ['status'],
      where: { caseId },
      _count: { status: true },
      _sum: {
        initialAmount: true,
        currentAmount: true,
        usedAmount: true,
        returnedAmount: true
      }
    });

    // 獲取詳細的備用金列表
    const reserves = await prisma.reserve.findMany({
      where: { caseId },
      select: {
        id: true,
        status: true,
        initialAmount: true,
        currentAmount: true,
        usedAmount: true,
        returnedAmount: true,
        description: true,
        receivedDate: true,
        returnedDate: true
      },
      orderBy: { receivedDate: 'asc' }
    });

    // 判斷是否需要退還
    const needsRefund = reserves.some(r => r.status === 'ACTIVE' && r.currentAmount > 0);
    const totalPendingRefund = reserves
      .filter(r => r.status === 'ACTIVE')
      .reduce((sum, r) => sum + r.currentAmount, 0);

    res.json({
      case: caseInfo,
      reserveStats,
      reserves,
      needsRefund,
      totalPendingRefund,
      recommendations: needsRefund ? [
        '建議在案件結案前退還所有剩餘備用金',
        '可使用批量退還功能快速處理',
        '記得通知客戶備用金退還事宜'
      ] : [
        '所有備用金已妥善處理',
        '可以安全結案'
      ]
    });

  } catch (error) {
    console.error('檢查備用金退還狀態失敗:', error);
    res.status(500).json({ message: '檢查備用金退還狀態失敗' });
  }
}; 