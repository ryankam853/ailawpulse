// 暫時禁用設備採購管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';
import bcrypt from 'bcrypt';



// 獲取設備採購列表
export const getEquipmentPurchases = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', category, type, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { location: { contains: search as string, mode: 'insensitive' } },
        { serialNumber: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (category) {
      where.category = category;
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    const [equipmentPurchases, total] = await Promise.all([
      prisma.equipmentPurchase.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: {
            select: { id: true, name: true, contactPerson: true, phone: true }
          },
          createdBy: {
            select: { id: true, name: true }
          },
          updatedBy: {
            select: { id: true, name: true }
          },
          renewals: {
            orderBy: { renewalDate: 'desc' },
            take: 1
          }
        }
      }),
      prisma.equipmentPurchase.count({ where })
    ]);

    res.json({
      equipmentPurchases,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('獲取設備採購列表失敗:', error);
    res.status(500).json({ error: '獲取設備採購列表失敗' });
  }
};

// 創建設備採購
export const createEquipmentPurchase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      category,
      type,
      vendorId,
      price,
      quantity,
      purchaseDate,
      deliveryDate,
      warrantyPeriod,
      location,
      serialNumber,
      renewalDate,
      autoRenewal,
      renewalAmount,
      notes,
      softwareUrl,
      adminUsername,
      adminPassword,
      userGuide,
      supportContact
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    if (!name || !category || !type || !vendorId || !price || !purchaseDate) {
      return res.status(400).json({ error: '名稱、類別、類型、供應商、價格和採購日期為必填項' });
    }

    if (price <= 0) {
      return res.status(400).json({ error: '價格必須大於 0' });
    }

    if (quantity && quantity <= 0) {
      return res.status(400).json({ error: '數量必須大於 0' });
    }

    // 如果是軟件，加密密碼
    let encryptedPassword = null;
    if (type === 'SOFTWARE' && adminPassword) {
      encryptedPassword = await bcrypt.hash(adminPassword, 10);
    }

    const totalAmount = price * (quantity || 1);

    const equipmentPurchase = await prisma.equipmentPurchase.create({
      data: {
        name,
        category,
        type,
        vendorId,
        price,
        quantity: quantity || 1,
        totalAmount,
        purchaseDate: new Date(purchaseDate),
        deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
        warrantyPeriod,
        location,
        serialNumber,
        renewalDate: renewalDate ? new Date(renewalDate) : null,
        autoRenewal: autoRenewal || false,
        renewalAmount,
        notes,
        softwareUrl,
        adminUsername,
        adminPassword: encryptedPassword,
        userGuide,
        supportContact,
        createdById: userId
      },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true }
        },
        createdBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'CREATE',
        module: 'EQUIPMENT_PURCHASE',
        description: `創建設備採購: ${name}`,
        metadata: { details: `創建設備採購: ${name}` },
        status: 'SUCCESS'
      }
    });

    res.status(201).json(equipmentPurchase);
  } catch (error) {
    console.error('創建設備採購失敗:', error);
    res.status(500).json({ error: '創建設備採購失敗' });
  }
};

// 獲取設備採購詳情
export const getEquipmentPurchase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const equipmentPurchase = await prisma.equipmentPurchase.findUnique({
      where: { id },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true, email: true, address: true }
        },
        createdBy: {
          select: { id: true, name: true }
        },
        updatedBy: {
          select: { id: true, name: true }
        },
        renewals: {
          orderBy: { renewalDate: 'desc' },
          include: {
            createdBy: {
              select: { id: true, name: true }
            }
          }
        }
      }
    });

    if (!equipmentPurchase) {
      return res.status(404).json({ error: '設備採購不存在' });
    }

    // 如果不是管理員，隱藏敏感資訊
    if (req.user?.role !== 'ADMIN') {
      const { adminUsername, adminPassword, softwareUrl, ...safeEquipment } = equipmentPurchase;
      return res.json(safeEquipment);
    }

    res.json(equipmentPurchase);
  } catch (error) {
    console.error('獲取設備採購詳情失敗:', error);
    res.status(500).json({ error: '獲取設備採購詳情失敗' });
  }
};

