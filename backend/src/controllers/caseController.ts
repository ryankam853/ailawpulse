import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { AppError, ErrorCode } from '../middlewares/errorHandler';



/**
 * @swagger
 * components:
 *   schemas:
 *     Case:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - status
 *         - type
 *         - clientId
 *         - assignedToId
 *       properties:
 *         id:
 *           type: string
 *           description: 案件ID
 *         title:
 *           type: string
 *           description: 案件標題
 *         description:
 *           type: string
 *           description: 案件描述
 *         status:
 *           type: string
 *           enum: [OPEN, IN_PROGRESS, PENDING, CLOSED]
 *           description: 案件狀態
 *         type:
 *           type: string
 *           enum: [CIVIL, CRIMINAL, CORPORATE, FAMILY, OTHER]
 *           description: 案件類型
 *         clientId:
 *           type: string
 *           description: 客戶ID
 *         assignedToId:
 *           type: string
 *           description: 負責律師ID
 *         courtName:
 *           type: string
 *           description: 法院名稱
 *         caseNumber:
 *           type: string
 *           description: 案件編號
 *         filingDate:
 *           type: string
 *           format: date-time
 *           description: 立案日期
 *         nextHearingDate:
 *           type: string
 *           format: date-time
 *           description: 下次開庭日期
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: 創建時間
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: 更新時間
 */

/**
 * @swagger
 * /api/cases:
 *   post:
 *     summary: 創建新案件
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - status
 *               - type
 *               - clientId
 *               - assignedToId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [OPEN, IN_PROGRESS, PENDING, CLOSED]
 *               type:
 *                 type: string
 *                 enum: [CIVIL, CRIMINAL, CORPORATE, FAMILY, OTHER]
 *               clientId:
 *                 type: string
 *               assignedToId:
 *                 type: string
 *               courtName:
 *                 type: string
 *               caseNumber:
 *                 type: string
 *               filingDate:
 *                 type: string
 *                 format: date-time
 *               nextHearingDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: 案件創建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Case'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/cases:
 *   get:
 *     summary: 獲取所有案件
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [OPEN, IN_PROGRESS, PENDING, CLOSED]
 *         description: 按狀態過濾
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [CIVIL, CRIMINAL, CORPORATE, FAMILY, OTHER]
 *         description: 按類型過濾
 *       - in: query
 *         name: clientId
 *         schema:
 *           type: string
 *         description: 按客戶過濾
 *       - in: query
 *         name: assignedToId
 *         schema:
 *           type: string
 *         description: 按負責律師過濾
 *     responses:
 *       200:
 *         description: 案件列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Case'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/cases/{id}:
 *   get:
 *     summary: 獲取單個案件
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 案件ID
 *     responses:
 *       200:
 *         description: 案件詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Case'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 案件不存在
 */

/**
 * @swagger
 * /api/cases/{id}:
 *   put:
 *     summary: 更新案件
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 案件ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [OPEN, IN_PROGRESS, PENDING, CLOSED]
 *               type:
 *                 type: string
 *                 enum: [CIVIL, CRIMINAL, CORPORATE, FAMILY, OTHER]
 *               clientId:
 *                 type: string
 *               assignedToId:
 *                 type: string
 *               courtName:
 *                 type: string
 *               caseNumber:
 *                 type: string
 *               filingDate:
 *                 type: string
 *                 format: date-time
 *               nextHearingDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: 案件更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Case'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 案件不存在
 */

/**
 * @swagger
 * /api/cases/{id}:
 *   delete:
 *     summary: 刪除案件
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 案件ID
 *     responses:
 *       204:
 *         description: 案件刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 案件不存在
 */

// 生成案件編號的輔助函數
const generateCaseNumber = async (): Promise<string> => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  // 查找當月最大的案件編號
  const lastCase = await prisma.case.findFirst({
    where: {
      caseNumber: {
        startsWith: `${year}${month}`
      }
    },
    orderBy: {
      caseNumber: 'desc'
    }
  });

  let sequence = 1;
  if (lastCase) {
    const lastSequence = parseInt(lastCase.caseNumber.slice(-4));
    sequence = lastSequence + 1;
  }

  return `${year}${month}${String(sequence).padStart(4, '0')}`;
};

