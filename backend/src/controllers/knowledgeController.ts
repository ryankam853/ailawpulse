// 暫時禁用知識管理功能 - 需要額外的 schema 修改
// 待核心模組修復完成後再啟用

/*
import { Request, Response } from 'express';
import { SearchType } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';

// 知識分類管理
export const knowledgeCategoryController = {
  // 獲取所有分類
  async getAllCategories(req: Request, res: Response) {
    try {
      const categories = await prisma.knowledgeCategory.findMany({
        where: { isActive: true },
        orderBy: [{ level: 'asc' }, { sortOrder: 'asc' }],
        include: {
          parent: true,
          children: true,
          _count: {
            select: {
              documents: true,
              templates: true,
              cases: true
            }
          }
        }
      });

      res.json({ success: true, data: categories });
    } catch (error) {
      logger.error('獲取知識分類失敗:', error);
      res.status(500).json({ success: false, message: '獲取知識分類失敗' });
    }
  },

  // 根據ID獲取分類
  async getCategoryById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const category = await prisma.knowledgeCategory.findUnique({
        where: { id },
        include: {
          parent: true,
          children: true,
          documents: {
            where: { isArchived: false },
            take: 10,
            orderBy: { createdAt: 'desc' }
          },
          templates: {
            where: { isActive: true },
            take: 10,
            orderBy: { createdAt: 'desc' }
          },
          cases: {
            take: 10,
            orderBy: { createdAt: 'desc' }
          }
        }
      });

      if (!category) {
        return res.status(404).json({ success: false, message: '分類不存在' });
      }

      res.json({ success: true, data: category });
    } catch (error) {
      logger.error('獲取知識分類失敗:', error);
      res.status(500).json({ success: false, message: '獲取知識分類失敗' });
    }
  },

  // 獲取子分類
  async getCategoryChildren(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const children = await prisma.knowledgeCategory.findMany({
        where: { 
          parentId: id,
          isActive: true 
        },
        orderBy: [{ level: 'asc' }, { sortOrder: 'asc' }],
        include: {
          _count: {
            select: {
              documents: true,
              templates: true,
              cases: true
            }
          }
        }
      });

      res.json({ success: true, data: children });
    } catch (error) {
      logger.error('獲取子分類失敗:', error);
      res.status(500).json({ success: false, message: '獲取子分類失敗' });
    }
  },

  // 創建分類
  async createCategory(req: Request, res: Response) {
    try {
      const { name, description, parentId, level, sortOrder } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const category = await prisma.knowledgeCategory.create({
        data: {
          name,
          description,
          parentId,
          level: level || 1,
          sortOrder: sortOrder || 0,
          createdBy: userId,
          updatedBy: userId
        }
      });

      res.json({ success: true, data: category });
    } catch (error) {
      logger.error('創建知識分類失敗:', error);
      res.status(500).json({ success: false, message: '創建知識分類失敗' });
    }
  },

  // 更新分類
  async updateCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, parentId, level, sortOrder, isActive } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const category = await prisma.knowledgeCategory.update({
        where: { id },
        data: {
          name,
          description,
          parentId,
          level,
          sortOrder,
          isActive,
          updatedBy: userId,
          updatedAt: new Date()
        }
      });

      res.json({ success: true, data: category });
    } catch (error) {
      logger.error('更新知識分類失敗:', error);
      res.status(500).json({ success: false, message: '更新知識分類失敗' });
    }
  },

  // 刪除分類
  async deleteCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      // 檢查是否有子分類
      const children = await prisma.knowledgeCategory.findMany({
        where: { parentId: id }
      });

      if (children.length > 0) {
        return res.status(400).json({ success: false, message: '無法刪除有子分類的分類' });
      }

      // 軟刪除
      await prisma.knowledgeCategory.update({
        where: { id },
        data: {
          isActive: false,
          updatedBy: userId,
          updatedAt: new Date()
        }
      });

      res.json({ success: true, message: '分類刪除成功' });
    } catch (error) {
      logger.error('刪除知識分類失敗:', error);
      res.status(500).json({ success: false, message: '刪除知識分類失敗' });
    }
  }
};

// 知識文檔管理
export const knowledgeDocumentController = {
  // 獲取所有文檔
  async getAllDocuments(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, categoryId, documentType, search } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where: any = { isArchived: false };
      
      if (categoryId) where.categoryId = categoryId as string;
      if (documentType) where.documentType = documentType as string;
      if (search) {
        where.OR = [
          { title: { contains: search as string, mode: 'insensitive' } },
          { summary: { contains: search as string, mode: 'insensitive' } },
          { content: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      const [documents, total] = await Promise.all([
        prisma.knowledgeDocument.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            category: true,
            tags: true,
            creator: { select: { id: true, name: true } },
            updater: { select: { id: true, name: true } }
          }
        }),
        prisma.knowledgeDocument.count({ where })
      ]);

      res.json({
        success: true,
        data: documents,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('獲取知識文檔失敗:', error);
      res.status(500).json({ success: false, message: '獲取知識文檔失敗' });
    }
  },

  // 根據ID獲取文檔
  async getDocumentById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const document = await prisma.knowledgeDocument.findUnique({
        where: { id },
        include: {
          category: true,
          tags: true,
          versions: {
            orderBy: { createdAt: 'desc' },
            take: 5
          },
          creator: { select: { id: true, name: true } },
          updater: { select: { id: true, name: true } }
        }
      });

      if (!document) {
        return res.status(404).json({ success: false, message: '文檔不存在' });
      }

      // 增加查看次數
      await prisma.knowledgeDocument.update({
        where: { id },
        data: { viewCount: { increment: 1 } }
      });

      res.json({ success: true, data: document });
    } catch (error) {
      logger.error('獲取知識文檔失敗:', error);
      res.status(500).json({ success: false, message: '獲取知識文檔失敗' });
    }
  },

  // 創建文檔
  async createDocument(req: Request, res: Response) {
    try {
      const { title, content, summary, categoryId, documentType, tags } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const document = await prisma.knowledgeDocument.create({
        data: {
          title,
          content,
          summary,
          categoryId,
          documentType,
          createdBy: userId,
          updatedBy: userId,
          tags: tags ? {
            connect: tags.map((tagId: string) => ({ id: tagId }))
          } : undefined
        },
        include: {
          category: true,
          tags: true
        }
      });

      res.json({ success: true, data: document });
    } catch (error) {
      logger.error('創建知識文檔失敗:', error);
      res.status(500).json({ success: false, message: '創建知識文檔失敗' });
    }
  },

  // 更新文檔
  async updateDocument(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { title, content, summary, categoryId, documentType, tags, isArchived } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      // 創建版本記錄
      const existingDoc = await prisma.knowledgeDocument.findUnique({
        where: { id },
        include: { tags: true }
      });

      if (!existingDoc) {
        return res.status(404).json({ success: false, message: '文檔不存在' });
      }

              // 創建版本記錄
        await prisma.knowledgeVersion.create({
          data: {
            documentId: id,
            version: `v${Date.now()}`, // 使用時間戳作為版本號
            content: existingDoc.content,
            changeLog: `更新文檔: ${existingDoc.title}`,
            createdBy: userId
          }
        });

      const document = await prisma.knowledgeDocument.update({
        where: { id },
        data: {
          title,
          content,
          summary,
          categoryId,
          documentType,
          isArchived,

          updatedBy: userId,
          tags: tags ? {
            set: [],
            connect: tags.map((tagId: string) => ({ id: tagId }))
          } : undefined
        },
        include: {
          category: true,
          tags: true
        }
      });

      res.json({ success: true, data: document });
    } catch (error) {
      logger.error('更新知識文檔失敗:', error);
      res.status(500).json({ success: false, message: '更新知識文檔失敗' });
    }
  },

  // 刪除文檔
  async deleteDocument(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      await prisma.knowledgeDocument.delete({
        where: { id }
      });

      res.json({ success: true, message: '文檔刪除成功' });
    } catch (error) {
      logger.error('刪除知識文檔失敗:', error);
      res.status(500).json({ success: false, message: '刪除知識文檔失敗' });
    }
  },

  // 發布文檔
  async publishDocument(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const document = await prisma.knowledgeDocument.update({
        where: { id },
        data: {
          isPublished: true,
          updatedBy: userId
        }
      });

      res.json({ success: true, data: document });
    } catch (error) {
      logger.error('發布文檔失敗:', error);
      res.status(500).json({ success: false, message: '發布文檔失敗' });
    }
  },

  // 歸檔文檔
  async archiveDocument(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const document = await prisma.knowledgeDocument.update({
        where: { id },
        data: {
          isArchived: true,
          updatedBy: userId
        }
      });

      res.json({ success: true, data: document });
    } catch (error) {
      logger.error('歸檔文檔失敗:', error);
      res.status(500).json({ success: false, message: '歸檔文檔失敗' });
    }
  }
};

// 文檔模板管理
export const knowledgeTemplateController = {
  // 獲取所有模板
  async getAllTemplates(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, categoryId, templateType, search } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where: any = { isActive: true };
      
      if (categoryId) where.categoryId = categoryId as string;
      if (templateType) where.templateType = templateType as string;
      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' } },
          { description: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      const [templates, total] = await Promise.all([
        prisma.knowledgeTemplate.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { usageCount: 'desc' },
          include: {
            category: true,
            tags: true,
            creator: { select: { id: true, name: true } }
          }
        }),
        prisma.knowledgeTemplate.count({ where })
      ]);

      res.json({
        success: true,
        data: templates,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('獲取文檔模板失敗:', error);
      res.status(500).json({ success: false, message: '獲取文檔模板失敗' });
    }
  },

  // 根據ID獲取模板
  async getTemplateById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const template = await prisma.knowledgeTemplate.findUnique({
        where: { id },
        include: {
          category: true,
          tags: true,
          creator: { select: { id: true, name: true } }
        }
      });

      if (!template) {
        return res.status(404).json({ success: false, message: '模板不存在' });
      }

      res.json({ success: true, data: template });
    } catch (error) {
      logger.error('獲取文檔模板失敗:', error);
      res.status(500).json({ success: false, message: '獲取文檔模板失敗' });
    }
  },

  // 創建模板
  async createTemplate(req: Request, res: Response) {
    try {
      const { name, description, content, categoryId, templateType, tags } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const template = await prisma.knowledgeTemplate.create({
        data: {
          name,
          description,
          content,
          categoryId,
          templateType,
          createdBy: userId,
          updatedBy: userId,
          tags: tags ? {
            connect: tags.map((tagId: string) => ({ id: tagId }))
          } : undefined
        },
        include: {
          category: true,
          tags: true
        }
      });

      res.json({ success: true, data: template });
    } catch (error) {
      logger.error('創建文檔模板失敗:', error);
      res.status(500).json({ success: false, message: '創建文檔模板失敗' });
    }
  },

  // 更新模板
  async updateTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, content, categoryId, templateType, tags, isActive } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const template = await prisma.knowledgeTemplate.update({
        where: { id },
        data: {
          name,
          description,
          content,
          categoryId,
          templateType,
          isActive,
          updatedBy: userId
        },
        include: {
          category: true,
          tags: true
        }
      });

      res.json({ success: true, data: template });
    } catch (error) {
      logger.error('更新文檔模板失敗:', error);
      res.status(500).json({ success: false, message: '更新文檔模板失敗' });
    }
  },

  // 刪除模板
  async deleteTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      await prisma.knowledgeTemplate.delete({
        where: { id }
      });

      res.json({ success: true, message: '模板刪除成功' });
    } catch (error) {
      logger.error('刪除文檔模板失敗:', error);
      res.status(500).json({ success: false, message: '刪除文檔模板失敗' });
    }
  },

  // 使用模板
  async useTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      // 增加使用次數
      await prisma.knowledgeTemplate.update({
        where: { id },
        data: { usageCount: { increment: 1 } }
      });

      // 記錄使用統計
      await prisma.knowledgeUsageStats.create({
        data: {
          templateId: id,
          userId,
          action: 'VIEW',
          timestamp: new Date()
        }
      });

      res.json({ success: true, message: '模板使用記錄已更新' });
    } catch (error) {
      logger.error('使用模板失敗:', error);
      res.status(500).json({ success: false, message: '使用模板失敗' });
    }
  }
};

// 案例庫管理
export const knowledgeCaseController = {
  // 獲取所有案例
  async getAllCases(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, categoryId, caseType, difficulty, search } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where: any = {};
      
      if (categoryId) where.categoryId = categoryId as string;
      if (caseType) where.caseType = caseType as string;
      if (difficulty) where.difficulty = difficulty as string;
      if (search) {
        where.OR = [
          { title: { contains: search as string, mode: 'insensitive' } },
          { description: { contains: search as string, mode: 'insensitive' } },
          { content: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      const [cases, total] = await Promise.all([
        prisma.knowledgeCase.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            category: true,
            tags: true,
            creator: { select: { id: true, name: true } }
          }
        }),
        prisma.knowledgeCase.count({ where })
      ]);

      res.json({
        success: true,
        data: cases,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('獲取案例庫失敗:', error);
      res.status(500).json({ success: false, message: '獲取案例庫失敗' });
    }
  },

  // 根據ID獲取案例
  async getCaseById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const caseItem = await prisma.knowledgeCase.findUnique({
        where: { id },
        include: {
          category: true,
          tags: true,
          creator: { select: { id: true, name: true } }
        }
      });

      if (!caseItem) {
        return res.status(404).json({ success: false, message: '案例不存在' });
      }

      // 增加查看次數
      await prisma.knowledgeCase.update({
        where: { id },
        data: { viewCount: { increment: 1 } }
      });

      res.json({ success: true, data: caseItem });
    } catch (error) {
      logger.error('獲取案例失敗:', error);
      res.status(500).json({ success: false, message: '獲取案例失敗' });
    }
  },

  // 創建案例
  async createCase(req: Request, res: Response) {
    try {
      const { title, caseNumber, description, content, categoryId, caseType, difficulty, outcome, lessonsLearned, tags } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const caseItem = await prisma.knowledgeCase.create({
        data: {
          title,
          caseNumber,
          description,
          content,
          categoryId,
          caseType,
          difficulty,
          outcome,
          lessonsLearned,
          createdBy: userId,
          updatedBy: userId,
          tags: tags ? {
            connect: tags.map((tagId: string) => ({ id: tagId }))
          } : undefined
        },
        include: {
          category: true,
          tags: true
        }
      });

      res.json({ success: true, data: caseItem });
    } catch (error) {
      logger.error('創建案例失敗:', error);
      res.status(500).json({ success: false, message: '創建案例失敗' });
    }
  },

  // 更新案例
  async updateCase(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { title, caseNumber, description, content, categoryId, caseType, difficulty, outcome, lessonsLearned, tags } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const caseItem = await prisma.knowledgeCase.update({
        where: { id },
        data: {
          title,
          caseNumber,
          description,
          content,
          categoryId,
          caseType,
          difficulty,
          outcome,
          lessonsLearned,
          updatedBy: userId
        },
        include: {
          category: true,
          tags: true
        }
      });

      res.json({ success: true, data: caseItem });
    } catch (error) {
      logger.error('更新案例失敗:', error);
      res.status(500).json({ success: false, message: '更新案例失敗' });
    }
  },

  // 刪除案例
  async deleteCase(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      await prisma.knowledgeCase.delete({
        where: { id }
      });

      res.json({ success: true, message: '案例刪除成功' });
    } catch (error) {
      logger.error('刪除案例失敗:', error);
      res.status(500).json({ success: false, message: '刪除案例失敗' });
    }
  },

  // 設置案例公開狀態
  async setCasePublic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { isPublic } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const caseItem = await prisma.knowledgeCase.update({
        where: { id },
        data: {
          isPublic,
          updatedBy: userId
        }
      });

      res.json({ success: true, data: caseItem });
    } catch (error) {
      logger.error('設置案例公開狀態失敗:', error);
      res.status(500).json({ success: false, message: '設置案例公開狀態失敗' });
    }
  }
};

// 標籤管理
export const knowledgeTagController = {
  // 獲取所有標籤
  async getAllTags(req: Request, res: Response) {
    try {
      const tags = await prisma.knowledgeTag.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: {
              documents: true,
              templates: true,
              cases: true
            }
          }
        }
      });

      res.json({ success: true, data: tags });
    } catch (error) {
      logger.error('獲取標籤失敗:', error);
      res.status(500).json({ success: false, message: '獲取標籤失敗' });
    }
  },

  // 根據ID獲取標籤
  async getTagById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const tag = await prisma.knowledgeTag.findUnique({
        where: { id },
        include: {
          documents: {
            where: { isArchived: false },
            take: 10,
            orderBy: { createdAt: 'desc' }
          },
          templates: {
            where: { isActive: true },
            take: 10,
            orderBy: { createdAt: 'desc' }
          },
          cases: {
            take: 10,
            orderBy: { createdAt: 'desc' }
          }
        }
      });

      if (!tag) {
        return res.status(404).json({ success: false, message: '標籤不存在' });
      }

      res.json({ success: true, data: tag });
    } catch (error) {
      logger.error('獲取標籤失敗:', error);
      res.status(500).json({ success: false, message: '獲取標籤失敗' });
    }
  },

  // 創建標籤
  async createTag(req: Request, res: Response) {
    try {
      const { name, description, color } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const tag = await prisma.knowledgeTag.create({
        data: {
          name,
          description,
          color,
          createdBy: userId,
          updatedBy: userId
        }
      });

      res.json({ success: true, data: tag });
    } catch (error) {
      logger.error('創建標籤失敗:', error);
      res.status(500).json({ success: false, message: '創建標籤失敗' });
    }
  },

  // 更新標籤
  async updateTag(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, color, isActive } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      const tag = await prisma.knowledgeTag.update({
        where: { id },
        data: {
          name,
          description,
          color,
          isActive,
          updatedBy: userId
        }
      });

      res.json({ success: true, data: tag });
    } catch (error) {
      logger.error('更新標籤失敗:', error);
      res.status(500).json({ success: false, message: '更新標籤失敗' });
    }
  },

  // 刪除標籤
  async deleteTag(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: '未授權' });
      }

      await prisma.knowledgeTag.delete({
        where: { id }
      });

      res.json({ success: true, message: '標籤刪除成功' });
    } catch (error) {
      logger.error('刪除標籤失敗:', error);
      res.status(500).json({ success: false, message: '刪除標籤失敗' });
    }
  }
};

// 搜索功能
export const knowledgeSearchController = {
  // 通用搜索
  async searchKnowledge(req: Request, res: Response) {
    try {
      const { query, type, page = 1, limit = 10 } = req.query;
      const userId = (req as any).user?.id;
      const skip = (Number(page) - 1) * Number(limit);

      if (!query) {
        return res.status(400).json({ success: false, message: '搜索查詢不能為空' });
      }

      let results: any[] = [];
      let total = 0;

      switch (type) {
        case 'DOCUMENT':
          const [docResults1, docTotal1] = await Promise.all([
            prisma.knowledgeDocument.findMany({
              where: {
                isArchived: false,
                OR: [
                  { title: { contains: query as string, mode: 'insensitive' } },
                  { summary: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              skip,
              take: Number(limit),
              orderBy: { createdAt: 'desc' },
              include: { category: true, tags: true }
            }),
            prisma.knowledgeDocument.count({
              where: {
                isArchived: false,
                OR: [
                  { title: { contains: query as string, mode: 'insensitive' } },
                  { summary: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              }
            })
          ]);
          results = docResults1.map(doc => ({ ...doc, type: 'document' }));
          total = docTotal1;
          break;

        case 'TEMPLATE':
          const [templateResults1, templateTotal1] = await Promise.all([
            prisma.knowledgeTemplate.findMany({
              where: {
                isActive: true,
                OR: [
                  { name: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              skip,
              take: Number(limit),
              orderBy: { usageCount: 'desc' },
              include: { category: true, tags: true }
            }),
            prisma.knowledgeTemplate.count({
              where: {
                isActive: true,
                OR: [
                  { name: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              }
            })
          ]);
          results = templateResults1.map(template => ({ ...template, type: 'template' }));
          total = templateTotal1;
          break;

        case 'CASE':
          const [caseResults1, caseTotal1] = await Promise.all([
            prisma.knowledgeCase.findMany({
              where: {
                OR: [
                  { title: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              skip,
              take: Number(limit),
              orderBy: { createdAt: 'desc' },
              include: { category: true, tags: true }
            }),
            prisma.knowledgeCase.count({
              where: {
                OR: [
                  { title: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              }
            })
          ]);
          results = caseResults1.map(caseItem => ({ ...caseItem, type: 'case' }));
          total = caseTotal1;
          break;

        case 'TAG':
          const [tagResults, tagTotal] = await Promise.all([
            prisma.knowledgeTag.findMany({
              where: {
                isActive: true,
                OR: [
                  { name: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              skip,
              take: Number(limit),
              orderBy: { name: 'asc' }
            }),
            prisma.knowledgeTag.count({
              where: {
                isActive: true,
                OR: [
                  { name: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } }
                ]
              }
            })
          ]);
          results = tagResults.map(tag => ({ ...tag, type: 'tag' }));
          total = tagTotal;
          break;

        default: // FULL_TEXT
          const [docResults, templateResults, caseResults] = await Promise.all([
            prisma.knowledgeDocument.findMany({
              where: {
                isArchived: false,
                OR: [
                  { title: { contains: query as string, mode: 'insensitive' } },
                  { summary: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              take: 5,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeTemplate.findMany({
              where: {
                isActive: true,
                OR: [
                  { name: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              take: 5,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeCase.findMany({
              where: {
                OR: [
                  { title: { contains: query as string, mode: 'insensitive' } },
                  { description: { contains: query as string, mode: 'insensitive' } },
                  { content: { contains: query as string, mode: 'insensitive' } }
                ]
              },
              take: 5,
              include: { category: true, tags: true }
            })
          ]);

          results = [
            ...docResults.map(doc => ({ ...doc, type: 'document' })),
            ...templateResults.map(template => ({ ...template, type: 'template' })),
            ...caseResults.map(caseItem => ({ ...caseItem, type: 'case' }))
          ];

          total = results.length;
          break;
      }

      // 記錄搜索歷史
      if (userId) {
        await prisma.knowledgeSearchHistory.create({
          data: {
            userId,
            searchQuery: query as string,
            searchType: (type as any) || 'FULL_TEXT',
            resultCount: total
          }
        });
      }

      res.json({
        success: true,
        data: results,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('搜索失敗:', error);
      res.status(500).json({ success: false, message: '搜索失敗' });
    }
  },

  // 搜索文檔
  async searchDocuments(req: Request, res: Response) {
    try {
      const { query, categoryId, documentType, page = 1, limit = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      if (!query) {
        return res.status(400).json({ success: false, message: '搜索查詢不能為空' });
      }

      const where: any = {
        isArchived: false,
        OR: [
          { title: { contains: query as string, mode: 'insensitive' } },
          { summary: { contains: query as string, mode: 'insensitive' } },
          { content: { contains: query as string, mode: 'insensitive' } }
        ]
      };

      if (categoryId) where.categoryId = categoryId as string;
      if (documentType) where.documentType = documentType as string;

      const [documents, total] = await Promise.all([
        prisma.knowledgeDocument.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          include: { category: true, tags: true }
        }),
        prisma.knowledgeDocument.count({ where })
      ]);

      res.json({
        success: true,
        data: documents,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('搜索文檔失敗:', error);
      res.status(500).json({ success: false, message: '搜索文檔失敗' });
    }
  },

  // 搜索模板
  async searchTemplates(req: Request, res: Response) {
    try {
      const { query, categoryId, templateType, page = 1, limit = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      if (!query) {
        return res.status(400).json({ success: false, message: '搜索查詢不能為空' });
      }

      const where: any = {
        isActive: true,
        OR: [
          { name: { contains: query as string, mode: 'insensitive' } },
          { description: { contains: query as string, mode: 'insensitive' } },
          { content: { contains: query as string, mode: 'insensitive' } }
        ]
      };

      if (categoryId) where.categoryId = categoryId as string;
      if (templateType) where.templateType = templateType as string;

      const [templates, total] = await Promise.all([
        prisma.knowledgeTemplate.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { usageCount: 'desc' },
          include: { category: true, tags: true }
        }),
        prisma.knowledgeTemplate.count({ where })
      ]);

      res.json({
        success: true,
        data: templates,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('搜索模板失敗:', error);
      res.status(500).json({ success: false, message: '搜索模板失敗' });
    }
  },

  // 搜索案例
  async searchCases(req: Request, res: Response) {
    try {
      const { query, categoryId, caseType, difficulty, page = 1, limit = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      if (!query) {
        return res.status(400).json({ success: false, message: '搜索查詢不能為空' });
      }

      const where: any = {
        OR: [
          { title: { contains: query as string, mode: 'insensitive' } },
          { description: { contains: query as string, mode: 'insensitive' } },
          { content: { contains: query as string, mode: 'insensitive' } }
        ]
      };

      if (categoryId) where.categoryId = categoryId as string;
      if (caseType) where.caseType = caseType as string;
      if (difficulty) where.difficulty = difficulty as string;

      const [cases, total] = await Promise.all([
        prisma.knowledgeCase.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          include: { category: true, tags: true }
        }),
        prisma.knowledgeCase.count({ where })
      ]);

      res.json({
        success: true,
        data: cases,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('搜索案例失敗:', error);
      res.status(500).json({ success: false, message: '搜索案例失敗' });
    }
  },

  // 高級搜索
  async advancedSearch(req: Request, res: Response) {
    try {
      const { 
        query, 
        type, 
        categoryId, 
        tags, 
        dateFrom, 
        dateTo, 
        sortBy = 'relevance', 
        page = 1, 
        limit = 10 
      } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      if (!query) {
        return res.status(400).json({ success: false, message: '搜索查詢不能為空' });
      }

      let where: any = {
        OR: [
          { title: { contains: query as string, mode: 'insensitive' } },
          { content: { contains: query as string, mode: 'insensitive' } }
        ]
      };

      if (categoryId) where.categoryId = categoryId as string;
      if (tags && Array.isArray(tags)) {
        where.tags = { some: { id: { in: tags } } };
      }
      if (dateFrom || dateTo) {
        where.createdAt = {};
        if (dateFrom) where.createdAt.gte = new Date(dateFrom as string);
        if (dateTo) where.createdAt.lte = new Date(dateTo as string);
      }

      let orderBy: any = {};
      switch (sortBy) {
        case 'date':
          orderBy.createdAt = 'desc';
          break;
        case 'title':
          orderBy.title = 'asc';
          break;
        case 'popularity':
          orderBy.viewCount = 'desc';
          break;
        default:
          // relevance - 使用全文搜索相關性排序
          break;
      }

      let results: any[] = [];
      let total = 0;

      switch (type) {
        case 'DOCUMENT':
          where.isArchived = false;
          const [docResults, docTotal] = await Promise.all([
            prisma.knowledgeDocument.findMany({
              where,
              skip,
              take: Number(limit),
              orderBy,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeDocument.count({ where })
          ]);
          results = docResults.map(doc => ({ ...doc, type: 'document' }));
          total = docTotal;
          break;

        case 'TEMPLATE':
          where.isActive = true;
          const [templateResults, templateTotal] = await Promise.all([
            prisma.knowledgeTemplate.findMany({
              where,
              skip,
              take: Number(limit),
              orderBy,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeTemplate.count({ where })
          ]);
          results = templateResults.map(template => ({ ...template, type: 'template' }));
          total = templateTotal;
          break;

        case 'CASE':
          const [caseResults, caseTotal] = await Promise.all([
            prisma.knowledgeCase.findMany({
              where,
              skip,
              take: Number(limit),
              orderBy,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeCase.count({ where })
          ]);
          results = caseResults.map(caseItem => ({ ...caseItem, type: 'case' }));
          total = caseTotal;
          break;

        default:
          // 搜索所有類型
          const [allDocResults, allTemplateResults, allCaseResults] = await Promise.all([
            prisma.knowledgeDocument.findMany({
              where: { ...where, isArchived: false },
              take: Math.ceil(Number(limit) / 3),
              orderBy,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeTemplate.findMany({
              where: { ...where, isActive: true },
              take: Math.ceil(Number(limit) / 3),
              orderBy,
              include: { category: true, tags: true }
            }),
            prisma.knowledgeCase.findMany({
              where,
              take: Math.ceil(Number(limit) / 3),
              orderBy,
              include: { category: true, tags: true }
            })
          ]);

          results = [
            ...allDocResults.map(doc => ({ ...doc, type: 'document' })),
            ...allTemplateResults.map(template => ({ ...template, type: 'template' })),
            ...allCaseResults.map(caseItem => ({ ...caseItem, type: 'case' }))
          ];

          total = results.length;
          break;
      }

      res.json({
        success: true,
        data: results,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('高級搜索失敗:', error);
      res.status(500).json({ success: false, message: '高級搜索失敗' });
    }
  }
};

// 統計功能
export const knowledgeStatsController = {
  // 獲取概覽統計
  async getOverviewStats(req: Request, res: Response) {
    try {
      const [
        totalDocuments,
        totalTemplates,
        totalCases,
        totalCategories,
        totalTags,
        totalUsers,
        recentDocuments,
        recentTemplates
      ] = await Promise.all([
        prisma.knowledgeDocument.count(),
        prisma.knowledgeTemplate.count(),
        prisma.knowledgeCase.count(),
        prisma.knowledgeCategory.count(),
        prisma.knowledgeTag.count(),
        prisma.user.count(),
        prisma.knowledgeDocument.count({
          where: {
            createdAt: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 最近30天
            }
          }
        }),
        prisma.knowledgeTemplate.count({
          where: {
            createdAt: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 最近30天
            }
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          totalDocuments,
          totalTemplates,
          totalCases,
          totalCategories,
          totalTags,
          totalUsers,
          recentDocuments,
          recentTemplates
        }
      });
    } catch (error) {
      logger.error('獲取概覽統計失敗:', error);
      res.status(500).json({ success: false, message: '獲取概覽統計失敗' });
    }
  },

  // 獲取熱門內容
  async getPopularContent(req: Request, res: Response) {
    try {
      const { type = 'all', limit = 10 } = req.query;
      const limitNum = parseInt(limit as string) || 10;

      let popularContent: any = {};

      if (type === 'all' || type === 'documents') {
        popularContent.documents = await prisma.knowledgeDocument.findMany({
          orderBy: { viewCount: 'desc' },
          take: limitNum,
          include: {
            category: true,
            tags: true,
            creator: {
              select: { name: true, email: true }
            }
          }
        });
      }

      if (type === 'all' || type === 'templates') {
        popularContent.templates = await prisma.knowledgeTemplate.findMany({
          orderBy: { usageCount: 'desc' },
          take: limitNum,
          include: {
            category: true,
            tags: true,
            creator: {
              select: { name: true, email: true }
            }
          }
        });
      }

      if (type === 'all' || type === 'cases') {
        popularContent.cases = await prisma.knowledgeCase.findMany({
          orderBy: { viewCount: 'desc' },
          take: limitNum,
          include: {
            category: true,
            tags: true,
            creator: {
              select: { name: true, email: true }
            }
          }
        });
      }

      res.json({
        success: true,
        data: popularContent
      });
    } catch (error) {
      logger.error('獲取熱門內容失敗:', error);
      res.status(500).json({ success: false, message: '獲取熱門內容失敗' });
    }
  },

  // 獲取使用統計
  async getUsageStats(req: Request, res: Response) {
    try {
      const { period = '30', type = 'all' } = req.query;
      const days = parseInt(period as string) || 30;
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      let usageStats: any = {};

      if (type === 'all' || type === 'documents') {
        const documentStats = await prisma.knowledgeDocument.groupBy({
          by: ['createdAt'],
          _count: { id: true },
          where: {
            createdAt: { gte: startDate }
          }
        });

        usageStats.documents = documentStats.map(stat => ({
          date: stat.createdAt,
          count: stat._count.id
        }));
      }

      if (type === 'all' || type === 'templates') {
        const templateStats = await prisma.knowledgeTemplate.groupBy({
          by: ['createdAt'],
          _count: { id: true },
          where: {
            createdAt: { gte: startDate }
          }
        });

        usageStats.templates = templateStats.map(stat => ({
          date: stat.createdAt,
          count: stat._count.id
        }));
      }

      if (type === 'all' || type === 'cases') {
        const caseStats = await prisma.knowledgeCase.groupBy({
          by: ['createdAt'],
          _count: { id: true },
          where: {
            createdAt: { gte: startDate }
          }
        });

        usageStats.cases = caseStats.map(stat => ({
          date: stat.createdAt,
          count: stat._count.id
        }));
      }

      // 獲取搜索統計
      const searchStats = await prisma.knowledgeSearchHistory.groupBy({
        by: ['createdAt'],
        _count: { id: true },
        where: {
          createdAt: { gte: startDate }
        }
      });

      usageStats.searches = searchStats.map(stat => ({
        date: stat.createdAt,
        count: stat._count.id
      }));

      res.json({
        success: true,
        data: usageStats
      });
    } catch (error) {
      logger.error('獲取使用統計失敗:', error);
      res.status(500).json({ success: false, message: '獲取使用統計失敗' });
    }
  },

  // 獲取分類統計
  async getCategoryStats(req: Request, res: Response) {
    try {
      const categoryStats = await prisma.knowledgeCategory.findMany({
        include: {
          _count: {
            select: {
              documents: true,
              templates: true,
              cases: true
            }
          }
        }
      });

      const stats = categoryStats.map(category => ({
        id: category.id,
        name: category.name,
        description: category.description,
        documentCount: category._count.documents,
        templateCount: category._count.templates,
        caseCount: category._count.cases,
        totalCount: category._count.documents + category._count.templates + category._count.cases
      }));

      // 按總數排序
      stats.sort((a, b) => b.totalCount - a.totalCount);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('獲取分類統計失敗:', error);
      res.status(500).json({ success: false, message: '獲取分類統計失敗' });
    }
  },

  // 獲取統計數據 (保留原有方法以兼容)
  async getStats(req: Request, res: Response) {
    try {
      const [totalDocuments, totalTemplates, totalCases, totalCategories, totalTags] = await Promise.all([
        prisma.knowledgeDocument.count({ where: { isArchived: false } }),
        prisma.knowledgeTemplate.count({ where: { isActive: true } }),
        prisma.knowledgeCase.count(),
        prisma.knowledgeCategory.count({ where: { isActive: true } }),
        prisma.knowledgeTag.count({ where: { isActive: true } })
      ]);

      // 獲取熱門文檔
      const popularDocuments = await prisma.knowledgeDocument.findMany({
        where: { isArchived: false },
        orderBy: { viewCount: 'desc' },
        take: 5,
        select: { id: true, title: true, viewCount: true, category: { select: { name: true } } }
      });

      // 獲取熱門模板
      const popularTemplates = await prisma.knowledgeTemplate.findMany({
        where: { isActive: true },
        orderBy: { usageCount: 'desc' },
        take: 5,
        select: { id: true, name: true, usageCount: true, category: { select: { name: true } } }
      });

      res.json({
        success: true,
        data: {
          counts: {
            documents: totalDocuments,
            templates: totalTemplates,
            cases: totalCases,
            categories: totalCategories,
            tags: totalTags
          },
          popular: {
            documents: popularDocuments,
            templates: popularTemplates
          }
        }
      });
    } catch (error) {
      logger.error('獲取統計數據失敗:', error);
      res.status(500).json({ success: false, message: '獲取統計數據失敗' });
    }
  }
};
*/

export default {};