// 更新設備採購
export const updateEquipmentPurchase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      type,
      vendorId,
      price,
      quantity,
      purchaseDate,
      deliveryDate,
      warrantyPeriod,
      location,
      serialNumber,
      renewalDate,
      autoRenewal,
      renewalAmount,
      notes,
      softwareUrl,
      adminUsername,
      adminPassword,
      userGuide,
      supportContact,
      status
    } = req.body;

    const existingEquipment = await prisma.equipmentPurchase.findUnique({
      where: { id }
    });

    if (!existingEquipment) {
      return res.status(404).json({ error: '設備採購不存在' });
    }

    if (price && price <= 0) {
      return res.status(400).json({ error: '價格必須大於 0' });
    }

    if (quantity && quantity <= 0) {
      return res.status(400).json({ error: '數量必須大於 0' });
    }

    // 如果是軟件且提供了新密碼，加密密碼
    let encryptedPassword = existingEquipment.adminPassword;
    if (type === 'SOFTWARE' && adminPassword && adminPassword !== existingEquipment.adminPassword) {
      encryptedPassword = await bcrypt.hash(adminPassword, 10);
    }

    const totalAmount = price ? price * (quantity || existingEquipment.quantity) : existingEquipment.totalAmount;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const equipmentPurchase = await prisma.equipmentPurchase.update({
      where: { id },
      data: {
        name,
        category,
        type,
        vendorId,
        price,
        quantity,
        totalAmount,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
        deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
        warrantyPeriod,
        location,
        serialNumber,
        renewalDate: renewalDate ? new Date(renewalDate) : null,
        autoRenewal,
        renewalAmount,
        notes,
        softwareUrl,
        adminUsername,
        adminPassword: encryptedPassword,
        userGuide,
        supportContact,
        status,
        updatedById: userId
      },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true }
        },
        updatedBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'UPDATE',
        module: 'EQUIPMENT_PURCHASE',
        description: `更新設備採購: ${equipmentPurchase.name}`,
        metadata: { details: `更新設備採購: ${equipmentPurchase.name}` },
        status: 'SUCCESS'
      }
    });

    res.json(equipmentPurchase);
  } catch (error) {
    console.error('更新設備採購失敗:', error);
    res.status(500).json({ error: '更新設備採購失敗' });
  }
};

// 刪除設備採購
export const deleteEquipmentPurchase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const equipmentPurchase = await prisma.equipmentPurchase.findUnique({
      where: { id },
      include: {
        renewals: true
      }
    });

    if (!equipmentPurchase) {
      return res.status(404).json({ error: '設備採購不存在' });
    }

    // 檢查是否有續期記錄
    if (equipmentPurchase.renewals.length > 0) {
      return res.status(400).json({ 
        error: '無法刪除設備採購，存在續期記錄' 
      });
    }

    await prisma.equipmentPurchase.delete({
      where: { id }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'DELETE',
        module: 'EQUIPMENT_PURCHASE',
        description: `刪除設備採購: ${equipmentPurchase.name}`,
        metadata: { details: `刪除設備採購: ${equipmentPurchase.name}` },
        status: 'SUCCESS'
      }
    });

    res.json({ message: '設備採購刪除成功' });
  } catch (error) {
    console.error('刪除設備採購失敗:', error);
    res.status(500).json({ error: '刪除設備採購失敗' });
  }
};

// 獲取軟件列表
export const getSoftwareList = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      type: 'SOFTWARE'
    };
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { location: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [software, total] = await Promise.all([
      prisma.equipmentPurchase.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: {
            select: { id: true, name: true, contactPerson: true, phone: true }
          },
          renewals: {
            orderBy: { renewalDate: 'desc' },
            take: 1
          }
        }
      }),
      prisma.equipmentPurchase.count({ where })
    ]);

    res.json({
      software,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('獲取軟件列表失敗:', error);
    res.status(500).json({ error: '獲取軟件列表失敗' });
  }
};

// 獲取硬體設備列表
export const getHardwareList = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      type: 'HARDWARE'
    };
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { location: { contains: search as string, mode: 'insensitive' } },
        { serialNumber: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [hardware, total] = await Promise.all([
      prisma.equipmentPurchase.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: {
            select: { id: true, name: true, contactPerson: true, phone: true }
          }
        }
      }),
      prisma.equipmentPurchase.count({ where })
    ]);

    res.json({
      hardware,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('獲取硬體設備列表失敗:', error);
    res.status(500).json({ error: '獲取硬體設備列表失敗' });
  }
};

// 獲取即將到期的軟件續期
export const getUpcomingRenewals = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const software = await prisma.equipmentPurchase.findMany({
      where: {
        type: 'SOFTWARE',
        renewalDate: {
          gte: today,
          lte: thirtyDaysFromNow
        }
      },
      include: {
        vendor: {
          select: { id: true, name: true, contactPerson: true, phone: true }
        },
        renewals: {
          orderBy: { renewalDate: 'desc' },
          take: 1
        }
      },
      orderBy: { renewalDate: 'asc' }
    });

    // 計算每個軟件的續期狀態
    const upcomingRenewals = software.map(item => {
      const daysUntilRenewal = Math.ceil((item.renewalDate!.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        ...item,
        daysUntilRenewal,
        isOverdue: daysUntilRenewal < 0,
        isDueSoon: daysUntilRenewal >= 0 && daysUntilRenewal <= 7
      };
    });

    res.json(upcomingRenewals);
  } catch (error) {
    console.error('獲取即將到期的續期失敗:', error);
    res.status(500).json({ error: '獲取即將到期的續期失敗' });
  }
}; 
*/

export default {}; 