// 創建新案件
export const createCase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      fileNumber,
      status,
      type,
      priority,
      source,
      intermediaryId,
      description,
      startDate,
      expectedEndDate,
      lawyerId,
      clientId,
      opposingParty,
      isOpposingPartyExistingClient,
      externalLawyers,
      court,
      judge,
      totalFee,
      paidAmount
    } = req.body;

    const userId = req.user?.id; // 獲取當前用戶ID

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when creating case');
      throw new AppError(401, ErrorCode.UNAUTHORIZED, '用戶未認證');
    }

    logger.info(`Creating case by user ${userId}`);

    // 生成案件編號
    const caseNumber = await generateCaseNumber();

    const newCase = await prisma.case.create({
      data: {
        name,
        caseNumber,
        fileNumber,
        status,
        type,
        priority,
        source,
        intermediaryId: intermediaryId || null,
        description,
        startDate: new Date(startDate),
        expectedEndDate: expectedEndDate ? new Date(expectedEndDate) : null,
        lawyerId,
        clientId,
        opposingParty: opposingParty || null,
        isOpposingPartyExistingClient: isOpposingPartyExistingClient || false,
        externalLawyers: externalLawyers || [],
        court,
        judge,
        totalFee,
        paidAmount,
        createdById: userId
      },
      include: {
        client: true,
        lawyer: true,
        intermediary: true
      }
    });

    logger.info(`Case created successfully: ${newCase.id} by user ${userId}`);
    res.status(201).json(newCase);
  } catch (error) {
    logger.error('Error creating case:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CASE_CREATE_ERROR',
        message: '建立案件失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 輔助函數：驗證日期格式
function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
}

// 獲取案件列表
export const getCases = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      type, 
      lawyerId, 
      clientId, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    // 過濾條件
    if (status) where.status = status;
    if (type) where.type = type;
    if (lawyerId) where.lawyerId = lawyerId;
    if (clientId) where.clientId = clientId;

    // 搜索功能
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { caseNumber: { contains: search as string, mode: 'insensitive' } },
        { fileNumber: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { opposingParty: { contains: search as string, mode: 'insensitive' } },
        { client: { name: { contains: search as string, mode: 'insensitive' } } },
        { lawyer: { name: { contains: search as string, mode: 'insensitive' } } }
      ];
    }

    const [cases, total] = await Promise.all([
      prisma.case.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { [sortBy as string]: sortOrder as 'asc' | 'desc' },
        include: {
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
          _count: {
            select: {
              documents: true,
              tasks: true,
              workLogs: true,
              financialRecords: true
            }
          }
        }
      }),
      prisma.case.count({ where })
    ]);

    logger.info(`Retrieved ${cases.length} cases`);
    res.json({
      cases,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    logger.error('Error fetching cases:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CASE_LIST_ERROR',
        message: '獲取案件列表失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 獲取案件詳情
export const getCaseById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const caseData = await prisma.case.findUnique({
      where: { id },
      include: {
        client: true,
        lawyer: true,
        intermediary: true,
        coLawyers: true,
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
        },
        _count: {
          select: {
            documents: true,
            tasks: true,
            workLogs: true,
            financialRecords: true
          }
        }
      }
    });

    if (!caseData) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '案件不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }

    // 處理外部律師資料
    const externalLawyerObjs = caseData.externalLawyers?.map((str: string) => {
      try { 
        return JSON.parse(str); 
      } catch { 
        return { name: str }; 
      }
    }) || [];

    res.json({ 
      ...caseData, 
      externalLawyers: externalLawyerObjs 
    });
  } catch (error) {
    logger.error('獲取案件失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CASE_DETAIL_ERROR',
        message: '獲取案件失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 更新案件信息
export const updateCase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; // 獲取當前用戶ID

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when updating case');
      throw new AppError(401, ErrorCode.UNAUTHORIZED, '用戶未認證');
    }

    const updateData = { ...req.body };

    // 提取需要特別處理的字段
    const coLawyerIds = updateData.coLawyerIds;
    const externalLawyers = updateData.externalLawyers;
    
    // 移除不能直接更新的欄位（包括關聯對象）
    delete updateData.id;
    delete updateData.caseNumber;
    delete updateData.createdAt;
    delete updateData.createdById;
    delete updateData.updatedAt;
    delete updateData.updatedById;
    // 移除關聯對象，只保留外鍵字段
    delete updateData.client;
    delete updateData.lawyer;
    delete updateData.intermediary;
    delete updateData.coLawyers;
    delete updateData.coLawyerIds; // 移除前端特有字段
    delete updateData.opposingPartyClientId; // 移除前端特有字段
    delete updateData.documents;
    delete updateData.meetings;
    delete updateData.tasks;
    delete updateData.notes;
    delete updateData.workLogs;
    delete updateData.financialRecords;
    delete updateData.reserves;
    delete updateData.schedules;
    delete updateData.createdBy;
    delete updateData.updatedBy;
    delete updateData._count;

    // 處理外部律師字段 - 轉換為字符串數組
    if (externalLawyers && Array.isArray(externalLawyers)) {
      updateData.externalLawyers = externalLawyers.map((lawyer: any) => 
        typeof lawyer === 'string' ? lawyer : JSON.stringify(lawyer)
      );
    }

    // 處理日期欄位
    if (updateData.startDate) {
      updateData.startDate = new Date(updateData.startDate);
    }
    if (updateData.expectedEndDate) {
      updateData.expectedEndDate = new Date(updateData.expectedEndDate);
    }
    if (updateData.actualEndDate) {
      updateData.actualEndDate = new Date(updateData.actualEndDate);
    }

    logger.info(`Updating case ${id} by user ${userId}`, updateData);

    // 構建更新數據，包含協辦律師關聯更新
    const prismaUpdateData: any = {
      ...updateData,
      updatedById: userId
    };

    // 處理協辦律師關聯更新
    if (coLawyerIds && Array.isArray(coLawyerIds)) {
      prismaUpdateData.coLawyers = {
        set: coLawyerIds.map((id: string) => ({ id }))
      };
    }

    const updatedCase = await prisma.case.update({
      where: { id },
      data: prismaUpdateData,
      include: {
        client: true,
        lawyer: true,
        intermediary: true,
        coLawyers: true,
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        },
        _count: {
          select: {
            documents: true,
            tasks: true,
            workLogs: true,
            financialRecords: true
          }
        }
      }
    });

    logger.info(`Case updated successfully: ${id} by user ${userId}`);
    res.json(updatedCase);
  } catch (error) {
    logger.error('Error updating case:', error);
    if (error instanceof Error && error.message.includes('Record to update not found')) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '案件不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        success: false,
        error: {
          code: 'CASE_UPDATE_ERROR',
          message: '更新案件失敗',
          details: error instanceof Error ? error.message : '未知錯誤',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }
  }
};

