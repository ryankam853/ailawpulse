import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';



// 創建分期計劃
export const createInstallmentPlan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { financialRecordId } = req.params;
    const { installments } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '未認證的用戶' });
    }

    // 驗證收入記錄是否存在且為收入類型
    const financialRecord = await prisma.financialRecord.findUnique({
      where: { id: financialRecordId },
    });

    if (!financialRecord) {
      return res.status(404).json({ message: '找不到財務記錄' });
    }

    if (financialRecord.type !== 'INCOME') {
      return res.status(400).json({ message: '只有收入記錄可以設定分期付款' });
    }

    if (financialRecord.hasInstallments) {
      return res.status(400).json({ message: '該收入記錄已設定分期付款' });
    }

    // 驗證分期金額總和等於收入金額
    const totalInstallmentAmount = installments.reduce((sum: number, installment: any) => sum + installment.amount, 0);
    
    if (Math.abs(totalInstallmentAmount - financialRecord.amount) > 0.01) {
      return res.status(400).json({ message: '分期金額總和必須等於收入金額' });
    }

    // 使用交易創建分期計劃
    const result = await prisma.$transaction(async (tx) => {
      // 標記收入記錄為有分期付款
      await tx.financialRecord.update({
        where: { id: financialRecordId },
        data: { hasInstallments: true }
      });

      // 創建分期記錄
      const createdInstallments = await Promise.all(
        installments.map((installment: any, index: number) =>
          tx.paymentInstallment.create({
            data: {
              financialRecordId,
              installmentNumber: index + 1,
              amount: installment.amount,
              dueDate: new Date(installment.dueDate),
              note: installment.note || null,
              createdById: userId,
            },
          })
        )
      );

      return createdInstallments;
    });

    res.status(201).json({
      message: '分期計劃創建成功',
      installments: result,
    });
  } catch (error) {
    console.error('創建分期計劃失敗:', error);
    res.status(500).json({ message: '創建分期計劃失敗' });
  }
};

// 獲取收入記錄的分期列表
export const getInstallmentsByRecord = async (req: Request, res: Response) => {
  try {
    const { financialRecordId } = req.params;

    const installments = await prisma.paymentInstallment.findMany({
      where: { financialRecordId },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      },
      orderBy: { installmentNumber: 'asc' }
    });

    // 檢查逾期狀態並自動更新
    const now = new Date();
    const updatedInstallments = await Promise.all(
      installments.map(async (installment) => {
        if (installment.status === 'PENDING' && installment.dueDate < now) {
          const updated = await prisma.paymentInstallment.update({
            where: { id: installment.id },
            data: { status: 'OVERDUE' },
            include: {
              createdBy: {
                select: { id: true, name: true, username: true }
              },
              updatedBy: {
                select: { id: true, name: true, username: true }
              }
            }
          });
          return updated;
        }
        return installment;
      })
    );

    res.json(updatedInstallments);
  } catch (error) {
    console.error('獲取分期列表失敗:', error);
    res.status(500).json({ message: '獲取分期列表失敗' });
  }
};

// 標記分期已付款
export const markInstallmentPaid = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { installmentId } = req.params;
    const { paidDate, note } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '未認證的用戶' });
    }

    const installment = await prisma.paymentInstallment.findUnique({
      where: { id: installmentId }
    });

    if (!installment) {
      return res.status(404).json({ message: '找不到分期記錄' });
    }

    if (installment.status === 'PAID') {
      return res.status(400).json({ message: '該分期已標記為已付款' });
    }

    if (installment.status === 'CANCELLED') {
      return res.status(400).json({ message: '已取消的分期無法標記為已付款' });
    }

    const updatedInstallment = await prisma.paymentInstallment.update({
      where: { id: installmentId },
      data: {
        status: 'PAID',
        paidDate: paidDate ? new Date(paidDate) : new Date(),
        note: note || installment.note,
        updatedById: userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    res.json({
      message: '分期付款標記成功',
      installment: updatedInstallment,
    });
  } catch (error) {
    console.error('標記分期付款失敗:', error);
    res.status(500).json({ message: '標記分期付款失敗' });
  }
};

// 查詢逾期分期
export const getOverdueInstallments = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    
    // 先更新所有過期的PENDING狀態為OVERDUE
    await prisma.paymentInstallment.updateMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: now }
      },
      data: { status: 'OVERDUE' }
    });

    const overdueInstallments = await prisma.paymentInstallment.findMany({
      where: { status: 'OVERDUE' },
      include: {
        financialRecord: {
          include: {
            case: { select: { id: true, name: true, caseNumber: true } },
            client: { select: { id: true, name: true, memberNumber: true } }
          }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        }
      },
      orderBy: { dueDate: 'asc' }
    });

    res.json(overdueInstallments);
  } catch (error) {
    console.error('查詢逾期分期失敗:', error);
    res.status(500).json({ message: '查詢逾期分期失敗' });
  }
};

