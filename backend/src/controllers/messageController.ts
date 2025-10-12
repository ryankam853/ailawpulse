// 暫時禁用消息管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取消息列表
export const getMessages = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const {
      page = 1,
      limit = 10,
      status,
      type,
      priority,
      search,
      isPublic,
      isUrgent,
      isPinned
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 構建查詢條件
    let where: any = {
      OR: [
        { receiverId: userId },
        { senderId: userId },
        { isPublic: true }
      ]
    };

    // 特殊處理：當查詢未讀消息時，嚴格遵循邏輯：
    // 1. 首先判斷消息接收者是否為用戶本人
    // 2. 若是，再判斷消息狀態是否為未讀
    // 3. 排除用戶發送的消息（因為對發送者來說不應該是未讀）
    // 4. 對於公開消息，也要排除發送者自己發布的消息
    if (status === 'UNREAD') {
      where = {
        OR: [
          { receiverId: userId },  // 用戶作為接收者的消息
          { 
            isPublic: true,        // 公開消息
            NOT: { senderId: userId }  // 但不是發送者自己發布的
          }
        ],
        status: 'UNREAD'  // 狀態必須是未讀
      };
    } else if (status) {
      // 只有在非未讀查詢時才設置狀態條件
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    if (priority) {
      where.priority = priority;
    }

    if (isPublic !== undefined) {
      where.isPublic = isPublic === 'true';
    }

    if (isUrgent !== undefined) {
      where.isUrgent = isUrgent === 'true';
    }

    if (isPinned !== undefined) {
      where.isPinned = isPinned === 'true';
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { content: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          receiver: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        },
        orderBy: [
          { isPinned: 'desc' },
          { isUrgent: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limitNum
      }),
      prisma.message.count({ where })
    ]);

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: 'VIEW',
      module: 'MESSAGE',
      description: '查看消息列表',
      details: { filters: req.query }
    });

    res.json({
      messages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('獲取消息列表錯誤:', error);
    res.status(500).json({ error: '獲取消息列表失敗' });
  }
};

// 獲取單個消息詳情
export const getMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const message = await prisma.message.findFirst({
      where: {
        id,
        OR: [
          { receiverId: userId },
          { senderId: userId },
          { isPublic: true }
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
        receiver: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    if (!message) {
      return res.status(404).json({ error: '消息不存在' });
    }

    // 如果是接收者且消息未讀，標記為已讀
    if (message.receiverId === userId && message.status === 'UNREAD') {
      await prisma.message.update({
        where: { id },
        data: {
          status: 'READ',
          readAt: new Date()
        }
      });

      // 記錄活動日誌
      await createActivityLog({
        userId,
        action: 'UPDATE',
        module: 'MESSAGE',
        description: '標記消息為已讀',
        details: { messageId: id }
      });
    }

    res.json(message);
  } catch (error) {
    console.error('獲取消息詳情錯誤:', error);
    res.status(500).json({ error: '獲取消息詳情失敗' });
  }
};

// 創建新消息
export const createMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const {
      title,
      content,
      type = 'INTERNAL',
      priority = 'NORMAL',
      receiverId,
      isPublic = false,
      isUrgent = false,
      isPinned = false
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: '標題和內容不能為空' });
    }

    // 驗證接收者是否存在
    if (receiverId) {
      const receiver = await prisma.user.findUnique({
        where: { id: receiverId }
      });
      if (!receiver) {
        return res.status(400).json({ error: '接收者不存在' });
      }
    }

    const message = await prisma.message.create({
      data: {
        title,
        content,
        type,
        priority,
        senderId: userId,
        receiverId,
        isPublic,
        isUrgent,
        isPinned
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        receiver: {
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
      action: 'CREATE',
      module: 'MESSAGE',
      description: '創建新消息',
      details: { messageId: message.id, title, type }
    });

    // 返回創建的消息
    res.status(201).json(message);
  } catch (error) {
    console.error('創建消息錯誤:', error);
    res.status(500).json({ error: '創建消息失敗' });
  }
};

// 更新消息
export const updateMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    // 檢查消息是否存在且用戶有權限編輯
    const existingMessage = await prisma.message.findFirst({
      where: {
        id,
        senderId: userId
      }
    });

    if (!existingMessage) {
      return res.status(404).json({ error: '消息不存在或無權限編輯' });
    }

    const {
      title,
      content,
      type,
      priority,
      receiverId,
      isPublic,
      isUrgent,
      isPinned
    } = req.body;

    // 驗證接收者是否存在
    if (receiverId) {
      const receiver = await prisma.user.findUnique({
        where: { id: receiverId }
      });
      if (!receiver) {
        return res.status(400).json({ error: '接收者不存在' });
      }
    }

    const message = await prisma.message.update({
      where: { id },
      data: {
        title,
        content,
        type,
        priority,
        receiverId,
        isPublic,
        isUrgent,
        isPinned
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        receiver: {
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
      action: 'UPDATE',
      module: 'MESSAGE',
      description: '更新消息',
      details: { messageId: id, title: message.title }
    });

    res.json(message);
  } catch (error) {
    console.error('更新消息錯誤:', error);
    res.status(500).json({ error: '更新消息失敗' });
  }
};

