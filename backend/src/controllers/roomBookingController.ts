// 暫時禁用會議室預訂功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 創建會議室預約
export const createRoomBooking = async (req: Request, res: Response) => {
  try {
    const {
      roomId,
      title,
      description,
      startTime,
      endTime,
      bookingType,
      status,
      priority,
      attendees,
      externalAttendees,
      notes,
      caseId,
      clientId,
      createdById,
      participants
    } = req.body;

    // 檢查會議室是否存在且可用
    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ message: '會議室不存在' });
    }

    if (!room.isActive || !room.isBookable || room.status !== 'ACTIVE') {
      return res.status(400).json({ message: '會議室不可預約' });
    }

    // 檢查時間衝突
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      return res.status(400).json({ message: '開始時間必須早於結束時間' });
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
      return res.status(400).json({ message: '該時間段已有預約，請選擇其他時間' });
    }

    // 檢查案件是否存在（如果提供）
    if (caseId) {
      const caseData = await prisma.case.findUnique({
        where: { id: caseId }
      });

      if (!caseData) {
        return res.status(404).json({ message: '案件不存在' });
      }
    }

    // 檢查客戶是否存在（如果提供）
    if (clientId) {
      const clientData = await prisma.client.findUnique({
        where: { id: clientId }
      });

      if (!clientData) {
        return res.status(404).json({ message: '客戶不存在' });
      }
    }

    // 檢查參與者是否存在
    let participantUsers = [];
    if (participants && participants.length > 0) {
      participantUsers = await prisma.user.findMany({
        where: {
          id: {
            in: participants
          }
        }
      });

      if (participantUsers.length !== participants.length) {
        return res.status(404).json({ message: '部分參與者不存在' });
      }
    }

    const newBooking = await prisma.roomBooking.create({
      data: {
        roomId,
        title,
        description,
        startTime,
        endTime,
        bookingType,
        status,
        priority,
        attendees,
        externalAttendees: externalAttendees || [],
        notes,
        caseId,
        clientId,
        createdById,
        participants: {
          connect: participants ? participants.map((id: string) => ({ id })) : []
        }
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true
          }
        },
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
            name: true
          }
        },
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
      }
    });

    res.status(201).json(newBooking);
  } catch (error) {
    console.error('創建會議室預約失敗:', error);
    res.status(500).json({ message: '創建會議室預約失敗' });
  }
};

// 獲取會議室預約列表
export const getRoomBookings = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      roomId, 
      bookingType, 
      status, 
      startDate, 
      endDate 
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } }
      ];
    }

    if (roomId) {
      where.roomId = roomId;
    }

    if (bookingType) {
      where.bookingType = bookingType;
    }

    if (status) {
      where.status = status;
    }

    if (startDate && endDate) {
      where.startTime = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [bookings, total] = await Promise.all([
      prisma.roomBooking.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { startTime: 'desc' },
        include: {
          room: {
            select: {
              id: true,
              name: true,
              capacity: true,
              location: true
            }
          },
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
              name: true
            }
          },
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
        }
      }),
      prisma.roomBooking.count({ where })
    ]);

    res.json({
      bookings,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    console.error('獲取會議室預約列表失敗:', error);
    res.status(500).json({ message: '獲取會議室預約列表失敗' });
  }
};

// 獲取會議室預約詳情
export const getRoomBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const booking = await prisma.roomBooking.findUnique({
      where: { id },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true,
            equipment: true,
            amenities: true
          }
        },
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
            name: true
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
        },
        participants: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!booking) {
      return res.status(404).json({ message: '預約不存在' });
    }

    res.json(booking);
  } catch (error) {
    console.error('獲取會議室預約詳情失敗:', error);
    res.status(500).json({ message: '獲取會議室預約詳情失敗' });
  }
};

