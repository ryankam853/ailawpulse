// 財務記錄服務實現
import { FinancialType, PaymentStatus } from '@prisma/client';
import { 
  IFinancialRecordService, 
  CreateFinancialRecordInput, 
  UpdateFinancialRecordInput, 
  FinancialRecordQueryParams, 
  FinancialStats,
  MonthlyFinancialReport
} from '../types/services';
import { 
  FinancialRecordModel, 
  PaginatedResponse 
} from '../types';
import { prisma } from '../utils/prisma';

// 使用單例實例，避免創建多個連接

export class FinancialRecordService implements IFinancialRecordService {
  
  /**
   * 創建財務記錄
   */
  async createFinancialRecord(data: CreateFinancialRecordInput): Promise<FinancialRecordModel> {
    try {
      // 檢查律師是否存在（如果提供）
      if (data.lawyerId) {
        const existingLawyer = await prisma.user.findUnique({
          where: { id: data.lawyerId }
        });

        if (!existingLawyer) {
          throw new Error('律師不存在');
        }
      }

      // 檢查客戶是否存在（如果提供）
      if (data.clientId) {
        const existingClient = await prisma.client.findUnique({
          where: { id: data.clientId }
        });

        if (!existingClient) {
          throw new Error('客戶不存在');
        }
      }

      // 檢查案件是否存在（如果提供）
      if (data.caseId) {
        const existingCase = await prisma.case.findUnique({
          where: { id: data.caseId }
        });

        if (!existingCase) {
          throw new Error('案件不存在');
        }
      }

      // 檢查中介是否存在（如果提供）
      if (data.intermediaryId) {
        const existingIntermediary = await prisma.intermediary.findUnique({
          where: { id: data.intermediaryId }
        });

        if (!existingIntermediary) {
          throw new Error('中介不存在');
        }
      }

      // 創建財務記錄
      const financialRecord = await prisma.financialRecord.create({
        data: {
          type: data.type as FinancialType,
          amount: data.amount,
          description: data.description,
          date: data.date,
          lawyerId: data.lawyerId,
          clientId: data.clientId,
          caseId: data.caseId,
          intermediaryId: data.intermediaryId
        }
      });

      return financialRecord as FinancialRecordModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('創建財務記錄失敗:', error);
      throw new Error(`創建財務記錄失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據 ID 獲取財務記錄
   */
  async getFinancialRecordById(id: string): Promise<FinancialRecordModel | null> {
    try {
      const financialRecord = await prisma.financialRecord.findUnique({
        where: { id },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          client: {
            select: {
              id: true,
              name: true,
              phone: true
            }
          },
          case: {
            select: {
              id: true,
              name: true,
              caseNumber: true
            }
          },
          intermediary: {
            select: {
              id: true,
              name: true
              // 由於 Prisma schema 中沒有 contactPerson 字段，移除此字段
              // contactPerson: true
            }
          }
        }
      });

      return financialRecord as FinancialRecordModel | null;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取財務記錄失敗:', error);
      throw new Error(`獲取財務記錄失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 更新財務記錄
   */
  async updateFinancialRecord(id: string, data: UpdateFinancialRecordInput): Promise<FinancialRecordModel> {
    try {
      // 檢查財務記錄是否存在
      const existingRecord = await prisma.financialRecord.findUnique({
        where: { id }
      });

      if (!existingRecord) {
        throw new Error('財務記錄不存在');
      }

      // 檢查律師是否存在（如果更新律師ID）
      if (data.lawyerId && data.lawyerId !== existingRecord.lawyerId) {
        const existingLawyer = await prisma.user.findUnique({
          where: { id: data.lawyerId }
        });

        if (!existingLawyer) {
          throw new Error('律師不存在');
        }
      }

      // 檢查客戶是否存在（如果更新客戶ID）
      if (data.clientId && data.clientId !== existingRecord.clientId) {
        const existingClient = await prisma.client.findUnique({
          where: { id: data.clientId }
        });

        if (!existingClient) {
          throw new Error('客戶不存在');
        }
      }

      // 檢查案件是否存在（如果更新案件ID）
      if (data.caseId && data.caseId !== existingRecord.caseId) {
        const existingCase = await prisma.case.findUnique({
          where: { id: data.caseId }
        });

        if (!existingCase) {
          throw new Error('案件不存在');
        }
      }

      // 更新財務記錄
      const updateData: any = {};
      if (data.type !== undefined) updateData.type = data.type as FinancialType;
      if (data.amount !== undefined) updateData.amount = data.amount;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.date !== undefined) updateData.date = data.date;
      if (data.lawyerId !== undefined) updateData.lawyerId = data.lawyerId;
      if (data.clientId !== undefined) updateData.clientId = data.clientId;
      if (data.caseId !== undefined) updateData.caseId = data.caseId;
      if (data.intermediaryId !== undefined) updateData.intermediaryId = data.intermediaryId;

      const updatedRecord = await prisma.financialRecord.update({
        where: { id },
        data: updateData
      });

      return updatedRecord as FinancialRecordModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('更新財務記錄失敗:', error);
      throw new Error(`更新財務記錄失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 刪除財務記錄
   */
  async deleteFinancialRecord(id: string): Promise<FinancialRecordModel> {
    try {
      // 檢查財務記錄是否存在
      const existingRecord = await prisma.financialRecord.findUnique({
        where: { id }
      });

      if (!existingRecord) {
        throw new Error('財務記錄不存在');
      }

      // 檢查是否可以刪除（例如：已審批的記錄可能不允許刪除）
      // 由於 Prisma schema 中沒有 status 字段，暫時允許刪除所有記錄
      // if (existingRecord.status === PaymentStatus.APPROVED) {
      //   throw new Error('已審批的財務記錄不能刪除');
      // }

      // 刪除財務記錄
      const deletedRecord = await prisma.financialRecord.delete({
        where: { id }
      });

      return deletedRecord as FinancialRecordModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('刪除財務記錄失敗:', error);
      throw new Error(`刪除財務記錄失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取所有財務記錄（分頁）
   */
  async getAllFinancialRecords(params: FinancialRecordQueryParams): Promise<PaginatedResponse<FinancialRecordModel>> {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        type,
        // 由於 Prisma schema 中沒有 status 字段，移除此參數
        // status,
        lawyerId,
        clientId,
        caseId,
        dateRange
      } = params;

      const skip = (page - 1) * limit;

      // 構建查詢條件
      const where: any = {};

      if (search) {
        where.OR = [
          { description: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (type) {
        where.type = type;
      }

      // if (status) {
      //   where.status = status;
      // }

      if (lawyerId) {
        where.lawyerId = lawyerId;
      }

      if (clientId) {
        where.clientId = clientId;
      }

      if (caseId) {
        where.caseId = caseId;
      }

      if (dateRange) {
        where.date = {};
        if (dateRange.startDate) {
          where.date.gte = dateRange.startDate;
        }
        if (dateRange.endDate) {
          where.date.lte = dateRange.endDate;
        }
      }

      // 獲取總數
      const total = await prisma.financialRecord.count({ where });

      // 獲取財務記錄列表
      const records = await prisma.financialRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true
            }
          },
          client: {
            select: {
              id: true,
              name: true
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

      return {
        data: records as FinancialRecordModel[],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取財務記錄列表失敗:', error);
      throw new Error(`獲取財務記錄列表失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據案件獲取財務記錄
   */
  async getFinancialRecordsByCase(caseId: string): Promise<FinancialRecordModel[]> {
    try {
      const records = await prisma.financialRecord.findMany({
        where: { caseId },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true
            }
          },
          client: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { date: 'desc' }
      });

      return records as FinancialRecordModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據案件獲取財務記錄失敗:', error);
      throw new Error(`根據案件獲取財務記錄失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據客戶獲取財務記錄
   */
  async getFinancialRecordsByClient(clientId: string): Promise<FinancialRecordModel[]> {
    try {
      const records = await prisma.financialRecord.findMany({
        where: { clientId },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true
            }
          },
          case: {
            select: {
              id: true,
              name: true,
              caseNumber: true
            }
          }
        },
        orderBy: { date: 'desc' }
      });

      return records as FinancialRecordModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據客戶獲取財務記錄失敗:', error);
      throw new Error(`根據客戶獲取財務記錄失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取財務統計信息
   */
  async getFinancialStats(): Promise<FinancialStats> {
    try {
      // 獲取總收入
      const totalIncome = await prisma.financialRecord.aggregate({
        where: { type: FinancialType.INCOME },
        _sum: { amount: true }
      });

      // 獲取總支出
      const totalExpense = await prisma.financialRecord.aggregate({
        where: { type: FinancialType.EXPENSE },
        _sum: { amount: true }
      });

      // 獲取總佣金（注意：當前 Prisma schema 中 FinancialType 沒有 COMMISSION 類型）
      // const totalCommission = await prisma.financialRecord.aggregate({
      //   where: { type: FinancialRecordType.COMMISSION },
      //   _sum: { amount: true }
      // });
      const totalCommission = { _sum: { amount: 0 } };

      // 獲取按類型分組的統計
      const typeStats = await prisma.financialRecord.groupBy({
        by: ['type'],
        _sum: {
          amount: true
        }
      });

      const byType: Record<string, number> = {};
      typeStats.forEach(stat => {
        byType[stat.type] = stat._sum.amount || 0;
      });

      // 獲取按月份分組的統計
      const monthStats = await prisma.financialRecord.groupBy({
        by: ['date'],
        _sum: {
          amount: true
        }
      });

      const byMonth: Record<string, number> = {};
      monthStats.forEach(stat => {
        const monthKey = stat.date.toISOString().slice(0, 7); // YYYY-MM 格式
        byMonth[monthKey] = (byMonth[monthKey] || 0) + (stat._sum.amount || 0);
      });

      const income = totalIncome._sum.amount || 0;
      const expense = totalExpense._sum.amount || 0;
      const commission = totalCommission._sum.amount || 0;
      const netProfit = income - expense - commission;

      return {
        totalIncome: income,
        totalExpense: expense,
        totalCommission: commission,
        netProfit,
        byType,
        byMonth
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取財務統計失敗:', error);
      throw new Error(`獲取財務統計失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取月度財務報告
   */
  async getMonthlyFinancialReport(year: number, month: number): Promise<MonthlyFinancialReport> {
    try {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);

      // 獲取該月的所有財務記錄
      const records = await prisma.financialRecord.findMany({
        where: {
          date: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true
            }
          },
          client: {
            select: {
              id: true,
              name: true
            }
          },
          case: {
            select: {
              id: true,
              name: true,
              caseNumber: true
            }
          }
        },
        orderBy: { date: 'desc' }
      });

      // 計算各類型金額
      let income = 0;
      let expense = 0;
      let commission = 0;

      records.forEach(record => {
        switch (record.type) {
          case FinancialType.INCOME:
            income += record.amount;
            break;
          case FinancialType.EXPENSE:
            expense += record.amount;
            break;
                  // case FinancialRecordType.COMMISSION:
        //   commission += record.amount;
        //   break;
        }
      });

      const netProfit = income - expense - commission;

      return {
        year,
        month,
        income,
        expense,
        commission,
        netProfit,
        records: records as FinancialRecordModel[]
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取月度財務報告失敗:', error);
      throw new Error(`獲取月度財務報告失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }
}

// 導出服務實例
export const financialRecordService = new FinancialRecordService();
