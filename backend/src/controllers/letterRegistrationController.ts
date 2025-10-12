// 暫時禁用信件註冊功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取信件登記列表
export const getLetterRegistrations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status, priority, startDate, endDate, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (startDate && endDate) {
      where.receivedDate = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }
    if (search) {
      where.OR = [
        { letterNumber: { contains: search as string, mode: 'insensitive' } },
        { issuingDepartment: { contains: search as string, mode: 'insensitive' } },
        { recipient: { contains: search as string, mode: 'insensitive' } },
        { caseNumber: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [registrations, total] = await Promise.all([
      prisma.letterRegistration.findMany({
        where,
        include: {
          createdBy: { select: { id: true, name: true } },
          updatedBy: { select: { id: true, name: true } },
          case: { select: { id: true, name: true, caseNumber: true } }
        },
        orderBy: { receivedDate: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.letterRegistration.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        items: registrations,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('獲取信件登記列表錯誤:', error);
    res.status(500).json({ success: false, error: '獲取信件登記列表失敗' });
  }
};

// 創建信件登記
export const createLetterRegistration = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      letterNumber,
      issuingDepartment,
      caseNumber,
      recipient,
      recordBy,
      receivedDate,
      receivedTime,
      description,
      priority,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ success: false, error: '用戶未認證' });
    }

    // 檢查郵件編號是否已存在
    const existingLetter = await prisma.letterRegistration.findUnique({
      where: { letterNumber }
    });

    if (existingLetter) {
      return res.status(400).json({ success: false, error: '郵件編號已存在' });
    }

    // 檢查案件編號是否存在
    if (caseNumber) {
      const existingCase = await prisma.case.findUnique({
        where: { caseNumber }
      });

      if (!existingCase) {
        return res.status(400).json({ success: false, error: '案件編號不存在' });
      }
    }

    const registration = await prisma.letterRegistration.create({
      data: {
        letterNumber,
        issuingDepartment,
        caseNumber,
        recipient,
        recordBy,
        receivedDate: new Date(receivedDate),
        receivedTime: new Date(receivedTime),
        description,
        priority: priority || 'NORMAL',
        notes,
        createdById: userId
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        case: { select: { id: true, name: true, caseNumber: true } }
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId: userId,
      action: LogAction.CREATE,
      module: LogModule.DOCUMENT,
      description: `創建信件登記: ${letterNumber}`,
      status: LogStatus.SUCCESS,
      metadata: { letterId: registration.id, letterNumber }
    });

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    console.error('創建信件登記錯誤:', error);
    res.status(500).json({ success: false, error: '創建信件登記失敗' });
  }
};

// 獲取信件登記詳情
export const getLetterRegistration = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const registration = await prisma.letterRegistration.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true } },
        updatedBy: { select: { id: true, name: true } },
        case: { select: { id: true, name: true, caseNumber: true } }
      }
    });

    if (!registration) {
      return res.status(404).json({ success: false, error: '信件登記不存在' });
    }

    res.json({ success: true, data: registration });
  } catch (error) {
    console.error('獲取信件登記詳情錯誤:', error);
    res.status(500).json({ success: false, error: '獲取信件登記詳情失敗' });
  }
};

// 更新信件登記
export const updateLetterRegistration = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      letterNumber,
      issuingDepartment,
      caseNumber,
      recipient,
      recordBy,
      receivedDate,
      receivedTime,
      description,
      status,
      priority,
      notes
    } = req.body;

    // 檢查信件登記是否存在
    const existingRegistration = await prisma.letterRegistration.findUnique({
      where: { id }
    });

    if (!existingRegistration) {
      return res.status(404).json({ success: false, error: '信件登記不存在' });
    }

    // 檢查郵件編號是否重複（排除自己）
    if (letterNumber && letterNumber !== existingRegistration.letterNumber) {
      const duplicateLetter = await prisma.letterRegistration.findUnique({
        where: { letterNumber }
      });

      if (duplicateLetter) {
        return res.status(400).json({ success: false, error: '郵件編號已存在' });
      }
    }

    // 檢查案件編號是否存在
    if (caseNumber) {
      const existingCase = await prisma.case.findUnique({
        where: { caseNumber }
      });

      if (!existingCase) {
        return res.status(400).json({ success: false, error: '案件編號不存在' });
      }
    }

    const updatedRegistration = await prisma.letterRegistration.update({
      where: { id },
      data: {
        letterNumber,
        issuingDepartment,
        caseNumber,
        recipient,
        recordBy,
        receivedDate: receivedDate ? new Date(receivedDate) : undefined,
        receivedTime: receivedTime ? new Date(receivedTime) : undefined,
        description,
        status,
        priority,
        notes,
        updatedById: req.user?.id
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        updatedBy: { select: { id: true, name: true } },
        case: { select: { id: true, name: true, caseNumber: true } }
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId: req.user?.id!,
      action: LogAction.UPDATE,
      module: LogModule.DOCUMENT,
      description: `更新信件登記: ${letterNumber}`,
      status: LogStatus.SUCCESS,
      metadata: { letterId: id, letterNumber }
    });

    res.json({ success: true, data: updatedRegistration });
  } catch (error) {
    console.error('更新信件登記錯誤:', error);
    res.status(500).json({ success: false, error: '更新信件登記失敗' });
  }
};

// 刪除信件登記
export const deleteLetterRegistration = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const registration = await prisma.letterRegistration.findUnique({
      where: { id }
    });

    if (!registration) {
      return res.status(404).json({ success: false, error: '信件登記不存在' });
    }

    await prisma.letterRegistration.delete({
      where: { id }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId: req.user?.id!,
      action: LogAction.DELETE,
      module: LogModule.DOCUMENT,
      description: `刪除信件登記: ${registration.letterNumber}`,
      status: LogStatus.SUCCESS,
      metadata: { letterId: id, letterNumber: registration.letterNumber }
    });

    res.json({ success: true, message: '信件登記已刪除' });
  } catch (error) {
    console.error('刪除信件登記錯誤:', error);
    res.status(500).json({ success: false, error: '刪除信件登記失敗' });
  }
};

// 獲取信件登記統計
export const getLetterRegistrationStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    const where: any = {};
    if (startDate && endDate) {
      where.receivedDate = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [total, byStatus, byPriority, byDepartment] = await Promise.all([
      prisma.letterRegistration.count({ where }),
      prisma.letterRegistration.groupBy({
        by: ['status'],
        where,
        _count: { status: true }
      }),
      prisma.letterRegistration.groupBy({
        by: ['priority'],
        where,
        _count: { priority: true }
      }),
      prisma.letterRegistration.groupBy({
        by: ['issuingDepartment'],
        where,
        _count: { issuingDepartment: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        total,
        byStatus,
        byPriority,
        byDepartment
      }
    });
  } catch (error) {
    console.error('獲取信件登記統計錯誤:', error);
    res.status(500).json({ success: false, error: '獲取信件登記統計失敗' });
  }
};
*/

export default {}; 