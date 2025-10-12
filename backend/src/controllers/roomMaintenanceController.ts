// 暫時禁用會議室維護功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';


// 創建會議室維護記錄
export const createRoomMaintenance = async (req: Request, res: Response) => {
  try {
    const {
      roomId,
      maintenanceType,
      title,
      description,
      startDate,
      endDate,
      status,
      cost,
      contractor,
      contactInfo,
      notes,
      createdById
    } = req.body;

    // 檢查會議室是否存在
    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ message: '會議室不存在' });
    }

    // 檢查時間衝突
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return res.status(400).json({ message: '開始時間必須早於結束時間' });
    }

    // 檢查是否有時間衝突的維護記錄
    const conflictingMaintenance = await prisma.roomMaintenance.findMany({
      where: {
        roomId,
        status: {
          in: ['SCHEDULED', 'IN_PROGRESS']
        },
        OR: [
          {
            AND: [
              { startDate: { lte: start } },
              { endDate: { gt: start } }
            ]
          },
          {
            AND: [
              { startDate: { lt: end } },
              { endDate: { gte: end } }
            ]
          },
          {
            AND: [
              { startDate: { gte: start } },
              { endDate: { lte: end } }
            ]
          }
        ]
      }
    });

    if (conflictingMaintenance.length > 0) {
      return res.status(400).json({ message: '該時間段已有維護安排' });
    }

    // 檢查是否有時間衝突的預約
    const conflictingBookings = await prisma.roomBooking.findMany({
      where: {
        roomId,
        status: {
          in: ['CONFIRMED', 'PENDING']
        },
        OR: [
          {
            AND: [
              { startTime: { lte: start } },
              { endTime: { gt: start } }
            ]
          },
          {
            AND: [
              { startTime: { lt: end } },
              { endTime: { gte: end } }
            ]
          },
          {
            AND: [
              { startTime: { gte: start } },
              { endTime: { lte: end } }
            ]
          }
        ]
      }
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({ message: '該時間段已有預約安排，無法安排維護' });
    }

    const newMaintenance = await prisma.roomMaintenance.create({
      data: {
        roomId,
        maintenanceType,
        title,
        description,
        startDate,
        endDate,
        status,
        cost,
        contractor,
        contactInfo,
        notes,
        createdById
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            location: true
          }
        },
        createdBy: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // 如果維護狀態為進行中，將會議室狀態設為維護中
    if (status === 'IN_PROGRESS') {
      await prisma.room.update({
        where: { id: roomId },
        data: { status: 'MAINTENANCE' }
      });
    }

    res.status(201).json(newMaintenance);
  } catch (error) {
    console.error('創建會議室維護記錄失敗:', error);
    res.status(500).json({ message: '創建會議室維護記錄失敗' });
  }
};

// 獲取會議室維護列表
export const getRoomMaintenance = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      roomId, 
      maintenanceType, 
      status, 
      startDate, 
      endDate 
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } },
        { contractor: { contains: search as string } }
      ];
    }

    if (roomId) {
      where.roomId = roomId;
    }

    if (maintenanceType) {
      where.maintenanceType = maintenanceType;
    }

    if (status) {
      where.status = status;
    }

    if (startDate && endDate) {
      where.startDate = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [maintenance, total] = await Promise.all([
      prisma.roomMaintenance.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { startDate: 'desc' },
        include: {
          room: {
            select: {
              id: true,
              name: true,
              location: true
            }
          },
          createdBy: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }),
      prisma.roomMaintenance.count({ where })
    ]);

    res.json({
      maintenance,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    console.error('獲取會議室維護列表失敗:', error);
    res.status(500).json({ message: '獲取會議室維護列表失敗' });
  }
};

// 獲取會議室維護詳情
export const getRoomMaintenanceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const maintenance = await prisma.roomMaintenance.findUnique({
      where: { id },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            location: true,
            capacity: true
          }
        },
        createdBy: {
          select: {
            id: true,
            name: true
          }
        },
        updatedBy: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!maintenance) {
      return res.status(404).json({ message: '維護記錄不存在' });
    }

    res.json(maintenance);
  } catch (error) {
    console.error('獲取會議室維護詳情失敗:', error);
    res.status(500).json({ message: '獲取會議室維護詳情失敗' });
  }
};