// 刪除消息
export const deleteMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    // 檢查消息是否存在且用戶有權限刪除
    const existingMessage = await prisma.message.findFirst({
      where: {
        id,
        OR: [
          { senderId: userId },
          { receiverId: userId }
        ]
      }
    });

    if (!existingMessage) {
      return res.status(404).json({ error: '消息不存在或無權限刪除' });
    }

    await prisma.message.delete({
      where: { id }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: 'DELETE',
      module: 'MESSAGE',
      description: '刪除消息',
      details: { messageId: id }
    });

    res.json({ message: '消息刪除成功' });
  } catch (error) {
    console.error('刪除消息錯誤:', error);
    res.status(500).json({ error: '刪除消息失敗' });
  }
};

// 標記消息為已讀
export const markAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const message = await prisma.message.findFirst({
      where: {
        id,
        receiverId: userId
      }
    });

    if (!message) {
      return res.status(404).json({ error: '消息不存在' });
    }

    const updatedMessage = await prisma.message.update({
      where: { id },
      data: {
        status: 'READ',
        readAt: new Date()
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        receiver: {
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
      action: 'UPDATE',
      module: 'MESSAGE',
      description: '標記消息為已讀',
      details: { messageId: id }
    });

    res.json(updatedMessage);
  } catch (error) {
    console.error('標記消息為已讀錯誤:', error);
    res.status(500).json({ error: '標記消息為已讀失敗' });
  }
};

// 標記消息為已歸檔
export const markAsArchived = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const message = await prisma.message.findFirst({
      where: {
        id,
        OR: [
          { receiverId: userId },
          { senderId: userId }
        ]
      }
    });

    if (!message) {
      return res.status(404).json({ error: '消息不存在' });
    }

    const updatedMessage = await prisma.message.update({
      where: { id },
      data: {
        status: 'ARCHIVED'
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        receiver: {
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
      action: 'UPDATE',
      module: 'MESSAGE',
      description: '標記消息為已歸檔',
      details: { messageId: id }
    });

    res.json(updatedMessage);
  } catch (error) {
    console.error('標記消息為已歸檔錯誤:', error);
    res.status(500).json({ error: '標記消息為已歸檔失敗' });
  }
};

// 獲取未讀消息數量
export const getUnreadCount = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const count = await prisma.message.count({
      where: {
        OR: [
          { receiverId: userId },
          { 
            isPublic: true,
            NOT: { senderId: userId }  // 排除發送者自己發布的公開消息
          }
        ],
        status: 'UNREAD'
      }
    });

    res.json({ unreadCount: count });
  } catch (error) {
    console.error('獲取未讀消息數量錯誤:', error);
    res.status(500).json({ error: '獲取未讀消息數量失敗' });
  }
};

// 獲取消息統計
export const getMessageStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    const [total, unread, urgent, pinned] = await Promise.all([
      prisma.message.count({
        where: {
          OR: [
            { receiverId: userId },
            { senderId: userId },
            { isPublic: true }
          ]
        }
      }),
      prisma.message.count({
        where: {
          OR: [
            { receiverId: userId },
            { 
              isPublic: true,
              NOT: { senderId: userId }  // 排除發送者自己發布的公開消息
            }
          ],
          status: 'UNREAD'
        }
      }),
      prisma.message.count({
        where: {
          OR: [
            { receiverId: userId },
            { senderId: userId },
            { isPublic: true }
          ],
          isUrgent: true
        }
      }),
      prisma.message.count({
        where: {
          OR: [
            { receiverId: userId },
            { senderId: userId },
            { isPublic: true }
          ],
          isPinned: true
        }
      })
    ]);

    res.json({
      total,
      unread,
      urgent,
      pinned
    });
  } catch (error) {
    console.error('獲取消息統計錯誤:', error);
    res.status(500).json({ error: '獲取消息統計失敗' });
  }
};

// 批量標記為已讀
export const batchMarkAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { messageIds } = req.body;

    if (!userId) {
      return res.status(401).json({ error: '未授權訪問' });
    }

    if (!messageIds || !Array.isArray(messageIds)) {
      return res.status(400).json({ error: '消息ID列表不能為空' });
    }

    await prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        receiverId: userId
      },
      data: {
        status: 'READ',
        readAt: new Date()
      }
    });

    // 記錄活動日誌
    await createActivityLog({
      userId,
      action: 'UPDATE',
      module: 'MESSAGE',
      description: '批量標記消息為已讀',
      details: { messageIds }
    });

    res.json({ message: '批量標記成功' });
  } catch (error) {
    console.error('批量標記為已讀錯誤:', error);
    res.status(500).json({ error: '批量標記為已讀失敗' });
  }
};
*/

export default {}; 