// 查詢未付款分期
export const getUnpaidInstallments = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000); // 2天後
    
    // 先更新所有過期的PENDING狀態為OVERDUE
    await prisma.paymentInstallment.updateMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: now }
      },
      data: { status: 'OVERDUE' }
    });

    const unpaidInstallments = await prisma.paymentInstallment.findMany({
      where: {
        status: { in: ['PENDING', 'OVERDUE'] }
      },
      include: {
        financialRecord: {
          include: {
            case: { select: { id: true, name: true, caseNumber: true } },
            client: { select: { id: true, name: true, memberNumber: true } }
          }
        },
        createdBy: {
          select: { id: true, name: true, username: true }
        }
      },
      orderBy: { dueDate: 'asc' }
    });

    // 標記即將到期的分期（2天內）
    const categorizedInstallments = unpaidInstallments.map(installment => ({
      ...installment,
      isNearDue: installment.dueDate <= twoDaysFromNow && installment.status === 'PENDING'
    }));

    res.json(categorizedInstallments);
  } catch (error) {
    console.error('查詢未付款分期失敗:', error);
    res.status(500).json({ message: '查詢未付款分期失敗' });
  }
};

// 更新分期記錄
export const updateInstallment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { installmentId } = req.params;
    const { amount, dueDate, note } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '未認證的用戶' });
    }

    const installment = await prisma.paymentInstallment.findUnique({
      where: { id: installmentId },
      include: { financialRecord: true }
    });

    if (!installment) {
      return res.status(404).json({ message: '找不到分期記錄' });
    }

    if (installment.status === 'PAID') {
      return res.status(400).json({ message: '已付款的分期無法修改' });
    }

    if (installment.status === 'CANCELLED') {
      return res.status(400).json({ message: '已取消的分期無法修改' });
    }

    // 如果修改金額，需要檢查總金額是否仍等於原收入金額
    if (amount !== undefined && amount !== installment.amount) {
      const allInstallments = await prisma.paymentInstallment.findMany({
        where: { financialRecordId: installment.financialRecordId }
      });
      
      const newTotalAmount = allInstallments.reduce((sum, inst) => {
        if (inst.id === installmentId) {
          return sum + amount;
        }
        return sum + inst.amount;
      }, 0);

      if (Math.abs(newTotalAmount - installment.financialRecord.amount) > 0.01) {
        return res.status(400).json({ message: '修改後的分期金額總和必須等於收入金額' });
      }
    }

    const updatedInstallment = await prisma.paymentInstallment.update({
      where: { id: installmentId },
      data: {
        ...(amount !== undefined && { amount }),
        ...(dueDate && { dueDate: new Date(dueDate) }),
        ...(note !== undefined && { note }),
        updatedById: userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    res.json({
      message: '分期記錄更新成功',
      installment: updatedInstallment,
    });
  } catch (error) {
    console.error('更新分期記錄失敗:', error);
    res.status(500).json({ message: '更新分期記錄失敗' });
  }
};

// 取消分期記錄
export const cancelInstallment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { installmentId } = req.params;
    const { note } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '未認證的用戶' });
    }

    const installment = await prisma.paymentInstallment.findUnique({
      where: { id: installmentId }
    });

    if (!installment) {
      return res.status(404).json({ message: '找不到分期記錄' });
    }

    if (installment.status === 'PAID') {
      return res.status(400).json({ message: '已付款的分期無法取消' });
    }

    if (installment.status === 'CANCELLED') {
      return res.status(400).json({ message: '該分期已被取消' });
    }

    const updatedInstallment = await prisma.paymentInstallment.update({
      where: { id: installmentId },
      data: {
        status: 'CANCELLED',
        note: note || installment.note,
        updatedById: userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    res.json({
      message: '分期記錄取消成功',
      installment: updatedInstallment,
    });
  } catch (error) {
    console.error('取消分期記錄失敗:', error);
    res.status(500).json({ message: '取消分期記錄失敗' });
  }
};

// 獲取分期統計資訊
export const getInstallmentStats = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    
    // 更新過期狀態
    await prisma.paymentInstallment.updateMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: now }
      },
      data: { status: 'OVERDUE' }
    });

    const stats = await prisma.paymentInstallment.groupBy({
      by: ['status'],
      _count: { status: true },
      _sum: { amount: true }
    });

    const totalStats = await prisma.paymentInstallment.aggregate({
      _count: { id: true },
      _sum: { amount: true }
    });

    // 2天內到期的提醒
    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    const nearDueCount = await prisma.paymentInstallment.count({
      where: {
        status: 'PENDING',
        dueDate: { lte: twoDaysFromNow, gte: now }
      }
    });

    const formattedStats = {
      total: {
        count: totalStats._count.id || 0,
        amount: totalStats._sum.amount || 0
      },
      byStatus: stats.reduce((acc, stat) => {
        acc[stat.status] = {
          count: stat._count.status || 0,
          amount: stat._sum.amount || 0
        };
        return acc;
      }, {} as any),
      nearDue: nearDueCount
    };

    res.json(formattedStats);
  } catch (error) {
    console.error('獲取分期統計失敗:', error);
    res.status(500).json({ message: '獲取分期統計失敗' });
  }
}; 