// 更新會議室維護記錄
export const updateRoomMaintenance = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      roomId,
      maintenanceType,
      title,
      description,
      startDate,
      endDate,
      status,
      cost,
      contractor,
      contactInfo,
      notes,
      updatedById
    } = req.body;

    // 檢查維護記錄是否存在
    const existingMaintenance = await prisma.roomMaintenance.findUnique({
      where: { id }
    });

    if (!existingMaintenance) {
      return res.status(404).json({ message: '維護記錄不存在' });
    }

    // 檢查會議室是否存在（如果更改會議室）
    if (roomId && roomId !== existingMaintenance.roomId) {
      const room = await prisma.room.findUnique({
        where: { id: roomId }
      });

      if (!room) {
        return res.status(404).json({ message: '會議室不存在' });
      }
    }

    // 檢查時間衝突（如果更改時間）
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (start >= end) {
        return res.status(400).json({ message: '開始時間必須早於結束時間' });
      }

      // 檢查是否有時間衝突的維護記錄（排除自己）
      const conflictingMaintenance = await prisma.roomMaintenance.findMany({
        where: {
          roomId: roomId || existingMaintenance.roomId,
          id: { not: id },
          status: {
            in: ['SCHEDULED', 'IN_PROGRESS']
          },
          OR: [
            {
              AND: [
                { startDate: { lte: start } },
                { endDate: { gt: start } }
              ]
            },
            {
              AND: [
                { startDate: { lt: end } },
                { endDate: { gte: end } }
              ]
            },
            {
              AND: [
                { startDate: { gte: start } },
                { endDate: { lte: end } }
              ]
            }
          ]
        }
      });

      if (conflictingMaintenance.length > 0) {
        return res.status(400).json({ message: '該時間段已有維護安排' });
      }

      // 檢查是否有時間衝突的預約
      const conflictingBookings = await prisma.roomBooking.findMany({
        where: {
          roomId: roomId || existingMaintenance.roomId,
          status: {
            in: ['CONFIRMED', 'PENDING']
          },
          OR: [
            {
              AND: [
                { startTime: { lte: start } },
                { endTime: { gt: start } }
              ]
            },
            {
              AND: [
                { startTime: { lt: end } },
                { endTime: { gte: end } }
              ]
            },
            {
              AND: [
                { startTime: { gte: start } },
                { endTime: { lte: end } }
              ]
            }
          ]
        }
      });

      if (conflictingBookings.length > 0) {
        return res.status(400).json({ message: '該時間段已有預約安排，無法安排維護' });
      }
    }

    const updatedMaintenance = await prisma.roomMaintenance.update({
      where: { id },
      data: {
        roomId,
        maintenanceType,
        title,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        status,
        cost,
        contractor,
        contactInfo,
        notes,
        updatedById
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            location: true
          }
        },
        createdBy: {
          select: {
            id: true,
            name: true
          }
        },
        updatedBy: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // 更新會議室狀態
    if (status === 'IN_PROGRESS') {
      await prisma.room.update({
        where: { id: roomId || existingMaintenance.roomId },
        data: { status: 'MAINTENANCE' }
      });
    } else if (status === 'COMPLETED' || status === 'CANCELLED') {
      // 檢查是否還有其他進行中的維護
      const activeMaintenance = await prisma.roomMaintenance.findFirst({
        where: {
          roomId: roomId || existingMaintenance.roomId,
          status: 'IN_PROGRESS'
        }
      });

      if (!activeMaintenance) {
        await prisma.room.update({
          where: { id: roomId || existingMaintenance.roomId },
          data: { status: 'ACTIVE' }
        });
      }
    }

    res.json(updatedMaintenance);
  } catch (error) {
    console.error('更新會議室維護記錄失敗:', error);
    res.status(500).json({ message: '更新會議室維護記錄失敗' });
  }
};

// 刪除會議室維護記錄
export const deleteRoomMaintenance = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const maintenance = await prisma.roomMaintenance.findUnique({
      where: { id }
    });

    if (!maintenance) {
      return res.status(404).json({ message: '維護記錄不存在' });
    }

    // 檢查是否可以刪除
    if (maintenance.status === 'IN_PROGRESS') {
      return res.status(400).json({ message: '無法刪除進行中的維護記錄' });
    }

    await prisma.roomMaintenance.delete({
      where: { id }
    });

    res.json({ message: '維護記錄刪除成功' });
  } catch (error) {
    console.error('刪除會議室維護記錄失敗:', error);
    res.status(500).json({ message: '刪除會議室維護記錄失敗' });
  }
};

// 獲取會議室維護統計
export const getRoomMaintenanceStats = async (req: Request, res: Response) => {
  try {
    const { roomId, startDate, endDate } = req.query;

    const where: any = {};

    if (roomId) {
      where.roomId = roomId;
    }

    if (startDate && endDate) {
      where.startDate = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [totalMaintenance, completedMaintenance, inProgressMaintenance, totalCost] = await Promise.all([
      prisma.roomMaintenance.count({ where }),
      prisma.roomMaintenance.count({ 
        where: { ...where, status: 'COMPLETED' } 
      }),
      prisma.roomMaintenance.count({ 
        where: { ...where, status: 'IN_PROGRESS' } 
      }),
      prisma.roomMaintenance.aggregate({
        where: { ...where, cost: { not: null } },
        _sum: { cost: true }
      })
    ]);

    res.json({
      totalMaintenance,
      completedMaintenance,
      inProgressMaintenance,
      totalCost: totalCost._sum.cost || 0,
      completionRate: totalMaintenance > 0 ? (completedMaintenance / totalMaintenance) * 100 : 0
    });
  } catch (error) {
    console.error('獲取會議室維護統計失敗:', error);
    res.status(500).json({ message: '獲取會議室維護統計失敗' });
  }
}; 
*/

export default {}; 