import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middlewares/errorHandler';
import { prisma } from '../utils/prisma';

// 定義任務優先級和狀態的枚舉
enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

/**
 * @swagger
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - dueDate
 *         - priority
 *         - status
 *         - assignedToId
 *         - caseId
 *       properties:
 *         id:
 *           type: string
 *           description: 任務ID
 *         title:
 *           type: string
 *           description: 任務標題
 *         description:
 *           type: string
 *           description: 任務描述
 *         dueDate:
 *           type: string
 *           format: date-time
 *           description: 截止日期
 *         priority:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *           description: 優先級
 *         status:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, REVIEW, DONE]
 *           description: 任務狀態
 *         assignedToId:
 *           type: string
 *           description: 指派給的用戶ID
 *         caseId:
 *           type: string
 *           description: 關聯的案件ID
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: 創建時間
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: 更新時間
 */

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: 創建新任務
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - dueDate
 *               - priority
 *               - status
 *               - assignedToId
 *               - caseId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH, URGENT]
 *               status:
 *                 type: string
 *                 enum: [TODO, IN_PROGRESS, REVIEW, DONE]
 *               assignedToId:
 *                 type: string
 *               caseId:
 *                 type: string
 *     responses:
 *       201:
 *         description: 任務創建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: 獲取所有任務
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, REVIEW, DONE]
 *         description: 按狀態過濾
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *         description: 按優先級過濾
 *       - in: query
 *         name: assignedToId
 *         schema:
 *           type: string
 *         description: 按指派用戶過濾
 *       - in: query
 *         name: caseId
 *         schema:
 *           type: string
 *         description: 按案件過濾
 *     responses:
 *       200:
 *         description: 任務列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: 獲取單個任務
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 任務ID
 *     responses:
 *       200:
 *         description: 任務詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 任務不存在
 */

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: 更新任務
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 任務ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH, URGENT]
 *               status:
 *                 type: string
 *                 enum: [TODO, IN_PROGRESS, REVIEW, DONE]
 *               assignedToId:
 *                 type: string
 *               caseId:
 *                 type: string
 *     responses:
 *       200:
 *         description: 任務更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 任務不存在
 */

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: 刪除任務
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 任務ID
 *     responses:
 *       204:
 *         description: 任務刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 任務不存在
 */

// 創建新任務
export const createTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title,
      description,
      dueDate,
      priority = TaskPriority.MEDIUM,
      status = TaskStatus.PENDING,
      caseId,
      assignedToId
    } = req.body;

    // 檢查案件是否存在
    if (caseId) {
      const caseData = await prisma.case.findUnique({
        where: { id: caseId }
      });

      if (!caseData) {
        throw new AppError(404, 'NOT_FOUND', '案件不存在');
      }
    }

    // 檢查被指派律師是否存在
    const lawyer = await prisma.user.findUnique({
      where: { id: assignedToId }
    });

    if (!lawyer) {
      throw new AppError(404, 'NOT_FOUND', '被指派的律師不存在');
    }

    const newTask = await prisma.task.create({
      data: {
        title,
        description,
        dueDate: new Date(dueDate),
        priority,
        status,
        caseId,
        assignedToId
      },
      include: {
        case: true,
        assignedTo: true
      }
    });

    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
};

// 獲取任務列表
export const getTasks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, search, status, priority, caseId, assignedToId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } }
      ];
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (caseId) {
      where.caseId = caseId;
    }

    if (assignedToId) {
      where.assignedToId = assignedToId;
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: [
          { dueDate: 'asc' },
          { priority: 'desc' }
        ],
        include: {
          case: {
            select: {
              id: true,
              name: true,
              caseNumber: true
            }
          },
          assignedTo: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }),
      prisma.task.count({ where })
    ]);

    res.json({
      tasks,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    next(error);
  }
};

// 獲取任務詳情
export const getTaskById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        case: true,
        assignedTo: true
      }
    });

    if (!task) {
      throw new AppError(404, 'NOT_FOUND', '任務不存在');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

// 更新任務信息
export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      dueDate,
      priority,
      status,
      assignedToId
    } = req.body;

    const task = await prisma.task.findUnique({
      where: { id }
    });

    if (!task) {
      throw new AppError(404, 'NOT_FOUND', '任務不存在');
    }

    // 如果更換被指派律師，檢查新律師是否存在
    if (assignedToId && assignedToId !== task.assignedToId) {
      const lawyer = await prisma.user.findUnique({
        where: { id: assignedToId }
      });

      if (!lawyer) {
        throw new AppError(404, 'NOT_FOUND', '被指派的律師不存在');
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        priority,
        status,
        assignedToId
      },
      include: {
        case: true,
        assignedTo: true
      }
    });

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

// 刪除任務
export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id }
    });

    if (!task) {
      throw new AppError(404, 'NOT_FOUND', '任務不存在');
    }

    await prisma.task.delete({
      where: { id }
    });

    res.json({ message: '任務刪除成功' });
  } catch (error) {
    next(error);
  }
};

// 獲取律師的任務統計
export const getLawyerTaskStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { lawyerId } = req.params;

    const lawyer = await prisma.user.findUnique({
      where: { id: lawyerId }
    });

    if (!lawyer) {
      throw new AppError(404, 'NOT_FOUND', '律師不存在');
    }

    const stats = await prisma.task.groupBy({
      by: ['status'],
      where: {
        assignedToId: lawyerId
      },
      _count: {
        status: true
      }
    });

    const totalTasks = stats.reduce((acc: number, curr: { _count: { status: number } }) => 
      acc + curr._count.status, 0);

    res.json({
      totalTasks,
      byStatus: stats.map((stat: { status: string; _count: { status: number } }) => ({
        status: stat.status,
        count: stat._count.status
      }))
    });
  } catch (error) {
    next(error);
  }
}; 