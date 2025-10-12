import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { prisma } from '../utils/prisma';



// 獲取所有中介人
export const getIntermediaries = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = 1, limit = 50, search, isActive } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (isActive !== undefined) {
      // 處理 boolean 或字串類型的 isActive 參數
      if (typeof isActive === 'boolean') {
        where.isActive = isActive;
      } else {
        where.isActive = isActive === 'true';
      }
    }

    const [intermediaries, total] = await Promise.all([
      prisma.intermediary.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          updatedBy: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          _count: {
            select: { financialRecords: true }
          }
        }
      }),
      prisma.intermediary.count({ where })
    ]);

    res.json({
      intermediaries,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    console.error('獲取中介人列表失敗:', error);
    res.status(500).json({ message: '獲取中介人列表失敗' });
  }
};

// 獲取單個中介人
export const getIntermediaryById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const intermediary = await prisma.intermediary.findUnique({
      where: { id },
      include: {
        financialRecords: {
          include: {
            case: {
              select: {
                id: true,
                fileNumber: true,
                name: true,
                status: true,
                createdAt: true
              }
            },
            client: {
              select: {
                id: true,
                name: true,
                phone: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: { financialRecords: true }
        }
      }
    });

    if (!intermediary) {
      return res.status(404).json({ message: '中介人不存在' });
    }

    // 計算統計數據
    const totalCommission = intermediary.financialRecords
      .filter((record: any) => record.isCommission)
      .reduce((sum: number, record: any) => sum + record.amount, 0);

    const totalReferrals = intermediary.financialRecords
      .filter((record: any) => !record.isCommission)
      .length;

    // 計算總律師費收入（不包括佣金，只計算來源收入）
    const totalIncome = intermediary.financialRecords
      .filter((record: any) => !record.isCommission && record.type === 'INCOME')
      .reduce((sum: number, record: any) => sum + record.amount, 0);

    // 獲取關聯的案件清單（去重）
    const casesMap = new Map();
    intermediary.financialRecords
      .filter((record: any) => record.case)
      .forEach((record: any) => {
        const caseId = record.case.id;
        if (casesMap.has(caseId)) {
          const existingCase = casesMap.get(caseId);
          existingCase.totalAmount += record.amount;
          existingCase.recordCount += 1;
          if (record.date < existingCase.firstRecordDate) {
            existingCase.firstRecordDate = record.date;
          }
          if (record.date > existingCase.lastRecordDate) {
            existingCase.lastRecordDate = record.date;
          }
        } else {
          casesMap.set(caseId, {
            ...record.case,
            totalAmount: record.amount,
            recordCount: 1,
            firstRecordDate: record.date,
            lastRecordDate: record.date
          });
        }
      });

    const relatedCases = Array.from(casesMap.values());

    // 獲取關聯的客戶清單（去重）
    const clientsMap = new Map();
    intermediary.financialRecords
      .filter((record: any) => record.client)
      .forEach((record: any) => {
        const clientId = record.client.id;
        if (clientsMap.has(clientId)) {
          const existingClient = clientsMap.get(clientId);
          existingClient.totalAmount += record.amount;
          existingClient.recordCount += 1;
          if (record.date < existingClient.firstRecordDate) {
            existingClient.firstRecordDate = record.date;
          }
          if (record.date > existingClient.lastRecordDate) {
            existingClient.lastRecordDate = record.date;
          }
        } else {
          clientsMap.set(clientId, {
            ...record.client,
            totalAmount: record.amount,
            recordCount: 1,
            firstRecordDate: record.date,
            lastRecordDate: record.date
          });
        }
      });

    const relatedClients = Array.from(clientsMap.values());

    res.json({
      ...intermediary,
      stats: {
        totalCommission,      // 總佣金
        totalIncome,         // 總律師費收入
        totalReferrals,      // 轉介次數
        totalRecords: intermediary._count.financialRecords,
        caseCount: relatedCases.length,    // 關聯案件數
        clientCount: relatedClients.length // 關聯客戶數
      },
      relatedCases,    // 關聯案件清單
      relatedClients   // 關聯客戶清單
    });
  } catch (error) {
    console.error('獲取中介人詳情失敗:', error);
    res.status(500).json({ message: '獲取中介人詳情失敗' });
  }
};

// 創建中介人
export const createIntermediary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      phone,
      email,
      bankAccount,
      bankName,
      commissionRate,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 驗證必填欄位
    if (!name || commissionRate === undefined) {
      return res.status(400).json({ message: '姓名和佣金比例為必填欄位' });
    }

    // 驗證佣金比例範圍
    if (commissionRate < 0 || commissionRate > 1) {
      return res.status(400).json({ message: '佣金比例必須在 0 到 1 之間' });
    }

    const intermediary = await prisma.intermediary.create({
      data: {
        name,
        phone,
        email,
        bankAccount,
        bankName,
        commissionRate: Number(commissionRate),
        notes,
        createdById: userId
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    res.status(201).json(intermediary);
  } catch (error) {
    console.error('創建中介人失敗:', error);
    res.status(500).json({ message: '創建中介人失敗' });
  }
};

// 更新中介人
export const updateIntermediary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      phone,
      email,
      bankAccount,
      bankName,
      commissionRate,
      isActive,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查中介人是否存在
    const existingIntermediary = await prisma.intermediary.findUnique({
      where: { id }
    });

    if (!existingIntermediary) {
      return res.status(404).json({ message: '中介人不存在' });
    }

    // 驗證佣金比例範圍
    if (commissionRate !== undefined && (commissionRate < 0 || commissionRate > 1)) {
      return res.status(400).json({ message: '佣金比例必須在 0 到 1 之間' });
    }

    const updatedData: any = {
      updatedById: userId
    };
    if (name !== undefined) updatedData.name = name;
    if (phone !== undefined) updatedData.phone = phone;
    if (email !== undefined) updatedData.email = email;
    if (bankAccount !== undefined) updatedData.bankAccount = bankAccount;
    if (bankName !== undefined) updatedData.bankName = bankName;
    if (commissionRate !== undefined) updatedData.commissionRate = Number(commissionRate);
    if (isActive !== undefined) updatedData.isActive = isActive;
    if (notes !== undefined) updatedData.notes = notes;

    const intermediary = await prisma.intermediary.update({
      where: { id },
      data: updatedData,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    res.json(intermediary);
  } catch (error) {
    console.error('更新中介人失敗:', error);
    res.status(500).json({ message: '更新中介人失敗' });
  }
};

// 刪除中介人
export const deleteIntermediary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查中介人是否存在
    const existingIntermediary = await prisma.intermediary.findUnique({
      where: { id },
      include: {
        _count: {
          select: { financialRecords: true }
        }
      }
    });

    if (!existingIntermediary) {
      return res.status(404).json({ message: '中介人不存在' });
    }

    // 檢查是否有關聯的財務記錄
    if (existingIntermediary._count.financialRecords > 0) {
      return res.status(400).json({ 
        message: '無法刪除有關聯財務記錄的中介人，請先處理相關記錄' 
      });
    }

    await prisma.intermediary.delete({
      where: { id }
    });

    res.json({ message: '中介人刪除成功' });
  } catch (error) {
    console.error('刪除中介人失敗:', error);
    res.status(500).json({ message: '刪除中介人失敗' });
  }
};

// 獲取啟用的中介人列表（用於下拉選單）
export const getActiveIntermediaries = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const intermediaries = await prisma.intermediary.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        commissionRate: true
      },
      orderBy: { name: 'asc' }
    });

    res.json(intermediaries);
  } catch (error) {
    console.error('獲取啟用中介人列表失敗:', error);
    res.status(500).json({ message: '獲取啟用中介人列表失敗' });
  }
}; 
