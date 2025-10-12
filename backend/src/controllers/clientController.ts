import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { AppError, ErrorCode, createError } from '../middlewares/errorHandler';
import fs from 'fs';
import path from 'path';


/**
 * @swagger
 * components:
 *   schemas:
 *     Client:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - phone
 *         - type
 *       properties:
 *         id:
 *           type: string
 *           description: 客戶ID
 *         name:
 *           type: string
 *           description: 客戶名稱
 *         email:
 *           type: string
 *           format: email
 *           description: 電子郵件
 *         phone:
 *           type: string
 *           description: 電話號碼
 *         type:
 *           type: string
 *           enum: [INDIVIDUAL, CORPORATE]
 *           description: 客戶類型
 *         address:
 *           type: string
 *           description: 地址
 *         companyName:
 *           type: string
 *           description: 公司名稱（企業客戶）
 *         taxId:
 *           type: string
 *           description: 統一編號（企業客戶）
 *         notes:
 *           type: string
 *           description: 備註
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
 * /api/clients:
 *   post:
 *     summary: 創建新客戶
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - phone
 *               - type
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [INDIVIDUAL, CORPORATE]
 *               address:
 *                 type: string
 *               companyName:
 *                 type: string
 *               taxId:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: 客戶創建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Client'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/clients:
 *   get:
 *     summary: 獲取所有客戶
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [INDIVIDUAL, CORPORATE]
 *         description: 按客戶類型過濾
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: 搜索客戶名稱或公司名稱
 *     responses:
 *       200:
 *         description: 客戶列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Client'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/clients/{id}:
 *   get:
 *     summary: 獲取單個客戶
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 客戶ID
 *     responses:
 *       200:
 *         description: 客戶詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Client'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 客戶不存在
 */

/**
 * @swagger
 * /api/clients/{id}:
 *   put:
 *     summary: 更新客戶
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 客戶ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [INDIVIDUAL, CORPORATE]
 *               address:
 *                 type: string
 *               companyName:
 *                 type: string
 *               taxId:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: 客戶更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Client'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 客戶不存在
 */

/**
 * @swagger
 * /api/clients/{id}:
 *   delete:
 *     summary: 刪除客戶
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 客戶ID
 *     responses:
 *       204:
 *         description: 客戶刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 客戶不存在
 */

/**
 * @swagger
 * /api/clients/{id}/cases:
 *   get:
 *     summary: 獲取客戶的關聯案件
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 客戶ID
 *     responses:
 *       200:
 *         description: 客戶的關聯案件列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   caseNumber:
 *                     type: string
 *                   name:
 *                     type: string
 *                   status:
 *                     type: string
 *                   type:
 *                     type: string
 *                   role:
 *                     type: string
 *                     enum: [client, opposingParty]
 *       401:
 *         description: 未授權
 *       404:
 *         description: 客戶不存在
 */

