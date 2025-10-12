// 暫時禁用請假管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 衝突檢測工具函數
interface ConflictItem {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  type: 'SCHEDULE' | 'ROOM_BOOKING' | 'LEAVE_REQUEST';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  description?: string;
}

// 時間重疊檢測
function hasTimeOverlap(
  start1: Date, 
  end1: Date, 
  start2: Date, 
  end2: Date
): boolean {
  return start1 < end2 && start2 < end1;
}

// 衝突檢測主函數
async function detectConflicts(
  userId: string,
  startDate: Date,
  endDate: Date,
  excludeId?: string
): Promise<ConflictItem[]> {
  const conflicts: ConflictItem[] = [];
  
  // 1. 檢查個人日程衝突
  const scheduleConflicts = await prisma.schedule.findMany({
    where: {
      OR: [
        { assignedToId: userId },
        { createdById: userId },
        { participants: { some: { id: userId } } }
      ],
      id: { not: excludeId },
      status: { in: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'] },
      AND: [
        {
          AND: [
            { startTime: { lte: startDate } },
            { endTime: { gt: startDate } }
          ]
        },
        {
          AND: [
            { startTime: { lt: endDate } },
            { endTime: { gte: endDate } }
          ]
        },
        {
          AND: [
            { startTime: { gte: startDate } },
            { endTime: { lte: endDate } }
          ]
        }
      ]
    },
    include: {
      case: { select: { name: true } },
      client: { select: { name: true } }
    }
  });

  conflicts.push(...scheduleConflicts.map(s => ({
    id: s.id,
    title: s.title,
    startTime: s.startTime,
    endTime: s.endTime,
    type: 'SCHEDULE' as const,
    priority: s.priority,
    description: `案件: ${s.case?.name || '無關聯案件'} | 客戶: ${s.client?.name || '無關聯客戶'}`
  })));

  // 2. 檢查會議室預約衝突
  const bookingConflicts = await prisma.roomBooking.findMany({
    where: {
      participants: { some: { id: userId } },
      id: { not: excludeId },
      status: { in: ['CONFIRMED', 'PENDING'] },
      OR: [
        {
          AND: [
            { startTime: { lte: startDate } },
            { endTime: { gt: startDate } }
          ]
        },
        {
          AND: [
            { startTime: { lt: endDate } },
            { endTime: { gte: endDate } }
          ]
        },
        {
          AND: [
            { startTime: { gte: startDate } },
            { endTime: { lte: endDate } }
          ]
        }
      ]
    },
    include: {
      room: { select: { name: true } },
      case: { select: { name: true } }
    }
  });

  conflicts.push(...bookingConflicts.map(b => ({
    id: b.id,
    title: b.title,
    startTime: b.startTime,
    endTime: b.endTime,
    type: 'ROOM_BOOKING' as const,
    priority: b.priority,
    description: `會議室: ${b.room.name} | 案件: ${b.case?.name || '無關聯案件'}`
  })));

  // 3. 檢查其他請假申請衝突
  const leaveConflicts = await prisma.leaveRequest.findMany({
    where: {
      userId,
      id: { not: excludeId },
      status: { in: ['PENDING', 'APPROVED'] },
      OR: [
        {
          AND: [
            { startDate: { lte: startDate } },
            { endDate: { gt: startDate } }
          ]
        },
        {
          AND: [
            { startDate: { lt: endDate } },
            { endDate: { gte: endDate } }
          ]
        },
        {
          AND: [
            { startDate: { gte: startDate } },
            { endDate: { lte: endDate } }
          ]
        }
      ]
    }
  });

  conflicts.push(...leaveConflicts.map(l => ({
    id: l.id,
    title: `${l.leaveType} 請假申請`,
    startTime: l.startDate,
    endTime: l.endDate,
    type: 'LEAVE_REQUEST' as const,
    priority: 'MEDIUM' as const,
    description: `請假原因: ${l.reason}`
  })));

  return conflicts;
}

// 創建請假申請
export const createLeaveRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason
    } = req.body;

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 驗證時間
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) {
      return res.status(400).json({ message: '開始時間必須早於結束時間' });
    }

    // 檢查是否為免審批用戶
    const exemption = await prisma.leaveApprovalExemption.findUnique({
      where: { userId }
    });

    // 檢測衝突
    const conflicts = await detectConflicts(userId, start, end);

    // 如果有衝突，返回衝突信息
    if (conflicts.length > 0) {
      return res.status(409).json({
        message: '檢測到時間衝突',
        conflicts,
        conflictCount: conflicts.length,
        canProceed: false
      });
    }

    // 創建請假申請
    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        userId,
        leaveType,
        startDate: start,
        endDate: end,
        totalDays,
        reason,
        status: exemption ? 'APPROVED' : 'PENDING',
        approvedById: exemption ? userId : null,
        approvedAt: exemption ? new Date() : null
      },
      include: {
        user: { select: { name: true } },
        approvedBy: { select: { name: true } }
      }
    });

    // 如果免審批，自動創建對應的 Schedule 記錄
    if (exemption) {
      await prisma.schedule.create({
        data: {
          title: `${leaveRequest.leaveType} 請假`,
          description: reason,
          startTime: start,
          endTime: end,
          type: 'LEAVE_REQUEST',
          status: 'CONFIRMED',
          isAllDay: true,
          priority: 'MEDIUM',
          assignedToId: userId,
          createdById: userId
        }
      });
    }

    res.status(201).json({
      message: exemption ? '請假申請已自動批准' : '請假申請已提交',
      leaveRequest
    });

  } catch (error) {
    console.error('創建請假申請失敗:', error);
    res.status(500).json({ message: '創建請假申請失敗' });
  }
};

