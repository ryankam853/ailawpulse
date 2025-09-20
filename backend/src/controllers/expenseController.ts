import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';



/**
 * @swagger
 * components:
 *   schemas:
 *     Expense:
 *       type: object
 *       required:
 *         - amount
 *         - description
 *         - date
 *         - category
 *         - caseId
 *       properties:
 *         id:
 *           type: string
 *           description: 支出ID
 *         amount:
 *           type: number
 *           description: 支出金額
 *         description:
 *           type: string
 *           description: 支出描述
 *         date:
 *           type: string
 *           format: date-time
 *           description: 支出日期
 *         category:
 *           type: string
 *           enum: [COURT_FEES, TRAVEL, OFFICE_SUPPLIES, PROFESSIONAL_SERVICES, OTHER]
 *           description: 支出類別
 *         caseId:
 *           type: string
 *           description: 關聯的案件ID
 *         receiptUrl:
 *           type: string
 *           description: 收據文件URL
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
 * /api/expenses:
 *   post:
 *     summary: 創建新支出
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - description
 *               - date
 *               - category
 *               - caseId
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               category:
 *                 type: string
 *                 enum: [COURT_FEES, TRAVEL, OFFICE_SUPPLIES, PROFESSIONAL_SERVICES, OTHER]
 *               caseId:
 *                 type: string
 *               receiptUrl:
 *                 type: string
 *     responses:
 *       201:
 *         description: 支出創建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Expense'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/expenses:
 *   get:
 *     summary: 獲取所有支出
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [COURT_FEES, TRAVEL, OFFICE_SUPPLIES, PROFESSIONAL_SERVICES, OTHER]
 *         description: 按類別過濾
 *       - in: query
 *         name: caseId
 *         schema:
 *           type: string
 *         description: 按案件過濾
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 開始日期
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 結束日期
 *     responses:
 *       200:
 *         description: 支出列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Expense'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/expenses/{id}:
 *   get:
 *     summary: 獲取單個支出
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 支出ID
 *     responses:
 *       200:
 *         description: 支出詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Expense'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 支出不存在
 */

/**
 * @swagger
 * /api/expenses/{id}:
 *   put:
 *     summary: 更新支出
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 支出ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               category:
 *                 type: string
 *                 enum: [COURT_FEES, TRAVEL, OFFICE_SUPPLIES, PROFESSIONAL_SERVICES, OTHER]
 *               caseId:
 *                 type: string
 *               receiptUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: 支出更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Expense'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 支出不存在
 */

/**
 * @swagger
 * /api/expenses/{id}:
 *   delete:
 *     summary: 刪除支出
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 支出ID
 *     responses:
 *       204:
 *         description: 支出刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 支出不存在
 */

// 創建新費用記錄
export const createExpense = async (req: Request, res: Response) => {
  try {
    const {
      title,
      amount,
      type,
      paymentDate,
      paymentMethod,
      status,
      caseId,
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

    const newExpense = await prisma.financialRecord.create({
      data: {
        type,
        amount: parseFloat(amount),
        description: title,
        date: new Date(paymentDate)
      }
    });

    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: '創建費用記錄失敗' });
  }
};

// 獲取費用記錄列表
export const getExpenses = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, type } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.description = { contains: search as string };
    }

    if (type) {
      where.type = type;
    }

    const [expenses, total] = await Promise.all([
      prisma.financialRecord.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { date: 'desc' }
      }),
      prisma.financialRecord.count({ where })
    ]);

    res.json({
      expenses,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: '獲取費用記錄列表失敗' });
  }
};

// 獲取費用記錄詳情
export const getExpenseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const expense = await prisma.financialRecord.findUnique({
      where: { id }
    });

    if (!expense) {
      return res.status(404).json({ message: '費用記錄不存在' });
    }

    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: '獲取費用記錄詳情失敗' });
  }
};

// 更新費用記錄
export const updateExpense = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      amount,
      type,
      paymentDate
    } = req.body;

    const expense = await prisma.financialRecord.findUnique({
      where: { id }
    });

    if (!expense) {
      return res.status(404).json({ message: '費用記錄不存在' });
    }

    const updatedExpense = await prisma.financialRecord.update({
      where: { id },
      data: {
        type,
        amount: amount ? parseFloat(amount) : undefined,
        description: title,
        date: paymentDate ? new Date(paymentDate) : undefined
      }
    });

    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: '更新費用記錄失敗' });
  }
};

// 刪除費用記錄
export const deleteExpense = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const expense = await prisma.financialRecord.findUnique({
      where: { id }
    });

    if (!expense) {
      return res.status(404).json({ message: '費用記錄不存在' });
    }

    await prisma.financialRecord.delete({
      where: { id }
    });

    res.json({ message: '費用記錄刪除成功' });
  } catch (error) {
    res.status(500).json({ message: '刪除費用記錄失敗' });
  }
};

// 獲取費用統計
export const getExpenseStats = async (req: Request, res: Response) => {
  try {
    const typeStats = await prisma.financialRecord.groupBy({
      by: ['type'],
      _sum: { amount: true }
    });
    const totalAmount = typeStats.reduce((sum: number, stat: any) => sum + (stat._sum.amount || 0), 0);
    res.json({
      totalAmount,
      byType: typeStats.map((stat: any) => ({
        type: stat.type,
        amount: stat._sum.amount
      }))
    });
  } catch (error) {
    res.status(500).json({ message: '獲取費用統計失敗' });
  }
}; 