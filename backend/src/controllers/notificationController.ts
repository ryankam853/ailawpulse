// 暫時禁用通知管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';

// 創建通知
export const createNotification = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const {
      title,
      content,
      type = 'SYSTEM_EVENT',
      priority = 'NORMAL',
      recipientId,
      metadata,
      expiresAt
    } = req.body;

    // 驗證必填字段
    if (!title || !content) {
      return res.status(400).json({ error: '標題和內容為必填項' });
    }

    // 創建通知
    const notification = await prisma.notification.create({
      data: {
        title,
        content,
        type,
        priority,
        status: 'PENDING',
        senderId: userId,
        recipientId,
        metadata,
        expiresAt: expiresAt ? new Date(expiresAt) : null
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        recipient: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: LogAction.CREATE,
      module: LogModule.NOTIFICATION,
      description: `創建通知: ${title}`,
      targetId: notification.id
    });

    res.status(201).json({
      message: '通知創建成功',
      notification
    });
  } catch (error) {
    console.error('創建通知錯誤:', error);
    res.status(500).json({ error: '創建通知失敗' });
  }
};

// 獲取通知列表
export const getNotifications = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const {
      page = 1,
      limit = 10,
      type,
      priority,
      status,
      isRead,
      search,
      recipientId
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 構建查詢條件
    let where: any = {
      OR: [
        { recipientId: userId },
        { senderId: userId },
        { recipientId: null } // 系統通知
      ]
    };

    if (type) {
      where.type = type;
    }

    if (priority) {
      where.priority = priority;
    }

    if (status) {
      where.status = status;
    }

    if (isRead !== undefined) {
      where.isRead = isRead === 'true';
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { content: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (recipientId) {
      where.recipientId = recipientId;
    }

    // 獲取通知列表
    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'desc' }
        ],
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          recipient: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        }
      }),
      prisma.notification.count({ where })
    ]);

    res.json({
      notifications,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('獲取通知列表錯誤:', error);
    res.status(500).json({ error: '獲取通知列表失敗' });
  }
};

// 獲取單個通知
export const getNotificationById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const { id } = req.params;

    const notification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { recipientId: userId },
          { senderId: userId },
          { recipientId: null }
        ]
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        recipient: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    if (!notification) {
      return res.status(404).json({ error: '通知不存在' });
    }

    res.json({ notification });
  } catch (error) {
    console.error('獲取通知詳情錯誤:', error);
    res.status(500).json({ error: '獲取通知詳情失敗' });
  }
};

// 更新通知
export const updateNotification = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const { id } = req.params;
    const updateData = req.body;

    // 檢查通知是否存在且用戶有權限修改
    const existingNotification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { senderId: userId },
          { recipientId: userId }
        ]
      }
    });

    if (!existingNotification) {
      return res.status(404).json({ error: '通知不存在或無權限修改' });
    }

    // 更新通知
    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: updateData,
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        recipient: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: LogAction.UPDATE,
      module: LogModule.NOTIFICATION,
      description: `更新通知: ${updatedNotification.title}`,
      targetId: id
    });

    res.json({
      message: '通知更新成功',
      notification: updatedNotification
    });
  } catch (error) {
    console.error('更新通知錯誤:', error);
    res.status(500).json({ error: '更新通知失敗' });
  }
};

// 刪除通知
export const deleteNotification = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const { id } = req.params;

    // 檢查通知是否存在且用戶有權限刪除
    const existingNotification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { senderId: userId },
          { recipientId: userId }
        ]
      }
    });

    if (!existingNotification) {
      return res.status(404).json({ error: '通知不存在或無權限刪除' });
    }

    // 刪除通知
    await prisma.notification.delete({
      where: { id }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: LogAction.DELETE,
      module: LogModule.NOTIFICATION,
      description: `刪除通知: ${existingNotification.title}`,
      targetId: id
    });

    res.json({ message: '通知刪除成功' });
  } catch (error) {
    console.error('刪除通知錯誤:', error);
    res.status(500).json({ error: '刪除通知失敗' });
  }
};

// 標記通知為已讀
export const markAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const { id } = req.params;

    // 檢查通知是否存在且用戶是接收者
    const notification = await prisma.notification.findFirst({
      where: {
        id,
        recipientId: userId
      }
    });

    if (!notification) {
      return res.status(404).json({ error: '通知不存在或無權限標記' });
    }

    // 標記為已讀
    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
        status: 'READ'
      }
    });

    res.json({
      message: '通知已標記為已讀',
      notification: updatedNotification
    });
  } catch (error) {
    console.error('標記通知為已讀錯誤:', error);
    res.status(500).json({ error: '標記通知為已讀失敗' });
  }
};