// 獲取請假申請列表
export const getLeaveRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      leaveType,
      startDate,
      endDate,
      userId
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 構建查詢條件
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (leaveType) {
      where.leaveType = leaveType;
    }

    if (userId) {
      where.userId = userId;
    }

    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.startDate.lte = new Date(endDate as string);
      }
    }

    // 獲取總數
    const total = await prisma.leaveRequest.count({ where });

    // 獲取請假申請列表
    const leaveRequests = await prisma.leaveRequest.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, username: true } },
        approvedBy: { select: { id: true, name: true } }
      }
    });

    res.json({
      leaveRequests,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    });

  } catch (error) {
    console.error('獲取請假申請列表失敗:', error);
    res.status(500).json({ message: '獲取請假申請列表失敗' });
  }
};

// 獲取待審批的請假申請
export const getPendingLeaveRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    
    if (!adminId || req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以查看待審批申請' });
    }

    const leaveRequests = await prisma.leaveRequest.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, username: true } }
      }
    });

    res.json({ leaveRequests });

  } catch (error) {
    console.error('獲取待審批請假申請失敗:', error);
    res.status(500).json({ message: '獲取待審批請假申請失敗' });
  }
};

// 獲取單個請假申請
export const getLeaveRequestById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, username: true } },
        approvedBy: { select: { id: true, name: true } }
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: '請假申請不存在' });
    }

    res.json(leaveRequest);

  } catch (error) {
    console.error('獲取請假申請詳情失敗:', error);
    res.status(500).json({ message: '獲取請假申請詳情失敗' });
  }
};

// 管理員審批請假申請
export const approveLeaveRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { action, comment } = req.body; // action: 'approve' | 'reject'
    const adminId = req.user?.id;

    if (!adminId) {
      return res.status(401).json({ message: '管理員未認證' });
    }

    // 檢查管理員權限
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以審批' });
    }

    // 獲取請假申請詳情
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, username: true } }
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: '請假申請不存在' });
    }

    if (leaveRequest.status !== 'PENDING') {
      return res.status(400).json({ message: '該請假申請已經處理過了' });
    }

    // 如果是批准，先檢測衝突
    if (action === 'approve') {
      const conflicts = await detectConflicts(
        leaveRequest.userId,
        leaveRequest.startDate,
        leaveRequest.endDate,
        id // 排除當前請假申請
      );

      // 返回衝突信息供管理員參考
      if (conflicts.length > 0) {
        return res.status(409).json({
          message: '檢測到時間衝突，請管理員確認',
          leaveRequest,
          conflicts,
          conflictCount: conflicts.length,
          canProceed: true, // 管理員可以強制批准
          conflictDetails: {
            scheduleConflicts: conflicts.filter(c => c.type === 'SCHEDULE'),
            bookingConflicts: conflicts.filter(c => c.type === 'ROOM_BOOKING'),
            leaveConflicts: conflicts.filter(c => c.type === 'LEAVE_REQUEST')
          }
        });
      }
    }

    // 執行審批操作
    const updatedRequest = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: action === 'approve' ? 'APPROVED' : 'REJECTED',
        approvedById: adminId,
        approvedAt: new Date(),
        approvalComment: comment
      },
      include: {
        user: { select: { name: true } },
        approvedBy: { select: { name: true } }
      }
    });

    // 如果批准，創建對應的 Schedule 記錄
    if (action === 'approve') {
      await prisma.schedule.create({
        data: {
          title: `${leaveRequest.leaveType} 請假 - ${leaveRequest.user.name}`,
          description: leaveRequest.reason,
          startTime: leaveRequest.startDate,
          endTime: leaveRequest.endDate,
          type: 'LEAVE_REQUEST',
          status: 'CONFIRMED',
          isAllDay: true,
          priority: 'MEDIUM',
          assignedToId: leaveRequest.userId,
          createdById: adminId
        }
      });
    }

    res.json({
      message: action === 'approve' ? '請假申請已批准' : '請假申請已拒絕',
      leaveRequest: updatedRequest
    });

  } catch (error) {
    console.error('審批請假申請失敗:', error);
    res.status(500).json({ message: '審批請假申請失敗' });
  }
};