// 創建新客戶
export const createClient = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      gender,
      address,
      email,
      phone,
      bankAccount,
      wechatId,
      idNumber,
      birthDate,
      source
    } = req.body;

    const userId = req.user?.id; // 獲取當前用戶ID

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when creating client');
      throw new AppError(401, ErrorCode.UNAUTHORIZED, '用戶未認證');
    }

    logger.info(`Creating client by user ${userId}`);

    // 檢查身份證號是否已存在
    const existingClient = await prisma.client.findUnique({
      where: { idNumber }
    });

    if (existingClient) {
      throw new AppError(400, ErrorCode.DUPLICATE_RECORD, '身份證號已存在');
    }

    const client = await prisma.client.create({
      data: {
        name,
        gender,
        address,
        email,
        phone,
        bankAccount,
        wechatId,
        idNumber,
        birthDate: new Date(birthDate),
        source,
        createdById: userId, // 記錄創建者
        updatedById: userId  // 記錄更新者
      },
      include: {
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

    logger.info(`Client created successfully: ${client.id} by user ${userId}`);
    res.status(201).json(client);
  } catch (error) {
    logger.error('Error creating client:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_CREATE_ERROR',
        message: '創建客戶失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 獲取客戶列表
export const getClients = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    // 搜索功能
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { idNumber: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [clients, total] = await Promise.all([
      prisma.client.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { [sortBy as string]: sortOrder as 'asc' | 'desc' },
        include: {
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
              cases: true,
              documents: true,
              financialRecords: true
            }
          }
        }
      }),
      prisma.client.count({ where })
    ]);

    logger.info(`Retrieved ${clients.length} clients`);
    res.json({
      clients,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    logger.error('Error fetching clients:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_LIST_ERROR',
        message: '獲取客戶列表失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 獲取客戶詳情
export const getClient = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const client = await prisma.client.findUnique({
      where: { id }
    });
    if (!client) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '找不到客戶',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }
    res.json(client);
  } catch (error) {
    logger.error('取得客戶失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_DETAIL_ERROR',
        message: '取得客戶失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 更新客戶信息
export const updateClient = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; // 獲取當前用戶ID

    // 檢查用戶是否已認證
    if (!userId) {
      logger.warn('User not authenticated when updating client');
      throw createError.unauthorized('用戶未認證');
    }

    const updateData = { ...req.body };

    // 移除不能直接更新的欄位
    delete updateData.id;
    delete updateData.memberNumber;
    delete updateData.createdAt;
    delete updateData.createdById;

    // 處理日期欄位
    if (updateData.birthDate) {
      updateData.birthDate = new Date(updateData.birthDate);
    }

    // 添加更新者ID
    updateData.updatedById = userId;

    logger.info(`Updating client ${id} by user ${userId}`);

    const updatedClient = await prisma.client.update({
      where: { id },
      data: updateData,
      include: {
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

    logger.info(`Client updated successfully: ${id} by user ${userId}`);
    res.json(updatedClient);
  } catch (error) {
    logger.error('Error updating client:', error);
    if (error instanceof Error && error.message.includes('Record to update not found')) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '客戶不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_UPDATE_ERROR',
        message: '更新客戶失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 刪除客戶
export const deleteClient = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.client.delete({
      where: { id }
    });
    res.status(204).send();
  } catch (error) {
    logger.error('刪除客戶失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_DELETE_ERROR',
        message: '刪除客戶失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 檢查客戶衝突
export const checkClientConflict = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name } = req.query;

    if (!name) {
      throw createError.validationError('請提供客戶名稱');
    }

    const existingClient = await prisma.client.findFirst({
      where: {
        name: {
          equals: name as string,
          mode: 'insensitive'
        }
      }
    });

    if (existingClient) {
      return res.json({
        hasConflict: true,
        client: {
          id: existingClient.id,
          name: existingClient.name,
          email: existingClient.email,
          phone: existingClient.phone
        }
      });
    }

    res.json({ hasConflict: false });
  } catch (error) {
    logger.error('檢查客戶衝突失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_CONFLICT_ERROR',
        message: '檢查客戶衝突失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 獲取客戶的關聯案件
export const getClientRelatedCases = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查客戶是否存在
    const client = await prisma.client.findUnique({
      where: { id }
    });

    if (!client) {
      throw createError.notFound('客戶不存在');
    }

    logger.info('查詢客戶關聯案件:', {
      clientId: id,
      clientName: client.name
    });

    // 獲取客戶作為當事人的案件
    const clientCases = await prisma.case.findMany({
      where: {
        clientId: id
      },
      select: {
        id: true,
        caseNumber: true,
        fileNumber: true,
        name: true,
        status: true,
        type: true,
        opposingParty: true
      }
    });

    logger.info('客戶作為當事人的案件:', clientCases);

    // 獲取客戶作為對方當事人的案件
    const opposingPartyCases = await prisma.case.findMany({
      where: {
        AND: [
          { isOpposingPartyExistingClient: true },
          {
            OR: [
              { opposingParty: id },
              { opposingParty: client.name }
            ]
          },
          {
            NOT: {
              id: {
                in: clientCases.map(c => c.id)
              }
            }
          }
        ]
      },
      select: {
        id: true,
        caseNumber: true,
        fileNumber: true,
        name: true,
        status: true,
        type: true,
        opposingParty: true
      }
    });

    logger.info('客戶作為對方當事人的案件:', opposingPartyCases);

    // 合併案件並添加角色標記
    const allCases = [
      ...clientCases.map(caseItem => ({ ...caseItem, role: 'CLIENT' })),
      ...opposingPartyCases.map(caseItem => ({ ...caseItem, role: 'OPPOSING_PARTY' }))
    ];

    logger.info('最終合併的案件列表:', allCases);

    res.json(allCases);
  } catch (error) {
    logger.error('獲取客戶關聯案件失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_RELATED_CASES_ERROR',
        message: '獲取客戶關聯案件失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
}; 

// 上傳客戶微信二維碼
export const uploadWechatQrCode = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const file = req.file;

    if (!file) {
      throw createError.validationError('沒有上傳文件');
    }

    // 檢查客戶是否存在
    const client = await prisma.client.findUnique({
      where: { id }
    });

    if (!client) {
      throw createError.notFound('客戶不存在');
    }

    // 檢查文件類型
    if (!file.mimetype.startsWith('image/')) {
      throw createError.validationError('只能上傳圖片文件');
    }

    // 檢查文件大小 (限制為 5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw createError.validationError('文件大小不能超過 5MB');
    }

    // 生成唯一文件名
    const fileName = `client_${id}_${Date.now()}_${file.originalname}`;
    const filePath = `client-qrcodes/${fileName}`;

    // 確保目標目錄存在
    const targetDir = path.join(__dirname, '../../uploads/client-qrcodes');
    await fs.promises.mkdir(targetDir, { recursive: true });

    // 移動文件到目標目錄
    const targetPath = path.join(targetDir, fileName);
    await fs.promises.rename(file.path, targetPath);

    // 如果客戶已有微信二維碼，刪除舊文件
    if (client.wechatQrCode) {
      const oldFilePath = path.join(__dirname, '../../uploads', client.wechatQrCode);
      try {
        if (await fs.promises.access(oldFilePath).then(() => true).catch(() => false)) {
          await fs.promises.unlink(oldFilePath);
        }
      } catch (error) {
        logger.warn('刪除舊微信二維碼文件失敗:', error);
      }
    }

    // 更新數據庫
    const updatedClient = await prisma.client.update({
      where: { id },
      data: { 
        wechatQrCode: filePath,
        updatedById: req.user?.id
      }
    });

    logger.info('客戶微信二維碼上傳成功:', {
      clientId: id,
      clientName: client.name,
      filePath: filePath,
      uploadedBy: req.user?.id
    });

    res.json({ 
      success: true, 
      imagePath: filePath,
      message: '微信二維碼上傳成功' 
    });
  } catch (error) {
    logger.error('上傳客戶微信二維碼失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_QR_UPLOAD_ERROR',
        message: '上傳失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
};

// 刪除客戶微信二維碼
export const deleteWechatQrCode = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查客戶是否存在
    const client = await prisma.client.findUnique({
      where: { id }
    });

    if (!client) {
      throw createError.notFound('客戶不存在');
    }

    if (!client.wechatQrCode) {
      throw createError.validationError('客戶沒有微信二維碼');
    }

    // 刪除物理文件
    const filePath = path.join(__dirname, '../../uploads', client.wechatQrCode);
    try {
      if (await fs.promises.access(filePath).then(() => true).catch(() => false)) {
        await fs.promises.unlink(filePath);
      }
    } catch (error) {
      logger.warn('刪除微信二維碼文件失敗:', error);
    }

    // 更新數據庫
    const updatedClient = await prisma.client.update({
      where: { id },
      data: { 
        wechatQrCode: null,
        updatedById: req.user?.id
      }
    });

    logger.info('客戶微信二維碼刪除成功:', {
      clientId: id,
      clientName: client.name,
      deletedBy: req.user?.id
    });

    res.json({ success: true, message: '微信二維碼刪除成功' });
  } catch (error) {
    logger.error('刪除客戶微信二維碼失敗:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLIENT_QR_DELETE_ERROR',
        message: '刪除失敗',
        details: error instanceof Error ? error.message : '未知錯誤',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
}; 
