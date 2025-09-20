/**
 * @swagger
 * components:
 *   schemas:
 *     Appointment:
 *       type: object
 *       required:
 *         - title
 *         - startTime
 *         - endTime
 *         - type
 *         - caseId
 *         - clientId
 *       properties:
 *         id:
 *           type: string
 *           description: 預約ID
 *         title:
 *           type: string
 *           description: 預約標題
 *         description:
 *           type: string
 *           description: 預約描述
 *         startTime:
 *           type: string
 *           format: date-time
 *           description: 開始時間
 *         endTime:
 *           type: string
 *           format: date-time
 *           description: 結束時間
 *         type:
 *           type: string
 *           enum: [MEETING, COURT_HEARING, CLIENT_CONSULTATION, INTERNAL_REVIEW]
 *           description: 預約類型
 *         status:
 *           type: string
 *           enum: [SCHEDULED, CONFIRMED, CANCELLED, COMPLETED]
 *           description: 預約狀態
 *         location:
 *           type: string
 *           description: 預約地點
 *         caseId:
 *           type: string
 *           description: 關聯的案件ID
 *         clientId:
 *           type: string
 *           description: 關聯的客戶ID
 *         assignedToId:
 *           type: string
 *           description: 負責律師ID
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
 * /api/appointments:
 *   post:
 *     summary: 創建新預約
 *     tags: [Appointments]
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
 *               - startTime
 *               - endTime
 *               - type
 *               - caseId
 *               - clientId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               startTime:
 *                 type: string
 *                 format: date-time
 *               endTime:
 *                 type: string
 *                 format: date-time
 *               type:
 *                 type: string
 *                 enum: [MEETING, COURT_HEARING, CLIENT_CONSULTATION, INTERNAL_REVIEW]
 *               status:
 *                 type: string
 *                 enum: [SCHEDULED, CONFIRMED, CANCELLED, COMPLETED]
 *               location:
 *                 type: string
 *               caseId:
 *                 type: string
 *               clientId:
 *                 type: string
 *               assignedToId:
 *                 type: string
 *     responses:
 *       201:
 *         description: 預約創建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Appointment'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: 獲取所有預約
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [MEETING, COURT_HEARING, CLIENT_CONSULTATION, INTERNAL_REVIEW]
 *         description: 按預約類型過濾
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SCHEDULED, CONFIRMED, CANCELLED, COMPLETED]
 *         description: 按預約狀態過濾
 *       - in: query
 *         name: caseId
 *         schema:
 *           type: string
 *         description: 按案件過濾
 *       - in: query
 *         name: clientId
 *         schema:
 *           type: string
 *         description: 按客戶過濾
 *       - in: query
 *         name: assignedToId
 *         schema:
 *           type: string
 *         description: 按負責律師過濾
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
 *         description: 預約列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Appointment'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: 獲取單個預約
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 預約ID
 *     responses:
 *       200:
 *         description: 預約詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Appointment'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 預約不存在
 */

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     summary: 更新預約
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 預約ID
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
 *               startTime:
 *                 type: string
 *                 format: date-time
 *               endTime:
 *                 type: string
 *                 format: date-time
 *               type:
 *                 type: string
 *                 enum: [MEETING, COURT_HEARING, CLIENT_CONSULTATION, INTERNAL_REVIEW]
 *               status:
 *                 type: string
 *                 enum: [SCHEDULED, CONFIRMED, CANCELLED, COMPLETED]
 *               location:
 *                 type: string
 *               caseId:
 *                 type: string
 *               clientId:
 *                 type: string
 *               assignedToId:
 *                 type: string
 *     responses:
 *       200:
 *         description: 預約更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Appointment'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 預約不存在
 */

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     summary: 刪除預約
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 預約ID
 *     responses:
 *       204:
 *         description: 預約刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 預約不存在
 */ 