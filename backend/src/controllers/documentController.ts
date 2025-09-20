import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import path from 'path';
import fs from 'fs/promises';



/**
 * @swagger
 * components:
 *   schemas:
 *     Document:
 *       type: object
 *       required:
 *         - title
 *         - type
 *         - fileUrl
 *         - caseId
 *       properties:
 *         id:
 *           type: string
 *           description: 文件ID
 *         title:
 *           type: string
 *           description: 文件標題
 *         description:
 *           type: string
 *           description: 文件描述
 *         type:
 *           type: string
 *           enum: [CONTRACT, EVIDENCE, COURT_DOCUMENT, REPORT, OTHER]
 *           description: 文件類型
 *         fileUrl:
 *           type: string
 *           description: 文件URL
 *         fileType:
 *           type: string
 *           description: 文件格式
 *         fileSize:
 *           type: number
 *           description: 文件大小（字節）
 *         caseId:
 *           type: string
 *           description: 關聯的案件ID
 *         uploadedById:
 *           type: string
 *           description: 上傳者ID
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
 * /api/documents:
 *   post:
 *     summary: 上傳新文件
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - type
 *               - file
 *               - caseId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [CONTRACT, EVIDENCE, COURT_DOCUMENT, REPORT, OTHER]
 *               file:
 *                 type: string
 *                 format: binary
 *               caseId:
 *                 type: string
 *     responses:
 *       201:
 *         description: 文件上傳成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Document'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/documents:
 *   get:
 *     summary: 獲取所有文件
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [CONTRACT, EVIDENCE, COURT_DOCUMENT, REPORT, OTHER]
 *         description: 按文件類型過濾
 *       - in: query
 *         name: caseId
 *         schema:
 *           type: string
 *         description: 按案件過濾
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: 搜索文件標題或描述
 *     responses:
 *       200:
 *         description: 文件列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Document'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/documents/{id}:
 *   get:
 *     summary: 獲取單個文件
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 文件ID
 *     responses:
 *       200:
 *         description: 文件詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Document'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 文件不存在
 */

/**
 * @swagger
 * /api/documents/{id}:
 *   put:
 *     summary: 更新文件信息
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 文件ID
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
 *               type:
 *                 type: string
 *                 enum: [CONTRACT, EVIDENCE, COURT_DOCUMENT, REPORT, OTHER]
 *               caseId:
 *                 type: string
 *     responses:
 *       200:
 *         description: 文件信息更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Document'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 文件不存在
 */

/**
 * @swagger
 * /api/documents/{id}:
 *   delete:
 *     summary: 刪除文件
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 文件ID
 *     responses:
 *       204:
 *         description: 文件刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 文件不存在
 */

// 創建新文檔
export const createDocument = async (req: Request, res: Response) => {
  try {
    console.log('開始處理文件上傳請求');
    console.log('請求體:', req.body);
    console.log('文件信息:', req.file);

    const {
      title,
      description,
      type,
      caseId,
      clientId,
      uploadedById
    } = req.body;

    const file = req.file;
    if (!file) {
      console.log('錯誤: 沒有上傳文件');
      return res.status(400).json({ message: '請上傳文件' });
    }

    // 檢查案件或客戶是否存在
    if (caseId) {
      console.log('檢查案件是否存在:', caseId);
      const caseData = await prisma.case.findUnique({
        where: { id: caseId }
      });

      if (!caseData) {
        console.log('錯誤: 案件不存在');
        // 刪除已上傳的文件
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          console.log('刪除文件時出錯:', unlinkError);
        }
        return res.status(404).json({ message: '案件不存在' });
      }
    }

    if (clientId) {
      console.log('檢查客戶是否存在:', clientId);
      const clientData = await prisma.client.findUnique({
        where: { id: clientId }
      });

      if (!clientData) {
        console.log('錯誤: 客戶不存在');
        // 刪除已上傳的文件
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          console.log('刪除文件時出錯:', unlinkError);
        }
        return res.status(404).json({ message: '客戶不存在' });
      }
    }

    // 確保至少有案件ID或客戶ID
    if (!caseId && !clientId) {
      console.log('錯誤: 必須指定案件或客戶');
      try {
        await fs.unlink(file.path);
      } catch (unlinkError) {
        console.log('刪除文件時出錯:', unlinkError);
      }
      return res.status(400).json({ message: '必須指定案件或客戶' });
    }

    console.log('檢查上傳者是否存在:', uploadedById);
    // 檢查上傳者是否存在
    const uploader = await prisma.user.findUnique({
      where: { id: uploadedById }
    });

    if (!uploader) {
      console.log('錯誤: 上傳者不存在');
      // 刪除已上傳的文件
      try {
        await fs.unlink(file.path);
      } catch (unlinkError) {
        console.log('刪除文件時出錯:', unlinkError);
      }
      return res.status(404).json({ message: '上傳者不存在' });
    }

    console.log('創建文檔記錄');
    
    // 處理原始檔名，嘗試修復可能的編碼問題
    let originalFileName = file.originalname;
    try {
      // 檢查是否需要重新編碼
      if (originalFileName.includes('') || /[\x00-\x1f\x7f-\x9f]/.test(originalFileName)) {
        console.log('檢測到檔名編碼問題，嘗試修復:', originalFileName);
        // 嘗試從 latin1 轉換為 utf8
        originalFileName = Buffer.from(originalFileName, 'latin1').toString('utf8');
        console.log('編碼修復後:', originalFileName);
      }
    } catch (error) {
      console.log('檔名編碼修復失敗，保留原始檔名:', error);
    }
    
    const newDocument = await prisma.document.create({
      data: {
        title,
        description: description || '',
        type,
        filePath: file.path,
        fileName: originalFileName, // 保留原始檔名用於顯示
        fileSize: file.size,
        fileType: file.mimetype,
        ...(caseId && { caseId }),
        ...(clientId && { clientId }),
        uploadedById
      },
      include: {
        case: true,
        client: true,
        uploadedBy: true
      }
    });

    console.log('文檔創建成功:', newDocument.id);
    res.status(201).json(newDocument);
  } catch (error) {
    console.error('創建文檔失敗:', error);
    
    // 如果有文件，嘗試刪除
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
        console.log('已清理上傳的文件');
      } catch (unlinkError) {
        console.error('清理文件時出錯:', unlinkError);
      }
    }
    
    res.status(500).json({ 
      message: '創建文檔失敗',
      error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
};

// 獲取文檔列表
export const getDocuments = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, type, caseId, clientId, uploadedById } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } },
        { fileName: { contains: search as string } }
      ];
    }

    if (type) {
      where.type = type;
    }

    if (caseId) {
      where.caseId = caseId;
    }

    if (clientId) {
      where.clientId = clientId;
    }

    if (uploadedById) {
      where.uploadedById = uploadedById;
    }

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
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
              memberNumber: true
            }
          },
          uploadedBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }),
      prisma.document.count({ where })
    ]);

    res.json({
      documents,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: '獲取文檔列表失敗' });
  }
};