// 標記所有通知為已讀
export const markAllAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    // 批量更新所有未讀通知
    const result = await prisma.notification.updateMany({
      where: {
        recipientId: userId,
        isRead: false
      },
      data: {
        isRead: true,
        readAt: new Date(),
        status: 'READ'
      }
    });

    res.json({
      message: `已標記 ${result.count} 條通知為已讀`,
      updatedCount: result.count
    });
  } catch (error) {
    console.error('標記所有通知為已讀錯誤:', error);
    res.status(500).json({ error: '標記所有通知為已讀失敗' });
  }
};

// 獲取未讀通知數量
export const getUnreadCount = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const count = await prisma.notification.count({
      where: {
        OR: [
          { recipientId: userId },
          { recipientId: null } // 系統通知
        ],
        isRead: false
      }
    });

    res.json({ unreadCount: count });
  } catch (error) {
    console.error('獲取未讀通知數量錯誤:', error);
    res.status(500).json({ error: '獲取未讀通知數量失敗' });
  }
};

// 發送通知
export const sendNotification = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const {
      title,
      content,
      type = 'SYSTEM_EVENT',
      priority = 'NORMAL',
      recipientIds, // 可以是數組或單個ID
      metadata,
      expiresAt
    } = req.body;

    // 驗證必填字段
    if (!title || !content) {
      return res.status(400).json({ error: '標題和內容為必填項' });
    }

    if (!recipientIds || (Array.isArray(recipientIds) && recipientIds.length === 0)) {
      return res.status(400).json({ error: '接收者為必填項' });
    }

    // 轉換為數組
    const recipients = Array.isArray(recipientIds) ? recipientIds : [recipientIds];

    // 批量創建通知
    const notifications = await Promise.all(
      recipients.map(recipientId =>
        prisma.notification.create({
          data: {
            title,
            content,
            type,
            priority,
            status: 'SENT',
            senderId: userId,
            recipientId,
            metadata,
            expiresAt: expiresAt ? new Date(expiresAt) : null
          }
        })
      )
    );

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: LogAction.CREATE,
      module: LogModule.NOTIFICATION,
      description: `發送通知給 ${recipients.length} 個用戶: ${title}`,
      targetId: notifications[0]?.id
    });

    res.json({
      message: `成功發送 ${notifications.length} 條通知`,
      notifications
    });
  } catch (error) {
    console.error('發送通知錯誤:', error);
    res.status(500).json({ error: '發送通知失敗' });
  }
};

// 獲取通知統計
export const getNotificationStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const { period = '7d' } = req.query;

    // 計算時間範圍
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case '1d':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // 獲取統計數據
    const [
      totalCount,
      unreadCount,
      typeStats,
      priorityStats,
      dailyStats
    ] = await Promise.all([
      // 總通知數量
      prisma.notification.count({
        where: {
          OR: [
            { recipientId: userId },
            { recipientId: null }
          ],
          createdAt: { gte: startDate }
        }
      }),
      // 未讀通知數量
      prisma.notification.count({
        where: {
          OR: [
            { recipientId: userId },
            { recipientId: null }
          ],
          isRead: false,
          createdAt: { gte: startDate }
        }
      }),
      // 按類型統計
      prisma.notification.groupBy({
        by: ['type'],
        where: {
          OR: [
            { recipientId: userId },
            { recipientId: null }
          ],
          createdAt: { gte: startDate }
        },
        _count: true
      }),
      // 按優先級統計
      prisma.notification.groupBy({
        by: ['priority'],
        where: {
          OR: [
            { recipientId: userId },
            { recipientId: null }
          ],
          createdAt: { gte: startDate }
        },
        _count: true
      }),
      // 按日期統計
      prisma.$queryRaw`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM "Notification"
        WHERE (recipient_id = ${userId} OR recipient_id IS NULL)
          AND created_at >= ${startDate}
        GROUP BY DATE(created_at)
        ORDER BY date DESC
        LIMIT 7
      `
    ]);

    res.json({
      stats: {
        totalCount,
        unreadCount,
        typeStats: typeStats.map(item => ({
          type: item.type,
          count: item._count
        })),
        priorityStats: priorityStats.map(item => ({
          priority: item.priority,
          count: item._count
        })),
        dailyStats
      }
    });
  } catch (error) {
    console.error('獲取通知統計錯誤:', error);
    res.status(500).json({ error: '獲取通知統計失敗' });
  }
};
*/

export default {};