// 強制批准（即使有衝突）
export const forceApproveLeaveRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { comment, acknowledgeConflicts } = req.body;
    const adminId = req.user?.id;

    if (!adminId || req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { user: { select: { name: true } } }
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: '請假申請不存在' });
    }

    // 強制批准
    const updatedRequest = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById: adminId,
        approvedAt: new Date(),
        approvalComment: comment || '管理員強制批准（存在衝突）'
      },
      include: {
        user: { select: { name: true } },
        approvedBy: { select: { name: true } }
      }
    });

    // 創建 Schedule 記錄
    await prisma.schedule.create({
      data: {
        title: `${leaveRequest.leaveType} 請假 - ${leaveRequest.user.name} (衝突已確認)`,
        description: `${leaveRequest.reason}\n\n管理員備註: ${comment || '強制批准'}`,
        startTime: leaveRequest.startDate,
        endTime: leaveRequest.endDate,
        type: 'LEAVE_REQUEST',
        status: 'CONFIRMED',
        isAllDay: true,
        priority: 'HIGH', // 提高優先級提醒衝突
        assignedToId: leaveRequest.userId,
        createdById: adminId
      }
    });

    res.json({
      message: '請假申請已強制批准',
      leaveRequest: updatedRequest,
      conflictsAcknowledged: acknowledgeConflicts
    });

  } catch (error) {
    console.error('強制批准請假申請失敗:', error);
    res.status(500).json({ message: '強制批准請假申請失敗' });
  }
};

// 衝突檢測端點
export const checkConflicts = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { startDate, endDate, excludeId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const conflicts = await detectConflicts(
      userId, 
      new Date(startDate), 
      new Date(endDate), 
      excludeId
    );

    res.json({
      hasConflicts: conflicts.length > 0,
      conflicts,
      conflictCount: conflicts.length
    });

  } catch (error) {
    console.error('衝突檢測失敗:', error);
    res.status(500).json({ message: '衝突檢測失敗' });
  }
};

// 管理員專用的衝突檢測端點
export const checkConflictsForApproval = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { leaveRequestId } = req.params;
    const adminId = req.user?.id;

    if (!adminId || req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    // 獲取請假申請
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: leaveRequestId },
      include: { user: { select: { name: true } } }
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: '請假申請不存在' });
    }

    // 檢測衝突
    const conflicts = await detectConflicts(
      leaveRequest.userId,
      leaveRequest.startDate,
      leaveRequest.endDate,
      leaveRequestId
    );

    // 分類衝突
    const conflictSummary = {
      total: conflicts.length,
      scheduleConflicts: conflicts.filter(c => c.type === 'SCHEDULE'),
      bookingConflicts: conflicts.filter(c => c.type === 'ROOM_BOOKING'),
      leaveConflicts: conflicts.filter(c => c.type === 'LEAVE_REQUEST'),
      urgentConflicts: conflicts.filter(c => c.priority === 'URGENT'),
      highConflicts: conflicts.filter(c => c.priority === 'HIGH')
    };

    res.json({
      leaveRequest,
      conflicts,
      conflictSummary,
      hasConflicts: conflicts.length > 0,
      hasUrgentConflicts: conflictSummary.urgentConflicts.length > 0
    });

  } catch (error) {
    console.error('衝突檢測失敗:', error);
    res.status(500).json({ message: '衝突檢測失敗' });
  }
};

