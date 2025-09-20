// 文檔服務實現
// 移除PrismaClient導入，使用統一的prisma實例
import fs from 'fs';
import path from 'path';
import { 
  IDocumentService, 
  CreateDocumentInput, 
  UpdateDocumentInput, 
  DocumentQueryParams, 
  DocumentStats
} from '../types/services';
import { 
  DocumentModel, 
  PaginatedResponse 
} from '../types';
import { prisma } from '../utils/prisma';

// 使用單例實例，避免創建多個連接

export class DocumentService implements IDocumentService {
  
  /**
   * 上傳文檔
   */
  async uploadDocument(data: CreateDocumentInput, file: Express.Multer.File, uploadedById?: string): Promise<DocumentModel> {
    try {
      // 檢查案件是否存在（如果提供）
      if (data.caseId) {
        const existingCase = await prisma.case.findUnique({
          where: { id: data.caseId }
        });

        if (!existingCase) {
          throw new Error('案件不存在');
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

      // 創建文檔記錄
      const document = await prisma.document.create({
        data: {
          title: data.title,
          description: data.description,
          fileName: file.originalname,
          filePath: file.path,
          fileSize: file.size,
          fileType: file.mimetype,
          type: 'GENERAL', // 默認類型
          uploadedById: uploadedById || 'default-user-id', // 使用傳入的用戶ID
          caseId: data.caseId,
          clientId: data.clientId
        }
      });

      return document as DocumentModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('上傳文檔失敗:', error);
      throw new Error(`上傳文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據 ID 獲取文檔
   */
  async getDocumentById(id: string): Promise<DocumentModel | null> {
    try {
      const document = await prisma.document.findUnique({
        where: { id },
        include: {
          uploadedBy: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          case: {
            select: {
              id: true,
              name: true,
              caseNumber: true
            }
          },
          client: {
            select: {
              id: true,
              name: true,
              phone: true
            }
          }
        }
      });

      return document as DocumentModel | null;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取文檔失敗:', error);
      throw new Error(`獲取文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 更新文檔信息
   */
  async updateDocument(id: string, data: UpdateDocumentInput): Promise<DocumentModel> {
    try {
      // 檢查文檔是否存在
      const existingDocument = await prisma.document.findUnique({
        where: { id }
      });

      if (!existingDocument) {
        throw new Error('文檔不存在');
      }

      // 檢查案件是否存在（如果更新案件ID）
      if (data.caseId && data.caseId !== existingDocument.caseId) {
        const existingCase = await prisma.case.findUnique({
          where: { id: data.caseId }
        });

        if (!existingCase) {
          throw new Error('案件不存在');
        }
      }

      // 檢查客戶是否存在（如果更新客戶ID）
      if (data.clientId && data.clientId !== existingDocument.clientId) {
        const existingClient = await prisma.client.findUnique({
          where: { id: data.clientId }
        });

        if (!existingClient) {
          throw new Error('客戶不存在');
        }
      }

      // 更新文檔
      const updatedDocument = await prisma.document.update({
        where: { id },
        data
      });

      return updatedDocument as DocumentModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('更新文檔失敗:', error);
      throw new Error(`更新文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 刪除文檔
   */
  async deleteDocument(id: string): Promise<DocumentModel> {
    try {
      // 檢查文檔是否存在
      const existingDocument = await prisma.document.findUnique({
        where: { id }
      });

      if (!existingDocument) {
        throw new Error('文檔不存在');
      }

      // 刪除物理文件
      try {
        if (fs.existsSync(existingDocument.filePath)) {
          fs.unlinkSync(existingDocument.filePath);
        }
      } catch (fileError) {
        console.warn('刪除物理文件失敗:', fileError);
        // 繼續刪除數據庫記錄
      }

      // 刪除數據庫記錄
      const deletedDocument = await prisma.document.delete({
        where: { id }
      });

      return deletedDocument as DocumentModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('刪除文檔失敗:', error);
      throw new Error(`刪除文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取所有文檔（分頁）
   */
  async getAllDocuments(params: DocumentQueryParams): Promise<PaginatedResponse<DocumentModel>> {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        caseId,
        clientId,
        fileType,
        tags
      } = params;

      const skip = (page - 1) * limit;

      // 構建查詢條件
      const where: any = {};

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (caseId) {
        where.caseId = caseId;
      }

      if (clientId) {
        where.clientId = clientId;
      }

      if (fileType) {
        where.fileType = fileType;
      }

      // 注意：當前 Document 模型沒有 tags 字段，這裡暫時跳過標籤篩選
      // if (tags && tags.length > 0) {
      //   where.tags = {
      //     hasSome: tags
      //   };
      // }

      // 獲取總數
      const total = await prisma.document.count({ where });

      // 獲取文檔列表
      const documents = await prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          uploadedBy: {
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
          },
          client: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return {
        data: documents as DocumentModel[],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取文檔列表失敗:', error);
      throw new Error(`獲取文檔列表失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 搜索文檔
   */
  async searchDocuments(query: string): Promise<DocumentModel[]> {
    try {
      const documents = await prisma.document.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        },
        include: {
          uploadedBy: {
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

      return documents as DocumentModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('搜索文檔失敗:', error);
      throw new Error(`搜索文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據案件獲取文檔
   */
  async getDocumentsByCase(caseId: string): Promise<DocumentModel[]> {
    try {
      const documents = await prisma.document.findMany({
        where: { caseId },
        include: {
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return documents as DocumentModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據案件獲取文檔失敗:', error);
      throw new Error(`根據案件獲取文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據客戶獲取文檔
   */
  async getDocumentsByClient(clientId: string): Promise<DocumentModel[]> {
    try {
      const documents = await prisma.document.findMany({
        where: { clientId },
        include: {
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return documents as DocumentModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據客戶獲取文檔失敗:', error);
      throw new Error(`根據客戶獲取文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 下載文檔
   */
  async downloadDocument(id: string): Promise<Buffer> {
    try {
      const document = await prisma.document.findUnique({
        where: { id }
      });

      if (!document) {
        throw new Error('文檔不存在');
      }

      // 檢查文件是否存在
      if (!fs.existsSync(document.filePath)) {
        throw new Error('文件不存在');
      }

      // 讀取文件
      const fileBuffer = fs.readFileSync(document.filePath);
      return fileBuffer;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('下載文檔失敗:', error);
      throw new Error(`下載文檔失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取文檔統計信息
   */
  async getDocumentStats(): Promise<DocumentStats> {
    try {
      const [
        total,
        uploadedToday,
        totalSize
      ] = await Promise.all([
        prisma.document.count(),
        prisma.document.count({
          where: {
            createdAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        }),
        prisma.document.aggregate({
          _sum: {
            fileSize: true
          }
        })
      ]);

      // 獲取按類型分組的統計
      const typeStats = await prisma.document.groupBy({
        by: ['fileType'],
        _count: {
          fileType: true
        }
      });

      const byType: Record<string, number> = {};
      typeStats.forEach(stat => {
        byType[stat.fileType] = stat._count.fileType;
      });

      // 獲取按案件分組的統計
      const caseStats = await prisma.document.groupBy({
        by: ['caseId'],
        _count: {
          caseId: true
        }
      });

      const byCase: Record<string, number> = {};
      caseStats.forEach(stat => {
        if (stat.caseId) {
          byCase[stat.caseId] = stat._count.caseId;
        }
      });

      return {
        total,
        byType,
        byCase,
        totalSize: totalSize._sum.fileSize || 0,
        uploadedToday
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取文檔統計失敗:', error);
      throw new Error(`獲取文檔統計失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }
}

// 導出服務實例
export const documentService = new DocumentService();