// 獲取文檔詳情
export const getDocumentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        case: true,
        client: true,
        uploadedBy: true
      }
    });

    if (!document) {
      return res.status(404).json({ message: '文檔不存在' });
    }

    res.json(document);
  } catch (error) {
    res.status(500).json({ message: '獲取文檔詳情失敗' });
  }
};

// 下載文檔
export const downloadDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({ message: '文檔不存在' });
    }

    await fs.access(document.filePath);
    
    // 直接使用資料庫中的 fileName（原始檔名）
    let downloadFileName = document.fileName;
    
    // 處理中文檔名
    const encodedFileName = encodeURIComponent(downloadFileName);
    
    // 設置正確的響應標頭
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedFileName}`);
    
    res.download(document.filePath, downloadFileName);
  } catch (error) {
    res.status(500).json({ message: '下載文檔失敗' });
  }
};

// 更新文檔
export const updateDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      type,
      filePath,
      fileSize,
      fileType,
      caseId,
      clientId,
      uploadedById
    } = req.body;

    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({ message: '文檔不存在' });
    }

    const updatedDocument = await prisma.document.update({
      where: { id },
      data: {
        title,
        description,
        type,
        ...(filePath && { filePath }),
        ...(fileSize && { fileSize }),
        ...(fileType && { fileType }),
        ...(caseId && { caseId }),
        ...(clientId && { clientId }),
        ...(uploadedById && { uploadedById })
      },
      include: {
        case: true,
        client: true,
        uploadedBy: true
      }
    });

    res.json(updatedDocument);
  } catch (error) {
    res.status(500).json({ message: '更新文檔失敗' });
  }
};

// 刪除文檔
export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({ message: '文檔不存在' });
    }

    await fs.unlink(document.filePath);
    await prisma.document.delete({
      where: { id }
    });

    res.json({ message: '文檔刪除成功' });
  } catch (error) {
    res.status(500).json({ message: '刪除文檔失敗' });
  }
};

// 文檔類型統計
export const getDocumentTypeStats = async (req: Request, res: Response) => {
  try {
    const stats = await prisma.document.groupBy({
      by: ['type'],
      _count: { type: true }
    });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: '獲取文檔類型統計失敗' });
  }
};

// 文件統計
export const getDocumentStats = async (req: Request, res: Response) => {
  try {
    // 獲取總文件數
    const totalFiles = await prisma.document.count();
    
    // 獲取總文件大小
    const totalSizeResult = await prisma.document.aggregate({
      _sum: { fileSize: true }
    });
    const totalSize = totalSizeResult._sum.fileSize || 0;
    
    // 按類型統計
    const byType = await prisma.document.groupBy({
      by: ['type'],
      _count: { type: true }
    });
    
    // 轉換為對象格式
    const byTypeObject = byType.reduce((acc, item) => {
      acc[item.type] = item._count.type;
      return acc;
    }, {} as Record<string, number>);
    
    // 今日上傳數量
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const recentUploads = await prisma.document.count({
      where: {
        createdAt: {
          gte: today
        }
      }
    });
    
    res.json({
      totalFiles,
      totalSize,
      byType: byTypeObject,
      byStatus: {}, // 暫時為空，未來可以添加狀態統計
      recentUploads
    });
  } catch (error) {
    console.error('獲取文件統計失敗:', error);
    res.status(500).json({ message: '獲取文件統計失敗' });
  }
}; 