// 取消請假申請
export const cancelLeaveRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id }
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: '請假申請不存在' });
    }

    // 只能取消自己的申請
    if (leaveRequest.userId !== userId && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    // 只能取消待審批的申請
    if (leaveRequest.status !== 'PENDING') {
      return res.status(400).json({ message: '只能取消待審批的申請' });
    }

    const updatedRequest = await prisma.leaveRequest.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        user: { select: { name: true } }
      }
    });

    res.json({
      message: '請假申請已取消',
      leaveRequest: updatedRequest
    });

  } catch (error) {
    console.error('取消請假申請失敗:', error);
    res.status(500).json({ message: '取消請假申請失敗' });
  }
};

// 獲取請假統計
export const getLeaveStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, startDate, endDate } = req.query;
    const currentUserId = req.user?.id;

    if (!currentUserId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 構建查詢條件
    const where: any = {};
    
    if (userId) {
      where.userId = userId as string;
    } else if (req.user?.role !== 'ADMIN') {
      // 非管理員只能查看自己的統計
      where.userId = currentUserId;
    }

    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.startDate.lte = new Date(endDate as string);
      }
    }

    // 獲取統計數據
    const stats = await prisma.leaveRequest.groupBy({
      by: ['status', 'leaveType'],
      where,
      _count: {
        id: true
      }
    });

    // 獲取總天數統計
    const totalDays = await prisma.leaveRequest.aggregate({
      where: {
        ...where,
        status: 'APPROVED'
      },
      _sum: {
        totalDays: true
      }
    });

    res.json({
      stats,
      totalDays: totalDays._sum.totalDays || 0
    });

  } catch (error) {
    console.error('獲取請假統計失敗:', error);
    res.status(500).json({ message: '獲取請假統計失敗' });
  }
}; 

// 免審批用戶管理
export const getLeaveExemptions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 檢查管理員權限
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以查看免審批用戶' });
    }

    const exemptions = await prisma.leaveApprovalExemption.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ exemptions });
  } catch (error) {
    console.error('獲取免審批用戶列表失敗:', error);
    res.status(500).json({ message: '獲取免審批用戶列表失敗' });
  }
};

export const addLeaveExemption = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, reason } = req.body;
    const adminId = req.user?.id;

    if (!adminId) {
      return res.status(401).json({ message: '管理員未認證' });
    }

    // 檢查管理員權限
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以設置免審批用戶' });
    }

    // 檢查用戶是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: '用戶不存在' });
    }

    // 檢查是否已經是免審批用戶
    const existingExemption = await prisma.leaveApprovalExemption.findUnique({
      where: { userId }
    });

    if (existingExemption) {
      return res.status(400).json({ message: '該用戶已經是免審批用戶' });
    }

    // 創建免審批記錄
    const exemption = await prisma.leaveApprovalExemption.create({
      data: {
        userId,
        reason: reason || '管理員設置'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(201).json({
      message: '免審批用戶設置成功',
      exemption
    });

  } catch (error) {
    console.error('設置免審批用戶失敗:', error);
    res.status(500).json({ message: '設置免審批用戶失敗' });
  }
};

export const removeLeaveExemption = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const adminId = req.user?.id;

    if (!adminId) {
      return res.status(401).json({ message: '管理員未認證' });
    }

    // 檢查管理員權限
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足，只有管理員可以移除免審批用戶' });
    }

    // 檢查免審批記錄是否存在
    const exemption = await prisma.leaveApprovalExemption.findUnique({
      where: { userId }
    });

    if (!exemption) {
      return res.status(404).json({ message: '該用戶不是免審批用戶' });
    }

    // 刪除免審批記錄
    await prisma.leaveApprovalExemption.delete({
      where: { userId }
    });

    res.json({ message: '免審批用戶移除成功' });

  } catch (error) {
    console.error('移除免審批用戶失敗:', error);
    res.status(500).json({ message: '移除免審批用戶失敗' });
  }
};

export const checkLeaveExemption = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const exemption = await prisma.leaveApprovalExemption.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    res.json({
      isExempt: !!exemption,
      exemption: exemption || null
    });

  } catch (error) {
    console.error('檢查免審批狀態失敗:', error);
    res.status(500).json({ message: '檢查免審批狀態失敗' });
  }
}; 
*/

export default {}; 