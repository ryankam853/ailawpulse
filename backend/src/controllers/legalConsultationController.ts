// 暫時禁用法律諮詢註冊功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取法律諮詢登記列表
export const getLegalConsultations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status, consultationType, startDate, endDate, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (status) where.status = status;
    if (consultationType) where.consultationType = consultationType;
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }
    if (search) {
      where.OR = [
        { clientName: { contains: search as string, mode: 'insensitive' } },
        { idNumber: { contains: search as string, mode: 'insensitive' } },
        { phoneNumber: { contains: search as string, mode: 'insensitive' } },
        { consultationMatter: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [consultations, total] = await Promise.all([
      prisma.legalConsultationRegistration.findMany({
        where,
        include: {
          createdBy: { select: { id: true, name: true } },
          updatedBy: { select: { id: true, name: true } },
          convertedCase: { select: { id: true, name: true, caseNumber: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.legalConsultationRegistration.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        items: consultations,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('獲取法律諮詢登記列表錯誤:', error);
    res.status(500).json({ success: false, error: '獲取法律諮詢登記列表失敗' });
  }
};

// 創建法律諮詢登記
export const createLegalConsultation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      clientName,
      idNumber,
      phoneNumber,
      consultationType,
      consultationMatter,
      notes,
      potentialClient
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ success: false, error: '用戶未認證' });
    }

    const consultation = await prisma.legalConsultationRegistration.create({
      data: {
        clientName,
        idNumber,
        phoneNumber,
        consultationType: consultationType || 'WALK_IN',
        consultationMatter,
        notes,
        potentialClient: potentialClient || false,
        createdById: userId
      },
      include: {
        createdBy: { select: { id: true, name: true } }
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId: userId,
      action: LogAction.CREATE,
      module: LogModule.CLIENT,
      description: `創建法律諮詢登記: ${clientName}`,
      status: LogStatus.SUCCESS,
      metadata: { consultationId: consultation.id, clientName }
    });

    res.status(201).json({ success: true, data: consultation });
  } catch (error) {
    console.error('創建法律諮詢登記錯誤:', error);
    res.status(500).json({ success: false, error: '創建法律諮詢登記失敗' });
  }
};

// 獲取法律諮詢登記詳情
export const getLegalConsultation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const consultation = await prisma.legalConsultationRegistration.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true } },
        updatedBy: { select: { id: true, name: true } },
        convertedCase: { select: { id: true, name: true, caseNumber: true } }
      }
    });

    if (!consultation) {
      return res.status(404).json({ success: false, error: '法律諮詢登記不存在' });
    }

    res.json({ success: true, data: consultation });
  } catch (error) {
    console.error('獲取法律諮詢登記詳情錯誤:', error);
    res.status(500).json({ success: false, error: '獲取法律諮詢登記詳情失敗' });
  }
};

// 更新法律諮詢登記
export const updateLegalConsultation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      clientName,
      idNumber,
      phoneNumber,
      consultationType,
      consultationMatter,
      notes,
      status,
      followUpDate,
      followUpNotes,
      potentialClient,
      convertedToClient,
      convertedCaseId
    } = req.body;

    // 檢查法律諮詢登記是否存在
    const existingConsultation = await prisma.legalConsultationRegistration.findUnique({
      where: { id }
    });

    if (!existingConsultation) {
      return res.status(404).json({ success: false, error: '法律諮詢登記不存在' });
    }

    // 檢查案件ID是否存在（如果提供）
    if (convertedCaseId) {
      const existingCase = await prisma.case.findUnique({
        where: { id: convertedCaseId }
      });

      if (!existingCase) {
        return res.status(400).json({ success: false, error: '案件ID不存在' });
      }
    }

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ success: false, error: '用戶未認證' });
    }

    const updatedConsultation = await prisma.legalConsultationRegistration.update({
      where: { id },
      data: {
        clientName,
        idNumber,
        phoneNumber,
        consultationType,
        consultationMatter,
        notes,
        status,
        followUpDate: followUpDate ? new Date(followUpDate) : undefined,
        followUpNotes,
        potentialClient,
        convertedToClient,
        convertedCaseId,
        updatedById: userId
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        updatedBy: { select: { id: true, name: true } },
        convertedCase: { select: { id: true, name: true, caseNumber: true } }
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId: userId,
      action: LogAction.UPDATE,
      module: LogModule.CLIENT,
      description: `更新法律諮詢登記: ${clientName}`,
      status: LogStatus.SUCCESS,
      metadata: { consultationId: id, clientName }
    });

    res.json({ success: true, data: updatedConsultation });
  } catch (error) {
    console.error('更新法律諮詢登記錯誤:', error);
    res.status(500).json({ success: false, error: '更新法律諮詢登記失敗' });
  }
};

// 刪除法律諮詢登記
export const deleteLegalConsultation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ success: false, error: '用戶未認證' });
    }

    const consultation = await prisma.legalConsultationRegistration.findUnique({
      where: { id }
    });

    if (!consultation) {
      return res.status(404).json({ success: false, error: '法律諮詢登記不存在' });
    }

    await prisma.legalConsultationRegistration.delete({
      where: { id }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId: userId,
      action: LogAction.DELETE,
      module: LogModule.CLIENT,
      description: `刪除法律諮詢登記: ${consultation.clientName}`,
      status: LogStatus.SUCCESS,
      metadata: { consultationId: id, clientName: consultation.clientName }
    });

    res.json({ success: true, message: '法律諮詢登記已刪除' });
  } catch (error) {
    console.error('刪除法律諮詢登記錯誤:', error);
    res.status(500).json({ success: false, error: '刪除法律諮詢登記失敗' });
  }
};

// 獲取法律諮詢登記統計
export const getLegalConsultationStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [total, byStatus, byType, potentialClients, convertedClients] = await Promise.all([
      prisma.legalConsultationRegistration.count({ where }),
      prisma.legalConsultationRegistration.groupBy({
        by: ['status'],
        where,
        _count: { status: true }
      }),
      prisma.legalConsultationRegistration.groupBy({
        by: ['consultationType'],
        where,
        _count: { consultationType: true }
      }),
      prisma.legalConsultationRegistration.count({
        where: { ...where, potentialClient: true }
      }),
      prisma.legalConsultationRegistration.count({
        where: { ...where, convertedToClient: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        total,
        byStatus,
        byType,
        potentialClients,
        convertedClients
      }
    });
  } catch (error) {
    console.error('獲取法律諮詢登記統計錯誤:', error);
    res.status(500).json({ success: false, error: '獲取法律諮詢登記統計失敗' });
  }
};
*/

export default {}; 