import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { Role } from '@prisma/client';
import { logger } from '../utils/logger';
import { PDFService } from '../services/pdfService';
import { prisma } from '../utils/prisma';

export const createWorkLog = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId } = req.params;
        const { title, content, workDate, hours, type } = req.body;
        const userId = req.user?.id;

        // 檢查用戶是否已認證
        if (!userId) {
            logger.warn('User not authenticated when creating work log');
            return res.status(401).json({ message: '用戶未認證' });
        }

        logger.info(`Creating work log for case ${caseId} by user ${userId}`);

        const workLog = await prisma.workLog.create({
            data: {
                title,
                content,
                workDate: new Date(workDate),
                hours,
                type,
                caseId,
                userId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        logger.info(`Work log created successfully: ${workLog.id}`);
        res.status(201).json(workLog);
    } catch (error) {
        logger.error('Error creating work log:', error);
        res.status(500).json({ message: '建立工作記錄失敗', error: error instanceof Error ? error.message : '未知錯誤' });
    }
};

export const getWorkLogsByCaseId = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId } = req.params;
        logger.info(`Fetching work logs for case ${caseId}`);

        const workLogs = await prisma.workLog.findMany({
            where: { caseId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                workDate: 'desc'
            }
        });

        logger.info(`Found ${workLogs.length} work logs for case ${caseId}`);
        res.json(workLogs);
    } catch (error) {
        logger.error('Error fetching work logs:', error);
        res.status(500).json({ message: '獲取工作記錄失敗', error: error instanceof Error ? error.message : '未知錯誤' });
    }
};

export const getWorkLogById = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId, id } = req.params;
        logger.info(`Fetching work log ${id} for case ${caseId}`);

        const workLog = await prisma.workLog.findFirst({
            where: {
                id,
                caseId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        if (!workLog) {
            logger.warn(`Work log ${id} not found for case ${caseId}`);
            return res.status(404).json({ message: '工作記錄不存在' });
        }

        logger.info(`Found work log ${id}`);
        res.json(workLog);
    } catch (error) {
        logger.error('Error fetching work log:', error);
        res.status(500).json({ message: '獲取工作記錄失敗', error: error instanceof Error ? error.message : '未知錯誤' });
    }
};

export const updateWorkLog = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId, id } = req.params;
        const { title, content, workDate, hours, type } = req.body;
        logger.info(`Updating work log ${id} for case ${caseId}`);

        const workLog = await prisma.workLog.findFirst({
            where: {
                id,
                caseId
            }
        });

        if (!workLog) {
            logger.warn(`Work log ${id} not found for case ${caseId}`);
            return res.status(404).json({ message: '工作記錄不存在' });
        }

        const updatedWorkLog = await prisma.workLog.update({
            where: { id },
            data: {
                title,
                content,
                workDate: new Date(workDate),
                hours,
                type
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        logger.info(`Work log ${id} updated successfully`);
        res.json(updatedWorkLog);
    } catch (error) {
        logger.error('Error updating work log:', error);
        res.status(500).json({ message: '更新工作記錄失敗', error: error instanceof Error ? error.message : '未知錯誤' });
    }
};

export const deleteWorkLog = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId, id } = req.params;
        logger.info(`Deleting work log ${id} for case ${caseId}`);

        const workLog = await prisma.workLog.findFirst({
            where: {
                id,
                caseId
            }
        });

        if (!workLog) {
            logger.warn(`Work log ${id} not found for case ${caseId}`);
            return res.status(404).json({ message: '工作記錄不存在' });
        }

        await prisma.workLog.delete({
            where: { id }
        });

        logger.info(`Work log ${id} deleted successfully`);
        res.status(204).send();
    } catch (error) {
        logger.error('Error deleting work log:', error);
        res.status(500).json({ message: '刪除工作記錄失敗', error: error instanceof Error ? error.message : '未知錯誤' });
    }
};

export const exportWorkLogsPDF = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId } = req.params;
        
        // 獲取案件資訊
        const caseInfo = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                client: {
                    select: {
                        name: true
                    }
                }
            }
        });

        if (!caseInfo) {
            return res.status(404).json({ error: '案件不存在' });
        }

        // 獲取工作紀錄（不做排序，稍後在 PDF 生成時排序）
        const workLogs = await prisma.workLog.findMany({
            where: { caseId },
            include: {
                user: {
                    select: {
                        name: true
                    }
                }
            }
        });

        if (workLogs.length === 0) {
            return res.status(404).json({ error: '沒有工作紀錄可以導出' });
        }

        // 轉換格式以符合 PDFService 的要求
        const formattedWorkLogs = workLogs.map(log => ({
            id: log.id,
            title: log.title,
            content: log.content,
            workDate: log.workDate.toISOString(),
            hours: log.hours,
            type: log.type,
            user: log.user
        }));

        // 專門為 PDF 導出按日期升序排序（從舊到新）
        const sortedWorkLogsForPDF = formattedWorkLogs.sort((a, b) => {
            return new Date(a.workDate).getTime() - new Date(b.workDate).getTime();
        });

        // 準備案件資訊
        const caseData = {
            name: caseInfo.name,
            fileNumber: caseInfo.fileNumber,
            clientName: caseInfo.client?.name || '未設定'
        };

        // 生成 PDF
        const pdfBuffer = await PDFService.generateWorkLogsPDF(sortedWorkLogsForPDF, caseData);

        // 設置響應頭
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="work-logs-${caseInfo.fileNumber}-${Date.now()}.pdf"`);
        res.setHeader('Content-Length', pdfBuffer.length);

        // 發送 PDF
        res.send(Buffer.from(pdfBuffer));
    } catch (error) {
        logger.error('Error exporting work logs PDF:', error);
        res.status(500).json({ error: '導出 PDF 失敗' });
    }
};

export const exportFlowChartPDF = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { caseId } = req.params;
        
        // 獲取案件資訊
        const caseInfo = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                client: {
                    select: {
                        name: true
                    }
                }
            }
        });

        if (!caseInfo) {
            return res.status(404).json({ error: '案件不存在' });
        }

        // 獲取工作紀錄
        const workLogs = await prisma.workLog.findMany({
            where: { caseId },
            include: {
                user: {
                    select: {
                        name: true
                    }
                }
            }
        });

        // 轉換格式以符合 PDFService 的要求
        const formattedWorkLogs = workLogs.map(log => ({
            id: log.id,
            title: log.title,
            content: log.content,
            workDate: log.workDate.toISOString(),
            hours: log.hours,
            type: log.type,
            user: log.user
        }));

        // 準備案件資訊
        const caseData = {
            name: caseInfo.name,
            fileNumber: caseInfo.fileNumber,
            clientName: caseInfo.client?.name || '未設定'
        };

        // 生成流程圖 PDF
        const pdfBuffer = await PDFService.generateFlowChartPDF(formattedWorkLogs, caseData);

        // 設置響應頭
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="flowchart-${caseInfo.fileNumber}-${Date.now()}.pdf"`);
        res.setHeader('Content-Length', pdfBuffer.length);

        // 發送 PDF
        res.send(Buffer.from(pdfBuffer));
    } catch (error) {
        logger.error('Error exporting flow chart PDF:', error);
        res.status(500).json({ error: '導出流程圖 PDF 失敗' });
    }
};
