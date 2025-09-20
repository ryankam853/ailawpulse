import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';



// 創建新會議記錄
export const createMeeting = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      meetingDate,
      duration,
      type,
      caseId,
      participants,
      createdById
    } = req.body;

    // 檢查案件是否存在
    const caseData = await prisma.case.findUnique({
      where: { id: caseId }
    });

    if (!caseData) {
      return res.status(404).json({ message: '案件不存在' });
    }

    // 檢查創建者是否存在
    const creator = await prisma.user.findUnique({
      where: { id: createdById }
    });

    if (!creator) {
      return res.status(404).json({ message: '創建者不存在' });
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

    const newMeeting = await prisma.meeting.create({
      data: {
        title,
        description,
        meetingDate: new Date(meetingDate),
        duration,
        type,
        caseId,
        createdById,
        participants: {
          connect: participants ? participants.map((id: string) => ({ id })) : []
        }
      },
      include: {
        case: true,
        createdBy: true,
        participants: true
      }
    });

    res.status(201).json(newMeeting);
  } catch (error) {
    res.status(500).json({ message: '創建會議記錄失敗' });
  }
};

// 獲取會議列表
export const getMeetings = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, type, caseId, createdById } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } }
      ];
    }

    if (type) {
      where.type = type;
    }

    if (caseId) {
      where.caseId = caseId;
    }

    if (createdById) {
      where.createdById = createdById;
    }

    const [meetings, total] = await Promise.all([
      prisma.meeting.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { meetingDate: 'desc' },
        include: {
          case: {
            select: {
              id: true,
              name: true,
              caseNumber: true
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
      prisma.meeting.count({ where })
    ]);

    res.json({
      meetings,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: '獲取會議列表失敗' });
  }
};

// 獲取會議詳情
export const getMeetingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const meeting = await prisma.meeting.findUnique({
      where: { id },
      include: {
        case: true,
        createdBy: true,
        participants: true
      }
    });

    if (!meeting) {
      return res.status(404).json({ message: '會議不存在' });
    }

    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: '獲取會議詳情失敗' });
  }
};

// 更新會議
export const updateMeeting = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      meetingDate,
      duration,
      type,
      caseId,
      createdById,
      participants
    } = req.body;

    const meeting = await prisma.meeting.findUnique({
      where: { id }
    });

    if (!meeting) {
      return res.status(404).json({ message: '會議不存在' });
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

    const updatedMeeting = await prisma.meeting.update({
      where: { id },
      data: {
        title,
        description,
        meetingDate: meetingDate ? new Date(meetingDate) : undefined,
        duration,
        type,
        caseId,
        createdById,
        participants: participants
          ? {
              set: participants.map((id: string) => ({ id }))
            }
          : undefined
      },
      include: {
        case: true,
        createdBy: true,
        participants: true
      }
    });

    res.json(updatedMeeting);
  } catch (error) {
    res.status(500).json({ message: '更新會議失敗' });
  }
};

// 刪除會議
export const deleteMeeting = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const meeting = await prisma.meeting.findUnique({
      where: { id }
    });

    if (!meeting) {
      return res.status(404).json({ message: '會議不存在' });
    }

    await prisma.meeting.delete({
      where: { id }
    });

    res.json({ message: '會議刪除成功' });
  } catch (error) {
    res.status(500).json({ message: '刪除會議失敗' });
  }
};

// 會議類型統計
export const getMeetingTypeStats = async (req: Request, res: Response) => {
  try {
    const stats = await prisma.meeting.groupBy({
      by: ['type'],
      _count: { type: true }
    });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: '獲取會議類型統計失敗' });
  }
}; 