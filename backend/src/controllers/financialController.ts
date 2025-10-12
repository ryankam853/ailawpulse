import { Request, Response } from 'express';
import { LogAction, LogModule, LogStatus } from '@prisma/client';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middlewares/auth';
import { PDFService } from '../services/pdfService';
import { createActivityLog } from '../services/activityLogService';
import { prisma } from '../utils/prisma';

// 創建財務記錄（收入/支出）
export const createFinancialRecord = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      type,
      amount,
      description,
      date,
      caseId,
      clientId,
      lawyerId,
      intermediaryId,
      // 新增備用金相關欄位
      isFromReserve,
      reserveId
    } = req.body;

    const userId = req.user?.id; // 獲取當前用戶ID

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    logger.info(`Creating financial record by user ${userId}`);

    // 驗證必填欄位
    if (!type || !amount || !description || !date) {
      return res.status(400).json({ message: '類型、金額、描述和日期為必填欄位' });
    }

    // 驗證金額
    if (amount <= 0) {
      return res.status(400).json({ message: '金額必須大於 0' });
    }

    let commissionRecords = [];

    // 如果是收入且有中介人，計算佣金
    if (type === 'INCOME' && intermediaryId) {
      // 獲取中介人信息
      const intermediary = await prisma.intermediary.findUnique({
        where: { id: intermediaryId }
      });

      if (!intermediary) {
        return res.status(400).json({ message: '中介人不存在' });
      }

      if (!intermediary.isActive) {
        return res.status(400).json({ message: '中介人已停用' });
      }

      // 計算佣金金額
      const commissionAmount = amount * intermediary.commissionRate;

      // 準備佣金記錄數據
      commissionRecords.push({
        type: 'EXPENSE' as const,
        amount: commissionAmount,
        description: `${intermediary.name} 佣金分成 (${(intermediary.commissionRate * 100).toFixed(1)}%)`,
        date: new Date(date),
        caseId,
        clientId,
        intermediaryId,
        commissionRate: intermediary.commissionRate,
        commissionAmount,
        isCommission: true
      });
    }

    // 如果是支出且從備用金扣款，驗證備用金
    let selectedReserve = null;
    if (type === 'EXPENSE' && isFromReserve && reserveId) {
      selectedReserve = await prisma.reserve.findUnique({
        where: { id: reserveId }
      });

      if (!selectedReserve) {
        return res.status(400).json({ message: '備用金記錄不存在' });
      }

      if (selectedReserve.status !== 'ACTIVE') {
        return res.status(400).json({ message: '備用金已非使用中狀態' });
      }

      if (selectedReserve.currentAmount < amount) {
        return res.status(400).json({ 
          message: `備用金餘額不足，當前餘額：${selectedReserve.currentAmount}，需要金額：${amount}` 
        });
      }
    }

    // 使用事務處理
    const result = await prisma.$transaction(async (prisma) => {
      // 如果是從備用金扣款，先更新備用金餘額
      if (selectedReserve && type === 'EXPENSE' && isFromReserve) {
        const newCurrentAmount = selectedReserve.currentAmount - Number(amount);
        const newUsedAmount = selectedReserve.usedAmount + Number(amount);

        // 更新備用金記錄
        await prisma.reserve.update({
          where: { id: reserveId },
          data: {
            currentAmount: newCurrentAmount,
            usedAmount: newUsedAmount,
            status: newCurrentAmount === 0 ? 'DEPLETED' : 'ACTIVE',
            updatedAt: new Date()
          }
        });

        // 創建備用金異動記錄
        await prisma.reserveTransaction.create({
          data: {
            reserveId: reserveId!,
            type: 'EXPENSE',
            amount: Number(amount),
            description: description,
            balanceBefore: selectedReserve.currentAmount,
            balanceAfter: newCurrentAmount
          }
        });
      }

      // 創建主要的財務記錄
      const mainRecord = await prisma.financialRecord.create({
        data: {
          type,
          amount: Number(amount),
          description,
          date: new Date(date),
          caseId,
          clientId,
          lawyerId,
          intermediaryId,
          // 新增備用金相關欄位
          isFromReserve: isFromReserve || false,
          reserveId: isFromReserve ? reserveId : null,
          createdById: userId, // 記錄創建者
          updatedById: userId  // 記錄更新者
        },
        include: {
          case: true,
          client: true,
          lawyer: true,
          intermediary: true,
          reserve: true,
          createdBy: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          updatedBy: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        }
      });

      // 如果有佣金記錄，創建它們
      const createdCommissionRecords = [];
      for (const commissionData of commissionRecords) {
        const commissionRecord = await prisma.financialRecord.create({
          data: {
            ...commissionData,
            sourceRecordId: mainRecord.id,
            createdById: userId, // 記錄創建者
            updatedById: userId  // 記錄更新者
          },
          include: {
            case: true,
            client: true,
            lawyer: true,
            intermediary: true,
            createdBy: {
              select: {
                id: true,
                name: true,
                username: true
              }
            },
            updatedBy: {
              select: {
                id: true,
                name: true,
                username: true
              }
            }
          }
        });
        createdCommissionRecords.push(commissionRecord);
      }

      return {
        mainRecord,
        commissionRecords: createdCommissionRecords
      };
    });

    logger.info(`Financial record created successfully: ${result.mainRecord.id} by user ${userId}`);
    
    // 如果是備用金支出，記錄特殊的日誌
    if (type === 'EXPENSE' && isFromReserve && selectedReserve) {
      try {
        await createActivityLog({
          userId: userId,
          action: LogAction.PAYMENT,
          module: LogModule.RESERVE,
          description: `備用金支出 - 案件：${result.mainRecord.case?.name || 'N/A'}，金額：${amount}`,
          resourceId: result.mainRecord.id,
          resourceType: 'FinancialRecord',
          ipAddress: (req as any).ip,
          userAgent: (req as any).get('User-Agent'),
          status: LogStatus.SUCCESS,
          metadata: {
            caseId: result.mainRecord.caseId,
            clientId: result.mainRecord.clientId,
            reserveId: reserveId,
            amount: amount,
            description: description,
            balanceBefore: selectedReserve.currentAmount,
            balanceAfter: selectedReserve.currentAmount - Number(amount)
          }
        });
      } catch (logError) {
        console.error('記錄備用金支出日誌失敗:', logError);
        // 不影響主要業務流程
      }
    }
    
    // 設置響應數據，包含創建的記錄ID，供日誌中間件使用
    const responseData = {
      ...result,
      createdRecordId: result.mainRecord.id,
      createdRecordType: result.mainRecord.type,
      createdRecordAmount: result.mainRecord.amount
    };
    
    res.status(201).json(responseData);
  } catch (error) {
    logger.error('Error creating financial record:', error);
    res.status(500).json({ 
      message: '創建財務記錄失敗', 
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取財務記錄列表
export const getFinancialRecords = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      search,
      caseId,
      clientId,
      lawyerId,
      intermediaryId,
      startDate,
      endDate,
      isCommission
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    // 類型過濾
    if (type) {
      where.type = type;
    }

    // 搜索過濾 - 支援多欄位搜索
    if (search) {
      where.OR = [
        // 搜索描述
        {
          description: {
            contains: search as string,
            mode: 'insensitive'
          }
        },
        // 搜索案件編號
        {
          case: {
            caseNumber: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        // 搜索檔案編號
        {
          case: {
            fileNumber: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        // 搜索客戶姓名
        {
          client: {
            name: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        // 搜索律師姓名
        {
          lawyer: {
            name: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        },
        // 搜索中介人姓名
        {
          intermediary: {
            name: {
              contains: search as string,
              mode: 'insensitive'
            }
          }
        }
      ];
    }

    // 關聯過濾
    if (caseId) where.caseId = caseId;
    if (clientId) where.clientId = clientId;
    if (lawyerId) where.lawyerId = lawyerId;
    if (intermediaryId) where.intermediaryId = intermediaryId;

    // 日期範圍過濾
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    // 佣金記錄過濾
    if (isCommission !== undefined) {
      where.isCommission = isCommission === 'true';
    }

    const [records, total] = await Promise.all([
      prisma.financialRecord.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { date: 'desc' },
        include: {
          case: true,
          client: true,
          lawyer: true,
          intermediary: true,
          sourceRecord: true,
          commissionRecords: true,
          reserve: true,
          createdBy: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          updatedBy: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        }
      }),
      prisma.financialRecord.count({ where })
    ]);

    logger.info(`Retrieved ${records.length} financial records`);
    res.json({
      records,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    logger.error('Error fetching financial records:', error);
    res.status(500).json({ 
      message: '獲取財務記錄失敗',
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};

// 獲取單個財務記錄
export const getFinancialRecordById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const record = await prisma.financialRecord.findUnique({
      where: { id },
      include: {
        case: true,
        client: true,
        lawyer: true,
        intermediary: true,
        sourceRecord: true,
        commissionRecords: {
          include: {
            intermediary: true
          }
        },
        reserve: true
      }
    });

    if (!record) {
      return res.status(404).json({ message: '財務記錄不存在' });
    }

    res.json(record);
  } catch (error) {
    console.error('獲取財務記錄詳情失敗:', error);
    res.status(500).json({ message: '獲取財務記錄詳情失敗' });
  }
};

// 更新財務記錄
export const updateFinancialRecord = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; // 獲取當前用戶ID

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }
    const updateData = { ...req.body };

    // 移除不能直接更新的欄位
    delete updateData.id;
    delete updateData.createdAt;
    delete updateData.createdById;

    // 處理日期欄位
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }

    // 處理數值欄位
    if (updateData.amount) {
      updateData.amount = parseFloat(updateData.amount);
    }

    // 添加更新者ID
    updateData.updatedById = userId;

    logger.info(`Updating financial record ${id} by user ${userId}`);

    const updatedRecord = await prisma.financialRecord.update({
      where: { id },
      data: updateData,
      include: {
        case: true,
        client: true,
        lawyer: true,
        intermediary: true,
        reserve: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    logger.info(`Financial record updated successfully: ${id} by user ${userId}`);
    res.json(updatedRecord);
  } catch (error) {
    logger.error('Error updating financial record:', error);
    if (error instanceof Error && error.message.includes('Record to update not found')) {
      res.status(404).json({ message: '財務記錄不存在' });
    } else {
      res.status(500).json({ 
        message: '更新財務記錄失敗', 
        error: error instanceof Error ? error.message : '未知錯誤' 
      });
    }
  }
};

// 刪除財務記錄
export const deleteFinancialRecord = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查記錄是否存在
    const existingRecord = await prisma.financialRecord.findUnique({
      where: { id },
      include: {
        commissionRecords: true
      }
    });

    if (!existingRecord) {
      return res.status(404).json({ message: '財務記錄不存在' });
    }

    // 使用事務刪除主記錄和相關的佣金記錄
    await prisma.$transaction(async (prisma) => {
      // 先刪除相關的佣金記錄
      if (existingRecord.commissionRecords.length > 0) {
        await prisma.financialRecord.deleteMany({
          where: {
            sourceRecordId: id
          }
        });
      }

      // 刪除主記錄
      await prisma.financialRecord.delete({
        where: { id }
      });
    });

    res.json({ message: '財務記錄刪除成功' });
  } catch (error) {
    console.error('刪除財務記錄失敗:', error);
    res.status(500).json({ message: '刪除財務記錄失敗' });
  }
};

// 獲取財務統計
export const getFinancialStats = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, caseId, clientId, lawyerId } = req.query;

    const where: any = {};

    // 日期範圍過濾
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    // 關聯過濾
    if (caseId) where.caseId = caseId;
    if (clientId) where.clientId = clientId;
    if (lawyerId) where.lawyerId = lawyerId;

    // 排除佣金記錄的統計（避免重複計算）
    where.isCommission = false;

    const [incomeRecords, expenseRecords, commissionRecords] = await Promise.all([
      prisma.financialRecord.findMany({
        where: { ...where, type: 'INCOME' }
      }),
      prisma.financialRecord.findMany({
        where: { ...where, type: 'EXPENSE' }
      }),
      prisma.financialRecord.findMany({
        where: { 
          ...where, 
          type: 'EXPENSE',
          isCommission: true 
        }
      })
    ]);

    const totalIncome = incomeRecords.reduce((sum, record) => sum + record.amount, 0);
    const totalExpense = expenseRecords.reduce((sum, record) => sum + record.amount, 0);
    const totalCommission = commissionRecords.reduce((sum, record) => sum + record.amount, 0);

    const stats = {
      totalAmount: totalIncome - totalExpense,
      byType: [
        { type: 'INCOME', amount: totalIncome },
        { type: 'EXPENSE', amount: totalExpense }
      ],
      commission: {
        total: totalCommission,
        count: commissionRecords.length
      },
      netAmount: totalIncome - totalExpense,
      recordCounts: {
        income: incomeRecords.length,
        expense: expenseRecords.length,
        commission: commissionRecords.length,
        total: incomeRecords.length + expenseRecords.length
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('獲取財務統計失敗:', error);
    res.status(500).json({ message: '獲取財務統計失敗' });
  }
};

// 導出案件支出紀錄 PDF
export const exportCaseExpensesPDF = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId } = req.params;
        
        // 獲取案件資訊
        const caseInfo = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                client: {
                    select: {
                        name: true
                    }
                }
            }
        });

        if (!caseInfo) {
            return res.status(404).json({ error: '案件不存在' });
        }

        // 獲取案件的所有支出記錄（按日期升序排序）
        const expenseRecords = await prisma.financialRecord.findMany({
            where: { 
                caseId,
                type: 'EXPENSE'
            },
            include: {
                case: {
                    select: {
                        name: true,
                        caseNumber: true,
                        fileNumber: true
                    }
                },
                client: {
                    select: {
                        name: true,
                        memberNumber: true
                    }
                },
                lawyer: {
                    select: {
                        name: true
                    }
                },
                intermediary: {
                    select: {
                        name: true
                    }
                },
                reserve: {
                    select: {
                        description: true,
                        currentAmount: true
                    }
                },
                createdBy: {
                    select: {
                        name: true
                    }
                }
            },
            orderBy: {
                date: 'asc'
            }
        });

        if (expenseRecords.length === 0) {
            return res.status(404).json({ error: '沒有支出記錄可以導出' });
        }

        // 轉換格式以符合 PDFService 的要求
        const formattedExpenseRecords = expenseRecords.map(record => ({
            id: record.id,
            type: record.type,
            amount: record.amount,
            description: record.description,
            date: record.date.toISOString(),
            isFromReserve: record.isFromReserve,
            isCommission: record.isCommission,
            case: record.case || undefined,
            client: record.client || undefined,
            lawyer: record.lawyer || undefined,
            intermediary: record.intermediary || undefined,
            reserve: record.reserve || undefined,
            createdBy: record.createdBy || undefined
        }));

        // 準備案件資訊
        const caseData = {
            name: caseInfo.name,
            fileNumber: caseInfo.fileNumber,
            caseNumber: caseInfo.caseNumber,
            clientName: caseInfo.client?.name || '未設定'
        };

        // 生成 PDF
        const pdfBuffer = await PDFService.generateExpenseRecordsPDF(formattedExpenseRecords, caseData);

        // 設置響應頭
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="expense-records-${caseInfo.fileNumber}-${Date.now()}.pdf"`);
        res.setHeader('Content-Length', pdfBuffer.length);

        // 發送 PDF
        res.send(Buffer.from(pdfBuffer));
    } catch (error) {
        logger.error('Error exporting case expenses PDF:', error);
        res.status(500).json({ error: '導出支出記錄 PDF 失敗' });
    }
}; 