// 案件服務實現
import { CaseStatus, CaseType, CaseSource } from '@prisma/client';
import { 
  ICaseService, 
  CreateCaseInput, 
  UpdateCaseInput, 
  CaseQueryParams, 
  CreateCaseNoteInput,
  CaseStats
} from '../types/services';
import { 
  CaseModel, 
  PaginatedResponse 
} from '../types';
import { prisma } from '../utils/prisma';

// 使用單例實例，避免創建多個連接

export class CaseService implements ICaseService {
  
  /**
   * 創建新案件
   */
  async createCase(data: CreateCaseInput): Promise<CaseModel> {
    try {
      // 檢查案件編號是否已存在
      const existingCase = await prisma.case.findUnique({
        where: { caseNumber: data.caseNumber }
      });

      if (existingCase) {
        throw new Error('案件編號已存在');
      }

      // 檢查文件編號是否已存在
      const existingFileNumber = await prisma.case.findFirst({
        where: { fileNumber: data.fileNumber }
      });

      if (existingFileNumber) {
        throw new Error('文件編號已存在');
      }

      // 檢查律師是否存在
      const lawyer = await prisma.user.findUnique({
        where: { id: data.lawyerId }
      });

      if (!lawyer) {
        throw new Error('律師不存在');
      }

      // 檢查客戶是否存在
      const client = await prisma.client.findUnique({
        where: { id: data.clientId }
      });

      if (!client) {
        throw new Error('客戶不存在');
      }

      // 創建案件
      const caseData = await prisma.case.create({
        data: {
          name: data.name,
          caseNumber: data.caseNumber,
          fileNumber: data.fileNumber,
          type: data.type as CaseType,
          lawyerId: data.lawyerId,
          clientId: data.clientId,
          opposingParty: data.opposingParty,
          isOpposingPartyExistingClient: data.isOpposingPartyExistingClient || false,
          intermediaryId: data.intermediaryId,
          source: data.source as CaseSource,
          startDate: data.startDate,
          status: CaseStatus.ACTIVE
        }
      });

      return caseData as CaseModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('創建案件失敗:', { 
        error: error instanceof Error ? error.message : error,
        caseData: data,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`創建案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據 ID 獲取案件
   */
  async getCaseById(id: string): Promise<CaseModel | null> {
    try {
      const caseData = await prisma.case.findUnique({
        where: { id },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true,
              email: true,
              phoneNumbers: true
            }
          },
          client: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true
            }
          },
          intermediary: {
            select: {
              id: true,
              name: true,
              phone: true
            }
          }
        }
      });

      return caseData as CaseModel | null;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取案件失敗:', { 
        caseId: id,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`獲取案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 更新案件信息
   */
  async updateCase(id: string, data: UpdateCaseInput): Promise<CaseModel> {
    try {
      // 檢查案件是否存在
      const existingCase = await prisma.case.findUnique({
        where: { id }
      });

      if (!existingCase) {
        throw new Error('案件不存在');
      }

      // 檢查案件編號是否已被其他案件使用
      if (data.caseNumber && data.caseNumber !== existingCase.caseNumber) {
        const caseNumberExists = await prisma.case.findUnique({
          where: { caseNumber: data.caseNumber }
        });

        if (caseNumberExists) {
          throw new Error('案件編號已存在');
        }
      }

      // 檢查文件編號是否已被其他案件使用
      if (data.fileNumber && data.fileNumber !== existingCase.fileNumber) {
        const fileNumberExists = await prisma.case.findFirst({
          where: { fileNumber: data.fileNumber }
        });

        if (fileNumberExists) {
          throw new Error('文件編號已存在');
        }
      }

      // 更新案件
      const updateData: any = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.type !== undefined) updateData.type = data.type as CaseType;
      if (data.status !== undefined) updateData.status = data.status as CaseStatus;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.opposingParty !== undefined) updateData.opposingParty = data.opposingParty;
      if (data.isOpposingPartyExistingClient !== undefined) updateData.isOpposingPartyExistingClient = data.isOpposingPartyExistingClient;
      if (data.lawyerId !== undefined) updateData.lawyerId = data.lawyerId;
      if (data.clientId !== undefined) updateData.clientId = data.clientId;
      if (data.intermediaryId !== undefined) updateData.intermediaryId = data.intermediaryId;
      if (data.source !== undefined) updateData.source = data.source as CaseSource;
      if (data.startDate !== undefined) updateData.startDate = data.startDate;
      if (data.endDate !== undefined) updateData.endDate = data.endDate;

      const updatedCase = await prisma.case.update({
        where: { id },
        data: updateData
      });

      return updatedCase as CaseModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('更新案件失敗:', { 
        caseId: id,
        updateData: data,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`更新案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 刪除案件
   */
  async deleteCase(id: string): Promise<CaseModel> {
    try {
      // 檢查案件是否存在
      const existingCase = await prisma.case.findUnique({
        where: { id }
      });

      if (!existingCase) {
        throw new Error('案件不存在');
      }

      // 檢查案件是否有關聯的文檔
      const relatedDocuments = await prisma.document.findMany({
        where: { caseId: id }
      });

      if (relatedDocuments.length > 0) {
        throw new Error('無法刪除有關聯文檔的案件');
      }

      // 檢查案件是否有關聯的財務記錄
      const relatedFinancialRecords = await prisma.financialRecord.findMany({
        where: { caseId: id }
      });

      if (relatedFinancialRecords.length > 0) {
        throw new Error('無法刪除有關聯財務記錄的案件');
      }

      // 刪除案件
      const deletedCase = await prisma.case.delete({
        where: { id }
      });

      return deletedCase as CaseModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('刪除案件失敗:', { 
        caseId: id,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`刪除案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取所有案件（分頁）
   */
  async getAllCases(params: CaseQueryParams): Promise<PaginatedResponse<CaseModel>> {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        status,
        type,
        lawyerId,
        clientId
      } = params;

      const skip = (page - 1) * limit;

      // 構建查詢條件
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { caseNumber: { contains: search, mode: 'insensitive' } },
          { fileNumber: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (status) {
        where.status = status;
      }

      if (type) {
        where.type = type;
      }

      if (lawyerId) {
        where.lawyerId = lawyerId;
      }

      if (clientId) {
        where.clientId = clientId;
      }

      // 獲取總數
      const total = await prisma.case.count({ where });

      // 獲取案件列表
      const cases = await prisma.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
          _count: {
            select: {
              documents: true,
              notes: true,
              workLogs: true
            }
          }
        }
      });

      return {
        data: cases as CaseModel[],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取案件列表失敗:', { 
        queryParams: params,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`獲取案件列表失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 搜索案件
   */
  async searchCases(query: string): Promise<CaseModel[]> {
    try {
      const cases = await prisma.case.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { caseNumber: { contains: query, mode: 'insensitive' } },
            { fileNumber: { contains: query, mode: 'insensitive' } }
          ]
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
          }
        },
        take: 20,
        orderBy: { createdAt: 'desc' }
      });

      return cases as CaseModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('搜索案件失敗:', { 
        searchTerm: query,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`搜索案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據律師獲取案件
   */
  async getCasesByLawyer(lawyerId: string): Promise<CaseModel[]> {
    try {
      const cases = await prisma.case.findMany({
        where: { lawyerId },
        include: {
          client: {
            select: {
              id: true,
              name: true,
              phone: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return cases as CaseModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據律師獲取案件失敗:', { 
        lawyerId,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`根據律師獲取案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據客戶獲取案件
   */
  async getCasesByClient(clientId: string): Promise<CaseModel[]> {
    try {
      const cases = await prisma.case.findMany({
        where: { clientId },
        include: {
          lawyer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return cases as CaseModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據客戶獲取案件失敗:', error);
      throw new Error(`根據客戶獲取案件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取案件統計信息
   */
  async getCaseStats(): Promise<CaseStats> {
    try {
      const [
        total,
        active,
        closed,
        pending
      ] = await Promise.all([
        prisma.case.count(),
        prisma.case.count({ where: { status: CaseStatus.ACTIVE } }),
        prisma.case.count({ where: { status: CaseStatus.CLOSED } }),
        prisma.case.count({ where: { status: CaseStatus.PENDING } })
      ]);

      // 獲取按類型分組的統計
      const typeStats = await prisma.case.groupBy({
        by: ['type'],
        _count: {
          type: true
        }
      });

      const byType: Record<string, number> = {};
      typeStats.forEach(stat => {
        byType[stat.type] = stat._count.type;
      });

      // 獲取按狀態分組的統計
      const statusStats = await prisma.case.groupBy({
        by: ['status'],
        _count: {
          status: true
        }
      });

      const byStatus: Record<string, number> = {};
      statusStats.forEach(stat => {
        byStatus[stat.status] = stat._count.status;
      });

      return {
        total,
        active,
        closed,
        pending,
        byType,
        byStatus
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取案件統計失敗:', error);
      throw new Error(`獲取案件統計失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取案件筆記
   */
  async getCaseNotes(caseId: string): Promise<any[]> {
    try {
      const notes = await prisma.caseNote.findMany({
        where: { caseId },
        include: {
          user: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return notes;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取案件筆記失敗:', error);
      throw new Error(`獲取案件筆記失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 添加案件筆記
   */
  async addCaseNote(caseId: string, data: CreateCaseNoteInput, userId?: string): Promise<any> {
    try {
      // 檢查案件是否存在
      const existingCase = await prisma.case.findUnique({
        where: { id: caseId }
      });

      if (!existingCase) {
        throw new Error('案件不存在');
      }

      // 如果沒有提供userId，嘗試使用案件的律師ID
      const noteUserId = userId || existingCase.lawyerId;

      // 創建案件筆記
      const note = await prisma.caseNote.create({
        data: {
          caseId,
          content: data.content,
          userId: noteUserId
        }
      });

      return note;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('添加案件筆記失敗:', error);
      throw new Error(`添加案件筆記失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }
}

// 導出服務實例
export const caseService = new CaseService(); 