// 更新會議室預約
export const updateRoomBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      roomId,
      title,
      description,
      startTime,
      endTime,
      bookingType,
      status,
      priority,
      attendees,
      externalAttendees,
      notes,
      caseId,
      clientId,
      updatedById,
      participants
    } = req.body;

    // 檢查預約是否存在
    const existingBooking = await prisma.roomBooking.findUnique({
      where: { id }
    });

    if (!existingBooking) {
      return res.status(404).json({ message: '預約不存在' });
    }

    // 檢查會議室是否存在（如果更改會議室）
    if (roomId && roomId !== existingBooking.roomId) {
      const room = await prisma.room.findUnique({
        where: { id: roomId }
      });

      if (!room) {
        return res.status(404).json({ message: '會議室不存在' });
      }

      if (!room.isActive || !room.isBookable || room.status !== 'ACTIVE') {
        return res.status(400).json({ message: '會議室不可預約' });
      }
    }

    // 檢查時間衝突（如果更改時間）
    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);

      if (start >= end) {
        return res.status(400).json({ message: '開始時間必須早於結束時間' });
      }

      // 檢查是否有時間衝突的預約（排除自己）
      const conflictingBookings = await prisma.roomBooking.findMany({
        where: {
          roomId: roomId || existingBooking.roomId,
          id: { not: id },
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
        return res.status(400).json({ message: '該時間段已有預約，請選擇其他時間' });
      }
    }

    // 檢查參與者是否存在
    let participantUsers = [];
    if (participants && participants.length > 0) {
      participantUsers = await prisma.user.findMany({
        where: {
          id: {
            in: participants
          }
        }
      });

      if (participantUsers.length !== participants.length) {
        return res.status(404).json({ message: '部分參與者不存在' });
      }
    }

    const updatedBooking = await prisma.roomBooking.update({
      where: { id },
      data: {
        roomId,
        title,
        description,
        startTime: startTime ? new Date(startTime) : undefined,
        endTime: endTime ? new Date(endTime) : undefined,
        bookingType,
        status,
        priority,
        attendees,
        externalAttendees,
        notes,
        caseId,
        clientId,
        updatedById,
        participants: participants
          ? {
              set: participants.map((id: string) => ({ id }))
            }
          : undefined
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true
          }
        },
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
            name: true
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
        },
        participants: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json(updatedBooking);
  } catch (error) {
    console.error('更新會議室預約失敗:', error);
    res.status(500).json({ message: '更新會議室預約失敗' });
  }
};

// 刪除會議室預約
export const deleteRoomBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const booking = await prisma.roomBooking.findUnique({
      where: { id }
    });

    if (!booking) {
      return res.status(404).json({ message: '預約不存在' });
    }

    // 檢查是否可以刪除（已完成的預約可以刪除）
    if (booking.status === 'CONFIRMED' && new Date(booking.startTime) > new Date()) {
      return res.status(400).json({ message: '無法刪除已確認的未來預約' });
    }

    await prisma.roomBooking.delete({
      where: { id }
    });

    res.json({ message: '預約刪除成功' });
  } catch (error) {
    console.error('刪除會議室預約失敗:', error);
    res.status(500).json({ message: '刪除會議室預約失敗' });
  }
};

// 獲取會議室預約日曆視圖
export const getRoomBookingCalendar = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, roomId } = req.query;

    const where: any = {};

    if (startDate && endDate) {
      where.OR = [
        {
          startTime: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string)
          }
        },
        {
          endTime: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string)
          }
        },
        {
          AND: [
            { startTime: { lte: new Date(startDate as string) } },
            { endTime: { gte: new Date(endDate as string) } }
          ]
        }
      ];
    }

    if (roomId) {
      where.roomId = roomId;
    }

    const bookings = await prisma.roomBooking.findMany({
      where,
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
        participants: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { startTime: 'asc' }
    });

    res.json(bookings);
  } catch (error) {
    console.error('獲取會議室預約日曆失敗:', error);
    res.status(500).json({ message: '獲取會議室預約日曆失敗' });
  }
}; 
*/

export default {}; 