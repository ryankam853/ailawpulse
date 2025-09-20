/**
 * @swagger
 * components:
 *   schemas:
 *     Invoice:
 *       type: object
 *       required:
 *         - invoiceNumber
 *         - amount
 *         - dueDate
 *         - status
 *         - clientId
 *         - caseId
 *       properties:
 *         id:
 *           type: string
 *           description: 發票ID
 *         invoiceNumber:
 *           type: string
 *           description: 發票編號
 *         amount:
 *           type: number
 *           description: 金額
 *         description:
 *           type: string
 *           description: 發票描述
 *         issueDate:
 *           type: string
 *           format: date-time
 *           description: 開立日期
 *         dueDate:
 *           type: string
 *           format: date-time
 *           description: 到期日期
 *         status:
 *           type: string
 *           enum: [DRAFT, ISSUED, PAID, OVERDUE, CANCELLED]
 *           description: 發票狀態
 *         paymentMethod:
 *           type: string
 *           enum: [CASH, BANK_TRANSFER, CHECK, CREDIT_CARD]
 *           description: 付款方式
 *         paymentDate:
 *           type: string
 *           format: date-time
 *           description: 付款日期
 *         clientId:
 *           type: string
 *           description: 客戶ID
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
 * /api/invoices:
 *   post:
 *     summary: 創建新發票
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - invoiceNumber
 *               - amount
 *               - dueDate
 *               - status
 *               - clientId
 *               - caseId
 *             properties:
 *               invoiceNumber:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               issueDate:
 *                 type: string
 *                 format: date-time
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               status:
 *                 type: string
 *                 enum: [DRAFT, ISSUED, PAID, OVERDUE, CANCELLED]
 *               paymentMethod:
 *                 type: string
 *                 enum: [CASH, BANK_TRANSFER, CHECK, CREDIT_CARD]
 *               paymentDate:
 *                 type: string
 *                 format: date-time
 *               clientId:
 *                 type: string
 *               caseId:
 *                 type: string
 *     responses:
 *       201:
 *         description: 發票創建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Invoice'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/invoices:
 *   get:
 *     summary: 獲取所有發票
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, ISSUED, PAID, OVERDUE, CANCELLED]
 *         description: 按狀態過濾
 *       - in: query
 *         name: clientId
 *         schema:
 *           type: string
 *         description: 按客戶過濾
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
 *         description: 發票列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Invoice'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/invoices/{id}:
 *   get:
 *     summary: 獲取單個發票
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 發票ID
 *     responses:
 *       200:
 *         description: 發票詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Invoice'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 發票不存在
 */

/**
 * @swagger
 * /api/invoices/{id}:
 *   put:
 *     summary: 更新發票
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 發票ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               invoiceNumber:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               issueDate:
 *                 type: string
 *                 format: date-time
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               status:
 *                 type: string
 *                 enum: [DRAFT, ISSUED, PAID, OVERDUE, CANCELLED]
 *               paymentMethod:
 *                 type: string
 *                 enum: [CASH, BANK_TRANSFER, CHECK, CREDIT_CARD]
 *               paymentDate:
 *                 type: string
 *                 format: date-time
 *               clientId:
 *                 type: string
 *               caseId:
 *                 type: string
 *     responses:
 *       200:
 *         description: 發票更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Invoice'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 發票不存在
 */

/**
 * @swagger
 * /api/invoices/{id}:
 *   delete:
 *     summary: 刪除發票
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 發票ID
 *     responses:
 *       204:
 *         description: 發票刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 發票不存在
 */

// ... rest of your existing code ... 