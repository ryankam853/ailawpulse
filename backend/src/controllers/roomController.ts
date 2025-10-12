// 暫時禁用會議室管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 創建會議室
export const createRoom = async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      capacity,
      roomType,
      status,
      location,
      floor,
      building,
      equipment,
      amenities,
      hourlyRate,
      isBookable,
      isActive,
      createdById
    } = req.body;

    // 檢查會議室名稱是否已存在
    const existingRoom = await prisma.room.findUnique({
      where: { name }
    });

    if (existingRoom) {
      return res.status(400).json({ message: '會議室名稱已存在' });
    }

    const newRoom = await prisma.room.create({
      data: {
        name,
        description,
        capacity,
        roomType,
        status,
        location,
        floor,
        building,
        equipment: equipment || [],
        amenities: amenities || [],
        hourlyRate,
        isBookable,
        isActive,
        createdById
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.status(201).json(newRoom);
  } catch (error) {
    console.error('創建會議室失敗:', error);
    res.status(500).json({ message: '創建會議室失敗' });
  }
};

// 獲取會議室列表
export const getRooms = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, roomType, status, isActive } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { description: { contains: search as string } },
        { location: { contains: search as string } }
      ];
    }

    if (roomType) {
      where.roomType = roomType;
    }

    if (status) {
      where.status = status;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { name: 'asc' },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              bookings: true
            }
          }
        }
      }),
      prisma.room.count({ where })
    ]);

    res.json({
      rooms,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    console.error('獲取會議室列表失敗:', error);
    res.status(500).json({ message: '獲取會議室列表失敗' });
  }
};

// 獲取會議室詳情
export const getRoomById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({
      where: { id },
      include: {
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
        },
        bookings: {
          include: {
            createdBy: {
              select: {
                id: true,
                name: true
              }
            },
            participants: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: { startTime: 'desc' },
          take: 10
        },
        maintenance: {
          include: {
            createdBy: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: { startDate: 'desc' },
          take: 5
        }
      }
    });

    if (!room) {
      return res.status(404).json({ message: '會議室不存在' });
    }

    res.json(room);
  } catch (error) {
    console.error('獲取會議室詳情失敗:', error);
    res.status(500).json({ message: '獲取會議室詳情失敗' });
  }
};

// 更新會議室
export const updateRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      capacity,
      roomType,
      status,
      location,
      floor,
      building,
      equipment,
      amenities,
      hourlyRate,
      isBookable,
      isActive,
      updatedById
    } = req.body;

    // 檢查會議室是否存在
    const existingRoom = await prisma.room.findUnique({
      where: { id }
    });

    if (!existingRoom) {
      return res.status(404).json({ message: '會議室不存在' });
    }

    // 檢查名稱是否重複（排除自己）
    if (name && name !== existingRoom.name) {
      const nameExists = await prisma.room.findFirst({
        where: {
          name,
          id: { not: id }
        }
      });

      if (nameExists) {
        return res.status(400).json({ message: '會議室名稱已存在' });
      }
    }

    const updatedRoom = await prisma.room.update({
      where: { id },
      data: {
        name,
        description,
        capacity,
        roomType,
        status,
        location,
        floor,
        building,
        equipment,
        amenities,
        hourlyRate,
        isBookable,
        isActive,
        updatedById
      },
      include: {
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

    res.json(updatedRoom);
  } catch (error) {
    console.error('更新會議室失敗:', error);
    res.status(500).json({ message: '更新會議室失敗' });
  }
};

// 刪除會議室
export const deleteRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查會議室是否存在
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            bookings: true,
            maintenance: true
          }
        }
      }
    });

    if (!room) {
      return res.status(404).json({ message: '會議室不存在' });
    }

    // 檢查是否有相關的預約或維護記錄
    if (room._count.bookings > 0 || room._count.maintenance > 0) {
      return res.status(400).json({ 
        message: '無法刪除會議室，存在相關的預約或維護記錄' 
      });
    }

    await prisma.room.delete({
      where: { id }
    });

    res.json({ message: '會議室刪除成功' });
  } catch (error) {
    console.error('刪除會議室失敗:', error);
    res.status(500).json({ message: '刪除會議室失敗' });
  }
};

// 獲取可用會議室
export const getAvailableRooms = async (req: Request, res: Response) => {
  try {
    const { startTime, endTime, capacity, roomType } = req.query;

    if (!startTime || !endTime) {
      return res.status(400).json({ message: '請提供開始和結束時間' });
    }

    const start = new Date(startTime as string);
    const end = new Date(endTime as string);

    // 構建查詢條件
    const where: any = {
      isActive: true,
      isBookable: true,
      status: 'ACTIVE'
    };

    if (capacity) {
      where.capacity = {
        gte: parseInt(capacity as string)
      };
    }

    if (roomType) {
      where.roomType = roomType;
    }

    // 查找在指定時間段內沒有衝突預約的會議室
    const availableRooms = await prisma.room.findMany({
      where,
      include: {
        bookings: {
          where: {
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
            ],
            status: {
              in: ['CONFIRMED', 'PENDING']
            }
          }
        }
      }
    });

    // 過濾掉有衝突預約的會議室
    const trulyAvailableRooms = availableRooms.filter(room => room.bookings.length === 0);

    res.json(trulyAvailableRooms);
  } catch (error) {
    console.error('獲取可用會議室失敗:', error);
    res.status(500).json({ message: '獲取可用會議室失敗' });
  }
}; 
*/

export default {}; 