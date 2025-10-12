// 用戶文件管理服務
import fs from 'fs';
import path from 'path';
import { prisma } from '../utils/prisma';
import { 
  UserDocument, 
  CreateUserDocumentInput, 
  UpdateUserDocumentInput, 
  UserDocumentQueryParams 
} from '../types/userDocument';

export class UserDocumentService {
  /**
   * 上傳用戶文件
   */
  async uploadUserDocument(
    data: CreateUserDocumentInput, 
    file: Express.Multer.File
  ): Promise<UserDocument> {
    try {
      // 檢查用戶是否存在
      const user = await prisma.user.findUnique({
        where: { id: data.userId }
      });

      if (!user) {
        throw new Error('用戶不存在');
      }

      // 檢查上傳者是否存在
      const uploader = await prisma.user.findUnique({
        where: { id: data.uploadedById }
      });

      if (!uploader) {
        throw new Error('上傳者不存在');
      }

      // 處理檔名編碼問題
      let originalFileName = file.originalname;
      try {
        if (originalFileName.includes('�') || /[\x00-\x1f\x7f-\x9f]/.test(originalFileName)) {
          originalFileName = Buffer.from(originalFileName, 'latin1').toString('utf8');
        }
      } catch (error) {
        console.log('檔名編碼修復失敗，保留原始檔名:', error);
      }

      // 創建用戶文件記錄
      const userDocument = await prisma.userDocument.create({
        data: {
          title: data.title,
          description: data.description || '',
          type: data.type,
          fileName: originalFileName,
          filePath: file.path,
          fileSize: file.size,
          fileType: file.mimetype,
          userId: data.userId,
          uploadedById: data.uploadedById
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return userDocument as UserDocument;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('上傳用戶文件失敗:', error);
      throw new Error(`上傳用戶文件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取用戶文件列表
   */
  async getUserDocuments(params: UserDocumentQueryParams): Promise<{
    documents: UserDocument[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        type,
        userId,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = params;

      const skip = (page - 1) * limit;

      // 構建查詢條件
      const where: any = {};

      if (userId) {
        where.userId = userId;
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { fileName: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (type) {
        where.type = type;
      }

      // 獲取總數
      const total = await prisma.userDocument.count({ where });

      // 獲取文件列表
      const documents = await prisma.userDocument.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return {
        documents: documents as UserDocument[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取用戶文件列表失敗:', error);
      throw new Error(`獲取用戶文件列表失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據 ID 獲取用戶文件
   */
  async getUserDocumentById(id: string): Promise<UserDocument | null> {
    try {
      const document = await prisma.userDocument.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return document as UserDocument | null;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取用戶文件失敗:', error);
      throw new Error(`獲取用戶文件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 更新用戶文件信息
   */
  async updateUserDocument(id: string, data: UpdateUserDocumentInput): Promise<UserDocument> {
    try {
      // 檢查文件是否存在
      const existingDocument = await prisma.userDocument.findUnique({
        where: { id }
      });

      if (!existingDocument) {
        throw new Error('用戶文件不存在');
      }

      // 更新文件信息
      const updatedDocument = await prisma.userDocument.update({
        where: { id },
        data,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return updatedDocument as UserDocument;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('更新用戶文件失敗:', error);
      throw new Error(`更新用戶文件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 刪除用戶文件
   */
  async deleteUserDocument(id: string): Promise<UserDocument> {
    try {
      // 檢查文件是否存在
      const existingDocument = await prisma.userDocument.findUnique({
        where: { id }
      });

      if (!existingDocument) {
        throw new Error('用戶文件不存在');
      }

      // 刪除物理文件
      try {
        if (fs.existsSync(existingDocument.filePath)) {
          fs.unlinkSync(existingDocument.filePath);
        }
      } catch (fileError) {
        console.warn('刪除物理文件失敗:', fileError);
        // 繼續刪除資料庫記錄
      }

      // 刪除資料庫記錄
      const deletedDocument = await prisma.userDocument.delete({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return deletedDocument as UserDocument;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('刪除用戶文件失敗:', error);
      throw new Error(`刪除用戶文件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 下載用戶文件
   */
  async downloadUserDocument(id: string): Promise<Buffer> {
    try {
      const document = await prisma.userDocument.findUnique({
        where: { id }
      });

      if (!document) {
        throw new Error('用戶文件不存在');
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
      logger.error('下載用戶文件失敗:', error);
      throw new Error(`下載用戶文件失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 檢查用戶文件訪問權限
   */
  async checkAccessPermission(documentId: string, currentUserId: string, currentUserRole: string): Promise<boolean> {
    try {
      const document = await prisma.userDocument.findUnique({
        where: { id: documentId },
        select: { userId: true }
      });

      if (!document) {
        return false;
      }

      // 只有用戶本人或管理員可以訪問
      return document.userId === currentUserId || currentUserRole === 'ADMIN';
    } catch (error) {
      return false;
    }
  }
}

// 導出服務實例
export const userDocumentService = new UserDocumentService();