// 刪除案件
export const deleteCase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    // 檢查案件是否存在
    const existingCase = await prisma.case.findUnique({
      where: { id }
    });

    if (!existingCase) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '案件不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }

    // 刪除案件
    await prisma.case.delete({
      where: { id }
    });

    logger.info(`Case deleted successfully: ${id}`);
    res.json({ message: '案件刪除成功' });
  } catch (error) {
    logger.error('Error deleting case:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CASE_DELETE_ERROR',
        message: '刪除案件失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 根據檔案編號搜索案件
export const getCaseByFileNumber = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { fileNumber } = req.params;
    
    if (!fileNumber) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '請提供檔案編號',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }

    const caseData = await prisma.case.findFirst({
      where: {
        fileNumber: {
          equals: fileNumber,
          mode: 'insensitive'
        }
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            memberNumber: true
          }
        },
        lawyer: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!caseData) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '找不到對應的案件',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      id: caseData.id,
      name: caseData.name,
      caseNumber: caseData.caseNumber,
      fileNumber: caseData.fileNumber,
      client: caseData.client,
      lawyer: caseData.lawyer
    });
  } catch (error) {
    logger.error('根據檔案編號搜索案件失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CASE_SEARCH_ERROR',
        message: '搜索案件失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 檢查案件衝突
export const checkCaseConflict = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { clientId, opposingParty } = req.body;

    const existingCase = await prisma.case.findFirst({
      where: {
        OR: [
          { clientId },
          { opposingParty }
        ]
      },
      include: {
        client: true
      }
    });

    if (existingCase) {
      return res.json({
        hasConflict: true,
        case: {
          id: existingCase.id,
          name: existingCase.name,
          client: existingCase.client
        }
      });
    }

    res.json({ hasConflict: false });
  } catch (error) {
    res.status(500).json({ message: '檢查案件衝突失敗' });
  }
}; 
