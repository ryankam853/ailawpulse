import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middlewares/auth';



// 創建新日程
export const createSchedule = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      title,
      description,
      startTime,
      endTime,
      location,
      type,
      isAllDay,
      isRecurring,
      recurringPattern,
      priority,
      reminder,
      caseId,
      clientId,
      assignedToId,
      participants
    } = req.body;

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 驗證必填欄位
    if (!title || !startTime || !endTime) {
      return res.status(400).json({ message: '標題、開始時間和結束時間為必填欄位' });
    }

    // 驗證時間邏輯
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (start >= end) {
      return res.status(400).json({ message: '開始時間必須早於結束時間' });
    }

    // 檢查案件是否存在
    if (caseId) {
      const caseExists = await prisma.case.findUnique({ where: { id: caseId } });
      if (!caseExists) {
        return res.status(404).json({ message: '案件不存在' });
      }
    }

    // 檢查客戶是否存在
    if (clientId) {
      const clientExists = await prisma.client.findUnique({ where: { id: clientId } });
      if (!clientExists) {
        return res.status(404).json({ message: '客戶不存在' });
      }
    }

    // 檢查指派對象是否存在
    if (assignedToId) {
      const assignedUser = await prisma.user.findUnique({ where: { id: assignedToId } });
      if (!assignedUser) {
        return res.status(404).json({ message: '指派對象不存在' });
      }
    }

    // 創建日程
    const schedule = await prisma.schedule.create({
      data: {
        title,
        description,
        startTime: start,
        endTime: end,
        location,
        type: type || 'GENERAL',
        status: 'SCHEDULED',
        isAllDay: isAllDay || false,
        isRecurring: isRecurring || false,
        recurringPattern,
        priority: priority || 'MEDIUM',
        reminder,
        caseId,
        clientId,
        assignedToId: assignedToId || userId,
        createdById: userId
      },
      include: {
        case: true,
        client: true,
        createdBy: true,
        assignedTo: true
      }
    });

    res.status(201).json(schedule);
  } catch (error) {
    console.error('創建日程失敗:', error);
    res.status(500).json({ message: '創建日程失敗' });
  }
};

// 獲取日程列表
export const getSchedules = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      type,
      status,
      priority,
      startDate,
      endDate,
      view = 'list'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 構建查詢條件
    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { location: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (startDate || endDate) {
      where.startTime = {};
      if (startDate) {
        where.startTime.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.startTime.lte = new Date(endDate as string);
      }
    }

    // 獲取總數
    const total = await prisma.schedule.count({ where });

    // 獲取日程列表
    const schedules = await prisma.schedule.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { startTime: 'asc' },
      include: {
        case: {
          select: { id: true, name: true, caseNumber: true }
        },
        client: {
          select: { id: true, name: true, phone: true }
        },
        createdBy: {
          select: { id: true, name: true }
        },
        assignedTo: {
          select: { id: true, name: true }
        }
      }
    });

    res.json({
      schedules,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (error) {
    console.error('獲取日程列表失敗:', error);
    res.status(500).json({ message: '獲取日程列表失敗' });
  }
};

// 獲取單個日程
export const getScheduleById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const schedule = await prisma.schedule.findUnique({
      where: { id },
      include: {
        case: true,
        client: true,
        createdBy: true,
        assignedTo: true
      }
    });

    if (!schedule) {
      return res.status(404).json({ message: '日程不存在' });
    }

    res.json(schedule);
  } catch (error) {
    console.error('獲取日程詳情失敗:', error);
    res.status(500).json({ message: '獲取日程詳情失敗' });
  }
};

// 更新日程
export const updateSchedule = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      startTime,
      endTime,
      location,
      type,
      status,
      isAllDay,
      isRecurring,
      recurringPattern,
      priority,
      reminder,
      caseId,
      clientId,
      assignedToId
    } = req.body;

    // 檢查日程是否存在
    const existingSchedule = await prisma.schedule.findUnique({
      where: { id }
    });

    if (!existingSchedule) {
      return res.status(404).json({ message: '日程不存在' });
    }

    // 驗證時間邏輯
    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      if (start >= end) {
        return res.status(400).json({ message: '開始時間必須早於結束時間' });
      }
    }

    // 更新日程
    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(startTime && { startTime: new Date(startTime) }),
        ...(endTime && { endTime: new Date(endTime) }),
        ...(location !== undefined && { location }),
        ...(type && { type }),
        ...(status && { status }),
        ...(isAllDay !== undefined && { isAllDay }),
        ...(isRecurring !== undefined && { isRecurring }),
        ...(recurringPattern !== undefined && { recurringPattern }),
        ...(priority && { priority }),
        ...(reminder !== undefined && { reminder }),
        ...(caseId !== undefined && { caseId }),
        ...(clientId !== undefined && { clientId }),
        ...(assignedToId && { assignedToId })
      },
      include: {
        case: true,
        client: true,
        createdBy: true,
        assignedTo: true
      }
    });

    res.json(schedule);
  } catch (error) {
    console.error('更新日程失敗:', error);
    res.status(500).json({ message: '更新日程失敗' });
  }
};

// 刪除日程
export const deleteSchedule = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查日程是否存在
    const existingSchedule = await prisma.schedule.findUnique({
      where: { id }
    });

    if (!existingSchedule) {
      return res.status(404).json({ message: '日程不存在' });
    }

    // 刪除日程
    await prisma.schedule.delete({
      where: { id }
    });

    res.json({ message: '日程刪除成功' });
  } catch (error) {
    console.error('刪除日程失敗:', error);
    res.status(500).json({ message: '刪除日程失敗' });
  }
};

// 獲取日程統計
export const getScheduleStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    // 獲取統計數據
    const [
      totalSchedules,
      todaySchedules,
      weekSchedules,
      typeStats,
      statusStats
    ] = await Promise.all([
      // 總日程數
      prisma.schedule.count(),
      
      // 今日日程
      prisma.schedule.count({
        where: {
          startTime: {
            gte: today,
            lt: tomorrow
          }
        }
      }),
      
      // 本週日程
      prisma.schedule.count({
        where: {
          startTime: {
            gte: weekStart,
            lt: weekEnd
          }
        }
      }),
      
      // 按類型統計
      prisma.schedule.groupBy({
        by: ['type'],
        _count: { type: true }
      }),
      
      // 按狀態統計
      prisma.schedule.groupBy({
        by: ['status'],
        _count: { status: true }
      })
    ]);

    res.json({
      totalSchedules,
      todaySchedules,
      weekSchedules,
      typeStats,
      statusStats
    });
  } catch (error) {
    console.error('獲取統計數據失敗:', error);
    res.status(500).json({ message: '獲取統計數據失敗' });
  }
}; 